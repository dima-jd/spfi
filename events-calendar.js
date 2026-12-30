// 2027 solar, storage and AgriPV events. Seed: SPFI Round 214 research file, checked 30 Dec 2026.
// Dates are calendar days at the event's own location; "today" is read in Israel time.
export const TIMEZONE='Asia/Jerusalem';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const REGIONS=['israel','europe','global'];
export const TOPICS=['agripv','pv','storage','grid','research'];
const W={
 en:{all:'All',region:'Region',topic:'Topic',regions:{israel:'Israel',europe:'Europe',global:'Rest of the world'},
  topics:{agripv:'AgriPV and farming',pv:'Solar PV',storage:'Storage and batteries',grid:'Grids, markets and policy',research:'Research'},
  status:{confirmed:'Dates confirmed',provisional:'Unconfirmed: check with the organiser',month:'Month only, days not announced',tba:'Dates not announced',next2028:'Next edition in 2028'},
  checked:'Last checked',snapshot:'Dates as checked against organisers’ pages on',organiser:'Organiser',page:'Organiser’s page',deadlines:'Deadlines',
  showing:(n,t)=>`Showing ${n} of ${t} dated events`,none:'No dated events match these filters.',reset:'Show all events',
  monthsTitle:'Events by month',monthsNote:'Each bar counts the dated events that start that month. Select a month to jump to it.',
  upcomingDeadlines:'Next deadlines',noDeadlines:'No upcoming deadlines in this snapshot.',
  undated:'Dates not announced yet',undatedNote:'These events ran recently or are expected, but the organiser has not published 2027 dates. We list where and when the last edition was held.',
  past:'Already held',pastNote:'Events that have ended, newest first.',online:'Online',filters:'Filter events',
  disclaimer:'Organisers move dates and venues. Check the organiser’s page before you book travel, pay or send an abstract. SPFI has no tie to any event listed here.',
  monthWord:'events',inMonth:(m,c)=>`${m}: ${c.join(', ')}`},
 he:{all:'הכול',region:'אזור',topic:'נושא',regions:{israel:'ישראל',europe:'אירופה',global:'שאר העולם'},
  topics:{agripv:'אגרו־וולטאי וחקלאות',pv:'פוטו־וולטאי',storage:'אגירה וסוללות',grid:'רשת, שוק ומדיניות',research:'מחקר'},
  status:{confirmed:'מועד מאושר',provisional:'לא סופי: כדאי לאמת מול המארגן',month:'חודש בלבד, הימים טרם פורסמו',tba:'המועד טרם פורסם',next2028:'המהדורה הבאה ב־2028'},
  checked:'נבדק לאחרונה',snapshot:'המועדים נבדקו מול עמודי המארגנים ב־',organiser:'מארגן',page:'עמוד המארגן',deadlines:'מועדים אחרונים',
  showing:(n,t)=>`מוצגים ${n} מתוך ${t} אירועים עם מועד`,none:'אין אירועים עם מועד שמתאימים לסינון הזה.',reset:'הצגת כל האירועים',
  monthsTitle:'אירועים לפי חודש',monthsNote:'כל עמודה סופרת את האירועים עם מועד שמתחילים באותו חודש. בחירה בחודש מובילה אליו.',
  upcomingDeadlines:'המועדים האחרונים הקרובים',noDeadlines:'אין מועדים אחרונים קרובים בגרסה זו.',
  undated:'המועד טרם פורסם',undatedNote:'האירועים האלה נערכו לאחרונה או צפויים להתקיים, אבל המארגן עוד לא פרסם מועדים ל־2027. ציינו מתי והיכן נערכה המהדורה האחרונה.',
  past:'אירועים שכבר התקיימו',pastNote:'אירועים שהסתיימו, מהחדש לישן.',online:'מקוון',filters:'סינון אירועים',
  disclaimer:'מארגנים משנים מועדים ומקומות. כדאי לבדוק בעמוד המארגן לפני שמזמינים נסיעה, משלמים או שולחים תקציר. ל־SPFI אין קשר לאף אחד מהאירועים ברשימה.',
  monthWord:'אירועים',inMonth:(m,c)=>`${m}: ${c.join(', ')}`}
};
export function israelToday(now=new Date(),tz=TIMEZONE){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
const loc=lang=>lang==='he'?'he-IL':'en-GB';
const utc=d=>new Date(d+'T12:00:00Z');
const fmtDay=(d,lang)=>new Intl.DateTimeFormat(loc(lang),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(utc(d));
const fmtShort=(d,lang)=>new Intl.DateTimeFormat(loc(lang),{day:'numeric',month:'short',timeZone:'UTC'}).format(utc(d));
const monthName=(m,lang,style='long')=>new Intl.DateTimeFormat(loc(lang),{month:style,timeZone:'UTC'}).format(utc('2027-'+m+'-15'));
export function dateRange(e,lang){
 if(!e.start){
  if(e.month)return monthName(e.month.slice(5,7),lang)+' '+e.month.slice(0,4);
  return W[lang].status[e.status];
 }
 const f=new Intl.DateTimeFormat(loc(lang),{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 return e.end&&e.end!==e.start&&f.formatRange?f.formatRange(utc(e.start),utc(e.end)):f.format(utc(e.start));
}
export function parseFilters(search=''){
 const q=new URLSearchParams(search);const r=q.get('region'),t=q.get('topic');
 return {region:REGIONS.includes(r)?r:'all',topic:TOPICS.includes(t)?t:'all'};
}
export function partitionEvents(events,now=new Date(),filters={region:'all',topic:'all'}){
 const today=israelToday(now);
 const match=e=>(filters.region==='all'||e.region===filters.region)&&(filters.topic==='all'||e.topics.includes(filters.topic));
 const dated=events.filter(e=>e.start).sort((a,b)=>a.start.localeCompare(b.start)||(a.end||a.start).localeCompare(b.end||b.start)||a.id.localeCompare(b.id));
 const undated=events.filter(e=>!e.start).sort((a,b)=>(a.month?0:1)-(b.month?0:1)||(a.status==='next2028')-(b.status==='next2028')||REGIONS.indexOf(a.region)-REGIONS.indexOf(b.region)||a.id.localeCompare(b.id));
 const isPast=e=>(e.end||e.start)<today;
 const shown=dated.filter(match);
 return {today,totalDated:dated.length,upcoming:shown.filter(e=>!isPast(e)),past:shown.filter(isPast).reverse(),undated:undated.filter(match),
  deadlines:events.filter(match).flatMap(e=>(e.deadlines||[]).map(d=>({...d,event:e}))).filter(d=>d.date>=today).sort((a,b)=>a.date.localeCompare(b.date)||a.event.id.localeCompare(b.event.id))};
}
const isHttp=v=>{try{return new URL(v).protocol==='https:';}catch{return false;}};
const tagList=(e,lang)=>'<ul class="ev-tags" aria-label="'+W[lang].topic+'"><li class="ev-tag ev-tag-'+esc(e.region)+'">'+esc(W[lang].regions[e.region])+'</li>'+e.topics.map(t=>'<li class="ev-tag">'+esc(W[lang].topics[t])+'</li>').join('')+'</ul>';
function card(e,lang){
 const w=W[lang],t=v=>esc(v?.[lang]??v?.en??'');
 const when=e.start?'<time datetime="'+esc(e.start)+'">'+esc(dateRange(e,lang))+'</time>':'<span>'+esc(dateRange(e,lang))+'</span>';
 const badge=e.status==='confirmed'?'':'<span class="ev-badge">'+esc(w.status[e.status])+'</span>';
 const place='<p class="ev-place">'+t(e.city)+(e.venue?' · <bdi>'+t(e.venue)+'</bdi>':'')+'</p>';
 const name=e.name[lang]&&e.name[lang]!==e.name.en?'<h3>'+t(e.name)+'</h3><p class="ev-alt" lang="en" dir="ltr">'+esc(e.name.en)+'</p>':'<h3><bdi>'+t(e.name)+'</bdi></h3>';
 const dl=(e.deadlines||[]).length?'<div class="ev-deadlines"><h4>'+w.deadlines+'</h4><ul>'+e.deadlines.map(d=>'<li><time datetime="'+esc(d.date)+'">'+esc(fmtDay(d.date,lang))+'</time>: '+t(d.note)+'</li>').join('')+'</ul></div>':'';
 const link=isHttp(e.url)?'<a class="ev-link" href="'+esc(e.url)+'" rel="noopener">'+w.page+'</a>':'';
 return '<li class="ev-card" id="'+esc(e.id)+'" data-region="'+esc(e.region)+'" data-topics="'+esc(e.topics.join(' '))+'"><div class="ev-when">'+when+badge+'</div><div class="ev-body">'+name+place+'<p class="ev-org">'+w.organiser+': <bdi>'+t(e.organiser)+'</bdi></p><p class="ev-summary">'+t(e.summary)+'</p>'+dl+'<div class="ev-foot">'+tagList(e,lang)+link+'</div></div></li>';
}
function monthChart(list,lang){
 const w=W[lang];const counts=Array.from({length:12},()=>({israel:0,europe:0,global:0}));
 for(const e of list){const m=+e.start.slice(5,7)-1;if(e.start.startsWith('2027'))counts[m][e.region]++;}
 const max=Math.max(1,...counts.map(c=>c.israel+c.europe+c.global));
 const bars=counts.map((c,i)=>{const total=c.israel+c.europe+c.global;const mm=String(i+1).padStart(2,'0');
  const parts=REGIONS.filter(r=>c[r]).map(r=>c[r]+' '+w.regions[r]);
  const label=w.inMonth(monthName(mm,lang),parts.length?parts:['0']);
  const seg=REGIONS.map(r=>c[r]?'<span class="ev-seg ev-seg-'+r+'" style="flex-grow:'+c[r]+'"></span>':'').join('');
  const inner='<span class="ev-plot" aria-hidden="true"><span class="ev-bar-total">'+total+'</span><span class="ev-bar" style="height:'+Math.round(total/max*88)+'%">'+seg+'</span></span><span class="ev-bar-month" aria-hidden="true">'+esc(monthName(mm,lang,'short'))+'</span>';
  return total?'<a class="ev-col" href="#m-'+mm+'" aria-label="'+esc(label)+'">'+inner+'</a>':'<span class="ev-col ev-col-empty" aria-label="'+esc(label)+'">'+inner+'</span>';}).join('');
 const legend='<ul class="ev-legend">'+REGIONS.map(r=>'<li><span class="ev-key ev-seg-'+r+'" aria-hidden="true"></span>'+esc(w.regions[r])+'</li>').join('')+'</ul>';
 return '<section class="ev-chart" aria-labelledby="ev-chart-title"><h2 id="ev-chart-title">'+w.monthsTitle+'</h2><p class="ev-note">'+w.monthsNote+'</p>'+legend+'<div class="ev-cols">'+bars+'</div></section>';
}
function filterBar(filters,lang,hidden){
 const w=W[lang];
 const group=(key,label,values,names)=>'<div class="ev-filter" role="group" aria-label="'+label+'"><span class="ev-filter-label">'+label+'</span>'+['all',...values].map(v=>'<button type="button" data-filter="'+key+'" data-value="'+v+'" aria-pressed="'+(filters[key]===v)+'">'+esc(v==='all'?w.all:names[v])+'</button>').join('')+'</div>';
 return '<div class="ev-filters" aria-label="'+w.filters+'"'+(hidden?' hidden':'')+'>'+group('region',w.region,REGIONS,w.regions)+group('topic',w.topic,TOPICS,w.topics)+'</div>';
}
export function renderEvents(data,lang='en',now=new Date(),filters={region:'all',topic:'all'},{staticBuild=false}={}){
 lang=lang==='he'?'he':'en';const w=W[lang];
 const p=partitionEvents(data.events,now,filters);
 const byMonth={};for(const e of p.upcoming)(byMonth[e.start.slice(0,7)]??=[]).push(e);
 const months=Object.keys(byMonth).sort().map(k=>'<section class="ev-month" aria-labelledby="m-'+k.slice(5)+'"><h2 id="m-'+k.slice(5)+'">'+esc(monthName(k.slice(5),lang))+' '+k.slice(0,4)+' <span class="minor">'+byMonth[k].length+' '+w.monthWord+'</span></h2><ol class="ev-list">'+byMonth[k].map(e=>card(e,lang)).join('')+'</ol></section>').join('');
 const shownCount=p.upcoming.length+p.past.length;
 const deadlines=p.deadlines.slice(0,6);
 const dlBox='<section class="ev-next" aria-labelledby="ev-next-title"><h2 id="ev-next-title">'+w.upcomingDeadlines+'</h2>'+(deadlines.length?'<ol>'+deadlines.map(d=>'<li><time datetime="'+esc(d.date)+'">'+esc(fmtShort(d.date,lang))+'</time> <a href="#'+esc(d.event.id)+'"><bdi>'+esc(d.event.name[lang])+'</bdi></a>: '+esc(d.note[lang])+'</li>').join('')+'</ol>':'<p>'+w.noDeadlines+'</p>')+'</section>';
 const intro='<p class="calendar-snapshot">'+w.snapshot+' <time datetime="'+esc(data.snapshotDate)+'">'+esc(fmtDay(data.snapshotDate,lang))+'</time></p><p class="calendar-disclaimer">'+w.disclaimer+'</p>';
 const status='<p class="ev-count" role="status" aria-live="polite">'+esc(w.showing(shownCount,p.totalDated))+(filters.region!=='all'||filters.topic!=='all'?' <a href="?" data-reset>'+w.reset+'</a>':'')+'</p>';
 const empty=!p.upcoming.length?'<p class="calendar-empty">'+w.none+'</p>':'';
 const undated=p.undated.length?'<section class="ev-month ev-undated" aria-labelledby="ev-undated-title"><h2 id="ev-undated-title">'+w.undated+' <span class="minor">'+p.undated.length+' '+w.monthWord+'</span></h2><p class="ev-note">'+w.undatedNote+'</p><ol class="ev-list">'+p.undated.map(e=>card(e,lang)).join('')+'</ol></section>':'';
 const past=p.past.length?'<details class="ev-past"><summary>'+w.past+' ('+p.past.length+')</summary><p class="ev-note">'+w.pastNote+'</p><ol class="ev-list">'+p.past.map(e=>card(e,lang)).join('')+'</ol></details>':'';
 return intro+'<div class="ev-top">'+monthChart([...p.upcoming,...p.past],lang)+dlBox+'</div>'+filterBar(filters,lang,staticBuild)+status+empty+months+undated+past;
}
// Event markup for search engines: only events whose dates the organiser has published.
export function eventsJsonLd(data,lang){
 return data.events.filter(e=>e.start&&e.status==='confirmed').map(e=>{
  const online=/^online/i.test(e.city.en);
  const ev={'@type':'Event',name:e.name[lang]||e.name.en,startDate:e.start,endDate:e.end||e.start,eventStatus:'https://schema.org/EventScheduled',
   eventAttendanceMode:online?'https://schema.org/OnlineEventAttendanceMode':(/online/i.test(e.city.en)?'https://schema.org/MixedEventAttendanceMode':'https://schema.org/OfflineEventAttendanceMode'),
   description:e.summary[lang],url:e.url,organizer:{'@type':'Organization',name:e.organiser.en}};
  ev.location=online?{'@type':'VirtualLocation',url:e.url}:{'@type':'Place',name:(e.venue?.[lang]||e.city[lang]),address:e.city[lang]};
  return ev;});
}
async function init(){
 const root=document.getElementById('events-calendar');if(!root)return;
 const lang=document.documentElement.lang==='he'?'he':'en';
 try{
  const r=await fetch('/data/events-2027.json',{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();if(data.schemaVersion!==1||!Array.isArray(data.events))throw new Error('Unsupported data');
  let filters=parseFilters(location.search);
  const draw=(focusSel)=>{root.innerHTML=renderEvents(data,lang,new Date(),filters);root.setAttribute('aria-busy','false');if(focusSel)root.querySelector(focusSel)?.focus();};
  const setUrl=()=>{const q=new URLSearchParams();if(filters.region!=='all')q.set('region',filters.region);if(filters.topic!=='all')q.set('topic',filters.topic);try{history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''));}catch{}};
  root.addEventListener('click',ev=>{
   const b=ev.target.closest('button[data-filter]');
   if(b){filters={...filters,[b.dataset.filter]:b.dataset.value};setUrl();draw('button[data-filter="'+b.dataset.filter+'"][data-value="'+b.dataset.value+'"]');return;}
   if(ev.target.closest('a[data-reset]')){ev.preventDefault();filters={region:'all',topic:'all'};setUrl();draw('button[data-filter="region"][data-value="all"]');}
  });
  draw();
  if(location.hash){const t=document.getElementById(location.hash.slice(1));t?.scrollIntoView();}
 }catch(err){root.setAttribute('aria-busy','false');const p=document.createElement('p');p.setAttribute('role','alert');p.textContent=lang==='he'?'טעינת הלוח נכשלה. הרשימה שלמטה היא הגרסה שנבנתה עם העמוד.':'The calendar could not refresh. The list below is the version built with the page.';root.prepend(p);}
}
if(typeof document!=='undefined')init();
