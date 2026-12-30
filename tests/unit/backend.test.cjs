const {test}=require("node:test");const assert=require("node:assert/strict");const {Readable}=require("node:stream");
const {loadConfig}=require("../../api/_server/config");
const {createRequestHandler,readJsonBody}=require("../../api/_server/router");
const {createLeadService,validateLead,refFor,fingerprint,safeResultUrl}=require("../../api/_server/lead-service");
const env={NODE_ENV:"production",ENQUIRIES_ENABLED:"1",PUBLIC_ORIGIN:"https://school.example",LEAD_WEBHOOK_URL:"https://script.google.com/macros/s/deployment_123/exec",LEAD_WEBHOOK_SECRET:"s".repeat(48),ADMIN_TOKEN:"a".repeat(48)};
const config=loadConfig(env), quiet={error(){}};
function lead(extra={}){return {requestId:crypto.randomUUID(),schoolName:"Synthetic Audit School",schoolLocation:"Test City, India",contactName:"Audit Coordinator",contactEmail:"audit@example.org",divisions:["Middle (Grades 6–8)"],curriculum:"CBSE / ICSE",cohortSize:"60–150 students (Single grade)",pilotGoals:"School partnership enquiry",website:"",...extra};}
function reply(data,status=200,headers={}){return new Response(JSON.stringify({protocol:2,...data}),{status,headers});}
function fakeDestination(){const rows=new Map();return {rows,fetchImpl:async(url,options)=>{const b=JSON.parse(options.body);if(b.action==="health")return reply({ok:true,durable:true,retentionDays:90,maintenanceReady:true,maintenanceHealthy:true});if(b.action==="list")return reply({ok:true,pilots:[...rows.values()]});const prior=rows.get(b.pilot.requestId);if(prior&&prior.fingerprint!==b.fingerprint)return reply({ok:false,code:"IDEMPOTENCY_CONFLICT"});if(!prior)rows.set(b.pilot.requestId,{...b.pilot,fingerprint:b.fingerprint});return reply({ok:true,durable:true,refCode:b.pilot.refCode,createdAt:prior?.createdAt||b.pilot.createdAt});}};}
async function request(handler,url,method="GET",body,headers={}){const req={url,method,body,headers:{host:"school.example",origin:env.PUBLIC_ORIGIN,"content-type":"application/json","x-parrot-client":"web-v1",...headers},socket:{remoteAddress:"127.0.0.1"}};let done;const ended=new Promise(r=>done=r);const res={req,writeHead(status,headers){this.status=status;this.headers=headers;this.headersSent=true},end(data){this.data=data;this.writableEnded=true;done()}};await handler(req,res);await ended;return {status:res.status,headers:res.headers,body:typeof res.data==="string"?JSON.parse(res.data):res.data};}
function setup(options={}){const destination=fakeDestination();const service=createLeadService(config,{...destination,env,log:quiet,...options});return {...destination,service,handler:createRequestHandler({config,service,log:quiet})};}
test("collection fails closed without required configuration",()=>{const c=loadConfig({NODE_ENV:"production"});assert(!c.enabled);assert(c.issues.includes("LEAD_WEBHOOK_URL"));assert(!loadConfig({...env,LEAD_WEBHOOK_SECRET:"replace-with-a-strong-32-character-token"}).enabled);});
test("only an explicit Google Apps Script endpoint is allowed",()=>{for(const url of ["http://script.google.com/macros/s/id/exec","https://example.org/exec","https://127.0.0.1/exec","https://script.google.com.evil.org/macros/s/id/exec","https://script.google.com/macros/s/id/exec?secret=x"])assert(!loadConfig({...env,LEAD_WEBHOOK_URL:url}).enabled);});
test("health and readiness describe different guarantees",async()=>{const {handler}=setup();assert.equal((await request(handler,"/api/health")).body.status,"alive");assert.equal((await request(handler,"/api/ready")).status,200);const offline=createRequestHandler({config:loadConfig({NODE_ENV:"production"}),log:quiet});assert.equal((await request(offline,"/api/ready")).status,503);assert.equal((await request(offline,"/api/pilots","POST",lead())).status,503);});
test("configuration response contains public fields only",async()=>{const {handler}=setup();const r=await request(handler,"/api/config");assert.equal(r.body.contactEmail,"60shivam50@gmail.com");assert.equal(r.body.retentionDays,90);assert(!JSON.stringify(r.body).includes(config.webhookSecret));assert.match(r.headers["Cache-Control"],/no-store/);});
test("validated enquiry is acknowledged only after a durable write",async()=>{const {handler,rows}=setup();const body=lead();const r=await request(handler,"/api/pilots","POST",body);assert.equal(r.status,201);assert.equal(rows.size,1);assert.equal(r.body.pilot.refCode,refFor(body.requestId));});
test("retry across separate request handlers returns one durable record",async()=>{const d=fakeDestination();const service=createLeadService(config,{...d,env,log:quiet}),body=lead();for(let i=0;i<2;i++){const h=createRequestHandler({config,service,log:quiet});assert.equal((await request(h,"/api/pilots","POST",body)).status,201);}assert.equal(d.rows.size,1);});
test("reusing an identifier for changed details conflicts",async()=>{const {handler,rows}=setup();const b=lead();await request(handler,"/api/pilots","POST",b);assert.equal((await request(handler,"/api/pilots","POST",{...b,schoolName:"Different school"})).status,409);assert.equal(rows.size,1);});
for(const [name,fetchImpl]of [["HTTP error",async()=>reply({},503)],["negative application acknowledgement",async()=>reply({ok:false})],["unversioned acknowledgement",async()=>new Response('{"ok":true}')],["invalid JSON",async()=>new Response('login required')],["network error",async()=>{throw Error("network")}],["unverified redirect",async()=>new Response(null,{status:302,headers:{location:"https://example.org/login"}})]])test(`${name} never confirms an enquiry`,async()=>{const {handler}=setup({fetchImpl});assert.equal((await request(handler,"/api/pilots","POST",lead())).status,503);});
test("Google content redirect uses a bodyless GET to the exact result host",async()=>{const calls=[];const b=validateLead(lead());const svc=createLeadService(config,{env,log:quiet,fetchImpl:async(url,opts)=>{calls.push({url,opts});if(calls.length===1)return new Response(null,{status:302,headers:{location:"https://script.googleusercontent.com/macros/echo?user_content_key=result"}});return reply({ok:true,durable:true,refCode:refFor(b.requestId),createdAt:new Date().toISOString()});}});await svc.submit(b,{headers:{},socket:{remoteAddress:"127.0.0.1"}});assert.equal(calls[1].opts.method,"GET");assert.equal(calls[1].opts.body,undefined);assert(!JSON.stringify(calls[1]).includes(config.webhookSecret));});
test("shared destination rate limit becomes HTTP 429 with retry guidance",async()=>{const {handler}=setup({fetchImpl:async()=>reply({ok:false,code:"RATE_LIMITED"})});const r=await request(handler,"/api/pilots","POST",lead());assert.equal(r.status,429);assert.equal(r.headers["Retry-After"],"600");});
test("admin reads require a strong configured credential",async()=>{const {handler}=setup();assert.equal((await request(handler,"/api/pilots")).status,401);assert.equal((await request(handler,"/api/pilots","GET",undefined,{authorization:`Bearer ${config.adminToken}`})).status,200);});
test("student scoring, approvals, and snippet storage are retired",async()=>{const {handler}=setup();for(const url of ["/api/evaluate","/api/overrides","/api/evaluations/recent"])for(const method of ["GET","POST"])assert.equal((await request(handler,url,method,{})).status,410);});
test("cross-origin, missing header, and non-JSON submissions are rejected",async()=>{for(const headers of [{origin:"https://evil.example"},{origin:"http://school.example"},{origin:""},{"x-parrot-client":""},{"sec-fetch-site":"cross-site"},{"content-type":"application/x-www-form-urlencoded"}]){const {handler}=setup();assert([403,415].includes((await request(handler,"/api/pilots","POST",lead(),headers)).status));}});
test("invalid lengths, types, unknown fields, email, UUID, and selections fail validation",()=>{for(const extra of [{schoolName:"x".repeat(141)},{schoolName:{}},{contactEmail:"a..b@example.org"},{divisions:["unknown"]},{divisions:[]},{curriculum:"other"},{cohortSize:"other"},{pilotGoals:"x".repeat(1001)},{requestId:"PAI-1234"},{unexpected:"field"},{contactName:"<script>"}])assert.throws(()=>validateLead(lead(extra)));});
test("payload byte limits apply to object, string, buffer, and stream bodies",async()=>{const data={text:"é".repeat(5000)},raw=JSON.stringify(data);for(const body of [data,raw,Buffer.from(raw)])await assert.rejects(readJsonBody({body},8192),e=>e.status===413);const stream=Readable.from([Buffer.from(raw)]);stream.headers={};await assert.rejects(readJsonBody(stream,8192),e=>e.status===413);});
test("malformed and non-object JSON fail predictably",async()=>{for(const body of ["{bad","[]","null",'{"__proto__":{}}'])await assert.rejects(readJsonBody({body}),e=>e.status===400);});
test("references cover full UUIDs and stable fingerprints ignore transport metadata",()=>{const a=validateLead(lead()),b={...a,requestId:crypto.randomUUID()};assert.notEqual(refFor(a.requestId),refFor(b.requestId));assert.equal(fingerprint(a),fingerprint(b));assert(!safeResultUrl("https://script.googleusercontent.com.evil.org/macros/echo"));});
test("HEAD produces no API response body and source paths stay private",async()=>{const {handler}=setup();assert.equal((await request(handler,"/api/health","HEAD")).body,undefined);for(const url of ["/api/_server/config.js","/scripts/check-leads.js","/tests/unit/backend.test.cjs","/.env"])assert.equal((await request(handler,url)).status,404);});

