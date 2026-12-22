const W=(process.env.WT??'/home/user/maps-scratch/spec-wt/plat')+'/';
const S=await import(W+'packages/layout/test/infill/fabric/support.ts'); const K=await import(W+'packages/kernel/src/index.ts'); const F=await import(W+'packages/layout/src/infill/bentCutFabric.ts');
const {P,fixture,runFixture}=S as any; const t0=performance.now(); let n=0;
const area=(r:any)=>K.area2(r)/2/1e4;
outer: for(let seed=1;seed<=60;seed++) for(const [x,gap] of [[5000,1700],[4000,1900],[6000,2100],[5000,2300],[3500,2050],[6500,1850]]){
 if(performance.now()-t0>55000) break outer; n++;
 const W0=10000,H0=4500;
 const f=fixture(60_000,[{id:'way:db',cls:'lane',widthCm:300,points:[P(0,0),P(W0,0),P(W0,H0),P(0,H0)],closed:true},{id:'way:dead',cls:'lane',widthCm:300,points:[P(x,H0),P(x,gap)]}],[{seeds:[P(500,500)],prosperity:0.3,density:0.5}],{seed});
 const hits:any[]=[]; (globalThis as any).__es={seed(o:any,face:any,kr:any,w:any,parent:any){ if(!kr.ok)return; const c=kr.value.filter((r:any)=>K.area2(r)>0); if(c.length>1) hits.push({parent:Math.round(area(parent[0])),comps:c.map((r:any)=>+area(r).toFixed(1))}); }};
 const out=runFixture(f); if(hits.length) console.log(seed,x,gap,JSON.stringify(hits),out.blocks.map((b:any)=>b.interior).join(','),out.infill.blockFaces.map((b:any)=>b.seeds.length).join(','));
}
console.log('runs',n);
