const [root, ev] = process.argv.slice(2);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const { EVEN } = await import(`${root}/packages/layout/test/siting/support.ts`);
let tot = 0; const per: string[] = [];
for (let seed = 1; seed <= 8; seed++) {
  const g = S.grow(L.flatFixture(seed, ev === 'even' ? { tables: EVEN } : {}));
  const st = g.growth.stages.at(-1); let near = 0;
  st.roads.forEach((r: any, i: number) => { for (const o of st.roads.slice(0, i)) { for (let a = 1; a < r.points.length; a++) { const [p, q] = [r.points[a - 1], r.points[a]]; const l = Math.hypot(q.x - p.x, q.y - p.y); const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; let d = Infinity; for (let b = 1; b < o.points.length; b++) d = Math.min(d, S.segDist(m, o.points[b - 1], o.points[b])); if (d < 15000) near += l; } } });
  tot += near; per.push((near / 100).toFixed(0));
}
console.log(ev, 'metres of new road within 150 m of another new one:', per.join(' '), 'sum', (tot / 100).toFixed(0));
