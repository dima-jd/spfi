import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {partitionCalendar,renderCalendar,israelNow} from '../tender-calendar.js';
const data=JSON.parse(readFileSync(new URL('../data/tender-calendar.json',import.meta.url)));
const byId=id=>data.events.find(e=>e.id===id);
const at=s=>new Date(s);
assert.equal(data.events.length,41);
assert.equal(new Set(data.events.map(e=>e.id)).size,41);
for(const e of data.events){
 assert.match(e.date,/^\d{4}-\d{2}-\d{2}$/);
 if(e.time!==null)assert.match(e.time,/^\d{2}:\d{2}$/);
 assert.equal(new URL(e.sourceUrl).protocol,'https:');
 assert.ok(e.checkedDate);
 for(const key of ['event','issuer','scope','status'])assert.ok(e[key].en&&e[key].he);
 if(e.notes.en)assert.ok(e.notes.he);
 if(e.story)for(const lang of ['en','he'])assert.ok(existsSync(new URL('../'+lang+'/article-'+e.story.slug+'/index.html',import.meta.url)));
 if(e.detail)for(const lang of ['en','he'])assert.ok(existsSync(new URL('../'+lang+'/tenders/'+e.detail+'/index.html',import.meta.url)));
}
assert.deepEqual(israelNow(at('2027-01-04T13:00:00Z')),{date:'2027-01-04',time:'15:00'});
let state=partitionCalendar(data.events,at('2026-12-25T12:00:00Z'));
assert.equal(state.upcoming.length,40);
assert.equal(state.closed.length,0);
assert.deepEqual(state.superseded.map(x=>x.id),['r97-06']);
assert.ok(state.upcoming.every((e,i,a)=>i===0||e.date>=a[i-1].date));
state=partitionCalendar(data.events,at('2026-12-31T21:59:00Z'));
assert.ok(state.upcoming.includes(byId('r173-01'))); // 73005 date-only milestone stays upcoming through 31 Dec, Israel time
state=partitionCalendar(data.events,at('2026-12-31T22:00:00Z'));
assert.ok(state.closed.includes(byId('r173-01')));
state=partitionCalendar(data.events,at('2027-01-04T12:59:00Z'));
assert.ok(state.upcoming.includes(byId('r97-16')));
state=partitionCalendar(data.events,at('2027-01-04T13:00:00Z'));
assert.ok(state.closed.includes(byId('r97-16')));
state=partitionCalendar(data.events,at('2027-01-13T21:59:00Z'));
assert.ok(state.upcoming.includes(byId('r97-23'))); // unknown time ends the day, not with midnight deadline
state=partitionCalendar(data.events,at('2027-01-13T22:00:00Z'));
assert.ok(state.closed.includes(byId('r97-23')));
assert.ok(state.closed.includes(byId('r97-24')));
state=partitionCalendar(data.events,at('2027-03-01T00:00:00Z'));
assert.deepEqual(state.upcoming.map(x=>x.id),['r145-05']);
state=partitionCalendar(data.events,at('2027-04-01T00:00:00Z'));
assert.equal(state.upcoming.length,0);
assert.equal(state.closed.length,40);
for(const lang of ['en','he']){
 const markup=renderCalendar(data,lang,at('2026-12-25T12:00:00Z'));
 assert.equal((markup.match(/class="calendar-event"/g)||[]).length,41);
 assert.equal((markup.match(/class="calendar-sources"/g)||[]).length,41);
 assert.ok(markup.includes('id="superseded"'));
 assert.ok(markup.includes('/'+lang+'/article-innovation-authority-agripv-pilot-call/'));
 assert.ok(markup.includes('dir="ltr">15:00'));
 assert.ok(markup.includes(lang==='he'?'השעה לא צוינה':'Hour not stated'));
 const html=readFileSync(new URL('../'+lang+'/tenders-deadlines/index.html',import.meta.url),'utf8');
 assert.ok(html.includes('lang="'+lang+'" dir="'+(lang==='he'?'rtl':'ltr')+'"'));
 assert.ok(html.includes('src="/tender-calendar.js"'));
 const homepage=readFileSync(new URL('../'+lang+'/index.html',import.meta.url),'utf8');
 assert.ok(homepage.includes('/'+lang+'/tenders-deadlines/'));
}
assert.ok(renderCalendar({...data,events:[{...byId('r97-01'),sourceUrl:'javascript:alert(1)',scope:{en:'<script>alert(1)</script>',he:'x'}}]},'en').includes('&lt;script&gt;'));
assert.ok(!renderCalendar({...data,events:[{...byId('r97-01'),sourceUrl:'javascript:alert(1)'}]},'en').includes('javascript:alert'));
console.log('PASS: 41 issuer records, 40 operative plus one non-operative, timezone boundaries, no-hour handling, both language renderings and links, escaped text and URL validation.');
