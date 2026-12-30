// Calendar seed: SPFI Round 97, checked against issuer sources on 2026-12-25.
// Dates are local to Israel, regardless of the reader's device timezone.
export const TIMEZONE = 'Asia/Jerusalem';
const pad = n => String(n).padStart(2, '0');
const escapeHTML = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels = {
 en:{upcoming:'Upcoming dates',closed:'Closed dates / past milestones',superseded:'Superseded dates — do not use',unknownTime:'Hour not stated; check with issuer',source:'Issuer source',checked:'Checked',story:'SPFI coverage',detail:'Tender page: dates, scope and changes',background:'SPFI background (may predate current schedule)',emptyUpcoming:'No upcoming dates in this calendar snapshot.',emptyClosed:'No past dates yet.',emptySuperseded:'No superseded dates.',error:'Calendar could not load. Reload to try again or open the data file.',sourceNote:'All times are Israel local time (Asia/Jerusalem). Dates without a published hour stay upcoming through that day; this is not a submission deadline of midnight. Always confirm the current schedule with the issuer.',snapshot:'Issuer-source snapshot',window:'Coverage period',count:'events',dateOnly:'Date only'},
 he:{upcoming:'מועדים קרובים',closed:'מועדים שחלפו / אבני דרך בעבר',superseded:'מועדים שהוחלפו — אין להסתמך עליהם',unknownTime:'השעה לא צוינה; בדקו עם המפרסם',source:'מקור המפרסם',checked:'נבדק',story:'סיקור SPFI',detail:'דף המכרז: מועדים, היקף ושינויים',background:'רקע ב־SPFI (ייתכן שקדם ללוח הזמנים העדכני)',emptyUpcoming:'אין מועדים קרובים בגרסה זו של לוח השנה.',emptyClosed:'עדיין אין מועדים שחלפו.',emptySuperseded:'אין מועדים שהוחלפו.',error:'טעינת לוח הזמנים נכשלה. נסו לרענן או לפתוח את קובץ הנתונים.',sourceNote:'כל השעות הן שעון ישראל (Asia/Jerusalem). מועד ללא שעה שפורסמה נשאר ברשימה הקרובה עד סוף אותו יום; אין פירוש הדבר שההגשה מסתיימת בחצות. יש לאמת תמיד את לוח הזמנים העדכני מול המפרסם.',snapshot:'נתוני המפרסמים בבדיקה מתוארכת',window:'תקופת הכיסוי',count:'מועדים',dateOnly:'תאריך בלבד'}
};
export function israelNow(now=new Date(), timezone=TIMEZONE) {
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));
 return { date:parts.year+'-'+parts.month+'-'+parts.day, time:parts.hour+':'+parts.minute };
}
export function partitionCalendar(events, now=new Date(), timezone=TIMEZONE) {
 const local = israelNow(now, timezone);
 const ordered = [...events].sort((a,b)=>a.date.localeCompare(b.date)||(a.time??'99:99').localeCompare(b.time??'99:99')||a.id.localeCompare(b.id));
 const superseded=ordered.filter(e=>!e.operative);
 const applicable=ordered.filter(e=>e.operative);
 const isPast=e=>e.date<local.date||(e.date===local.date&&e.time!==null&&e.time<=local.time);
 return {upcoming:applicable.filter(e=>!isPast(e)),closed:applicable.filter(isPast).reverse(),superseded};
}
const humanDate=(date,lang)=>new Intl.DateTimeFormat(lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const isHttp=v=>{try{return ['http:','https:'].includes(new URL(v).protocol);}catch{return false;}};
const item = (e,lang) => {
 const w=labels[lang], t=v=>escapeHTML(v?.[lang]??v?.en??'');
 const source=isHttp(e.sourceUrl)?'<a href="'+escapeHTML(e.sourceUrl)+'">'+w.source+'</a>':'';
 const detail=e.detail&&/^[a-z0-9-]+$/.test(e.detail)?'<a href="/'+lang+'/tenders/'+escapeHTML(e.detail)+'/">'+w.detail+'</a>':'';
 const story=e.story&&/^[a-z0-9-]+$/.test(e.story.slug)?'<a href="/'+lang+'/article-'+escapeHTML(e.story.slug)+'/">'+(e.story.relation==='background'?w.background:w.story)+': '+t(e.story.title)+'</a>':'';
 const warning=e.status.en!=='Current'?' calendar-badge-attention':'';
 const dateTime=e.date+(e.time?'T'+e.time:'');
 const time=e.time?'<span class="calendar-clock" dir="ltr">'+escapeHTML(e.time)+'</span>':'<span class="calendar-unknown">'+w.unknownTime+'</span>';
 return '<li class="calendar-event"><div class="calendar-when"><time datetime="'+escapeHTML(dateTime)+'">'+escapeHTML(humanDate(e.date,lang))+'</time>'+time+'</div><div class="calendar-content"><div class="calendar-kicker"><span class="calendar-badge'+warning+'">'+t(e.status)+'</span><bdi class="calendar-reference">'+escapeHTML(e.reference)+'</bdi></div><h3>'+t(e.event)+'</h3><p class="calendar-issuer">'+t(e.issuer)+'</p><p class="calendar-scope">'+t(e.scope)+'</p>'+(e.notes?.[lang]?'<p class="calendar-note">'+t(e.notes)+'</p>':'')+'<div class="calendar-sources">'+source+'<span class="calendar-source-section" dir="auto">'+escapeHTML(e.sourceSection)+'</span><span class="calendar-checked">'+w.checked+' <time datetime="'+escapeHTML(e.checkedDate)+'">'+escapeHTML(humanDate(e.checkedDate,lang))+'</time></span></div>'+(detail?'<div class="calendar-story">'+detail+'</div>':'')+(story?'<div class="calendar-story">'+story+'</div>':'')+'</div></li>';
};
const list=(entries,lang,id,title,empty)=>'<section class="calendar-section" aria-labelledby="'+id+'"><div class="calendar-section-head"><h2 id="'+id+'">'+title+'</h2><span class="minor">'+entries.length+' '+labels[lang].count+'</span></div>'+(entries.length?'<ol class="calendar-events">'+entries.map(e=>item(e,lang)).join('')+'</ol>':'<p class="calendar-empty">'+empty+'</p>')+'</section>';
// Exported markup to make calendar rendering testable without a browser.
export function renderCalendar(data,lang='en',now=new Date()) {
 lang=lang==='he'?'he':'en';const w=labels[lang];
 const {upcoming,closed,superseded}=partitionCalendar(data.events,now,data.timezone);
 const summary='<p class="calendar-snapshot">'+w.snapshot+': <time datetime="'+escapeHTML(data.snapshotDate)+'">'+escapeHTML(humanDate(data.snapshotDate,lang))+'</time> · '+w.window+': '+escapeHTML(humanDate(data.windowStart,lang))+' – '+escapeHTML(humanDate(data.windowEnd,lang))+'</p>';
 return summary+'<p class="calendar-disclaimer">'+w.sourceNote+'</p><nav class="calendar-jumps" aria-label="'+(lang==='he'?'ניווט בלוח המועדים':'Calendar sections')+'"><a href="#upcoming">'+w.upcoming+' ('+upcoming.length+')</a><a href="#closed">'+w.closed+' ('+closed.length+')</a><a href="#superseded">'+w.superseded+' ('+superseded.length+')</a></nav>'+list(upcoming,lang,'upcoming',w.upcoming,w.emptyUpcoming)+list(closed,lang,'closed',w.closed,w.emptyClosed)+list(superseded,lang,'superseded',w.superseded,w.emptySuperseded);
}
async function init() {
 const root=document.getElementById('tender-calendar');
 if(!root)return;
 const lang=document.documentElement.lang==='he'?'he':'en';
 try {
  const response=await fetch('/data/tender-calendar.json',{cache:'no-cache'});
  if(!response.ok)throw new Error('Calendar HTTP '+response.status);
  const data=await response.json();
  if(data.schemaVersion!==1||!Array.isArray(data.events))throw new Error('Unsupported calendar data');
  let previous='';
  const update=()=>{
    const result=renderCalendar(data,lang);
    if(result!==previous){root.innerHTML=result;previous=result;}
  };
  update();
  root.setAttribute('aria-busy','false');
  // A deadline can pass while the page stays open, even with no user interaction.
  setInterval(update,30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
 } catch(error) {
  root.setAttribute('aria-busy','false');
  root.innerHTML='<p role="alert">'+labels[lang].error+'</p>';
 }
}
if(typeof document!=='undefined')init();
