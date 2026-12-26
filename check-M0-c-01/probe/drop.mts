import { town } from './town.mts';
for (const o of [{ fix: 'relief', seed: 44 }, { fix: 'relief', seed: 62 }, { fix: 'river', seed: 93, area: 30, walled: 6 }]) {
  const t = town({ ...o, upTo: 'S3' }); const s = t.bare; const l = s.lattice;
  const d = (a: any, b: any): number => Math.round(Math.hypot(a.x - b.x, a.y - b.y) / 100);
  console.log(JSON.stringify(o), 'n', s.n, 'gates', s.gates.map((g: any) => g.ordinal).join(','), 'rungs', s.report.gateRungs.map((r: any) => `${r.rung} ${r.ordinal} with ${r.with}${r.rung === 'redraw' ? ` (${d(l.points[r.from], l.points[r.to])} m on)` : ''}`).join('; '));
}
