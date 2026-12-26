import {articleHref,editorialHref} from './editorial-pages.js';
import {storyArt} from './photo-renderer.js';
import {sections,deskHref} from './israel-sections.js';
import {sectionPages} from './section-pages.js';
import {groupsFor,groupDescriptions} from './article-groups.js';
const readableDate=(v,lang)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v??'').slice(0,10));if(!m)return String(v??'');const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12));return d.toLocaleDateString(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// state: 'loading' until article-index.json has arrived, then 'ready'. While loading, sections show a placeholder,
// never an empty or failure message; a real load failure is reported by app.js in place of the page.
export function comparisonLayout(stories,metadata,lang,state=stories.length?'ready':'loading'){const loading=state!=='ready';
 const t=x=>x?.[lang]||x?.en||'';
 const bi=(en,he)=>lang==='he'?he:en;
 const card=(s,mode='card')=>`<article class="mag-card ${mode}">${mode==='brief'?'':mode==='lead'?storyArt(s.id,lang,'lead',s.topic,s.cardPhoto):storyArt(s.id,lang,'section',null,s.cardPhoto)}<div class="mag-card-copy"><span class="tag">${esc(t(sectionPages[s.topic]))}</span><h3><a href="${articleHref(s,lang)}">${esc(t(s.title))}</a></h3>${mode==='brief'?'':`<p>${esc(t(s.excerpt))}</p>`}<div class="story-meta">${esc(t(s.type))}${s.date?` · ${bi('Source dated','תאריך המקור')} ${esc(readableDate(s.date,lang))}`:''}</div></div></article>`;
 // Articles about Israel come first on the home page, newest first; world stories follow, newest first.
 const israelFirst=items=>[...items].sort((a,b)=>(metadata[a.id]?.scope==='israel'?0:1)-(metadata[b.id]?.scope==='israel'?0:1)||(b.date||'').localeCompare(a.date||''));
 const group=id=>israelFirst(stories.filter(s=>groupsFor(metadata[s.id]).includes(id)));
 const latest=israelFirst(stories);
 const head=(id,en,he,note='',link=['latest','opinion','sponsored','press','popular'].includes(id)?editorialHref(id,lang):'')=>`<div class="mag-section-head"><h2 id="${id}-title">${bi(en,he)}</h2>${link?`<a href="${link}">${bi('View all','לכל הכתבות')} ↗</a>`:''}</div>${note?`<p class="mag-note">${note}</p>`:''}`;
 const cards=items=>`<div class="mag-grid">${items.map(s=>card(s)).join('')}</div>`;
 // The home page shows each story once: a section skips stories already shown in a section above it.
 const seen=new Set();
 const fresh=(items,n=Infinity)=>{const out=items.filter(s=>!seen.has(s.id)).slice(0,n);out.forEach(s=>seen.add(s.id));return out;};
 const placeholder=`<div class="mag-placeholder" aria-hidden="true"><i></i><i></i><i></i></div>`;
const shown=items=>loading?placeholder:items.length?cards(items):`<p class="mag-note">${bi('The stories in this section appear above.','הכתבות במדור הזה מופיעות למעלה.')}</p>`;
 const intro=`<section class="home-intro" aria-labelledby="home-title"><h1 id="home-title">${bi('SPFI — Solar Platform for Israel','SPFI — הפלטפורמה הסולארית של ישראל')}</h1><p>${bi('Independent, source-based reporting on solar energy in Israel: projects, planning, research, agrivoltaics and the grid, in English and Hebrew. Every story names its sources.','דיווח עצמאי ומבוסס מקורות על אנרגיה סולארית בישראל: פרויקטים, תכנון, מחקר, אגרו-וולטאיקה ורשת החשמל, בעברית ובאנגלית. בכל כתבה מצוינים המקורות.')}</p><p class="home-links"><a href="https://agripv.spfi.co.il/?lang=${lang}">${bi('Explore the AgriPV map','למפת AgriPV')} ↗</a><a href="./israel-solar-in-numbers.html?lang=${lang}">${bi('Solar in numbers','סולארי במספרים')}</a><a href="${editorialHref('methods',lang)}">${bi('How we work','איך אנחנו עובדים')}</a><a href="/${lang}/tenders-deadlines/">${bi('Tenders & deadlines','מכרזים ומועדים')}</a><a href="/${lang}/solar-tracker/">${bi('Israel solar tracker','מעקב הסולארי של ישראל')}</a></p></section>`;
 return `${intro}<section class="mag-section" id="latest" aria-labelledby="latest-title">${head('latest','Latest updates','עדכונים אחרונים',bi('Israel first, then the world; newest first by the date of the original source.','קודם ישראל, אחר כך העולם; החדשות ביותר תחילה, לפי תאריך המקור.'))}${latest.length?`<div class="mag-latest">${fresh(latest,5).map((s,i)=>i===0?`<div>${card(s,'lead')}</div><div class="mag-news-list">`:card(s,'brief')).join('')}</div></div><details class="mag-more"><summary>${bi('All stories','כל הכתבות')} (${stories.length})</summary>${cards(latest.slice(5))}</details>`:`<p role="status" aria-busy="true">${bi('Loading stories…','טוען כתבות…')}</p>${placeholder}`}</section>
 <section class="mag-section" id="opinion" aria-labelledby="opinion-title">${head('opinion','Opinion and Analysis','דעה וניתוח',bi('Source-based reporting with editorial interpretation.','דיווח מבוסס מקורות עם פרשנות מערכתית.'))}${shown(fresh(group('opinion')))}</section>
 
 <section class="mag-section" id="press" aria-labelledby="press-title">${head('press','Announcements','הודעות רשמיות',esc(t(groupDescriptions.press)))}${loading||group('press').length?shown(fresh(group('press'))):`<div class="mag-empty">${bi('No announcements in this section yet.','אין עדיין הודעות במדור זה.')}</div>`}</section>
 <section class="mag-section" id="popular" aria-labelledby="popular-title">${head('popular','Editor’s picks','בחירת העורך',bi('Editor-selected stories to explore. This is not a readership ranking.','כתבות שנבחרו על ידי המערכת. זה אינו דירוג לפי נתוני קריאה.'))}<div class="mag-popular">${fresh(group('trending')).map(s=>card(s,'brief')).join('')}</div></section>
 ${Object.entries(sections).map(([id,name])=>`<section class="mag-section" id="${id}" aria-labelledby="${id}-title">${head(id,name.en,name.he,'',deskHref(id,lang))}${shown(fresh(stories.filter(s=>metadata[s.id]?.section===id)))}</section>`).join('')}
 <section class="mag-section" id="world" aria-labelledby="world-title">${head('world','World','מהעולם',bi('Solar stories from outside Israel, newest first.','כתבות סולאריות מחוץ לישראל, החדשות ביותר תחילה.'),editorialHref('world',lang))}${shown(fresh(latest.filter(s=>metadata[s.id]?.scope==='international'),6))}</section>`;
}
