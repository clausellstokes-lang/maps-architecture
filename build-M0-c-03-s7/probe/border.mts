const plat='/home/user/maps-scratch/waves/build-M0-c-03-s7/tree1/plat';
const L: any = await import(`${plat}/packages/layout/src/index.ts`); const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT; const bp={ ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 };
for (const seed of process.argv.slice(2).map(Number)) {
  const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base');
  pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => (['S1', 'S3', 'S4'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) }))));
  const r = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); const s4=r.model.data.get('s4'); const p=r.model.plats.get('ground/0');
  for (const q of s4.routes.filter((x:any)=>x.part==='outward')) { const e=q.points.at(-1).at; const near:any[]=[];
    for (let h=0;h<2*p.slots.pair.top;h++) { if(!K.isHalfEdgeLive(p,h)) continue; const v=p.halfEdges.origin[h]; const d=Math.hypot(p.vertices.x[v]-e.x,p.vertices.y[v]-e.y); if (d<300) { const w=K.dest(p,h); near.push([p.vertices.x[v],p.vertices.y[v],'->',p.vertices.x[w],p.vertices.y[w],K.rowsOn(p,'edge',h).map((x:any)=>K.rowKey(p,x).role+':'+K.rowKey(p,x).entity).join('+')].join(' ')); } }
    console.log(seed,q.id,JSON.stringify(q.points.slice(-3).map((x:any)=>[x.at.x,x.at.y,x.pin])),'\n   ',near.join('\n    ')); }
}
