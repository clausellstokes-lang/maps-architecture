// census.mts <plat dir>: the item's registered families (S9's golden): refusals per family, by code, the throws, and one digest of every outcome and state
import { createHash } from 'node:crypto';
const P=process.argv[2]+'/packages/kernel'; const G=await import(`${P}/test/tx/fuzzgen.ts`),T=await import(`${P}/test/tx/support.ts`),TX=await import(`${P}/src/tx/index.ts`);
const heavy={way:0.2,lane:0.3,along:0.25}, L55={way:0.25,lane:0.5};
const fam:[string,[number,number,number,any][]][]=[
 ['fuzz default',Array.from({length:24},(_,i)=>[i+1,7919,14,G.DEFAULT_MIX])],
 ['fuzz along',Array.from({length:24},(_,i)=>[i+1,104729,16,G.ALONG_MIX])],
 ['regressions',[[286,7919,20,G.DEFAULT_MIX],[418,7919,20,G.DEFAULT_MIX],[649,7919,20,G.DEFAULT_MIX],[1072,7919,20,G.DEFAULT_MIX],[5413,7919,30,L55],[5606,7919,30,L55],[51,15485863,20,G.DEFAULT_MIX],[93,15485863,20,G.ALONG_MIX],[52,15485863,20,heavy],[106,15485863,20,heavy]]],
 ['wide default',Array.from({length:1200},(_,i)=>[i+1,7919,14,G.DEFAULT_MIX])],
 ['wide along',Array.from({length:1200},(_,i)=>[i+1,104729,16,G.ALONG_MIX])],
 ['wide heavy',Array.from({length:800},(_,i)=>[i+1,15485863,20,heavy])],
] as any;
const codes:any={}; let thr=0;
for(const [name,seqs] of fam){ let ref=0,all=0,dem=0,bad=0; const H=createHash('sha256'),S=createHash('sha256');
 for(const [seed,mult,steps,mix] of seqs){ const p=T.framed(),r=G.rng(seed*mult),live:any={ways:[],kerbs:[],next:0};
  for(let s=0;s<steps;s++){ all++; const w={ways:live.ways.slice(),kerbs:live.kerbs.slice()}; const b=G.randomBatch(p,live,r,mix); let x:any; try{ x=TX.tx(p,T.spec(b.level,{rederivesFrom:0}),b.fn);}catch(e:any){thr++;x={ok:false,code:'THROW',detail:e.message};}
   H.update(x.ok?`ok ${x.value.record===null?'empty':'done'}\n`:`${x.code} ${x.detail}\n`); if(x.ok){ if((x.value.record?.demoted.edges.length??0)>0) dem++; const q=T.allProblems(p); if(q.length) bad++; S.update(T.state(p)); } else { ref++; codes[x.code]=(codes[x.code]??0)+1; live.ways=w.ways; live.kerbs=w.kerbs; } } }
 console.log(name.padEnd(14),`refusals ${ref} / ${all}`,`demoting ${dem}`,`commits with a problem ${bad}`,`outcomes ${H.digest('hex').slice(0,16)}`,`states ${S.digest('hex').slice(0,16)}`); }
console.log(JSON.stringify(codes),'throws',thr);
