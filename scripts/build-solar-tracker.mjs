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
const heDate=d=>{const [y,m,dd]=d.split('-').map(Number);return `${dd} ב${['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'][m-1]} ${y}`;};
const enDate=d=>{const [y,m,dd]=d.split('-').map(Number);return `${dd} ${['January','February','March','April','May','June','July','August','September','October','November','December'][m-1]} ${y}`;};
const link=k=>({label:S[k].label,url:S[k].url});
const pv=src.pv, years=[2024,2025,2026];
const sumY=(y,k='all',to=12)=>pv.filter(r=>+r.month.slice(0,4)===y&&+r.month.slice(5)<=to&&r[k]!=null).reduce((s,r)=>s+r[k],0);
const tot={2024:sumY(2024),2025:sumY(2025),2026:sumY(2026)};
const jo25=sumY(2025,'all',10),drop=Math.round((1-tot[2026]/jo25)*100);
const rowsN=y=>pv.filter(r=>+r.month.slice(0,4)===y).reduce((s,r)=>s+(r.rows||0),0);
const common={checkedDate:src.checkedDate,sourceCheckType:'new-source-recheck'};
const charts=[];
const add=c=>{c.id='solar-tracker-'+(charts.length+1);c.dataPath=`/assets/chart-data/${c.id}.json`;charts.push({...common,...c});return c.id;};

const pc=(a,c)=>Math.round((c/a-1)*100);
const sign=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)+'%';
const BANDS=[['le15kw','Up to 15 kW','עד 15 קילו־ואט','muted'],['15-100kw','15 to 100 kW','15 עד 100 קילו־ואט','second'],['100-630kw','100 to 630 kW','100 עד 630 קילו־ואט','warm'],['0.63-5mw','630 kW to 5 MW','630 קילו־ואט עד 5 מגה־ואט','context'],['gt5mw','Over 5 MW','מעל 5 מגה־ואט','accent']];
const JO=(y,k)=>sumY(y,k,10);
const big25=JO(2025,'gt5mw'),big26=JO(2026,'gt5mw'),mid25=JO(2025,'15-100kw'),mid26=JO(2026,'15-100kw');
const ag=src.agro, agY=y=>Object.entries(ag.byMonth).filter(([k])=>k.startsWith(String(y))).reduce((s,[,v])=>s+v,0);

// 1. Key figures
add({kind:'figures',
 title:b('Key figures','נתונים מרכזיים'),
 subtitle:b('Separate measures from separate official records; they do not add up to one total','מדדים נפרדים מרשומות רשמיות נפרדות; אין לחבר אותם לסכום אחד'),
 groups:[{items:[
  {value:b(fmt(tot[2026]),fmt(tot[2026])),unit:b('MW','מגה־ואט'),label:b('Solar entering commercial operation, Jan to Oct 2026','סולארי שנכנס להפעלה מסחרית, ינו׳ עד אוק׳ 2026'),tone:'accent',note:b(`${sign(-drop)} on the same months of 2025 (${fmt(jo25)} MW)`,`${sign(-drop)} לעומת אותם חודשים ב־2025 (${fmt(jo25)} מגה־ואט)`)},
  {value:b(fmt(tot[2025]),fmt(tot[2025])),unit:b('MW','מגה־ואט'),label:b('Solar entering commercial operation, 2025','סולארי שנכנס להפעלה מסחרית, 2025'),tone:'second',note:b(`The largest year in the register; ${fmt(tot[2024])} MW in 2024`,`השנה הגדולה ביותר במרשם; ${fmt(tot[2024])} מגה־ואט ב־2024`)},
  {value:b(`${ag.approved}/${ag.plans}`,`${ag.approved}/${ag.plans}`),label:b('AGRO planning records classified approved (including one national framework)','רשומות תכנון AGRO המסווגות כמאושרות (כולל מסגרת ארצית אחת)'),tone:'accent',note:b(`${agY(2026)} site-plan records have a 2026 Gazette approval-publication date; checked ${ag.readDateText.en.replace(/ \d{4}$/,'')}.`,`ל־${agY(2026)} רשומות אתר תאריך פרסום אישור ברשומות ב־2026; נבדק ב־${ag.readDateText.he.replace(/ \d{4}$/,'')}.`)},
  {value:b('557','557'),unit:b('MW','מגה־ואט'),label:b('Storage installed, end of 2024','אגירה מותקנת, סוף 2024'),tone:'context',note:b('Latest official national total','הסך הארצי הרשמי האחרון')}
 ]}],
 sources:[link('register'),link('agro'),link('report')],
 alt:b(`${fmt(tot[2026])} MW of solar entered commercial operation from January to October 2026, ${drop}% less than in the same months of 2025; ${fmt(tot[2025])} MW in 2025; ${ag.approved} of ${ag.plans} AGRO planning records classified approved, including one national framework, checked ${ag.readDateText.en}; 557 MW of storage at the end of 2024.`,`${fmt(tot[2026])} מגה־ואט סולארי נכנסו להפעלה מסחרית בינואר עד אוקטובר 2026, ${drop}% פחות מאותם חודשים ב־2025; ${fmt(tot[2025])} מגה־ואט ב־2025; ${ag.approved} מתוך ${ag.plans} רשומות תכנון סווגו כמאושרות, כולל מסגרת ארצית אחת (נבדק ב־${ag.readDateText.he}); 557 מגה־ואט אגירה בסוף 2024.`)});

