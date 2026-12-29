const {test,expect}=require("@playwright/test");const AxeBuilder=require("@axe-core/playwright").default;
const publicConfig={enquiriesEnabled:true,contactEmail:"60shivam50@gmail.com",controllerName:"Parrot AI",retentionDays:90};
async function config(page,enabled=true){await page.route("**/api/config",r=>r.fulfill({json:{...publicConfig,enquiriesEnabled:enabled}}));}
async function fill(page){await page.locator("#schoolName").fill("Synthetic Browser Test School");await page.locator('[name="divisions"]').nth(1).check();await page.locator("#contactName").fill("Audit Coordinator");await page.locator("#contactEmail").fill("audit@example.org");}
async function openPreview(page) {
  const errors=[];page.on("pageerror",e=>errors.push(e.message));await config(page);await page.goto("/");await expect(page.locator("html")).toHaveClass(/js-ready/);return errors;
}
test("all four activity previews work without runtime errors",async({page})=>{
 const errors=await openPreview(page);
 for(const [mode,title]of [["speaking","Topic Speaking"],["interview","1-on-1 Interview"],["gd","Group Discussion"],["reading","Reading & Writing"]]){await page.locator(`[data-studio-tab="${mode}"]`).click();await expect(page.locator("#studioCompTitle")).toContainText(title);}
 expect(errors).toEqual([]);
});
test("all five process steps support pointer and keyboard controls",async({page})=>{
 const errors=await openPreview(page);
 for(let i=0;i<5;i++){await page.locator("#orbitalNodesContainer [role=tab]").nth(i).click();await expect(page.locator("#orbitalStepCount")).toContainText(`0${i+1} / 05`);}
 await page.locator("#process-tab-4").press("Home");await expect(page.locator("#process-tab-0")).toBeFocused();await page.keyboard.press("End");await expect(page.locator("#process-tab-4")).toBeFocused();expect(errors).toEqual([]);
});
test("all eight skills and grade filters work",async({page})=>{
 const errors=await openPreview(page);
 for(let i=0;i<8;i++){await page.locator("#deckHeadingList [role=tab]").nth(i).click();await expect(page.locator("#deckIndexCounter")).toContainText(`0${i+1} of 08`);}
 for(const grade of ["primary","middle","senior","all"]){await page.locator(`[data-matrix="${grade}"]`).click();await expect(page.locator(`[data-matrix="${grade}"]`)).toHaveAttribute("aria-selected","true");}
 await page.locator("#skill-tab-7").press("Home");await expect(page.locator("#skill-tab-0")).toBeFocused();expect(errors).toEqual([]);
});
test("all stakeholder views show the matching panel",async({page})=>{
 const errors=await openPreview(page);for(const role of ["teacher","student","leader"]){await page.locator(`[data-role="${role}"]`).click();await expect(page.locator(`#rpanel-${role}`)).toBeVisible();}expect(errors).toEqual([]);
});
test("all report grades, modal isolation, and keyboard wrapping work",async({page})=>{
 const errors=await openPreview(page);await page.locator("#openSampleReportStudioBtn").click();
 for(const [grade,name]of [["primary","Aarav T."],["middle","Maya L."],["senior","Ananya R."]]){await page.locator(`[data-report-grade="${grade}"]`).click();await expect(page.locator("#reportStudentName")).toHaveText(name);expect(await page.locator("#reportSkillsGrid > *").count()).toBe(8);}
 await expect(page.locator("main")).toHaveAttribute("inert","");await page.locator("#bookFromReportBtn").focus();await page.keyboard.press("Tab");await expect(page.locator('[data-report-grade="senior"]')).toBeFocused();await page.keyboard.press("Escape");await expect(page.locator("#sampleReportModal")).toBeHidden();expect(errors).toEqual([]);
});
test("demo approval does not write to an API or browser persistent storage",async({page})=>{const writes=[];page.on("request",r=>{if(r.method()==="POST")writes.push(r.url())});await page.goto("/");await page.locator("#reviewDemo summary").click();await page.locator("#studioApproveBtn").click();await expect(page.locator("#studioApproveStatus")).toContainText("Not saved");expect(writes).toEqual([]);expect(await page.evaluate(()=>localStorage.length)).toBe(0);await page.reload();await expect(page.locator("#studioApproveBtn")).toHaveText("Try demo approval");});
test("form validation focuses first error and missing grade selection",async({page})=>{await config(page);await page.goto("/");await expect(page.locator("#submitPilotBtn")).toBeEnabled();await page.locator("#submitPilotBtn").click();await expect(page.locator("#schoolName")).toBeFocused();await fill(page);await page.locator('input[name="divisions"]:checked').uncheck();await page.locator("#submitPilotBtn").click();await expect(page.locator('input[name="divisions"]').first()).toBeFocused();await expect(page.locator("#err-divisions")).toContainText("Select");});
test("only a matching server receipt shows success and repeated clicks reuse the request identifier",async({page})=>{const ids=[];await config(page);await page.route("**/api/pilots",async route=>{const data=route.request().postDataJSON();ids.push(data.requestId);await route.fulfill({status:201,json:{ok:true,pilot:{...data,location:data.schoolLocation,objectives:data.pilotGoals,createdAt:new Date().toISOString(),refCode:`PAI-${data.requestId.replace(/-/g,"").toUpperCase()}`}}});});await page.goto("/");await expect(page.locator("#submitPilotBtn")).toBeEnabled();await fill(page);await page.locator("#submitPilotBtn").click();await expect(page.locator("#receiptRefBadge")).toContainText("Received");await expect(page.locator("#pilotSubmitStatus")).toContainText("Enquiry received");await page.locator("#submitPilotBtn").click();await expect.poll(()=>ids.length).toBe(2);expect(ids[0]).toBe(ids[1]);await expect(page.locator("#pilotReceiptBox")).toBeVisible();await page.locator("#schoolName").fill("Changed school");await expect(page.locator("#pilotReceiptBox")).toBeHidden();await expect(page.locator("#receiptBriefText")).toBeEmpty();});
test("server failure preserves entries and never confirms receipt",async({page})=>{await config(page);await page.route("**/api/pilots",r=>r.fulfill({status:503,json:{ok:false,error:"Destination unavailable. Retry."}}));await page.goto("/");await expect(page.locator("#submitPilotBtn")).toBeEnabled();await fill(page);await page.locator("#submitPilotBtn").click();await expect(page.locator("#pilotSubmitStatus")).toContainText("Destination unavailable");await expect(page.locator("#pilotReceiptBox")).toBeHidden();await expect(page.locator("#contactEmail")).toHaveValue("audit@example.org");await expect(page.locator("#submitPilotBtn")).toBeEnabled();});
test("lost acknowledgement retains an unconfirmed draft and retry identifier",async({page})=>{const ids=[];await config(page);await page.route("**/api/pilots",async r=>{ids.push(r.request().postDataJSON().requestId);await r.abort("failed")});await page.goto("/");await expect(page.locator("#submitPilotBtn")).toBeEnabled();await fill(page);await page.locator("#submitPilotBtn").click();await expect(page.locator("#receiptRefBadge")).toContainText("Unconfirmed draft");await expect(page.locator("#receiptBriefText")).not.toContainText("Received:");await expect(page.locator("#receiptBriefText")).toContainText(ids[0]);await expect(page.locator("#emailReceiptLink")).toHaveAttribute("href",/^mailto:60shivam50@gmail.com/);await page.locator("#submitPilotBtn").click();await expect.poll(()=>ids.length).toBe(2);expect(ids[0]).toBe(ids[1]);await expect(page.locator("#pilotReceiptBox")).toBeVisible();await page.locator("#schoolName").fill("Changed school");await expect(page.locator("#pilotReceiptBox")).toBeHidden();await expect(page.locator("#receiptBriefText")).toBeEmpty();});
test("collection remains disabled when configuration is unavailable",async({page})=>{await config(page,false);await page.goto("/");await expect(page.locator("#submitPilotBtn")).toBeDisabled();await expect(page.locator("#pilotSubmitStatus")).toContainText("unavailable");await expect(page.locator('[data-contact-email]')).toHaveAttribute("href","mailto:60shivam50@gmail.com");});
test("JavaScript-disabled page has no enabled submission and keeps contact details out of the URL",async({browser})=>{const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto("http://127.0.0.1:4179/");await expect(page.locator("#submitPilotBtn")).toBeDisabled();await expect(page.locator("#pilotForm")).toHaveAttribute("method","post");await expect(page.locator(".form-fallback-note")).toBeVisible();expect(new URL(page.url()).search).toBe("");await context.close();});
test("motion can be paused and report print output retains fictional disclaimer",async({page})=>{await page.goto("/");await page.locator("#motionToggle").click();await expect(page.locator("html")).toHaveClass(/motion-paused/);await expect(page.locator("#motionToggle")).toHaveText("Resume motion");await page.locator("#openSampleReportStudioBtn").click();await page.emulateMedia({media:"print"});await expect(page.locator(".folio-note")).toBeVisible();await expect(page.locator(".folio-note")).toContainText("Fictional");});
test("reduced motion preference is respected",async({page})=>{await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");await expect(page.locator("#motionToggle")).toHaveAttribute("aria-pressed","true");expect(await page.locator(".comm-head-group").first().evaluate(el=>parseFloat(getComputedStyle(el).animationDuration))).toBeLessThan(0.01);});
test("mobile navigation, narrow layouts, privacy link, and native skill picker work",async({page})=>{await page.goto("/");for(const width of [320,375,768,1024,1440,1920,2560]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}))).toEqual({width,scroll:width});expect(await page.locator("#schoolName").evaluate(el=>el.getBoundingClientRect().right<=innerWidth)).toBe(true);}await page.setViewportSize({width:375,height:812});await page.locator("#mobileMenuBtn").click();await expect(page.locator("#mobileMenuBtn")).toHaveAttribute("aria-expanded","true");await page.locator("#drawerPilotLink").click();await expect(page.locator("#mobileMenuBtn")).toHaveAttribute("aria-expanded","false");await page.locator("#deckMobileSelect").selectOption("7");await expect(page.locator("#deckIndexCounter")).toHaveText("08 of 08");await page.goto("/privacy.html");await expect(page.locator("#privacyContact")).toHaveText("60shivam50@gmail.com");await expect(page.locator("#retentionDays")).toHaveText("90");});
test("automated accessibility checks pass for page, report modal, and privacy notice",async({page})=>{await config(page);await page.goto("/");await expect(page.locator("#submitPilotBtn")).toBeEnabled();await page.locator("#motionToggle").click();for(const step of ["page","report","privacy"]){if(step==="report")await page.locator("#openSampleReportStudioBtn").click();if(step==="privacy")await page.goto("/privacy.html");const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa"]).analyze();expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);}});

test("paused phone drawer remains visible, isolating content and focusing the form",async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await openPreview(page);
 await page.locator("#motionToggle").click();
 await page.locator("#mobileMenuBtn").click();
 await expect(page.locator("#primaryNav")).toHaveCSS("opacity","1");
 await expect(page.locator("main")).toHaveAttribute("inert","");
 await expect(page.locator("#mobileMenuBtn")).toHaveAccessibleName("Close menu");
 await page.locator("#drawerPilotLink").click();
 await expect(page.locator("#schoolName")).toBeFocused();
 await expect(page.locator("#schoolName")).toBeInViewport({ratio:1});
 await expect(page.locator("[name=divisions]:checked")).toHaveCount(0);
 await expect(page.locator("#curriculum")).toHaveValue("Not specified");
 await expect(page.locator("#cohortSize")).toHaveValue("Not specified");
 await expect(page.locator("#orbitalAutoBtn")).toBeDisabled();
 await page.keyboard.press("Control+k");
 await expect(page.locator("#cmdModal")).toHaveCSS("opacity","1");
 await page.keyboard.press("ArrowDown");
 await expect(page.getByRole("combobox",{name:"Search site navigation"})).toHaveAttribute("aria-activedescendant","cmd-option-1");
 await page.keyboard.press("Escape");
 await expect(page.locator("#schoolName")).toBeFocused();
 await page.locator("#heroReport").click();
 await expect(page.locator("#sampleReportModal")).toHaveCSS("opacity","1");
 for(const id of ["printSampleReportBtn","bookFromReportBtn","closeSampleReportBtn"]) await expect(page.locator("#"+id)).toBeInViewport({ratio:1});
 await page.locator("#bookFromReportBtn").click();
 await expect(page.locator("#schoolName")).toBeFocused();
});
test("restricted speech services do not prevent preview or enquiry",async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,"speechSynthesis",{get(){throw Error("restricted")}}));
 const errors=await openPreview(page);
 await expect(page.locator("#studioTraceBtn")).toBeDisabled();
 await expect(page.locator("#submitPilotBtn")).toBeEnabled();
 await page.locator("#heroReport").click();
 await expect(page.locator("#reportStudentName")).toHaveText("Maya L.");
 expect(errors).toEqual([]);
});
test("configuration recovery, optional details and server cooldown",async({page})=>{
 let count=0;
 await page.route("**/api/config",r=>++count===1?r.abort():r.fulfill({json:publicConfig}));
 await page.route("**/api/pilots",r=>r.fulfill({status:429,headers:{"Retry-After":"60"},json:{ok:false,error:"Daily limit reached."}}));
 await page.goto("/");
 await page.locator("#retryConfig").click();
 await fill(page);
 await page.locator(".moreFields summary").click();
 await page.locator("#curriculum").selectOption("Other");
 await page.locator("#cohortSize").selectOption("Under 30");
 await page.locator("#contactEmail").fill("a@school-.org");
 await page.locator("#submitPilotBtn").click();
 await expect(page.locator("#contactEmail")).toBeFocused();
 await page.locator("#contactEmail").fill("a@school.org");
 await page.locator("#submitPilotBtn").click();
 await expect(page.locator("#pilotSubmitStatus")).toContainText("Retry after");
 await expect(page.locator("#submitPilotBtn")).toBeDisabled();
 await expect(page.locator("#pilotReceiptBox")).toBeHidden();
});
test("an unavailable diagram module leaves summaries and core journeys usable",async({page})=>{
 await page.route("**/card-diagrams.js*",r=>r.abort());
 await openPreview(page);
 await expect(page.locator("#competencies.widget-unavailable .static-summary")).toBeVisible();
 await expect(page.locator("#how-it-works.widget-unavailable .static-summary")).toBeVisible();
 await expect(page.locator("#submitPilotBtn")).toBeEnabled();
 await page.locator("#heroReport").click();
 await expect(page.locator("#reportStudentName")).toHaveText("Maya L.");
});

