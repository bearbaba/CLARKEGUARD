import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {canonical,obj,reportShape,diffChecks} from "./portable.mjs";
import {evaluateInventory,versionAtLeast} from "./evaluator.mjs";
export {canonical,versionAtLeast};
export const PROFILE=Object.freeze(JSON.parse(readFileSync(new URL("../profile/clarke.json",import.meta.url),"utf8")));
export const sha256=x=>createHash("sha256").update(x).digest("hex");
export function evaluate(input,{manifestBytes=null,...options}={}){
 let manifestDigest=null,manifestValid=null;
 if(manifestBytes!==null){manifestDigest=sha256(manifestBytes);try{manifestValid=obj(JSON.parse(manifestBytes.toString("utf8")));}catch{manifestValid=false;}}
 return evaluateInventory(input,PROFILE,{...options,manifestDigest,manifestValid});
}
export function seal(payload){return {payload,sha256:sha256(canonical(payload))};}
export function verify(report){try{return reportShape(report)&&sha256(canonical(report.payload))===report.sha256;}catch{return false;}}
export function diff(before,after){
 if(!verify(before)||!verify(after))throw Error("Invalid report digest");
 return diffChecks(before,after).map(({id,before,after})=>({id,before,after}));
}
