'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const width of [1440,390,320,768]){
  const page=await b.newPage({viewport:{width,height:width>800?960:844},reducedMotion:'reduce',hasTouch:width<500});
  page.setDefaultTimeout(5000);
  const errors=[],questions=new Set();
  async function accessibility(){
   if(width!==1440&&width!==390)return;
   if(!await page.evaluate(()=>!!window.axe))await page.evaluate(require('axe-core').source);
   const issues=await page.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   assert.deepEqual(issues,[]);
  }
  page.on('pageerror',e=>errors.push(e.message));
  const l=s=>page.locator(s),click=s=>l(s).click(),txt=s=>l(s).innerText();
  const capture=async(name,sel='#journey')=>{if(width===390||width===1440)await l(sel).screenshot({path:'review/'+name+'-'+width+'.jpg',quality:92})};
  await page.goto((require('./origin.cjs')+'/?preview=journeys'));
  const fits=async()=>assert.deepEqual(await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('.stageActions,.pathNav,.planNote,.planBody,.skillSheet,.choices,.actions,.folio,.pathNav button')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText.slice(0,25)])),[]);
  await fits();
  await capture('journey','.sky');
  await click('.actions a');
  const students=['Ira','Zoya','Neel','Mahi','Arun'];
  for(const [index,name] of students.entries()){
   await click('.skillrow [data-activity="'+index+'"]');
   assert.equal(await txt('#student'),name);
   assert.equal(await l('#profileStrip dt').count(),5);
   assert((await txt('#profileStrip .priority dt')).startsWith(await txt('.choices button[aria-pressed=true] small')));
   await fits();
   if(!index)await capture('assessment','#classroom');
   const initial=await txt('#answer');
   await click('#advance');
   const first=await txt('.planBody h3');
   for(const branch of [0,1]){
    if(branch){
     await click('[data-milestone="1"]');await click('#workbook .link');await l('.goals button').nth(1).click();
     assert.notEqual(await txt('.planBody h3'),first);
    }
    await fits();
    assert.equal(await l('.planBody input:checked').count(),0);
    await l('.planBody label').first().click();
    assert.match(await txt('.planBody small'),/^1 of 2/);
    if(!index&&!branch){await capture('personal-plan');await accessibility();}
    await l('.planBody label').last().click();
    assert.equal(await l('.planBody progress').getAttribute('value'),'2');
    await click('#workbook .btn');
    const after=await txt('#answer');
    assert.notEqual(after,initial);
    assert(!after.includes('undefined'));
    await fits();
    await click('#advance');
    assert.equal(await l('#supportLevel option').count(),6);
    questions.add(await txt('.planNote > h3 + p'));
    const goal=await txt('.planBody h3');
    assert.equal(await l('.planBody input:checked').count(),0);
    await fits();
    if(!index&&!branch){await capture('updated-plan');await accessibility();}
    await click('#workbook .btn');
    assert((await txt('#reportTitle')).includes(name));
    assert((await txt('#summary .takeaway h3')).toLowerCase().includes(goal.toLowerCase()));
    assert.equal(await l('#summary dt').count(),5);
    assert.equal(await l('#summary mark').count(),2);
    assert.equal(await l('#summary blockquote').last().innerText(),after);
    await fits();
    await page.keyboard.press('Escape');
    await click('[data-milestone="1"]');
    assert.equal(await l('.planBody input:checked').count(),2);
   }
  }
  assert.equal(questions.size,10);
  assert.deepEqual(errors,[]);
  console.log(width,'all ten personal paths and reports passed');
  await page.close();
 }
 } finally {await b.close()}
})();
