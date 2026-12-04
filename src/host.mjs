import os from "node:os";
import {readFileSync,statfsSync} from "node:fs";
const gib=n=>n/2**30;
export function parseProc(mem="",cpu=""){
 const m=/^SwapTotal:\s+(\d+)\s+kB\s*$/m.exec(mem);
 const cores=new Set();let valid=true;
 for(const section of cpu.trim().split(/\n\s*\n/)){if(!section.trim())continue;const p=/^physical id\s*:\s*(\d+)\s*$/m.exec(section),c=/^core id\s*:\s*(\d+)\s*$/m.exec(section);if(!p||!c){valid=false;break;}cores.add(p[1]+":"+c[1]);}
 return {swapGB:m?gib(Number(m[1])*1024):undefined,physicalCores:valid&&cores.size?cores.size:undefined};
}
export function collectHost(path="."){
 const facts={os:os.platform(),arch:os.arch(),ramGB:gib(os.totalmem()),logicalThreads:os.cpus().length};
 if(facts.os==="linux"){
  let mem="",cpu="";try{mem=readFileSync("/proc/meminfo","utf8")}catch{}try{cpu=readFileSync("/proc/cpuinfo","utf8")}catch{}
  Object.assign(facts,parseProc(mem,cpu));
 }
 try{const f=statfsSync(path,{bigint:true});facts.freeDiskGB=gib(Number(f.bavail*f.bsize));}catch{}
 // Filesystem capacity cannot establish space excluding swap. Unknowns are not fabricated.
 return facts;
}
