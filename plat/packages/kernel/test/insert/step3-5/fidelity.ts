// N-43 B's fidelity bound as the tests judge it (the session's ruling J199, binding under N-44 (2); C-0215): every commit
// of a chain segment keeps its route within 2 · √2 · attractCm (≈ 73.5 cm, N-40's wedge cap) of the input segment, as a
// Hausdorff distance both ways, stretch join and leave points included. Written from the ruling, not from the code's
// measure: the test reads only the op's input, step 1's plan (M0-a-04's `decimate`, tested on its own) and the
// committed arena, and judges the whole chain:
//
//   (A) every vertex of an edge carrying the chain's row stands within the bound of a segment the op routed;
//   (B) every point of every segment the op routed lies within the bound of the edges carrying the chain's row.
//
// Both follow from the per-segment bound (each route lies inside its segment's band, and covers it), so a breach of
// either is a commit out of bound. The segments the op routed are step 1's points taken run by run, a closed run closed
// (§3.6 steps 1 – 2). Consecutive points of a run whose vertices are equal are a GROUP (step 2's merge, or an attraction
// of one point onto another's vertex; a closed run's last group joined to its first when they are one vertex): the op's
// steps are the consecutive group pairs, and a closed run's last to first when it has more than one group. The committed
// arena does not say from which member of a group the op routed, so (Q226, round S18) (A) takes a route vertex as in
// bound when it is within the bound of a segment between ANY member of one group and ANY member of the next, and (B)
// calls a step a breach only when EVERY such segment of it is one (the least-far named): the tightest reading that never
// calls a lawful commit a breach. A chain with no merged group is judged by its segments as they are. (A) is exact on
// lattice points (integer squares and dot products); (B) samples the segment, refining an interval until the distance's
// Lipschitz bound clears it (|d(s) − d(s′)| ≤ |s − s′|) or it is 0.01 cm long, and fails only on a sampled point beyond
// the bound (1e-9 cm of float noise allowed) — a necessary condition, never stricter than the ruling.
import { isHalfEdgeLive, rowKey, rowsOn, type Plat, type VertexId } from '../../../src/arena/index.js';
import { insertTx } from '../../../src/insert/classes.js';
import { decimate } from '../../../src/insert/decimate.js';
import type { Level } from '../../../src/types/index.js';

/** 2 · √2 · attractCm (attractCm 26 cm, §3.2), and its square, exact. */
export const FIDELITY_CM = 2 * Math.SQRT2 * 26;
const FIDELITY_SQ = 8 * 26 * 26;

type P2 = readonly [number, number];

/** The edges (as end points) carrying a row of the entity, any role. */
export function chainEdges(p: Plat, entity: string): [number, number, number, number][] {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  const out: [number, number, number, number][] = [];
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    if (!rowsOn(p, 'edge', 2 * e).some((r) => rowKey(p, r).entity === entity)) continue;
    out.push([X[O[2 * e]], Y[O[2 * e]], X[O[2 * e + 1]], Y[O[2 * e + 1]]]);
  }
  return out;
}

/** One step the op routed: from one group of a run's points to the next, each group on one vertex (the file comment). */
export interface RoutedStep {
  readonly from: VertexId;
  readonly to: VertexId;
  /** The input segments between any point of the first group and any of the second, in the points' order. */
  readonly segs: readonly (readonly [P2, P2])[];
}

/**
 * The steps a committed chain's op routed, run by run: step 1's points (`decimate`), the consecutive ones whose vertices
 * (`placed`, per input point) are equal one group, and the steps between the groups in order — a closed run's last group
 * joined to its first when they are one vertex, and its closing step when it has more than one group.
 */
export function routedRuns(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }, placed: readonly VertexId[]): { readonly closed: boolean; readonly steps: RoutedStep[] }[] {
  const d = decimate(insertTx(p, level), points.map(([x, y]) => ({ x, y })), cls, opts);
  if (!d.ok) throw new Error(`fidelity: step 1 refused a committed chain (${d.code})`);
  const dec = d.value;
  const vertexOf = new Array<VertexId>(dec.points.length).fill(-1);
  dec.of.forEach((j, i) => {
    vertexOf[j] = placed[i];
  });
  return dec.runs.map((run) => {
    const groups: { v: VertexId; pts: P2[] }[] = [];
    for (const j of run.vertices) {
      const at: P2 = [dec.points[j].x, dec.points[j].y];
      const last = groups[groups.length - 1];
      if (last !== undefined && last.v === vertexOf[j]) last.pts.push(at);
      else groups.push({ v: vertexOf[j], pts: [at] });
    }
    if (run.closed && groups.length > 1 && groups[0].v === groups[groups.length - 1].v) {
      const tail = groups.pop() as { v: VertexId; pts: P2[] };
      groups[0].pts.unshift(...tail.pts);
    }
    const steps: RoutedStep[] = [];
    for (let i = 0; i < groups.length - (run.closed && groups.length > 1 ? 0 : 1); i++) {
      const g = groups[i];
      const h = groups[(i + 1) % groups.length];
      steps.push({ from: g.v, to: h.v, segs: g.pts.flatMap((a) => h.pts.map((b) => [a, b] as const)) });
    }
    return { closed: run.closed, steps };
  });
}

