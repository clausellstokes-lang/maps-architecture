const W=(process.env.WT??'/home/user/maps-scratch/spec-wt/plat')+'/';
const S=await import(W+'packages/layout/test/infill/fabric/support.ts'); const K=await import(W+'packages/kernel/src/index.ts'); const F=await import(W+'packages/layout/src/infill/bentCutFabric.ts');
const {P,fixture,runFixture}=S as any; const t0=performance.now(); let n=0;
const X=await import(W+'packages/kernel/src/arr/kerbExact.ts'); const area=(r:any)=>K.area2(r)/2/1e4;
outer: for(const seed of (process.env.SEEDS?process.env.SEEDS.split(',').map(Number):Array.from({length:400},(_,i)=>i+1))){
 if(performance.now()-t0>55000) break outer; n++;
 let q=seed*2654435761>>>0; const r=()=>{q=(Math.imul(q,1664525)+1013904223)>>>0; return q/4294967296;};
 const L=7000+Math.round(r()*3000), H0=3400+Math.round(r()*1000), H1=2600+Math.round(r()*900), nx=4500+Math.round(r()*(L-6000)), dep=1000+Math.round(r()*700), nw=400;
 const yAt=(x:number)=>Math.round(H0+(H1-H0)*x/L);
 const ring=[P(0,0),P(L,0),P(L,H1),P(nx+nw,yAt(nx+nw)),P(nx+nw,yAt(nx)-dep),P(nx,yAt(nx)-dep),P(nx,yAt(nx)),P(0,H0)];
 const x=[L,H0,H1,nx], gap=dep;
 const f=fixture(60_000,[{id:'way:db',cls:'lane',widthCm:300,points:ring,closed:true}],[{seeds:[P(500,500)],prosperity:0.3,density:0.5}],{seed});
 const hits:any[]=[]; (globalThis as any).__es={seed(o:any,face:any,kr:any,w:any,parent:any){ if(!kr.ok)return; const c=kr.value.filter((r:any)=>K.area2(r)>0); if(c.length>1) hits.push({parent:Math.round(area(parent[0])),comps:c.map((r:any)=>+area(r).toFixed(1)),exact:(()=>{const e=X.exactRegionOfFace(o.plat,face,F.spineWidthsOf(w)); return e.ok?e.value.region.filter((r:any)=>K.area2(r)>0).map((r:any)=>+area(r).toFixed(1)):e.detail})()}); }};
 const out=runFixture(f); if(hits.length||process.env.SEEDS) console.log(seed,JSON.stringify(ring.map((q:any)=>[q.x,q.y])),JSON.stringify(hits),out.blocks.map((b:any)=>b.interior).join(','),out.infill.blockFaces.map((b:any)=>b.seeds.length).join(','));
}
console.log('runs',n);
