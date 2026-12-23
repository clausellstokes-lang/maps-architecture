import { writeFileSync, existsSync } from 'node:fs';
const W=(process.env.WT??'/home/user/maps-scratch/spec-wt/plat')+'/';
const { derive } = await import(W+'bench/src/fusion/runs.ts');
const { s8s9 } = await import(W+'bench/src/fusion/measure.ts');
const X = await import(W+'packages/kernel/src/arr/kerbExact.ts');
const K = await import(W+'packages/kernel/src/index.ts');
const F = await import(W+'packages/layout/src/infill/bentCutFabric.ts');
const L = await import(W+'packages/layout/src/infill/ladder.ts');
const [kind, seedS, sizeS] = process.argv.slice(2);
const seed=Number(seedS); const size = sizeS==='test'?{frameHa:900,walledHa:30}:{};
const outf=`${process.env.OUTD??"/home/user/maps-scratch/es/out"}/${kind}-${seed}-${sizeS??'city'}.json`;
if(existsSync(outf)) process.exit(0);
const area=(r:any)=>K.area2(r)/2/1e4;
const comps=(rings:any)=>rings.filter((r:any)=>K.area2(r)>0).map(area).sort((a:number,b:number)=>b-a);
const D = await import(W+'packages/layout/src/infill/deepInterior.ts'); const S = await import(W+'packages/layout/src/infill/sides.ts');
const pole=(r:any)=>{const t=D.localThickness([r]); return t.thicknessCm>0?{x:Math.round(t.centre.x),y:Math.round(t.centre.y),w:Math.round(t.thicknessCm)}:null;};
const insideOf=(ring:any,q:any)=>S.insideFace([ring],q);
let lastSplit=false; let lastMulti:any=null;
const rec:any={child:[],leafMulti:[],kind,seed,needle:[],needleReads:0,faceReads:0,faceRefused:[],multi:[],seedReads:0,seedRefused:[],plans:{},planFail:[],blocks:[],cross:[],crossRuns:0};
const exact=(p:any,f:any,w:any)=>{ try{ const r=X.exactRegionOfFace(p,f,F.spineWidthsOf(w)); return r.ok?{ok:true,value:r.value.region}:{ok:false,code:r.code,detail:r.detail}; }catch(e){ return {ok:false,code:'THROW',detail:String(e)} } };
(globalThis as any).__es={
 needle(run:any,c:any,kc:any,cand:any,width:number){ rec.needleReads++;
  const near=width/2+2*26; const e=exact(run.p,c,run.ctx.widths);
  const tips=kc.ok?L.needleTips(kc.value,cand.chain,near,run.floor.minAngleCdeg,run.needleArmCm).length:-1;
  const xt=e.ok?L.needleTips((e as any).value,cand.chain,near,run.floor.minAngleCdeg,run.needleArmCm).length:-1;
  if(tips!==0||xt!==0) rec.needle.push({rung:cand.rung,served:tips,exact:xt,...(kc.ok?{}:{code:kc.code,detail:kc.detail})}); },
 face(run:any,face:any,kr:any){ rec.faceReads++; const e=exact(run.p,face,run.ctx.widths);
  if(!kr.ok||!e.ok){ rec.faceRefused.push({served:kr.ok?'ok':`${kr.code} ${kr.detail}`,exact:e.ok?'ok':(e as any).detail}); return; }
  const a=comps(kr.value), b=comps((e as any).value); lastSplit=false; lastMulti=(a.length>1||b.length>1)?{served:a,exact:b}:null; if(a.length>1||b.filter((x:number)=>x>1).length>1) rec.multi.push({served:a,exact:b}); },
 seed(o:any,face:any,kr:any,w:any,parent:any){ rec.seedReads++; if(!kr.ok) { rec.seedRefused.push({code:kr.code,detail:kr.detail}); return; }
  const e=exact(o.plat,face,w); const tag=(rings:any)=>rings.filter((r:any)=>K.area2(r)>0).map((r:any)=>({m2:area(r),pole:pole(r),inside:null as any})).map((c:any)=>({...c,inside:c.pole===null?null:insideOf(parent[0],c.pole)}));
  const sv=tag(kr.value), ex=e.ok?tag((e as any).value):null; if(sv.length>1||(ex!==null&&ex.length>1)) rec.child.push({face,parentM2:area(parent[0]),served:sv,exact:ex}); lastSplit=true; },
 plan(face:string,at:number,kf:any,p:any){ const key=p.ok?p.value.kind+(p.value.kind==='nextRung'?':'+p.value.reason:''):`${p.code}:${p.detail}`; rec.plans[`${at}|${key}|${kf.rings.length>1?'holed':'plain'}`]=(rec.plans[`${at}|${key}|${kf.rings.length>1?'holed':'plain'}`]??0)+1; if(!p.ok) rec.planFail.push({face,at,why:p.detail,holed:kf.rings.length>1}); },
 block(b:any){ rec.blocks.push(b); if(lastMulti!==null) rec.leafMulti.push({block:b.block,how:b.how,interior:b.interior,...lastMulti}); lastMulti=null; },
 portals(run:any,face:any,way:string,r:any,sp:any){ rec.crossRuns++; for(const e of [r[0],r[r.length-1]]) { const n=sp.portals.filter((q:any)=>q.at===e).length; if(n) rec.cross.push({face,way,n}); } },
};
const t0=performance.now();
const d=derive(kind,seed,size); rec.ms=performance.now()-t0;
rec.bugs=d.report.bugs;
const inf=d.model.data.get('infill');
(globalThis as any).__es=undefined;
rec.root=d.model.root; rec.refused=inf?.report.refused; rec.bandOf=[...d.ins.bandOf];
rec.outcomes={}; rec.rungs={}; rec.lad={}; rec.warnings={};
const ends:any={};
for(const r of inf?.report.districts??[]){ for(const f of r.faces){ rec.outcomes[f.outcome]=(rec.outcomes[f.outcome]??0)+1; ends[f.face]=f.outcome; } for(const g of r.rungs){ const k=`${g.rung}|${g.outcome}|${g.why??''}`; rec.rungs[k]=(rec.rungs[k]??0)+1; } for(const [k,v] of Object.entries(r.warnings)) rec.warnings[k]=(rec.warnings[k]??0)+(v as number); }
rec.planFail=rec.planFail.map((x:any)=>({...x,end:ends[x.face]}));
rec.deepWhy={}; for(const r of inf?.report.districts??[]) for(const g of r.rungs) if(g.rung==='deep') rec.deepWhy[g.face]=g.why;
rec.lanes=d.model.data.get('lanes')?.length;
const s=s8s9(d); rec.s8s9={...s,misses:s.misses.filter((m:any)=>true)};
rec.msAll=performance.now()-t0;
const lanesOf=(d.model.data.get('lanes') as any[]).map((l:any)=>[l.id,l.width]); rec.laneIds=lanesOf; rec.blockFaces=inf.blockFaces.map((b:any)=>[b.block,b.seeds,b.how]); rec.stageWork=d.report.stages.map((s:any)=>[s.name,s.work,s.warnings]);
writeFileSync(outf,JSON.stringify(rec));
console.log(kind,seed,'done',Math.round(rec.msAll/1000),'s blocks',rec.blocks.length,'driftSeedless',s.driftSeedless,'driftBeyond',s.driftBeyond,'faceRefused',rec.faceRefused.length);
