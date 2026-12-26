const ROOT = process.env.ROOT!; const L: any = await import(`${ROOT}/packages/layout/src/index.ts`); const Sp: any = await import(`${ROOT}/packages/layout/test/growth/s5ab/support.ts`);
const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y); const { ringDist } = Sp;
const begins = (k: number, seed = 1) => { const b = Sp.baseRun(L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30 })); const s = L.growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k }); if (k === 3) { L.mainRoadsStep(s, 2, L.mainRoadStream(b.slice)); L.traceStep(s, 2); } return s; };
const brg = (s: any, p: any) => { const c = s.slice.site.centre; return ((Math.atan2(p.x - c.x, p.y - c.y) * 180) / Math.PI + 360) % 360; };
const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
const frameAt = (s: any, b: number, deg: number) => { const { rim, points } = s.slice.lattice; rim.forEach((v: number, i: number) => { if (v === 1 && gap(brg(s, points[i]), b) > deg) rim[i] = 0; }); };
const foot = (s: any, r: any, l: any[]) => r.nodes.map((v: number) => s.slice.lattice.points[v]).filter((p: any) => dist(p, r.pick.at) >= 8000 && ringDist(p, l) < 4500).length;
const step = (s: any, k: number) => { const m = L.mainRoadsStep(s, k, L.mainRoadStream(s.slice)); return m.ok ? m.value : `${m.code} ${m.detail}`; };
const mk = (seed: number, sp: number) => { const site = L.flatFixture(seed, { frameAreaHa: 400, walledHa: 30, rings: { walls: 2, growth: 2.5 } }); const b = Sp.baseRun({ ...site, tables: Sp.regimesWith('ribbon', 'mainRoadSpacingM.CITY', sp) }); const s = L.growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k }); const m = L.mainRoadsStep(s, 2, L.mainRoadStream(b.slice)); const t = L.traceStep(s, 2); if (!t.ok) throw new Error(t.detail); return s; };
for (const seed of [1, 2, 3, 4, 5]) for (const sp of [250, 200]) for (const turn of [null, 90, -90]) {
  const twin = mk(seed, sp); const b = step(twin, 3); const s = mk(seed, sp); const inner = new Set(b.boundary.set.contourEdges.map((e: any) => e[0])); const g = s.slice.lattice.graph;
  for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (inner.has(u) || inner.has(g.targets[e])) g.weights[e] = Infinity;
  if (turn !== null) frameAt(s, turn, 30);
  const st = step(s, 3); const wall = s.stages[1].wall; console.log(seed, sp, turn, typeof st === 'string' ? st : st.roads.map((r: any) => [r.pick.outside ? 'out' : 'in', Math.round(r.pick.bearingCdeg / 100), foot(s, r, wall), r.nodes.length, Math.round(ringDist(r.from.at, wall) / 100)].join('/')).join(' '), st.unserved?.map((u: any) => u.why).join());
}
