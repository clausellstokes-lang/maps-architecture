const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
for (const [seed, e, n] of [[2, .2, .05], [11, .2, .05], [13, .2, .05], [16, .2, .05], [17, .2, .05], [23, .2, .05], [1, .3, .1], [2, .3, .1], [3, .3, .1], [4, .3, .1], [5, .3, .1]]) {
  const s = L.s3Slice(S.tilted(L.flatFixture(seed, { tables: S.EVEN }), e, n)); const g = s.lattice.graph; const sel = s.levelSet.selected; const w = Float64Array.from(g.weights); for (let u = 0; u < g.n; u++) for (let q = g.offsets[u]; q < g.offsets[u + 1]; q++) if (sel[u] || sel[g.targets[q]]) w[q] = Infinity;
  const rim = s.lattice.points.map((_: any, i: number) => i).filter((i: number) => s.lattice.rim[i] === 1);
  for (const r of s.report.gateRungs) { if (r.rung !== 'reroute') { console.log(seed, r.rung, r.ordinal, r.with); continue; } const t = s.solvedRoutes.find((q: any) => q.ordinal === r.ordinal); const out = t.nodes.findIndex((v: number) => sel[v] === 0); const c = K.astar({ ...g, weights: w }, t.nodes[out], rim); console.log(seed, e, 'reroute', r.ordinal, r.from, r.to, c.value.nodes.at(-1)); }
}
