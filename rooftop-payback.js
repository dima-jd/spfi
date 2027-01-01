// SPFI home rooftop payback calculator: form, results and charts (EN/HE).
// Everything is computed in the reader's browser. Nothing they type is sent or stored.
// The static pages are built from the same functions by scripts/build-rooftop-payback.mjs.
import {DEFAULTS, SCENARIOS, calculate, israelToday} from './rooftop-payback-model.js';
import {articleChart} from './article-charts.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const L = (o, lang) => o && typeof o === 'object' ? (o[lang] ?? o.en ?? '') : (o ?? '');
const TONES = {'2026': 'accent', '2027h1': 'second', '2027h2': 'warm'};

export const TEXT = {
 en: {
  title: 'Home rooftop solar payback calculator',
  lead: 'Compare the standard tariff for requests filed by 31 December 2026 (that window is now closed), January–June 2027 and July–December 2027.',
  formTitle: 'Your system',
  request: 'Application date',
  compare: 'Not filed yet / comparing dates',
  filed: 'Confirmed application submitted',
  requestDate: 'Date the connection request was submitted',
  requestHint: 'The date on the distributor’s confirmation, not an installer quote or contract.',
  dcKwp: 'Panel capacity (kWp DC)',
  acKw: 'Approved inverter/grid capacity (kW AC)',
  acHint: 'Assumed equal to the panel capacity until you have the approved figure.',
  existingKw: 'Existing approved capacity at this meter (kW)',
  quote: 'All-in quote incl. VAT (₪)',
  quoteHint: 'Installer prices found on 29 Dec 2026: about ₪3,400–5,400 per kWp incl. VAT. Check what the quote includes.',
  yield: 'Estimated annual yield (kWh per kWp)',
  yieldHint: 'Not a forecast for your roof. Take the figure for your address from the {link}.',
  yieldLink: 'official government calculator',
  cod: 'Expected commercial operation',
  mode: 'Settlement method',
  modeAll: 'All metered production paid',
  modeSurplus: 'Export surplus only',
  selfUse: 'Share used directly at home (%)',
  importPrice: 'Avoided import price (₪/kWh)',
  importHint: 'From your own electricity bill, including VAT.',
  advanced: 'Annual costs and other assumptions',
  answerDate: 'Date of the distributor’s answer (2026 requests only)',
  answerHint: 'A 2026 request is paid for 26 years from this date. Leave empty and the calculator assumes 30 days after the request.',
  om: 'Maintenance and insurance (₪ a year)',
  omEscalation: 'Yearly rise in those costs (%)',
  degradation: 'Panel output loss per year (%)',
  replacementCost: 'Inverter replacement (₪)',
  replacementYear: 'Replacement in year',
  discount: 'Discount rate for present value (%)',
  extraLoss: 'Extra loss or curtailment (%)',
  extraHint: 'Only losses not already in the yield figure.',
  calculate: 'Calculate',
  reset: 'Reset',
  csv: 'Download year-by-year figures (CSV)',
  noscript: 'Without JavaScript the form does not work. The results below are the default example: 10 kWp, ₪45,000, 1,600 kWh per kWp, operation from 1 October 2027.',
  results: 'Results',
  system: 'Your system',
  cost: 'Installation cost',
  production: 'Estimated production',
  productionNote: 'kWh in a full first year',
  selfUsed: 'Used at home',
  tariff: 'Tariff and eligibility date',
  receipts: 'Estimated tariff receipts',
  savings: 'Estimated bill savings',
  net: 'Net annual benefit',
  netNote: 'First full year, after maintenance and insurance',
  simple: 'Simple payback',
  simpleNote: 'Cost divided by the first year’s net benefit',
  cumulative: 'Cumulative payback',
  cumulativeNote: 'Counting output loss, rising costs and the inverter replacement',
  total: 'Total net to tariff end',
  npv: 'Present value at',
  end: 'Tariff end date',
  endEstimated: 'Estimated from an assumed answer date',
  notReached: 'Not reached before tariff ends',
  years: n => `${n} years`,
  yearsShort: 'years',
  agUnit: 'ag/kWh',
  kwh: 'kWh',
  inForce: 'In force',
  closed: 'Requests filed in 2026',
  illustrative: 'Illustration',
  payFrom: 'Paid from ',
  cashTitle: 'Cumulative cash, from installation to tariff end',
  cashSub: 'Shekels, before tax; years from the start of payments',
  breakEven: 'Break-even',
  cashAlt: 'Line chart of cumulative cash for each filing period, starting at minus the installation cost.',
  scenTitle: 'Cumulative payback under low, base and high assumptions',
  scenSub: 'Years. These scenarios use a cost per kWp in place of your quote.',
  scen: {low: 'Low', base: 'Base', high: 'High'},
  scenDetail: s => `${s.yield.toLocaleString('en-GB')} kWh/kWp, ₪${s.costPerKwp.toLocaleString('en-GB')}/kWp`,
  scenNote: 'Scenarios, not a confidence interval.',
  assumptions: 'Show assumptions and sources',
  checked: 'Rates and prices checked',
  disclaimer1: 'Illustrative rates: binding tariff is determined by the applicable regulation and distributor’s response, not an installer quote.',
  disclaimer2: 'This is an estimate, not an approval, engineering survey or promise of return. Actual output, settlement, costs, tax and connection may differ.',
  disclaimer3: 'For installations outside the first tier or with an existing approved installation, obtain a tariff-specific calculation.',
  errors: {
   dcKwp: 'Enter a panel capacity above 0 kWp.', acKw: 'Enter an approved AC capacity above 0 kW.', existingKw: 'Enter 0 or more for existing capacity.',
   quote: 'Enter the quote in shekels.', yield: 'Enter a yield between 300 and 3,000 kWh per kWp.', cod: 'Enter an operation date between 2025 and 2048.',
   requestDate: 'Enter the date the request was submitted.', codBeforeRequest: 'Operation cannot start before the request is submitted.', answerDate: 'Check the answer date.',
   selfUse: 'Enter a share from 0 to 100%.', importPrice: 'Enter the price from your bill, 0 or more.', om: 'Enter yearly costs of 0 or more.',
   omEscalation: 'Enter a yearly rise from 0 to 20%.', degradation: 'Enter a yearly output loss from 0 to 5%.', replacementCost: 'Enter a replacement cost of 0 or more.',
   replacementYear: 'Enter a whole year from 1 to 40.', discount: 'Enter a discount rate from 0 to 50%.', extraLoss: 'Enter an extra loss from 0 to 99%.', mode: 'Choose a settlement method.', requestStatus: 'Choose an application status.'
  },
  blocked: {
   overCap: 'The approved capacity at this meter would be above 15 kW. The 48 / 46.02 / 44.04 agorot rates cover only the first 15 kW, so this calculator does not apply.',
   existing: 'This meter already has an approved system. The first-tier rate may not cover the new one.',
   outsidePeriods: 'That request date is outside the three periods this calculator covers (1 February 2025 to 31 December 2027).'
  },
  warnings: {
   clipping: 'Panel capacity is more than 1.5 times the AC capacity, so some output may be lost at the inverter. The calculator does not model that.',
   importPriceMissing: 'Enter the price from your bill, or home use is counted as saving nothing.'
  },
  fixHeading: 'Check these fields',
  assume: {
   scope: 'New home-owned system, connected to the grid, no battery, up to 15 kW AC in total at the meter. No urban premium, accelerated or CPI-linked track, peak bonus, tax or financing.',
   tariff: 'The 2027 rates are 48 agorot times the decision’s factors (0.9588 and 0.9176), shown rounded. The decision calls its table illustrative; the binding rate comes from its formula and the distributor’s answer.',
   q1: 'Some distributor answers in January–March 2027 may still show the old rates; the decision says they will be corrected by 1 April 2027.',
   start: 'Payments start on the operation date, and no earlier than the first day of the filing period. Years are counted from that day; output is spread evenly over each year.',
   end: '2027 requests are paid until 31 December 2048. A 2026 request is paid for 26 years from the distributor’s answer, so any time between the answer and operation is lost.',
   valid: 'SPFI does not know how long a 2026 request stays valid if the system is not built soon.',
   after: 'Nothing is counted after the tariff ends, and the system is given no value at the end.',
   settle: 'In “all production paid”, every metered kWh earns the tariff and nothing more. In “surplus only”, home use saves the bill price you enter and only the rest earns the tariff. A kWh is never both paid and saved.',
   costs: 'Your quote is the whole cost at the start. Maintenance, output loss and the inverter replacement are demonstration values; change them to your own.',
   yield: 'An installer lists about 17,700 kWh a year for 10 kWp in Beersheba and the Negev (about 1,770 per kWp), and about 3% less in the centre and 5% less in the north, for a well-oriented, unshaded roof. 1,600 is a cautious default.'
  },
  sourcesHeading: 'Sources'
 },
 he: {
  title: 'מחשבון החזר השקעה למערכת סולארית ביתית',
  lead: 'השוו בין התעריף הרגיל לבקשות שהוגשו עד 31 בדצמבר 2026 (חלון זה כבר נסגר), בינואר–יוני 2027 וביולי–דצמבר 2027.',
  formTitle: 'המערכת שלכם',
  request: 'מועד הגשת בקשת החיבור',
  compare: 'טרם הוגשה / השוואת מועדים',
  filed: 'בקשת חיבור הוגשה ואושרה לקבלה',
  requestDate: 'התאריך שבו הוגשה בקשת החיבור',
  requestHint: 'התאריך שבאישור המחלק, לא הצעת מחיר או חוזה עם מתקין.',
  dcKwp: 'הספק פאנלים (קילוואט שיא DC)',
  acKw: 'הספק ממיר/חיבור מאושר (קילוואט AC)',
  acHint: 'ההנחה היא שהוא שווה להספק הפאנלים, עד שיהיה בידכם הנתון המאושר.',
  existingKw: 'הספק מאושר קיים בנקודת הצרכנות (קילוואט)',
  quote: 'עלות כוללת לפי הצעת מחיר, כולל מע״מ (₪)',
  quoteHint: 'מחירי מתקינים שנבדקו ב־29 בדצמבר 2026: כ־3,400–5,400 ₪ לקילוואט שיא כולל מע״מ. בדקו מה כלול בהצעה.',
  yield: 'תפוקה שנתית משוערת (קוט״ש לקילוואט שיא)',
  yieldHint: 'זו אינה תחזית לגג שלכם. את הנתון לכתובת שלכם אפשר לקבל ב{link}.',
  yieldLink: 'מחשבון הממשלתי הרשמי',
  cod: 'מועד הפעלה מסחרית משוער',
  mode: 'שיטת התחשבנות',
  modeAll: 'תשלום על כל הייצור הנמדד',
  modeSurplus: 'תשלום על העודפים המוזרמים לרשת',
  selfUse: 'שיעור הצריכה העצמית הישירה (%)',
  importPrice: 'תעריף חשמל נחסך (₪ לקוט״ש)',
  importHint: 'מחשבון החשמל שלכם, כולל מע״מ.',
  advanced: 'עלויות שנתיות והנחות נוספות',
  answerDate: 'תאריך תשובת המחלק (לבקשות 2026 בלבד)',
  answerHint: 'בקשה מ־2026 מקבלת תשלום ל־26 שנים מתאריך זה. אם תשאירו ריק, המחשבון מניח 30 יום אחרי הבקשה.',
  om: 'תחזוקה וביטוח (₪ לשנה)',
  omEscalation: 'עלייה שנתית בעלויות אלה (%)',
  degradation: 'ירידה שנתית בתפוקת הפאנלים (%)',
  replacementCost: 'החלפת ממיר (₪)',
  replacementYear: 'החלפה בשנה',
  discount: 'שיעור היוון לערך נוכחי (%)',
  extraLoss: 'הפסד או קיטום נוספים (%)',
  extraHint: 'רק הפסדים שאינם כלולים כבר בנתון התפוקה.',
  calculate: 'חשבו',
  reset: 'איפוס',
  csv: 'הורדת הנתונים שנה אחר שנה (CSV)',
  noscript: 'ללא JavaScript הטופס אינו פועל. התוצאות שלהלן הן דוגמת ברירת המחדל: 10 קילוואט שיא, 45,000 ₪, 1,600 קוט״ש לקילוואט שיא, הפעלה מ־1 באוקטובר 2027.',
  results: 'תוצאות',
  system: 'המערכת שלכם',
  cost: 'עלות ההתקנה',
  production: 'ייצור משוער',
  productionNote: 'קוט״ש בשנה מלאה ראשונה',
  selfUsed: 'נצרך בבית',
  tariff: 'התעריף ומועד הזכאות',
  receipts: 'הכנסות משוערות מהתעריף',
  savings: 'חיסכון משוער בחשבון החשמל',
  net: 'תועלת שנתית נטו',
  netNote: 'שנה מלאה ראשונה, אחרי תחזוקה וביטוח',
  simple: 'החזר פשוט',
  simpleNote: 'העלות חלקי התועלת נטו בשנה הראשונה',
  cumulative: 'החזר מצטבר',
  cumulativeNote: 'כולל ירידת תפוקה, עליית עלויות והחלפת ממיר',
  total: 'סך הכול נטו עד סוף התעריף',
  npv: 'ערך נוכחי בשיעור',
  end: 'מועד סיום תקופת התעריף',
  endEstimated: 'לפי תאריך תשובה משוער',
  notReached: 'ההשקעה אינה מוחזרת לפני תום תקופת התעריף',
  years: n => `${n} שנים`,
  yearsShort: 'שנים',
  agUnit: 'אג׳ לקוט״ש',
  kwh: 'קוט״ש',
  inForce: 'בתוקף',
  closed: 'לבקשות שהוגשו ב־2026',
  illustrative: 'להמחשה',
  payFrom: 'תשלום מ־',
  cashTitle: 'מזומן מצטבר, מההתקנה ועד סוף התעריף',
  cashSub: 'שקלים, לפני מס; שנים מתחילת התשלום',
  breakEven: 'נקודת איזון',
  cashAlt: 'תרשים קווי של המזומן המצטבר לכל תקופת הגשה, החל ממינוס עלות ההתקנה.',
  scenTitle: 'החזר מצטבר בהנחות נמוכות, בסיס וגבוהות',
  scenSub: 'שנים. התרחישים משתמשים בעלות לקילוואט שיא במקום הצעת המחיר שלכם.',
  scen: {low: 'נמוך', base: 'בסיס', high: 'גבוה'},
  scenDetail: s => `${s.yield.toLocaleString('he-IL')} קוט״ש לקילוואט שיא, ${s.costPerKwp.toLocaleString('he-IL')} ₪ לקילוואט שיא`,
  scenNote: 'אלה תרחישים, לא רווח סמך.',
  assumptions: 'הצגת הנחות ומקורות',
  checked: 'התעריפים והמחירים נבדקו',
  disclaimer1: 'תעריפים להמחשה: התעריף המחייב נקבע לפי האסדרה החלה ותשובת המחלק, ולא לפי הצעת מחיר של מתקין.',
  disclaimer2: 'זהו אומדן בלבד, לא אישור חיבור, בדיקה הנדסית או הבטחה לתשואה. הייצור, ההתחשבנות, העלויות, המס והחיבור בפועל עשויים להיות שונים.',
  disclaimer3: 'למתקן מעבר למדרגת התעריף הראשונה, או כשקיים מתקן מאושר נוסף, יש לבצע חישוב לפי התעריף המתאים.',
  errors: {
   dcKwp: 'הזינו הספק פאנלים גדול מ־0.', acKw: 'הזינו הספק AC מאושר גדול מ־0.', existingKw: 'הזינו 0 או יותר להספק הקיים.',
   quote: 'הזינו את הצעת המחיר בשקלים.', yield: 'הזינו תפוקה בין 300 ל־3,000 קוט״ש לקילוואט שיא.', cod: 'הזינו מועד הפעלה בין 2025 ל־2048.',
   requestDate: 'הזינו את תאריך הגשת הבקשה.', codBeforeRequest: 'ההפעלה אינה יכולה להתחיל לפני הגשת הבקשה.', answerDate: 'בדקו את תאריך התשובה.',
   selfUse: 'הזינו שיעור בין 0 ל־100%.', importPrice: 'הזינו את המחיר מהחשבון, 0 או יותר.', om: 'הזינו עלות שנתית של 0 או יותר.',
   omEscalation: 'הזינו עלייה שנתית בין 0 ל־20%.', degradation: 'הזינו ירידת תפוקה שנתית בין 0 ל־5%.', replacementCost: 'הזינו עלות החלפה של 0 או יותר.',
   replacementYear: 'הזינו שנה שלמה בין 1 ל־40.', discount: 'הזינו שיעור היוון בין 0 ל־50%.', extraLoss: 'הזינו הפסד נוסף בין 0 ל־99%.', mode: 'בחרו שיטת התחשבנות.', requestStatus: 'בחרו את מצב הבקשה.'
  },
  blocked: {
   overCap: 'ההספק המאושר בנקודת הצרכנות יעלה על 15 קילוואט. התעריפים 48 / 46.02 / 44.04 אגורות חלים רק על 15 הקילוואט הראשונים, ולכן המחשבון אינו מתאים.',
   existing: 'בנקודת הצרכנות כבר יש מתקן מאושר. ייתכן שתעריף המדרגה הראשונה לא יחול על המתקן החדש.',
   outsidePeriods: 'תאריך הבקשה מחוץ לשלוש התקופות שהמחשבון מכסה (1 בפברואר 2025 עד 31 בדצמבר 2027).'
  },
  warnings: {
   clipping: 'הספק הפאנלים גדול פי 1.5 ויותר מהספק ה־AC, ולכן חלק מהייצור עלול לאבוד בממיר. המחשבון אינו מחשב זאת.',
   importPriceMissing: 'הזינו את המחיר מהחשבון, אחרת הצריכה בבית נחשבת כחיסכון של אפס.'
  },
  fixHeading: 'בדקו את השדות האלה',
  assume: {
   scope: 'מערכת ביתית חדשה בבעלות הצרכן, מחוברת לרשת, ללא אגירה, עד 15 קילוואט AC בסך הכול בנקודת הצרכנות. ללא פרמיה עירונית, מסלול מואץ או צמוד מדד, תוספת שיא, מס או מימון.',
   tariff: 'תעריפי 2027 הם 48 אגורות כפול המקדמים שבהחלטה (0.9588 ו־0.9176), מוצגים בעיגול. ההחלטה מגדירה את הטבלה שלה כהמחשה; התעריף המחייב נקבע לפי הנוסחה ותשובת המחלק.',
   q1: 'חלק מתשובות המחלק בינואר–מרץ 2027 עשויות עדיין להציג את התעריפים הישנים; לפי ההחלטה הן יתוקנו עד 1 באפריל 2027.',
   start: 'התשלום מתחיל במועד ההפעלה, ולא לפני היום הראשון של תקופת ההגשה. השנים נספרות מאותו יום; הייצור מחולק באופן שווה על פני כל שנה.',
   end: 'בקשות 2027 מקבלות תשלום עד 31 בדצמבר 2048. בקשה מ־2026 מקבלת תשלום ל־26 שנים מתשובת המחלק, ולכן הזמן שבין התשובה להפעלה הולך לאיבוד.',
   valid: 'SPFI אינה יודעת כמה זמן בקשה מ־2026 נשארת בתוקף אם המערכת לא נבנית בקרוב.',
   after: 'דבר אינו נספר אחרי סוף התעריף, ולמערכת לא ניתן ערך בסוף התקופה.',
   settle: 'ב״תשלום על כל הייצור״ כל קוט״ש נמדד מקבל את התעריף ותו לא. ב״עודפים בלבד״ הצריכה בבית חוסכת את מחיר החשמל שהזנתם, ורק היתרה מקבלת את התעריף. קוט״ש לעולם אינו גם משולם וגם נחסך.',
   costs: 'הצעת המחיר שלכם היא כל העלות בהתחלה. התחזוקה, ירידת התפוקה והחלפת הממיר הן ערכים להדגמה; שנו אותם לנתונים שלכם.',
   yield: 'מתקין מפרסם כ־17,700 קוט״ש בשנה ל־10 קילוואט שיא בבאר שבע ובנגב (כ־1,770 לקילוואט שיא), וכ־3% פחות במרכז ו־5% פחות בצפון, לגג בכיוון טוב וללא הצללה. 1,600 היא ברירת מחדל זהירה.'
  },
  sourcesHeading: 'מקורות'
 }
};

