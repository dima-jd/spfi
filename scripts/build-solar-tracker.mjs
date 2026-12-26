#!/usr/bin/env node
// Builds the SPFI Israel solar tracker: data/solar-tracker.json, one chart file per chart in
// assets/chart-data/solar-tracker-*.json, and the static EN/HE pages at /LANG/solar-tracker/.
// Input: data/solar-tracker-source.json (monthly series parsed from the official files, see its "sources").
// The charts are drawn by article-charts.js, the same renderer as article charts, so the page
// reads without JavaScript and redraws from the chart files when they change.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {articleChart} from '../article-charts.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const src=JSON.parse(readFileSync(join(root,'data/solar-tracker-source.json'),'utf8'));
const ART=Object.fromEntries(JSON.parse(readFileSync(join(root,'articles.json'),'utf8')).map(a=>[a.id,a]));
const REL=['israel-solar-month-by-month-2020-2026','how-to-read-electricity-authority-register','storage-policy-tama1-amendment','dimona-edf-financial-close','counting-agripv-register-122-plans'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b=(en,he)=>({en,he});
const fmt=(n,d=0)=>n==null?null:Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const MONTHS=[['J','ינו'],['F','פבר'],['M','מרץ'],['A','אפר'],['M','מאי'],['J','יוני'],['J','יולי'],['A','אוג'],['S','ספט'],['O','אוק'],['N','נוב'],['D','דצמ']].map(([en,he])=>({en,he}));
const S=src.sources;
const link=k=>({label:S[k].label,url:S[k].url});
const pv=src.pv, years=[2024,2025,2026];
const sumY=(y,k='all',to=12)=>pv.filter(r=>+r.month.slice(0,4)===y&&+r.month.slice(5)<=to&&r[k]!=null).reduce((s,r)=>s+r[k],0);
const tot={2024:sumY(2024),2025:sumY(2025),2026:sumY(2026)};
const jo25=sumY(2025,'all',10),drop=Math.round((1-tot[2026]/jo25)*100);
const rowsN=y=>pv.filter(r=>+r.month.slice(0,4)===y).reduce((s,r)=>s+(r.rows||0),0);
const common={checkedDate:src.checkedDate,sourceCheckType:'new-source-recheck'};
const charts=[];
const add=c=>{c.id='solar-tracker-'+(charts.length+1);c.dataPath=`/assets/chart-data/${c.id}.json`;charts.push({...common,...c});return c.id;};

add({kind:'figures',
 title:b('Israel solar tracker: the latest official figures','מעקב הסולארי של ישראל: הנתונים הרשמיים האחרונים'),
 subtitle:b('Four different measures. They are not one total and should not be added up.','ארבעה מדדים שונים. הם אינם סכום אחד ואין לחבר ביניהם.'),
 groups:[{items:[
  {value:b(fmt(tot[2026]),fmt(tot[2026])),unit:b('MW','מגה־ואט'),label:b('Solar that entered commercial operation, January to October 2026','סולארי שנכנס להפעלה מסחרית, ינואר עד אוקטובר 2026'),tone:'accent',note:b(`${drop}% less than the ${fmt(jo25)} MW of January to October 2025`,`${drop}% פחות מ־${fmt(jo25)} מגה־ואט בינואר עד אוקטובר 2025`)},
  {value:b(fmt(tot[2025]),fmt(tot[2025])),unit:b('MW','מגה־ואט'),label:b('Solar that entered commercial operation in 2025','סולארי שנכנס להפעלה מסחרית ב־2025'),tone:'second',note:b(`${fmt(tot[2024])} MW in 2024`,`${fmt(tot[2024])} מגה־ואט ב־2024`)},
  {value:b(`${src.agro.approved} of ${src.agro.plans}`,`${src.agro.approved} מתוך ${src.agro.plans}`),label:b('AgriPV plans in the Planning Administration register that are approved','תוכניות אגרו־וולטאיות במרשם מינהל התכנון שאושרו'),tone:'accent',note:b('Approved plans, not built fields','תוכניות מאושרות, לא שדות שנבנו')},
  {value:b('557','557'),unit:b('MW','מגה־ואט'),label:b('Electricity storage installed at the end of 2024','אגירת חשמל מותקנת בסוף 2024'),tone:'context',note:b('The latest national figure SPFI has found; about 3,428 MWh on assumed hours','הנתון הארצי האחרון ש־SPFI מצאה; כ־3,428 מגה־ואט־שעה לפי שעות אגירה משוערות')}
 ]}],
 note:b(`Solar figures sum every photovoltaic row in the Electricity Authority's October 2026 register by its recorded date of commercial operation. November and December 2026 are not out yet.`,`נתוני הסולארי הם סכום כל שורות הפוטו־וולטאי במרשם רשות החשמל מאוקטובר 2026, לפי מועד ההפעלה המסחרית הרשום. נובמבר ודצמבר 2026 עוד לא פורסמו.`),
 sources:[link('register'),link('agro'),link('report')],
 alt:b(`Four figures: ${fmt(tot[2026])} MW of solar entered commercial operation from January to October 2026, ${drop}% less than a year earlier; ${fmt(tot[2025])} MW in 2025; ${src.agro.approved} of ${src.agro.plans} AgriPV plans approved; 557 MW of storage at the end of 2024.`,`ארבעה נתונים: ${fmt(tot[2026])} מגה־ואט סולארי נכנסו להפעלה מסחרית בינואר עד אוקטובר 2026, ${drop}% פחות משנה קודם; ${fmt(tot[2025])} מגה־ואט ב־2025; ${src.agro.approved} מתוך ${src.agro.plans} תוכניות אגרו־וולטאיות אושרו; 557 מגה־ואט אגירה בסוף 2024.`)});

const monthRows=years.map((y,i)=>({label:b(String(y)+(y===2026?'*':''),String(y)+(y===2026?'*':'')),
 values:Array.from({length:12},(_,m)=>{const r=pv.find(x=>x.month===`${y}-${String(m+1).padStart(2,'0')}`);return r&&r.all!=null?Math.round(r.all*10)/10:null;}),
 total:b(fmt(tot[y]),fmt(tot[y])),tone:y===2026?'accent':'context'}));
add({kind:'monthly',months:MONTHS,totalLabel:b('Year, MW','שנה, מגה־ואט'),rows:monthRows,
 title:b('New solar capacity by month it began commercial operation','הספק סולארי חדש לפי חודש תחילת ההפעלה המסחרית'),
 subtitle:b('MW, from the Electricity Authority register, October 2026 edition','מגה־ואט, ממרשם רשות החשמל, מהדורת אוקטובר 2026'),
 note:b('*2026 is January to October; November and December are blank, not zero. Recent months tend to grow when later editions add facilities under the month they started. One large facility can make a month spike.','*2026 הוא ינואר עד אוקטובר; נובמבר ודצמבר ריקים, לא אפס. החודשים האחרונים נוטים לגדול כשמהדורות מאוחרות מוסיפות מתקנים תחת החודש שבו התחילו לפעול. מתקן גדול אחד יכול להקפיץ חודש.'),
 sources:[link('register')],
 alt:b(`Monthly new solar capacity, 2024 to October 2026. Yearly totals ${fmt(tot[2024])} MW in 2024, ${fmt(tot[2025])} MW in 2025 and ${fmt(tot[2026])} MW from January to October 2026.`,`הספק סולארי חדש בכל חודש, 2024 עד אוקטובר 2026. סיכומים שנתיים: ${fmt(tot[2024])} מגה־ואט ב־2024, ${fmt(tot[2025])} ב־2025 ו־${fmt(tot[2026])} בינואר עד אוקטובר 2026.`)});

const BANDS=[['le15kw','Up to 15 kW','עד 15 קילו־ואט','context'],['15-100kw','15 to 100 kW','15 עד 100 קילו־ואט','second'],['100-630kw','100 to 630 kW','100 עד 630 קילו־ואט','warm'],['0.63-5mw','630 kW to 5 MW','630 קילו־ואט עד 5 מגה־ואט','muted'],['gt5mw','Over 5 MW','מעל 5 מגה־ואט','accent']];
add({kind:'stack',max:Math.ceil(Math.max(...years.map(y=>tot[y]))/100)*100,
 title:b('Most of the 2026 slowdown is in the largest fields','רוב ההאטה ב־2026 היא בשדות הגדולים ביותר'),
 subtitle:b('Solar entering commercial operation by size of each register row, MW','סולארי שנכנס להפעלה מסחרית לפי גודל כל שורה במרשם, מגה־ואט'),
 rows:years.map(y=>({label:b(y===2026?'2026, Jan to Oct':String(y),y===2026?'2026, ינו׳ עד אוק׳':String(y)),total:b(`${fmt(tot[y])} MW`,`${fmt(tot[y])} מגה־ואט`),
  segments:BANDS.map(([k,en,he,tn])=>{const v=sumY(y,k);return {v:Math.round(v*10)/10,display:b(fmt(v),fmt(v)),label:b(en,he),tone:tn};})})),
 note:b('Size bands are SPFI\'s, set on each row\'s MW; they are not the Authority\'s tariff classes. A register row is not always one whole installation. The register does not say whether its MW are AC or DC.','טווחי הגודל נקבעו ב־SPFI לפי ההספק של כל שורה; הם אינם מסלולי התעריף של הרשות. שורה במרשם אינה תמיד מתקן שלם אחד. המרשם אינו מציין אם ההספק הוא AC או DC.'),
 sources:[link('register')],
 alt:b(`Stacked bars by size. Over 5 MW: ${fmt(sumY(2024,'gt5mw'))} MW in 2024, ${fmt(sumY(2025,'gt5mw'))} in 2025, ${fmt(sumY(2026,'gt5mw'))} in January to October 2026. 15 to 100 kW: ${fmt(sumY(2024,'15-100kw'))}, ${fmt(sumY(2025,'15-100kw'))} and ${fmt(sumY(2026,'15-100kw'))}.`,`עמודות מוערמות לפי גודל. מעל 5 מגה־ואט: ${fmt(sumY(2024,'gt5mw'))} מגה־ואט ב־2024, ${fmt(sumY(2025,'gt5mw'))} ב־2025, ${fmt(sumY(2026,'gt5mw'))} בינואר עד אוקטובר 2026. 15 עד 100 קילו־ואט: ${fmt(sumY(2024,'15-100kw'))}, ${fmt(sumY(2025,'15-100kw'))} ו־${fmt(sumY(2026,'15-100kw'))}.`)});

const stY=y=>sumY(y,'storagePairedPV');
add({kind:'groups',
 title:b('Storage: three different numbers, none of them a monthly count','אגירה: שלושה מספרים שונים, ואף אחד מהם אינו ספירה חודשית'),
 subtitle:b('What official sources show about batteries and other storage','מה המקורות הרשמיים מראים על סוללות ואגירה אחרת'),
 groups:[
  {label:b('Installed, national total','מותקן, סך ארצי'),tone:'accent',items:[
   {name:b('All storage at the end of 2024','כל האגירה בסוף 2024'),value:b('557 MW','557 מגה־ואט'),detail:b('About 3,428 MWh, on an assumed 4 hours for batteries and 8 for pumped storage; Electricity Authority report, September 2025','כ־3,428 מגה־ואט־שעה, לפי הנחה של 4 שעות לסוללות ו־8 לאגירה שאובה; דוח רשות החשמל, ספטמבר 2025')},
   {name:b('Kochav HaYarden pumped storage, connected February 2025','אגירה שאובה בכוכב הירדן, חוברה בפברואר 2025'),value:b('344 MW','344 מגה־ואט'),detail:b('Water, not batteries; same report','מים, לא סוללות; אותו דוח')}]},
  {label:b('Awarded, not yet operating','זכו במכרז, עוד לא פועלים'),tone:'second',items:[
   {name:b('High-voltage batteries, decision 70501, February 2025','סוללות במתח עליון, החלטה 70501, פברואר 2025'),value:b('1,500 MW','1,500 מגה־ואט'),detail:b('11 plants, four hours each','11 מתקנים, ארבע שעות כל אחד')}]},
  {label:b('Solar at sites listed with storage (a stand-in, not battery size)','סולארי באתרים שרשומים עם אגירה (מדד עקיף, לא גודל הסוללה)'),tone:'context',items:years.map(y=>({name:b(y===2026?'2026, January to October':String(y),y===2026?'2026, ינואר עד אוקטובר':String(y)),value:b(`${fmt(stY(y))} MW of solar`,`${fmt(stY(y))} מגה־ואט סולארי`),detail:b('Register category "combined with storage"; the MW are the solar panels\', not the battery\'s','קטגוריית "משולב אגירה" במרשם; ההספק הוא של הפאנלים, לא של הסוללה')}))}],
 note:b('SPFI has not found an official monthly count of storage connected to the grid. The three groups measure different things and should not be added.','SPFI לא מצאה ספירה חודשית רשמית של אגירה שחוברה לרשת. שלוש הקבוצות מודדות דברים שונים ואין לחבר ביניהן.'),
 sources:[link('report'),link('d70501'),link('register')],
 alt:b('Storage figures: 557 MW installed at the end of 2024, including about 3,428 MWh; 344 MW pumped storage connected February 2025; 1,500 MW of batteries awarded February 2025 and not yet operating; solar at sites listed with storage by year.','נתוני אגירה: 557 מגה־ואט מותקנים בסוף 2024, כ־3,428 מגה־ואט־שעה; 344 מגה־ואט אגירה שאובה חוברו בפברואר 2025; 1,500 מגה־ואט סוללות זכו בפברואר 2025 ועוד לא פועלים; סולארי באתרים שרשומים עם אגירה לפי שנה.')});

add({kind:'status',
 title:b('State tender awards for solar and storage, 2024 to 2026','זכיות במכרזי המדינה לסולארי ולאגירה, 2024 עד 2026'),
 subtitle:b('Awards SPFI has checked; the spacing is not to scale','זכיות ש־SPFI בדקה; המרווחים אינם בקנה מידה'),
 items:[
  {tone:'accent',date:b('Q3 2024','רבעון 3, 2024'),name:b('Ashalim PV3 solar field','שדה סולארי אשלים PV3'),status:b('Under construction','בהקמה'),facts:[{label:b('Size','היקף'),value:b('100 MW contracted','100 מגה־ואט חוזי')},{label:b('Price','מחיר'),value:b('Not published','לא פורסם')}],statusNote:b('Ashalim 3 Green Energy; financial close at the end of 2025','אשלים 3 אנרגיה ירוקה; סגירה פיננסית בסוף 2025')},
  {tone:'accent',date:b('Aug 2024','אוגוסט 2024'),name:b('Dimona solar field, second tender','שדה סולארי דימונה, מכרז שני'),status:b('Financial close; not yet operating','סגירה פיננסית; עוד לא פועל'),facts:[{label:b('Size','היקף'),value:b('265 MW','265 מגה־ואט')},{label:b('Price','מחיר'),value:b('Below 6.5 agorot per kWh, 25 years','פחות מ־6.5 אגורות לקוט״ש, 25 שנה')}],statusNote:b('EDF Renewables; financial close 30 April 2026, power expected late 2028 or early 2029','EDF אנרגיות מתחדשות; סגירה פיננסית ב־30 באפריל 2026, חשמל צפוי בסוף 2028 או בתחילת 2029')},
  {tone:'second',date:b('12 Feb 2025','12 בפברואר 2025'),name:b('High-voltage battery tender, decision 70501','מכרז סוללות במתח עליון, החלטה 70501'),status:b('Awarded; not yet operating','הוענק; עוד לא פועל'),facts:[{label:b('Size','היקף'),value:b('1,500 MW, 11 plants','1,500 מגה־ואט, 11 מתקנים')},{label:b('Price','מחיר'),value:b('1.80 to 3.83 agorot per available kW','1.80 עד 3.83 אגורות לקו״ט זמין')}],statusNote:b('Paid on the capacity available in each half-hour, monthly; not a price per kWh','משולם לפי ההספק הזמין בכל חצי שעה, מדי חודש; אינו מחיר לקוט״ש')}],
 note:b('Open tenders, land deals, framework agreements and connection quotas are left out: they are not awards for a set amount of power.','מכרזים פתוחים, עסקאות קרקע, הסכמי מסגרת ומכסות חיבור אינם כלולים: הם אינם זכייה בכמות הספק מוגדרת.'),
 sources:[link('dimona'),link('d70501')],
 alt:b('Three awards: Ashalim PV3, 100 MW, Q3 2024, price not published; Dimona, 265 MW, August 2024, below 6.5 agorot per kWh; high-voltage batteries, 1,500 MW, February 2025, 1.80 to 3.83 agorot per available kW.','שלוש זכיות: אשלים PV3, 100 מגה־ואט, רבעון 3 2024, מחיר לא פורסם; דימונה, 265 מגה־ואט, אוגוסט 2024, פחות מ־6.5 אגורות לקוט״ש; סוללות במתח עליון, 1,500 מגה־ואט, פברואר 2025, 1.80 עד 3.83 אגורות לקו״ט זמין.')});

const ag=src.agro, agY=y=>Object.entries(ag.byMonth).filter(([k])=>k.startsWith(String(y))).reduce((s,[,v])=>s+v,0);
add({kind:'monthly',months:MONTHS,totalLabel:b('Year','שנה'),max:Math.max(...Object.values(ag.byMonth)),
 title:b('AgriPV plans approved, by month the approval was published','תוכניות אגרו־וולטאיות שאושרו, לפי חודש פרסום האישור'),
 subtitle:b('Number of currently approved site plans in the Planning Administration AGRO register','מספר תוכניות האתר המאושרות כיום במרשם AGRO של מינהל התכנון'),
 rows:years.map(y=>({label:b(String(y)+(y===2026?'*':''),String(y)+(y===2026?'*':'')),values:Array.from({length:12},(_,m)=>{const k=`${y}-${String(m+1).padStart(2,'0')}`;if(y===2026&&m===11)return ag.byMonth[k]??0;return ag.byMonth[k]??0;}),total:b(String(agY(y)),String(agY(y))),tone:y===2026?'accent':'context'})),
 note:b(`*2026 is to ${ag.readDateText.en}, when SPFI read the register. Plans are counted by the date their approval was published in the official gazette; past months can change if the register corrects a date. ${ag.undated} approved plans have no publication date yet and are not counted. Earlier years: ${agY(2021)} in 2021 and ${agY(2023)} in 2023, plus the national framework plan for AgriPV research, published September 2023. A plan is not a field: approval does not mean anything has been built.`,`*2026 עד ${ag.readDateText.he}, המועד שבו SPFI קראה את המרשם. התוכניות נספרות לפי מועד פרסום האישור ברשומות; חודשים קודמים עשויים להשתנות אם המרשם יתקן תאריך. ל־${ag.undated} תוכניות מאושרות עוד אין מועד פרסום והן אינן נספרות. שנים קודמות: ${agY(2021)} ב־2021 ו־${agY(2023)} ב־2023, ובנוסף תוכנית המתאר הארצית למחקר אגרו־וולטאי, שפורסמה בספטמבר 2023. תוכנית אינה שדה: אישור אינו אומר שמשהו נבנה.`),
 sources:[link('agro')],
 alt:b(`AgriPV plan approvals by month: ${agY(2024)} in 2024, ${agY(2025)} in 2025 and ${agY(2026)} in 2026 to ${ag.readDateText.en}.`,`אישורי תוכניות אגרו־וולטאיות לפי חודש: ${agY(2024)} ב־2024, ${agY(2025)} ב־2025 ו־${agY(2026)} ב־2026 עד ${ag.readDateText.he}.`)});

for(const c of charts)writeFileSync(join(root,'assets/chart-data',c.id+'.json'),JSON.stringify(c,null,1)+'\n');
const dataOut={title:b('SPFI Israel solar tracker','מעקב הסולארי של SPFI לישראל'),checkedDate:src.checkedDate,
 measures:b('Four separate measures: solar entering commercial operation (MW), storage benchmarks, state tender awards, and AgriPV plan approvals. They are not one total.','ארבעה מדדים נפרדים: סולארי שנכנס להפעלה מסחרית (מגה־ואט), נתוני ייחוס לאגירה, זכיות במכרזי המדינה ואישורי תוכניות אגרו־וולטאיות. הם אינם סכום אחד.'),
 sources:S,pvMonthly:pv,pvYearly:years.map(y=>({year:y,mw:Math.round(tot[y]*1000)/1000,registerRows:rowsN(y),months:y===2026?'Jan-Oct':'Jan-Dec'})),agro:ag,charts:charts.map(c=>c.dataPath)};
writeFileSync(join(root,'data/solar-tracker.json'),JSON.stringify(dataOut,null,1)+'\n');

const T={
 en:{title:'Israel solar tracker',desc:'Solar capacity entering operation each month, storage, state tender awards and AgriPV plan approvals in Israel, from the official records, with the source and date of each figure.',
  lede:'How much solar Israel actually connects each month, what storage exists, which state tenders were won, and how many AgriPV plans are approved. Each figure comes from an official record, with its date. The four measures stay apart: an approved plan is not a built field, and an award is not a working plant.',
  updated:'Figures checked',data:'Tracker data (JSON)',
  p:[
   ['Solar entering operation','The Electricity Authority publishes a register of every connected renewable facility with the date it began commercial operation. Its October 2026 edition, updated on 29 November 2026, is the latest. Adding up its solar rows gives the build-out month by month.'],
   ['By size','The fall in 2026 comes mostly from the largest fields. Rooftop-size systems of 15 to 100 kW held steady, at about 190 MW in each of 2025 and 2026 to October.'],
   ['Storage','Storage is the weakest series. The Authority\'s September 2025 report gives a national total for the end of 2024. The register marks solar facilities that are combined with storage, but it gives the panels\' power, not the battery\'s. SPFI shows that only as a stand-in.'],
   ['Tender awards','Only awards that fix an amount of power are listed. Prices are as published and are not adjusted for inflation.'],
   ['AgriPV approvals','The Planning Administration\'s AGRO layer lists agrivoltaic plans and their status. SPFI counts approved site plans by the month their approval was published.']],
  unknownH:'What SPFI does not know yet',
  unknown:'how much solar connected in November and December 2026, until the Authority publishes its next register edition; how much battery capacity, in MW and MWh, has connected since the end of 2024; the exact winning prices for Ashalim PV3 and Dimona; and how many approved AgriPV plans have been built.',
  sourcesH:'Sources and updates',
  how:'Each chart names the edition or reading date it was built from. When the Electricity Authority publishes a new register edition, SPFI re-reads it and rebuilds the page. Tender awards and storage figures are added only after SPFI reads the issuer\'s own document. Later editions can change past months.',
  related:'Related reading',
  nav:['Home','Solar in numbers','Tenders & deadlines','Search'],other:'עברית',
  foot:'Independent, source-based reporting. Each official source is the authority for its own figures.'},
 he:{title:'מעקב הסולארי של ישראל',desc:'הספק סולארי שנכנס להפעלה בכל חודש, אגירה, זכיות במכרזי המדינה ואישורי תוכניות אגרו־וולטאיות בישראל, מתוך הרשומות הרשמיות, עם המקור והתאריך של כל נתון.',
  lede:'כמה סולארי ישראל מחברת בפועל בכל חודש, כמה אגירה קיימת, אילו מכרזים של המדינה הוענקו וכמה תוכניות אגרו־וולטאיות אושרו. כל נתון מגיע מרשומה רשמית, עם התאריך שלו. ארבעת המדדים נשארים נפרדים: תוכנית מאושרת אינה שדה בנוי, וזכייה במכרז אינה תחנה פועלת.',
  updated:'הנתונים נבדקו',data:'נתוני המעקב (JSON)',
  p:[
   ['סולארי שנכנס להפעלה','רשות החשמל מפרסמת מרשם של כל מתקני האנרגיה המתחדשת המחוברים, עם המועד שבו כל אחד התחיל לפעול מסחרית. מהדורת אוקטובר 2026, שעודכנה ב־29 בנובמבר 2026, היא האחרונה. סכום שורות הסולארי בה נותן את קצב ההקמה חודש אחר חודש.'],
   ['לפי גודל','הירידה ב־2026 מגיעה בעיקר מהשדות הגדולים ביותר. מערכות בגודל גג, 15 עד 100 קילו־ואט, נשארו יציבות, כ־190 מגה־ואט ב־2025 וכך גם ב־2026 עד אוקטובר.'],
   ['אגירה','האגירה היא הסדרה החלשה ביותר. הדוח של הרשות מספטמבר 2025 נותן סך ארצי לסוף 2024. המרשם מסמן מתקנים סולאריים שמשולבים באגירה, אבל רושם את הספק הפאנלים ולא את הספק הסוללה. SPFI מציגה זאת רק כמדד עקיף.'],
   ['זכיות במכרזים','מופיעות רק זכיות שקובעות כמות הספק. המחירים כפי שפורסמו ואינם מתואמים לאינפלציה.'],
   ['אישורי אגרו־וולטאיקה','שכבת AGRO של מינהל התכנון מונה תוכניות אגרו־וולטאיות ואת מעמדן. SPFI סופרת תוכניות אתר מאושרות לפי החודש שבו פורסם האישור.']],
  unknownH:'מה SPFI עוד לא יודעת',
  unknown:'כמה סולארי חובר בנובמבר ובדצמבר 2026, עד שהרשות תפרסם את מהדורת המרשם הבאה; כמה הספק סוללות, במגה־ואט ובמגה־ואט־שעה, חובר מאז סוף 2024; מה המחירים המדויקים שזכו במכרזי אשלים PV3 ודימונה; וכמה מהתוכניות האגרו־וולטאיות המאושרות נבנו.',
  sourcesH:'מקורות ועדכונים',
  how:'כל תרשים מציין את המהדורה או את תאריך הקריאה שממנה נבנה. כשרשות החשמל מפרסמת מהדורה חדשה של המרשם, SPFI קוראת אותה מחדש ובונה את העמוד מחדש. זכיות במכרזים ונתוני אגירה מתווספים רק אחרי ש־SPFI קוראת את מסמך המפרסם עצמו. מהדורות מאוחרות יכולות לשנות חודשים קודמים.',
  related:'לקריאה נוספת',
  nav:['דף הבית','סולארי במספרים','מכרזים ומועדים','חיפוש'],other:'EN',
  foot:'דיווח עצמאי מבוסס מקורות. כל מקור רשמי הוא הסמכות לנתונים שלו.'}};
const heDate=d=>{const [y,m,dd]=d.split('-').map(Number);return `${dd} ב${['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'][m-1]} ${y}`;};
const enDate=d=>{const [y,m,dd]=d.split('-').map(Number);return `${dd} ${['January','February','March','April','May','June','July','August','September','October','November','December'][m-1]} ${y}`;};
const order=[0,1,2,3,4,5];
for(const lang of ['en','he']){
 const t=T[lang],o=lang==='en'?'he':'en',url=`https://spfi.co.il/${lang}/solar-tracker/`;
 const ch=i=>articleChart(charts[i],lang);
 const sec=(i,h,p,chartIdx)=>`<section class="tracker-section" aria-labelledby="ts-${i}"><h2 id="ts-${i}">${esc(h)}</h2><p>${esc(p)}</p>${chartIdx.map(ch).join('')}</section>`;
 const srcList=Object.values(S).map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label[lang])}</a>${s.read?` · ${esc(lang==='he'?'נקרא: ':'Read: ')}${esc(lang==='he'?heDate(s.read):enDate(s.read))}`:''}</li>`).join('');
 const ld={'@context':'https://schema.org','@type':'Dataset',name:t.title,description:t.desc,url,inLanguage:lang,dateModified:src.checkedDate,creator:{'@type':'Organization',name:'SPFI',url:'https://spfi.co.il/'},isAccessibleForFree:true,temporalCoverage:'2024-01/2026-12',spatialCoverage:'Israel',distribution:{'@type':'DataDownload',encodingFormat:'application/json',contentUrl:'https://spfi.co.il/data/solar-tracker.json'}};
 const navHref=[`/${lang}/`,`/${lang}/israel-solar-in-numbers/`,`/${lang}/tenders-deadlines/`,`/${lang}/search/`];
 const html=`<!doctype html>
