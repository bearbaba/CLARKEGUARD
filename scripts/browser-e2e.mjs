import {createServer} from "node:http";
import {spawn} from "node:child_process";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import assert from "node:assert/strict";
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,limit=12000){const end=Date.now()+limit;while(Date.now()<end){try{const v=await fn();if(v)return v;}catch{}await delay(100);}throw Error("Timed out");}
const mime={html:"text/html",mjs:"text/javascript",css:"text/css",json:"application/json"};
const allowed=new Set(["/","/index.html","/app.mjs","/portable.mjs","/remediation.mjs","/evaluator.mjs","/inventory.mjs","/reference.mjs","/style.css","/samples/pending.json","/samples/ready.json"]);
const requests=[];
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,"http://localhost").pathname;requests.push({method:req.method,path});
 if(req.method!=="GET"||!allowed.has(path)){res.writeHead(404);res.end();return;}
 try{const file=path==="/"?"/index.html":path;res.writeHead(200,{"Content-Type":mime[file.split(".").pop()],"Cache-Control":"no-store"});res.end(await readFile("public"+file));}catch{res.writeHead(500);res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const profile=await mkdtemp(join(tmpdir(),"clarkeguard-browser-"));
let chrome,socket;
try{
 chrome=spawn(process.env.CHROME_BIN||"google-chrome",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--remote-debugging-address=127.0.0.1","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
 chrome.on("error",()=>{});
 const port=await until(async()=>Number((await readFile(join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0]));
 const target=await until(async()=>{const r=await fetch("http://127.0.0.1:"+port+"/json/list");return (await r.json()).find(x=>x.type==="page");});
 socket=new WebSocket(target.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error("CDP connect timeout")),5000);socket.addEventListener("open",()=>{clearTimeout(t);resolve();},{once:true});socket.addEventListener("error",()=>{clearTimeout(t);reject(Error("CDP error"));},{once:true});});
 let id=0;const pending=new Map();
 socket.addEventListener("message",e=>{const v=JSON.parse(e.data);if(pending.has(v.id)){const cb=pending.get(v.id);pending.delete(v.id);cb(v);}});
 function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id,t=setTimeout(()=>{pending.delete(n);reject(Error("CDP timeout"));},10000);pending.set(n,v=>{clearTimeout(t);v.error?reject(Error(v.error.message)):resolve(v.result);});socket.send(JSON.stringify({id:n,method,params}));});}
 async function evalJS(expression){const r=await call("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error("Browser evaluation failed");return r.result.value;}
 const verdict=()=>evalJS('document.getElementById("verdict")?.textContent');
 const production=process.argv.includes("--production");
 await call("Page.navigate",{url:production?"https://clarkeguard.vercel.app/":"http://127.0.0.1:"+server.address().port+"/"});
 await until(async()=>await verdict()==="BLOCKED");
 assert.match(await evalJS('document.getElementById("actions-list").textContent'),/self_stake/);
 assert.ok(await evalJS('document.querySelectorAll("#rows tr").length>0'));
 await evalJS('document.getElementById("filter").value="FAIL";document.getElementById("filter").dispatchEvent(new Event("change"))');
 assert.equal(await evalJS('[...document.querySelectorAll("#rows tr")].every(r=>r.children[1].textContent==="FAIL")'),true);
 await evalJS('document.getElementById("ready").click()');
 await until(async()=>await verdict()==="INCOMPLETE");
 const good=await readFile("public/samples/pending.json","utf8");
 const setFile=(id,contents)=>evalJS('(()=>{const el=document.getElementById('+JSON.stringify(id)+');const d=new DataTransfer();d.items.add(new File(['+JSON.stringify(contents)+'],"report.json",{type:"application/json"}));el.files=d.files;el.dispatchEvent(new Event("change"));})()');
 await setFile("other",good);
 await until(async()=>String(await evalJS('document.getElementById("changes").textContent')).includes("self_stake"));
 const bad=JSON.parse(good);bad.payload.decision="PREFLIGHT_PASS";
 await setFile("file",JSON.stringify(bad));
 await until(async()=>String(await evalJS('document.getElementById("message").textContent')).includes("Report rejected"));
 assert.equal(await verdict(),"—");
 await setFile("file",good);
 await until(async()=>await verdict()==="BLOCKED");
 await evalJS('document.querySelector("[name=ramGB]").value="8";document.querySelector("[name=observedGEN]").value="1";document.querySelector("[name=minimumGEN]").value="42000";document.getElementById("run-inventory").click()');
 await until(async()=>String(await evalJS('document.getElementById("mode").textContent')).includes("BROWSER_OPERATOR_DECLARATION"));
 assert.equal(await verdict(),"BLOCKED");assert.equal(await evalJS('document.getElementById("export").disabled'),false);
 assert.match(await evalJS('document.getElementById("actions-list").textContent'),/self_stake/);
 await evalJS('(()=>{const create=URL.createObjectURL.bind(URL);URL.createObjectURL=b=>{window.__testExport=b.text();return create(b)};const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(!this.download)click.call(this)};document.getElementById("export").click()})()');
 const exported=JSON.parse(await evalJS("window.__testExport"));
 assert.equal(exported.payload.mode,"BROWSER_OPERATOR_DECLARATION");
 assert.match(exported.sha256,/^[a-f0-9]{64}$/);
 if(!production)assert.equal(requests.some(x=>x.method!=="GET"),false);
 console.log("BROWSER E2E PASS: scenarios, status filter, remediation, comparison, tamper rejection, local file import, guided inventory; local server observed no report POST.");
}catch(e){console.error(e);process.exitCode=1;}
finally{socket?.close();chrome?.kill();await new Promise(r=>server.close(r));await delay(300);await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100}).catch(()=>{});}
