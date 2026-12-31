import {resolveArticleCharts} from './article-charts.js';
import {localizeLinks,switchLanguage} from './language-routes.js';
import {bindSearch} from './site-search.js';
import {readerPages,correctionMail,responsibleHTML} from './reader-pages.js';
import {bindMobileNavigation} from './mobile-navigation.js';
import {articleExtras} from './article-extras.js';
import {magazinePage} from './magazine-page.js';
import {editorialPages,editorialHref,articleHref} from './editorial-pages.js';
import {comparisonLayout} from './comparison-layout.js';
import {deskDetails,deskHref} from './israel-sections.js';
import {bindHorizontalRails} from './horizontal-rails.js';
import {additionalActors} from './organisations.js';
import {sectionPages,sectionHref} from './section-pages.js';
import {articleGroups,groupDescriptions,groupsFor,matchesGroup} from './article-groups.js';
import {storyArt} from './photo-renderer.js';
import {sections} from './israel-sections.js';
import {renderArticleBody,bindArticleInteractions} from './article-reader.js';
import {actors,faqs,sources} from './content.js';
import {trackArticle} from './analytics.js';
import {articleStore} from './article-data.js';
const text=(en,he)=>({en,he});
const words={nav:text(['Stories','Map','About'],['כתבות','מפה','אודות']),title:text('Solar knowledge.<br><em>For everyone.</em>','ידע סולארי.<br><em>בשביל כולם.</em>'),intro:text('The ideas, people and evidence shaping solar power in Israel. From the laboratory to the rooftop—and the field in between.','הרעיונות, האנשים והראיות שמעצבים את האנרגיה הסולארית בישראל. מהמעבדה לגג — ולשדה שביניהם.'),journal:text('Stories','כתבות'),journalSub:text('Solar, seen through projects, people, research, and everyday life.','השמש דרך פרויקטים, אנשים, מחקר וחיי היומיום.'),all:text('All stories','כל הכתבות'),read:text('Read the story','לקריאת הכתבה'),search:text('Search the journal…','חיפוש בכתבות…'),source:text('Sources and further reading','מקורות וקריאה נוספת'),checked:text('Source checked','המקור נבדק'),learn:text('A little clarity goes a long way.','קצת בהירות עושה הבדל גדול.'),people:text('Organisations working with solar','ארגונים העוסקים באנרגיה סולארית'),actorSub:text('Organisations in Israel and around the world. Explore their work through their own websites.','ארגונים בישראל ובעולם. הכירו את עבודתם דרך האתרים שלהם.'),visit:text('Visit organisation website ↗','לאתר הארגון ↖'),more:text('Show more stories','עוד כתבות'),none:text('No stories in this section yet. Explore another section from the navigation.','עדיין אין כתבות במדור הזה. בחרו מדור אחר בניווט.')};
const topics={all:words.all,agripv:text('Agrivoltaics','אגרו־וולטאיקה'),research:text('Research & technology','מחקר וטכנולוגיה'),industry:text('Industry & policy','תעשייה ומדיניות'),people:text('People & communities','אנשים וקהילות'),environment:text('Environment','סביבה'),storage:text('Storage & grids','אגירה ורשתות')};
const routeLanguage=location.pathname.match(/^\/(en|he)(?:\/|$)/)?.[1];
let lang=new URLSearchParams(location.search).get('lang')==='he'?'he':'en';
try{if(!new URLSearchParams(location.search).has('lang'))lang=localStorage.getItem('spfi-language')==='he'?'he':'en';}catch{}
if(routeLanguage)lang=routeLanguage;
let stories=[],metadata={},topic=Object.hasOwn(sectionPages,document.documentElement.dataset.topic)?document.documentElement.dataset.topic:'all',section=Object.hasOwn(sections,document.documentElement.dataset.section)?document.documentElement.dataset.section:'all',limit=999,loadState='loading';
const t=x=>typeof x==='object'?x[lang]:x;
const readableDate=(v,lang)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v??'').slice(0,10));if(!m)return String(v??'');const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12));return d.toLocaleDateString(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mapURL=()=>location.hostname==='spfi.co.il'?(lang==='he'?'https://agripv.spfi.co.il/?lang=he':'https://agripv.spfi.co.il/'):`./agripv/?lang=${lang}`;
// AgriPV counts and dates come from the map's own data files: provenance.json for counts, planning retrieval and
// candidate screening dates, projects.json for when each project record was last checked. Each count keeps its own date.
// The saved copy is shown only when those files cannot be read, and it says that it is a saved copy.
const agripvSaved={plans:131,projects:19,candidates:500,savedAt:'2026-12-30',dates:{plans:{kind:'retrieved',date:'2026-12-29'},projects:{kind:'checked',from:'2026-08-30',date:'2026-12-14'},candidates:{kind:'screened',date:'2026-12-13'}}};
let agripvInfo={state:'loading'};
const agripvNum=n=>Number(n).toLocaleString(lang==='he'?'he-IL':'en-GB');
const agripvDay=v=>{const d=new Date(String(v).slice(0,10)+'T12:00:00Z');return Number.isNaN(d.getTime())?String(v):d.toLocaleDateString(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});};
const agripvDateLine=k=>{const d=agripvInfo.dates?.[k];if(!d?.date)return '';const w={retrieved:['retrieved','נשלפו'],checked:['checked','נבדקו'],screened:['screened','סוננו']}[d.kind]||['',''];const r=d.from&&d.from!==d.date?`${agripvDay(d.from)} – ${agripvDay(d.date)}`:agripvDay(d.date);return t(text(`${w[0]} ${r}`,`${w[1]} ${r}`));};
const agripvCountsHTML=()=>{const st=agripvInfo.state,cell=(k,en,he)=>`<div><strong>${st==='loading'?'…':esc(agripvNum(agripvInfo[k]))}</strong><span>${t(text(en,he))}</span>${st==='loading'?'':`<span class="map-count-date">${esc(agripvDateLine(k))}</span>`}</div>`;return `<div class="map-counts" data-agripv-counts${st==='loading'?' aria-busy="true"':''}>${cell('plans','planning records','רשומות תכנון')}${cell('projects','reviewed projects','פרויקטים שנבדקו')}${cell('candidates','candidate fields','חלקות מועמדות')}<p class="minor" role="status">${st==='loading'?t(text('Loading the current figures…','טוען את הנתונים העדכניים…')):st==='saved'?t(text(`The current figures could not load. These come from a saved copy of ${agripvDay(agripvSaved.savedAt)}; the map has the latest.`,`הנתונים העדכניים לא נטענו. אלה נתונים מעותק שמור מ־${agripvDay(agripvSaved.savedAt)}; במפה מופיעים העדכניים ביותר.`)):t(text('Each figure has its own date. Every map record shows its sources.','לכל נתון יש תאריך משלו. בכל רשומה במפה מוצגים המקורות שלה.'))}</p></div>`;};
const loadAgripvInfo=()=>{const get=u=>fetch('https://agripv.spfi.co.il/data/'+u).then(r=>r.ok?r.json():Promise.reject(Error('unavailable')));return Promise.all([get('provenance.json'),get('projects.json').catch(()=>null)]).then(([p,pr])=>{if(!p?.counts)throw Error('no counts');const checks=(pr?.projects||[]).filter(x=>x.publicationState==='published').map(x=>(x.claims||[]).find(c=>c.claimId===x.actualStageClaimId)?.checkedAt).filter(d=>d&&!Number.isNaN(Date.parse(d))).sort();agripvInfo={state:'ready',...p.counts,dates:{plans:p.planningRetrievedAt?{kind:'retrieved',date:String(p.planningRetrievedAt).slice(0,10)}:null,projects:checks.length?{kind:'checked',from:checks[0],date:checks[checks.length-1]}:null,candidates:p.candidatesSnapshotAt?{kind:'screened',date:String(p.candidatesSnapshotAt).slice(0,10)}:null}};}).catch(()=>{agripvInfo={state:'saved',...agripvSaved};}).finally(()=>{document.querySelectorAll('[data-agripv-counts]').forEach(el=>{el.outerHTML=agripvCountsHTML();});});};
const page=Object.hasOwn(editorialPages,document.documentElement.dataset.page)?document.documentElement.dataset.page:'';
const article=document.documentElement.dataset.article||'';
// Canonical article pages have static HTML for first paint and no-script reading.
// The compact index and this article alone are fetched to enhance that view.
const early=readStaticArticle();
const isHome=()=>topic==='all'&&section==='all'&&!page&&!article;
let cleanupRails=()=>{};
let cleanupNavigation=()=>{};
const withSite=x=>/SPFI/.test(x)?x:x+' — SPFI';
const pageTitle=()=>article?(stories.some(s=>s.id===article)||!early?t((x=>x?.seoTitle||x?.title)(stories.find(s=>s.id===article))||text('Story','כתבה'))+' — SPFI':early.docTitle):section!=='all'?t(sections[section])+' — SPFI':topic!=='all'?t(sectionPages[topic].seoTitle||sectionPages[topic])+' — SPFI':page?withSite(t(editorialPages[page].seoTitle||editorialPages[page])):t(text('SPFI — Solar Platform for Israel','SPFI — הפלטפורמה הסולארית של ישראל'));
const external=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
document.addEventListener('click',e=>{const skip=e.target.closest?.('a.skip');const main=document.getElementById('main');if(!skip||!main)return;e.preventDefault();if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');main.focus();main.scrollIntoView();});
function render(){const keepMainFocus=!!document.activeElement?.closest?.('#main');cleanupRails();cleanupNavigation();document.body.classList.add('magazine-version');document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';document.title=pageTitle();document.getElementById('app').innerHTML=`
 <div class="topline"><div class="wrap"><span>${t(text('SOLAR PLATFORM FOR ISRAEL','אנרגיה סולארית לישראל · ידע עצמאי'))}</span><span>${t(text('Solar, in context.','אנרגיה סולארית, בהקשר.'))}</span></div></div>
 <header><div class="wrap header-row"><a class="brand" href="./index.html?lang=${lang}" aria-label="${lang==='he'?'דף הבית של SPFI':'SPFI home'}"><img class="brand-logo" src="./assets/brand/spfi-logo.svg" alt="SPFI" width="128" height="36"><small>SOLAR PLATFORM<br>FOR ISRAEL</small></a><nav class="nav" aria-label="${t(text('Main navigation','ניווט ראשי'))}">${Object.entries(sectionPages).map(([id,page])=>`<a href="${sectionHref(id,lang)}" ${topic===id?'aria-current="page"':''}>${esc(t(page))}</a>`).join('')}<a href="${editorialHref('world',lang)}" ${page==='world'?'aria-current="page"':''}>${t(text('World','מהעולם'))}</a><details class="mag-menu"><summary>${t(text('Israel Desk','ישראל מקרוב'))}</summary><div><a href="${editorialHref('israel',lang)}" ${page==='israel'?'aria-current="page"':''}>${t(text('All Israel desks','כל מדורי ישראל'))}</a>${Object.entries(sections).map(([id,name])=>`<a href="${deskHref(id,lang)}" ${section===id?'aria-current="page"':''}>${esc(t(name))}</a>`).join('')}</div></details></nav><a class="site-search-link" href="./search.html?lang=${lang}" aria-label="${lang==='he'?'חיפוש ב־SPFI':'Search SPFI'}">⌕ <span>${lang==='he'?'חיפוש':'Search'}</span></a><div class="language" aria-label="Language"><button data-lang="en" class="${lang==='en'?'active':''}" aria-pressed="${lang==='en'}" aria-label="English">EN</button><button data-lang="he" class="${lang==='he'?'active':''}" aria-pressed="${lang==='he'}" aria-label="עברית">HE</button></div></div><nav class="mag-submenu wrap" aria-label="${t(text('Editorial sections','מדורי מערכת'))}">${[['solar-tracker','Solar tracker','מעקב סולארי']].map(([id,en,he])=>`<a href="${id==='solar-tracker'?`/${lang}/solar-tracker/`:editorialHref(id,lang)}" ${page===id?'aria-current="page"':''}>${t(text(en,he))}</a>`).join('')}<a href="${mapURL()}">AGRIPV / ISRAEL ↗</a>${[['tenders-deadlines','Tenders & deadlines','מכרזים ומועדים'],['latest','Latest updates','עדכונים אחרונים'],['opinion','Opinion and Analysis','דעה וניתוח'],['press','Announcements','הודעות רשמיות'],['popular','Editor’s picks','בחירת העורך'],['learn','Solar, explained','סולארי, בפשטות']].map(([id,en,he])=>`<a href="${id==='solar-tracker'?`/${lang}/solar-tracker/`:editorialHref(id,lang)}" ${page===id?'aria-current="page"':''}>${t(text(en,he))}</a>`).join('')}</nav></header>
 <main id="main" class="wrap" tabindex="-1">${isHome()?comparisonLayout(stories,metadata,lang,loadState==='ready'?'ready':'loading'):magazinePage(stories,metadata,lang,{topic,section,page,article,state:loadState})}
 ${isHome()||page==='learn'?`<section class="section two-col"><div class="learning" id="learn">${storyArt('government-solar-calculator-guide',lang,'section')}<div class="eyebrow">${t(text('SOLAR, EXPLAINED','סולארי, בפשטות'))}</div><h2 style="margin-top:18px">${t(words.learn)}</h2>${faqs.map(([q,a,s])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p>${s?external(sources[s].url,sources[s].name):`<a href="${mapURL()}">${t(text('Explore the evidence map ↗','למפת הראיות ↖'))}</a>`}</details>`).join('')}</div><div class="map-promo"><div class="eyebrow">AGRIPV / ISRAEL</div><h2>${t(text('Find the places behind the stories','המקומות שמאחורי הסיפורים'))}</h2><p>${t(text('Explore agrivoltaic plans, reviewed projects and potential agricultural sites. See what is known—and what still needs checking.','גלו תוכניות אגרו־וולטאיות, פרויקטים שנבדקו ושטחים חקלאיים פוטנציאליים. ראו מה ידוע — ומה עדיין דורש בדיקה.'))}</p><a class="btn" href="${mapURL()}">${t(text('Explore the map','למפה'))} ↗</a><p class="minor">${t(text('Coverage is growing. An empty area does not necessarily mean there is no solar activity.','הכיסוי מתרחב. אזור ריק אינו מעיד בהכרח שאין בו פעילות סולארית.'))}</p>${agripvCountsHTML()}</div></section>
 `:''}
 ${isHome()||page==='organisations'?`<section class="section" id="people"><div class="section-head"><div><h2${page==='organisations'?' class="sr-only"':''}>${t(words.people)}</h2><p>${t(words.actorSub)}</p></div></div><div class="rail-controls"><button class="btn light" data-org-step="-1" aria-controls="organisation-rail">${t(text('Previous','הקודם'))}</button><button class="btn light" id="organisation-motion" aria-controls="organisation-rail">${t(text('Pause scrolling','השהיית גלילה'))}</button><button class="btn light" data-org-step="1" aria-controls="organisation-rail">${t(text('Next','הבא'))}</button></div><div class="actors organisation-rail" id="organisation-rail" tabindex="0" role="region" aria-label="${t(words.people)}">${[...actors,...additionalActors].map(a=>`<article class="actor" dir="${lang==='he'?'rtl':'ltr'}"><span class="tag">${t(a.role)}</span><h3>${t(a.name)}</h3><p>${t(a.text)}</p>${external(a.url||sources[a.source].url,t(words.visit))}</article>`).join('')}</div></section>
 `:''}
 ${isHome()||page==='about'?`<section class="section editorial" id="about"><h2>${t(text('Curious about possibilities. Careful with claims.','סקרנים לגבי האפשרויות. זהירים לגבי הטענות.'))}</h2><div><p>${t(text('SPFI is an independent educational publication. We select useful stories, read the original reporting or research, and write our own English and Hebrew explanations. Telegram helps us discover stories; it is not proof of a claim.','SPFI הוא פרסום חינוכי עצמאי. אנו בוחרים סיפורים שימושיים, קוראים את הדיווח או המחקר המקורי וכותבים הסברים משלנו באנגלית ובעברית. טלגרם עוזר לגלות סיפורים; הוא אינו הוכחה לטענה.'))}</p><p>${t(text('Research findings, company claims and editorial interpretation are distinguished. Historical reports keep their dates. Mentioning an organization does not imply a partnership or endorsement.','אנו מבחינים בין ממצאי מחקר, טענות חברות ופרשנות מערכתית. דיווחים היסטוריים שומרים על התאריך שלהם. אזכור ארגון אינו מעיד על שותפות או המלצה.'))}</p>${page==='about'?`<h3>${t(text('What you will find here','מה תמצאו כאן'))}</h3><ul class="about-list"><li>${t(text('Stories and explainers on solar energy in Israel and around the world, in six sections: Agrivoltaics, Research & technology, Industry & policy, People & communities, Environment, and Storage & grids.','כתבות והסברים על אנרגיה סולארית בישראל ובעולם, בשישה מדורים: אגרו־וולטאיקה, מחקר וטכנולוגיה, תעשייה ומדיניות, אנשים וקהילות, סביבה, ואגירה ורשתות.'))}</li><li><a href="${mapURL()}">${t(text('The AgriPV Israel map','מפת AgriPV ישראל'))} ↗</a>: ${t(text('reviewed agrivoltaic projects, official planning records, candidate farm fields and modelled solar potential, each with its source and date.','פרויקטים אגרו־וולטאיים שנבדקו, רשומות תכנון רשמיות, חלקות חקלאיות מועמדות ופוטנציאל סולארי מחושב, לכל אחד מהם מקור ותאריך.'))}</li><li><a href="./israel-solar-in-numbers.html?lang=${lang}">${t(text('Solar in numbers','סולארי במספרים'))}</a>: ${t(text('capacity, electricity generation and national targets in context.','הספק, ייצור חשמל ויעדים לאומיים, בהקשר.'))}</li></ul><h3>${t(text('How we work','איך אנחנו עובדים'))}</h3><p>${t(text('Every article lists its sources beside the text, so readers can check the underlying claims.','בכל כתבה מופיעים המקורות לצד הטקסט, כדי שהקוראים יוכלו לבדוק את הטענות בעצמם.'))} <a href="./methods.html?lang=${lang}">${t(text('Read our methods','לשיטות העבודה שלנו'))}</a></p><h3>${t(text('Data and permissions','נתונים והרשאות'))}</h3><p>${t(text('The AgriPV map uses public data from the Ministry of Agriculture and Food Security, the Planning Administration and the Survey of Israel / GovMap, under written terms from each agency. Official data is shown as published, and SPFI\'s own analysis is labelled as such. The GovMap solar-potential layers are for non-commercial use.','מפת AgriPV משתמשת בנתונים ציבוריים של משרד החקלאות וביטחון המזון, מינהל התכנון והמרכז למיפוי ישראל / GovMap, לפי תנאים בכתב מכל אחד מהגופים. נתונים רשמיים מוצגים כפי שפורסמו, והניתוח של SPFI מסומן ככזה. שכבות הפוטנציאל הסולארי של GovMap מיועדות לשימוש לא מסחרי.'))}</p><h3>${t(text('Independence','עצמאות'))}</h3><p>${t(text('SPFI is an independent publication. It currently publishes no paid content, ranks no installers and sells no equipment. Press-release briefings are attributed to their issuers. Covering or mapping a company is not an endorsement.','SPFI הוא פרסום עצמאי. הוא אינו מפרסם כיום תוכן בתשלום, אינו מדרג מתקינים ואינו מוכר ציוד. תדריכים המבוססים על הודעות לעיתונות מיוחסים למפרסמיהם. סיקור של חברה או הצגתה במפה אינם המלצה עליה.'))}</p><p>${t(text('SPFI is self-funded. It receives no funding from the companies it covers and has no business ties to them. SPFI is open to research funding and partnerships; any funding or partnership will be disclosed on this page.','SPFI ממומן באופן עצמאי. הוא אינו מקבל מימון מהחברות שהוא מסקר ואין לו קשרים עסקיים איתן. SPFI פתוח למימון מחקר ולשותפויות, וכל מימון או שותפות יפורסמו בעמוד זה.'))} ${t(text('Funders and research partners are welcome to write to dima.agripv@gmail.com.','גופי מימון ושותפי מחקר מוזמנים לכתוב אל dima.agripv@gmail.com.'))}</p><h3>${t(text('Who is responsible','מי אחראי'))}</h3>${responsibleHTML(lang)}<h3>${t(text('Contact and corrections','יצירת קשר ותיקונים'))}</h3><p>${t(text('Questions, story ideas or a detail that needs correcting? Email dima.agripv@gmail.com. We review every request, and no account is needed.','שאלות, רעיונות לכתבות או פרט שדורש תיקון? כתבו אל dima.agripv@gmail.com. אנו בודקים כל פנייה, ואין צורך בחשבון.'))} <a href="./contact.html?lang=${lang}">${t(text('Contact SPFI','יצירת קשר עם SPFI'))}</a> · <a href="./corrections.html?lang=${lang}">${t(text('Request a correction','בקשת תיקון'))}</a></p>`:`<a href="./corrections.html?lang=${lang}">${t(text('Suggest a correction or a story ↗','הציעו תיקון או סיפור ↖'))}</a>`}</div></section>
 `:''}
 </main><footer class="wrap"><div class="footer-row"><a class="brand" href="./index.html?lang=${lang}"><img class="brand-logo" src="./assets/brand/spfi-logo.svg" alt="SPFI" width="100" height="28"></a><p>${t(text('Stories, places, and evidence from the world of solar.','סיפורים, מקומות וראיות מעולם האנרגיה הסולארית.'))}<br><a href="./about.html?lang=${lang}">${t(text('About','אודות'))}</a> · <a href="./organisations.html?lang=${lang}">${t(text('Organisations','ארגונים'))}</a> · ${Object.entries(readerPages).map(([id,name])=>`<a href="./${id}.html?lang=${lang}">${esc(t(name))}</a>`).join(' · ')} · <a href="/${lang==='he'?'feed-he':'feed'}.xml" type="application/rss+xml">RSS</a> · <a href="https://github.com/dima-jd/spfi">GitHub</a> · <a href="${lang==='he'?'https://agripv.spfi.co.il/he/':mapURL()}">${lang==='he'?'מפת אגרו־וולטאי בישראל':'AGRIPV'}</a></p></div></footer>`;
 const skip=document.querySelector('a.skip');if(skip)skip.textContent=lang==='he'?'דילוג לתוכן':'Skip to content';if(keepMainFocus)document.getElementById('main')?.focus({preventScroll:true});
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{if(routeLanguage){switchLanguage(b.dataset.lang);return;}lang=b.dataset.lang;try{localStorage.setItem('spfi-language',lang);}catch{}const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u);render();const active=article||new URLSearchParams(location.search).get('article');if(active)openStory(active);});
 localizeLinks(document.getElementById('app'),lang);
 cleanupNavigation=bindMobileNavigation(document.getElementById('app'),lang);
 bindStoryLinks();
 bindSearch(document.getElementById('app'),lang);
 cleanupRails=bindHorizontalRails(document.getElementById('app'),lang);
}
function bindStoryLinks(){document.querySelectorAll('[data-story]').forEach(b=>b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openStory(b.dataset.story);});}
// One story view, used by the reader dialog, the article page and the article page's first paint.
// p.topic '' leaves the topic tag out; p.date null keeps one hidden line for the date until the archive arrives.
const correctionHTML=(id,title)=>{const mail=correctionMail(lang,`https://spfi.co.il/${lang}/article-${id}/`,title);return `<p class="article-correction"><strong>${lang==='he'?'מצאתם טעות?':'Found a mistake?'}</strong> ${mail?`<a href="${esc(mail)}">${lang==='he'?'שליחת תיקון בדוא״ל':'Email a correction'}</a> · `:''}<a href="/${lang}/corrections/">${lang==='he'?'איך מטפלים בתיקונים':'How corrections work'}</a></p>`;};
const storyParts=s=>({id:s.id,topic:s.topic,groups:groupsFor(metadata[s.id]),title:esc(t(s.title)),lead:esc(t(s.excerpt)),date:s.date?readableDate(s.date,lang):'',copy:renderArticleBody(s,lang),refs:(s.sources||[]).map(k=>typeof k==='string'?sources[k]:k).filter(Boolean),telegram:s.telegram||'',correction:correctionHTML(s.id,t(s.title))});
const dateLabel=()=>t(text('Source publication','פרסום המקור'));
function storyMarkup(p){return `<div class="reader-toolbar"><a href="./index.html?lang=${lang}" id="reader-back">${t(text("← Back to SPFI","חזרה ל־SPFI →"))}</a>${article?'':`<div class="language"><button data-reader-lang="en" lang="en" aria-pressed="${lang==='en'}" aria-label="English">EN</button><button data-reader-lang="he" lang="he" aria-pressed="${lang==='he'}" aria-label="עברית">HE</button></div>`}</div>${p.topic?(sectionPages[p.topic]?`<a class="tag tag-link" href="/${lang}/${sectionPages[p.topic].slug}/">${t(topics[p.topic])}</a>`:`<span class="tag">${t(topics[p.topic])}</span>`):''}${p.groups.map(id=>`<span class="tag">${esc(t(articleGroups[id]))}</span>`).join('')}<h1 id="reader-title" class="reader-title">${p.title}</h1>${p.groups.filter(id=>id!=='secondary').map(id=>`<p class="minor" data-part="note">${esc(t(groupDescriptions[id]))}</p>`).join('')}<p class="reader-lead">${p.lead}</p>${p.date===null?`<p class="minor" data-part="date" aria-hidden="true" style="visibility:hidden">${dateLabel()}: …</p>`:p.date?`<p class="minor" data-part="date">${dateLabel()}: ${esc(p.date)}</p>`:''}${storyArt(p.id,lang)}<div class="reader-copy">${p.copy}</div><div class="source-links"><strong>${t(words.source)}</strong>${p.refs.map(r=>external(r.url,r.name)).join('')}${p.telegram?external(p.telegram,t(text('Discovered via Telegram','נמצא דרך טלגרם'))):''}<p class="minor">${t(text('SPFI editorial adaptation. Follow the original links for the full reporting and supporting evidence.','עיבוד מערכתי של SPFI. הדיווח המלא והראיות התומכות זמינים בקישורי המקור.'))}</p></div>${p.correction}`;}
// The article as the server sent it: title, lead, body (figures, tables, glossary) and source links. Read before the first render replaces it.
function readStaticArticle(){
 if(!article||!routeLanguage||document.documentElement.lang!==routeLanguage)return null;
 const el=document.querySelector('#app main article');const h1=el?.querySelector(':scope>h1');const lead=h1?.nextElementSibling;
 if(!h1||lead?.tagName!=='P')return null;
 const links=el.querySelector(':scope>.source-links');const copy=[];
 for(let n=lead.nextElementSibling;n&&n!==links&&!n.matches('.article-correction');n=n.nextElementSibling)copy.push(n.outerHTML);
 return {title:h1.innerHTML,titleText:h1.textContent,lead:lead.innerHTML,copy:copy.join(''),refs:links?[...links.querySelectorAll('a[href]')].map(a=>({url:a.getAttribute('href'),name:a.textContent})):[],docTitle:document.title};
}
const ARTICLE_PARTS=['.tag','p[data-part="note"]','p[data-part="date"]','.reader-copy','.source-links','.article-correction','.article-related'];
const partHTML=(root,sel)=>[...root.querySelectorAll(`:scope>${sel}`)].map(n=>n.outerHTML).join('');
let earlySnapshot=null;
function showEarly(e){
 const target=document.getElementById('article-page-content');if(!target)return false;
 const extras=articleExtras({id:article,glossary:[],body:{},images:[]},[],metadata,lang);
 target.innerHTML=`<div class="article-columns"><div class="article-main">${storyMarkup({id:article,topic:'',groups:groupsFor(metadata[article]),title:e.title,lead:e.lead,date:null,copy:e.copy,refs:e.refs,telegram:'',correction:correctionHTML(article,e.titleText)})}${extras.related}</div>${extras.sidebar}</div>`;
 localizeLinks(target,lang);bindArticleInteractions(target,null,lang);
 const main=target.querySelector('.article-main');earlySnapshot=Object.fromEntries(ARTICLE_PARTS.map(sel=>[sel,partHTML(main,sel)]));earlySnapshot.urgent=target.querySelector('.article-urgent ol')?.outerHTML||'';
 const u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(null,'',u);
 return true;
}
// A chart whose data file failed to load comes back as a placeholder; where the page already shows that chart (the static copy), keep the one on the page.
const loadedCharts=nodes=>nodes.flatMap(n=>[...n.querySelectorAll('figure.spfi-chart[data-chart-id]:not(.chart-unavailable)')]);
const keepLoadedCharts=(shown,into)=>{for(const f of into.querySelectorAll('figure.chart-unavailable[data-chart-id]')){const live=shown.find(x=>x.dataset.chartId===f.dataset.chartId);if(live)f.replaceWith(live);}};
// When the individual article arrives, only the parts that differ from the first paint are replaced: topic tag, date, body if the HTML copy is older, sources, related cards, urgent list. The top photo is never touched.
function upgradeArticle(s){
 const target=document.getElementById('article-page-content');const main=target?.querySelector('.article-main');
 if(!main||!earlySnapshot){renderFullStory(s,false);return;}
 const extras=articleExtras(s,stories,metadata,lang);const tpl=document.createElement('template');
 tpl.innerHTML=`<div class="article-columns"><div class="article-main">${storyMarkup(storyParts(s))}${extras.related}</div>${extras.sidebar}</div>`;
 const next=tpl.content.firstElementChild;localizeLinks(next,lang);const nextMain=next.querySelector('.article-main');
 const anchor={'.tag':()=>main.querySelector(':scope>.reader-title'),'p[data-part="note"]':()=>main.querySelector(':scope>.reader-title').nextElementSibling,'p[data-part="date"]':()=>main.querySelector(':scope>.reader-lead').nextElementSibling,'.article-related':()=>null};
 for(const sel of ARTICLE_PARTS){
  if(partHTML(nextMain,sel)===earlySnapshot[sel])continue;
  const old=[...main.querySelectorAll(`:scope>${sel}`)];const neu=[...nextMain.querySelectorAll(`:scope>${sel}`)];
  const ref=old[0]||(anchor[sel]?anchor[sel]():null);
  if(sel==='.reader-copy'){const shown=loadedCharts(old);neu.forEach(n=>keepLoadedCharts(shown,n));}
  neu.forEach(n=>main.insertBefore(n,ref));old.forEach(n=>n.remove());
  if(sel==='.reader-copy'&&neu[0])bindArticleInteractions(neu[0],null,lang);
 }
 const urgent=next.querySelector('.article-urgent ol'),liveUrgent=target.querySelector('.article-urgent ol');
 if(urgent&&liveUrgent&&urgent.outerHTML!==earlySnapshot.urgent)liveUrgent.replaceWith(urgent);
 trackArticle(target,s,lang);document.title=(t(s.seoTitle)||t(s.title))+' — SPFI';
}
// Let the top photo settle before enhancing an already readable static story.
const heroSettled=()=>new Promise(resolve=>{
 const img=document.querySelector('#article-page-content .story-photo img');let done=false;
 const finish=()=>{if(done)return;done=true;clearTimeout(timer);setTimeout(resolve,0);};const timer=setTimeout(finish,3000);
 if(!img||img.complete)finish();else{img.addEventListener('load',finish,{once:true});img.addEventListener('error',finish,{once:true});}
});
function renderFullStory(s,navigate=true){const id=s.id;const target=document.getElementById(article?'article-page-content':'reader-content');if(!target)return;const shown=loadedCharts([target]);target.innerHTML=storyMarkup(storyParts(s));;if(article){const extras=articleExtras(s,stories,metadata,lang);target.innerHTML=`<div class="article-columns"><div class="article-main">${target.innerHTML}${extras.related}</div>${extras.sidebar}</div>`;}keepLoadedCharts(shown,target);if(!article)document.getElementById('reader-back').onclick=e=>{e.preventDefault();dialog.close();};document.querySelectorAll('[data-reader-lang]').forEach(b=>b.onclick=()=>{if(routeLanguage){switchLanguage(b.dataset.readerLang);return;}lang=b.dataset.readerLang;try{localStorage.setItem('spfi-language',lang);}catch{}document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';render();openStory(id,false);});localizeLinks(target,lang);bindArticleInteractions(target,s,lang);if(article){const u=new URL(location.href);if(routeLanguage)u.searchParams.delete('lang');else u.searchParams.set('lang',lang);history.replaceState(null,'',u);document.title=(t(s.seoTitle)||t(s.title))+' — SPFI';return;}if(!document.getElementById('reader').open)document.getElementById('reader').showModal();document.getElementById('reader').scrollTop=0;const u=new URL(location.href);u.searchParams.set('article',id);u.searchParams.set('lang',lang);if(navigate&&new URLSearchParams(location.search).get('article')!==id)history.pushState({spfiReader:true},'',u);else history.replaceState(history.state,'',u);document.title=(t(s.seoTitle)||t(s.title))+' — SPFI';}
let openingVersion=0;
const articleTarget=()=>document.getElementById(article?'article-page-content':'reader-content');
function readFailure(target,id,keepBody=false){
 const message=t(text('The article could not load. Please try again.','לא ניתן לטעון את הכתבה. נסו שוב.'));
 const retry=t(text('Try again','ניסיון נוסף'));
 const markup=`<div class="article-load-error" role="alert"><p>${esc(message)}</p><button class="btn light" type="button" data-retry-article>${esc(retry)}</button></div>`;
 target.querySelector('.article-load-error')?.remove();
 if(keepBody)target.insertAdjacentHTML('afterbegin',markup);else target.innerHTML=markup;
 target.querySelector('[data-retry-article]').onclick=async()=>{if(loadState==='error')await loadCatalog().catch(()=>{});openStory(id,false,keepBody);};
}
async function openStory(id,navigate=true,keepBody=false){
 const target=articleTarget();if(!target)return;
 const version=++openingVersion;
 if(loadState==='ready'&&!stories.some(s=>s.id===id)){
  if(!article&&!dialog.open)dialog.showModal();
  target.innerHTML=`<p role="alert">${t(text('This article is not available','הכתבה אינה זמינה'))}</p>`;
  return;
 }
 if(!keepBody)target.innerHTML=`<p role="status">${t(text('Loading article…','טוען כתבה…'))}</p>`;
 if(!article){
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
  const u=new URL(location.href);u.searchParams.set('article',id);u.searchParams.set('lang',lang);
  if(navigate&&new URLSearchParams(location.search).get('article')!==id)history.pushState({spfiReader:true},'',u);else history.replaceState(history.state,'',u);
 }
 try{
  const s=await resolveArticleCharts(await articleStore.loadArticle(id));
  if(version!==openingVersion||!article&&(!dialog.open||new URLSearchParams(location.search).get('article')!==id))return;
  if(keepBody&&article){target.querySelector('.article-load-error')?.remove();upgradeArticle(s);}
  else renderFullStory(s,false);
 }catch{
  if(version===openingVersion&&(article||dialog.open))readFailure(articleTarget(),id,keepBody);
 }
}
async function loadCatalog(){
 const index=await articleStore.loadIndex();
 stories=index;metadata=Object.fromEntries(index.map(s=>[s.id,s.placement]));loadState='ready';
}
const dialog=document.getElementById('reader');document.getElementById('close-reader').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{++openingVersion;const u=new URL(location.href);u.searchParams.delete('article');history.replaceState(null,'',u);document.title=pageTitle();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
if(isHome()||page==='learn')loadAgripvInfo();
let earlyShown=false;
if(early){render();earlyShown=showEarly(early);}
if(earlyShown){
 // The static page stays readable during network failures; only its own full
 // JSON is requested. No other article bodies are needed for the sidebar.
 await heroSettled();
 await loadCatalog().catch(()=>{loadState='error';});
 await openStory(article,false,true);
}else{
 render();
 try{await loadCatalog();render();}catch{loadState='error';if(Object.hasOwn(readerPages,page))render();else if(!article)document.getElementById('main').innerHTML='<p role="alert">'+t(text('Stories could not load. Reload to try again.','לא ניתן לטעון את הכתבות. נסו לרענן.'))+'</p>';}
 const selected=article||new URLSearchParams(location.search).get('article');
 if(selected)await openStory(selected,false);
}
if(location.hash&&!(article||new URLSearchParams(location.search).get('article')))document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
window.addEventListener('popstate',()=>{const id=new URLSearchParams(location.search).get('article');if(id)openStory(id,false);else if(dialog.open)dialog.close();});
