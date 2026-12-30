'use strict';
// Render the social cards from the same local typefaces and illustrations as the site.
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await b.newPage({viewport:{width:1200,height:630}});
 const embed=file=>'data:'+(file.endsWith('svg')?'image/svg+xml':'font/woff2')+';base64,'+fs.readFileSync('assets/'+file).toString('base64');
 for(const [id,art,label,line,em,sky] of [
 ['schools','morning','For Schools','They can read it.','Can they explain it?','#b3dfff'],
 ['you','dusk','For You','The voice you hear','most is your own.','#d2d9fa'],
 ['approach','noon','Our Approach','Find out why','before teaching how.','#bce7ef']]){
 await p.setContent('<style>@font-face{font-family:News;src:url('+embed('newsreader.woff2')+')}@font-face{font-family:News;font-style:italic;src:url('+embed('newsreader-italic.woff2')+')}body{color:#112e48;margin:0;padding:70px;background:linear-gradient(140deg,'+sky+',#fffaf0);height:630px;box-sizing:border-box}strong{font:38px News}p{font:600 20px Arial;text-transform:uppercase;letter-spacing:3px;margin-top:95px}h1{font:76px/1.11 News;margin:28px 0;letter-spacing:-3px}em{color:#21577c}aside{position:absolute;right:52px;top:102px;width:408px;height:430px;background:center bottom / cover url('+embed('tree-'+art+'.svg')+');border-radius:210px 210px 16px 16px;border:6px solid #fffdf8}img{position:absolute;width:192px;right:292px;top:66px}</style><strong>Parrot <em>Lab</em></strong><p>'+label+'</p><h1>'+line+'<br><em>'+em+'</em></h1><aside></aside><img src="'+embed('macaw.svg')+'">');
 await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:'assets/'+id+'.jpg',quality:88});
 }
 }finally{await b.close()}
})();
