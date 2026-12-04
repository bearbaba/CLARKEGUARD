import {writeFileSync} from "node:fs";
import {probe} from "../src/rpc.mjs";
import {PROFILE,evaluate,seal,verify} from "../src/core.mjs";
import {renderReport} from "../src/report.mjs";
import {observeOfficialManifest} from "../src/manifest.mjs";
import {observeWebSocket} from "../src/ws.mjs";
// Public RPC only: explicitly disable credentials, no wallet or key access.
const startedAt=new Date().toISOString();
const [live,officialManifest,wsObservation]=await Promise.all([probe(globalThis.fetch,""),observeOfficialManifest(),observeWebSocket({key:""})]);
const payload={schema:5,mode:"PUBLIC_RPC_OBSERVATION",startedAt,completedAt:new Date().toISOString(),...evaluate({},{live,officialManifest,wsObservation})};
const report=seal(payload);
if(!verify(report))throw Error("Report integrity failure");
writeFileSync("readiness-public-rpc.json",JSON.stringify(report,null,2)+"\n",{flag:"wx"});
writeFileSync("readiness-public-rpc.html",renderReport(report),{flag:"wx"});
console.log(JSON.stringify({mode:payload.mode,chain:live.chain,deployment:live.deployment,officialManifest,wsObservation,decision:payload.decision,sha256:report.sha256}));
 // An unsuccessful RPC probe is evidence of an unverified observation, not successful live verification.
