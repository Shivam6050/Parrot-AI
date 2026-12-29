const {test}=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),crypto=require("node:crypto");
const {validateLead,fingerprint,refFor}=require("../../api/_server/lead-service");
function fixture(){let rows=[],triggers=[],notifications=[],failMail=false,locked=false,flushes=0,sheetName="Production";const props={WEBHOOK_SECRET:"s".repeat(48),RETENTION_DAYS:"90",NOTIFY_EMAIL:"admin@example.org"};
 const sheet={appendRow(row){assert(locked);rows.push([...row]);},setFrozenRows(){},getLastRow(){return rows.length},getRange(row,col,height,width){return {getValues(){return Array.from({length:height},(_,i)=>Array.from({length:width},(_,j)=>rows[row-1+i]?.[col-1+j]??""));},setValues(values){assert(locked);values.forEach((r,i)=>r.forEach((v,j)=>rows[row-1+i][col-1+j]=v));}}},deleteRows(row,count){assert(locked);rows.splice(row-1,count)},deleteRow(row){assert(locked);rows.splice(row-1,1);}};
 let hasSheet=false;const ss={getSheetByName(){return hasSheet?sheet:null},insertSheet(){hasSheet=true;return sheet},getId(){return "private-test"},getName(){return sheetName},getUrl(){return "https://docs.google.com/spreadsheets/d/private-test"}};
 const ctx={console:{error(){},warn(){},log(){}},Utilities:{getUuid(){return crypto.randomUUID()},DigestAlgorithm:{SHA_256:"sha256"},Charset:{UTF_8:"utf8"},computeDigest(_,s){return [...crypto.createHash("sha256").update(s).digest()]},newBlob(s){return {getBytes(){return Buffer.from(s)}}}},ContentService:{MimeType:{JSON:"json"},createTextOutput(text){return {text,getContent(){return text},setMimeType(){return this}}}},PropertiesService:{getScriptProperties(){return {getProperty(k){return props[k]??null},getProperties(){return {...props}},setProperties(values){Object.assign(props,values)},setProperty(k,v){props[k]=v},deleteProperty(k){delete props[k]}}}},SpreadsheetApp:{getActiveSpreadsheet(){return ss},openById(){return ss},flush(){flushes++}},LockService:{getScriptLock(){return {tryLock(){assert(!locked);locked=true;return true},releaseLock(){locked=false}}}},ScriptApp:{getProjectTriggers(){return triggers},newTrigger(name){return {timeBased(){return this},everyHours(){return this},create(){const id=crypto.randomUUID(),trigger={getUniqueId(){return id},getHandlerFunction(){return name}};triggers.push(trigger);return trigger}}},deleteTrigger(trigger){triggers=triggers.filter(t=>t!==trigger)}},MailApp:{sendEmail(data){assert(!locked);if(failMail)throw Error("mail quota");notifications.push(data)}}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync("scripts/google-sheets-webhook.gs","utf8"),ctx);
 function invoke(data){return JSON.parse(ctx.doPost({postData:{contents:JSON.stringify({protocol:2,secret:props.WEBHOOK_SECRET,retentionDays:90,...data})}}).text);}
 function payload(extra={}){const b=validateLead({requestId:crypto.randomUUID(),schoolName:"Synthetic School",schoolLocation:"Test City, India",contactName:"Audit Coordinator",contactEmail:"audit@example.org",divisions:["Middle (Grades 6–8)"],curriculum:"CBSE / ICSE",cohortSize:"60–150 students (Single grade)",pilotGoals:"Test",...extra});return {action:"submit",pilot:{...b,refCode:refFor(b.requestId),createdAt:new Date().toISOString()},fingerprint:fingerprint(b),clientKey:"a".repeat(64)};}
 return {ctx,rows,props,notifications,invoke,payload,setName(value){sheetName=value},prepareRestore(){sheetName="Parrot AI restore drill - disposable";triggers=[];delete props.WEBHOOK_SECRET;delete props.NOTIFY_EMAIL;},get triggerCount(){return triggers.length},setFailMail(v){failMail=v},get flushes(){return flushes}};
}
test("receiver refuses absent/incorrect secret and an incompatible version",()=>{const f=fixture();assert.equal(f.invoke({action:"health",secret:"wrong"}).code,"UNAUTHORIZED");assert.equal(f.invoke({action:"health",protocol:1}).code,"CONFIGURATION_MISMATCH");});
test("receiver stays unavailable until maintenance and schema are installed",()=>{const f=fixture();assert(!f.invoke({action:"health"}).ok);f.ctx.installMaintenance();const r=f.invoke({action:"health"});assert(r.ok&&r.durable&&r.maintenanceReady);assert.equal(r.retentionDays,90);});
test("acknowledgement follows a flushed sheet row, and retries are idempotent",()=>{const f=fixture();f.ctx.installMaintenance();const p=f.payload(),a=f.invoke(p);assert(a.ok&&a.durable);assert.equal(f.rows.length,2);assert(f.flushes>0);const b=f.invoke(p);assert.equal(f.rows.length,2);assert.equal(b.createdAt,a.createdAt);assert.equal(b.refCode,a.refCode);assert.equal(f.notifications.length,0);});
test("same request identifier with a different fingerprint cannot overwrite contact details",()=>{const f=fixture();f.ctx.installMaintenance();const p=f.payload();f.invoke(p);assert.equal(f.invoke({...p,fingerprint:"b".repeat(64)}).code,"IDEMPOTENCY_CONFLICT");assert.equal(f.rows.length,2);});
test("shared rate quota survives separate invocations",()=>{const f=fixture();f.ctx.installMaintenance();for(let i=0;i<10;i++)assert(f.invoke(f.payload()).ok);assert.equal(f.invoke(f.payload()).code,"RATE_LIMITED");assert.equal(f.rows.length,11);});
test("CSV formulas are neutralized before writing to Google Sheets",()=>{const f=fixture();f.ctx.installMaintenance();f.invoke(f.payload({schoolName:"=IMPORTXML(\"test\")"}));assert(f.rows[1][6].startsWith("'="));});
test("retention cleanup deletes expired PII and admin list excludes it",()=>{const f=fixture();f.ctx.installMaintenance();f.invoke(f.payload());f.rows[1][3]=new Date(Date.now()-1000).toISOString();const r=f.invoke({action:"list"});assert.equal(r.pilots.length,0);assert.equal(f.rows.length,1);});
test("notification failures preserve the saved lead and schedule a retry",()=>{const f=fixture();f.ctx.installMaintenance();f.invoke(f.payload());f.setFailMail(true);f.ctx.maintainLeads();assert.equal(f.rows.length,2);assert.equal(f.rows[1][14],"pending");assert.equal(f.rows[1][15],1);f.setFailMail(false);f.rows[1][16]=new Date(Date.now()-1000).toISOString();f.ctx.maintainLeads();assert.equal(f.rows[1][14],"sent");assert.equal(f.notifications.length,1);assert(!f.notifications[0].body.includes("audit@example.org"));});
test("operator-only deletion removes a verified reference and is not a public operation",()=>{const f=fixture();f.ctx.installMaintenance();const p=f.payload();f.invoke(p);assert.equal(f.invoke({action:"delete",refCode:p.pilot.refCode}).code,"UNKNOWN_ACTION");assert.equal(f.ctx.deleteEnquiryByReference(p.pilot.refCode),1);assert.equal(f.rows.length,1);});

