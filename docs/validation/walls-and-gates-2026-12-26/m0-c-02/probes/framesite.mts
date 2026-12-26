import { STAGES } from '@plat/kernel'; import { commitOuterRing, layStrips } from '@plat/layout';
import { edgesWith, densify, GROUND, handBuildWater, kernelFor, P, smallSite } from '../../packages/layout/test/enceinte/support.ts';
const spec = (s: number): any => ({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: s }, stage: s, rederivesFrom: s, workLimit: 10_000_000 });
for (const off of [6, -6, 0, 20, 25, 30]) for (const inset of [1500, 1510, 1490]) {
  const site = smallSite(2); const { plat, k } = kernelFor(site); commitOuterRing(site, k); const F = Math.max(...site.frameRing.map((q) => q.x));
  const river = [P(-F - 5000, 20000), P(0, 20000), P(F + off, 20000), P(F + 8000, 20000), P(F + 8000, 24000), P(F + off, 24000), P(0, 24000), P(-F - 5000, 24000)];
  const water = handBuildWater(k, river);
  const b = k.tx(spec(STAGES.S3), (o) => k.geom.insertChain(o, site.frameRing, [{ role: 'border', entity: site.terrain.id }], 'mandatory', { closed: true }));
  const X = F - inset; const wall = [P(40000, -30000), P(X, -30000), P(X, 20000), P(X, 24000), P(X, 50000), P(40000, 50000), P(40000, 24000), P(40000, 20000)];
  const t = k.tx(spec(STAGES.S5), (o) => k.geom.insertChain(o, wall, [{ role: 'wall', entity: 'enceinte:1' }], 'mandatory', { closed: true }));
  const r: any = layStrips({ id: 'enceinte:1', trace: { role: 'wall', entity: 'enceinte:1' }, gates: [] } as any, site.tables.table('walls').row('era.default'), k, { stops: [{ kind: 'water', gate: 'river:1', ring: river }] as any, frame: site.frameRing });
  const br = edgesWith(plat, 'border').flatMap((e) => [e.a, e.b]).filter((q) => q.x > F - 100 && q.y > 19000 && q.y < 25000).map((q) => [q.x - F, q.y]);
  console.log(off, inset, b.ok, t.ok, r.ok ? JSON.stringify(r.value.faces) + ' beyond ' + edgesWith(plat, 'setback').flatMap((e) => [e.a, e.b]).filter((q) => q.x > F).map((q) => q.x - F).join() : r.detail, 'border', JSON.stringify([...new Set(br.map(String))]));
}
