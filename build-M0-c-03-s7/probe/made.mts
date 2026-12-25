const plat='/home/user/maps-architecture/plat';
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const S: any = await import(`${plat}/packages/layout/test/backbone/support.ts`);
const LEVEL = S.waysWith('graph', 'grainAcross', 0, S.waysWith('graph', 'groundVary', 0));
const P=S.P;
for (const [x0,x1] of [[-100000,100000],[-70000,70000]]) for (const dy of [58000, 45000]) for (const two of [false,true]) for (let seed=1; seed<=8; seed++) {
  const SITE={id:'bridge:0',a:P(0,-dy),b:P(0,-dy-2000)};
  const ring=S.riverRing(x0,x1,-dy-2000,-dy);
  const site=S.smallSite(seed,{faces:[ring],decks:[SITE]},LEVEL);
  const s=L.s3Slice(site,two?{requestedBearingsCdeg:[18000]}:{});
  const pts=s.lattice.points;
  const o=s.gates.map((g:any)=>{const n=s.routes.find((q:any)=>q.ordinal===g.ordinal).nodes; const e=pts[n[n.length-1]]; const c=n.some((v:number,i:number)=>i>g.routeIndex&&i+1<n.length&&(pts[v].y>-dy-1000)!==(pts[n[i+1]].y>-dy-1000)&&Math.abs(pts[v].x)<5000); return `${g.ordinal}:${g.bearingCdeg/100|0}->${e.x/100|0},${e.y/100|0}${c?' X':''}`;});
  console.log(x0,dy,two,seed,o.join(' | '));
}
