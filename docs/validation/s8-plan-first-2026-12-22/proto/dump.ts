// The comparable record of an S8 output: every block (its kerb, how, seeds), every lane (its committed polyline, width).
import { resolve } from '@plat/kernel';
import { chainRuns, type S8Output } from '@plat/layout';
import type { Kernel, LatticePoint } from '@plat/kernel';
export const GROUND = Object.freeze({ layer: 'ground', part: 0 }) as never;
export function dumpS8(v: S8Output, k: Kernel): Record<string, unknown> {
  const p = k.plat(GROUND);
  const flat = (r: readonly LatticePoint[]): number[] => r.flatMap((q) => [q.x, q.y]);
  const rungs: Record<string, number> = {};
  const dist: Record<string, unknown>[] = [];
  for (const d of v.infill.report.districts) {
    for (const r of d.rungs) { const key = `${r.rung}/${r.outcome}${r.why === undefined ? '' : `/${r.why}`}`; rungs[key] = (rungs[key] ?? 0) + 1; }
    dist.push({ id: d.district, blocks: d.blocks, lanes: d.lanes, kernelCalls: d.work.kernelCalls, candidates: d.work.candidates, residueShare: d.residueShare, workCut: d.workCut.length });
  }
  return {
    refused: v.infill.report.refused,
    districts: dist, rungs,
    blocks: v.blocks.map((b, i) => ({ id: b.id, tid: (v.infill.blockFaces[i] as any).tid, d: b.district, how: v.infill.blockFaces[i].how, interior: b.interior, reach: b.reach, depth: b.depthClass, kerb: flat(v.infill.blockFaces[i].kerb), seeds: flat(v.infill.blockFaces[i].seeds) })),
    lanes: v.lanes.map((w) => ({ id: w.id, cls: w.class, w: w.width, pts: chainRuns(p, GROUND, { role: 'way', entity: w.id }).map(flat) })),
    portals: v.infill.seams.reduce((s, x) => s + x.portals.length, 0),
    junctions: v.infill.junctions.length,
    J: v.infill.junctions.map((j) => [j.id, j.kind, ...j.arms].join(' ') + ' @' + JSON.stringify((() => { const r = resolve(p, j.vertex, GROUND); return r.view === 'vertices' ? r.vertices.map((q) => [p.vertices.x[q], p.vertices.y[q]]) : null; })())),
    P: v.infill.seams.flatMap((s) => s.portals.map((q) => [s.id, q.id, q.wayId, q.class, q.widthCm, q.bearing, q.by].join(' '))),
    W: v.lanes.map((w) => [w.id, w.from.id, w.to.id].join(' ')),
  };
}
