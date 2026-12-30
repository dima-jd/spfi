import {trackArticle} from './analytics.js';
import {articleChart,bindArticleCharts} from './article-charts.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=(value,lang)=>value?.[lang]??'';
const safeURL=value=>{
 if(typeof value!=='string'||!value.trim())return '';
 try{const url=new URL(value,'https://spfi.co.il/');return url.protocol==='https:'?url.href:'';}catch{return '';}
};
// Optional data table for a chart: an accessible text equivalent of the plotted values.
export function chartTable(table,lang='en'){
 if(!table||!Array.isArray(table.rows)||!table.rows.length)return '';
 const headers=table.headers?.[lang]||[];const caption=local(table.caption,lang);const note=local(table.note,lang);const csv=safeURL(table.csv);
 const cell=v=>v===null||v===undefined||v===''?'—':typeof v==='number'?escape(v.toLocaleString(lang==='he'?'he-IL':'en-US')):escape(v);
 return `<details class="chart-data"><summary>${lang==='he'?'הצגת הנתונים כטבלה':'Show the data as a table'}</summary><div class="chart-data-scroll" role="region" tabindex="0" aria-label="${escape(caption)}"><table><caption>${escape(caption)}</caption><thead><tr>${headers.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(r=>`<tr>${r.map((v,i)=>i===0?`<th scope="row">${cell(v)}</th>`:`<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${note||csv?`<p class="minor">${escape(note)}${csv?` <a href="${escape(table.csv)}" download>${lang==='he'?'הורדת הנתונים (CSV)':'Download the data (CSV)'}</a>`:''}</p>`:''}</details>`;
}
// Optional open data table inside a story: rows per language, first cell is the row header.
export function articleTable(table,lang='en'){
 const rows=table?.rows?.[lang];
 if(!Array.isArray(rows)||!rows.length)return '';
 const headers=table.headers?.[lang]||[];const caption=local(table.caption,lang);const note=local(table.note,lang);
 const cell=v=>v===null||v===undefined||v===''?'—':escape(v);
 return `<figure class="article-table"><div class="article-table-scroll" role="region" tabindex="0" aria-label="${escape(caption)}"><table><caption>${escape(caption)}</caption>${headers.length?`<thead><tr>${headers.map(h=>`<th scope="col">${escape(h)}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr>${r.map((v,i)=>i===0?`<th scope="row">${cell(v)}</th>`:`<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${note?`<figcaption class="minor">${escape(note)}</figcaption>`:''}</figure>`;
}
// Optional links from a story to an exact record on the AgriPV map.
export function mapLinks(article,lang='en'){
 const links=(article.mapLinks||[]).filter(x=>safeURL(local(x.url,lang))&&local(x.label,lang));
 if(!links.length)return '';
 return `<div class="article-map-links"><strong>${lang==='he'?'במפת AgriPV':'On the AgriPV map'}</strong>${links.map(x=>`<p><a href="${escape(safeURL(local(x.url,lang)))}">${escape(local(x.label,lang))} ${lang==='he'?'↖':'↗'}</a>${local(x.note,lang)?` <span class="minor">${escape(local(x.note,lang))}</span>`:''}</p>`).join('')}</div>`;
}
export function renderArticleBody(article,lang='en'){
 lang=lang==='he'?'he':'en';
 const terms=new Map((article.glossary||[]).filter(x=>/^[a-z0-9-]+$/.test(x.id)&&local(x.term,lang)&&local(x.definition,lang)).map(x=>[x.id,x]));
 let occurrence=0;
 const paragraph=value=>{
  let out='',offset=0;
  for(const match of String(value).matchAll(/\[\[([a-z0-9-]+)\|([^\]\n]+)\]\]/gi)){
   out+=escape(value.slice(offset,match.index));const term=terms.get(match[1].toLowerCase());
   if(!term)out+=escape(match[2]);
   else{const id=`definition-${escape(article.id)}-${++occurrence}`;
    out+=`<span class="glossary-entry"><button type="button" class="glossary-term" aria-expanded="false" aria-controls="${id}" aria-label="${escape((lang==='he'?'הסבר: ':'Explain: ')+match[2])}">${escape(match[2])}</button><span class="glossary-definition" id="${id}" role="note" hidden><strong>${escape(local(term.term,lang))}</strong><span>${escape(local(term.definition,lang))}</span><button type="button" class="glossary-close" aria-label="${lang==='he'?'סגירת ההסבר':'Close explanation'}">×</button></span></span>`;
   }
   offset=match.index+match[0].length;
  }
  return out+escape(value.slice(offset));
 };
 const paragraphs=article.body?.[lang]||[];
 // Optional sentence after a paragraph that links to one of SPFI's own data pages, such as the solar tracker.
 const toolLinks=after=>(article.toolLinks||[]).filter(x=>x.afterParagraph===after&&local(x.label,lang)&&safeURL(local(x.url,lang))).map(x=>`<p class="article-tool-link">${escape(local(x.before,lang))}<a href="${escape(safeURL(local(x.url,lang)))}">${escape(local(x.label,lang))}</a>${escape(local(x.after,lang))}</p>`).join('');
 const figures=after=>(article.images||[]).filter(x=>x.afterParagraph===after&&x.rights?.status==='cleared'&&(x.chartImage||(local(x.alt,lang)&&safeURL(x.src)))).map(x=>{
  if(x.chartImage)return articleChart(x,lang);
  // Relative images remain relative to this site's origin, not the production domain.
  const src=/^(?:https:)?\/\//i.test(x.src)?safeURL(x.src):x.src;
  if(/^[a-z][a-z0-9+.-]*:/i.test(src)&&!src.startsWith('https:'))return '';
  const credit=escape(x.credit||'');const source=safeURL(x.sourceUrl);
  const small=x.w800===true&&/^\/assets\/photos\/[^/]+\.jpg$/.test(src)?src.replace('/assets/photos/','/assets/photos/w800/'):'';
  return `<figure class="article-figure"><img src="${escape(src)}"${small?` srcset="${escape(small)} 800w, ${escape(src)} ${x.width>800?Math.round(x.width):1600}w" sizes="(max-width: 900px) 100vw, 900px"`:''} alt="${escape(local(x.alt,lang))}"${x.width>0&&x.height>0?` width="${Math.round(x.width)}" height="${Math.round(x.height)}"`:''} loading="lazy" decoding="async"><figcaption>${escape(local(x.caption,lang))}${credit?` <span class="image-credit">${lang==='he'?'קרדיט:':'Credit:'} ${source?`<a href="${escape(source)}" target="_blank" rel="noopener noreferrer">${credit}</a>`:credit}</span>`:''}</figcaption></figure>`+chartTable(x.table,lang);
 }).join('');
 const glossary=terms.size?`<details class="article-glossary"><summary>${lang==='he'?'מונחים בכתבה':'Words in this story'} (${terms.size})</summary><dl>${[...terms.values()].map(x=>`<dt>${escape(local(x.term,lang))}</dt><dd>${escape(local(x.definition,lang))}</dd>`).join('')}</dl></details>`:'';
 const tables=after=>(article.charts||[]).filter(x=>x.afterParagraph===after).map(x=>articleChart(x,lang)).join('')+(article.tables||[]).filter(x=>x.afterParagraph===after).map(x=>articleTable(x,lang)).join('');
 return `${terms.size?`<p class="glossary-hint">${lang==='he'?'לחצו על מונח מסומן בקו להסבר קצר.':'Select an underlined term for a short explanation.'}</p>`:''}${figures(0)}${tables(0)}${paragraphs.map((p,i)=>`<p>${paragraph(p)}</p>${toolLinks(i+1)}${figures(i+1)}${tables(i+1)}`).join('')}${mapLinks(article,lang)}${(article.faq||[]).length?`<section class="article-faq" aria-labelledby="faq-${escape(article.id)}"><h2 id="faq-${escape(article.id)}">${lang==='he'?'שאלות נפוצות':'Frequently asked questions'}</h2>${article.faq.filter(x=>local(x.q,lang)&&local(x.a,lang)).map(x=>`<details><summary>${escape(local(x.q,lang))}</summary><p>${escape(local(x.a,lang))}</p></details>`).join('')}</section>`:''}${glossary}`;
}
export function bindArticleInteractions(root, article, language){
 bindArticleCharts(root,language);
 if(article)trackArticle(root, article, language);
 const close=button=>{button.setAttribute('aria-expanded','false');root.querySelector(`[id="${CSS.escape(button.getAttribute('aria-controls'))}"]`).hidden=true;};
 root.querySelectorAll('.glossary-term').forEach(button=>button.addEventListener('click',()=>{
  const open=button.getAttribute('aria-expanded')==='true';
  root.querySelectorAll('.glossary-term[aria-expanded="true"]').forEach(close);
  if(!open){button.setAttribute('aria-expanded','true');root.querySelector(`[id="${CSS.escape(button.getAttribute('aria-controls'))}"]`).hidden=false;}
 }));
 root.querySelectorAll('.glossary-close').forEach(button=>button.addEventListener('click',()=>{const trigger=button.closest('.glossary-entry').querySelector('.glossary-term');close(trigger);trigger.focus();}));
 root.onkeydown=event=>{if(event.key==='Escape'){const open=root.querySelector('.glossary-term[aria-expanded="true"]');if(open){event.preventDefault();event.stopPropagation();close(open);open.focus();}}};
}
