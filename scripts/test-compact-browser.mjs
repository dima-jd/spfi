// Optional real-browser regression. Install Playwright with Chromium in a
// development environment, or set SPFI_CHROMIUM to an existing binary path.
import {createServer} from 'node:http';
import {readFileSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp'};
const server=createServer((req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let local=resolve(root,'.'+pathname);if(local!==resolve(root)&&!local.startsWith(root))throw Error('invalid path');
 if(statSync(local).isDirectory())local=resolve(local,'index.html');
 res.writeHead(200,{'Content-Type':types[extname(local)]||'application/octet-stream'});res.end(readFileSync(local));
}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
let browser;try{
 browser=await chromium.launch({headless:true,executablePath:process.env.SPFI_CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 // Test locally without transmitting any analytics, search terms or other traffic.
 await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
 const page=await context.newPage();let data=[],errors=[];
 page.on('request',req=>{const u=new URL(req.url());if(u.origin===origin&&u.pathname.endsWith('.json'))data.push(u.pathname);});
 page.on('pageerror',err=>errors.push(String(err)));
 const articleId='google-minnesota-iron-air-battery-100-hours';
 const noArchive=()=>assert(!data.includes('/articles.json')&&!data.includes('/article-sections.json'));
 for(const width of [390,1440])for(const lang of ['en','he']){
  await page.setViewportSize({width,height:width===390?844:900});
  data=[];await page.goto(`${origin}/${lang}/`,{waitUntil:'domcontentloaded'});await page.locator('.mag-latest .mag-card').first().waitFor();
  assert.equal(await page.locator('html').getAttribute('dir'),lang==='he'?'rtl':'ltr');
  assert.deepEqual(data,['/article-index.json']);noArchive();
  const articleLink=page.locator(`a[href="/${lang}/article-${articleId}/"]`).first();
  // The latest source order may place this article under the collapsed archive;
  // expand that group only if the link is not already visible.
  if(!(await articleLink.isVisible()))await page.locator('details.mag-more > summary').click();
  data=[];await articleLink.click();await page.locator('#article-page-content .article-related h2').waitFor();
  assert.equal(await page.locator('.reader-copy').count(),1);assert(await page.locator('.reader-copy').innerText());
  assert.deepEqual(data.sort(),['/article-data/'+articleId+'.json','/article-index.json'].sort());noArchive();
  console.log(`PASS ${lang} ${width}px: click opens only ${articleId}; related links present; ${data.join(', ')}`);
  // Category listing and search preserve the same locale.
  data=[];await page.goto(`${origin}/${lang}/storage-grids/`,{waitUntil:'domcontentloaded'});await page.locator('.mag-grid .mag-card').first().waitFor();
  assert.deepEqual(data,['/article-index.json']);
  data=[];await page.goto(`${origin}/${lang}/search/`,{waitUntil:'domcontentloaded'});await page.locator('#site-query').waitFor();await page.waitForTimeout(250);assert(!data.includes('/search-index.json'));
  await page.locator('#site-query').fill(lang==='he'?'סולארי':'solar');await page.locator('#search-category').selectOption('stories');await page.locator('.search-result').first().waitFor();
  assert(data.includes('/search-index.json'));assert(!data.some(x=>x.startsWith('/article-data/')));noArchive();
  const results=await page.locator('.search-result').count();assert(results>0);console.log(`PASS ${lang} ${width}px: topic filter and search (${results} visible results), no article bodies fetched`);
 }
 data=[];await page.goto(`${origin}/?lang=en&article=${articleId}`,{waitUntil:'domcontentloaded'});await page.locator('#reader[open] .reader-copy').waitFor();assert.deepEqual(data.sort(),['/article-index.json',`/article-data/${articleId}.json`].sort());await page.locator('#close-reader').click();await page.waitForFunction(()=>!document.querySelector('#reader').open);assert(!new URL(page.url()).searchParams.has('article'));console.log('PASS legacy reader modal and close URL');
 data=[];await page.route(`**/article-data/${articleId}.json`,route=>route.fulfill({status:503,body:'unavailable'}));
 await page.goto(`${origin}/en/article-${articleId}/`,{waitUntil:'domcontentloaded'});await page.locator('[data-retry-article]').waitFor();assert(await page.locator('.reader-copy').innerText());
 await page.unroute(`**/article-data/${articleId}.json`);await page.locator('[data-retry-article]').click();await page.locator('#article-page-content .article-related h2').waitFor();assert.equal(await page.locator('[data-retry-article]').count(),0);noArchive();console.log('PASS failed individual JSON preserves static story + retry');
 const noScript=await browser.newContext({javaScriptEnabled:false});await noScript.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());const staticPage=await noScript.newPage();await staticPage.goto(`${origin}/he/article-${articleId}/`,{waitUntil:'domcontentloaded'});assert(await staticPage.locator('#app main article').innerText());await noScript.close();console.log('PASS canonical Hebrew article readable without JavaScript');
 assert.deepEqual(errors,[]);console.log('PASS no uncaught page errors');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
