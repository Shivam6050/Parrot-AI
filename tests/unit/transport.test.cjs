const {test}=require("node:test"),assert=require("node:assert/strict"),http=require("node:http");
const {loadConfig}=require("../../api/_server/config"),{createRequestHandler}=require("../../api/_server/router");
test("real HTTP transport returns structured errors, serves assets, and acknowledges only injected durable service",async()=>{
 const config=loadConfig({ENQUIRIES_ENABLED:"1",PUBLIC_ORIGIN:"https://school.example",LEAD_WEBHOOK_URL:"https://script.google.com/macros/s/test/exec",LEAD_WEBHOOK_SECRET:"s".repeat(48)});
 const service={async submit(p){return {...p,refCode:"PAI-"+p.requestId.replace(/-/g,"").toUpperCase(),createdAt:new Date().toISOString()}},async ready(){return true}};
 const server=http.createServer(createRequestHandler({config,service,log:{error(){}}}));await new Promise((r,j)=>{server.once("error",j);server.listen(0,"127.0.0.1",r)});const base=`http://127.0.0.1:${server.address().port}`,headers={"content-type":"application/json","x-parrot-client":"web-v1",origin:config.origin};
 try {
  for(const route of ["/","/privacy.html","/js/main.js","/css/10-accessibility.css"]){const r=await fetch(base+route);assert.equal(r.status,200);assert(r.headers.get("content-security-policy"));await r.arrayBuffer();}
  let r=await fetch(base+"/api/pilots",{method:"POST",headers,body:"{bad"});assert.equal(r.status,400);await r.arrayBuffer();
  r=await fetch(base+"/api/pilots",{method:"POST",headers,body:JSON.stringify({text:"é".repeat(5000)})});assert.equal(r.status,413);assert.equal((await r.json()).ok,false);
  const chunked=await new Promise((resolve,reject)=>{const q=http.request(base+"/api/pilots",{method:"POST",headers},response=>{let body="";response.on("data",c=>body+=c);response.on("end",()=>resolve({status:response.statusCode,body:JSON.parse(body)}))});q.on("error",reject);q.write('{"text":"');q.write("x".repeat(10000));q.end('"}');});assert.equal(chunked.status,413);assert.equal(chunked.body.ok,false);
  r=await fetch(base+"/api/pilots",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:"contactName=Test"});assert.equal(r.status,415);await r.arrayBuffer();
  r=await fetch(base+"/api/health",{method:"HEAD"});assert.equal((await r.arrayBuffer()).byteLength,0);
 } finally {server.closeAllConnections();await new Promise(r=>server.close(r));}
});
