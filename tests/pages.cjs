'use strict';
const {chromium,webkit,firefox}=require('playwright');
const assert=require('node:assert/strict');
const origin=(require('./origin.cjs')+'/?preview=pages');
const axe=require('axe-core');
async function exercise(browser,width){
 const p=await browser.newPage({viewport:{width,height:width<500?844:940},reducedMotion:'reduce',hasTouch:width<500});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',req=>{if(req.method()!=='GET'||!req.url().startsWith((require('./origin.cjs')+'/')))errors.push(req.url())});
 p.setDefaultTimeout(5200);
 const get=s=>p.locator(s).first();
 const use=async s=>width<500?get(s).tap():get(s).click();
 const see=async s=>get(s).waitFor({state:'visible'});
 const nav=async id=>{
   if(await get('.toggle').isVisible())await use('.toggle');
   await use('#nav [href="#'+id+'"]');
   await p.waitForURL(origin+'#'+id);
 };
 const inspect=async id=>{
  await see('#'+id+' h1');await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('main h1:visible').count(),1);
  assert.equal(await get('#nav a[aria-current="page"]').getAttribute('href'),'#'+id);
  assert.equal(await get('.toggle').getAttribute('aria-expanded'),'false');
  assert.equal(await p.title(),(await get('#nav a[aria-current] .navTitle').innerText())+' | Parrot Lab');
  assert(await get('#airborne').isHidden());
  assert(await get('#pauseFlight').isHidden());
  await p.waitForFunction(()=>scrollY===0);
  if(browser.browserType()===chromium){
   await p.evaluate(axe.source);
   const violations=await p.evaluate(async ()=>{
    return (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary])]);
   });
   if(violations.length)errors.push([id,width,violations]);
  }
 };
 async function pick(group,result,count){
  const buttons=p.locator('#'+group+' button');
  assert.equal(await buttons.count(),count);
  const results=new Set();
  for(let i=0;i<count;i++){
   await buttons.nth(i).click();
   assert.equal(await buttons.nth(i).getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator('#'+group+' [aria-pressed=true]').count(),1);
   results.add(await get('#'+result).innerText());
  }
  assert.equal(results.size,count);
  await buttons.last().focus();await p.keyboard.press('ArrowRight');
  assert.equal(await buttons.first().getAttribute('aria-pressed'),'true');
  await p.keyboard.press('End');
  assert.equal(await buttons.last().getAttribute('aria-pressed'),'true');
 }
 async function folds(id,n){
   const items=p.locator('#'+id+' .folds details');
   assert.equal(await items.count(),n);
   for(const d of await items.all()){
    if(await d.evaluate(e=>e.open))await d.locator('summary').click();
    await d.locator('summary').click();
    assert(await d.locator('p').first().isVisible());
    assert.equal(await d.evaluate(e=>e.parentElement.querySelectorAll('details[open]').length),1);
   }
 }
 try{
 await p.goto(origin);
 await nav('schools');await inspect('schools');
 await use('#schools [href="#lesson"]');await p.waitForURL(origin+'#lesson');
 await pick('depthPick','depthContent',4);
 await use('#depthPick button:nth-child(2)');await see('#depthContent [lang="hi"]');
 await folds('schools',5);
 await pick('languagePick','englishLine',3);
 assert.match(await p.innerText('#englishLine'),/morning/);
 await pick('helpPick','helpText',5);
 await use('#schools [data-sample]');await see('#report[open]');
 assert.match(await p.innerText('#reportTitle'),/Ira/);
 await use('#report .x');
 await use('#schools [data-request]');await see('#request form');
 assert.match(await p.innerText('#mode'),/Preview only/);
 await use('#request .x');
 await use('#schools a[href="#classroom"]');await see('#home #classroom');
 await p.waitForFunction(()=>Math.abs(document.getElementById('classroom').getBoundingClientRect().top)<140);
 await nav('you');await inspect('you');
 await use('#you [href="#reframe"]');await pick('mindPick','mindContent',4);
 const question=await get('#mindContent>div:last-child blockquote').innerText();
 await use('#you .nightPanel [data-write]');await see('#notebook[open]');
 assert.equal(await p.textContent('#notePrompt'),question);
 const area=get('#notebook textarea');
 await area.fill('fictional draft');await p.keyboard.press('Escape');
 await p.waitForFunction(()=>!document.querySelector('#notebook textarea').value);
 assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-write')),true);
 await use('#you [data-write]');await see('#notebook[open]');
 assert.equal(await area.inputValue(),'');await use('#finishNotes');
 const plans=await p.evaluate(()=>{
   const fields=['routineGoal','routineTime','routineLength'].map(id=>document.getElementById(id));
   const outputs=new Set();
   for(const goal of fields[0].options)for(const time of fields[1].options)for(const len of fields[2].options){
    [goal,time,len].forEach((o,i)=>fields[i].value=o.value);
    fields[2].dispatchEvent(new Event('change'));
    const text=document.querySelector('#habitSentence').textContent;
    if(text.includes(time.value)&&text.includes(len.value))outputs.add(text);
   }return outputs.size;
 });
 assert.equal(plans,48);await folds('you',7);
 assert.match(await p.getAttribute('.workshopEmail','href'),/^mailto:.*workshop/i);
 await nav('approach');await inspect('approach');
 await use('#approach [href="#exchange"]');await pick('lensPick','lensContent',4);await pick('chainPick','chainLine',8);
 await use('#approach [href="#roleplay"]');await folds('approach',8);
 // The reader has moved away from the original #roleplay anchor by now.
 // Capture their actual reading position just before the link navigates.
 await p.evaluate(()=>document.querySelector('#approach a[href="#schools"]').addEventListener('click',()=>{window.leftAt=scrollY},{once:true}));
 await use('#approach a[href="#schools"]');await see('#schools h1');
 await p.goBack();await see('#roleplay');
 await p.waitForFunction(()=>location.hash==='#roleplay' && window.leftAt>0 && Math.abs(scrollY-window.leftAt)<3);
 await p.goForward();await see('#schools h1');
 await use('header .brand');await see('#home h1');
 for(const id of ['reports','lab','faq','home']){await use('.walk a[href="#'+id+'"]');await p.waitForURL(origin+'#'+id);await see('#'+id)}
 await p.goto(origin+'#lensPick');await p.reload();await see('#lensPick');
 assert.equal(await get('#nav a[aria-current]').getAttribute('href'),'#approach');
 await nav('how');await see('#home #how');
 for(const [mode,i,tag,group,active] of [['read',2,'lesson','depthPick',2],['think',3,'reframe','mindPick',3],['talk',1,'exchange','lensPick',0]]){
  await use('.walk [href="#lab"]');await see('#lab');
  await use('[data-lab="'+mode+'"]');
  await get('#scenario').selectOption(String(i));
  await use('#continueLab');await see('#'+tag);
  assert.equal(await p.locator('#'+group+' button').nth(active).getAttribute('aria-pressed'),'true');
 }
 assert.deepEqual(errors,[]);
 console.log(browser.browserType().name(),width,'page navigation, lessons, plans, reflection, reports and history passed');
 }finally{await p.close()}
}
async function layouts(b){
 const p=await b.newPage({reducedMotion:'reduce'});
 p.setDefaultTimeout(5000);
 try{
 for(const width of [320,360,375,390,412,480,560,640,720,768,820,900,940,941,980,1024,1200,1366,1440,1920]){
  await p.setViewportSize({width,height:870});
  for(const id of ['schools','you','approach']){
   await p.goto(origin+'#'+id);await p.waitForSelector('#'+id+' h1');
   await p.evaluate(()=>document.fonts.ready);
   const over=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('header, .bar, .walk, [data-view]:not([hidden]) :is(h1,h2,blockquote,.chapterPick,button,.chapterCopy,.chapterActions,.routine,summary)')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className||e.tagName));
   assert.deepEqual(over,[],width+' '+id+' overflow '+over);
  }
 }console.log('Layouts passed at 20 widths per page');
 }finally{await p.close()}
 const fallback=await b.newPage({javaScriptEnabled:false,viewport:{width:375,height:810}});
 try{
  await fallback.goto(origin+'#schools');
  for(const id of ['schools','you','approach']){
   assert(await fallback.isVisible('#'+id+' h1'));
   assert(await fallback.isVisible('.walk [href="#'+id+'"]'));
  }
  assert.equal(await fallback.locator('.chapterPick:visible,[data-write]:visible,.routine:visible').count(),0);
  assert(await fallback.isVisible('#depthContent'));assert(await fallback.isVisible('#lensContent'));
  console.log('No-script examples passed');
 }finally{await fallback.close()}
}
(async()=>{
 const server=process.env.USE_PREVIEW==='1'?null:require('../scripts/preview.cjs')();
 let failed=false;
 try{
 const config=await (await fetch((require('./origin.cjs')+'/api/enquiries'))).json();
 assert.equal(config.mode,'preview','Page tests require the local demo');
 for(const type of [chromium,webkit,firefox]){
 const b=await type.launch();
 try{
 for(const w of [1440,390]){
   try{await exercise(b,w)}catch(e){console.error(type.name(),w,e);failed=true}
 }
 if(type===chromium)try{await layouts(b)}catch(e){console.error(e);failed=true}
 }finally{await b.close()}
 }
 }finally{server?.close()}
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
