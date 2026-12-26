// What the pins of the later roads side by side read (M0-c-04 S17): metres of a road within 130 m of others, sampled here every
// metre and never by the code under test; a road's part beyond its gate; the digest a town that does not move is held by.
import { createHash } from 'node:crypto';
import type { GrowthStage, GrowthState, MainRoad } from '../../../src/index.js';
import { roleEdges, segDist } from './support.js';

export type XY = { readonly x: number; readonly y: number };
export type Segs = readonly (readonly [XY, XY])[];
export const off = (a: XY, b: XY): number => Math.hypot(a.x - b.x, a.y - b.y);
export const segsOf = (l: readonly XY[]): [XY, XY][] => l.slice(1).map((q, i) => [l[i], q]);

/** The points of a line at every metre or less, each with the length it stands for (cm). */
export function sampled(l: readonly XY[]): { at: XY; cm: number }[] {
  return segsOf(l).flatMap(([a, b]) => {
    const n = Math.max(1, Math.ceil(off(a, b) / 100));
    return Array.from({ length: n }, (_, k) => ({ at: { x: a.x + ((k + 0.5) / n) * (b.x - a.x), y: a.y + ((k + 0.5) / n) * (b.y - a.y) }, cm: off(a, b) / n }));
  });
}

/** How long (m) a line keeps within `withinCm` of the segments, but nearer than 60 m to the points `shared`. */
export function besideM(l: readonly XY[], others: Segs, shared: readonly XY[] = [], withinCm = 13_000): number {
  const [xs, ys] = [l.map((p) => p.x), l.map((p) => p.y)];
  const [x0, x1, y0, y1] = [Math.min(...xs) - withinCm, Math.max(...xs) + withinCm, Math.min(...ys) - withinCm, Math.max(...ys) + withinCm];
  const near = others.filter(([a, b]) => Math.max(a.x, b.x) >= x0 && Math.min(a.x, b.x) <= x1 && Math.max(a.y, b.y) >= y0 && Math.min(a.y, b.y) <= y1);
  let cm = 0;
  for (const s of sampled(l)) if (shared.every((q) => off(q, s.at) >= 6_000) && near.some(([a, b]) => segDist(s.at, a, b) <= withinCm)) cm += s.cm;
  return cm / 100;
}

/** A road beyond its place on the edge; all of it where it does not pass that. */
export function beyondGate(r: MainRoad): readonly XY[] {
  const i = r.points.findIndex((p) => p.x === r.pick.at.x && p.y === r.pick.at.y);
  return i < 0 || r.pick.outside || r.forked ? r.points : r.points.slice(i);
}

/** How long a road runs beside the segments, the points it shares with them left out (m). */
export function runM(r: MainRoad, others: Segs): number {
  return besideM(beyondGate(r), others, [r.points[0], ...(r.to === undefined ? [] : [r.to.at])]);
}

/** The sides in the arena of the main ways that `stage`'s own road `r` found standing. */
export function stoodBefore(state: GrowthState, stage: GrowthStage, r: MainRoad): Segs {
  const later = new Set(stage.roads.slice(stage.roads.indexOf(r)).map((x) => x.way.id));
  for (const s of state.stages) if (s.k > stage.k) for (const x of s.roads) later.add(x.way.id);
  const edges = roleEdges(state.kernel.plat(state.key), 'way');
  return state.ways.filter((w) => (w.class === 'primary' || w.class === 'through') && !later.has(w.id)).flatMap((w) => edges.get(w.id) ?? []);
}

/** The least angle (degrees) between a road's last side and the other sides that meet it there. */
export function angleAtEnd(r: MainRoad, others: Segs): number {
  const [q, z] = r.points.slice(-2);
  const arms = others.flatMap(([a, b]) => (off(a, z) === 0 ? [b] : off(b, z) === 0 ? [a] : []));
  return Math.min(...arms.map((p) => {
    const [ux, uy, vx, vy] = [q.x - z.x, q.y - z.y, p.x - z.x, p.y - z.y];
    return (Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) * 180) / Math.PI;
  }));
}

/** The roads of the stages from 2 on, their ways, junctions and lines, as twelve hex digits. */
export function roadsDigest(state: GrowthState): string {
  const said = state.stages.slice(1).map((s) => [s.unserved, s.roads.map((r) => [r.way.id, r.from, r.end, r.nodes, r.points])]);
  return createHash('sha256').update(JSON.stringify(said)).digest('hex').slice(0, 12);
}
