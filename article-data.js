// One catalog per visit; one full article per opened ID. Failed requests are
// evicted so a retry never falls back to downloading the entire archive.
const slug=/^[a-z0-9-]+$/;
export function createArticleStore(fetcher=(...args)=>fetch(...args)){
 let indexPromise;
 const full=new Map();
 const json=async(path)=>{const response=await fetcher(path);if(!response.ok)throw Error(`Could not load ${path}`);return response.json();};
 const loadIndex=()=>indexPromise??=(json('./article-index.json').then(index=>{
  if(!Array.isArray(index)||index.some(s=>!slug.test(s.id)||!s.title?.en||!s.title?.he||!s.placement))throw Error('Invalid article index');
  return index;
 }).catch(error=>{indexPromise=null;throw error;}));
 const loadArticle=id=>{
  if(typeof id!=='string'||!slug.test(id))return Promise.reject(Error('Invalid article ID'));
  if(!full.has(id))full.set(id,json(`./article-data/${id}.json`).then(article=>{
   if(article.id!==id||!Array.isArray(article.body?.en)||!Array.isArray(article.body?.he))throw Error('Invalid article data');
   return article;
  }).catch(error=>{full.delete(id);throw error;}));
  return full.get(id);
 };
 return {loadIndex,loadArticle};
}
export const articleStore=createArticleStore();