test("readiness rejects unhealthy or legacy maintenance",async()=>{
 for(const maintenanceHealthy of [undefined,false]){
   const {handler}=setup({fetchImpl:async()=>reply({ok:true,durable:true,retentionDays:90,maintenanceReady:true,maintenanceHealthy})});
   assert.equal((await request(handler,"/api/ready")).status,503);
 }
});
test("daily throttling preserves the receiver deadline",async()=>{
 const {handler}=setup({fetchImpl:async()=>reply({ok:false,code:"RATE_LIMITED",scope:"daily",retryAfter:7301})});
 const r=await request(handler,"/api/pilots","POST",lead());
 assert.equal(r.headers["Retry-After"],"7301");
 assert.match(r.body.error,/daily/);
});
test("optional details, new cohort sizes and email syntax",()=>{
 for(const contactEmail of [".alice@example.org","alice.@example.org","a@-school.org","a@school-.org","a@school.-com.org"]) assert.throws(()=>validateLead(lead({contactEmail})));
 for(const cohortSize of ["Under 30","30–59","60–149","150–399","400 or more",undefined]) {
   assert.equal(validateLead(lead({schoolLocation:"",curriculum:"State board",cohortSize})).location,"Not specified");
 }
});

test('Parrot Lab routes all grades into the existing receiver, with one durable receipt',async()=>{
 const {handler,rows}=setup();
 const data={requestId:crypto.randomUUID(),school:'Demo School',name:'Test Contact',email:'demo@example.org',website:'',grades:['Pre-primary','1–5','6–8','9–12']};
 const call=(fields={},mode='live')=>request(handler,'/api/enquiries','POST',{...data,...fields},{'x-parrot-mode':mode});
 assert.equal((await request(handler,'/api/enquiries')).body.mode,'live');
 assert.equal((await call({},'preview')).status,409);
 assert.equal((await call({grades:['Other']})).status,422);
 assert.equal((await call({grades:[]})).status,422);
 assert.equal((await call({name:'...'})).status,422);
 assert.equal((await call({website:'honeypot'})).status,422);
 assert.equal((await call({unknown:true})).status,400);
 assert.equal(rows.size,0);
 const saved=await call();
 assert.equal(saved.status,201);
 assert.deepEqual(saved.body,{ok:true,ref:refFor(data.requestId),requestId:data.requestId,preview:false});
 assert.deepEqual((await call()).body,saved.body);
 assert.equal(rows.size,1);
 const submitted=JSON.stringify([...rows.values()]);
 assert.match(submitted,/Pre-primary/);
 assert.match(submitted,/Senior \(Grades 9–12\)/);
 assert.equal((await call({school:'Different School'})).status,409);
});
