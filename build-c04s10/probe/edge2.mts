const [root] = process.argv.slice(2);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const rows: [string, any, number][] = [];
for (let s = 1; s <= 6; s++) rows.push(['flat', { ...L.FLAT_BLUEPRINT, rings: { walls: 2, growth: 1.6 } }, s], ['river', { ...L.RIVER_BLUEPRINT, rings: { walls: 2, growth: 1.6 } }, s], ['relief60', F.RELIEF_60, s], ['relief3000', F.RELIEF_3000, s]);
for (const [n, bp, s] of rows) {
  const st = F.deriveToS5(bp, s, 'default');
  const t0 = performance.now(); const again = L.fieldT(st.slice.lattice, st.slice.solvedRoutes, st.slice.field.a); const ms = performance.now() - t0; void again;
  const edge = (T: any) => L.stageBoundary(T, 2, st.slice.site.land, { enclosure: st.enclosure, roundReachCm: 15000 }).set.outline;
  const [a, b] = [edge(st.slice.field), edge(st.field)];
  const gap = Math.max(...a.map((p: any) => S.ringDist(p, b)), ...b.map((p: any) => S.ringDist(p, a)));
  console.log(n, s, 'edge moves', (gap / 100).toFixed(0), 'm; one fieldT', ms.toFixed(0), 'ms');
}
