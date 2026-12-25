import fs from 'node:fs';
import {renderArticleBody} from '../article-reader.js';
const archive=JSON.parse(fs.readFileSync('articles.json','utf8'));
const resolve=x=>x.dataPath?{...x,...JSON.parse(fs.readFileSync('.'+x.dataPath,'utf8'))}:x;
let count=0;
for(const a of archive){if(![...(a.charts||[]),...(a.images||[])].some(x=>x.dataPath))continue;
 const resolved={...a,charts:(a.charts||[]).map(resolve),images:(a.images||[]).map(resolve)};
 for(const l of ['en','he']){
  const path=l+'/article-'+a.id+'/index.html';
  if(!fs.existsSync(path))throw Error('Missing '+path);
  const old=fs.readFileSync(path,'utf8'), start=old.indexOf('</p>',old.indexOf('</h1>',old.indexOf('<main')))+4,end=old.indexOf('<div class="source-links"',start);
  if(start<4||end<start)throw Error('Cannot find article body '+path);
  const body=renderArticleBody(resolved,l);
  if(!body.includes('data-chart-src'))throw Error('Missing chart '+path);
  fs.writeFileSync(path,old.slice(0,start)+body+old.slice(end));count++;
 }
}
console.log('Rebuilt',count,'localized pages');
