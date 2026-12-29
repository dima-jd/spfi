// SPFI home rooftop payback model (round 179 spec, built 29 Dec 2026).
// Pure functions with no page access, so the browser, the static-page builder and the tests share them.
// All dates are Israel calendar dates written YYYY-MM-DD. Money is shekels; tariffs are agorot per kWh.

export const DEFAULTS = Object.freeze({
 requestStatus: 'compare', // 'compare' = not filed yet / compare filing periods; 'filed' = confirmed request date
 requestDate: '',
 answerDate: '',
 dcKwp: 10,
 acKw: 10,
 existingKw: 0,
 quote: 45000,
 yield: 1600,
 cod: '2027-10-01',
 mode: 'all', // 'all' = every metered kWh paid at the tariff; 'surplus' = only exported kWh paid, home use saves the bill
 selfUse: 0, // share of production used at home, 0-1 (surplus mode only)
 importPrice: 0, // ₪/kWh from the reader's own bill (surplus mode only)
 extraLoss: 0, // extra curtailment or loss, 0-1, on top of a yield that is already net of normal losses
 om: 500, // ₪ per year, maintenance and insurance
 omEscalation: 0.02,
 degradation: 0.005,
 replacementCost: 6000,
 replacementYear: 12,
 discount: 0.05
});

export const SCENARIOS = Object.freeze([
 {id: 'low', yield: 1300, costPerKwp: 6000},
 {id: 'base', yield: 1600, costPerKwp: 4500},
 {id: 'high', yield: 1800, costPerKwp: 3500}
]);

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
export function parseISO(s) {
 const m = ISO.exec(String(s ?? ''));
 if (!m) return null;
 const y = +m[1], mo = +m[2], d = +m[3];
 const t = Date.UTC(y, mo - 1, d);
 const back = new Date(t);
 if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
 return t;
}
const toISO = t => new Date(t).toISOString().slice(0, 10);
export function addYears(iso, n) {
 const t = parseISO(iso); if (t === null) return null;
 const d = new Date(t), y = d.getUTCFullYear() + n, mo = d.getUTCMonth();
 const last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
 return toISO(Date.UTC(y, mo, Math.min(d.getUTCDate(), last)));
}
export function addDays(iso, n) { const t = parseISO(iso); return t === null ? null : toISO(t + n * 86400000); }
// Years from a to b (b inclusive as the last paid day): whole anniversaries plus the share of the next year.
export function yearsBetween(a, b) {
 const ta = parseISO(a), tb = parseISO(b);
 if (ta === null || tb === null) return NaN;
 const endExclusive = tb + 86400000;
 if (endExclusive <= ta) return 0;
 let n = 0;
 while (parseISO(addYears(a, n + 1)) <= endExclusive) n++;
 const from = parseISO(addYears(a, n)), to = parseISO(addYears(a, n + 1));
 return n + (endExclusive - from) / (to - from);
}

// Israel's calendar date now, whatever the reader's device timezone.
export function israelToday(now = new Date()) {
 const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(now).map(x => [x.type, x.value]));
 return `${p.year}-${p.month}-${p.day}`;
}

export function cohortForDate(iso, tariffs) {
 if (parseISO(iso) === null) return null;
 return tariffs.cohorts.find(c => iso >= c.requestFrom && iso <= c.requestTo) || null;
}

export const agorotToShekels = ag => ag / 100;

// The last day this cohort is paid. 2027 periods: one fixed date (decision 75705 para 9).
// 2026 period: 26 years from the distributor's answer (decision 70103 note 8); with no answer date we estimate one.
export function tariffEnd(cohort, input = {}) {
 if (cohort.end.rule === 'fixed-date') return {date: cohort.end.date, estimated: false};
 let answer = parseISO(input.answerDate) !== null ? input.answerDate : null, estimated = false;
 if (!answer) {
  const base = input.requestStatus === 'filed' && parseISO(input.requestDate) !== null ? input.requestDate : cohort.requestTo;
  answer = addDays(base, 30);
  estimated = true;
 }
 return {date: addDays(addYears(answer, cohort.end.years), -1), estimated, answerDate: answer};
}

const num = v => typeof v === 'number' ? v : (v === '' || v === null || v === undefined ? NaN : Number(v));
export function normalise(raw = {}) {
 const out = {...DEFAULTS};
 for (const k of Object.keys(DEFAULTS)) {
  if (!(k in raw)) continue;
  out[k] = typeof DEFAULTS[k] === 'number' ? num(raw[k]) : String(raw[k] ?? '');
 }
 return out;
}

