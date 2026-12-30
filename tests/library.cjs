const {chromium,webkit,firefox}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const s=require('../scripts/preview.cjs')(0);await require('events').once(s,'listening');const base='http://127.0.0.1:'+s.address().port+'/';try{
for(const engine of [chromium,webkit,firefox]){
const b=await engine.launch();try{
const p=await b.newPage({reducedMotion:'reduce'});p.setDefaultTimeout(4800);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
for(const w of engine===chromium?[320,390,768,941,1440]:[390,1440]){
await p.setViewportSize({width:w,height:850});
for(const name of ['about','teachers','parents','pilot','method','resources','home']){
const res=await p.goto(base+(name==='home'?'':name+'.html'));assert([200,304].includes(res.status()));assert(await p.locator('main h1:visible').first().isVisible());
await p.evaluate(()=>document.fonts.ready);
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' '+w);
if(engine===chromium&&name==='pilot')await p.screenshot({path:'review/pilot'+w+'.jpg'});
}
await p.click('#stage-4');await p.click('#tryPhase');await p.click('.transfer summary');await p.click('.transfer button:last-of-type');assert.match(await p.innerText('.transfer'),/Next week/);
await p.click('#workbook .btn');assert.equal(await p.locator('.progressLine li').count(),3);
await p.keyboard.press('Escape');assert.deepEqual(errors,[]);console.log(engine.name(),w,'passed');
}
}finally{await b.close()}
}
}finally{s.closeAllConnections();s.close()}})().catch(e=>{console.error(e);process.exitCode=1})