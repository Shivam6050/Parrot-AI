'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=require('./origin.cjs')+'/';
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1440]){
   const mobile=width<940;
   const p=await browser.newPage({viewport:{width,height:mobile?844:940},hasTouch:mobile,reducedMotion:'reduce'});
   p.setDefaultTimeout(5500);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base);
   await p.keyboard.press('Tab');
   assert(await p.evaluate(()=>document.elementFromPoint(36,26).closest('.skip')!==null));
   await p.goto(base+'#schools');
   await p.evaluate(()=>document.fonts.ready);
   await p.evaluate(()=>scrollTo(0,1920));
   await p.waitForTimeout(180);
   // Locator clicks scroll sticky elements into the middle of the viewport.
   const box=await p.locator((mobile?'#quickPages':'#nav')+' [href="#you"]').boundingBox();
   await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
   await p.waitForSelector('#you-title');
   await p.goBack();
   await p.waitForFunction(()=>Math.abs(scrollY-1920)<10);
   await p.goto(base+'?example=arun-1-3#classroom');
   await p.selectOption('#supportLevel','4');
   await p.click('#workbook .btn');
   assert.match(await p.innerText('#reportTitle'),/Arun/);
   assert.match(await p.innerText('.reportSupport'),/Independent on a new task/);
   const pdf=await p.pdf({format:'A4',printBackground:true});
   assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
   await p.keyboard.press('Escape');
   await p.goto(base+'#you');
   await p.click('#you [data-write]');
   await p.locator('#notebook textarea').first().fill('Fictional note');
   await p.mouse.click(1,1);
   assert.equal(await p.locator('#notebook textarea').first().inputValue(),'Fictional note');
   await p.click('#finishNotes');
   await p.waitForFunction(()=>!document.querySelector('#notebook textarea').value);
   await p.route('**/js/classroom.js*',r=>r.abort());
   await p.goto(base+'#you');
   await p.reload();
   assert(await p.isVisible('#loopFallback'));
   await p.click('#you [data-write]');
   assert(await p.isVisible('#notebook'));
   assert.deepEqual(errors,[]);
   await p.close();
   console.log('Audit regression checks passed',width);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