const SOURCES = [
 {url: 'https://renewable.energy.gov.il/simulator', name: {en: 'Ministry of Energy and Infrastructure — official rooftop calculator for your address', he: 'משרד האנרגיה והתשתיות — המחשבון הרשמי לגג לפי כתובת'}},
 {url: 'https://www.ilanim-solar.co.il/knowledge/solar-system-cost-2026', name: {en: 'Ilanim Solar (installer) — home system prices and Negev yields, updated 12 Oct 2026 (Hebrew)', he: 'אילנים סולאר (מתקין) — מחירי מערכות ביתיות ותפוקה בנגב, עודכן 12.10.2026'}},
 {url: 'https://getsolar.co.il/category/%D7%9E%D7%A2%D7%A8%D7%9B%D7%AA-%D7%91%D7%99%D7%AA%D7%99%D7%AA/', name: {en: 'Get Solar (installer) — ₪2,900–3,300 per kW before VAT (Hebrew)', he: 'Get Solar (מתקין) — 2,900–3,300 ₪ לקילוואט לפני מע״מ'}},
 {url: 'https://ecot.co.il/solar/15kw', name: {en: 'ECOTECH (installer) — signed home deals, Jun–Oct 2026: 10–13 kW for ₪50,000–54,000 incl. VAT (Hebrew)', he: 'ECOTECH (מתקין) — עסקאות ביתיות שנחתמו ביוני–אוקטובר 2026: 10–13 קילוואט ב־50,000–54,000 ₪ כולל מע״מ'}}
];

