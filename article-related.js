// Shared ranking for the editorial source and the compact-data build. Keeping
// this independent of the browser prevents the archive from being downloaded
// simply to compute Related articles.
export function relatedArticles(current, stories, metadata) {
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
