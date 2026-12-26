// ROOT=<plat> tsx one.mts '<json job>' …: S1 to S5 of a town, what its later walls share
import { L, K, town } from './town.mts';
import { inside, along, toRing } from './lib.mts';
for (const a of process.argv.slice(2)) {
  const o = JSON.parse(a); const t0 = Date.now(); const t = town({ upTo: 'S5', ...o }); const g = t.out.model.data.get('s5.growth');
  console.log(a, 'ms', Date.now() - t0, 'bugs', t.bugs.join(' | ').slice(0, 300), 'river', g?.slice.bankLater ? `later between=${g.slice.bankLater.between}` : 'none');
  if (!g) continue;
  const l = g.slice.lattice; const old = g.stages[0].wall;
  for (const s of g.stages.slice(1)) {
    const f = (x: number) => Math.round(x / 1e6) / 100;
    console.log('  stage', s.k, s.walled, 'n', s.count.n, 'c', s.crossings.length, 'roads', s.roads.length, 'unserved', s.unserved.map((u: any) => u.why).join(), 'gates', s.gates.filter((q: any) => q.kind === 'main').length, 'water', s.gates.filter((q: any) => q.kind === 'water').length, 'course', JSON.stringify(s.trace?.traced.report.course && { laid: s.trace.traced.report.course.laid, why: s.trace.traced.report.course.why, further: s.trace.traced.report.course.furtherCrossings }), 'loose', s.trace?.strips.loose.map((r: any) => Math.round(r.lengthCm / 10) / 10).join());
    if (s.shared) console.log('   shared', JSON.stringify({ st: s.shared.stretches.map((x: any) => [Math.round(x.lengthCm / 100), x.wedgesCdeg, x.from, x.to]), why: s.shared.why, waists: s.shared.waists }), 'land asked', f(s.shared.land.askedCm2), 'added', f(s.shared.land.addedCm2), 'held', f(s.shared.land.heldCm2), 'ratio', (s.shared.land.heldCm2 / s.shared.land.askedCm2).toFixed(3));
    if (s.wall) { const w = along(s.wall, 200).map((p: any) => toRing(p, old)); console.log('   wall 2 to 1: least off the shared', Math.round(Math.min(...w.filter((d: number) => d > 50)) ), 'near m', w.filter((d: number) => d > 50 && d < 15000).length * 2, 'on it', w.filter((d: number) => d <= 50).length * 2); }
  }
}