const locale = lang => lang === 'he' ? 'he-IL' : 'en-GB';
export const fmtMoney = (v, lang) => new Intl.NumberFormat(locale(lang), {style: 'currency', currency: 'ILS', maximumFractionDigits: 0}).format(Math.round(v) || 0);
export const fmtNum = (v, lang, d = 0) => new Intl.NumberFormat(locale(lang), {minimumFractionDigits: d, maximumFractionDigits: d}).format(v);
export const fmtDate = (iso, lang) => new Intl.DateTimeFormat(locale(lang), {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}).format(new Date(iso + 'T00:00:00Z'));
const fmtYears = (v, lang) => v === null || v === undefined ? TEXT[lang].notReached : TEXT[lang].years(fmtNum(v, lang, 1));
const agorot = (c, lang) => c.displayAgorot ? c.displayAgorot : fmtNum(c.agorot, lang, 0);

// Input fields: key, kind, step, scale (percent fields are shown ×100).
const FIELDS = {
 dcKwp: {step: '0.1', min: '0.1'}, acKw: {step: '0.1', min: '0.1'}, existingKw: {step: '0.1', min: '0'},
 quote: {step: '100', min: '0'}, yield: {step: '10', min: '300', max: '3000'},
 selfUse: {step: '1', min: '0', max: '100', scale: 100}, importPrice: {step: '0.01', min: '0'},
 om: {step: '50', min: '0'}, omEscalation: {step: '0.5', min: '0', max: '20', scale: 100},
 degradation: {step: '0.1', min: '0', max: '5', scale: 100}, replacementCost: {step: '100', min: '0'},
 replacementYear: {step: '1', min: '1', max: '40'}, discount: {step: '0.5', min: '0', max: '50', scale: 100},
 extraLoss: {step: '1', min: '0', max: '99', scale: 100}
};
const shown = (k, v) => { const s = FIELDS[k]?.scale; if (v === '' || v === null || v === undefined) return ''; return s ? String(Math.round(v * s * 1000) / 1000) : String(v); };

