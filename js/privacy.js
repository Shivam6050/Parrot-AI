const email = document.getElementById("privacyContact");
fetch("/api/config", {credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(config=>{
  document.getElementById("controllerName").textContent=config.controllerName;
  if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contactEmail)){email.textContent=config.contactEmail;email.href=`mailto:${config.contactEmail}`;}
  if(Number.isInteger(config.retentionDays))document.getElementById("retentionDays").textContent=String(config.retentionDays);
}).catch(()=>{ /* The server defaults are also rendered as usable text below. */ });