// 2. Cumulative line
const cum=y=>{let c=0;return Array.from({length:12},(_,m)=>{const r=pv.find(x=>x.month===`${y}-${String(m+1).padStart(2,'0')}`);if(!r||r.all==null)return null;c+=r.all;return Math.round(c);});};
const MON_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MON_HE=['ינו׳','פבר׳','מרץ','אפר׳','מאי','יוני','יולי','אוג׳','ספט׳','אוק׳','נוב׳','דצמ׳'];
const series=years.map(y=>{const v=cum(y);const last=v.reduce((a,x,i)=>x!=null?i:a,-1);return {tone:y===2026?'accent':y===2025?'second':'context',hollow:y===2024,line:true,label:b(String(y),String(y)),
 points:v.map((x,i)=>({x:i,v:x,...(i===last||(y===2025&&i===9)?{display:b(`${y===2026?'2026: ':y===2025&&i===11?'2025: ':y===2024?'2024: ':''}${fmt(x)}`,`${y===2026?'2026: ':y===2025&&i===11?'2025: ':y===2024?'2024: ':''}${fmt(x)}`),label:y===2026?'below':'above',strong:y===2026}:{})})).filter(p=>p.v!=null)};});
add({kind:'dots',xmin:0,xmax:11,ticks:[0,2,4,6,8,9,11].map(i=>({x:i,label:b(MON_EN[i],MON_HE[i])})),
 panels:[{min:0,max:1350,height:260,series}],
 title:b(`2026 is running ${drop}% behind 2025`,`ב־2026 הקצב נמוך ב־${drop}% מ־2025`),
 subtitle:b('Solar capacity entering commercial operation, running total from January, MW','הספק סולארי שנכנס להפעלה מסחרית, מצטבר מינואר, מגה־ואט'),
 annotation:b(`By the end of October: ${fmt(cum(2026)[9])} MW in 2026 against ${fmt(cum(2025)[9])} MW in 2025 and ${fmt(cum(2024)[9])} MW in 2024.`,`עד סוף אוקטובר: ${fmt(cum(2026)[9])} מגה־ואט ב־2026, לעומת ${fmt(cum(2025)[9])} ב־2025 ו־${fmt(cum(2024)[9])} ב־2024.`),
 note:b('Hollow line: 2024. November and December 2026 are not yet published.','קו חלול: 2024. נובמבר ודצמבר 2026 עוד לא פורסמו.'),
 sources:[link('register')],
 alt:b(`Line chart of solar entering commercial operation, running total. 2024 reached ${fmt(tot[2024])} MW, 2025 ${fmt(tot[2025])} MW, and 2026 ${fmt(tot[2026])} MW by October, against ${fmt(cum(2025)[9])} MW by October 2025.`,`תרשים קווי של סולארי שנכנס להפעלה מסחרית, מצטבר. 2024 הגיעה ל־${fmt(tot[2024])} מגה־ואט, 2025 ל־${fmt(tot[2025])}, ו־2026 ל־${fmt(tot[2026])} עד אוקטובר, לעומת ${fmt(cum(2025)[9])} עד אוקטובר 2025.`)});

// 3. Monthly bars
add({kind:'monthly',months:MONTHS,totalLabel:b('Year, MW','שנה, מגה־ואט'),
 rows:years.map(y=>({label:b(String(y)+(y===2026?'*':''),String(y)+(y===2026?'*':'')),values:Array.from({length:12},(_,m)=>{const r=pv.find(x=>x.month===`${y}-${String(m+1).padStart(2,'0')}`);return r&&r.all!=null?Math.round(r.all*10)/10:null;}),total:b(fmt(tot[y]),fmt(tot[y])),tone:y===2026?'accent':'context'})),
 title:b('Month by month, single large fields drive the peaks','חודש אחר חודש, שדות גדולים בודדים יוצרים את השיאים'),
 subtitle:b('New solar capacity by month of commercial operation, MW','הספק סולארי חדש לפי חודש ההפעלה המסחרית, מגה־ואט'),
 note:b('*January to October. Recent months usually rise in later register editions, as facilities are added under the month they started.','*ינואר עד אוקטובר. חודשים אחרונים עולים בדרך כלל במהדורות מאוחרות, כשמתקנים נוספים תחת החודש שבו התחילו לפעול.'),
 sources:[link('register')],
 alt:b(`Monthly new solar capacity, 2024 to October 2026; yearly totals ${fmt(tot[2024])}, ${fmt(tot[2025])} and ${fmt(tot[2026])} MW.`,`הספק סולארי חדש בכל חודש, 2024 עד אוקטובר 2026; סיכומים שנתיים ${fmt(tot[2024])}, ${fmt(tot[2025])} ו־${fmt(tot[2026])} מגה־ואט.`)});

// 4. Size, like for like
add({kind:'stack',max:1100,
 title:b(`Fields over 5 MW fell ${Math.abs(pc(big25,big26))}%; systems of 15 to 100 kW grew ${pc(mid25,mid26)}%`,`שדות מעל 5 מגה־ואט ירדו ב־${Math.abs(pc(big25,big26))}%; מערכות של 15 עד 100 קילו־ואט עלו ב־${pc(mid25,mid26)}%`),
 subtitle:b('Solar entering commercial operation, January to October of each year, by size of register row, MW','סולארי שנכנס להפעלה מסחרית, ינואר עד אוקטובר בכל שנה, לפי גודל השורה במרשם, מגה־ואט'),
 rows:years.map(y=>({label:b(`Jan–Oct ${y}`,`ינו׳–אוק׳ ${y}`),total:b(`${fmt(JO(y,'all'))} MW`,`${fmt(JO(y,'all'))} מגה־ואט`),
  segments:BANDS.map(([k,en,he,tn])=>{const v=JO(y,k);return {v:Math.round(v*10)/10,display:b(fmt(v),fmt(v)),label:b(en,he),tone:tn};})})),
 note:b('Size bands are SPFI\'s, set on each row\'s MW, not the Authority\'s tariff classes. A register row is not always a whole installation, and the register does not say whether MW are AC or DC.','טווחי הגודל נקבעו ב־SPFI לפי ההספק של כל שורה, ואינם מסלולי התעריף של הרשות. שורה במרשם אינה תמיד מתקן שלם, והמרשם אינו מציין אם ההספק הוא AC או DC.'),
 sources:[link('register')],
 alt:b(`January to October by size. Over 5 MW: ${fmt(JO(2024,'gt5mw'))}, ${fmt(big25)} and ${fmt(big26)} MW in 2024, 2025 and 2026. 15 to 100 kW: ${fmt(JO(2024,'15-100kw'))}, ${fmt(mid25)} and ${fmt(mid26)} MW.`,`ינואר עד אוקטובר לפי גודל. מעל 5 מגה־ואט: ${fmt(JO(2024,'gt5mw'))}, ${fmt(big25)} ו־${fmt(big26)} מגה־ואט ב־2024, 2025 ו־2026. 15 עד 100 קילו־ואט: ${fmt(JO(2024,'15-100kw'))}, ${fmt(mid25)} ו־${fmt(mid26)} מגה־ואט.`)});

