"use strict";
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");process.chdir(root);
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const {ALLOWED_PUBLIC_ASSETS}=require("../api/_server/router");
let count=0;
for(const file of [...files("api"),...files("js"),...files("scripts"),"server.js"].filter(f=>/\.(?:js|cjs)$/.test(f))){
 const browser=file.startsWith("js"+path.sep);const r=cp.spawnSync(process.execPath,["--check",...(browser?["--input-type=module"]:[])],{input:fs.readFileSync(file,"utf8"),encoding:"utf8"});assert.equal(r.status,0,`${file}\n${r.stderr}`);count++;
}
require('./build.cjs');
const homeLogo=fs.readFileSync('index.html','utf8').match(/<a class="brand".*?<\/a>/)[0];
const library=["about.html","parents.html","teachers.html","method.html","pilot.html","resources.html"];
const pages=[...library,'index.html','privacy.html','404.html','schools/index.html','you/index.html','approach/index.html'];
for(const file of pages){
 const html=fs.readFileSync('dist/'+file,'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(html.match(/<a class="brand".*?<\/a>/)?.[0],file.includes('index.html')?homeLogo:homeLogo.replace('#top','/'),file+' must use the homepage brand');
 assert.deepEqual(html.match(/<link rel="icon"[^>]*>/g),['<link rel="icon" href="/assets/parrot.svg" type="image/svg+xml">'],file+' must use the shared favicon');
 assert.equal(new Set(ids).size,ids.length,file+' duplicate IDs');
 for(const [,ref] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)){
  if(ref.startsWith('#')){assert(ids.includes(ref.slice(1)),file+' missing '+ref);continue}
  if(ref.startsWith('/schools#')||ref==='/schools'||ref==='/approach')continue;
  if(ref.startsWith('mailto:') || ref.startsWith('https://parrot-ai-mu.vercel.app/'))continue;
  if(/\.(js|css)(\?|$)/.test(ref))assert(/\?v=[a-f0-9]{12}$/.test(ref),ref);
  const target=ref.split(/[?#]/)[0].replace(/^\//,'')||'index.html';
  assert(ALLOWED_PUBLIC_ASSETS.has(target)&&fs.existsSync('dist/'+target),file+' missing '+ref);
 }
 assert(!/LEAD_WEBHOOK|script\.google\.com|fonts\.gstatic/.test(html));
 if(library.includes(file)){assert(html.includes('rel="canonical"'));continue}
 if(file==='privacy.html'||file==='404.html')continue;
 assert(html.includes('method="post" action="/api/enquiries"'));
 assert(html.includes('<link rel="canonical"') && html.includes('property="og:image"'));
}
console.log('Source checks passed',count,'scripts and',pages.length,'pages');
