const [plat, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`); const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT; const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const F: any = { river, relief60, rivert: test(river), relief60t: test(relief60) , smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 }};
for (const seed of seeds) {
  const bp = F[family]; const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base');
  pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => (['S1', 'S3', 'S4'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) }))));
  const r = L.run(reg, { ...bp, seed: Number(seed) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const s = r.model.data.get('s3.slice'); const s4 = r.model.data.get('s4'); const p = r.model.plats.get('ground/0');
  const f = s.lattice.frame; const V: any[] = [];
  const seen = new Set<number>(); const border = new Set<number>(); for (let h = 0; h < 2 * p.slots.pair.top; h += 2) { if (K.isHalfEdgeLive(p, h) && K.rowsOn(p, 'edge', h).some((q: any) => K.rowKey(p, q).role === 'border')) { border.add(p.halfEdges.origin[h]); border.add(K.dest(p, h)); } }
  for (let h = 0; h < 2 * p.slots.pair.top; h += 1) { if (!K.isHalfEdgeLive(p, h - h % 2)) continue; const v = p.halfEdges.origin[h]; if (seen.has(v)) continue; seen.add(v); V.push([p.vertices.x[v], p.vertices.y[v], h, v]); }
  for (const q of s4.routes.filter((x: any) => x.part === 'outward')) {
    const e = q.points.at(-1).at; const inset = Math.min(e.x - f.minX, f.maxX - e.x, e.y - f.minY, f.maxY - e.y);
    const near = V.map((v) => [Math.round(Math.hypot(v[0] - e.x, v[1] - e.y)), v] as any).sort((a: any, b: any) => a[0] - b[0]).slice(0, 2).map(([d, v]: any) => [d, v[0] - e.x, v[1] - e.y, Math.min(v[0] - f.minX, f.maxX - v[0], v[1] - f.minY, f.maxY - v[1])]);
    const w = s4.network.ways.filter((x: any) => JSON.stringify(x.from) === JSON.stringify(q.from)).map((x: any) => [x.id, x.to.kind, x.to.id]);
    const bv = V.filter((v: any) => Math.hypot(v[0] - e.x, v[1] - e.y) <= 142).some((v: any) => border.has(v[3]));
    if (near[0][0] !== 0) console.log(bv ? 'BORDER' : 'NOT-BORDER', family, seed, q.id, 'inset', inset, 'end', e.x, e.y, 'nearest vertices [d,dx,dy,inset]', JSON.stringify(near), JSON.stringify(w), 'merges', JSON.stringify(s4.report.merges.map((m: any) => [m.kept, m.merged, Math.round(m.distanceCm)])).slice(0, 300));
  }
}