// 5. Storage figures
add({kind:'figures',
 title:b('Storage: installed, added and awarded','אגירה: מותקן, נוסף והוענק'),
 subtitle:b('Four official figures of different scope; no monthly count of connected storage is published','ארבעה נתונים רשמיים בהיקף שונה; לא מתפרסמת ספירה חודשית של אגירה מחוברת'),
 groups:[{items:[
  {value:b('557','557'),unit:b('MW','מגה־ואט'),label:b('All storage installed, end of 2024','כל האגירה המותקנת, סוף 2024'),tone:'accent',note:b('About 3,428 MWh, on assumed hours of 4 for batteries and 8 for pumped storage','כ־3,428 מגה־ואט־שעה, לפי הנחה של 4 שעות לסוללות ו־8 לאגירה שאובה')},
  {value:b('0.6','0.6'),unit:b('GW','ג׳יגה־ואט'),label:b('Batteries installed, end of 2025','סוללות מותקנות, סוף 2025'),tone:'accent',note:b('A first estimate that may change; power only, no MWh given','אומדן ראשוני שעשוי להשתנות; הספק בלבד, ללא קיבולת במגה־ואט־שעה')},
  {value:b('344','344'),unit:b('MW','מגה־ואט'),label:b('Kochav HaYarden pumped storage, connected Feb 2025','אגירה שאובה בכוכב הירדן, חוברה בפבר׳ 2025'),tone:'second',note:b('Water, not batteries','מים, לא סוללות')},
  {value:b('1,500','1,500'),unit:b('MW','מגה־ואט'),label:b('High-voltage batteries awarded, Feb 2025','סוללות במתח עליון שהוענקו, פבר׳ 2025'),tone:'context',note:b('11 plants, 4 hours each; not yet operating','11 מתקנים, 4 שעות כל אחד; עוד לא פועלים')}]}],
 sources:[link('report'),link('interim'),link('d70501')],
 alt:b('557 MW of storage installed at the end of 2024, about 3,428 MWh; about 0.6 GW of batteries at the end of 2025, a first estimate; 344 MW of pumped storage connected in February 2025; 1,500 MW of batteries awarded in February 2025, not yet operating.','557 מגה־ואט אגירה מותקנת בסוף 2024, כ־3,428 מגה־ואט־שעה; כ־0.6 ג׳יגה־ואט סוללות בסוף 2025, אומדן ראשוני; 344 מגה־ואט אגירה שאובה חוברו בפברואר 2025; 1,500 מגה־ואט סוללות הוענקו בפברואר 2025 ועוד לא פועלים.')});

// 6. Storage-paired solar (stand-in)
add({kind:'columns',unit:b('MW','מגה־ואט'),
 title:b('Solar built together with storage','סולארי שנבנה יחד עם אגירה'),
 subtitle:b('Solar MW at facilities the register lists as combined with storage, January to October of each year','הספק סולארי במתקנים שהמרשם מסווג כמשולבי אגירה, ינואר עד אוקטובר בכל שנה'),
 points:years.map(y=>({label:b(String(y),String(y)),value:Math.round(JO(y,'storagePairedPV')),display:b(fmt(JO(y,'storagePairedPV')),fmt(JO(y,'storagePairedPV'))),tone:y===2026?'accent':'context',hollow:true})),
 note:b('A stand-in only: these are the panels\' MW. The register gives no battery MW or MWh for these sites.','מדד עקיף בלבד: זה ההספק של הפאנלים. המרשם אינו נותן הספק או קיבולת סוללה לאתרים האלה.'),
 sources:[link('register')],
 alt:b(`Solar at facilities combined with storage, January to October: ${fmt(JO(2024,'storagePairedPV'))} MW in 2024, ${fmt(JO(2025,'storagePairedPV'))} in 2025, ${fmt(JO(2026,'storagePairedPV'))} in 2026.`,`סולארי במתקנים משולבי אגירה, ינואר עד אוקטובר: ${fmt(JO(2024,'storagePairedPV'))} מגה־ואט ב־2024, ${fmt(JO(2025,'storagePairedPV'))} ב־2025, ${fmt(JO(2026,'storagePairedPV'))} ב־2026.`)});

