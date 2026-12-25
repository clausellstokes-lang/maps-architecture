const [root] = process.argv.slice(2);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const { EVEN } = await import(`${root}/packages/layout/test/siting/support.ts`);
for (const seed of [1, 2, 3]) {
  const g = S.grow(L.flatFixture(seed, { tables: EVEN }));
  for (const r of g.growth.stages.at(-1).roads) {
    let t = 0, len = 0; const p = r.points;
    for (let i = 1; i + 1 < p.length; i++) { const a = Math.atan2(p[i].y - p[i - 1].y, p[i].x - p[i - 1].x), b = Math.atan2(p[i + 1].y - p[i].y, p[i + 1].x - p[i].x); let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d; t += d * 180 / Math.PI; }
    for (let i = 1; i < p.length; i++) len += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
    console.log(seed, r.way.id, r.forked, 'level', r.level, 'turn', t.toFixed(0), 'km', (len / 1e5).toFixed(2), 'per km', (t / (len / 1e5)).toFixed(0), 'ratio', (len / Math.hypot(p[0].x - p.at(-1).x, p[0].y - p.at(-1).y)).toFixed(3));
  }
}
