'use strict';
const {spawn}=require('node:child_process'), {once}=require('node:events');
const fs=require('node:fs');
(async()=>{
  fs.mkdirSync('review',{recursive:true});
  const server=require('./preview.cjs')(0);
  try{
    await once(server,'listening');
    const env={...process.env,USE_PREVIEW:'1',PARROT_TEST_PORT:String(server.address().port)};
    for(const suite of ['library','dist','release','browser','pages','guide','lab','layout','motion','flight','reports','journey']){
      console.log('Checking',suite);
      const child=spawn(process.execPath,['tests/'+suite+'.cjs'],{stdio:'inherit',env});
      if((await once(child,'exit'))[0]!==0)throw Error(suite+' failed');
    }
  }finally{server.closeAllConnections();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
