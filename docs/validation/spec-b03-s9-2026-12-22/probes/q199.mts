const W=process.argv[2]+'/'; const S=await import(W+'packages/layout/test/infill/fabric/support.ts') as any;
const K=await import(W+'packages/kernel/src/index.ts');
const out=(faults:any)=>{const f=S.needleWedge(); const r=S.runFixture(f,faults?{faults}:{}); const p=f.plat; return {rungs:r.infill.report.districts[0]?.rungs, refused:r.infill.report.refused, key:JSON.stringify([r.lanes,r.blocks,r.infill.blockFaces,[...K.levelDigest(p,1)]]),n:r.lanes.length,why:[...new Set(r.infill.report.districts[0]?.rungs.map((g:any)=>g.why))], unres:r.infill.report.districts[0]?.faces.filter((x:any)=>x.outcome==='unresolved').length};};
const a=out(null); for(const n of [0,1,2,3]){ const b=out({childReadFailsAt:n===0?undefined:n}); console.log(n,'lanes',b.n,'equal to no-fault',b.key===a.key,'whys',b.why.filter(Boolean).join(','),'first',JSON.stringify(b.rungs[0]).slice(0,120),'unres',b.unres); }
console.log(JSON.stringify(out({childReadFailsAt:1,takeOutFails:true}).refused));
