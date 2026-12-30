#!/usr/bin/env node
// Writes the 2027 events calendar into the static EN/HE pages, so it can be read without JavaScript
// and by search engines. The browser re-renders it on load against today's date and the reader's filters.
// Run after editing data/events-2027.json.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {renderEvents,eventsJsonLd} from '../events-calendar.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const data=JSON.parse(readFileSync(join(root,'data/events-2027.json'),'utf8'));
const NAME={en:'Solar, storage and AgriPV events in 2027',he:'אירועי סולארי, אגירה ואגרו־וולטאי ב־2027'};
for(const lang of ['en','he']){
 const f=join(root,lang,'solar-events','index.html');let s=readFileSync(f,'utf8');
 const body=renderEvents(data,lang,new Date(),{region:'all',topic:'all'},{staticBuild:true});
 s=s.replace(/<div id="events-calendar"[^>]*>[\s\S]*?<\/div>\s*(?=<noscript>)/,`<div id="events-calendar" aria-busy="false">${body}</div>\n`);
 const url=`https://spfi.co.il/${lang}/solar-events/`;
 const ld={'@context':'https://schema.org','@type':'CollectionPage',name:NAME[lang],url,inLanguage:lang,dateModified:data.snapshotDate,
  isPartOf:{'@type':'WebSite',name:'SPFI',url:'https://spfi.co.il/'},
  mainEntity:{'@type':'ItemList',numberOfItems:eventsJsonLd(data,lang).length,itemListElement:eventsJsonLd(data,lang).map((e,i)=>({'@type':'ListItem',position:i+1,item:e}))}};
 const tag='<script type="application/ld+json" id="events-ld">'+JSON.stringify(ld).replace(/</g,'\\u003c')+'</script>';
 s=s.includes('id="events-ld"')?s.replace(/<script type="application\/ld\+json" id="events-ld">[\s\S]*?<\/script>/,tag):s.replace('</head>',tag+'</head>');
 writeFileSync(f,s);console.log(lang,(s.match(/class="ev-card"/g)||[]).length,'events in static page');
}
