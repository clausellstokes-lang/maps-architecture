const [root] = process.argv.slice(2);
const S = await import(`${root}/packages/layout/test/growth/s5ab/support.ts`);
const L = await import(`${root}/packages/layout/src/index.ts`);
const { EVEN } = await import(`${root}/packages/layout/test/siting/support.ts`);
const out: string[] = []; const starts: number[] = [];
for (let seed = 1; seed <= 8; seed++) {
  const g = S.grow(L.flatFixture(seed, { tables: EVEN }));
  for (const r of g.growth.stages.at(-1).roads.filter((x: any) => x.forked)) {
    const f = r.from.at; const st = g.plat; const ways = S.roleEdges(st, 'way').get(r.from.way);
    // direction of the road away from the centre near f: use radial-most neighbour chain 100 m
    const k = (p: any) => `${p.x},${p.y}`; const nb = new Map<string, any[]>(); for (const [a, b] of ways) { (nb.get(k(a)) ?? nb.set(k(a), []).get(k(a))!).push(b); (nb.get(k(b)) ?? nb.set(k(b), []).get(k(b))!).push(a); }
    const go = (q: any) => { let p = f, d = 0; for (;;) { const l = Math.hypot(q.x - p.x, q.y - p.y); if (d + l >= 10000) { const t = (10000 - d) / l; return { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) }; } d += l; const n = (nb.get(k(q)) ?? []).find((z) => k(z) !== k(p)); if (!n) return q; p = q; q = n; } };
    const on = (nb.get(k(f)) ?? []).map(go).sort((a: any, b: any) => Math.hypot(b.x, b.y) - Math.hypot(a.x, a.y))[0]; const mine = (() => { let d = 0; const P = r.points; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y); if (d + l >= 10000) { const t = (10000 - d) / l; return { x: P[i - 1].x + t * (P[i].x - P[i - 1].x), y: P[i - 1].y + t * (P[i].y - P[i - 1].y) }; } d += l; } return P.at(-1); })();
    let a = Math.abs(Math.atan2(on.y - f.y, on.x - f.x) - Math.atan2(mine.y - f.y, mine.x - f.x)) * 180 / Math.PI; if (a > 180) a = 360 - a; out.push(a.toFixed(0)); starts.push(Math.round(Math.hypot(f.x, f.y) / 100));
  }
}
const s = out.map(Number).sort((a, b) => a - b); starts.sort((a, b) => a - b);
console.log(s.length, 'angles', s.join(' '), 'median', s[s.length >> 1], 'mean', (s.reduce((a, b) => a + b, 0) / s.length).toFixed(1), 'starts median', starts[starts.length >> 1]);
