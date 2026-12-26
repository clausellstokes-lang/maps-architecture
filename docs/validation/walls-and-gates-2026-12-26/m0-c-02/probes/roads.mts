import { STAGES } from '@plat/kernel'; import { commitOuterRing, layStrips } from '@plat/layout';
import { densify, GROUND, kernelFor, P, smallSite } from '../../packages/layout/test/enceinte/support.ts';
const spec = (s: number): any => ({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: s }, stage: s, rederivesFrom: s, workLimit: 10_000_000 });
for (const off of [900, 1000, 1200, 1500, 1800, 2500]) for (const tilt of [0, 137]) {
  const site = smallSite(2); const { k } = kernelFor(site); commitOuterRing(site, k); const X = 30000;
  const ring = [P(-30000, -30000), P(X, -30000), P(X, -10000), P(X, 10000), P(X, 30000), P(-30000, 30000)];
  k.tx(spec(STAGES.S5), (o) => k.geom.insertChain(o, ring, [{ role: 'wall', entity: 'enceinte:1' }], 'mandatory', { closed: true }));
  const shared: any[] = Array.from({ length: 9 }, (_, i) => P(X + off + (i % 2 ? tilt : 0), 10000 + 2500 * i / 1)).filter((q) => q.y <= 27500).concat([P(X + 6000, 28000), P(X + 9000, 28000)]);
  const a = [P(20000, -10000), P(X, -10000), P(X + off, -10000), P(X + off, 0), ...shared], b = [P(20000, 10000), P(X, 10000), ...shared]; const way = (gate: string, at: any, path: any[]) => ({ kind: 'way' as const, gate, at, path, halfWidthCm: 700 });
  const stops = [way('gate:0', ring[2], a.slice(0, 5)), way('gate:1', ring[3], b.slice(0, 6))]; const r: any = layStrips({ id: 'enceinte:1', trace: { role: 'wall', entity: 'enceinte:1' }, gates: ['gate:0', 'gate:1'] } as any, site.tables.table('walls').row('era.default'), k, { stops, corridors: [way('gate:0', ring[2], a), way('gate:1', ring[3], b)] as any, frame: site.frameRing });
  console.log(off, tilt, r.ok ? JSON.stringify(r.value.faces) + ' loose ' + r.value.loose.map((q: any) => Math.round(q.lengthCm)).join() + ' longest outer near the road ' + Math.round(Math.max(0, ...r.value.lines.outer.flatMap((l: any[]) => l.slice(1).flatMap((q, i) => (q.x > X && l[i].x > X && q.y > 10000 && q.y < 29000 ? [Math.hypot(q.x - l[i].x, q.y - l[i].y)] : []))))) : r.detail);
}