function restoreFixture(){const f=fixture();f.ctx.installMaintenance();f.invoke(f.payload({requestId:"435885b1-73c6-4fd2-80ea-a3ebd30b2773",schoolName:"Synthetic Deployment Test School"}));f.rows[1][14]="sent";f.rows[1][15]=1;f.prepareRestore();vm.runInContext(fs.readFileSync("scripts/verify-restored-receiver.gs","utf8"),f.ctx);return f;}
test("restore drill checks receipt, conflicts, retention and deletion while preserving the recovered record",()=>{const f=restoreFixture(),row=JSON.stringify(f.rows[1]),props={...f.props};const r=f.ctx.verifyRestoredReceiver();assert.equal(r.status,"PASS");for(const k of ["readiness","originalReceipt","noDuplicate","conflictRejected","expiredRemoved","deletionApplied","notificationStatePreserved","temporaryConfigurationRemoved"])assert.equal(r[k],true,k);assert.equal(r.httpTransportTested,false);assert.equal(JSON.stringify(f.rows[1]),row);assert.equal(f.rows.length,2);assert.equal(f.triggerCount,0);assert.deepEqual(f.props,props);assert.equal(f.notifications.length,0);});
test("restore drill refuses the production-named spreadsheet before any change",()=>{const f=restoreFixture();f.setName("Production");const before=JSON.stringify(f.rows);assert.throws(()=>f.ctx.verifyRestoredReceiver(),/disposable/);assert.equal(JSON.stringify(f.rows),before);assert.equal(f.triggerCount,0);assert(!f.props.WEBHOOK_SECRET);});
test("restore drill refuses configured projects before replacing credentials",()=>{const f=restoreFixture();f.props.WEBHOOK_SECRET="existing-secret";const before={...f.props};assert.throws(()=>f.ctx.verifyRestoredReceiver(),/project is configured/);assert.deepEqual(f.props,before);assert.equal(f.triggerCount,0);});
test("restore drill cleans temporary settings and its trigger on invalid restored schema",()=>{const f=restoreFixture();f.rows[0][1]="bad-header";const before={...f.props};assert.throws(()=>f.ctx.verifyRestoredReceiver(),/schema/);assert.deepEqual(f.props,before);assert.equal(f.triggerCount,0);});
test("restore drill refuses to revive an expired recovered fixture and cleans temporary settings",()=>{const f=restoreFixture();f.rows[1][3]=new Date(Date.now()-1000).toISOString();const before={...f.props};assert.throws(()=>f.ctx.verifyRestoredReceiver(),/has expired/);assert.deepEqual(f.props,before);assert.equal(f.triggerCount,0);assert.equal(f.notifications.length,0);});