// 6b. Battery floor from named sites
const BS=src.batterySites, byOwner={};for(const x of BS.sites)byOwner[x.owner]=(byOwner[x.owner]||0)+x.mwh;
const OWN={'Enlight':'אנלייט','Energix':'אנרג׳יקס','Doral':'דוראל','Shikun & Binui Energy':'שיכון ובינוי אנרגיה','Prime Energy':'פריים אנרג׳י','Meshek Energy':'משק אנרגיה'};
const ownRows=Object.entries(byOwner).sort((a,b)=>b[1]-a[1]);
add({kind:'bars',unit:b('MWh','מגה־ואט־שעה'),
 title:b(`At least ${fmt(BS.totalMWh/1000,1)} GWh of batteries at ${BS.sites.length} named sites`,`לפחות ${fmt(BS.totalMWh/1000,1)} ג׳יגה־ואט־שעה של סוללות ב־${BS.sites.length} אתרים מזוהים`),
 subtitle:b('Battery capacity at solar-plus-storage sites their owners report as operating, by owner, MWh','קיבולת סוללות באתרי סולארי ואגירה שבעליהם מדווחים שהם פועלים, לפי בעלים, מגה־ואט־שעה'),
 groups:[{bars:ownRows.map(([o,v],i)=>({name:b(o,OWN[o]||o),value:Math.round(v),display:b(fmt(v),fmt(v)),detail:b(`${BS.sites.filter(x=>x.owner===o).length} sites`,`${BS.sites.filter(x=>x.owner===o).length} אתרים`),tone:i===0?'accent':'context'}))}],
 note:b(`A floor, not a national total: the list misses sites, and some owners report more in their own filings. Figures are the owners' or installers' own, gross; SPFI checked a sample against the owners' pages. Not counted: 58 MWh at Nofar's Phoenicia, connected but not confirmed in commercial operation, behind-the-meter systems and sites still commissioning.`,`רצפה, לא סך ארצי: ברשימה חסרים אתרים, וחלק מהבעלים מדווחים על יותר בדיווחים שלהם. הנתונים הם של הבעלים או המתקינים, ברוטו; SPFI בדקה מדגם מול דפי הבעלים. לא נספרו: 58 מגה־ואט־שעה באתר פניציה של נופר, שחובר אך הפעלתו המסחרית לא אושרה, מערכות מאחורי המונה ואתרים שעדיין בהרצה.`),
 sources:[link('batterysites')],
 alt:b(`Battery capacity at ${BS.sites.length} named operating sites, by owner: ${ownRows.map(([o,v])=>`${o} ${fmt(v)} MWh`).join(', ')}; at least ${fmt(BS.totalMWh)} MWh in all.`,`קיבולת סוללות ב־${BS.sites.length} אתרים פועלים מזוהים, לפי בעלים: ${ownRows.map(([o,v])=>`${OWN[o]||o} ${fmt(v)} מגה־ואט־שעה`).join(', ')}; לפחות ${fmt(BS.totalMWh)} מגה־ואט־שעה בסך הכול.`)});

// 7. Awards
add({kind:'status',
 title:b('Three awards set 1,865 MW; none is operating yet','שלוש זכיות קובעות 1,865 מגה־ואט; אף אחת עוד לא פועלת'),
 subtitle:b('State tender awards that fix an amount of power, 2024 to 2026; spacing not to scale','זכיות במכרזי המדינה שקובעות כמות הספק, 2024 עד 2026; המרווחים אינם בקנה מידה'),
 items:[
  {tone:'accent',date:b('Q3 2024','רבעון 3, 2024'),name:b('Ashalim PV3 solar field','שדה סולארי אשלים PV3'),status:b('Under construction','בהקמה'),facts:[{label:b('Size','היקף'),value:b('100 MW contracted','100 מגה־ואט חוזי')},{label:b('Price','מחיר'),value:b('Not published','לא פורסם')}],statusNote:b('Ashalim 3 Green Energy; financial close end of 2025','אשלים 3 אנרגיה ירוקה; סגירה פיננסית בסוף 2025')},
  {tone:'accent',date:b('Aug 2024','אוגוסט 2024'),name:b('Dimona solar field, second tender','שדה סולארי דימונה, מכרז שני'),status:b('Financed, not yet operating','מומן, עוד לא פועל'),facts:[{label:b('Size','היקף'),value:b('265 MW','265 מגה־ואט')},{label:b('Price','מחיר'),value:b('Below 6.5 agorot per kWh, 25 years','פחות מ־6.5 אגורות לקוט״ש, 25 שנה')}],statusNote:b('EDF Renewables; financial close 30 Apr 2026, power expected late 2028 or early 2029','EDF אנרגיות מתחדשות; סגירה פיננסית ב־30 באפריל 2026, חשמל צפוי בסוף 2028 או בתחילת 2029')},
  {tone:'second',date:b('12 Feb 2025','12 בפברואר 2025'),name:b('High-voltage battery tender, decision 70501','מכרז סוללות במתח עליון, החלטה 70501'),status:b('Awarded, not yet operating','הוענק, עוד לא פועל'),facts:[{label:b('Size','היקף'),value:b('1,500 MW, 11 plants','1,500 מגה־ואט, 11 מתקנים')},{label:b('Price','מחיר'),value:b('1.80 to 3.83 agorot per available kW','1.80 עד 3.83 אגורות לקו״ט זמין')}],statusNote:b('Paid monthly on capacity available in each half-hour; not a price per kWh','משולם מדי חודש לפי ההספק הזמין בכל חצי שעה; אינו מחיר לקוט״ש')}],
 note:b('Open tenders, land deals, framework agreements and connection quotas are not awards for a set amount of power and are left out. Prices as published, not adjusted for inflation.','מכרזים פתוחים, עסקאות קרקע, הסכמי מסגרת ומכסות חיבור אינם זכייה בכמות הספק מוגדרת ואינם כלולים. המחירים כפי שפורסמו, ללא תיאום לאינפלציה.'),
 sources:[{label:{en:S.dimona.label.en,he:''},url:'https://spfi.co.il/en/article-dimona-edf-financial-close/'},{label:{en:'',he:S.dimona.label.he},url:'https://spfi.co.il/he/article-dimona-edf-financial-close/'},link('d70501')],
 alt:b('Ashalim PV3, 100 MW, Q3 2024, price not published; Dimona, 265 MW, August 2024, below 6.5 agorot per kWh; high-voltage batteries, 1,500 MW, February 2025, 1.80 to 3.83 agorot per available kW.','אשלים PV3, 100 מגה־ואט, רבעון 3 2024, מחיר לא פורסם; דימונה, 265 מגה־ואט, אוגוסט 2024, פחות מ־6.5 אגורות לקוט״ש; סוללות במתח עליון, 1,500 מגה־ואט, פברואר 2025, 1.80 עד 3.83 אגורות לקו״ט זמין.')});

