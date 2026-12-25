const plat='/home/user/maps-architecture/plat';
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/layout/test/backbone/support.ts`);
const LEVEL = S.waysWith('graph', 'grainAcross', 0, S.waysWith('graph', 'groundVary', 0)); const {P,riverRing:R}=S;
const faces = [R(-100_000, 100_000, -61_000, -57_000), R(-100_000, 100_000, 57_000, 61_000), R(-62_000, -58_000, -56_900, 56_900), R(58_000, 62_000, -56_900, 56_900)];
const rad=L.classGeometryCm(S.T,'through').minRadiusCm; console.log('radius',rad);
for (const seed of [1,2,3]) for (const x of [44000,48000]) for (const [dx] of [[2300],[4000],[5000],[6000]]) for (const sg of [1,-1]) {
  const SL={id:'bridge:0',a:P(x,-57000),b:P(x+sg*dx,-61000)}; const SQ={id:'bridge:1',a:P(58000,-40000),b:P(62000,-40000)};
  const site=S.smallSite(seed,{faces,decks:[SL,SQ]},LEVEL); const lat=L.buildLattice(site,L.siteCosts(site)); const rg=L.routeGraph(lat); const pts=lat.points;
  const from=S.nearest(pts,P(38000,-30000)); const south=S.nearest(pts,P(60000,-99900)); const east=S.nearest(pts,P(99900,-40000));
  const o=L.solve(rg,[from],[south],{class:'through',excludedDecks:new Set([SQ.id])}); const e=L.solve(rg,[from],[east],{class:'through',excludedDecks:new Set([SL.id])});
  const u=(q:any)=>q.ok?L.crossingsOf(rg,q.nodes).map((c:any)=>`${c.deck.id}:${L.approachUsable(rg,q.nodes,c,rad)}`).join():'none';
  console.log(seed,x,sg*dx,u(o),'|',u(e));
}
