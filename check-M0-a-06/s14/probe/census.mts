// check/M0-a-06-close-s14 P6: the refusal census of M0-a-06's registered families (test/tx/fuzz.test.ts's three and the wide runs of the same generator), one line a family:
// batches, commits, refusals by code, throws, demoting batches, and one digest over every batch's outcome and state(p).
import { createHash } from 'node:crypto';
const W=process.argv[2]; const only=process.argv[3];
const TX=await import(`${W}/src/tx/index.ts`),T=await import(`${W}/test/tx/support.ts`),G=await import(`${W}/test/tx/fuzzgen.ts`);
const HEAVY={way:0.2,lane:0.3,along:0.25}, LANE={way:0.25,lane:0.5};
const fam:Record<string,{seed:number,steps:number,mix:any,mult:number}[]>={
 'fuzz default':Array.from({length:24},(_,i)=>({seed:i+1,steps:14,mix:G.DEFAULT_MIX,mult:7919})),
 'fuzz along':Array.from({length:24},(_,i)=>({seed:i+1,steps:16,mix:G.ALONG_MIX,mult:104729})),
 'regressions':[[286,20,G.DEFAULT_MIX,7919],[418,20,G.DEFAULT_MIX,7919],[649,20,G.DEFAULT_MIX,7919],[1072,20,G.DEFAULT_MIX,7919],[5413,30,LANE,7919],[5606,30,LANE,7919],[51,20,G.DEFAULT_MIX,15485863],[93,20,G.ALONG_MIX,15485863],[52,20,HEAVY,15485863],[106,20,HEAVY,15485863]].map(([seed,steps,mix,mult]:any)=>({seed,steps,mix,mult})),
 'wide default':Array.from({length:1200},(_,i)=>({seed:i+1,steps:14,mix:G.DEFAULT_MIX,mult:7919})),
 'wide along':Array.from({length:1200},(_,i)=>({seed:i+1,steps:16,mix:G.ALONG_MIX,mult:104729})),
 'wide heavy':Array.from({length:1000},(_,i)=>({seed:i+1,steps:16,mix:HEAVY,mult:15485863})),
};
for(const [name,seqs] of Object.entries(fam)){ if(only&&only!==name) continue; const H=createHash('sha256'); const c:any={batches:0,commits:0,refused:0,codes:{},throws:0,demoting:0}; const t0=Date.now();
 for(const q of seqs){ const r=G.rng(q.seed*q.mult); const p=T.framed(); const live:any={ways:[],kerbs:[],next:0};
  for(let step=0;step<q.steps;step++){ const snap={ways:live.ways.slice(),kerbs:live.kerbs.slice()}; c.batches++; let out='';
   try{ const b=G.randomBatch(p,live,r,q.mix); const res=TX.tx(p,T.spec(b.level,{rederivesFrom:0}),b.fn);
    if(res.ok){ if(res.value.record!==null) c.commits++; if((res.value.record?.demoted.edges.length??0)>0) c.demoting++; out='ok '+b.kind; }
    else { c.refused++; c.codes[res.code]=(c.codes[res.code]??0)+1; out=`${b.kind} ${res.code} ${res.detail}`; live.ways=snap.ways; live.kerbs=snap.kerbs; } }
   catch(e:any){ c.throws++; out='THROWS '+e.message; live.ways=snap.ways; live.kerbs=snap.kerbs; }
   H.update(out); H.update(T.state(p)); } }
 console.log(name,JSON.stringify(c),'digest',H.digest('hex').slice(0,24),`[${Math.round((Date.now()-t0)/1000)}s]`); }
