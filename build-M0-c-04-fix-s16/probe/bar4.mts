// the metres of later main road at a wall's foot, river CITY 1 to 20, growth 2.5, S5a/S5b alone
const ROOT = process.env.ROOT!; const L: any = await import(`${ROOT}/packages/layout/src/index.ts`); const F: any = await import(`${ROOT}/packages/layout/test/growth/s5ab/sitefix.ts`); const S: any = await import(`${ROOT}/packages/layout/test/growth/s5ab/support.ts`);
const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y); let sum = 0; let un = 0; let sh = 0;
for (let seed = 1; seed <= 20; seed += 1) {
  const g = F.deriveToS5({ ...L.RIVER_BLUEPRINT, rings: { walls: 2, growth: 2.5 } }, seed, 'default'); const s = L.mainRoadStream(g.slice);
  for (const k of [2, 3]) { const m = L.mainRoadsStep(g, k, s); const t = L.traceStep(g, k); if (!m.ok || !t.ok) throw new Error(`${seed} ${m.detail ?? ''} ${t.detail ?? ''}`); }
  const walls = g.stages.slice(0, 2).map((x: any) => x.wall); const gates = g.stages.flatMap((x: any) => x.gates.filter((q: any) => q.kind === 'main').flatMap((q: any) => S.verticesWith(g.kernel.plat(S.GROUND), 'gate', q.id)));
  let m = 0; for (const st of g.stages) for (const r of st.roads) for (let i = 1; i < r.points.length; i += 1) { const [a, b] = [r.points[i - 1], r.points[i]]; const n = Math.max(1, Math.ceil(dist(a, b) / 200)); for (let j = 0; j < n; j += 1) { const p = { x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n }; if (walls.some((w: any) => S.ringDist(p, w) < 1500) && gates.every((q: any) => dist(p, q) > 6000)) m += dist(a, b) / n / 100; } }
  const u = g.stages.flatMap((x: any) => x.unserved.map((q: any) => `${x.k}${q.why}`)); const h = g.stages.reduce((n: number, x: any) => n + x.short, 0); sum += m; un += u.length; sh += h; console.log(seed, Math.round(m), u.join(), h);
}
console.log('sum', Math.round(sum), 'unserved', un, 'short', sh);
