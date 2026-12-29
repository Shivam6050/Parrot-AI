"use strict";
const fs=require("node:fs"),path=require("node:path"),cp=require("node:child_process"),assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");process.chdir(root);
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const {ALLOWED_PUBLIC_ASSETS}=require("../api/_server/router");
let count=0;
for(const file of [...files("api"),...files("js"),...files("scripts"),"server.js","playwright.config.js"].filter(f=>/\.(?:js|cjs)$/.test(f))){
 const browser=file.startsWith("js"+path.sep);const r=cp.spawnSync(process.execPath,["--check",...(browser?["--input-type=module"]:[])],{input:fs.readFileSync(file,"utf8"),encoding:"utf8"});assert.equal(r.status,0,`${file}\n${r.stderr}`);count++;
}
// A release must bypass long-lived URLs cached by earlier browser versions.
const entry = /<script type="module" src="([^"]+)"/.exec(fs.readFileSync("index.html","utf8"))[1];
const assetVersion = new URL(entry,"https://parrot.invalid/").searchParams.get("v");
assert(assetVersion && /^[0-9]+[.][0-9]+$/.test(assetVersion),"A release asset version is required");
for(const file of files("js").filter(f=>f.endsWith(".js"))){
 const source=fs.readFileSync(file,"utf8");
 for(const [,ref] of source.matchAll(/(?:from\s+|import\()"([.]{1,2}\/[^"]+)"/g)){
  assert.equal(new URL(ref,"https://parrot.invalid/").searchParams.get("v"),assetVersion,file+": unversioned module import");
  assert(ALLOWED_PUBLIC_ASSETS.has(path.relative(root,path.resolve(path.dirname(file),ref.split("?")[0])).split(path.sep).join("/")),file+": unpublished import "+ref);
  assert(fs.existsSync(path.resolve(path.dirname(file),ref.split("?")[0])),file+": missing import "+ref);
 }
}
for(const file of ["index.html","privacy.html","404.html"]){
 const html=fs.readFileSync(file,"utf8"),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,`${file}: duplicate IDs`);
 for(const [,ref] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)){
  if(ref.startsWith("#")){assert(ids.includes(ref.slice(1)),`${file}: missing ${ref}`);continue;}
  if(/^[a-z]+:/i.test(ref))continue;
  if(/\.(?:js|css)(?:[?]|$)/.test(ref))assert.equal(new URL(ref,"https://parrot.invalid/").searchParams.get("v"),assetVersion,file+": unversioned asset "+ref);
  const target=ref.split(/[?#]/)[0].replace(/^\//,"")||"index.html";assert(ALLOWED_PUBLIC_ASSETS.has(target),file+": unpublished "+target);assert(fs.existsSync(target),`${file}: missing ${ref}`);
 }
 for(const [,raw]of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(raw);
 assert(!/fonts\.googleapis|fonts\.gstatic/.test(html),"External font request remains");
}
const html=fs.readFileSync("index.html","utf8");assert(/<form[^>]+method="post"[^>]+action="\/api\/pilots"/.test(html));assert(/<fieldset id="pilotFields" disabled>/.test(html));
assert(!/localStorage|\/api\/overrides/.test(fs.readFileSync("js/ui/studio-evaluator.js","utf8")),"Approval must be a local, in-memory demo");
console.log(`Source checks passed: ${count} scripts, 3 HTML pages, assets, IDs, metadata, and safe form defaults.`);
