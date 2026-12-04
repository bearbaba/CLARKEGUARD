// Only declared fields; no secrets, raw configuration, or remote requests.
export function makeInventory(fields,profile){
 const config={},host={},stake={};
 function number(k,target){const v=fields[k];if(v===undefined||v==="")return;if(typeof v!=="string"||!/^(?:0|[1-9]\d{0,8})(?:\.\d{1,3})?$/.test(v))throw Error("Invalid numeric field");target[k]=Number(v);}
 for(const k of ["ramGB","physicalCores","logicalThreads","diskGB","swapGB","networkMbps"])number(k,host);
 for(const k of ["physicalCores","logicalThreads"])if(host[k]!==undefined&&!Number.isInteger(host[k]))throw Error("CPU counts must be whole numbers");
 for(const [k,allowed] of [["os",["linux","win32","darwin"]],["arch",["amd64","arm64"]],["diskType",["ssd","nvme","hdd"]]]){const v=fields[k];if(v!==undefined&&v!==""){if(!allowed.includes(v))throw Error("Unsupported selection");host[k]=v;}}
 for(const k of ["dockerAvailable","python310Available","inferenceConfigured","wsKeyConfigured"]){const v=fields[k];if(v!==undefined&&v!==""){if(!["yes","no"].includes(v))throw Error("Unsupported selection");(k==="dockerAvailable"||k==="python310Available"?host:config)[k]=v==="yes";}}
 if(fields.identity==="confirmed")Object.assign(config,{chainId:profile.chainId,addressManager:profile.addressManager,genesis:profile.genesis,network:"clarke",rpc:profile.rpc,ws:profile.ws});
 else if(fields.identity!==undefined&&fields.identity!=="")throw Error("Unsupported identity");
 if(fields.nodeVersion!==undefined&&fields.nodeVersion!==""){if(typeof fields.nodeVersion!=="string"||!/^v?\d{1,6}\.\d{1,6}\.\d{1,6}(?:-[a-zA-Z0-9.-]{1,20})?$/.test(fields.nodeVersion))throw Error("Invalid version");config.nodeVersion=fields.nodeVersion;}
 for(const k of ["observedGEN","minimumGEN"]){const v=fields[k];if(v!==undefined&&v!==""){if(typeof v!=="string"||!/^(0|[1-9]\d{0,29})(?:\.\d{1,18})?$/.test(v))throw Error("Invalid stake decimal");stake[k]=v;}}
 return {config,host,stake};
}
