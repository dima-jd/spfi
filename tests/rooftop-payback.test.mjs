import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {DEFAULTS, calculate, cohortForDate, israelToday, yearsBetween, addYears, tariffEnd, agorotToShekels, cashflow, paybackYears} from '../rooftop-payback-model.js';
import {renderResults, toCSV} from '../rooftop-payback.js';

const tariffs = JSON.parse(readFileSync(new URL('../data/rooftop-tariffs.json', import.meta.url)));
const near = (a, b, eps = 0.005, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ''} ${a} != ${b}`);
const run = over => calculate({...DEFAULTS, ...over}, tariffs);
const byId = (c, id) => c.results.find(r => r.cohort.id === id);

// Data file: one versioned source, every rate cited and dated.
assert.equal(tariffs.unit, 'agorot/kWh');
assert.equal(tariffs.maxAcKw, 15);
for (const c of tariffs.cohorts) {
 near(c.agorot, c.baseAgorot * c.multiplier, 1e-9, c.id);
 assert.equal(new URL(c.citation.url).protocol, 'https:');
 assert.ok(c.checkedAt && c.citation.name.en && c.citation.name.he && c.label.en && c.label.he);
}
assert.equal(tariffs.cohorts.find(c => c.id === '2027h1').displayAgorot, '46.02');
assert.equal(tariffs.cohorts.find(c => c.id === '2027h2').displayAgorot, '44.04');

// Filing-date boundaries.
assert.equal(cohortForDate('2026-12-31', tariffs).id, '2026');
assert.equal(cohortForDate('2027-01-01', tariffs).id, '2027h1');
assert.equal(cohortForDate('2027-06-30', tariffs).id, '2027h1');
assert.equal(cohortForDate('2027-07-01', tariffs).id, '2027h2');
assert.equal(cohortForDate('2027-12-31', tariffs).id, '2027h2');
assert.equal(cohortForDate('2028-01-01', tariffs), null);
assert.equal(cohortForDate('2027-02-30', tariffs), null);

// Israel's date, not the device's.
assert.equal(israelToday(new Date('2026-12-31T22:30:00Z')), '2027-01-01');
assert.equal(israelToday(new Date('2026-12-31T21:59:00Z')), '2026-12-31');

// Units and dates.
assert.equal(agorotToShekels(48), 0.48);
assert.equal(addYears('2028-02-29', 1), '2029-02-28');
near(yearsBetween('2027-01-01', '2027-12-31'), 1, 1e-9);
near(yearsBetween('2027-07-01', '2027-12-31'), 184 / 366, 1e-9); // the year from 1 Jul 2027 has 366 days

// Sam's worked example: 10 kWp, 16,000 kWh, ₪45,000, ₪500 a year, all output paid.
let c = run({});
assert.deepEqual(c.errors, []);
assert.equal(c.blocked, null);
assert.equal(c.results.length, 3);
near(byId(c, '2026').receipts1, 7680);
near(byId(c, '2027h1').receipts1, 7363.58);
near(byId(c, '2027h2').receipts1, 7047.17);
near(byId(c, '2026').net1, 7180);
near(byId(c, '2026').simplePayback, 6.27, 0.005);
near(byId(c, '2027h1').simplePayback, 6.56, 0.005);
near(byId(c, '2027h2').simplePayback, 6.87, 0.005);
for (const r of c.results) assert.equal(r.savings1, 0); // never paid and saved on the same kWh

// With no degradation, cost rise or replacement, cumulative payback equals the simple ratio.
c = run({degradation: 0, omEscalation: 0, replacementCost: 0});
for (const r of c.results) near(r.payback, r.simplePayback, 1e-6, r.cohort.id);

// Tariff ends: 2027 periods on 31 Dec 2048; 2026 period 26 years from the answer.
c = run({});
assert.equal(byId(c, '2027h1').flow.end.date, '2048-12-31');
assert.equal(byId(c, '2027h2').flow.end.date, '2048-12-31');
assert.deepEqual(tariffEnd(tariffs.cohorts[0], {answerDate: '2027-01-15'}), {date: '2053-01-14', estimated: false, answerDate: '2027-01-15'});
assert.equal(byId(c, '2026').flow.end.estimated, true);
const last = byId(c, '2027h1').flow.years.at(-1);
assert.ok(last.fraction > 0 && last.fraction < 1); // partial last year, nothing after the end
near(byId(c, '2027h1').flow.years.reduce((s, y) => s + y.fraction, 0), yearsBetween('2027-10-01', '2048-12-31'), 1e-9);

// Operation before a period opens: payments start when it opens.
c = run({cod: '2027-03-01'});
assert.equal(byId(c, '2027h1').flow.start, '2027-03-01');
assert.equal(byId(c, '2027h2').flow.start, '2027-07-01');

// Operation after the tariff ends earns nothing.
const late = cashflow({...DEFAULTS, cod: '2048-12-31'}, tariffs.cohorts[1]);
assert.equal(late.years.length, 1);
assert.equal(paybackYears(late), null);

// Replacement lands in its year only.
c = run({replacementYear: 12, replacementCost: 6000});
const ys = byId(c, '2027h1').flow.years;
assert.equal(ys[11].replacement, 6000);
assert.equal(ys.filter(y => y.replacement).length, 1);
c = run({replacementYear: 40});
assert.equal(byId(c, '2027h1').flow.years.filter(y => y.replacement).length, 0);

// Surplus mode: 100% home use exports nothing; 0% home use saves nothing.
c = run({mode: 'surplus', selfUse: 1, importPrice: 0.6});
for (const r of c.results) { assert.equal(r.receipts1, 0); near(r.savings1, 16000 * 0.6); }
c = run({mode: 'surplus', selfUse: 0, importPrice: 0.6});
for (const r of c.results) { assert.equal(r.savings1, 0); near(r.receipts1, 16000 * r.cohort.agorot / 100); }
c = run({mode: 'surplus', selfUse: 0.3, importPrice: 0.6});
const s = byId(c, '2026');
near(s.receipts1 + s.savings1, 16000 * 0.7 * 0.48 + 16000 * 0.3 * 0.6);
assert.ok(run({mode: 'surplus', selfUse: 0.3, importPrice: 0}).warnings.includes('importPriceMissing'));

// Zero or negative net benefit: no payback, no division by zero.
c = run({om: 20000});
for (const r of c.results) { assert.equal(r.simplePayback, null); assert.equal(r.payback, null); }
assert.match(renderResults(c, 'en'), /Not reached before tariff ends/);

// Above 15 kW, or with an existing system, the simple tariff is not shown.
assert.equal(run({acKw: 15}).blocked, null);
assert.equal(run({acKw: 15.1}).blocked, 'overCap');
assert.equal(run({acKw: 10, existingKw: 6}).blocked, 'overCap');
assert.equal(run({existingKw: 2}).blocked, 'existing');
for (const over of [{acKw: 16}, {existingKw: 1}]) { const x = run(over); assert.equal(x.results.length, 0); assert.match(renderResults(x, 'he'), /role="alert"/); }

// Invalid input.
assert.ok(run({cod: '2027-13-01'}).errors.includes('cod'));
assert.ok(run({yield: 0}).errors.includes('yield'));
assert.ok(run({dcKwp: -1}).errors.includes('dcKwp'));
assert.ok(run({quote: NaN}).errors.includes('quote'));
assert.ok(run({requestStatus: 'filed', requestDate: ''}).errors.includes('requestDate'));
assert.equal(run({requestStatus: 'filed', requestDate: '2028-02-01'}).blocked, 'outsidePeriods');
assert.ok(run({requestStatus: 'filed', requestDate: '2027-08-01', cod: '2027-07-15'}).errors.includes('codBeforeRequest'));
c = run({requestStatus: 'filed', requestDate: '2027-07-01'});
assert.deepEqual(c.results.map(r => r.cohort.id), ['2027h2']);
c = run({requestStatus: 'filed', requestDate: '2026-12-20', answerDate: '2027-01-10'});
assert.equal(c.results[0].flow.end.date, '2053-01-09');

// Every number is finite.
c = run({mode: 'surplus', selfUse: 0.4, importPrice: 0.62});
for (const r of c.results) {
 for (const k of ['production1', 'receipts1', 'savings1', 'net1', 'totalNet', 'npv']) assert.ok(Number.isFinite(r[k]), k);
 for (const y of r.flow.years) for (const v of Object.values(y)) assert.ok(Number.isFinite(v));
}
const csv = toCSV(c, 'en').trim().split('\n');
assert.equal(csv[0].split(',').length, 10);
assert.ok(csv.every(l => !/NaN|undefined/.test(l)));

// Static pages: both languages, Hebrew right to left with number fields left to right, sources listed.
for (const lang of ['en', 'he']) {
 const f = new URL(`../${lang}/rooftop-payback/index.html`, import.meta.url);
 assert.ok(existsSync(f), lang);
 const html = readFileSync(f, 'utf8');
 assert.match(html, new RegExp(`<html lang="${lang}" dir="${lang === 'he' ? 'rtl' : 'ltr'}"`));
 assert.match(html, /id="rp-dcKwp"[^>]*dir="ltr"|dir="ltr"[^>]*id="rp-dcKwp"/);
 assert.match(html, /Files_Hachlatot_75705\.pdf/);
 assert.match(html, /Files_Hachlatot_70103\.pdf/);
 assert.match(html, /spfi-logo\.svg/);
 assert.ok(!/NaN|undefined/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), lang + ' has NaN/undefined');
}
console.log('rooftop-payback tests passed');