/** Is the lattice point q within the bound of the segment a–b (exact)? */
function pointWithin(qx: number, qy: number, a: P2, b: P2): boolean {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const vx = qx - a[0];
  const vy = qy - a[1];
  const dot = vx * dx + vy * dy;
  if (dot <= 0 || l2 === 0) return vx * vx + vy * vy <= FIDELITY_SQ;
  if (dot >= l2) return (qx - b[0]) * (qx - b[0]) + (qy - b[1]) * (qy - b[1]) <= FIDELITY_SQ;
  const o = vx * dy - vy * dx;
  return o * o <= FIDELITY_SQ * l2;
}

/** The distance from (x, y) to the segment (ax, ay)–(bx, by). */
function distToSeg(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
  return Math.hypot(ax + t * dx - x, ay + t * dy - y);
}

/** The farthest sampled point of the segment a–b from the edges (see the file comment for (B)): its distance. */
export function farthestFromEdges(a: P2, b: P2, edges: readonly (readonly [number, number, number, number])[]): number {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const near = edges.filter(([ux, uy, wx, wy]) => Math.min(ux, wx) <= Math.max(a[0], b[0]) + 2 * FIDELITY_CM && Math.max(ux, wx) >= Math.min(a[0], b[0]) - 2 * FIDELITY_CM
    && Math.min(uy, wy) <= Math.max(a[1], b[1]) + 2 * FIDELITY_CM && Math.max(uy, wy) >= Math.min(a[1], b[1]) - 2 * FIDELITY_CM);
  const d = (t: number): number => {
    const x = a[0] + t * (b[0] - a[0]);
    const y = a[1] + t * (b[1] - a[1]);
    let best = Infinity;
    for (const [ux, uy, wx, wy] of near) best = Math.min(best, distToSeg(x, y, ux, uy, wx, wy));
    return best;
  };
  let worst = 0;
  const stack: [number, number, number, number][] = [[0, d(0), 1, d(1)]];
  let evals = 2;
  while (stack.length > 0 && evals < 200_000) {
    const [t0, d0, t1, d1] = stack.pop() as [number, number, number, number];
    worst = Math.max(worst, d0, d1);
    const span = (t1 - t0) * len;
    if (d0 + d1 + span <= 2 * FIDELITY_CM || span < 0.01) continue;
    const tm = 0.5 * (t0 + t1);
    const dm = d(tm);
    evals += 1;
    stack.push([t0, d0, tm, dm], [tm, dm, t1, d1]);
  }
  return worst;
}

/**
 * The fidelity bound's breaches on a committed chain (empty when it holds): (A) a vertex of the chain's edges beyond the
 * bound of every segment of every routed step, (B) a routed step every segment of which has a sampled point beyond the
 * bound of the chain's edges, its least-far segment named.
 */
export function fidelityProblems(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }, placed: readonly VertexId[], entity: string): string[] {
  const steps = routedRuns(p, level, cls, points, opts, placed).flatMap((run) => run.steps);
  const segs = steps.flatMap((st) => st.segs);
  const edges = chainEdges(p, entity);
  const out: string[] = [];
  if (segs.length === 0) return out;
  const seen = new Set<string>();
  for (const [ux, uy, wx, wy] of edges) {
    for (const [x, y] of [[ux, uy], [wx, wy]] as const) {
      const key = `${x},${y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!segs.some(([a, b]) => pointWithin(x, y, a, b))) out.push(`(A) the route vertex (${x}, ${y}) stands beyond ${FIDELITY_CM.toFixed(2)} cm of every segment of ${entity}`);
    }
  }
  for (const st of steps) {
    let least: readonly [P2, P2] = st.segs[0];
    let far = Infinity;
    for (const seg of st.segs) {
      const d = farthestFromEdges(seg[0], seg[1], edges);
      if (d < far) {
        far = d;
        least = seg;
      }
      if (far <= FIDELITY_CM + 1e-9) break;
    }
    const [a, b] = least;
    if (far > FIDELITY_CM + 1e-9) out.push(`(B) the segment (${a[0]}, ${a[1]})–(${b[0]}, ${b[1]}) of ${entity} reaches ${far.toFixed(1)} cm from its route`);
  }
  return out;
}
