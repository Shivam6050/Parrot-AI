'use strict';
const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const url=(require('./origin.cjs')+'/?preview=guide');
async function check(b,width){
 const p=await b.newPage({viewport:{width,height:width<600?844:900},hasTouch:width<600,reducedMotion:'no-preference'});
 const engine=b.browserType().name();
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(5400);
 const get=s=>p.locator(s).first();
 const use=s=>width<600?get(s).tap():get(s).click();
 const see=s=>get(s).waitFor({state:'visible'});
 const gone=s=>get(s).waitFor({state:'hidden'});
 const bird='#airborne',guide='#guideList';
 const go=y=>p.evaluate(n=>scrollTo({top:n,behavior:'instant'}),y);
 const waitTop=id=>p.waitForFunction(id=>Math.abs(document.getElementById(id).getBoundingClientRect().top)<130,id);
 const nav=async id=>{
  if(width<940)await use('.toggle');
  await use('#nav [href="#'+id+'"]');
  await see('#'+id+' h1');
 };
 try{
  await p.goto(url);
  await p.evaluate(()=>document.fonts.ready);
  if(width<940){
   await use('.toggle');await see('.menuArt');
   await p.mouse.click(5,230);await gone('#nav');
   assert.equal(await get('.toggle').getAttribute('aria-expanded'),'false');
  }
  for(const [name,dest,total] of [['schools','translation',7],['you','practicePlan',6],['approach','roleplay',7]]){
   // Observe only the incoming view. Scrolling the old sticky menu into
   // position can briefly put its own bird in flight before navigation.
   await p.evaluate(name=>{
     window.arrived=false;
     const bird=document.getElementById('airborne');
     const watch=new MutationObserver(()=>{
       if(location.hash==='#'+name && !document.getElementById(name).hidden &&
          !bird.hasAttribute('hidden') && document.body.classList.contains('inFlight')){
         window.arrived=true;watch.disconnect();
       }
     });
     watch.observe(bird,{attributes:true,attributeFilter:['hidden','style']});
   },name);
   await nav(name);
   const trigger='#'+name+' .chapterCopy .guideTrigger';
   await p.waitForFunction(()=>window.arrived);
   await gone(bird);
   await see('#'+name+' .guideBird');
   await use(trigger);await see(guide);
   assert.equal(await p.locator('#guideList a').count(),total);
   assert.equal(await get('#guideList [aria-current]').getAttribute('href'),'#'+name);
   await p.keyboard.press('End');
   assert(await get('#guideList a:last-child:focus').count());
   await p.keyboard.press('Escape');await gone(guide);
   assert(await get(trigger+':focus').count());
   await use(trigger);
   if(engine==='chromium'&&name==='schools'){
    await p.evaluate(()=>Promise.all(document.getElementById('guideList').getAnimations().map(a=>a.finished)));
    await p.evaluate(require('axe-core').source);
    const issues=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]));
    assert.deepEqual(issues,[]);
   }
   await use(guide+' a[href="#'+dest+'"]');await gone(guide);
   await p.waitForURL(url+'#'+dest);
   await waitTop(dest);await see(bird);
   await p.waitForTimeout(350);
   const control='#'+dest+' .guideTrigger';
   await use(control);await see(guide);
   assert.equal(await get('#guideList [aria-current]').getAttribute('href'),'#'+dest);
   await use('.guideHead button');await gone(bird);
   assert.equal(await get('#pauseFlight').getAttribute('aria-pressed'),'true');
   await use('.guideHead button');await see(bird);
   await p.keyboard.press('Escape');
   const before=await get(bird).getAttribute('style');
   await p.evaluate(()=>scrollBy({top:310,behavior:'instant'}));await p.waitForTimeout(140);
   assert.notEqual(await get(bird).getAttribute('style'),before);
   await go(1e6);await gone(bird);
   await see('#'+name+' .perch');
  }
  await p.emulateMedia({reducedMotion:'reduce'});await go(640);
  await gone(bird);await gone('#pauseFlight');
  await nav('schools');await gone(bird);
  await use('#schools .chapterCopy .guideTrigger');
  assert(await get('.guideHead button').isHidden());
  await use('#guideList [href="#lesson"]');await waitTop('lesson');await gone(bird);
  await nav('you');await use('#you .chapterCopy .guideTrigger');
  await use('#guideList [href="#practicePlan"]');await waitTop('practicePlan');
  const field=get('#routineGoal');
  await field.focus();await p.keyboard.press('ArrowDown');
  if(await field.evaluate(e=>CSS.supports('selector(:open)')&&e.matches(':open')))await p.keyboard.press('Enter');
  await field.selectOption({index:3});
  assert.match(await get('#habitSentence').innerText(),/writing/);
  if(engine==='chromium'){
   await use('#routineGoal');await see('#routineGoal option');
   await p.getByRole('option',{name:'Reading for meaning'}).click();
   assert.match(await get('#habitSentence').innerText(),/reading/);
  }
  await p.emulateMedia({reducedMotion:'no-preference'});
  await see(bird);
  await use('#you #practicePlan .guideTrigger');await see(guide);
  await use('#guideList [href="#you"]');await p.waitForFunction(()=>scrollY===0);
  await gone(bird);
  await use('header .brand');await see('#home h1');
  await go(900);await see(bird);
  assert.deepEqual(errors,[]);
  console.log(engine,width,'guide, keyboard, selection, pause, landing and home flight passed');
 }finally{await p.close()}
}
(async()=>{
 const server=process.env.USE_PREVIEW==='1'?null:require('../scripts/preview.cjs')();
 try{
  for(const type of [chromium,webkit,firefox]){
   const b=await type.launch();
   try{for(const width of [390,1440])try{await check(b,width)}catch(e){console.error(type.name(),width,e);process.exitCode=1}}
   finally{await b.close()}
  }
 }finally{server?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
