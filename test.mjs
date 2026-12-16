import assert from "node:assert/strict";
import {sources,requestURL,retrieve} from "./public-data.js";
import {bands,dimensions,project,norm2,analyze} from "./spectral.js";
import {canonical,envelope,verify,solarPosition} from "./exchange.js";
import {seal,unseal} from "./local.js";
for(const id of Object.keys(sources)){
 const u=new URL(requestURL(id,{q:"Kilian & Casimir",lat:41.9,lon:12.5,page:1}));
 assert.equal(u.protocol,"https:");assert.equal(u.hostname,new URL(sources[id].base).hostname);
}
assert.throws(()=>requestURL("weather",{lat:999,lon:0}));
assert.throws(()=>requestURL("publications",{q:""}));
const map=new Map(),cache={get:k=>map.get(k),set:(k,v)=>map.set(k,v)};let calls=0;
const fetcher=async()=>{calls++;return {ok:true,json:async()=>({test:true})}};
const input={q:"Kilian"};
const a=await retrieve("publications",input,{cache,fetcher,now:()=>1000000});
const b=await retrieve("publications",input,{cache,fetcher,now:()=>1001000});
const c=await retrieve("publications",input,{cache,fetcher:async()=>{throw Error("offline")},now:()=>2000000});
assert.deepEqual([a.status,b.status,c.status,calls],["live","cached","stale",1]);
await assert.rejects(()=>retrieve("weather",{lat:0,lon:0},{fetcher:async()=>({ok:false,status:503})}),/503/);
console.log("PASS adapter URL generation, error handling and mocked cache lifecycle; no live HTTP test.");
for(let j=0;j<bands.length;j++){
 let rank=0;for(let i=0;i<125;i++){const v=new Float64Array(125);v[i]=1;rank+=project(v,bands[j])[i];}
 assert.ok(Math.abs(rank-dimensions[j])<1e-8);
}
const x=Float64Array.from({length:125},(_,i)=>Math.cos(i)),spec=analyze(x,220);
assert.ok(Math.abs(spec.total-norm2(x))<1e-8);
assert.ok(Math.sqrt(spec.evolved.reduce((s,v,i)=>s+(v-spec.protectedVector[i])**2,0))<1e-8);
console.log("PASS exact-sector numerical ranks, energy decomposition and contraction.");
const packet=await envelope("kiliani",{z:1,a:2});assert.equal(canonical({z:1,a:2}),'{"a":2,"z":1}');assert.ok(await verify(packet));packet.data.observation.z=3;assert.equal(await verify(packet),false);
const sun=solarPosition(0,0,new Date("2026-03-20T12:00:00Z"));assert.ok(sun.altitude>85&&sun.altitude<=90);
console.log("PASS canonical exchange, tamper detection and equinox solar sanity test.");
const original={value:"x".repeat(150000)},password="spectral-test-2026";
const cipher=await seal(original,password);assert.deepEqual(await unseal(cipher,password),original);await assert.rejects(()=>unseal(cipher,"wrong-passphrase"));
console.log("PASS encrypted 150k-character record round-trip and wrong-password rejection.");
