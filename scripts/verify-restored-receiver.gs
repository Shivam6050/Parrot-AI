/** Run only in the disposable restored spreadsheet's bound Apps Script project.
 * Keep google-sheets-webhook.gs in that project as Code.gs and add this file.
 * This checks real Google Sheets services, not the public web-app HTTP transport.
 * It creates a temporary maintenance trigger and test credential, then removes them.
 * It sends no mail and never switches the production receiver to the restored file.
 */
function verifyRestoredReceiver() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss || !/^Parrot AI restore drill/.test(ss.getName())) throw Error('Open the disposable Parrot AI restore drill spreadsheet.');
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('WEBHOOK_SECRET') || props.getProperty('SPREADSHEET_ID') || props.getProperty('NOTIFY_EMAIL')) throw Error('This project is configured. Use the unconfigured bound project of the disposable restore copy; never clear production properties.');
  if (ScriptApp.getProjectTriggers().length) throw Error('The disposable project must have no installed triggers.');
  if (typeof doPost !== 'function' || typeof installMaintenance !== 'function') throw Error('Add the current google-sheets-webhook.gs receiver as Code.gs first.');
  const secret = Utilities.getUuid() + Utilities.getUuid();
  const propertyKeys = ['WEBHOOK_SECRET','SPREADSHEET_ID','RETENTION_DAYS','NOTIFY_EMAIL'];
  const original = props.getProperties();
  let result, temporaryTrigger, checkError;
  const check = (condition, message) => { if (!condition) throw Error(message); };
  try {
    props.setProperties({ WEBHOOK_SECRET: secret, SPREADSHEET_ID: ss.getId(), RETENTION_DAYS: '90', NOTIFY_EMAIL: '' });
    temporaryTrigger = ScriptApp.newTrigger('maintainLeads').timeBased().everyHours(1).create();
    installMaintenance();
    const invoke = data => JSON.parse(doPost({ postData: { contents: JSON.stringify(Object.assign({ protocol:2, secret:secret, retentionDays:90 }, data)) } }).getContent());
    const health = invoke({ action:'health' });
    check(health.ok && health.durable && health.maintenanceReady && health.retentionDays === 90, 'Restored receiver readiness failed.');
    const sheet = leadSheet(false);
    const requestId = '435885b1-73c6-4fd2-80ea-a3ebd30b2773';
    const matching = () => readRows(sheet).filter(r => String(r[0]) === requestId);
    check(matching().length === 1, 'Expected exactly one restored synthetic test record.');
    const row = matching()[0], before = JSON.stringify(row);
    check(row[6] === 'Synthetic Deployment Test School', 'The known synthetic fixture was not found.');
    check(Date.parse(row[3]) > Date.now(), 'The synthetic record has expired; prepare a new fixture instead of reviving it.');
    const pilot = { requestId:requestId,refCode:String(row[1]),schoolName:String(row[6]),location:String(row[7]),contactName:String(row[8]),contactEmail:String(row[9]),divisions:String(row[10]).split('; '),curriculum:String(row[11]),cohortSize:String(row[12]),objectives:String(row[13]) };
    const submission = { action:'submit',pilot:pilot,fingerprint:String(row[4]),clientKey:String(row[5]) };
    const receipt = invoke(submission);
    check(receipt.ok && receipt.durable && receipt.refCode === row[1] && receipt.createdAt === String(row[2]), 'Restored retry did not return the original receipt.');
    check(matching().length === 1 && JSON.stringify(matching()[0]) === before, 'Retry changed or duplicated the restored record.');
    const conflicting = Object.assign({}, submission, { fingerprint:(String(row[4])[0] === 'a' ? 'b' : 'a') + String(row[4]).slice(1) });
    check(invoke(conflicting).code === 'IDEMPOTENCY_CONFLICT', 'Changed retry was not rejected.');
    check(JSON.stringify(matching()[0]) === before, 'Conflicting retry changed the restored record.');
    const makeFixture = expired => {
      const copy = row.slice(), id = Utilities.getUuid().toLowerCase();
      copy[0]=id;copy[1]='PAI-'+id.replace(/-/g,'').toUpperCase();
      copy[2]=new Date(Date.now()-(expired?100:1)*86400000).toISOString();
      copy[3]=new Date(Date.now()+(expired?-1:89)*86400000).toISOString();
      copy[6]='Synthetic restore retention fixture';copy[8]='Synthetic fixture';copy[9]='restore-test@example.invalid';
      copy[14]='sent';copy[15]=0;copy[16]='';return copy;
    };
    const expired = makeFixture(true), deleted = makeFixture(false);
    withLeadLock(() => { sheet.appendRow(expired.map(safeCell)); sheet.appendRow(deleted.map(safeCell)); SpreadsheetApp.flush(); removeExpired(sheet,Date.now()); });
    check(!readRows(sheet).some(r=>r[0]===expired[0]), 'Expired restored fixture survived cleanup.');
    check(deleteEnquiryByReference(deleted[1]) === 1, 'Verified deletion-log fixture was not removed.');
    check(!readRows(sheet).some(r=>r[0]===deleted[0]), 'Deleted fixture remains after reconciliation.');
    check(matching().length===1 && JSON.stringify(matching()[0])===before, 'Retention reconciliation altered the valid restored record.');
    result = { status:'PASS',checkedAt:new Date().toISOString(),spreadsheet:ss.getUrl(),readiness:true,originalReceipt:true,noDuplicate:true,conflictRejected:true,expiredRemoved:true,deletionApplied:true,notificationStatePreserved:true,httpTransportTested:false };
  } catch (error) {
    checkError = error;
  } finally {
    const cleanupErrors = [];
    try {
      if (temporaryTrigger) {
        const id = temporaryTrigger.getUniqueId();
        const current = ScriptApp.getProjectTriggers().find(t=>t.getUniqueId()===id);
        if (current) ScriptApp.deleteTrigger(current);
      }
    } catch (error) { cleanupErrors.push('trigger cleanup: ' + error.message); }
    propertyKeys.forEach(key=>{
      try { if (Object.prototype.hasOwnProperty.call(original,key)) props.setProperty(key,original[key]); else props.deleteProperty(key); }
      catch (error) { cleanupErrors.push('property cleanup (' + key + '): ' + error.message); }
    });
    if (cleanupErrors.length) throw Error((checkError ? checkError.message + '; ' : '') + cleanupErrors.join('; '));
  }
  if (checkError) throw checkError;
  check(!temporaryTrigger || !ScriptApp.getProjectTriggers().some(t=>t.getUniqueId()===temporaryTrigger.getUniqueId()),'Temporary trigger cleanup failed.');
  result.temporaryConfigurationRemoved=true;
  console.log(JSON.stringify(result));
  return result;
}