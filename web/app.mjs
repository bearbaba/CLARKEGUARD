import {verifyBrowser,diffChecks,sealBrowser} from "./portable.mjs";
import {evaluateInventory} from "./evaluator.mjs";
import {makeInventory} from "./inventory.mjs";
import {PROFILE} from "./reference.mjs";
import {actionPlan} from "./remediation.mjs";
const $=id=>document.getElementById(id);
let current=null,other=null,serial=0,comparisonSerial=0;
const cell=(row,value,cls)=>{const c=document.createElement("td");c.textContent=value??"—";if(cls)c.className=cls;row.append(c);};
function render(){
 $("rows").replaceChildren();if(!current)return;
 const p=current.payload;$("verdict").textContent=p.decision;$("mode").textContent=(p.mode||"UNSPECIFIED")+" · "+p.profile;
 for(const s of ["PASS","FAIL","UNKNOWN","WARN"])$(s.toLowerCase()).textContent=p.checks.filter(c=>c.status===s).length;
 $("digest").textContent=current.sha256;$("export").disabled=false;
 $("actions-list").replaceChildren();
 for(const a of actionPlan(p.checks)){const li=document.createElement("li");li.textContent=a.status+" · "+a.id+" — "+a.action;$("actions-list").append(li);}
 if(!$("actions-list").children.length)$("actions-list").textContent="No unresolved checks in this report.";
 for(const c of p.checks.filter(c=>$("filter").value==="ALL"||c.status===$("filter").value)){
  const tr=document.createElement("tr");cell(tr,c.id);cell(tr,c.status,"status "+c.status);cell(tr,c.origin);cell(tr,c.detail);$("rows").append(tr);
 }
}
function reset(){$("export").disabled=true;$("actions-list").replaceChildren();current=null;other=null;$("rows").replaceChildren();for(const id of ["verdict","pass","fail","unknown","warn","digest"])$(id).textContent="—";$("mode").textContent="No report selected";$("changes").textContent="No comparison loaded.";}
async function load(get){
 const n=++serial;++comparisonSerial;reset();$("message").textContent="Verifying report…";
 try{const r=await get();if(!await verifyBrowser(r))throw Error("Invalid report or unsupported structure");if(n!==serial)return;current=r;render();$("message").textContent="Digest and report structure verified. Source claims are not independently attested.";}
 catch{if(n===serial){reset();$("message").textContent="Report rejected: invalid JSON, structure or SHA-256."}}
}
async function fileJSON(f){if(!f||f.size>2*1024*1024)throw Error("File limit");return JSON.parse(await f.text());}
async function sample(name){const r=await fetch("./samples/"+name+".json",{cache:"no-store"});if(!r.ok)throw Error("Unavailable");return r.json();}
$("pending").addEventListener("click",()=>load(()=>sample("pending")));$("ready").addEventListener("click",()=>load(()=>sample("ready")));
$("file").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)load(()=>fileJSON(f));});
$("filter").addEventListener("change",render);
$("other").addEventListener("change",async e=>{
 const f=e.target.files[0];e.target.value="";if(!f)return;const n=++comparisonSerial;other=null;
 if(!current){$("changes").textContent="Open a primary report first.";return;}
 try{const r=await fileJSON(f);if(!await verifyBrowser(r))throw Error("Invalid");if(n!==comparisonSerial)return;other=r;const d=diffChecks(current,other);$("changes").textContent=d.length?d.map(x=>x.id+": "+(x.before??"absent")+" → "+(x.after??"absent")+" | "+(x.originBefore??"—")+" → "+(x.originAfter??"—")).join("\n"):"No check status, provenance, criticality or interpretation differences.";}catch{if(n===comparisonSerial)$("changes").textContent="Comparison rejected: invalid report or different profile.";}
});
$("inventory-form").addEventListener("submit",e=>{
 e.preventDefault();
 const raw=Object.fromEntries(new FormData(e.target));let inventory;
 try{inventory=makeInventory(raw,PROFILE);$("inventory-message").textContent="Generated locally. Input values are self-reported, not live observations.";}
 catch{$("inventory-message").textContent="Invalid inventory input. Use nonnegative decimal values, whole CPU counts, and supported selections.";return;}
 load(()=>sealBrowser({schema:5,mode:"BROWSER_OPERATOR_DECLARATION",...evaluateInventory(inventory,PROFILE)}));
});
$("export").addEventListener("click",()=>{
 if(!current)return;const url=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)+"\n"],{type:"application/json"}));
 const link=document.createElement("a");link.href=url;link.download="clarkeguard-readiness.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
load(()=>sample("pending"));