function field(k, lang, input, hintKey) {
 const t = TEXT[lang], f = FIELDS[k];
 const hint = hintKey && t[hintKey] ? `<span class="rp-hint" id="rp-${k}-hint">${esc(t[hintKey])}</span>` : '';
 const value = k === 'importPrice' && !input[k] ? '' : shown(k, input[k]);
 return `<div class="rp-field" data-field="${k}"><label for="rp-${k}">${esc(t[k])}</label><input id="rp-${k}" name="${k}" type="number" inputmode="decimal" dir="ltr" step="${f.step}"${f.min ? ` min="${f.min}"` : ''}${f.max ? ` max="${f.max}"` : ''} value="${esc(value)}"${f.scale ? ` data-scale="${f.scale}"` : ''}${hint ? ` aria-describedby="rp-${k}-hint"` : ''}>${hint}</div>`;
}
function dateField(k, lang, input, hintKey, extra = '') {
 const t = TEXT[lang];
 const hint = hintKey ? `<span class="rp-hint" id="rp-${k}-hint">${esc(t[hintKey])}</span>` : '';
 return `<div class="rp-field" data-field="${k}"${extra}><label for="rp-${k}">${esc(t[k])}</label><input id="rp-${k}" name="${k}" type="date" dir="ltr" min="2025-01-01" max="2048-12-31" value="${esc(input[k])}"${hint ? ` aria-describedby="rp-${k}-hint"` : ''}>${hint}</div>`;
}
function radios(name, lang, options, current) {
 const t = TEXT[lang];
 return options.map(([v, key]) => `<label class="rp-radio"><input type="radio" name="${name}" value="${v}"${current === v ? ' checked' : ''}> <span>${esc(t[key])}</span></label>`).join('');
}

