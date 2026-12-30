'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      Object.defineProperty(window,'speechSynthesis',{value:{
        speak(u){u.onstart();u.onboundary({charIndex:40,charLength:5,name:'word'});},
        cancel(){window.didCancel=true;}
      }});
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
    });
    await page.goto((require('./origin.cjs')+'/'));
    await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)));
    await page.locator('.listen').click();
    assert(await page.locator('.sound.tracking').count());
    assert(Number(await page.locator('#elapsed').getAttribute('offset'))>0);
    await page.locator('.actions a').click();
    assert(await page.evaluate(()=>window.didCancel));
    await page.locator('#choose').click();
    await page.locator('.goals button:last-child').click();
    assert.match(await page.locator('#coaching').innerText(),/Explain how it would work/);
    await page.waitForFunction(()=>document.getAnimations().length===0);
    await page.locator('.paper').screenshot({path:'review/after-coaching.png'});
    await page.locator('.switch button:first-child').click();
    assert(!await page.locator('#coaching').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Motion, simulated word boundaries, speech cancellation and revised goal passed.');
  }finally{await browser.close();}
})();
