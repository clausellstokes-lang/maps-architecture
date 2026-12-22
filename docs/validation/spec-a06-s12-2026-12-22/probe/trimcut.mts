// the between-stage trim's two calls on the bare kernel: S along y=2000, U joining it at an angle beyond the boundary, the cut `gap` cm before the junction
const W=`/home/user/maps-scratch/${process.argv[2]}/plat/packages/kernel`;
const TX=await import(`${W}/src/tx/index.ts`),IC=await import(`${W}/src/insert/index.ts`),T=await import(`${W}/test/tx/support.ts`),A=await import(`${W}/src/arena/index.ts`);
for(const ang of [30,45,60,90]) for(const gap of [10,20,26,30,40,49,60]){ const p=T.framed(); const run=(l:number,f:any)=>TX.tx(p,T.spec(l,{rederivesFrom:0}),f);
 run(1,(o:any)=>IC.insertChain(o,[T.pt(500,2000),T.pt(3500,2000)],[{role:'way',entity:'S'}],'mandatory'));
 const a=ang*Math.PI/180; run(1,(o:any)=>IC.insertChain(o,[T.pt(Math.round(2000-900*Math.cos(a)),Math.round(2000+900*Math.sin(a))),T.pt(2000,2000)],[{role:'way',entity:'U'}],'mandatory'));
 let cv=''; const r=run(1,(o:any)=>{ let h=-1; for(let e=0;e<p.slots.pair.top;e++) if(A.isHalfEdgeLive(p,2*e)){const O=p.halfEdges.origin,x=p.vertices.x,y=p.vertices.y; if(y[O[2*e]]===2000&&y[O[2*e+1]]===2000&&Math.min(x[O[2*e]],x[O[2*e+1]])===500) h=2*e;}
  const s=IC.splitThrough(o,h,T.pt(2000-gap,2000),{role:'junction',entity:'j:new',ordinal:0}); if(!s.ok) return s; const v=s.value; cv=`${p.vertices.x[v]}`; return TX.removeEdges(o,{chain:{role:'way',entity:'S'},from:T.pt(p.vertices.x[v],p.vertices.y[v]),to:T.pt(3500,2000)}); });
 console.log(ang,'deg, gap',gap,'cut at',cv,r.ok?'ok':`${r.code} ${String(r.detail).slice(0,120)}`);}
