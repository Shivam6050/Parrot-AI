const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch();
try{
const p=await b.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
p.setDefaultTimeout(6000);
await p.goto((require('./origin.cjs')+'/'));
for(const [idx,who] of ['Ira','Zoya','Neel','Mahi','Arun'].entries()){
 await p.locator('.choices button').nth(idx).click();
 for(const g of [0,1]){
 await p.click('#choose');await p.locator('.goals button').nth(g).click();await p.click('[data-report]');
 assert.match(await p.innerText('#reportTitle'),new RegExp(who));
 assert.equal(await p.locator('#summary blockquote').last().innerText(),await p.innerText('#answer'));
 const pdf=await p.pdf({format:'A4',path:'review/'+who+(g?'-alternate':'')+'.pdf',printBackground:true});
 assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
 await p.keyboard.press('Escape');
 }}
console.log('All ten one-page reports verified');
await p.setViewportSize({width:390,height:844});
for(const id of ['classroom','how']){
 await p.click('.toggle');await p.click('nav [href="#'+id+'"]');
 await p.waitForTimeout(100);
 assert.equal(await p.locator('.toggle').getAttribute('aria-expanded'),'false');
 assert.equal(await p.getAttribute('nav a[aria-current]','href'),'#'+id);
 const top=await p.locator('#'+id+' h2:visible').first().evaluate(e=>e.getBoundingClientRect().top);assert(top>70&&top<320,id+' '+top)
}
await p.click('.toggle');await p.keyboard.press('End');assert.equal(await p.evaluate(()=>document.activeElement.hash),'#how');await p.keyboard.press('Escape');assert(await p.locator('.toggle:focus').count());
console.log('Navigation destinations and menu focus checked');
}finally{await b.close()}})()