test("restore cleanup re-fetches the created trigger by ID instead of using its creation handle",()=>{const f=restoreFixture(),create=f.ctx.ScriptApp.newTrigger,remove=f.ctx.ScriptApp.deleteTrigger,handles=new Set();f.ctx.ScriptApp.newTrigger=name=>{const builder=create(name),originalCreate=builder.create;builder.create=()=>{const registered=originalCreate(),handle={getUniqueId:()=>registered.getUniqueId()};handles.add(handle);return handle};return builder};f.ctx.ScriptApp.deleteTrigger=trigger=>{assert(!handles.has(trigger),"creation handle must not be used for deletion");remove(trigger)};assert.equal(f.ctx.verifyRestoredReceiver().status,"PASS");assert.equal(f.triggerCount,0);assert(!f.props.WEBHOOK_SECRET);});
test("restore cleanup reports the original failure and still clears all temporary properties if trigger deletion fails",()=>{const f=restoreFixture(),before={...f.props};f.rows[0][1]="bad-header";f.ctx.ScriptApp.deleteTrigger=()=>{throw Error("cleanup unavailable")};assert.throws(()=>f.ctx.verifyRestoredReceiver(),/schema.*trigger cleanup: cleanup unavailable/);assert.deepEqual(f.props,before);assert.equal(f.triggerCount,1);assert.equal(f.notifications.length,0);});
test("readiness checks inbox, maintenance freshness and queue",()=>{
 const f=fixture();f.ctx.installMaintenance();
 const healthy=()=>f.invoke({action:"health"}).maintenanceHealthy;
 assert.equal(healthy(),false);
 f.ctx.maintainLeads();assert(healthy());
 f.invoke(f.payload());f.rows[1][14]="needs_attention";assert(!healthy());
 f.rows[1][14]="pending";f.rows[1][2]=new Date(Date.now()-4*3600000).toISOString();assert(!healthy());
 f.ctx.maintainLeads();assert(healthy());
 f.props.LAST_MAINTENANCE_MS="1";assert(!healthy());
 f.ctx.maintainLeads();delete f.props.NOTIFY_EMAIL;assert(!healthy());
});
test("maintenance repairs expiry, deletes contiguous expired rows and clears old network keys",()=>{
 const f=fixture();f.ctx.installMaintenance();
 for(let i=0;i<4;i++)f.invoke(f.payload());
 for(const [i,age] of [[1,91],[2,92],[3,2]]){f.rows[i][2]=new Date(Date.now()-age*86400000).toISOString();f.rows[i][3]="broken";}
 f.ctx.maintainLeads();assert.equal(f.rows.length,3);
 assert.equal(Date.parse(f.rows[1][3])-Date.parse(f.rows[1][2]),90*86400000);
 assert.equal(f.rows[1][5],"");assert(f.rows[2][5]);
});
test("a concurrent maintenance run cannot duplicate leased mail or block a new submission",()=>{
 const f=fixture();f.ctx.installMaintenance();f.invoke(f.payload());
 let calls=0;
 f.ctx.MailApp.sendEmail=()=>{calls++;if(calls===1){f.ctx.maintainLeads();assert(f.invoke(f.payload()).ok)}};
 f.ctx.maintainLeads();assert.equal(calls,1);assert.equal(f.rows[1][14],"sent");assert.equal(f.rows[2][14],"pending");
});
test("daily window and recent list truncation are explicit",()=>{
 const f=fixture();f.ctx.installMaintenance();
 for(let i=0;i<26;i++) assert(f.invoke({...f.payload(),clientKey:i.toString(16).padStart(64,"0")}).ok);
 const page=f.invoke({action:"list"});assert(page.hasMore);assert.equal(page.pilots.length,25);
 const now=Date.now(),rows=Array.from({length:200},()=>[null,null,new Date(now-20000).toISOString()]);
 const limited=f.ctx.quota(rows,"client",now);assert.equal(limited.scope,"daily");assert.equal(limited.retryAfter,86380);
});
