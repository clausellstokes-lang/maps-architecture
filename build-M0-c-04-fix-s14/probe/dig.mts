import { createHash } from 'node:crypto';
import { L } from './lib.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const F: any = await import(`${ROOT}/packages/layout/test/growth/s5ab/sitefix.ts`);
const dig = (s: any): string => { const b = s.boundary; return createHash('sha256').update(JSON.stringify([s.k, s.count, s.crossings, s.picks.map((p: any) => [p.at, p.edge]), s.roads.map((r: any) => [r.way.id, r.points]), s.unserved, s.gates, s.wall, b === null ? null : [b.threshold, b.set.outline, [...b.set.selected].join('')]])).digest('hex').slice(0, 16); };
for (const [name, bp, seeds] of [['flat', L.FLAT_BLUEPRINT, [1, 2, 3, 4, 5]], ['river', L.RIVER_BLUEPRINT, [1, 2, 3, 4, 5]]] as any) for (const seed of seeds) {
  const g = F.deriveToS5(bp, seed, 'default'); const st = L.mainRoadStream(g.slice); const out: string[] = [];
  for (let k = 2; k <= g.slice.site.land.stagesHa.length; k += 1) { const m = L.mainRoadsStep(g, k, st); const t = m.ok ? L.traceStep(g, k) : m; out.push(t.ok ? dig(t.value) : t.code); }
  console.log(name, seed, g.slice.bank === null, g.slice.bankLater === null, g.stages.length, JSON.stringify(out));
}
