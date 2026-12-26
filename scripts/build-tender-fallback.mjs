#!/usr/bin/env node
// Writes the tender calendar into the static EN/HE pages so it can be read without JavaScript
// and by search engines. The browser re-renders it on load against the reader's current time.
// Run after editing data/tender-calendar.json.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {renderCalendar} from '../tender-calendar.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const data=JSON.parse(readFileSync(join(root,'data/tender-calendar.json'),'utf8'));
const NOSCRIPT={
 en:'<noscript><p>Without JavaScript, this list shows the calendar as it stood when the page was last built. Upcoming and past dates are not updated while you read. The same issuer records are in the calendar data file.</p></noscript>',
 he:'<noscript><p>ללא JavaScript, הרשימה מציגה את לוח המועדים כפי שהיה כשהעמוד נבנה לאחרונה. המועדים הקרובים ומועדים שחלפו אינם מתעדכנים בזמן הקריאה. אותן רשומות מקור זמינות בקובץ הנתונים.</p></noscript>'};
const OG={
 en:{title:'Tenders & deadlines — SPFI',locale:'en_US',alt:'he_IL'},
 he:{title:'מכרזים ומועדים — SPFI',locale:'he_IL',alt:'en_US'}};
for(const lang of ['en','he']){
 const f=join(root,lang,'tenders-deadlines','index.html');let s=readFileSync(f,'utf8');
 const body=renderCalendar(data,lang,new Date());
 s=s.replace(/<div id="tender-calendar"[^>]*>[\s\S]*?<\/div>\s*(?=<noscript>|<section class="calendar-guides">)/,`<div id="tender-calendar" aria-busy="false">${body}</div>\n`);
 s=s.replace(/<noscript>[\s\S]*?<\/noscript>/,NOSCRIPT[lang]);
 if(!s.includes('property="og:title"')){
  const desc=(s.match(/<meta name="description" content="([^"]*)"/)||[])[1]||'';
  const url=`https://spfi.co.il/${lang}/tenders-deadlines/`;const o=OG[lang];
  const tags=`<meta property="og:site_name" content="SPFI"><meta property="og:type" content="website"><meta property="og:title" content="${o.title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="https://spfi.co.il/assets/photos/pexels-kelly-11815854.jpg"><meta property="og:image:alt" content="${lang==='he'?'שורות מקבילות של פאנלים סולאריים במבט מלמעלה':'Parallel rows of solar panels viewed from above'}"><meta property="og:locale" content="${o.locale}"><meta property="og:locale:alternate" content="${o.alt}"><meta name="twitter:card" content="summary_large_image">`;
  s=s.replace(/(<link rel="canonical"[^>]*>)/,`$1\n${tags}`);
 }
 writeFileSync(f,s);console.log(lang,(s.match(/class="calendar-event"/g)||[]).length,'events in static page');
}
