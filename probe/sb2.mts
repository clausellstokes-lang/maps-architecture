const P=process.argv[2];
const T=await import(P+'/packages/layout/test/backbone/support.ts');
for(const seed of process.argv.slice(3).map(Number)){
const run=T.cityRun(seed); const L=run.slice.lattice, sel=run.slice.levelSet.selected;
const wall=new Set<string>(), sb=new Set<string>();
for(const e of T.edgesWith(run.plat,'wall')){wall.add(T.key(e.a));wall.add(T.key(e.b));}
for(const e of T.edgesWith(run.plat,'setback')){sb.add(T.key(e.a));sb.add(T.key(e.b));}
const gates=new Set(run.slice.gates.map((g:any)=>T.key(g.at)));
// rows from the boundary
const n=L.points.length; const steps=new Int32Array(n).fill(99); let q:number[]=[]; for(let v=0;v<n;v++) for(let d=0;d<6;d++){const w=L.adjacency[6*v+d]; if(w!==-1&&sel[w]!==sel[v]){steps[v]=0;q.push(v);break;}}
for(let i=0;i<q.length;i++){const v=q[i]; if(steps[v]>5) continue; for(let d=0;d<6;d++){const w=L.adjacency[6*v+d]; if(w!==-1&&steps[w]===99){steps[w]=steps[v]+1;q.push(w);}}}
const bad=new Map<string,any>(); for(const e of T.edgesWith(run.plat,'way')) for(const p of [e.a,e.b]) if((wall.has(T.key(p))&&!gates.has(T.key(p)))||sb.has(T.key(p))) bad.set(T.key(p),{...p,on:wall.has(T.key(p))?'wall':'setback'});
console.log('seed',seed);
for(const b of bad.values()){ let best:any=[1e9]; for(const r of run.slice.routes) for(let j=0;j<r.nodes.length;j++){const p=L.points[r.nodes[j]]; const m=Math.hypot(p.x-b.x,p.y-b.y)/100; if(m<best[0]) best=[m,r.ordinal,j];}
 const r=run.slice.routes.find((x:any)=>x.ordinal===best[1]); const g=run.slice.gates.find((x:any)=>x.ordinal===best[1]); const s=run.slice.solvedRoutes.find((x:any)=>x.ordinal===best[1]);
 console.log('  ',b.on,b.x,b.y,'route',best[1],'node',best[2],Math.round(best[0]*10)/10,'m; gate at',g.routeIndex,Math.round(Math.hypot(g.at.x-b.x,g.at.y-b.y)/100),'m; laid=solved',JSON.stringify(r.nodes)===JSON.stringify(s.nodes));}
for(const r of run.slice.routes){const g=run.slice.gates.find((x:any)=>x.ordinal===r.ordinal); if(!g) continue; const s=r.nodes.slice(Math.max(0,g.routeIndex-14),g.routeIndex+18).map((v:number)=>(sel[v]?'i':'o')+Math.min(steps[v],9)); console.log('  route',r.ordinal,s.join(' '));}
}