<html lang="${lang}" dir="${lang==='he'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#075940">
<title>${esc(t.title)} — SPFI</title><meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="https://spfi.co.il/en/solar-tracker/"><link rel="alternate" hreflang="he" href="https://spfi.co.il/he/solar-tracker/">
<meta property="og:site_name" content="SPFI"><meta property="og:type" content="website"><meta property="og:title" content="${esc(t.title)} — SPFI"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://spfi.co.il/assets/photos/pexels-kelly-11815854.jpg"><meta property="og:image:alt" content="${lang==='he'?'שורות מקבילות של פאנלים סולאריים במבט מלמעלה':'Parallel rows of solar panels viewed from above'}"><meta property="og:locale" content="${lang==='he'?'he_IL':'en_US'}"><meta property="og:locale:alternate" content="${lang==='he'?'en_US':'he_IL'}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/tender-calendar.css"><link rel="stylesheet" href="/article-reader.css"><link rel="stylesheet" href="/solar-tracker.css">
<script type="module">import {bindArticleCharts} from '/article-charts.js';bindArticleCharts(document,'${lang}');</script>
<script type="application/ld+json" id="tracker-ld">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
</head><body class="tender-page tracker-page">
<a class="skip" href="#main">${lang==='he'?'דילוג לתוכן':'Skip to content'}</a>
<header><div class="wrap header-row"><a class="brand" href="/${lang}/" aria-label="SPFI"><img class="brand-logo" src="/assets/brand/spfi-logo.svg" alt="SPFI" width="128" height="36"><small>SOLAR PLATFORM<br>FOR ISRAEL</small></a><nav class="hub-nav" aria-label="${lang==='he'?'ניווט':'Navigation'}">${t.nav.map((n,i)=>`<a href="${navHref[i]}">${esc(n)}</a>`).join('')}<a href="/${o}/solar-tracker/" hreflang="${o}" lang="${o}">${t.other}</a></nav></div></header>
<main id="main" class="wrap tender-main tracker-main" tabindex="-1">
<section class="calendar-hero"><span class="eyebrow">SPFI / ${lang==='he'?'ישראל':'ISRAEL'}</span><h1>${esc(t.title)}</h1><p>${esc(t.lede)}</p><p class="calendar-snapshot">${esc(t.updated)}: <time datetime="${src.checkedDate}">${esc(lang==='he'?heDate(src.checkedDate):enDate(src.checkedDate))}</time> · <a href="/data/solar-tracker.json">${esc(t.data)}</a></p></section>
${ch(0)}
${sec(1,t.p[0][0],t.p[0][1],[1])}
${sec(2,t.p[1][0],t.p[1][1],[2])}
${sec(3,t.p[2][0],t.p[2][1],[3])}
${sec(4,t.p[3][0],t.p[3][1],[4])}
${sec(5,t.p[4][0],t.p[4][1],[5])}
<section class="tracker-section"><p class="tracker-unknown"><strong>${esc(t.unknownH)}:</strong> ${esc(t.unknown)}</p></section>
<section class="tracker-section" aria-labelledby="ts-src"><h2 id="ts-src">${esc(t.sourcesH)}</h2><p>${esc(t.how)}</p><ul class="tracker-sources">${srcList}</ul></section>
<section class="tracker-section" aria-labelledby="ts-rel"><h2 id="ts-rel">${esc(t.related)}</h2><ul class="tracker-related">${REL.map(id=>`<li><a href="/${lang}/article-${id}/">${esc(ART[id].title[lang])}</a></li>`).join('')}</ul></section>
</main><footer class="wrap"><div class="footer-row"><a class="brand" href="/${lang}/">SPFI</a><p>${esc(t.foot)}<br><a href="/${lang}/about/">${lang==='he'?'אודות SPFI':'About SPFI'}</a> · <a href="/${lang}/methods/">${lang==='he'?'נתונים ושיטת עבודה':'Data and methods'}</a> · <a href="/${lang}/corrections/">${lang==='he'?'תיקונים':'Corrections'}</a></p></div></footer>
</body></html>
`;
 mkdirSync(join(root,lang,'solar-tracker'),{recursive:true});writeFileSync(join(root,lang,'solar-tracker','index.html'),html);
 console.log(lang,'tracker page',html.length,'bytes,',charts.length,'charts');
}
