const [root] = process.argv.slice(2);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const { drawRings } = await import(`${root}/packages/layout/src/fixtures/flat.ts`);
const { EVEN } = await import(`${root}/packages/layout/test/siting/support.ts`);
for (const even of [false, true]) for (const seed of [1, 7, 101, 2]) for (const o of [0.12]) {
  const s0 = L.flatFixture(seed); const rings = { ...drawRings(s0.townKey, s0.rungProfile.stageRows), outside: o };
  const g = S.grow(L.flatFixture(seed, { rings, ...(even ? { tables: EVEN } : {}) })).growth; const st = g.stages.at(-1), pr = g.stages.at(-2).boundary.set.selected; const lat = g.slice.lattice;
  const e = S.roleEdges(g.kernel.plat(g.key), 'way'); const roads = g.ways.filter((w: any) => ['primary', 'through'].includes(w.class)).flatMap((w: any) => e.get(w.id) ?? []);
  const own = lat.points.filter((_p: any, i: number) => st.boundary.set.selected[i] === 1 && pr[i] !== 1);
  const near = own.filter((p: any) => roads.some(([a, b]: any) => S.segDist(p, a, b) <= 10000)).length;
  console.log(even ? 'even' : 'drawn land', seed, 'ha', (own.length * lat.cellAreaCm2 / 1e8).toFixed(1), 'near100', (near / own.length).toFixed(3));
}
