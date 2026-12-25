const [P,s0,...rest]=process.argv.slice(2); const T=await import(P+'/packages/layout/test/backbone/support.ts');
for(const seed of [s0,...rest].map(Number)){ const run=T.cityRun(seed); const L=run.slice.lattice, sel=run.slice.levelSet.selected;
const wall=new Set<string>(), sb=new Set<string>(); const wsegs:any[]=[];
for(const e of T.edgesWith(run.plat,'wall')){wall.add(T.key(e.a));wall.add(T.key(e.b));wsegs.push([e.a,e.b]);}
for(const e of T.edgesWith(run.plat,'setback')){sb.add(T.key(e.a));sb.add(T.key(e.b));}
const gates=new Set(run.slice.gates.map((g:any)=>T.key(g.at)));
const bad=new Map<string,any>(); for(const e of T.edgesWith(run.plat,'way')) for(const p of [e.a,e.b]) if((wall.has(T.key(p))&&!gates.has(T.key(p)))||sb.has(T.key(p))) bad.set(T.key(p),p);
for(const b of bad.values()){ const g=run.slice.gates.map((g:any)=>[Math.hypot(g.at.x-b.x,g.at.y-b.y),g]).sort((x:any,y:any)=>x[0]-y[0])[0][1]; const r=run.slice.routes.find((x:any)=>x.ordinal===g.ordinal);
const rel=(p:any)=>'('+((p.x-g.at.x)/100).toFixed(1)+','+((p.y-g.at.y)/100).toFixed(1)+')';
console.log('seed',seed,'gate',g.ordinal,wall.has(T.key(b))?'wall':'setback','bad',rel(b));
console.log('  route',r.nodes.slice(Math.max(0,g.routeIndex-4),g.routeIndex+6).map((v:number,i:number)=>(sel[v]?'i':'o')+(r.middles.includes(v)?'m':'')+rel(L.points[v])).join(' '));
const near=wsegs.filter(([a,c]:any)=>Math.min(Math.hypot(a.x-g.at.x,a.y-g.at.y),Math.hypot(c.x-g.at.x,c.y-g.at.y))<6000).map(([a,c]:any)=>rel(a)+'-'+rel(c)); console.log('  wall',near.join(' '));
const ol=run.slice.levelSet.outline; const i=ol.findIndex((p:any)=>T.key(p)===T.key(g.at)); console.log('  outline',i,[-3,-2,-1,0,1,2,3].map((d)=>rel(ol[(i+d+ol.length)%ol.length])).join(' '));
for(const [id,ed] of T.wayEdges(run.plat)){ if(!ed.some((e:any)=>e.some((p:any)=>T.key(p)===T.key(b)))) continue; const pl=T.wayLine(ed); const j=pl.findIndex((p:any)=>T.key(p)===T.key(b)); console.log('  ',id,pl.slice(Math.max(0,j-4),j+5).map(rel).join(' ')); }
}}
