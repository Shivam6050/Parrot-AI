const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch();
try{
const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))});
await p.goto((require('./origin.cjs')+'/'));
await p.setDefaultTimeout(5000)
const go=async y=>{await p.evaluate(n=>scrollTo({top:n,behavior:'instant'}),y);await p.waitForTimeout(100)};
for(const width of [1440,390,768,320]){
 await p.setViewportSize({width,height:width>940?900:844});
 await go(0)
 const last=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight)
 const covered=[],sizes=[];
 for(let i=1;i<=32;i++){
  await go(last*i/32);
  const o=await p.evaluate(()=>{
   const box=t=>t.getBoundingClientRect(),bird=document.querySelector('#airborne'),q=box(bird),x=q.x+q.width*.4,y=q.y+q.height*.48;
   const covered=[...document.querySelectorAll('a,button,input,summary,.intro p,.intro h1,.student blockquote')].filter(el=>{const r=box(el);return r.height&&x>r.left&&x<r.right&&y>r.top&&y<r.bottom}).map(el=>el.textContent.trim().slice(0,24));
   return [Math.round(q.width),Math.round(q.x),Math.round(q.y),covered,document.querySelector('#nearWing').getAttribute('transform'),box(document.querySelector('header')).top,document.documentElement.scrollWidth]});
  if(o[3].length&&o[0])covered.push([i,o.slice(0,4)]);
  sizes.push(o[0]);assert.equal(o[5],0);assert(o[6]<=width+1);
  if(i===1||i===2)await p.screenshot({path:'review/fly-'+width+'-'+i+'.jpg',quality:86});
 }
 assert(new Set(sizes).size>4);console.log(width,'flight widths',sizes.join(','),'overlap samples',JSON.stringify(covered));
}
await p.setViewportSize({width:1280,height:850});await go(650);
assert(await p.locator('#airborne').isVisible());await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);assert(!await p.locator('#airborne').isVisible());
await p.click('nav a[href="#how"]');
await p.locator('#stage-0').focus();await p.keyboard.press('ArrowLeft');assert.equal(await p.locator('#stage-4').getAttribute('aria-selected'),'true');
await p.click('#nextStep');assert.equal(await p.locator('#stage-0').getAttribute('aria-selected'),'true');
await p.click('#stage-3');assert.equal(await p.locator('#cards [role=tabpanel][data-position="0"] h3').innerText(),'Reassess the skill');
await p.click('#autoStep');await p.waitForTimeout(5550);assert.equal(await p.locator('#stage-4').getAttribute('aria-selected'),'true');await p.click('#autoStep');
await p.click('.actions [data-sample]');await p.click('.compareHead button');assert(await p.locator('.attempts.plain').count());await p.keyboard.press('Escape');
assert.equal(errors.length,0,JSON.stringify(errors.slice(0,3)));console.log('Flight, sticky header, reduced motion, five-step loop, keyboard, playback, highlights passed.')
}finally{await b.close()}})()
