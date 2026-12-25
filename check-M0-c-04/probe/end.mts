// check/M0-c-04-close-s10 — a later road's end against the frame. end.mts <plat root> <kind> <seed> <way id> [key=value ...]
const [root, kind, seedText, wayId, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((x) => x.split('=')));
const L = await import(`${root}/packages/layout/src/index.ts`);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const S = await import(`${root}/packages/layout/src/backbone/stage.ts`);
const base: Record<string, unknown> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief60: F.RELIEF_60, relief3000: F.RELIEF_3000 };
let bp: any = { ...(base[kind] as object) };
if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
if (opt.test !== undefined) bp = F.testSized(bp);
if (opt.rings === 'drawn') bp.rings = 'drawn';
const registry = L.createRegistry();
L.registerBase(registry);
const product = registry.products.get('base');
const kept = product.stages.filter((s: any) => ['S1', 'S3', 'S4', 'S5'].includes(K.stageText(s.id)));
product.stages.splice(0, product.stages.length, ...kept);
const out = L.run(registry, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const g = out.model.data.get('s5.growth');
const lat = g.slice.lattice; const f = lat.frame;
const off = (p: any) => Math.min(p.x - f.minX, f.maxX - p.x, p.y - f.minY, f.maxY - p.y);
console.log('frame', JSON.stringify(f), 'spacing', lat.spacingCm, 'water faces', lat.costs.water.faces.length);
for (const st of g.stages) for (const r of st.roads) {
  if (wayId !== 'all' && r.way.id !== wayId) continue;
  const n = r.nodes; const last = n[n.length - 1];
  const pl = lat.points[last]; const pp = lat.points[n[n.length - 2]];
  const ends = S.frameEnds(pp, pl, g.slice.site.frameRing, lat.spacingCm);
  console.log(r.way.id, 'stage', st.k, 'walled', st.walled, 'forked', r.forked, 'level', r.level, 'nodes', n.length, 'last node', last, JSON.stringify(pl), 'rim', lat.rim[last], 'off', off(pl),
    'rim nodes on course', n.filter((i: number) => lat.rim[i] === 1).length, 'first rim idx', n.findIndex((i: number) => lat.rim[i] === 1),
    'tail offs', n.slice(-12).map((i: number) => Math.round(off(lat.points[i]))).join(' '),
    'points tail', JSON.stringify(r.points.slice(-4)), 'end off', off(r.points[r.points.length - 1]), 'frameEnds', JSON.stringify(ends));
}
