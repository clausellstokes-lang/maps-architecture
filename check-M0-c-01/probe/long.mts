// long.mts <plat> <family> <seed>... : S3 alone; per town, over the nodes `straighten` moved (the middles of the routes that stand on
// their step's line): short edges and long steps at them that are open by weight and whose line now meets water off a deck or a reservation.
const [plat, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const G: any = await import(`${plat}/packages/layout/src/siting/geom.ts`);
const river = L.RIVER_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const FAM: Record<string, any> = { river, relief60, relief60t: test(relief60), rivert: test(river), smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 } };
const bp = FAM[family];
for (const seedText of seeds) {
  const reg = L.createRegistry(); L.registerBase(reg);
  const product = reg.products.get('base');
  const kept = product.stages.map((s: any) => (['S1', 'S3'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) })));
  product.stages.splice(0, product.stages.length, ...kept);
  const r = L.run(reg, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const s = r.model.data.get('s3.slice');
  const lat = s.lattice; const { points, adjacency, slot, graph } = lat;
  const mids = new Set<number>(); for (const q of s.routes) for (const m of q.middles) mids.add(m);
  let short = 0, long = 0, longAll = 0, longIn = 0; const at: any[] = [];
  const shut = (a: any, b: any): boolean => !(L.edgeCost(lat.costs, a, b, 0, 0, lat.spacingCm) < Infinity);
  for (const u of mids) for (let d = 0; d < 6; d++) {
    const v = adjacency[6 * u + d];
    if (v !== -1 && graph.weights[slot[6 * u + d]] < Infinity && shut(points[u], points[v])) short += 1;
    const z = lat.long?.to[6 * u + d] ?? -1;
    if (z !== -1) { longAll += 1; if (shut(points[u], points[z])) { long += 1; if (at.length < 3) at.push([u, z, points[u], points[z]]); } }
  }
  // and a long step that passes a moved node as its middle, or beside it: any long step of the lattice whose line is shut (whole lattice)
  let any = 0; let total = 0;
  if (lat.long !== undefined) for (let u = 0; u < points.length; u++) for (let d = 0; d < 6; d++) { const z = lat.long.to[6 * u + d]; if (z === -1) continue; total += 1; if (shut(points[u], points[z])) any += 1; }
  console.log(JSON.stringify({ family, seed: Number(seedText), moved: mids.size, shortShut: short, longAtMoved: longAll, longAtMovedShut: long, at, longStepsOfTheLattice: total, ofThemShut: any }));
}