export function renderForm(lang, input = DEFAULTS) {
 const t = TEXT[lang], simulator = `<a href="https://renewable.energy.gov.il/simulator" target="_blank" rel="noopener noreferrer">${esc(t.yieldLink)}</a>`;
 const filed = input.requestStatus === 'filed', surplus = input.mode === 'surplus';
 return `<form class="rp-form" id="rp-form" novalidate aria-labelledby="rp-form-title"><h2 id="rp-form-title">${esc(t.formTitle)}</h2>
<fieldset class="rp-group"><legend>${esc(t.request)}</legend><div class="rp-radios">${radios('requestStatus', lang, [['compare', 'compare'], ['filed', 'filed']], input.requestStatus)}</div>${dateField('requestDate', lang, input, 'requestHint', filed ? '' : ' hidden')}</fieldset>
<div class="rp-grid">${field('dcKwp', lang, input)}${field('acKw', lang, input, 'acHint')}${field('existingKw', lang, input)}${field('quote', lang, input, 'quoteHint')}<div class="rp-field" data-field="yield"><label for="rp-yield">${esc(t.yield)}</label><input id="rp-yield" name="yield" type="number" inputmode="decimal" dir="ltr" step="10" min="300" max="3000" value="${esc(shown('yield', input.yield))}" aria-describedby="rp-yield-hint"><span class="rp-hint" id="rp-yield-hint">${esc(t.yieldHint).replace('{link}', simulator)}</span></div>${dateField('cod', lang, input)}</div>
<fieldset class="rp-group"><legend>${esc(t.mode)}</legend><div class="rp-radios">${radios('mode', lang, [['all', 'modeAll'], ['surplus', 'modeSurplus']], input.mode)}</div><div class="rp-grid" data-surplus${surplus ? '' : ' hidden'}>${field('selfUse', lang, input)}${field('importPrice', lang, input, 'importHint')}</div></fieldset>
<details class="rp-advanced"><summary>${esc(t.advanced)}</summary><div class="rp-grid">${dateField('answerDate', lang, input, 'answerHint')}${field('om', lang, input)}${field('omEscalation', lang, input)}${field('degradation', lang, input)}${field('replacementCost', lang, input)}${field('replacementYear', lang, input)}${field('discount', lang, input)}${field('extraLoss', lang, input, 'extraHint')}</div></details>
<div class="rp-actions"><button type="submit" class="btn">${esc(t.calculate)}</button><button type="reset" class="btn light">${esc(t.reset)}</button></div></form>`;
}

