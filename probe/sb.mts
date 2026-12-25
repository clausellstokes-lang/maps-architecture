const P=process.argv[2]; const seed=Number(process.argv[3]);
const T=await import(P+'/packages/layout/test/backbone/support.ts');
const run=T.cityRun(seed); const set=new Set<string>(); const segs:any[]=[];
for(const e of T.edgesWith(run.plat,'setback')){set.add(T.key(e.a));set.add(T.key(e.b));segs.push([e.a,e.b]);}
const bad:any[]=[]; for(const e of T.edgesWith(run.plat,'way')) for(const p of [e.a,e.b]) if(set.has(T.key(p))) bad.push(p);
console.log('bad',bad.length,JSON.stringify(bad));
const b=bad[0]; if(b){ const ring=run.slice.levelSet.outline; 
for(const [id,ed] of T.wayEdges(run.plat)){ if(!ed.some((e:any)=>e.some((p:any)=>T.key(p)===T.key(b)))) continue; const pl=T.wayLine(ed); const i=pl.findIndex((p:any)=>T.key(p)===T.key(b)); console.log(id,'n',pl.length,'at',i,JSON.stringify(pl.slice(Math.max(0,i-8),i+9))); }
const m=(p:any)=>Math.round(Math.hypot(p.x-b.x,p.y-b.y)/10)/10;
for(const g of run.slice.gates){ const r=run.slice.routes.find((q:any)=>q.ordinal===g.ordinal); const L=run.slice.lattice; const k=r.nodes.map((v:number,j:number)=>[m(L.points[v]),j]).sort((x:any,y:any)=>x[0]-y[0])[0]; console.log('gate',g.ordinal,'at',g.at,m(g.at),'m; route idx',g.routeIndex,'nearest node',k, k[0]<40?JSON.stringify(r.nodes.slice(Math.max(0,k[1]-6),k[1]+7).map((v:number)=>[L.points[v].x,L.points[v].y,L.steps?0:'',run.slice.levelSet.selected[v], r.middles.includes(v)?'m':''].join(','))):'');}
const near=ring.map((p:any,j:number)=>[m(p),j]).sort((x:any,y:any)=>x[0]-y[0])[0]; console.log('ring',near,JSON.stringify(ring.slice(near[1]-3,near[1]+4))); console.log('trace', JSON.stringify((run.commit.trace??run.commit.traces?.[0]??{}).points?.length));}
