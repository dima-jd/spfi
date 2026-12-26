import {legacyVisual,chartTable,chartInteractions,resolveArticleCharts,chartCheckDate} from './article-chart-data.js';
export {resolveArticleCharts};
// SPFI charts drawn from data in the page's own type and colours (no picture files).
// Used by article-reader.js in the browser and by the site builder through Node, so both give the same HTML.
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=(value,lang)=>value&&typeof value==='object'?value[lang]??'':value??'';
const safeURL=value=>{
 if(typeof value!=='string'||!value.trim())return '';
 try{const url=new URL(value,'https://spfi.co.il/');return url.protocol==='https:'?url.href:'';}catch{return '';}
};
const TONES=['accent','second','warm','context','muted'];
const tone=v=>TONES.includes(v)?v:'context';
// Chart palette from MERIDIAN (round 117), checked on paper #F7F7EE: every data colour reaches 3:1.
const FILL={accent:'#075940',second:'#092B25',warm:'#7a6a00',context:'#849088',muted:'#e4e8e5'};
const pct=v=>Math.max(0,Math.min(100,Math.round(v*10)/10));
const unitsSVG=(n,f,tn)=>{const cols=20,rows=Math.ceil(n/cols);let r='';for(let i=0;i<n;i++)r+=`<rect x="${(i%cols)*10}" y="${Math.floor(i/cols)*10}" width="8.4" height="8.4" rx="1.2"${i<f?` class="on" fill="${FILL[tn]}"`:' fill="#e4e8e5"'}/>`;return `<svg class="units-grid" viewBox="0 0 ${cols*10-1.6} ${rows*10-1.6}" aria-hidden="true" focusable="false">${r}</svg>`;};
const KINDS={
 status(c,t){
  let last=null;
  return `<ol class="status-track">${(c.items||[]).map(it=>{
   const g=t(it.group);const head=g&&g!==last?`<li class="status-group">${g}</li>`:'';last=g||last;
   const cls=it.tone==='in-force'||it.tone==='accent'?' is-in-force':it.tone==='warm'?' is-warm':'';
   const meta=t(it.date)||t(it.status)?`<div class="status-meta">${t(it.date)?`<span>${t(it.date)}</span>`:''}${t(it.status)?`<span class="status-badge">${t(it.status)}</span>`:''}</div>`:'';
   return `${head}<li class="status-item${cls}">${meta}<div class="status-name">${t(it.name)}</div>${(it.facts||[]).length?`<dl>${it.facts.map(f=>`<div><dt>${t(f.label)}</dt><dd>${t(f.value)}</dd></div>`).join('')}</dl>`:''}${t(it.statusNote)?`<div class="status-note">${t(it.statusNote)}</div>`:''}</li>`;}).join('')}</ol>`;
 },
 units(c,t){
  return `<div class="units-groups">${(c.groups||[]).map(g=>{const n=Math.max(0,Math.min(400,g.size|0)),f=Math.max(0,Math.min(n,g.filled|0));return `<div class="units-group tone-${tone(g.tone)}"><div class="units-label"><strong>${t(g.label)}</strong> <span>${t(g.detail)}</span></div>${unitsSVG(n,f,tone(g.tone))}</div>`;}).join('')}</div>${t(c.key)?`<div class="units-key"><svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><rect width="10" height="10" rx="1.5" fill="#075940"/></svg>${t(c.key)}</div>`:''}`;
 },
 columns(c,t,lang){
  const pts=c.points||[];const max=c.max||Math.max(...pts.map(p=>+p.value||0),1);
  return `<div class="columns-plot" role="list">${pts.map(p=>`<div class="columns-col tone-${tone(p.tone)}${p.hollow?' is-hollow':''}" role="listitem"><span class="columns-value">${t(p.display)||escape(Number(p.value).toLocaleString(lang==='he'?'he-IL':'en-US'))}${t(c.unit)?` <small>${t(c.unit)}</small>`:''}</span><span class="columns-bar" style="height:${Math.round((+p.value||0)/max*150)}px"></span><span class="columns-label">${t(p.label)}</span></div>`).join('')}</div>`;
 },
 bars(c,t){
  const all=(c.groups||[]).flatMap(g=>g.bars||[]);const gmax=c.max||Math.max(...all.map(b=>+b.value||0),1);
  return `<div class="bars-plot">${(c.groups||[]).map(g=>{const max=g.max||gmax;return `${t(g.label)?`<div class="bars-group">${t(g.label)}</div>`:''}${(g.bars||[]).map(b=>`<div class="bar-row tone-${tone(b.tone)}${b.hollow?' is-hollow':''}"><div class="bar-label"><strong>${t(b.name)}</strong>${t(b.detail)?` <span>${t(b.detail)}</span>`:''}</div><div class="bar-line"><span class="bar" style="width:${pct((+b.value||0)/max*100)}%"></span><span class="bar-value">${t(b.display)}</span></div></div>`).join('')}`;}).join('')}</div>${(c.aside||[]).length?`<div class="bars-group">${t(c.asideLabel)}</div><ul class="bars-aside">${c.aside.map(a=>`<li><strong>${t(a.name)}</strong> ${t(a.detail)}</li>`).join('')}</ul>`:''}`;
 },
 dots(c,t){
  const xmin=c.xmin??0,xmax=c.xmax??1;const X=x=>pct(10+(x-xmin)/((xmax-xmin)||1)*80);
  return `<div class="dots-panels">${(c.panels||[]).map(p=>{
   const lo=p.min??0,hi=p.max??1;const Y=v=>pct((v-lo)/((hi-lo)||1)*100);
   let lines='',marks='';
   for(const s of p.series||[]){
    const tn=tone(s.tone);
    if(s.line){let seg=[];const flush=()=>{if(seg.length>1)lines+=`<polyline points="${seg.join(' ')}" stroke="${FILL[tn]}"/>`;seg=[];};for(const q of s.points||[]){if(q.v===null||q.v===undefined){flush();continue;}seg.push(`${X(q.x)},${100-Y(q.v)}`);}flush();}
    for(const q of s.points||[]){if(q.v===null||q.v===undefined){if(t(q.display))marks+=`<span class="dot-gap" style="left:${X(q.x)}%">${t(q.display)}</span>`;continue;}
     marks+=`<span class="dot tone-${tn}${s.hollow?' is-hollow':''}" style="left:${X(q.x)}%;bottom:${Y(q.v)}%"></span>${t(q.display)?`<span class="dot-value at-${['below','start','end'].includes(q.label)?q.label:'above'}${q.strong?' is-strong':''}" style="left:${X(q.x)}%;bottom:${Y(q.v)}%">${t(q.display)}</span>`:''}`;}
   }
   const refs=(p.refs||[]).map(r=>`<span class="dots-ref tone-${tone(r.tone)}" style="bottom:${Y(r.v)}%"><span>${t(r.label)}</span></span>`).join('');
   return `<div class="dots-panel">${t(p.label)?`<div class="dots-label">${t(p.label)}</div>`:''}<div class="dots-plot"${p.height?` style="height:${Math.max(100,Math.min(320,p.height|0))}px"`:''}>${refs}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${lines}</svg>${marks}</div><div class="dots-axis">${(c.ticks||[]).map(k=>`<span style="left:${X(k.x)}%">${t(k.label)}</span>`).join('')}</div></div>`;}).join('')}</div>${(c.legend||[]).length?`<div class="chart-legend">${c.legend.map(l=>`<span class="tone-${tone(l.tone)}${l.hollow?' is-hollow':''}"><i></i><span>${t(l.label)}</span></span>`).join('')}</div>`:''}`;
 },
 monthly(c,t){
  const rows=c.rows||[];const max=c.max||Math.max(...rows.flatMap(r=>r.values||[]).filter(v=>typeof v==='number'),1);
  return `<div class="monthly-plot"><div class="monthly-row monthly-head"><span></span><div class="m-bars">${(c.months?.[0]?c.months:[]).map((m,i)=>`<i>${escape(t(m))}</i>`).join('')}</div><span>${t(c.totalLabel)}</span></div>${rows.map(r=>`<div class="monthly-row tone-${tone(r.tone)}"><span class="m-year">${t(r.label)}</span><div class="m-bars" aria-hidden="true">${(r.values||[]).map(v=>typeof v==='number'?`<i style="height:${pct(v/max*100)}%"${v>=c.highlightFrom?' class="is-high"':''}></i>`:'<i class="is-none"></i>').join('')}</div><span class="m-total">${t(r.total)}</span></div>`).join('')}</div>`;
 },
 figures(c,t){
  return `<div class="figures-groups">${(c.groups||[]).map(g=>`${t(g.label)?`<div class="figures-group">${t(g.label)}</div>`:''}<div class="figures-grid">${(g.items||[]).map(f=>`<div class="figure-item tone-${tone(f.tone)}"><div class="figure-value">${t(f.value)}${t(f.unit)?` <small>${t(f.unit)}</small>`:''}</div><div class="figure-name">${t(f.label)}</div>${t(f.note)?`<div class="figure-note">${t(f.note)}</div>`:''}</div>`).join('')}</div>`).join('')}</div>`;
 },
 stack(c,t){
  const max=c.max||Math.max(...(c.rows||[]).map(r=>(r.segments||[]).reduce((s,x)=>s+(+x.v||0),0)),1);
  return `<div class="stack-plot">${(c.rows||[]).map(r=>`<div class="stack-row"><div class="stack-label"><strong>${t(r.label)}</strong>${t(r.total)?` <span>${t(r.total)}</span>`:''}</div><div class="stack-bar" aria-hidden="true">${(r.segments||[]).map(s=>`<span class="tone-${tone(s.tone)}${s.hollow?' is-hollow':''}" style="width:${pct((+s.v||0)/max*100)}%"></span>`).join('')}</div><ul class="stack-key">${(r.segments||[]).map(s=>`<li class="tone-${tone(s.tone)}${s.hollow?' is-hollow':''}"><i></i><span><strong>${t(s.display)}</strong> ${t(s.label)}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
 },
 matrix(c,t){
  return (c.sections||[]).map(s=>{const cols=s.columns||[];return `${t(s.label)?`<div class="matrix-section">${t(s.label)}</div>`:''}<div class="matrix" style="--cols:${cols.length};--colw:${cols.length>5?30:46}px" role="table"><div class="matrix-row matrix-head" role="row"><span role="columnheader"></span>${cols.map(k=>`<span role="columnheader">${t(k.label)}</span>`).join('')}</div>${(s.rows||[]).map(r=>`<div class="matrix-row" role="row"><span class="matrix-name" role="rowheader">${t(r.name)}</span>${cols.map(k=>`<span role="cell" class="${(r.marks||[]).includes(k.key)?'is-on':''}" aria-label="${(r.marks||[]).includes(k.key)?escape(t(k.label)):''}"></span>`).join('')}</div>`).join('')}</div>`;}).join('')+(t(c.key)?`<div class="matrix-key">${t(c.key)}</div>`:'');
 },
 groups(c,t){
  return `<div class="list-groups">${(c.groups||[]).map(g=>`<div class="list-group tone-${tone(g.tone)}"><div class="list-group-label"><i></i>${t(g.label)}</div><ul>${(g.items||[]).map(it=>`<li><span class="list-text"><strong>${t(it.name)}</strong>${t(it.detail)?`<span>${t(it.detail)}</span>`:''}</span>${t(it.value)?`<span class="list-value">${t(it.value)}</span>`:''}</li>`).join('')}</ul></div>`).join('')}</div>`;
 }
};
export function articleChart(chart,lang='en'){
 lang=lang==='he'?'he':'en';
 if(chart?.unavailable){const ti=local(chart.title,lang);return ti?`<figure class="spfi-chart chart-unavailable" data-chart-src="${escape(chart.dataPath)}" data-chart-id="${escape(chart.id)}"><div class="spfi-chart-title">${escape(ti)}</div><p class="chart-date">${lang==='he'?'נתוני התרשים לא נטענו. נסו לרענן את העמוד.':'The chart data did not load. Try reloading the page.'}</p></figure>`:'';}
 const title=local(chart?.title,lang);const draw=chart?.kind==='legacy'?(c,t,l)=>legacyVisual(c,l):KINDS[chart?.kind];if(!title||!draw)return '';
 const t=v=>escape(local(v,lang));
 const src=(chart.sources||[]).filter(s=>local(s.label,lang)).map(s=>{const u=safeURL(s.url);return u?`<a href="${escape(u)}" target="_blank" rel="noopener noreferrer">${t(s.label)}</a>`:t(s.label);}).join('; ');
 const note=local(chart.note,lang);
 const date=chartCheckDate(chart,lang);
 const foot=src||note?`<figcaption class="spfi-chart-source">${escape(note)}${note&&src?' ':''}${src?`${lang==='he'?'מקור:':'Source:'} ${src}`:''}</figcaption>`:'';
 const sub=t(chart.subtitle)?`<div class="spfi-chart-sub">${t(chart.subtitle)}</div>`:'';
 const call=t(chart.annotation)?`<div class="spfi-chart-callout">${t(chart.annotation)}</div>`:'';
 return `<figure class="spfi-chart spfi-chart-${escape(chart.kind)}" ${chart.dataPath?`data-chart-src="${escape(chart.dataPath)}" `:''}${chart.id?`data-chart-id="${escape(chart.id)}"`:''}><div class="spfi-chart-title">${escape(title)}</div>${sub}${draw(chart,t,lang)}${call}${foot}${date?`<div class="chart-date">${escape(date)}</div>`:''}${chart.alt?`<span class="chart-visually-hidden">${t(chart.alt)}</span>`:''}${chart.kind==='legacy'&&chart.spec?.mode==='table'?'':`<details class="chart-data" open><summary>${lang==='he'?'טבלת נתונים':'Data table'}</summary>${chartTable(chart,lang)}</details>`}</figure>`;
}

export const bindArticleCharts=(root,lang)=>chartInteractions(root,lang,articleChart);