function figuresChart(calc, lang) {
 const t = TEXT[lang], inp = calc.input, surplus = inp.mode === 'surplus';
 const first = calc.results[0];
 const sys = [
  {value: fmtMoney(inp.quote, lang), label: t.cost, tone: 'context', note: `${fmtNum(inp.dcKwp, lang, 1)} kWp DC · ${fmtNum(inp.acKw, lang, 1)} kW AC`},
  {value: fmtNum(first.production1, lang), unit: t.kwh, label: t.production, tone: 'context', note: t.productionNote}
 ];
 if (surplus) sys.push({value: fmtNum(first.production1 * inp.selfUse, lang), unit: t.kwh, label: t.selfUsed, tone: 'context', note: `${fmtNum(inp.selfUse * 100, lang)}%`});
 const groups = [{label: t.system, items: sys}];
 for (const r of calc.results) {
  const c = r.cohort, tn = TONES[c.id] || 'context', end = r.flow.end;
  const netNote = surplus ? `${t.receipts}: ${fmtMoney(r.receipts1, lang)} · ${t.savings}: ${fmtMoney(r.savings1, lang)}` : `${t.receipts}: ${fmtMoney(r.receipts1, lang)}`;
  groups.push({label: L(c.label, lang), items: [
   {value: agorot(c, lang), unit: t.agUnit, label: t.tariff, tone: tn, note: `${c.status === 'in-force' ? t.inForce : c.status === 'closed' ? t.closed : t.illustrative} · ${t.payFrom}${fmtDate(r.flow.start, lang)}`},
   {value: fmtMoney(r.net1, lang), label: t.net, tone: tn, note: netNote},
   {value: fmtYears(r.simplePayback, lang), label: t.simple, tone: tn, note: t.simpleNote},
   {value: fmtYears(r.payback, lang), label: t.cumulative, tone: tn, note: t.cumulativeNote},
   {value: fmtMoney(r.totalNet, lang), label: t.total, tone: tn, note: `${t.npv} ${fmtNum(inp.discount * 100, lang, 1)}%: ${fmtMoney(r.npv, lang)}`},
   {value: fmtDate(end.date, lang), label: t.end, tone: tn, note: end.estimated ? t.endEstimated : ''}
  ]});
 }
 return {kind: 'figures', title: t.results, groups};
}

