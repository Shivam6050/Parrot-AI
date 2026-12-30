'use strict';
const fs = require('node:fs'), path = require('node:path');
const {createHash} = require('node:crypto');
const {ALLOWED_PUBLIC_ASSETS} = require('../api/_server/router');
const base='https://parrot-ai-mu.vercel.app';
const pages={
 home:['Parrot Lab | Communication skills for schools and individuals','Explore a sample classroom, try a private reflection and see how Parrot Lab turns five communication skills into a personal practice plan.','share.jpg'],
 schools:['For Schools | Parrot Lab','Explore a classroom lesson, a student report and a proposed one-class communication pilot.','schools.jpg'],
 you:['For You | Parrot Lab','Try a private reflection and make a daily communication practice plan that fits your life.','you.jpg'],
 approach:['Our Approach | Parrot Lab','Explore the thinking behind a conversation and discover how a teaching prompt can change a learner’s next step.','approach.jpg']
};
const output='dist';
function write(file,body){
 const dest=path.join(output,file);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.writeFileSync(dest,body);
}
function version(html){
 return html.replace(/"(\/(?:css|js)\/[\w.-]+)"/g,(_,ref)=>{
  const id=createHash('sha256').update(fs.readFileSync(ref.slice(1))).digest('hex').slice(0,12);
  return '"'+ref+'?v='+id+'"';
 });
}
function render(view){
 const [title,description,art]=pages[view];
 const url=base+(view==='home'?'/':'/'+view);
 const extra=[
  '<link rel="canonical" href="'+url+'">',
  '<meta property="og:url" content="'+url+'">',
  '<meta property="og:site_name" content="Parrot Lab">',
  '<meta property="og:image" content="'+base+'/assets/'+art+'">',
  '<meta property="og:image:alt" content="'+title+'">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<meta name="twitter:image" content="'+base+'/assets/'+art+'">'
 ];
 if(process.env.VERCEL_ENV!=='production')extra.push('<meta name="robots" content="noindex,nofollow">');
 return version(fs.readFileSync('index.html','utf8')
  .replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
  .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+/, '$1'+description)
  .replace(/<meta property="og:description".*?>/,'<meta property="og:description" content="'+description+'">')
  .replace(/<meta property="og:title".*?>/,'<meta property="og:title" content="'+title+'">')
  .replace('</head>',extra.join('\n')+'\n</head>')
  .replace('<body id="top">','<body id="top" data-page="'+view+'" data-home-title="'+pages.home[0]+'">'));
}
for(const file of ALLOWED_PUBLIC_ASSETS){
 if(file==='index.html')continue;
 const contents=fs.readFileSync(file);
 write(file,file.endsWith('.html')?version(contents.toString()):contents);
}
for(const view of Object.keys(pages))write(view==='home'?'index.html':view+'/index.html',render(view));
console.log('Parrot Lab built four views with local assets and versioned CSS and JS.');
