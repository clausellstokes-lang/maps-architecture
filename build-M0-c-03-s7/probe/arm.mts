const plat='/home/user/maps-architecture/plat';
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/layout/test/backbone/support.ts`);
const {P,riverRing:R,LEVEL}=S; const rad=L.classGeometryCm(S.T,'through').minRadiusCm;
for (const seed of [1,2,3]) for (const y of [-38000,-40000,-42000,-44000,-45000,-46000,-48000,-50000]) {
  const faces=[R(-100_000,100_000,-61_000,-57_000),R(44_000,46_000,-56_900,0)];
  const sl={id:'bridge:0',a:P(32_000,-57_000),b:P(28_000,-61_000)}; const arm={id:'bridge:1',a:P(44_000,y),b:P(46_000,y)};
  const site=S.smallSite(seed,{faces,decks:[sl,arm]},LEVEL); const s=L.s3Slice(site); const lat=s.lattice; const rg=L.routeGraph(lat); const pts=lat.points;
  const far=(g:any)=>Math.hypot(g.at.x-32000,g.at.y+57000); const g=s.gates.reduce((a:any,b:any)=>far(a)<=far(b)?a:b); const n=s.routes.find((q:any)=>q.ordinal===g.ordinal).nodes; const at=n[g.routeIndex+5];
  const mask=Uint8Array.from(s.levelSet.selected,(v:any)=>v===1?0:1);
  let end=-1,bd=Infinity; for(let i=0;i<pts.length;i++) if(lat.rim[i]===1&&pts[i].y>-57000){const d=Math.hypot(pts[i].x-60000,pts[i].y+99900); if(d<bd){bd=d;end=i;}}
  const w=L.solve(rg,[at],[end],{class:'through',mask,excludedDecks:new Set(['bridge:0'])}); const d=L.solve(rg,[at],[end],{class:'through',mask,excludedDecks:new Set(['bridge:0','bridge:1'])});
  console.log(seed,y,'gate',g.at.x,g.at.y,'end',pts[end].x,pts[end].y,w.ok&&d.ok?(w.cost/d.cost).toFixed(2):'-',w.ok?L.crossingsOf(rg,w.nodes).map((c:any)=>c.deck.id+L.approachUsable(rg,w.nodes,c,rad)).join():'', 'mid', Math.hypot(45000-30000,y+59000)|0);
}