test("phone skill choices stay synchronized with card, grade and example",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await openPreview(page);
 await page.locator("#motionToggle").click();
 await expect(page.locator("#deckHeadingList [role=tab]:visible")).toHaveCount(8);
 await page.locator("#grade-filter-senior").click();
 await page.locator("#skill-tab-5").click();
 await expect(page.locator("#skill-panel-5")).toHaveAttribute("aria-hidden","false");
 await expect(page.locator("#skill-panel-5 .dcard-label")).toContainText(/9/);
 await page.locator("#skill-panel-5 [data-inspect-comp]").click();
 await expect(page.locator("[data-studio-tab][aria-selected=true]")).toBeFocused();
 await expect(page.locator("#studioLevels")).toHaveAttribute("open","");
});
test("direct report preview, hotkey selection and simulated speech error",async({page})=>{
 await page.addInitScript(()=>{
   Object.defineProperty(window,"SpeechSynthesisUtterance",{value:class {constructor(text){this.text=text}}});
   Object.defineProperty(window,"speechSynthesis",{value:{cancel(){},speak(u){u.onstart();u.onerror()}}});
 });
 await page.goto("/#student-report");
 await expect(page.locator("#sampleReportModal")).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(page.locator("#heroReport")).toBeFocused();
 await page.locator("#studioTraceBtn").click();
 await expect(page.locator("#studioTraceLabel")).toHaveText("Read aloud");
 await page.keyboard.press("Control+k");
 await page.locator("#cmdInput").fill("school demo");
 await page.keyboard.press("Enter");
 await expect(page.locator(".form-shell")).toBeInViewport();
});

test("late diagram loading preserves a quick jump to the enquiry form",async({page})=>{
 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 await page.route("**/card-diagrams.js*",async route=>{
   await gate;
   await route.continue();
 });
 await config(page);
 try {
   await page.goto("/",{waitUntil:"domcontentloaded"});
   await expect(page.locator("#submitPilotBtn")).toBeEnabled();
   await page.keyboard.press("Control+k");
   await page.locator("#cmdInput").fill("school demo");
   await page.keyboard.press("Enter");
   await expect(page.locator("#schoolName")).toBeFocused();
   await expect(page.locator("#schoolName")).toBeInViewport({ratio:1});
 } finally { release(); }
 await expect(page.locator(".widget-ready")).toHaveCount(3);
 await expect(page.locator("#schoolName")).toBeInViewport({ratio:1});
 await expect(page.locator("#schoolName")).toBeFocused();
});
