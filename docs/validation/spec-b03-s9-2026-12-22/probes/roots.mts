// base runs at the test size: roots, reports, S8 blocks: written per tree for comparison
import { writeFileSync } from 'node:fs';
const [wt,label,...seeds]=process.argv.slice(2); const W=wt+'/';
const B=await import(W+'packages/layout/src/index.ts');
const K=await import(W+'packages/kernel/src/index.ts');
for(const s of seeds){ const [kind,n]=s.split(':');
 const bp={...(kind==='flat'?B.FLAT_BLUEPRINT:B.RIVER_BLUEPRINT)} as any; bp.size={...bp.size,areaHa:900}; bp.walledHa=30;
 const batches:any[]=[]; const t=performance.now();
 const r=B.runBase(bp,Number(n),{kind:'all'},{onBatch:(b:any)=>batches.push(b)});
 const inf=r.model.data.get('infill') as any; const p=r.model.plats.get('ground/0'); const st:any={}; if(p) for(let f=0;f<p.slots.face[1].top;f++) if(K.isFaceLive(p,1,f)) st[p.faces[1].stage[f]]=(st[p.faces[1].stage[f]]??0)+1;
 writeFileSync(`/home/user/maps-scratch/es/out/roots-${label}-${kind}-${n}.json`,JSON.stringify({root:r.model.root,stageRoots:[...r.model.stageRoots],order:r.model.order,bugs:r.report.bugs,report:r.report,batchesS8:batches.filter(b=>b.stage==='S8').length,committed:batches.filter(b=>b.stage==='S8'&&b.committed).length,batchForm:[...new Set(batches.filter(b=>b.stage==='S8').map(b=>JSON.stringify([b.form,b.level,b.txStage])))],ranks:st,lanes:r.model.data.get('lanes'),blocks:r.model.data.get('blocks'),blockFaces:inf?.blockFaces,rungs:inf?.report.districts.map((d:any)=>d.rungs)},null,0));
 console.log(label,s,Math.round(performance.now()-t),'ms');
}
