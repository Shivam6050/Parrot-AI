'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const origin=(require('./origin.cjs')+'/');
(async()=>{
  fs.mkdirSync('review',{recursive:true});
  const browser=await chromium.launch();
  try{
    for(const js of [false,true]) {
      const page=await browser.newPage({javaScriptEnabled:js,reducedMotion:'reduce'});
      const response=await page.goto(origin);
      assert(response.headers()['content-security-policy'].includes("frame-ancestors 'none'"));
      for(const width of [320,360,375,391,414,430,480,568,640,760,761,768,820,940,941,960,1024,1120,1121,1170,1200,1280,1366,1536,1920,2560]){
        await page.setViewportSize({width,height:820});
        const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.equal(extra,0,'page overflow '+width+' js '+js);
        if(js){
          const covered=await page.evaluate(()=>['.listen','#transcript','.actions a','[data-sample]','header .btn'].filter(s=>{
            const el=document.querySelector(s),r=el.getBoundingClientRect();
            const x=r.left+r.width/2,y=r.top+r.height/2;
            return y<innerHeight && !el.contains(document.elementFromPoint(x,y));
          }));
          assert(!covered.length,'covered at '+width+' '+covered);
        }
      }
      if(!js) {
        assert(await page.locator('#exampleFallback blockquote').isVisible());
        assert((await page.locator('#contact a').getAttribute('href')).startsWith('mailto:'));
      }
      await page.close();
    }
    console.log('Responsive boundaries, no-JS fallback and pointer targets passed.');
  }finally{await browser.close();}
})();