function cashChart(calc, lang) {
 const t = TEXT[lang];
 const series = calc.results.map(r => {
  let x = 0; const pts = [{x: 0, v: -r.flow.quote}];
  for (const y of r.flow.years) { x += y.fraction; pts.push({x: Math.round(x * 100) / 100, v: Math.round(y.cum)}); }
  return {name: L(r.cohort.label, lang), tone: TONES[r.cohort.id] || 'context', line: true, points: pts};
 });
 // Label the starting cost once and each line's end total; ends that share a year go right and below.
 const endPlace = ['above', 'end', 'below'];
 series.forEach((s, i) => {
  if (i === 0) Object.assign(s.points[0], {display: fmtMoney(s.points[0].v, lang), label: 'end'});
  const p = s.points.at(-1);
  if (s.points.length > 1) Object.assign(p, {display: fmtMoney(p.v, lang), label: series.length === 1 ? 'above' : endPlace[i] || 'above'});
 });
 const xmax = Math.max(1, ...calc.results.map(r => Math.ceil(r.flow.span)));
 const vals = series.flatMap(s => s.points.map(p => p.v));
 const step = 10000, lo = Math.floor(Math.min(0, ...vals) / step) * step, hi = Math.ceil(Math.max(0, ...vals) / step) * step || step;
 const ticks = []; for (let x = 0; x <= xmax; x += 5) ticks.push({x, label: fmtNum(x, lang)});
 return {kind: 'dots', title: t.cashTitle, subtitle: t.cashSub, xmin: 0, xmax, ticks,
  panels: [{min: lo, max: hi, height: 240, refs: [{v: 0, label: t.breakEven, tone: 'context'}], series}],
  legend: series.map(s => ({label: s.name, tone: s.tone})), alt: t.cashAlt};
}

function scenarioChart(calc, lang) {
 const t = TEXT[lang];
 const max = Math.max(1, ...calc.results.map(r => Math.ceil(r.flow.span)));
 return {kind: 'bars', title: t.scenTitle, subtitle: t.scenSub, max, note: t.scenNote,
  groups: calc.results.map(r => ({label: L(r.cohort.label, lang), bars: r.scenarios.map(s => ({
   name: t.scen[s.id], detail: t.scenDetail(s), value: s.payback ?? 0, tone: s.id === 'base' ? (TONES[r.cohort.id] || 'context') : 'context', hollow: s.payback === null,
   display: s.payback === null ? t.notReached : fmtYears(s.payback, lang)
  }))}))};
}

const chart = (c, lang) => articleChart(c, lang).replace('<details class="chart-data" open>', '<details class="chart-data">');

export function renderResults(calc, lang) {
 const t = TEXT[lang];
 const msgs = [];
 if (calc.errors.length) msgs.push(`<div class="rp-alert" role="alert"><strong>${esc(t.fixHeading)}</strong><ul>${calc.errors.map(e => `<li>${esc(t.errors[e] || e)}</li>`).join('')}</ul></div>`);
 if (calc.blocked) msgs.push(`<div class="rp-alert" role="alert"><p>${esc(t.blocked[calc.blocked])}</p><p>${esc(t.disclaimer3)}</p></div>`);
 if (msgs.length) return msgs.join('');
 const warn = calc.warnings.length ? `<div class="rp-note">${calc.warnings.map(w => `<p>${esc(t.warnings[w])}</p>`).join('')}</div>` : '';
 return `${warn}${chart(figuresChart(calc, lang), lang)}${chart(cashChart(calc, lang), lang)}${chart(scenarioChart(calc, lang), lang)}<p class="rp-disclaimer">${esc(t.disclaimer1)}</p>`;
}

