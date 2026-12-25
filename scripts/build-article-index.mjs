// Splits articles.json (the source of record) into what the browser loads:
//  - articles-index.json: one small record per story for lists, cards and related links
//  - assets/articles/<id>.json: the full record, fetched only when a story is opened
// Related stories are worked out here from the full archive, so pages no longer download every story's text.
// Run after any change to articles.json: node scripts/build-article-index.mjs
import fs from 'node:fs';
import {relatedArticles} from '../article-extras.js';
const archive=JSON.parse(fs.readFileSync('articles.json','utf8'));
const metadata=JSON.parse(fs.readFileSync('article-sections.json','utf8'));
const INDEX_FIELDS=['id','topic','title','excerpt','type','date','seoTitle'];
fs.mkdirSync('assets/articles',{recursive:true});
const keep=new Set();
const index=archive.map(a=>{
 if(!/^[a-z0-9-]+$/.test(a.id))throw Error('Bad id '+a.id);
 const rec={};for(const k of INDEX_FIELDS)if(a[k]!==undefined)rec[k]=a[k];
 rec.related=relatedArticles(a,archive,metadata).map(s=>s.id);
 fs.writeFileSync(`assets/articles/${a.id}.json`,JSON.stringify({...a,related:rec.related}));keep.add(`${a.id}.json`);
 return rec;
});
for(const f of fs.readdirSync('assets/articles'))if(!keep.has(f))fs.unlinkSync(`assets/articles/${f}`);
fs.writeFileSync('articles-index.json',JSON.stringify(index));
console.log('index',Buffer.byteLength(JSON.stringify(index)),'bytes;',index.length,'stories');
