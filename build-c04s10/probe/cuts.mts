const [root] = process.argv.slice(2);
const S = await import(`${root}/packages/layout/test/growth/s5cd/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
for (const [seed, fx] of [[2, { frameAreaHa: 900, rings: { walls: 2, growth: 1.6 } }], [2, { frameAreaHa: 400, walledHa: 60, rings: { walls: 2, growth: 1.6 } }]] as any[]) {
  const g = S.grownRun(L.flatFixture(seed, fx)); const st = g.run.state;
  for (const p of g.run.prune) {
    const o = st.stages[p.k - 1].boundary.set.outline; const d = (q: any) => Math.min(...o.map((a: any, i: number) => S.segDist(q, a, o[(i + 1) % o.length])));
    for (const t of p.trimmed) { const x = d(t.cutAt); if (x > 0.8) { const s = g.run.growth[p.k - 1].streets.find((z: any) => z.way.id === t.way); console.log('trim', seed, JSON.stringify(fx).slice(0, 40), 'k', p.k, t.way, JSON.stringify(t.cutAt), 'off the edge', x.toFixed(2), 'cm; edge vertex within', Math.min(...o.map((a: any) => Math.hypot(a.x - t.cutAt.x, a.y - t.cutAt.y))).toFixed(1), 'class', s?.way.class); } }
  }
  for (const r of g.run.growth) { const gs = st.stages[r.k - 1]; if (gs.walled) continue; const o = gs.boundary.set.outline; for (const s of r.streets) for (const q of s.points) if (!S.insideRing(o, q)) { const x = Math.min(...o.map((a: any, i: number) => S.segDist(q, a, o[(i + 1) % o.length]))); console.log('point outside', seed, s.way.id, JSON.stringify(q), x.toFixed(2), 'cm; edge vertex', Math.min(...o.map((a: any) => Math.hypot(a.x - q.x, a.y - q.y))).toFixed(1)); } }
}
