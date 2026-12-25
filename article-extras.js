import {newsletterHTML} from './reader-pages.js';
import {articleHref} from './editorial-pages.js';
import {storyArt} from './photo-renderer.js';
import {photos,assignments} from './photo-catalog.js';
import {matchesGroup} from './article-groups.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Scores: a story that cites the other ("see “Title”") 4, same topic 2, same Israel desk 2, same scope (Israel / World) 1,
// plus 1 per shared glossary term (up to 3). Ties go to the newer source date, so the same few stories are not repeated everywhere.
export function relatedArticles(current,stories,metadata){
 const section=metadata[current.id]?.section,scope=metadata[current.id]?.scope;
 const terms=new Set((current.glossary||[]).map(x=>x.id));
 const body=s=>JSON.stringify(s.body?.en||[]);
 const own=body(current);
 return stories.filter(s=>s.id!==current.id).map(s=>{
  const cites=own.includes('“'+s.title?.en+'”')||body(s).includes('“'+current.title?.en+'”');
  const shared=(s.glossary||[]).filter(x=>terms.has(x.id)).length;
  return {story:s,score:(cites?4:0)+(s.topic===current.topic?2:0)+(section&&metadata[s.id]?.section===section?2:0)+(scope&&metadata[s.id]?.scope===scope?1:0)+Math.min(shared,3)};
 }).filter(s=>s.score>1).sort((a,b)=>b.score-a.score||(b.story.date||'').localeCompare(a.story.date||'')||a.story.id.localeCompare(b.story.id)).slice(0,3).map(s=>s.story);
}

const fileName=src=>String(src||'').split('?')[0].split('/').pop();
const photoFile=id=>photos[assignments[id]]?fileName(photos[assignments[id]].src):null;

export function articleExtras(current,stories,metadata,lang='en'){
 const bi=(en,he)=>lang==='he'?he:en;
 // The build works out related stories from the full archive; the browser only has the small index.
 const related=Array.isArray(current.related)?current.related.map(id=>stories.find(s=>s.id===id)).filter(Boolean):relatedArticles(current,stories,metadata);
 const urgent=stories.filter(s=>s.id!==current.id&&matchesGroup(metadata[s.id],'breaking'));
 const link=s=>`<a href="${articleHref(s.id,lang)}">${esc(s.title[lang]||s.title.en)}</a>`;
 // A photo already shown on this page (the story's own photo or one in its text) is not repeated in the related cards.
 const shown=new Set([photoFile(current.id),...(current.images||[]).map(i=>fileName(i.src))].filter(Boolean));
 return {
 related:related.length?`<section class="article-related" aria-labelledby="related-heading"><h2 id="related-heading">${bi('Related articles','כתבות קשורות')}</h2><div class="related-grid">${related.map(s=>{const file=photoFile(s.id);const art=file&&!shown.has(file)?storyArt(s.id,lang,'section'):'';if(file)shown.add(file);return `<article>${art}<h3>${link(s)}</h3></article>`;}).join('')}</div></section>`:'',
 sidebar:`<aside class="article-sidebar" aria-label="${bi('More from SPFI','עוד מ־SPFI')}"><section class="article-urgent"><span class="sidebar-kicker">SPFI / ${bi('EDITOR’S DESK','שולחן המערכת')}</span><h2>${bi('Urgent posts','כתבות בעדיפות')}</h2><p class="minor">${bi('Editorial priorities · Background guides, not breaking-news alerts.','בעדיפות מערכתית · מדריכי רקע, לא התרעות על חדשות מתפרצות.')}</p><ol>${urgent.map(s=>`<li>${link(s)}</li>`).join('')}</ol></section><section class="article-newsletter" aria-labelledby="newsletter-heading"><span class="sidebar-kicker">${bi('THE SPFI NEWSLETTER','הניוזלטר של SPFI')}</span><h2 id="newsletter-heading">${bi('A considered update on solar','עדכון שקול על אנרגיה סולארית')}</h2>${newsletterHTML(lang)}</section></aside>`
 };
}
