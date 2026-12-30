'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const {once}=require('node:events');
const {BASE_SECURITY_HEADERS}=require('../api/_server/router');
const {extname}=require('node:path');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
(async()=>{
 const files=new Set(fs.readdirSync('dist',{recursive:true}).map(file=>file.replaceAll('\\','/')));
 const s=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname.slice(1);
  if(route==='api/enquiries'){res.writeHead(200,{'Content-Type':'application/json'});res.end('{"mode":"off"}');return}
  const file=(!route?'':route+'/')+'index.html';
  const key=files.has(file)?file:route;
  if(!files.has(key)||!types[extname(key)]){res.writeHead(404);res.end();return}
  res.writeHead(200,{...BASE_SECURITY_HEADERS,'Content-Type':types[extname(key)]});
  res.end(fs.readFileSync('dist/'+key));
 }).listen(0,'127.0.0.1');
 await once(s,'listening');
 const browser=await chromium.launch();
 try{
 const base='http://127.0.0.1:'+s.address().port;
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const open=async route=>{await p.goto(base+route);await p.evaluate(()=>document.fonts.ready)};
  p.setDefaultTimeout(4200);
  const nav=width===390?'#quickPages':'#nav';
  for(const route of ['schools','you','approach']){
   await open('/'+route);
   assert(await p.isVisible('#'+route+' h1'));
   assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'),'https://parrot-ai-mu.vercel.app/'+route);
   assert((await p.getAttribute('meta[property="og:image"]','content')).endsWith('/'+route+'.jpg'));
  }
  await p.click(nav+' [href="#schools"]');await p.waitForURL(base+'/schools#schools');
  await p.click('header .brand');await p.waitForURL(base+'/#top');
  await p.click('.actions a');await p.waitForSelector('#classroom:visible');
  await p.click('.choices button:last-child');await p.click('#advance');
  await p.click('#workbook .btn');await p.click('#advance');
  await p.reload();await p.waitForSelector('#supportLevel');
  assert.match(await p.innerText('#workbook'),/Arun/i);
  await p.click('header [data-request]');await p.waitForSelector('#emailAction');
  await p.keyboard.press('Escape');
  await open('/#how');await p.click('#stage-3');
  assert.match(await p.textContent('#loopSummary'),/lunch/);
  assert.deepEqual(errors,[]);
  console.log('Built route, fallback, history and journey checks passed',width);
  await p.close();
 }
 }finally{await browser.close();s.closeAllConnections();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