// 7b. Plan stages
const STG=[['בבדיקה תכנונית','Under planning review','בבדיקה תכנונית'],['במילוי תנאים להפקדה','Meeting conditions before deposit','במילוי תנאים להפקדה'],['בהמתנה להכרעה','Awaiting a decision','בהמתנה להכרעה'],['בהפקדה','Deposited for objections','בהפקדה להתנגדויות'],['בהליך אישור','In the approval process','בהליך אישור'],['הופק נוסח אישור','Approved, publication pending','אושרה, הפרסום ממתין'],['פורסם לאישור','Approved and published','אושרה ופורסמה']];
add({kind:'bars',
 title:b(`${ag.plans-ag.approved} of ${ag.plans} AGRO planning records are still in process (${ag.readDateText.en})`,`${ag.plans-ag.approved} מתוך ${ag.plans} רשומות תכנון AGRO עדיין בהליך (${ag.readDateText.he})`),
 subtitle:b(`Planning Administration AGRO records by secondary status, read ${ag.readDateText.en}; one national framework included.`,`רשומות AGRO של מינהל התכנון לפי סטטוס משני, כפי שנקראו ב־${ag.readDateText.he}; כלולה מסגרת ארצית אחת.`),
 groups:[{bars:STG.map(([k,en,he],i)=>({name:b(en,he),value:ag.stages[k]||0,display:b(String(ag.stages[k]||0),String(ag.stages[k]||0)),tone:i>=5?'accent':'context'}))}],
 note:b(`Secondary status in the AGRO register, read ${ag.readDateText.en}. Planning records are counted, including one national framework, not hectares or megawatts.`,`סטטוס משני במרשם AGRO, נקרא ב־${ag.readDateText.he}. נספרות רשומות תכנון, כולל מסגרת ארצית אחת, לא דונמים או מגה־ואטים.`),
 sources:[link('agro')],
 alt:b(`AgriPV planning records by secondary status, ${ag.readDateText.en}: ${STG.map(([k,en])=>`${en} ${ag.stages[k]||0}`).join(', ')}.`,`רשומות תכנון אגרו־וולטאי לפי סטטוס משני, ${ag.readDateText.he}: ${STG.map(([k,,he])=>`${he} ${ag.stages[k]||0}`).join(', ')}.`)});

// 8. AgriPV approvals by year
const AY=[2021,2022,2023,2024,2025,2026];
add({kind:'columns',
 title:b(`AgriPV approvals more than doubled in 2026`,`אישורי האגרו־וולטאיקה יותר מהוכפלו ב־2026`),
 subtitle:b('Approved AgriPV site plans by year the approval was published','תוכניות אתר אגרו־וולטאיות מאושרות לפי שנת פרסום האישור'),
 points:AY.map(y=>({label:b(y===2026?'2026*':String(y),y===2026?'2026*':String(y)),value:agY(y),display:b(String(agY(y)),String(agY(y))),tone:y===2026?'accent':'context'})),
 note:b(`*To ${ag.readDateText.en}, when SPFI read the register. Counted by the gazette publication date of each approval. ${ag.undated} site-plan records classified approved have no publication date yet and are not counted, nor is the national framework plan for AgriPV research (September 2023). A plan is not a field: approval does not mean anything has been built.`,`*עד ${ag.readDateText.he}, המועד שבו SPFI קראה את המרשם. כל אישור נספר לפי מועד פרסומו ברשומות. ${ag.undated} תוכניות אתר המסווגות כמאושרות שעוד אין להן מועד פרסום אינן נספרות, וכך גם תוכנית המתאר הארצית למחקר אגרו־וולטאי (ספטמבר 2023). תוכנית אינה שדה: אישור אינו אומר שמשהו נבנה.`),
 sources:[link('agro')],
 alt:b(`AgriPV site plans approved by year: ${AY.map(y=>`${y} ${agY(y)}`).join(', ')}.`,`תוכניות אתר אגרו־וולטאיות שאושרו לפי שנה: ${AY.map(y=>`${y} ${agY(y)}`).join(', ')}.`)});

