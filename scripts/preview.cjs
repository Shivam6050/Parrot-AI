'use strict';
const {createRequestHandler}=require('../api/_server/router');
const {loadConfig}=require('../api/_server/config');
module.exports=function start(port=4346){
 const config={...loadConfig({}),preview:true};
 return require('node:http').createServer(createRequestHandler({config})).listen(port,'127.0.0.1');
};
