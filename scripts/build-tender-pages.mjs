#!/usr/bin/env node
// Builds one static page per tracked tender, in English and Hebrew, from data/tender-details.json.
// Run after editing data/tender-details.json. The calendar links to these pages by reference number.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const data=JSON.parse(readFileSync(join(root,'data/tender-details.json'),'utf8'));
const SITE='https://spfi.co.il';
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const MON={en:['January','February','March','April','May','June','July','August','September','October','November','December'],
 he:['בינואר','בפברואר','במרץ','באפריל','במאי','ביוני','ביולי','באוגוסט','בספטמבר','באוקטובר','בנובמבר','בדצמבר']};
const day=(iso,lang)=>{const [y,m,d]=iso.slice(0,10).split('-').map(Number);return `${d} ${MON[lang][m-1]} ${y}`;};
const clock=iso=>iso.length>10?iso.slice(11,16):null;
const W={
 en:{home:'Home',cal:'Tenders and deadlines',caption:'SPFI tender tracker — independent, not the issuer',open:'Open for bids',passed:'Scheduled deadline passed; award not verified',
  bidsDue:'Bids due',official:'Official tender & updates',docs:'Official tender documents',dates:'Key dates',bought:'What is being bought',changes:'Changes to the tender',
  award:'Award and next steps',sources:'Sources and method',noTime:'Time not stated',israel:'Israel time',superseded:'Superseded',replacedBy:'replaced by the date below',
  src:'Source',checked:'checked',notPrinted:'Date not printed; first seen',warn:'Always check the issuer’s latest notice before submitting.',issuer:'Issuer',ref:'Tender number',
  method:'SPFI reads each date and figure in the issuer’s own documents and gives the page or section. “Checked” is the day SPFI last read the source; it is not the day the document was issued. SPFI does not take bids, registrations or questions for the issuer.',
  calendar:'All dates in the tenders calendar',lang:'HE',langName:'עברית',other:'he',footer:'Independent, source-based reporting. The issuer is the authority on every date.',about:'About SPFI',methods:'Data and methods',skip:'Skip to content'},
 he:{home:'דף הבית',cal:'מכרזים ומועדים',caption:'מעקב מכרזים של SPFI — אינו אתר המפרסם',open:'פתוח להגשת הצעות',passed:'המועד המתוכנן חלף; לא אומתה זכייה',
  bidsDue:'הגשת הצעות עד',official:'המכרז והעדכונים באתר המפרסם',docs:'מסמכי המכרז הרשמיים',dates:'מועדים חשובים',bought:'מה נרכש במכרז',changes:'שינויים במכרז',
  award:'תוצאות המכרז והשלבים הבאים',sources:'מקורות ושיטת בדיקה',noTime:'שעה לא צוינה',israel:'שעון ישראל',superseded:'הוחלף',replacedBy:'הוחלף במועד שלהלן',
  src:'מקור',checked:'נבדק',notPrinted:'תאריך לא צוין; אותר ב־',warn:'לפני הגשה, יש לבדוק את ההודעה העדכנית באתר המפרסם.',issuer:'המפרסם',ref:'מספר המכרז',
  method:'SPFI קוראת כל מועד ונתון במסמכי המפרסם עצמו ומציינת את העמוד או הסעיף. ״נבדק״ הוא היום שבו SPFI קראה את המקור לאחרונה, ולא יום הוצאת המסמך. SPFI אינה מקבלת הצעות, הרשמות או שאלות עבור המפרסם.',
  calendar:'כל המועדים בלוח המכרזים',lang:'EN',langName:'English',other:'en',footer:'דיווח עצמאי ומבוסס מקורות. המפרסם הוא הסמכות הקובעת בכל הנוגע למועד.',about:'אודות SPFI',methods:'נתונים ושיטת עבודה',skip:'דילוג לתוכן'}};
const srcLink=(t,id,lang)=>{const s=t.sources.find(x=>x.id===id);return s?`<a href="${esc(s.url)}" rel="noopener">${esc(s.name[lang])}</a>`:'';};
function when(m,lang){const w=W[lang];const c=clock(m.datetime);
 return `<time datetime="${esc(m.datetime)}">${esc(day(m.datetime,lang))}</time>${c?`<span class="calendar-clock" dir="ltr">${c}</span>`:`<span class="calendar-unknown">${w.noTime}</span>`}`;}
