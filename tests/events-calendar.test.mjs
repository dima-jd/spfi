import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partitionEvents,renderEvents,eventsJsonLd,parseFilters,dateRange,israelToday,REGIONS,TOPICS} from '../events-calendar.js';
const data=JSON.parse(readFileSync(new URL('../data/events-2027.json',import.meta.url)));
const at=s=>new Date(s);
const ids=new Set(data.events.map(e=>e.id));
assert.equal(ids.size,data.events.length,'unique ids');
for(const e of data.events){
 assert.ok(REGIONS.includes(e.region),e.id);
 assert.ok(e.topics.length&&e.topics.every(t=>TOPICS.includes(t)),e.id);
 assert.equal(new URL(e.url).protocol,'https:',e.id);
 assert.ok(!new URL(e.url).search.includes('invitation'),e.id+' link carries an invitation code');
 for(const k of ['name','city','organiser','summary'])assert.ok(e[k].en&&e[k].he,e.id+' '+k);
 assert.ok(!/[\u0590-\u05FF]/.test(e.name.en),e.id+' English name has Hebrew');
 assert.ok(!/golan/i.test(e.city.en)||/Golan Heights/.test(e.city.en),e.id+' Golan label');
 if(e.start){
  assert.match(e.start,/^2027-\d{2}-\d{2}$/);assert.ok(e.end>=e.start,e.id);
  assert.ok(['confirmed','provisional'].includes(e.status),e.id);
 } else assert.ok(['month','tba','next2028'].includes(e.status),e.id);
 for(const d of e.deadlines){assert.match(d.date,/^2027-\d{2}-\d{2}$/);assert.ok(d.note.en&&d.note.he);}
}
// Key dates checked against organisers' pages on 30 Dec 2026.
const get=id=>data.events.find(e=>e.id===id);
assert.deepEqual([get('ev-013').start,get('ev-013').end,get('ev-013').city.en],['2027-02-09','2027-02-10','Jerusalem']);
assert.deepEqual([get('ev-068').start,get('ev-068').end],['2027-06-23','2027-06-25']);
assert.deepEqual([get('ev-073').start,get('ev-073').end],['2027-09-20','2027-09-24']);
assert.equal(get('ev-029').status,'next2028');
assert.equal(get('ev-019').status,'provisional');
assert.equal(israelToday(at('2027-01-04T22:30:00Z')),'2027-01-05');
assert.deepEqual(parseFilters('?region=israel&topic=agripv'),{region:'israel',topic:'agripv'});
assert.deepEqual(parseFilters('?region=mars&topic=<x>'),{region:'all',topic:'all'});
assert.match(dateRange(get('ev-013'),'en'),/^9\s?–\s?10 February 2027$/);
let p=partitionEvents(data.events,at('2026-12-30T08:00:00Z'));
const dated=data.events.filter(e=>e.start).length;
assert.equal(p.upcoming.length,dated);assert.equal(p.past.length,0);
assert.ok(p.upcoming.every((e,i,a)=>!i||e.start>=a[i-1].start));
assert.equal(p.deadlines[0].date,'2027-01-08');
// An event stays upcoming through its last day, Israel time.
p=partitionEvents(data.events,at('2027-01-05T20:00:00Z'));
assert.ok(p.upcoming.some(e=>e.id==='ev-001'));
p=partitionEvents(data.events,at('2027-01-05T22:30:00Z'));
assert.ok(p.past.some(e=>e.id==='ev-001'));
p=partitionEvents(data.events,at('2026-12-30T08:00:00Z'),{region:'israel',topic:'agripv'});
assert.ok(p.upcoming.length>0&&p.upcoming.every(e=>e.region==='israel'&&e.topics.includes('agripv')));
for(const lang of ['en','he']){
 const html=renderEvents(data,lang,at('2026-12-30T08:00:00Z'));
 assert.equal((html.match(/class="ev-card"/g)||[]).length,data.events.length);
 assert.equal((html.match(/class="ev-col[ "]/g)||[]).length,12);
 assert.ok(!html.includes('<table'),'no tables');
 const ld=eventsJsonLd(data,lang);
 assert.ok(ld.length>90&&ld.every(e=>e.startDate&&e.location&&e.url.startsWith('https://')));
}
const escaped=renderEvents({...data,events:[{...data.events[0],name:{en:'<img src=x>',he:'<img src=x>'}}]},'en',at('2026-12-30T08:00:00Z'));
assert.ok(!escaped.includes('<img src=x>'));
for(const lang of ['en','he']){
 const page=readFileSync(new URL(`../${lang}/solar-events/index.html`,import.meta.url),'utf8');
 assert.ok(page.includes('id="events-ld"'));
 assert.equal((page.match(/class="ev-card"/g)||[]).length,data.events.length,'static page rebuilt');
}
console.log('events calendar tests passed:',data.events.length,'events');
