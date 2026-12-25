import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {createArticleStore} from '../article-data.js';
import {relatedArticles as originalRelated} from '../article-related.js';
import {relatedArticles as compactRelated, articleExtras} from '../article-extras.js';
import {photos,assignments} from '../photo-catalog.js';
import {storyArt} from '../photo-renderer.js';
import {comparisonLayout} from '../comparison-layout.js';
import {magazinePage} from '../magazine-page.js';
import {renderArticleBody} from '../article-reader.js';
import {searchIndex} from '../site-search.js';
import {sectionPages} from '../section-pages.js';
import {sections} from '../israel-sections.js';
const read=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'));
const resolveChart=x=>x.dataPath?{...x,...JSON.parse(readFileSync(new URL('..'+x.dataPath,import.meta.url),'utf8'))}:x;
const full=read('articles.json'), index=read('article-index.json'), metadata=read('article-sections.json');
const lookup=Object.fromEntries(index.map(s=>[s.id,s.placement]));
const search=read('search-index.json');
assert.equal(index.length,full.length);
assert.deepEqual(lookup,Object.fromEntries(full.map(s=>[s.id,metadata[s.id]])));
assert.equal(readdirSync(new URL('../article-data/',import.meta.url)).filter(s=>s.endsWith('.json')).length,full.length);
for(let i=0;i<full.length;i++){
 const source=full[i], card=index[i], {relatedIds,...data}=read(`article-data/${source.id}.json`);
 assert.deepEqual(data,source);assert.deepEqual(card.title,source.title);assert.deepEqual(card.excerpt,source.excerpt);assert.deepEqual(card.type,source.type);assert.equal(card.topic,source.topic);assert.equal(card.date,source.date??null);assert.equal(card.id,source.id);
 assert(!['body','sources','glossary','images','tables','charts','telegram'].some(k=>Object.hasOwn(card,k)));
 assert.equal(card.cardPhoto,photos[assignments[card.id]]?assignments[card.id]:null);
 assert.deepEqual(relatedIds,originalRelated(source,full,metadata).map(s=>s.id));
 assert.deepEqual(compactRelated({...data,relatedIds},index).map(s=>s.id),relatedIds);
 for(const lang of ['en','he']){
  assert.equal(card.href[lang],`/${lang}/article-${card.id}/`);
  assert(existsSync(new URL(`..${card.href[lang]}index.html`,import.meta.url)));
  // Chart and chart-image entries hold a data-file reference; resolve it from disk, as the browser does before rendering.
  const withCharts=a=>({...a,charts:(a.charts||[]).map(resolveChart),images:(a.images||[]).map(resolveChart)});
  assert.equal(renderArticleBody(withCharts(data),lang),renderArticleBody(withCharts(source),lang));
  assert.equal(storyArt(card.id,lang,'section',null,card.cardPhoto),storyArt(card.id,lang,'section'));
  const extras=articleExtras({...data,relatedIds},index,lookup,lang);for(const id of relatedIds)assert(extras.related.includes(`/${lang}/article-${id}/`));
 }
}
// The same renderer outputs the same displayed content, links and placements;
// only canonical card hrefs are now stored rather than calculated at runtime.
const normalize=html=>html.replace(/\.\/article-([a-z0-9-]+)\.html\?lang=(en|he)/g,'/$2/article-$1/');
for(const lang of ['en','he']){
 assert.equal(normalize(comparisonLayout(full,metadata,lang,'ready')),comparisonLayout(index,lookup,lang,'ready'));
 for(const topic of Object.keys(sectionPages))assert.equal(normalize(magazinePage(full,metadata,lang,{topic})),magazinePage(index,lookup,lang,{topic}));
 for(const section of Object.keys(sections))assert.equal(normalize(magazinePage(full,metadata,lang,{section})),magazinePage(index,lookup,lang,{section}));
 for(const page of ['latest','world','israel','opinion','press','popular','sponsored'])assert.equal(normalize(magazinePage(full,metadata,lang,{page})),magazinePage(index,lookup,lang,{page}));
}
assert(searchIndex(search,'solar','stories').length>0);assert(searchIndex(search,'סולארי','stories').length>0);
assert(searchIndex(search,'solar','organisations').every(x=>x.category==='organisations'));
assert(searchIndex(search,'solar','projects').every(x=>x.category==='projects'));
assert.equal(searchIndex(search,'', 'all').length,0);
const requested=[];const store=createArticleStore(async path=>{requested.push(path);return {ok:true,json:async()=>read(path.replace(/^\.\//,''))};});
await store.loadIndex();await store.loadIndex();assert.deepEqual(requested,['./article-index.json']);
const id=full[0].id;const record=await store.loadArticle(id);assert.equal(record.id,id);await store.loadArticle(id);
assert.deepEqual(requested,['./article-index.json',`./article-data/${id}.json`]);
await store.loadArticle(full[1].id);assert.equal(requested.length,3);await assert.rejects(store.loadArticle('../articles'));assert.equal(requested.length,3);
let attempts=0;const retry=createArticleStore(async path=>{attempts++;return attempts===1?{ok:false}:{ok:true,json:async()=>read(path.replace(/^\.\//,''))};});
await assert.rejects(retry.loadIndex());await retry.loadIndex();assert.equal(attempts,2);
let articleAttempts=0;const retryArticle=createArticleStore(async path=>{articleAttempts++;return articleAttempts===1?{ok:false}:{ok:true,json:async()=>read(path.replace(/^\.\//,''))};});
await assert.rejects(retryArticle.loadArticle(id));await retryArticle.loadArticle(id);assert.equal(articleAttempts,2);
console.log(`PASS: ${full.length} full-record equality checks, ${full.length*2} bilingual body/related/photo/link checks, 38 bilingual home/listing parity checks, search category/Unicode and lazy-fetch/cache/retry tests.`);