function page(t,lang){
 const w=W[lang],o=w.other,url=`${SITE}/${lang}/tenders/${t.slug}/`,alt=`${SITE}/${o}/tenders/${t.slug}/`;
 const num=lang==='he'&&t.tenderNumberHe?t.tenderNumberHe:t.tenderNumber;
 const title=t.title[lang],desc=t.description[lang];
 const ms=t.milestones.map(m=>{const sup=m.status==='superseded';
  return `<li class="calendar-event${sup?' tender-superseded':''}"><div class="calendar-when">${when(m,lang)}</div><div class="calendar-content">${sup?`<div class="calendar-kicker"><span class="calendar-badge calendar-badge-attention">${w.superseded}</span></div>`:''}<h3>${esc(m.label[lang])}${sup?` <span class="minor">(${w.replacedBy})</span>`:''}</h3>${m.note?`<p class="calendar-note">${esc(m.note[lang])}</p>`:''}<p class="calendar-sources">${w.src}: ${srcLink(t,m.source,lang)} · <span dir="auto">${esc(m.where[lang])}</span></p></div></li>`;}).join('');
 const scope=t.scope.map(f=>`<div class="tender-fact"><dt>${esc(f.label[lang])}</dt><dd><p>${esc(f.value[lang])}</p>${f.basis?`<p class="tender-basis">${esc(f.basis[lang])}</p>`:''}<p class="calendar-sources">${w.src}: ${srcLink(t,f.source,lang)}${f.where[lang]?` · <span dir="auto">${esc(f.where[lang])}</span>`:''}</p></dd></div>`).join('');
 const changes=t.changes.length?`<ol class="tender-changes">${t.changes.map(c=>`<li><h3>${esc(c.title[lang])}</h3><p class="calendar-note">${c.date?`<time datetime="${c.date}">${day(c.date,lang)}</time>`:`${w.notPrinted}${lang==='en'?' ':''}<time datetime="${c.found}">${day(c.found,lang)}</time>`}</p><ul>${c.items.map(i=>`<li>${esc(i[lang])}</li>`).join('')}</ul><p class="calendar-sources">${w.src}: ${srcLink(t,c.source,lang)}</p></li>`).join('')}</ol>`:`<p>${esc(t.changesNone[lang])}</p>`;
 const sources=`<ul>${t.sources.map(s=>`<li><a href="${esc(s.url)}" rel="noopener">${esc(s.name[lang])}</a> <span class="minor">(${w.checked} <time datetime="${s.checked}">${day(s.checked,lang)}</time>)</span></li>`).join('')}</ul>`;
 const dl=t.deadline;
 const ld={'@context':'https://schema.org','@graph':[
  {'@type':'WebPage','@id':url+'#page',url,name:title,description:desc,inLanguage:lang,lastReviewed:data.checkedDate,
   isPartOf:{'@type':'WebSite',name:'SPFI',url:SITE+'/'},publisher:{'@type':'Organization',name:'SPFI',url:SITE+'/'},breadcrumb:{'@id':url+'#breadcrumb'},
   mainEntity:Object.assign({'@type':'CreativeWork',name:t.noticeName[lang],identifier:t.tenderNumber,inLanguage:'he',url:t.officialListing,
    publisher:{'@type':'Organization',name:t.issuer.he,url:t.issuer.url}},t.datePublished?{datePublished:t.datePublished}:{})},
  {'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[
   {'@type':'ListItem',position:1,name:w.home,item:`${SITE}/${lang}/`},
   {'@type':'ListItem',position:2,name:w.cal,item:`${SITE}/${lang}/tenders-deadlines/`},
   {'@type':'ListItem',position:3,name:`${t.place[lang]} ${num}`,item:url}]}]};
 const og=lang==='he'?'he_IL':'en_US',ogAlt=lang==='he'?'en_US':'he_IL';
 return `<!doctype html>
<html lang="${lang}" dir="${lang==='he'?'rtl':'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#075940"><title>${esc(title)} — SPFI</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="SPFI"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} — SPFI"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/photos/pexels-kelly-11815854.jpg"><meta property="og:locale" content="${og}"><meta property="og:locale:alternate" content="${ogAlt}"><meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="${lang}" href="${url}">
<link rel="alternate" hreflang="${o}" href="${alt}">
<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/tender-calendar.css?v=2">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
</head><body class="tender-page tender-detail-page">
<a class="skip" href="#main">${w.skip}</a>
<header><div class="wrap header-row">
<a class="brand" href="/${lang}/" aria-label="SPFI"><img class="brand-logo" src="/assets/brand/spfi-logo.svg" alt="SPFI" width="128" height="36"><small>SOLAR PLATFORM<br>FOR ISRAEL</small></a>
<nav class="hub-nav" aria-label="${w.home}"><a href="/${lang}/">${w.home}</a><a href="/${lang}/tenders-deadlines/">${w.cal}</a><a href="/${o}/tenders/${t.slug}/" hreflang="${o}" lang="${o}" aria-label="${w.langName}">${w.lang}</a></nav></div></header>
<main id="main" class="wrap tender-main" tabindex="-1">
<nav class="tender-crumbs" aria-label="${lang==='he'?'פירורי לחם':'Breadcrumb'}"><a href="/${lang}/">${w.home}</a> › <a href="/${lang}/tenders-deadlines/">${w.cal}</a> › <span aria-current="page">${esc(t.issuer[lang])} <bdi>${esc(num)}</bdi></span></nav>
<section class="calendar-hero" aria-labelledby="tender-title"><span class="eyebrow">${w.caption}</span><h1 id="tender-title">${esc(title)}</h1>
<p class="tender-status"><span class="calendar-badge" data-deadline="${esc(dl)}" data-passed="${esc(w.passed)}">${w.open}</span> <span>${w.bidsDue} <time datetime="${esc(dl)}">${day(dl,lang)}</time>, <bdi dir="ltr">${clock(dl)}</bdi> (${w.israel})</span></p>
<dl class="tender-ids"><div><dt>${w.issuer}</dt><dd>${esc(t.issuer[lang])}</dd></div><div><dt>${w.ref}</dt><dd><bdi>${esc(num)}</bdi></dd></div></dl>
<p class="tender-actions"><a class="tender-primary" href="${esc(t.officialListing)}" rel="noopener">${w.official}</a> <a href="${esc(t.documents)}" rel="noopener">${w.docs}</a> <a href="/${lang}/article-${t.article}/">${esc(t.articleLink[lang])}</a></p>
<p class="calendar-disclaimer">${w.warn}</p></section>
<section class="calendar-section" aria-labelledby="dates"><div class="calendar-section-head"><h2 id="dates">${w.dates}</h2><span class="minor">${w.israel}</span></div><ol class="calendar-events">${ms}</ol></section>
<section class="calendar-section" aria-labelledby="bought"><div class="calendar-section-head"><h2 id="bought">${w.bought}</h2></div><dl class="tender-facts">${scope}</dl></section>
<section class="calendar-section" aria-labelledby="changes"><div class="calendar-section-head"><h2 id="changes">${w.changes}</h2></div>${changes}</section>
<section class="calendar-section" aria-labelledby="award"><div class="calendar-section-head"><h2 id="award">${w.award}</h2></div><p>${esc(t.award[lang])}</p></section>
<section class="calendar-section" aria-labelledby="sources"><div class="calendar-section-head"><h2 id="sources">${w.sources}</h2></div><p>${w.method}</p>${sources}<p><a href="/${lang}/tenders-deadlines/">${w.calendar}</a></p></section>
</main><footer class="wrap"><div class="footer-row"><a class="brand" href="/${lang}/">SPFI</a><p>${w.footer}<br><a href="/${lang}/about/">${w.about}</a> · <a href="/${lang}/methods/">${w.methods}</a></p></div></footer>
<script>(function(){var b=document.querySelector('[data-deadline]');if(b&&Date.now()>Date.parse(b.dataset.deadline)){b.textContent=b.dataset.passed;b.classList.add('calendar-badge-attention');}})();</script>
</body></html>
`;}
for(const t of data.tenders)for(const lang of ['en','he']){
 const dir=join(root,lang,'tenders',t.slug);mkdirSync(dir,{recursive:true});writeFileSync(join(dir,'index.html'),page(t,lang));}
console.log(data.tenders.length*2,'tender pages written');
