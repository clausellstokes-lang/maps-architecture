const plat = '/home/user/maps-architecture/plat';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const C: any = await import(`${plat}/packages/layout/src/siting/course.ts`);
const mode = process.argv[2];
const fmt = (s: any) => ({ n: s.n, g: s.gates.length, rungs: s.report.gateRungs.map((r: any) => `${r.rung}${r.ordinal}/${r.with}:${r.from}>${r.to}`).join(' '), near: s.report.nearCm.join(','), solvedNear: s.solvedRoutes.map((r: any) => Math.round(C.bendsOf(r.nodes.map((i: number) => s.lattice.points[i]), 4000).nearCm)).join(','), tb: s.solvedRoutes.map((r: any) => C.bendsOf(r.nodes.map((i: number) => s.lattice.points[i]), 4000).turnBacks).join(',') + '>' + s.routes.map((r: any) => C.bendsOf(r.nodes.map((i: number) => s.lattice.points[i]), 4000).turnBacks).join(','), meet: s.report.meetAgain });
if (mode === 'slope') for (const seed of [1, 2, 3, 5]) for (const e of [0.2, 0.3, 0.6]) { const t = performance.now(); const s = L.s3Slice(S.tilted(S.smallSite(seed, { tables: S.EVEN }), e, 0)); console.log(seed, e, JSON.stringify(fmt(s)), Math.round(performance.now() - t)); }
if (mode === 'reroute') for (const [e, n] of [[0.08, 0.03], [0.12, 0.05], [0.2, 0.05]]) for (let seed = 1; seed <= 24; seed++) { const s = L.s3Slice(S.tilted(L.flatFixture(seed, { tables: S.EVEN }), e, n)); const r = s.report.gateRungs.filter((q: any) => q.rung === 'reroute'); if (r.length) console.log(seed, e, n, r.map((q: any) => `${q.ordinal}:${q.from}>${q.to}`).join(' '), s.report.gateRungs.length); }
if (mode === 'twins') {
  const minD = (s: any) => Math.min(Infinity, ...s.gates.flatMap((g: any, i: number) => s.gates.slice(0, i).map((h: any) => Math.hypot(g.at.x - h.at.x, g.at.y - h.at.y))));
  const T0 = S.tablesWith({ ...S.EVEN_GROUND, 'walls/gateLaw/apartM': 0 });
  let k = 0, c = 0;
  for (let seed = 1; seed <= 60; seed++) for (const [e, n] of [[0, 0], [0.1, 0.05], [0.3, 0], [0.15, 0.4]]) { const s = L.s3Slice(S.tilted(S.smallSite(seed, { tables: T0 }), e, n)); c++; const d = minD(s); if (d <= 10000) { k++; const q = L.s3Slice(S.tilted(S.smallSite(seed, { tables: S.EVEN }), e, n)); if (k < 14) console.log(seed, e, n, Math.round(d), '->', Math.round(minD(q)), JSON.stringify(fmt(q).rungs), q.gates.length, q.n); } }
  console.log(k, 'of', c);
}
