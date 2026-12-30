'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,firefox}=require('playwright');
const axe=require('axe-core');
const fs=require('node:fs');
const origin=(require('./origin.cjs')+'');
const errors=[];
const failures=[];
async function inspect(page,title) {
  await page.evaluate(axe.source);
  const issues=await page.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
  if(issues.length) errors.push([title,issues]);
}
async function fits(page,title) {
  const widths=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],.paper,.choices,.switch,.actions,.bar,.record,.player,.playLinks,.listening,fieldset,.intro')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>[el.tagName,el.className,el.scrollWidth,el.clientWidth]));
  if(widths.length) errors.push([title,widths]);
}
async function exercise(engine,width,height) {
 const browser=await engine.launch();
 const title=engine.name()+' '+width+'x'+height;
 try{
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<=440});
  page.setDefaultTimeout(8000);
  page.on('pageerror',e=>errors.push([title,e.message]));
  page.on('requestfailed',req=>{if(!req.failure()?.errorText?.includes('ABORT')) errors.push([title,'request failed',req.url(),req.failure()?.errorText]);});
  page.on('console',msg=>{if(msg.type()==='error' && !/Failed to load resource|server responded|NS_ERROR/.test(msg.text()))errors.push([title,msg.text().slice(0,160)]);});
  await page.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();errors.push(['external request',route.request().url()]);return route.abort();});
  const L=selector=>page.locator(selector);
  const click=selector=>L(selector).click();
  const scan=engine===chromium && (width===390||width===1440);
  await page.goto(origin);
  await page.evaluate(async()=>{await document.fonts.ready;await document.fonts.load('italic 400 32px Newsreader')});
  assert.equal(await L('.toggle').isVisible(),width<=940);
  await fits(page,title);
  if(scan)await inspect(page,title);
  if(width<=940){
    await click('.toggle');
    assert(await L('nav').isVisible());
    await page.keyboard.press('Escape');
    assert(!await L('nav').isVisible());
    await click('.toggle');
  }
  await click('nav a[href="#how"]');
  await page.waitForURL('**/#how');
  await click('#transcript');
  assert.match(await L('#words').innerText(),/bookmark/);
  await click('#transcript');
  for(const who of ['Zoya','Neel','Mahi','Arun','Ira']){
    await click('#next');
    assert((await L('#who').innerText()).toLowerCase().includes(who.toLowerCase()));
    assert((await L('#fullAnswer').textContent()).includes(await L('#excerpt').textContent()));
    await fits(page,title+' '+who+' reading');
  }
  await click('#previous');
  await click('#startSample');
  assert.equal(await L('#student').innerText(),'Arun');
  await click('#next');
  await click('.listen');
  await page.waitForFunction(()=>!document.querySelector('#words').hidden || document.querySelector('.listen').getAttribute('aria-label')==='Stop reading');
  if(await L('.listen span').isVisible())await click('.listen');
  await click('.actions [data-sample]');
  assert.match(await L('#reportTitle').innerText(),/Ira/);
  await page.keyboard.press('Escape');
  await click('.actions a');
  await page.waitForURL('**/#classroom');
  for(const [i,name] of ['Ira','Zoya','Neel','Mahi','Arun'].entries()){
    await L('.skillrow [data-activity="'+i+'"]').click();
    await L('.choices button').nth(i).click();
    assert.equal(await L('#student').innerText(),name);
    const mark=await L('#answer mark').innerText();
    await click('.switch button:last-child');
    assert.notEqual(await L('#answer mark').innerText(),mark);
    const standard=await L('#answer').innerText();
    await click('#choose');
    await fits(page,title+' goals');
    if(scan && !i)await inspect(page,title+' goals');
    await click('.goals button:last-child');
    const other=await L('#answer').innerText();
    assert.notEqual(other,standard);
    await click('[data-report]');
    assert.equal(await L('#summary blockquote').last().innerText(),other);
    if(engine===chromium && width===1440) {
      const print=await page.pdf({format:'A4'});
      assert.equal(print.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
    }
    await click('#report .x');
    await click('#choose');
    await click('.goals button:first-child');
    assert.equal(await L('#answer').innerText(),standard);
    await fits(page,title+' '+name);
    await click('[data-report]');
    assert.match(await L('#reportTitle').innerText(),new RegExp(name));
    assert.equal(await L('#summary mark').count(),2);
    await fits(page,title+' report');
    if(scan && !i) await inspect(page,title+' report');
    if(engine===chromium && width===1440){
      const pdf=await page.pdf({format:'A4',path:'review/'+name+'.pdf'});
      const count=pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
      if(count!==1) errors.push([name,'A4 page count',count]);
    }
    await click('#report .x');
    await click('.switch button:first-child');
    assert.equal(await L('#answer mark').innerText(),mark);
  }
  for(const q of await L('#faq summary').all()){await q.click();assert(await q.evaluate(el=>el.parentElement.open));}
  await click('header [data-request]');
  await L('form').waitFor({state:'visible'});
  assert.match(await L('#mode').innerText(),/Preview only/);
  if(scan)await inspect(page,title+' request');
  await fits(page,title+' enquiry');
  await click('form button');
  assert(await L('form:invalid').count());
  await L('[name=school]').fill('Fictional School');
  await L('[name=name]').fill('Demo Educator');
  await L('[name=email]').fill('demo@example.org');
  await click('form button');
  assert.match(await L('#error').innerText(),/grade level/);
  await L('[name=grades]').first().check();
  // WebKit injects a temporary inline style during Playwright screenshots.
  if(engine!==webkit)await page.screenshot({path:'review/enquiry-'+engine.name()+'-'+width+'.png'});
  const sent=page.waitForResponse('**/api/enquiries');
  await click('form button');
  const response=await sent;
  assert(response.ok(),String(response.status())+' '+await response.text());
  await L('form').waitFor({state:'hidden'});
  assert.match(await L('#mode').innerText(),/Preview complete/);
  await page.keyboard.press('Escape');
  if(scan) {
    let tries=0,stored;
    await page.route('**/api/enquiries',async route=>{
      if(route.request().method()==='GET')return route.fulfill({json:{mode:'live'}});
      const req=route.request().postDataJSON();
      if(!stored)stored=req.requestId;
      if(req.requestId!==stored)errors.push('unstable ID');
      tries++;
      if(tries===1)return route.fulfill({status:503,json:{error:'unavailable'}});
      if(tries===2)return route.fulfill({status:429,headers:{'Retry-After':'1'},json:{error:'rate'}});
      return route.fulfill({json:{ok:true,ref:'PAI-'+stored.replaceAll('-','').toUpperCase(),requestId:stored,preview:false}});
    });
    await click('#contact a');
    await L('[name=school]').fill('Fictional College');
    await L('[name=name]').fill('Demo User');
    await L('[name=email]').fill('demo@example.org');
    await L('[name=grades]').last().check();
    await click('form button');
    await L('#error').filter({hasText:'confirm'}).waitFor();
    await click('form button');
    await L('#error').filter({hasText:'wait'}).waitFor();
    await page.waitForTimeout(1050);
    await click('form button');
    await L('#mode').filter({hasText:'PAI-'+stored.replaceAll('-','').toUpperCase()}).waitFor();
    assert.equal(tries,3);
    await click('#request .x');
    await page.route('**/api/enquiries',route=>route.fulfill({json:{mode:'off'}}));
    await click('#contact a');
    await L('#mode').filter({hasText:'email us'}).waitFor();
    assert(!await L('form').isVisible());
    await click('#request .x');
  }
  await page.goto(origin+'/privacy.html');
  await page.evaluate(()=>document.fonts.ready);
  await fits(page,title+' privacy');
  if(scan)await inspect(page,title+' privacy');
  assert.equal((await page.goto(origin+'/missing')).status(),404);
  await page.evaluate(()=>document.fonts.ready);
  await click('a.btn');
  await page.waitForURL(origin+'/');
  await page.evaluate(()=>document.fonts.ready);
  console.log('Completed',title);
 }catch(e){failures.push([title,e.message.slice(0,450),e.stack.split('\n').find(s=>s.includes('browser.cjs'))]);}
 finally {await browser.close();}
}
(async()=>{
 fs.mkdirSync('review',{recursive:true});
 const server=process.env.USE_PREVIEW==='1'?null:require('../scripts/preview.cjs')();
 try{
  const config=await (await fetch(origin+'/api/enquiries')).json();
  assert.equal(config.mode,'preview','Tests require preview mode');
  for(const engine of [chromium,firefox,webkit]){
    for(const [w,h] of [[1440,960],[390,844]])await exercise(engine,w,h);
  }
  for(const [w,h] of [[320,640],[768,1024],[1024,768]])await exercise(chromium,w,h);
  if(failures.length||errors.length){
    console.error(JSON.stringify({failures,errors},null,2));
    process.exitCode=1;
  } else console.log('All browser checks passed.');
 }finally{server?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