// 9. AgriPV plans by grid-connection likelihood (IEC map)
const GL=ag.gridLikelihood;
const DIST={Northern:['North district','מחוז צפון'],Southern:['South district','מחוז דרום'],Haifa:['Haifa district','מחוז חיפה'],Jerusalem:['Jerusalem district','מחוז ירושלים']};
const CLS=[['Very low','Very low','נמוכה מאוד','accent'],['Low','Low','נמוכה','warm'],['High','High','גבוהה','second'],['Very high','Very high','גבוהה מאוד','context'],['none','No class on the map','ללא סיווג במפה','muted']];
add({kind:'stack',
 title:b(`In the ${enDate(GL.registerRead)} check, ${GL.veryLow} of ${GL.sitePlans} AgriPV site plans were in areas the grid map rates very low for new connections`,`בבדיקה מ־${heDate(GL.registerRead)}: ${GL.veryLow} מתוך ${GL.sitePlans} תוכניות אתר אגרו־וולטאיות היו באזורים שבהם הסבירות לחיבור חדש נמוכה מאוד`),
 subtitle:b('Site plans in the AGRO register by the likelihood the Israel Electric Corporation map gives for connecting new daytime high-voltage generation in their area, by district','תוכניות אתר במרשם AGRO לפי הסבירות שמפת חברת החשמל נותנת לחיבור ייצור חדש במתח גבוה בשעות היום באזור שלהן, לפי מחוז'),
 rows:GL.byDistrict.map(d=>({label:b(DIST[d.district][0],DIST[d.district][1]),total:b(`${d.plans} plans, ${d.approved} approved`,`${d.plans} תוכניות, ${d.approved} מאושרות`),
  segments:CLS.filter(([k])=>d.dayHV[k]).map(([k,en,he,tn])=>({v:d.dayHV[k],display:b(String(d.dayHV[k]),String(d.dayHV[k])),label:b(en,he),tone:tn}))})),
 annotation:b(`Approved plans were no exception: ${GL.veryLowApproved} of the ${GL.approvedSitePlans} approved site plans were in very-low areas on ${enDate(GL.registerRead)}.`,`בתמונת המצב מ־${heDate(GL.registerRead)}, ${GL.veryLowApproved} מתוך ${GL.approvedSitePlans} תוכניות האתר המאושרות היו באזורים בסבירות נמוכה מאוד.`),
 note:b(`The map shows likelihood, not a freeze, a refusal or free capacity in MW. It rates the area of each transmission substation from Noga's transmission limits and is meant as a first estimate; each project still needs a formal answer from the distributor. Map updated ${enDate(GL.mapUpdated)}; register read ${enDate(GL.registerRead)}. SPFI matched each plan's outline to the map area it overlaps most. ${GL.mixedOverlap} plans straddle two areas, so the very-low count would be ${GL.allOverlapVeryLow} to ${GL.anyOverlapVeryLow} under other rules. A plan is not a field, and its connection point may lie outside the outline. The national framework plan for AgriPV research covers several sites and is left out.`,`המפה מראה סבירות, לא הקפאה, סירוב או קיבולת פנויה במגה־ואט. היא מדרגת את אזור כל תחנת משנה לפי מגבלות ההולכה של נגה, ונועדה להערכה ראשונית; כל פרויקט עדיין צריך תשובת מחלק רשמית. המפה עודכנה ב־${heDate(GL.mapUpdated)}; המרשם נקרא ב־${heDate(GL.registerRead)}. SPFI התאימה את גבולות כל תוכנית לאזור במפה שהיא חופפת לו יותר מכול. ${GL.mixedOverlap} תוכניות חוצות שני אזורים, ולכן לפי כללים אחרים המספר בסבירות נמוכה מאוד היה ${GL.allOverlapVeryLow} עד ${GL.anyOverlapVeryLow}. תוכנית אינה שדה, ונקודת החיבור שלה יכולה להיות מחוץ לגבולותיה. תוכנית המתאר הארצית למחקר אגרו־וולטאי חלה על כמה אתרים ואינה כלולה.`),
 sources:[link('iecmap'),link('agro')],
 alt:b(`AgriPV site plans by daytime high-voltage connection likelihood on the IEC map: ${GL.byDistrict.map(d=>`${DIST[d.district][0]}, ${d.plans} plans: ${CLS.filter(([k])=>d.dayHV[k]).map(([k,en])=>`${en.toLowerCase()} ${d.dayHV[k]}`).join(', ')}`).join('; ')}.`,`תוכניות אתר אגרו־וולטאיות לפי סבירות לחיבור במתח גבוה בשעות היום במפת חברת החשמל: ${GL.byDistrict.map(d=>`${DIST[d.district][1]}, ${d.plans} תוכניות: ${CLS.filter(([k])=>d.dayHV[k]).map(([k,,he])=>`${he} ${d.dayHV[k]}`).join(', ')}`).join('; ')}.`)});

for(const c of charts)writeFileSync(join(root,'assets/chart-data',c.id+'.json'),JSON.stringify(c,null,1)+'\n');
const dataOut={title:b('SPFI Israel solar tracker','מעקב הסולארי של SPFI לישראל'),checkedDate:src.checkedDate,
 measures:b('Separate measures: solar entering commercial operation (MW), storage figures, state tender awards, and AgriPV plan approvals. They are not one total.','מדדים נפרדים: סולארי שנכנס להפעלה מסחרית (מגה־ואט), נתוני אגירה, זכיות במכרזי המדינה ואישורי תוכניות אגרו־וולטאיות. הם אינם סכום אחד.'),
 sources:S,pvMonthly:pv,pvYearly:years.map(y=>({year:y,mw:Math.round(tot[y]*1000)/1000,registerRows:rowsN(y),months:y===2026?'Jan-Oct':'Jan-Dec'})),agro:ag,batterySites:src.batterySites,charts:charts.map(c=>c.dataPath)};
