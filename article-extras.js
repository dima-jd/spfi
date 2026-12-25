import {newsletterHTML} from './reader-pages.js';
import {articleHref} from './editorial-pages.js';
import {storyArt} from './photo-renderer.js';
import {photos,assignments} from './photo-catalog.js';
import {matchesGroup} from './article-groups.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// The exact old ranking is calculated by the build from the source catalog.
// The reader needs only these three IDs and compact card metadata.
export function relatedArticles(current,stories){
 const byId=new Map(stories.map(s=>[s.id,s]));
 return (current.relatedIds||[]).map(id=>byId.get(id)).filter(Boolean);
}

const fileName=src=>String(src||'').split('?')[0].split('/').pop();
const photoFile=id=>photos[assignments[id]]?fileName(photos[assignments[id]].src):null;

export function articleExtras(current,stories,metadata,lang='en'){
 const bi=(en,he)=>lang==='he'?he:en;
 const related=relatedArticles(current,stories,metadata);
 const urgent=stories.filter(s=>s.id!==current.id&&matchesGroup(metadata[s.id],'breaking'));
 const link=s=>`<a href="${articleHref(s,lang)}">${esc(s.title[lang]||s.title.en)}</a>`;
 // A photo already shown on this page (the story's own photo or one in its text) is not repeated in the related cards.
 const shown=new Set([photoFile(current.id),...(current.images||[]).map(i=>fileName(i.src))].filter(Boolean));
 return {
 related:related.length?`<section class="article-related" aria-labelledby="related-heading"><h2 id="related-heading">${bi('Related articles','כתבות קשורות')}</h2><div class="related-grid">${related.map(s=>{const file=photoFile(s.id);const art=file&&!shown.has(file)?storyArt(s.id,lang,'section',null,s.cardPhoto):'';if(file)shown.add(file);return `<article>${art}<h3>${link(s)}</h3></article>`;}).join('')}</div></section>`:'',
 sidebar:`<aside class="article-sidebar" aria-label="${bi('More from SPFI','עוד מ־SPFI')}"><section class="article-urgent"><span class="sidebar-kicker">SPFI / ${bi('EDITOR’S DESK','שולחן המערכת')}</span><h2>${bi('Urgent posts','כתבות בעדיפות')}</h2><p class="minor">${bi('Editorial priorities · Background guides, not breaking-news alerts.','בעדיפות מערכתית · מדריכי רקע, לא התרעות על חדשות מתפרצות.')}</p><ol>${urgent.map(s=>`<li>${link(s)}</li>`).join('')}</ol></section><section class="article-newsletter" aria-labelledby="newsletter-heading"><span class="sidebar-kicker">${bi('THE SPFI NEWSLETTER','הניוזלטר של SPFI')}</span><h2 id="newsletter-heading">${bi('A considered update on solar','עדכון שקול על אנרגיה סולארית')}</h2><p>${bi('Selected stories, project updates, and questions worth following.','כתבות נבחרות, עדכוני פרויקטים ושאלות שכדאי לעקוב אחריהן.')}</p>${newsletterHTML(lang)}</section></aside>`
 };
}
