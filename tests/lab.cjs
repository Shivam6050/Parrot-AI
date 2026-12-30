const {chromium,firefox,webkit}=require('playwright'),assert=require('node:assert/strict'),axe=require('axe-core');
const origin=(require('./origin.cjs')+'');
const secret='PRIVATE-FICTIONAL-REFLECTION';
(async()=>{
assert.equal((await (await fetch(origin+'/api/enquiries')).json()).mode,'preview');
for(const engine of [chromium,firefox,webkit]){
 const b=await engine.launch();try{
 for(const width of engine===chromium?[390,1440,320,768,1024]:[390,1440]){
  const p=await b.newPage({viewport:{width,height:width===320?640:880},reducedMotion:'reduce',hasTouch:width<=390});
  p.setDefaultTimeout(8000);
  const issues=[],l=s=>p.locator(s),click=s=>l(s).click();
  p.on('pageerror',e=>issues.push(e.message));
  await p.route('**/*',r=>{
   if(!r.request().url().startsWith(origin+'/')||[r.request().url(),r.request().postData()].join('').includes(secret)){issues.push('unexpected request');return r.abort()}
   return r.continue();
  });
  const scan=async()=>{
   if(engine!==chromium||![390,1440].includes(width))return;
   if(!await p.evaluate(()=>!!window.axe))await p.evaluate(axe.source);
   const list=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
   if(list.length)issues.push(list);
  };
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.fieldbook,.labModes,.exercise,.scene,.sceneText,#discovery,.possibilities,dialog[open]')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.className||e.id||e.tagName)),[]);
  await p.goto(origin+'/#lab');
  await p.evaluate(()=>document.fonts.ready);
  const outcomes=new Set();
  for(let i=0;i<3;i++){
   await l('#scenario').selectOption(String(i));
   assert.equal(await p.textContent('#discovery'),'');
   assert.equal(await l('.possibilities [aria-pressed=true]').count(),0);
   for(const button of await l('.possibilities button').all()){
    await button.click();outcomes.add(await p.textContent('#discovery blockquote'));await fits();
   }
  }
  assert.equal(outcomes.size,9);await scan();
  for(const group of ['read','think']){
   await click('[data-lab='+group+']');const prompts=new Set();
   for(let i=0;i<4;i++){
    await l('#scenario').selectOption(String(i));prompts.add(await p.textContent('#discovery blockquote'));await fits();
    if(group==='read'&&i===1){assert(await p.isVisible('[lang=hi]'));await scan()}
   }
   assert.equal(prompts.size,4);
  }
  await click('#reflect');await fits();await scan();
  for(const area of await l('#notebook textarea').all())await area.fill(secret);
  await click('#clearNotes');
  const cleared=async()=>assert.deepEqual(await l('#notebook textarea').evaluateAll(a=>a.map(t=>t.value)),['','','','']);
  await cleared();await l('#notebook textarea').first().fill(secret);
  await p.keyboard.press('Escape');await l('#notebook').waitFor({state:'hidden'});await p.waitForTimeout(80);await cleared();
  assert.equal(await p.evaluate(()=>document.activeElement.id),'reflect');
  await click('#reflect');await click('#finishNotes');await click('[data-lab=talk]');
  assert.equal(await p.textContent('#discovery'),'');
  await click('.actions [data-sample]');assert(!(await p.innerText('#summary')).includes(secret));assert(await p.isVisible('#summary .family'));
  await click('#report .x');
  await click('[data-milestone="3"]');
  const options=new Set();
  for(let i=0;i<5;i++){
   await l('#supportLevel').selectOption(String(i));
   options.add(await p.textContent('.support output'));await fits();
  }
  assert.equal(options.size,5);
  await click('.choices button[data-activity="2"]');await click('[data-milestone="3"]');
  assert.equal(await l('#supportLevel').inputValue(),'');
  await click('.choices button[data-activity="0"]');await click('[data-milestone="3"]');
  assert.equal(await l('#supportLevel').inputValue(),'4');
  await click('header [data-request]');await l('#request form').waitFor({state:'visible'});await click('#request .x');
  assert.deepEqual(issues,[]);await p.close();
  console.log(engine.name(),width,'Lab choices, isolation, layout and keyboard passed');
 }
 }finally{await b.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1});
