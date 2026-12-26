// Shared ranking for the editorial source and the compact-data build. Keeping
// this independent of the browser prevents the archive from being downloaded
// simply to compute Related articles.
// Score: an explicit citation, then section, topic and scope, shared glossary
// terms, and shared words in the English title and summary, so that close
// neighbours link to each other instead of every story pointing at the newest.
// An article can name up to two stories to show first in relatedPins.
const STOP=new Set('a an and are as at be but by for from has have how in into is it its more new not of on or than that the their there these this to under was what when where which who why will with without about after again all also any can could does first from just most much one only other our out over same some still such two up very we were your years year israel israeli solar'.split(' '));
const words=s=>new Set(`${s.title?.en||''} ${s.excerpt?.en||''}`.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>3&&!STOP.has(w)));
export function relatedArticles(current, stories, metadata) {
 const section=metadata[current.id]?.section,scope=metadata[current.id]?.scope;
 const terms=new Set((current.glossary||[]).map(x=>x.id));
 const body=s=>JSON.stringify(s.body?.en||[]);
 const own=body(current),mine=words(current);
 const pins=(current.relatedPins||[]).map(id=>stories.find(s=>s.id===id&&id!==current.id)).filter(Boolean).slice(0,2);
 const ranked=stories.filter(s=>s.id!==current.id&&!pins.includes(s)).map(s=>{
  const cites=own.includes('“'+s.title?.en+'”')||body(s).includes('“'+current.title?.en+'”');
  const shared=(s.glossary||[]).filter(x=>terms.has(x.id)).length;
  let overlap=0;for(const w of words(s))if(mine.has(w))overlap++;
  return {story:s,score:(cites?4:0)+(s.topic===current.topic?2:0)+(section&&metadata[s.id]?.section===section?2:0)+(scope&&metadata[s.id]?.scope===scope?1:0)+Math.min(shared,3)+Math.min(overlap,4)};
 }).filter(s=>s.score>1).sort((a,b)=>b.score-a.score||(b.story.date||'').localeCompare(a.story.date||'')||a.story.id.localeCompare(b.story.id)).map(s=>s.story);
 return [...pins,...ranked].slice(0,3);
}
