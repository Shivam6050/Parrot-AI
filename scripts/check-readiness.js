require("../api/_server/env");
const {loadConfig}=require("../api/_server/config");
const {createLeadService}=require("../api/_server/lead-service");
(async()=>{const config=loadConfig();if(!config.enabled){console.error("Not ready. Configure: "+config.issues.join(", "));process.exitCode=1;return;}await createLeadService(config).ready();console.log("Enquiry destination acknowledged durable storage, matching retention, and installed maintenance.");})().catch(()=>{console.error("Not ready: the Google Sheets receiver did not pass readiness. Inspect Apps Script configuration, version, permissions, and maintenance trigger.");process.exitCode=1});
