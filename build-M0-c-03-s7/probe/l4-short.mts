// l4-short.mts <plat> <family> <seed>...: for each road short of the edge, its rungs, course and every way to the frame
const [plat, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`); const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const S: any = await import(`${plat}/packages/layout/src/backbone/stage.ts`); const G: any = await import(`${plat}/packages/layout/src/siting/geom.ts`);
const river = L.RIVER_BLUEPRINT; const F: any = { rivert: { ...river, size: { ...river.size, areaHa: 900 }, walledHa: 30 }, river, smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 }, relief60: { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' } };
for (const seed of seeds) {
  const bp = F[family]; const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base');
  pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => (['S1', 'S3', 'S4'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) }))));
  const r = L.run(reg, { ...bp, seed: Number(seed) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const s = r.model.data.get('s3.slice'); const s4 = r.model.data.get('s4'); const la = s.lattice; const f = la.frame;
  const wet = (a: any, b: any) => la.costs.water.faces.some((g: any) => G.segmentMeetsRing(g, a, b));
  for (const q of s4.routes.filter((x: any) => x.part === 'outward')) {
    const e = q.points.at(-1).at; const inset = Math.min(e.x - f.minX, f.maxX - e.x, e.y - f.minY, f.maxY - e.y); if (inset === 0) continue;
    const o = s4.outward.find((x: any) => q.id === `gate:${x.ordinal}/out`); const own = s.routes.find((x: any) => x.ordinal === o.ordinal).nodes; const ns = o.nodes;
    const ins = (n: number) => { const p = la.points[n]; return Math.round(Math.min(p.x - f.minX, f.maxX - p.x, p.y - f.minY, f.maxY - p.y)); };
    const drys = (n: number) => S.frameEnds(la.points[n], la.points[n], s.site.frameRing, la.spacingCm).every((x: any) => !wet(la.points[n], x.at));
    console.log(family, seed, q.id, 'inset', inset, 'rungs', JSON.stringify(s4.report.rungs.filter((x: any) => x.route === q.id).map((x: any) => [x.rung, x.held, x.target])), 'kept', ns.at(-1) === own.at(-1), 'len', ns.length, 'tail(rim,inset,dry,water)', JSON.stringify(ns.slice(-6).map((n: number) => [la.rim[n], ins(n), drys(n), la.water[n]])), 'ways', JSON.stringify(S.frameEnds(q.points.at(-2).at, e, s.site.frameRing, la.spacingCm).map((x: any) => [x.at.x - e.x, x.at.y - e.y, wet(e, x.at)])), 'dry rims', [...la.rim.keys()].filter((i: number) => la.rim[i] === 1 && drys(i)).length, 'of', [...la.rim.keys()].filter((i: number) => la.rim[i] === 1).length);
  }
}
