// Topic hubs: a short intro, the tools, and hand-picked reading in a fixed order.
// Article titles and dates come from the article index, so a hub never repeats a figure of its own.
const L=(en,he)=>({en,he});
const tool=(en,he,hrefEn,hrefHe)=>({label:L(en,he),href:L(hrefEn,hrefHe)});
const MAP=tool('Open the AgriPV atlas','פתיחת המפה האינטראקטיבית','https://agripv.spfi.co.il/','https://agripv.spfi.co.il/?lang=he');
const ATLAS_HE=tool('','מפת אגרו־וולטאי בישראל — תוכניות, פרויקטים וניסויים','','https://agripv.spfi.co.il/he/');
const PLANS=tool('Browse the planning records','עיון ברשומות התכנון','https://agripv.spfi.co.il/plans/','https://agripv.spfi.co.il/plans/he/');
const FIELDS=tool('Check a field','בדיקת חלקה','https://agripv.spfi.co.il/fields/','https://agripv.spfi.co.il/fields/he/');
const TRACKER=tool('Solar tracker','מעקב סולארי','/en/solar-tracker/','/he/solar-tracker/');
const TENDERS=tool('Tenders and deadlines','מכרזים ומועדים','/en/tenders-deadlines/','/he/tenders-deadlines/');
const EVENTS=tool('Solar events 2027','אירועי סולארי 2027','/en/solar-events/','/he/solar-events/');
const PAYBACK=tool('Rooftop payback calculator','מחשבון החזר לגג סולארי','/en/rooftop-payback/','/he/rooftop-payback/');
export const hubs={
 agripv:{
  h1:L('Agrivoltaics in Israel','אגרו־וולטאי בישראל'),
  intro:L('Follow AgriPV in Israel stage by stage: land and planning approval, construction, operation, and what farms have actually measured. Compare plans with built projects, open the atlas, and find the rules and pilot evidence behind each stage.','עקבו אחר אגרו־וולטאי בישראל שלב אחר שלב: קרקע ואישור תכנוני, הקמה, הפעלה ומה שנמדד בפועל בשדה. השוו בין תוכניות לפרויקטים שנבנו, פתחו את האטלס ומצאו את הכללים ואת ראיות הפיילוטים שמאחורי כל שלב.'),
  tools:[ATLAS_HE,MAP,PLANS,FIELDS,TRACKER,EVENTS],
  groups:[
   {h2:L('The map and the planning records','המפה ורשומות התכנון'),ids:['agripv-largest-plans-map','counting-agripv-register-122-plans','agripv-announcements-by-stage','solar-approval-what-it-binds','tatl-233-agripv-nir-yitzhak-kerem-shalom','border-agripv-fields-plan-not-build']},
   {h2:L('Rules, permits and land','כללים, היתרים וקרקע'),ids:['agripv-optimal-cultivation-rules','ila-land-records-solar','agripv-legal-name-gsc-checklist','agripv-farm-changes-hands']},
   {h2:L('Pilots and funding','פיילוטים ומימון'),ids:['agripv-pilot-call-host-farmer-guide','innovation-authority-agripv-pilot-call','agripv-research-plots-140-planned-12-active']},
   {h2:L('What farms have measured','מה נמדד בשדה'),ids:['maale-gilboa-grapes-first-season','israel-agripv-evidence-gap','bar-ilan-wheat-light-across-solar-rows','kmehin-greenhouse-tomatoes-tracking-panels','negev-solar-farm-crops-between-rows','shade-crops-weather','israel-agricultural-research-institutions-guide']}
  ]
 },
 storage:{
  h1:L('Energy storage and electricity grids in Israel','אגירת אנרגיה ורשת החשמל בישראל'),
  intro:L('Where batteries fit in Israel’s power system, how they connect to the grid, and what an announced project actually delivers. Storage policy, grid limits, tenders and business models sit here beside technology examples from abroad, each with its dates, units and sources.','מה תפקידן של סוללות במשק החשמל בישראל, איך הן מתחברות לרשת, ומה פרויקט שהוכרז מספק בפועל. כאן מרוכזים מדיניות האגירה, מגבלות הרשת, מכרזים ומודלים עסקיים, לצד דוגמאות טכנולוגיות מהעולם, כל אחד עם התאריכים, היחידות והמקורות שלו.'),
  tools:[TRACKER,TENDERS,MAP,EVENTS],
  groups:[
   {h2:L('Storage in Israel: power, energy and policy','אגירה בישראל: הספק, אנרגיה ומדיניות'),ids:['energy-storage-israel-explained','home-solar-battery-guide','storage-policy-tama1-amendment','three-ways-to-pay-for-a-battery-israel-italy-romania','building-batteries-instead-of-diesel-generators','virtual-power-plants-home-batteries-israel-2026','hatzerim-kibbutz-battery-ngrid']},
   {h2:L('Grid limits and connection','צווארי בקבוק וחיבור לרשת'),ids:['electricity-authority-connection-rules-2026','feeder-last-kilowatt-allocation','solar-growth-grid-bottleneck','california-solar-curtailment-april-2026','us-grid-queue-agreement-not-plant']},
   {h2:L('Procurement and project models','רכש ומודלים לפרויקטים'),ids:['dudaim-landfill-solar-storage-tender','germany-italy-solar-auctions-december-2026','energix-lithuania-hybrid-project-stages','bavaria-grid-serving-battery-wutzldorf']},
   {h2:L('Technology and duration','טכנולוגיות ומשך אגירה'),ids:['new-battery-chemistries-sodium-iron-solid-state-2026','energy-dome-co2-battery-sardinia-ireland','google-minnesota-iron-air-battery-100-hours','cmblu-long-duration-storage','antora-carbon-heat-storage','us-battery-uses-primary-vs-any-2025']}
  ]
 },
 'rooftop-solar':{
  h1:L('Rooftop solar in Israel','מערכת סולארית על הגג בישראל'),
  intro:L('What to check before you put solar on a roof in Israel: whether the roof suits it, the grid connection, the filing date, the tariff that applies, and the cost assumptions behind payback. Compare the published decisions with your own estimate, and read the official sources before you commit.','מה לבדוק לפני שמתקינים מערכת סולארית על הגג בישראל: האם הגג מתאים, החיבור לרשת, מועד הגשת הבקשה, התעריף שחל והנחות העלות שעליהן נשען חישוב ההחזר. השוו בין ההחלטות שפורסמו לבין ההערכה שלכם, וקראו את המקורות הרשמיים לפני שמתחייבים.'),
  tools:[PAYBACK,TRACKER,TENDERS],
  groups:[
   {h2:L('Start here: the roof and shared buildings','מתחילים כאן: הגג ובתים משותפים'),ids:['home-solar-installation-checklist','solar-panels-how-to-choose','solar-panel-price-comparison','home-solar-battery-guide','israel-rooftop-solar-government-help','government-solar-calculator-guide','solar-rooftop-plan-explained-simply','shared-roofs-beer-sheva-karmiel','one-roof-many-users-wheeling','apollo-lightweight-solar-roof-load']},
   {h2:L('The tariff and the filing date','התעריף ומועד הגשת הבקשה'),ids:['rooftop-tariff-decision-2027','rooftop-solar-31-december-request-2026-rate','electricity-authority-connection-rules-2026','rooftop-rates-germany-israel-2027']},
   {h2:L('Payback and production assumptions','החזר השקעה והנחות ייצור'),ids:['winter-sunlight-haifa-bet-dagan','solar-panels-cold-vs-heat-research','israel-solar-potential-by-region','virtual-power-plants-home-batteries-israel-2026']},
   {h2:L('Policy and public roofs','מדיניות וגגות ציבוריים'),ids:['israel-100000-solar-roofs-programme','municipal-solar-framework-tenders','solar-sports-roofs-shade-first','rahat-pvt-solar-heat-power-tender']}
  ]
 },
 'tenders-deadlines':{
  groups:[
   {h2:L('Open calls and their documents','מכרזים פתוחים ומסמכיהם'),ids:['dudaim-landfill-solar-storage-tender','sderot-tel-aviv-two-ways-city-buys-solar','rahat-pvt-solar-heat-power-tender','innovation-authority-agripv-pilot-call','agripv-pilot-call-host-farmer-guide']},
   {h2:L('How councils buy solar','איך רשויות מקומיות רוכשות סולארי'),ids:['municipal-solar-framework-tenders','municipal-solar-what-cities-buy','solar-canopies-sports-courts','solar-sports-roofs-shade-first']},
   {h2:L('Awards, grid room and land','זכיות, מקום ברשת וקרקע'),ids:['dimona-edf-financial-close','ramat-beka-land-paid-not-built','ila-land-records-solar','germany-italy-solar-auctions-december-2026','electricity-authority-connection-rules-2026','feeder-last-kilowatt-allocation']}
  ]
 }
};
// Topic sections whose page carries a hub.
export const topicHub={agripv:'agripv',storage:'storage'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const day=(v,lang)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v??'').slice(0,10));if(!m)return '';const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12));return d.toLocaleDateString(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});};
const href=(s,lang)=>s?.href?.[lang]||`/${lang}/article-${s.id}/`;
// stories: the article index entries. Missing ids are skipped, so a retired article never leaves a dead link.
export function hubTools(key,lang){
 const h=hubs[key];if(!h?.tools?.length)return '';
 return `<nav class="hub-tools" aria-label="${lang==='he'?'כלים':'Tools'}">${h.tools.filter(x=>x.href[lang]&&x.label[lang]).map(x=>`<a class="hub-tool" href="${esc(x.href[lang])}">${esc(x.label[lang])}</a>`).join('')}</nav>`;
}
export function hubGroups(key,stories,lang,{tag='h2'}={}){
 const h=hubs[key];if(!h)return '';
 const byId=Object.fromEntries((stories||[]).map(s=>[s.id,s]));
 return h.groups.map((g,i)=>{const items=g.ids.map(id=>byId[id]).filter(Boolean);if(!items.length)return '';
  const id=`hub-${key}-${i+1}`;
  return `<section class="hub-group" aria-labelledby="${id}"><${tag} id="${id}">${esc(g.h2[lang])}</${tag}><ul class="hub-list">${items.map(s=>`<li><a href="${esc(href(s,lang))}">${esc(s.title?.[lang]||s.title?.en)}</a>${s.date?` <span class="hub-date">${lang==='he'?'תאריך המקור':'Source dated'} ${esc(day(s.date,lang))}</span>`:''}</li>`).join('')}</ul></section>`;}).join('');
}