export function renderAssumptions(lang, tariffs) {
 const t = TEXT[lang], a = t.assume;
 const cite = tariffs.cohorts.filter((c, i, all) => all.findIndex(x => x.citation.url === c.citation.url) === i)
  .map(c => ({url: c.citation.url, name: c.citation.name}));
 const src = [...cite, ...SOURCES].map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(L(s.name, lang))}</a></li>`).join('');
 return `<details class="rp-assumptions"><summary>${esc(t.assumptions)}</summary><ul>${['scope', 'tariff', 'q1', 'start', 'end', 'valid', 'after', 'settle', 'costs', 'yield'].map(k => `<li>${esc(a[k])}</li>`).join('')}</ul><h3>${esc(t.sourcesHeading)}</h3><ul class="rp-sources">${src}</ul><p class="minor">${esc(t.checked)}: <time datetime="${esc(tariffs.checkedAt)}">${esc(fmtDate(tariffs.checkedAt, lang))}</time> · <a href="/data/rooftop-tariffs.json">rooftop-tariffs.json</a> (${esc(tariffs.version)})</p></details><p class="rp-disclaimer">${esc(t.disclaimer2)}</p><p class="rp-disclaimer">${esc(t.disclaimer3)}</p>`;
}

export function toCSV(calc, lang) {
 const head = ['period', 'year', 'share_of_year', 'production_kwh', 'tariff_receipts_ils', 'bill_savings_ils', 'maintenance_ils', 'replacement_ils', 'net_cash_ils', 'cumulative_ils'];
 const rows = [head.join(',')];
 for (const r of calc.results) {
  rows.push([r.cohort.id, 0, '', '', '', '', '', '', (-r.flow.quote).toFixed(2), (-r.flow.quote).toFixed(2)].join(','));
  for (const y of r.flow.years) rows.push([r.cohort.id, y.k, y.fraction.toFixed(4), y.production.toFixed(1), y.receipts.toFixed(2), y.savings.toFixed(2), y.om.toFixed(2), y.replacement.toFixed(2), y.cf.toFixed(2), y.cum.toFixed(2)].join(','));
 }
 return rows.join('\n') + '\n';
}

export function readForm(form) {
 const raw = {};
 for (const k of Object.keys(DEFAULTS)) {
  const el = form.elements[k];
  if (!el) continue;
  if ((typeof RadioNodeList !== 'undefined' && el instanceof RadioNodeList) || (el.length && el[0]?.type === 'radio')) { raw[k] = el.value; continue; }
  if (el.type === 'date') { raw[k] = el.value; continue; }
  if (k === 'importPrice' && el.value === '') { raw[k] = 0; continue; }
  const scale = Number(el.dataset.scale || 1);
  raw[k] = el.value === '' ? NaN : Number(el.value) / scale;
 }
 return raw;
}

export function mount(root, lang, tariffs) {
 const form = root.querySelector('#rp-form'), out = root.querySelector('#rp-results'), csv = root.querySelector('#rp-csv');
 if (!form || !out) return;
 let last = null, timer = 0;
 const sync = () => {
  form.querySelector('[data-field="requestDate"]').hidden = form.elements.requestStatus.value !== 'filed';
  form.querySelector('[data-surplus]').hidden = form.elements.mode.value !== 'surplus';
 };
 const run = () => {
  sync();
  last = calculate(readForm(form), tariffs);
  out.innerHTML = renderResults(last, lang);
  for (const el of form.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
  for (const e of last.errors) { const el = form.elements[e === 'codBeforeRequest' ? 'cod' : e]; if (el && el.setAttribute) el.setAttribute('aria-invalid', 'true'); }
  if (last.blocked === 'overCap' || last.blocked === 'existing') for (const k of ['acKw', 'existingKw']) form.elements[k].setAttribute('aria-invalid', 'true');
  if (last.blocked === 'outsidePeriods') form.elements.requestDate.setAttribute('aria-invalid', 'true');
  if (csv) csv.hidden = !last.results.length;
 };
 form.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 250); });
 form.addEventListener('change', run);
 form.addEventListener('submit', e => { e.preventDefault(); run(); out.focus({preventScroll: false}); });
 form.addEventListener('reset', () => setTimeout(run, 0));
 if (csv) csv.addEventListener('click', () => {
  if (!last?.results.length) return;
  const url = URL.createObjectURL(new Blob([toCSV(last, lang)], {type: 'text/csv'}));
  const a = document.createElement('a'); a.href = url; a.download = `spfi-rooftop-payback-${israelToday()}.csv`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
 });
 run();
}

export async function boot(lang) {
 const root = document.getElementById('rooftop-payback');
 if (!root) return;
 try {
  const res = await fetch('/data/rooftop-tariffs.json', {cache: 'no-cache'});
  if (!res.ok) throw new Error(res.status);
  mount(root, lang, await res.json());
 } catch {
  const out = root.querySelector('#rp-results');
  if (out) out.insertAdjacentHTML('afterbegin', `<div class="rp-alert" role="alert"><p>${lang === 'he' ? 'טעינת נתוני התעריפים נכשלה, ולכן המחשבון אינו מתעדכן. התוצאות שלהלן הן דוגמת ברירת המחדל.' : 'The tariff data did not load, so the calculator cannot update. The results below are the default example.'}</p></div>`);
 }
}

export {SCENARIOS};