// Returns {errors, warnings, blocked}. errors are keyed messages; blocked means the simple tariff must not be shown.
export function validate(input, tariffs) {
 const errors = [], warnings = [];
 const need = (k, ok) => { if (!Number.isFinite(input[k]) || !ok(input[k])) errors.push(k); };
 need('dcKwp', v => v > 0 && v <= 100);
 need('acKw', v => v > 0 && v <= 100);
 need('existingKw', v => v >= 0 && v <= 1000);
 need('quote', v => v > 0 && v <= 10000000);
 need('yield', v => v >= 300 && v <= 3000);
 need('extraLoss', v => v >= 0 && v < 1);
 need('om', v => v >= 0 && v <= 1000000);
 need('omEscalation', v => v >= 0 && v <= 0.2);
 need('degradation', v => v >= 0 && v <= 0.05);
 need('replacementCost', v => v >= 0 && v <= 1000000);
 need('replacementYear', v => Number.isInteger(v) && v >= 1 && v <= 40);
 need('discount', v => v >= 0 && v <= 0.5);
 if (input.mode !== 'all' && input.mode !== 'surplus') errors.push('mode');
 if (input.mode === 'surplus') {
  need('selfUse', v => v >= 0 && v <= 1);
  need('importPrice', v => v >= 0 && v <= 10);
  if (Number.isFinite(input.importPrice) && input.importPrice === 0 && input.selfUse > 0) warnings.push('importPriceMissing');
 }
 const cod = parseISO(input.cod);
 if (cod === null || input.cod < '2025-01-01' || input.cod > '2048-12-31') errors.push('cod');
 if (input.answerDate && parseISO(input.answerDate) === null) errors.push('answerDate');
 let blocked = null, cohort = null;
 if (input.requestStatus === 'filed') {
  if (parseISO(input.requestDate) === null) errors.push('requestDate');
  else {
   cohort = cohortForDate(input.requestDate, tariffs);
   if (!cohort) blocked = 'outsidePeriods';
   else if (input.cod && input.cod < input.requestDate) errors.push('codBeforeRequest');
  }
 } else if (input.requestStatus !== 'compare') errors.push('requestStatus');
 if (Number.isFinite(input.existingKw) && input.existingKw > 0) blocked = blocked || 'existing';
 if (Number.isFinite(input.acKw) && Number.isFinite(input.existingKw) && input.acKw + input.existingKw > tariffs.maxAcKw) blocked = 'overCap';
 if (Number.isFinite(input.dcKwp) && Number.isFinite(input.acKw) && input.dcKwp > input.acKw * 1.5) warnings.push('clipping');
 return {errors: [...new Set(errors)], warnings, blocked, cohort};
}

// Year-by-year cash flow for one filing period. Years are counted from the first day of payments;
// the last year is the share left before the tariff ends. Nothing is paid after the tariff ends.
export function cashflow(input, cohort, override = {}) {
 const p = {...input, ...override};
 const rate = agorotToShekels(cohort.agorot);
 const start = cohort.end.rule === 'fixed-date' && p.cod < cohort.requestFrom ? cohort.requestFrom : p.cod;
 const end = tariffEnd(cohort, p);
 const span = Math.max(0, yearsBetween(start, end.date));
 const g1 = p.dcKwp * p.yield * (1 - p.extraLoss);
 const self = p.mode === 'surplus' ? p.selfUse : 0;
 const years = [];
 let cum = -p.quote, npv = -p.quote;
 const n = Math.ceil(span - 1e-9);
 for (let k = 1; k <= n; k++) {
  const f = Math.min(1, span - (k - 1));
  const production = g1 * Math.pow(1 - p.degradation, k - 1) * f;
  const used = production * self;
  const receipts = (production - used) * rate;
  const savings = used * p.importPrice;
  const om = p.om * Math.pow(1 + p.omEscalation, k - 1) * f;
  const replacement = k === p.replacementYear ? p.replacementCost : 0;
  const cf = receipts + savings - om - replacement;
  cum += cf; npv += cf / Math.pow(1 + p.discount, k);
  years.push({k, fraction: f, production, receipts, savings, om, replacement, cf, cum});
 }
 return {start, end, span, rate, g1, years, npv, totalNet: cum, quote: p.quote};
}

export function paybackYears(flow) {
 let prev = -flow.quote, elapsed = 0;
 if (prev >= 0) return 0;
 for (const y of flow.years) {
  if (y.cum >= 0 && y.cf > 0) return elapsed + y.fraction * (-prev / y.cf);
  prev = y.cum; elapsed += y.fraction;
 }
 return null; // not reached before the tariff ends
}

export function summarise(input, cohort) {
 const flow = cashflow(input, cohort);
 const self = input.mode === 'surplus' ? input.selfUse : 0;
 const receipts1 = flow.g1 * (1 - self) * flow.rate;
 const savings1 = flow.g1 * self * input.importPrice;
 const net1 = receipts1 + savings1 - input.om;
 return {
  cohort, flow,
  production1: flow.g1, receipts1, savings1, net1,
  simplePayback: net1 > 0 ? input.quote / net1 : null,
  payback: paybackYears(flow),
  totalNet: flow.totalNet, npv: flow.npv
 };
}

export function scenarioPaybacks(input, cohort) {
 return SCENARIOS.map(s => {
  const flow = cashflow(input, cohort, {yield: s.yield, quote: s.costPerKwp * input.dcKwp});
  return {...s, quote: flow.quote, payback: paybackYears(flow)};
 });
}

export function calculate(raw, tariffs) {
 const input = normalise(raw);
 const check = validate(input, tariffs);
 if (check.errors.length || check.blocked) return {input, ...check, results: []};
 const cohorts = input.requestStatus === 'filed' ? [check.cohort] : tariffs.cohorts;
 const results = cohorts.map(c => ({...summarise(input, c), scenarios: scenarioPaybacks(input, c)}));
 return {input, ...check, results};
}
