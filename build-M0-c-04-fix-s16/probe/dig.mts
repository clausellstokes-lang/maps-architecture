// digests of stage 2's wall of dry made towns, base against tree
import { createHash } from 'node:crypto';
const ROOT = process.env.ROOT!; const L: any = await import(`${ROOT}/packages/layout/src/index.ts`); const B: any = await import(`${ROOT}/packages/layout/test/backbone/support.ts`);
for (const [ha, growth] of [[220, 3], [220, 5], [60, 4]]) for (let seed = 1; seed <= 4; seed += 1) {
  const r = B.runSite(L.flatFixture(seed, { frameAreaHa: ha === 220 ? 1600 : 900, walledHa: ha, rings: { walls: 2, growth } })); const g = L.growthStart({ slice: r.slice, commit: r.commit, s4: r.s4, kernel: r.k, water: r.water });
  const m = L.mainRoadsStep(g, 2, L.mainRoadStream(g.slice)); const t = L.traceStep(g, 2); const d = (x: any) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
  console.log(ha, growth, seed, m.ok, t.ok, t.ok && [d([t.value.wall, t.value.gates, t.value.trace.strips]), d(t.value.roads.map((q: any) => q.points)), t.value.roads.length, JSON.stringify(t.value.shared)?.slice(0, 160)]);
}
