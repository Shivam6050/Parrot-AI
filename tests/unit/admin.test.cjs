const {test}=require("node:test");
const assert=require("node:assert/strict");
const path=require("node:path");
const {destination,outputPath,csvCell}=require("../../scripts/check-leads");
test("admin credentials only target configured production or local origins",()=>{
 const live="https://parrot-ai-mu.vercel.app";
 assert.equal(destination(["--live"],{}),live);
 assert.equal(destination([],{}),"http://127.0.0.1:4173");
 for(const url of ["https://example.org",live+"/x",live+"?p=1",live+".example.org","http://localhost:8000"]) {
   assert.throws(()=>destination(["--live"],{PARROT_LIVE_URL:url}));
 }
 assert.throws(()=>destination(["--url","https://example.org"],{}));
});
test("private exports require explicit consent, exclude the checkout and escape spreadsheet formulas",()=>{
 assert.throws(()=>outputPath(["--csv"]));
 assert.throws(()=>outputPath(["--csv","--include-personal-data","--output",path.resolve("test.csv")]));
 assert.equal(csvCell("  =1+1"),"\"'  =1+1\"");
 assert.equal(csvCell("\n@demo"),"\"' @demo\"");
 assert.equal(csvCell('a,"b"'),'"a,""b"""');
});