writeFileSync(join(root,'data/solar-tracker.json'),JSON.stringify(dataOut,null,1)+'\n');
const T={
 en:{title:'Israel solar tracker',desc:'Monthly solar connections, storage, state tender awards and AgriPV plan approvals in Israel, built from the official records with the source and date of every figure.',
  eyebrow:'SPFI DATA · ISRAEL',
  lede:'Israel\'s solar build-out, read from the official records: what entered operation, what storage exists, which state tenders were awarded and which AgriPV plans are approved. Each measure is kept apart, because an approved plan is not a built field and an award is not a working plant.',
  updated:'Updated',edition:'Register edition: October 2026',data:'Download the data (JSON)',
  readingsH:'Key readings',
  readings:[`Solar connections fell ${drop}% in January to October 2026 against the same months of 2025.`,`The fall is in fields over 5 MW, down ${Math.abs(pc(big25,big26))}%. Systems of 15 to 100 kW rose ${pc(mid25,mid26)}%.`,`${agY(2026)} AgriPV site plans had their approval published in 2026, against ${agY(2025)} in 2025.`,`The Authority's first estimate puts batteries at about 0.6 GW at the end of 2025, with no MWh figure; named operating sites add up to at least ${fmt(src.batterySites.totalMWh/1000,1)} GWh.`],
  sec:[['01','Solar connections','The Electricity Authority lists every connected renewable facility with the date it began commercial operation. SPFI sums the solar rows by month. The October 2026 edition, updated on 29 November 2026, is the latest.'],
   ['02','By system size','Comparing the same ten months of each year shows where the slowdown sits.'],
   ['03','Storage','Storage is the least documented series. The Authority\'s September 2025 report gives a national total for the end of 2024; since then, only individual additions and awards are on record.'],
   ['04','State tender awards',''],
   ['05','AgriPV planning','The Planning Administration\'s AGRO layer lists agrivoltaic plans and their status. The electricity company\'s connection map shows how likely a new plant is to get a grid connection in each area.']],
  unknownH:'What SPFI does not know yet',
  unknown:'how much solar connected in November and December 2026, until the next register edition; how much battery capacity is connected nationally in MWh, and the final end-2025 MW figure; the exact winning prices at Ashalim PV3 and Dimona; how many approved AgriPV plans have been built; and which of them already hold a grid connection or a place in the queue.',
  methodsH:'Method and sources',
  methods:[['Solar connections','Sum of all photovoltaic rows in the Electricity Authority register by recorded date of commercial operation. Size bands set by SPFI.','register'],['Storage','National total from the Authority\'s sector report; the 1,500 MW award from decision 70501; solar combined with storage from the register, shown as a stand-in; the battery floor from owners\' and installers\' pages for 28 named sites, a sample checked by SPFI; the end-2025 battery estimate from the Authority\'s June 2026 charts.','report'],['Tender awards','Awards that fix an amount of power, checked against the documents listed in SPFI\'s Dimona story and decision 70501.','dimona'],['AgriPV approvals','Approved site plans in the AGRO layer, by gazette publication date of the approval.','agro'],['Grid likelihood','Each AgriPV site plan outline matched to the area of the Israel Electric Corporation daytime high-voltage map it overlaps most; counts by district. Likelihood only, not capacity.','iecmap']],
  how:'When a new register edition is published, SPFI re-reads it and rebuilds the page. Later editions can change past months.',
  related:'Related reading',nav:['Home','Solar in numbers','Tenders & deadlines','Search'],other:'HE',otherName:'עברית',
  foot:'Independent, source-based reporting. Each official source is the authority for its own figures.'},
 he:{title:'מעקב הסולארי של ישראל',desc:'חיבורי סולארי חודשיים, אגירה, זכיות במכרזי המדינה ואישורי תוכניות אגרו־וולטאיות בישראל, מתוך הרשומות הרשמיות, עם המקור והתאריך של כל נתון.',
  eyebrow:'SPFI נתונים · ישראל',
  lede:'הקמת הסולארי בישראל, מתוך הרשומות הרשמיות: מה נכנס להפעלה, כמה אגירה קיימת, אילו מכרזי מדינה הוענקו ואילו תוכניות אגרו־וולטאיות אושרו. כל מדד נשמר בנפרד, כי תוכנית מאושרת אינה שדה בנוי, וזכייה במכרז אינה תחנה פועלת.',
  updated:'עודכן',edition:'מהדורת המרשם: אוקטובר 2026',data:'הורדת הנתונים (JSON)',
  readingsH:'עיקרי הדברים',
  readings:[`חיבורי הסולארי ירדו ב־${drop}% בינואר עד אוקטובר 2026, לעומת אותם חודשים ב־2025.`,`הירידה היא בשדות מעל 5 מגה־ואט, שירדו ב־${Math.abs(pc(big25,big26))}%. מערכות של 15 עד 100 קילו־ואט עלו ב־${pc(mid25,mid26)}%.`,`ב־2026 פורסם אישורן של ${agY(2026)} תוכניות אתר אגרו־וולטאיות, לעומת ${agY(2025)} ב־2025.`,`לפי אומדן ראשוני של הרשות, בסוף 2025 היו מותקנות סוללות בהספק של כ־0.6 ג׳יגה־ואט, ללא נתון במגה־ואט־שעה; אתרים פועלים מזוהים מצטברים ללפחות ${fmt(src.batterySites.totalMWh/1000,1)} ג׳יגה־ואט־שעה.`],
  sec:[['01','חיבורי סולארי','רשות החשמל מפרסמת את כל מתקני האנרגיה המתחדשת המחוברים, עם המועד שבו כל אחד התחיל לפעול מסחרית. SPFI סוכמת את שורות הסולארי לפי חודש. מהדורת אוקטובר 2026, שעודכנה ב־29 בנובמבר 2026, היא האחרונה.'],
   ['02','לפי גודל המערכת','השוואה בין אותם עשרה חודשים בכל שנה מראה איפה נמצאת ההאטה.'],
   ['03','אגירה','האגירה היא הסדרה המתועדת פחות מכולן. הדוח של הרשות מספטמבר 2025 נותן סך ארצי לסוף 2024; מאז רשומות רק תוספות בודדות וזכיות.'],
   ['04','זכיות במכרזי המדינה',''],
   ['05','תכנון אגרו־וולטאי','שכבת AGRO של מינהל התכנון מונה תוכניות אגרו־וולטאיות ואת מעמדן. מפת החיבורים של חברת החשמל מראה עד כמה סביר שמתקן חדש יקבל חיבור לרשת בכל אזור.']],
  unknownH:'מה SPFI עוד לא יודעת',
  unknown:'כמה סולארי חובר בנובמבר ובדצמבר 2026, עד מהדורת המרשם הבאה; כמה קיבולת סוללות, במגה־ואט־שעה, מחוברת בכל הארץ, ומה הנתון הסופי בסוף 2025 במגה־ואט; מה המחירים המדויקים שזכו באשלים PV3 ובדימונה; כמה מהתוכניות האגרו־וולטאיות המאושרות נבנו; ולאילו מהן כבר יש חיבור לרשת או מקום בתור.',
  methodsH:'שיטה ומקורות',
  methods:[['חיבורי סולארי','סכום כל שורות הפוטו־וולטאי במרשם רשות החשמל לפי מועד ההפעלה המסחרית הרשום. טווחי הגודל נקבעו ב־SPFI.','register'],['אגירה','הסך הארצי מתוך דוח מצב המשק של הרשות; זכיית 1,500 המגה־ואט מתוך החלטה 70501; סולארי משולב אגירה מתוך המרשם, כמדד עקיף; רצפת הסוללות מדפי הבעלים והמתקינים ל־28 אתרים מזוהים, שמדגם מהם נבדק ב־SPFI; אומדן הסוללות לסוף 2025 מתוך הלוחות של הרשות מיוני 2026.','report'],['זכיות במכרזים','זכיות שקובעות כמות הספק, שנבדקו מול המסמכים שבכתבת דימונה של SPFI ומול החלטה 70501.','dimona'],['אישורי אגרו־וולטאיקה','תוכניות אתר מאושרות בשכבת AGRO, לפי מועד פרסום האישור ברשומות.','agro'],['סבירות לחיבור','גבולות כל תוכנית אתר אגרו־וולטאית הותאמו לאזור במפת חברת החשמל למתח גבוה בשעות היום שהיא חופפת לו יותר מכול; ספירה לפי מחוז. סבירות בלבד, לא קיבולת.','iecmap']],
  how:'כשמתפרסמת מהדורה חדשה של המרשם, SPFI קוראת אותה מחדש ובונה את העמוד מחדש. מהדורות מאוחרות יכולות לשנות חודשים קודמים.',
  related:'לקריאה נוספת',nav:['דף הבית','סולארי במספרים','מכרזים ומועדים','חיפוש'],other:'EN',otherName:'English',
  foot:'דיווח עצמאי מבוסס מקורות. כל מקור רשמי הוא הסמכות לנתונים שלו.'}};
