// check/M0-a-06-close-s14 P4: the row on the finished arena of integrated seed 1 — holds, and its time beside references-resolve (informative, no gate).
const W=process.argv[2]; const B=W.replace(/packages\/kernel$/,'bench');
const I=await import(`${W}/src/invariants/index.ts`),T=await import(`${W}/test/tx/support.ts`),R=await import(`${B}/src/fusion/runs.ts`),M=await import(`${B}/src/fusion/measure.ts`);
const d=R.derive('integrated',1); const k=d.model.kernel; const p=k.plat(R.GROUND);
for(let i=0;i<3;i++){ const rows=I.checkStageEnd(p,{refs:[]}); console.log(rows.map((r:any)=>`${r.name}: ${r.holds?'holds':'FAILS '+r.problems.slice(0,2).join(' | ')} subjects ${r.count??r.subjects??''} ${JSON.stringify(r.ms??r.time??'')}`).join(' ; ')); const t=performance.now(); I.checkSave(p,{refs:[]}); console.log('  checkSave ms',(performance.now()-t).toFixed(1)); }
const t=performance.now(); const ap=T.allProblems(p); console.log('allProblems',ap.length,ap[0]??'',`${(performance.now()-t).toFixed(0)} ms`, 'pairs',p.slots.pair.top,'faces',[0,1,2,3,4].map(l=>p.slots.face[l].top).join('/'));
