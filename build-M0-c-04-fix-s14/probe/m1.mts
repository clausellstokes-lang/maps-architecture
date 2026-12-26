import { L, M, made, along, toRing, inside } from './lib.mts';
const o = JSON.parse(process.argv[2] ?? '{}');
const t0 = Date.now();
const r = made(o);
const s = r.slice; const site = r.site; const l = s.lattice;
console.log('s3', Date.now() - t0, 'stages', site.land.stagesHa.map((v: number) => v.toFixed(1)), site.land.regimes, 'river', JSON.stringify(s.report.river));
console.log('s4', r.s4.report.unserved, r.s4.bridges.map((b: any) => `${b.id} ${b.state} ${b.way}`));
const st = L.growthStart({ slice: s, commit: r.commit, s4: r.s4, kernel: r.k, water: r.water });
const stream = L.mainRoadStream(s); const med = (v: number[]) => v.sort((a, b) => a - b)[Math.floor(v.length / 2)];
const K = site.land.stagesHa.length;
for (let k = 2; k <= K; k += 1) {
  const m = L.mainRoadsStep(st, k, stream); if (!m.ok) { console.log(k, 'refused', m.code, m.detail); break; }
  const t = L.traceStep(st, k); if (!t.ok) { console.log(k, 'trace refused', t.code, t.detail); break; }
  const g = st.stages[k - 1]; const b = g.boundary; if (!b) { console.log('folded'); continue; }
  const cell = l.cellAreaCm2; let far = 0, wet = 0, strip = 0; const prevWall = st.stages.slice(0, k).map((x: any) => x.wall).filter(Boolean).at(-1);
  b.set.selected.forEach((v: number, i: number) => { if (v !== 1) return; const p = l.points[i]; if (l.water[i]) wet += 1; else if (s.bankLater?.own[i] === 0) far += 1; });
  console.log(`k${k}`, g.regime, 'n', g.count.n, 'c', g.crossings.length, 'picks', g.picks.length, 'short', g.short, 'roads', g.roads.length, 'unserved', JSON.stringify(g.unserved), 'rings', b.set.rings, 'landcells', b.set.landCm2 / cell, 'thr', b.landCm2 / cell, 'asked', (b.askedCm2 / cell).toFixed(1), 'far ha', (far * cell / 1e8).toFixed(2), 'wet', wet, 'filled', b.set.filled, 'long', JSON.stringify(g.longBridges));
  if (g.walled) {
    const e = along(b.set.outline).map((p: any) => (inside(r.ring, p) ? -1 : 1) * toRing(p, r.ring)); console.log(' edge to river min', Math.min(...e).toFixed(0), 'median of <60m', med(e.filter((v: number) => v < 6000))?.toFixed(0));
    const w = along(g.wall); console.log(' wall to river min', Math.min(...w.map((p: any) => (inside(r.ring, p) ? -1 : 1) * toRing(p, r.ring))).toFixed(0), 'course', JSON.stringify(g.trace.traced.report.course));
    const w1 = st.stages[0].wall; const near = w.filter((p: any) => toRing(p, r.ring) < 6000).map((p: any) => toRing(p, w1)); console.log(' walls apart by river', Math.min(...near).toFixed(0), 'all', Math.min(...w.map((p: any) => toRing(p, w1))).toFixed(0));
    console.log(' gates', g.gates.map((q: any) => q.kind + ':' + q.way).join(' '));
  }
}
console.log('ms', Date.now() - t0);
