#!/usr/bin/env node
// Run from any directory after editing articles.json, article-sections.json or
// photo-catalog.js. The source catalog remains the editorial source of truth.
import {readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {photos, assignments} from '../photo-catalog.js';
import {relatedArticles} from '../article-related.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>JSON.parse(readFileSync(join(root,name),'utf8'));
const articles=read('articles.json'), metadata=read('article-sections.json');
const dir=join(root,'article-data');mkdirSync(dir,{recursive:true});
const ids=new Set();
const index=articles.map(article=>{
 const {id, title, topic, type, excerpt, date}=article;
 if(!/^[a-z0-9-]+$/.test(id)||ids.has(id))throw Error(`Invalid or duplicate article ID: ${id}`);
 ids.add(id);
 if(!metadata[id])throw Error(`Missing article section for ${id}`);
 const key=assignments[id];
 return {id,title,topic,type,excerpt,date:date??null,href:{en:`/en/article-${id}/`,he:`/he/article-${id}/`},cardPhoto:photos[key]?key:null,placement:metadata[id]};
});
const write=(file,data)=>writeFileSync(file,JSON.stringify(data)+'\n');
write(join(root,'article-index.json'),index);
for(const article of articles)write(join(dir,article.id+'.json'),{...article,relatedIds:relatedArticles(article,articles,metadata).map(s=>s.id)});
// This directory contains generated JSON only. Remove stale records when a story is removed.
for(const name of readdirSync(dir))if(/^[a-z0-9-]+\.json$/.test(name)&&!ids.has(name.slice(0,-5)))unlinkSync(join(dir,name));
console.log(`Built ${index.length} bilingual cards and ${ids.size} individual article files.`);