for(const lang of ['en','he']){
 const t=T[lang],o=lang==='en'?'he':'en',url=`https://spfi.co.il/${lang}/solar-tracker/`;
 const ch=i=>articleChart(charts[i],lang);
 const sec=(i,idx)=>{const [n,h,p]=t.sec[i];return `<section class="tracker-section" aria-labelledby="ts-${n}"><div class="tracker-section-head"><span class="tracker-num">${n}</span><h2 id="ts-${n}">${esc(h)}</h2></div>${p?`<p>${esc(p)}</p>`:''}${idx.map(ch).join('')}</section>`;};
 const meth=t.methods.map(([h,p,k])=>`<div><dt>${esc(h)}</dt><dd>${esc(p)} <a href="${esc(S[k].url)}" target="_blank" rel="noopener noreferrer">${esc(S[k].label[lang])}</a>${S[k].read?` · ${esc(lang==='he'?'נקרא ב־':'read ')}${esc(lang==='he'?heDate(S[k].read):enDate(S[k].read))}`:''}</dd></div>`).join('');
 const ld={'@context':'https://schema.org','@type':'Dataset',name:t.title,description:t.desc,url,inLanguage:lang,dateModified:src.modifiedDate||src.checkedDate,creator:{'@type':'Organization',name:'SPFI',url:'https://spfi.co.il/'},isAccessibleForFree:true,temporalCoverage:'2021-01/2026-10',spatialCoverage:'Israel',distribution:[{'@type':'DataDownload',encodingFormat:'application/json',contentUrl:'https://spfi.co.il/data/solar-tracker.json'},...charts.map(c=>({'@type':'DataDownload',encodingFormat:'application/json',contentUrl:'https://spfi.co.il/'+String(c.dataPath).replace(/^\//,'')}))]};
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
<header><div class="wrap header-row"><a class="brand" href="/${lang}/" aria-label="SPFI"><img class="brand-logo" src="/assets/brand/spfi-logo.svg" alt="SPFI" width="128" height="36"><small>SOLAR PLATFORM<br>FOR ISRAEL</small></a><nav class="hub-nav" aria-label="${lang==='he'?'ניווט':'Navigation'}">${t.nav.map((n,i)=>`<a href="${navHref[i]}">${esc(n)}</a>`).join('')}<a href="/${o}/solar-tracker/" hreflang="${o}" lang="${o}" aria-label="${t.otherName}">${t.other}</a></nav></div></header>
<main id="main" class="wrap tender-main tracker-main" tabindex="-1">
<section class="calendar-hero tracker-hero"><span class="eyebrow">${esc(t.eyebrow)}</span><h1>${esc(t.title)}</h1><p>${esc(t.lede)}</p>
<ul class="tracker-meta"><li>${esc(t.updated)}: <time datetime="${src.checkedDate}">${esc(lang==='he'?heDate(src.checkedDate):enDate(src.checkedDate))}</time></li><li>${esc(t.edition)}</li><li><a href="/data/solar-tracker.json">${esc(t.data)}</a></li><li><a href="${lang==='he'?'https://agripv.spfi.co.il/he/':'https://agripv.spfi.co.il/plans/'}">${lang==='he'?'אטלס האגרו־וולטאי — רשומות תכנון לפי יישוב ומחוז':'AgriPV atlas: planning records by place and district'}</a></li></ul></section>
<section class="tracker-readings" aria-labelledby="ts-key"><h2 id="ts-key">${esc(t.readingsH)}</h2><ol>${t.readings.map(r=>`<li>${esc(r)}</li>`).join('')}</ol></section>
${ch(0)}
${sec(0,[1,2])}
${sec(1,[3])}
${sec(2,[4,6,5])}
${sec(3,[7])}
${sec(4,[8,9,10])}
<aside class="tracker-unknown"><strong>${esc(t.unknownH)}:</strong> ${esc(t.unknown)}</aside>
<section class="tracker-section tracker-methods" aria-labelledby="ts-m"><div class="tracker-section-head"><h2 id="ts-m">${esc(t.methodsH)}</h2></div><dl>${meth}</dl><p class="minor">${esc(t.how)}</p></section>
<section class="tracker-section" aria-labelledby="ts-rel"><div class="tracker-section-head"><h2 id="ts-rel">${esc(t.related)}</h2></div><ul class="tracker-related">${REL.map(id=>`<li><a href="/${lang}/article-${id}/">${esc(ART[id].title[lang])}</a></li>`).join('')}</ul></section>
</main><footer class="wrap"><div class="footer-row"><a class="brand" href="/${lang}/">SPFI</a><p>${esc(t.foot)}<br><a href="/${lang}/about/">${lang==='he'?'אודות SPFI':'About SPFI'}</a> · <a href="/${lang}/methods/">${lang==='he'?'נתונים ושיטת עבודה':'Data and methods'}</a> · <a href="/${lang}/corrections/">${lang==='he'?'תיקונים':'Corrections'}</a></p></div></footer>
</body></html>
`;
 mkdirSync(join(root,lang,'solar-tracker'),{recursive:true});writeFileSync(join(root,lang,'solar-tracker','index.html'),html);
 console.log(lang,'tracker page',html.length,'bytes,',charts.length,'charts');
}
