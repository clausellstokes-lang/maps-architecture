// check/M0-a-06-close-s14 P5: no town moves. roots.mts <kernel package> — the stage roots and the root of integrated seed 1 (bench `derive`, default size)
// and of relief-60 seed 1 (bench `deriveSpike`, default config, city); the rewrites and the demoting ones where the copy counts them (globalThis.__rw / __dem).
const W=process.argv[2]; const B=W.replace(/packages\/kernel$/,'bench');
const hex=(v:any)=>v===undefined?'-':[...v].map((b:number)=>b.toString(16).padStart(2,'0')).join('');
const I=await import(`${W}/src/invariants/index.ts`);
const show=(name:string,model:any)=>{ console.log(name,'root',hex(model.root),[...model.stageRoots].map(([k,v]:any)=>`${k}:${hex(v).slice(0,16)}`).join(' '),'rewrites',(globalThis as any).__rw??'n/a','demoting',(globalThis as any).__dem??'n/a'); (globalThis as any).__rw=undefined; (globalThis as any).__dem=undefined; };
{ const R=await import(`${B}/src/fusion/runs.ts`); const t=Date.now(); const d=R.derive('integrated',1); show('integrated seed 1',d.model); console.log(`  [${Math.round((Date.now()-t)/1000)}s] bugs ${d.report.bugs.length}`); }
{ const C=await import(`${B}/src/site/compose.ts`),F=await import(`${B}/src/site/fixtures.ts`); const t=Date.now(); const d=C.deriveSpike(F.fixtureNamed('relief-60'),1,'default','city'); show('relief-60 seed 1 default city',d.model); console.log(`  [${Math.round((Date.now()-t)/1000)}s] bugs ${d.report.bugs.length}`); }
