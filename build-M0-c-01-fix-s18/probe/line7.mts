import { town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat'; const La: any = await import(`${ROOT}/packages/layout/src/siting/lattice.ts`);
for (const o of [{ fix: 'river', seed: 18 }, { fix: 'relief', seed: 9 }, { fix: 'relief', seed: 15 }, { fix: 'relief', seed: 88 }, { fix: 'river', seed: 130, area: 400, walled: 30 }, { fix: 'river', seed: 631, area: 30, walled: 6 }]) {
  const s = town({ ...o, upTo: 'S3' }).bare; const l = s.lattice; const bad: string[] = [];
  for (let u = 0; u < l.points.length; u += 1) for (let e = l.graph.offsets[u]; e < l.graph.offsets[u + 1]; e += 1) { const v = l.graph.targets[e]; if (u < v && l.graph.weights[e] < Infinity && La.edgeCost(l.costs, l.points[u], l.points[v], 0, 0, l.spacingCm) === Infinity) bad.push(`${u}-${v}`); }
  console.log(JSON.stringify(o), bad.join(' '), s.report.river?.rivers?.[0]?.role);
}
