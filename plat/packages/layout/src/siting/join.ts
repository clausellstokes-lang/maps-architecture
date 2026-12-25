// Streets that have met stay one (§4.2 S3 (7); C-0604; M0-c-01). The gate routes are solved one by one, so two of them can meet, part
// and meet again, with a small island of land between them, or run side by side on neighbouring rows of the lattice, which a
// person sees as one street. Over the gates in ordinal order, when `layCourses` has laid their courses, each later one gives way:
//   INSIDE the boundary, walked from the gate, it ends at its first node that meets an earlier gate's inward course: that is one of
// its nodes too, or, some way off both gate and plaza, stands beside one. From there it takes the earlier way to the plaza.
//   OUTSIDE it takes the earlier one's way between the first and the last node the two share.
//   IN THE LAND, from its fifth node beyond the gate on, where it comes within `joinCm` of an earlier road and one or two open steps
// lead there, it goes on as that road to the frame: so two old roads that come together cross a later wall at one place.
// A course so joined takes the earlier one's nodes, the middle nodes of its long steps with them. Its gate stays, with its edge and
// its own bearing. A join whose course would come to a node twice is not taken. Beyond its gate none joins the road over the bridge
// of a river that bounds the town (bank.ts).
import type { LatticePoint } from '@plat/kernel';
import { meetsWater } from './lattice.js';
import type { Gate, GatePick, GateRoute, Lattice } from './types.js';
import { costAlong, directionOf, trueMiddles } from './wide.js';

/** A course beside another joins it only this many nodes away from its own gate, and from the other's end at the plaza. */
const BESIDE_NODES = 6;
/** The first node beyond the gate, counted from 0, at which a road in the land may join another: the fifth. */
const LAND_FROM = 4;

/** What `joinCourses` reads besides the courses: the selection, the picks, and how near two roads in the land are one (cm). */
export interface JoinOptions {
  readonly selected: Uint8Array;
  readonly picks: readonly GatePick[];
  readonly joinCm: number;
  /** The ordinal of the bridge's route (bank.ts), which none joins beyond its gate: it would go over the river with it. */
  readonly bridge?: number | undefined;
}

/** One side of the boundary's part of a course that stands: its nodes from the plaza, or from its gate's outside node. */
interface Standing {
  readonly nodes: readonly number[];
  readonly place: ReadonlyMap<number, number>;
  readonly route: GateRoute;
}

const standingPart = (nodes: readonly number[], route: GateRoute): Standing => ({ nodes, place: new Map(nodes.map((v, i) => [v, i])), route });
const isPath = (nodes: readonly number[]): boolean => new Set(nodes).size === nodes.length;

/**
 * The gate routes with every later course joined to the earlier ones it meets (see above), and the gates with their places in them.
 * The routes keep their list's order. `routes` are `layCourses`' own: each crosses the boundary once, at its gate.
 */
export function joinCourses(lattice: Lattice, routes: readonly GateRoute[], gates: readonly Gate[], opts: JoinOptions): { routes: GateRoute[]; gates: Gate[] } {
  const { selected, picks, joinCm } = opts;
  const { points, adjacency, slot, graph } = lattice;
  /** Does an open step that meets no water lead from u in direction d? The two streets it would join lie on one bank. */
  const leads = (u: number, d: number): boolean => {
    const e = slot[6 * u + d];
    return e !== -1 && graph.weights[e] < Infinity && !meetsWater(lattice, points[u], points[adjacency[6 * u + d]]);
  };
  const near = (a: LatticePoint, b: LatticePoint): boolean => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) <= joinCm * joinCm;

  /** The inward course from the plaza to its gate, joined to the first of `earlier` it meets on its way in from the gate. */
  const inside = (own: readonly number[], earlier: readonly Standing[]): { nodes: readonly number[]; to: GateRoute | null } => {
    for (let i = own.length - 1; i > 0; i -= 1) {
      for (const q of earlier) {
        const at = q.place.get(own[i]);
        let head = at === undefined ? [] : q.nodes.slice(0, at);
        if (at === undefined) {
          if (i > own.length - 1 - BESIDE_NODES) continue;
          const k = q.nodes.findIndex((v, p) => p >= BESIDE_NODES && directionOf(lattice, own[i], v) !== -1 && leads(own[i], directionOf(lattice, own[i], v)));
          if (k === -1) continue;
          head = q.nodes.slice(0, k + 1);
        }
        const nodes = [...head, ...own.slice(i)];
        if (isPath(nodes)) return { nodes, to: q.route };
      }
    }
    return { nodes: own, to: null };
  };

  /** The outward course from its gate to the frame, on each earlier one's way between the first and the last node they share. */
  const outside = (own: readonly number[], earlier: readonly Standing[]): { nodes: readonly number[]; to: GateRoute[] } => {
    let nodes = own;
    const to: GateRoute[] = [];
    for (const q of earlier) {
      const shared = nodes.flatMap((v, i) => (q.place.has(v) ? [i] : []));
      const [i, j] = [shared[0], shared[shared.length - 1]];
      if (shared.length < 2) continue;
      const from = q.place.get(nodes[i]) as number;
      const until = q.place.get(nodes[j]) as number;
      if (until <= from) continue;
      const joined = [...nodes.slice(0, i), ...q.nodes.slice(from, until), ...nodes.slice(j)];
      if (!isPath(joined)) continue;
      nodes = joined;
      to.push(q.route);
    }
    return { nodes, to };
  };

  /** How node `v` of a road comes to the earlier road `q`: the place it joins and the node between, −1 for none; null: it does not. */
  const reaches = (v: number, q: Standing): { place: number; by: number } | null => {
    const own = q.place.get(v);
    if (own !== undefined) return { place: own, by: -1 };
    let best: { place: number; by: number } | null = null;
    const offer = (node: number, by: number): void => {
      const place = q.place.get(node);
      if (place !== undefined && near(points[v], points[node]) && (best === null || place > best.place || (place === best.place && by === -1))) best = { place, by };
    };
    for (let d = 0; d < 6; d += 1) {
      if (!leads(v, d)) continue;
      const x = adjacency[6 * v + d];
      offer(x, -1);
      if (selected[x] === 1) continue;
      for (let c = 0; c < 6; c += 1) if (leads(x, c)) offer(adjacency[6 * x + c], x);
    }
    return best;
  };

  /** The outward course joined in the land to the first earlier road it comes near, for good. */
  const inLand = (own: readonly number[], earlier: readonly Standing[]): { nodes: readonly number[]; to: GateRoute | null } => {
    for (let i = LAND_FROM; i < own.length; i += 1) {
      for (const q of earlier) {
        const found = reaches(own[i], q);
        if (found === null) continue;
        const nodes = [...own.slice(0, i + 1), ...(found.by === -1 ? [] : [found.by]), ...q.nodes.slice(q.nodes[found.place] === own[i] ? found.place + 1 : found.place)];
        if (isPath(nodes)) return { nodes, to: q.route };
      }
    }
    return { nodes: own, to: null };
  };

  const joined = routes.slice();
  const placed = gates.slice();
  const inward: Standing[] = [];
  const outward: Standing[] = [];
  for (const i of gates.map((_, k) => k).sort((a, b) => gates[a].ordinal - gates[b].ordinal)) {
    const gate = gates[i];
    const at = routes.findIndex((r) => r.ordinal === gate.ordinal);
    const r = routes[at];
    const a = inside(r.nodes.slice(0, gate.routeIndex + 1), inward);
    const b = outside(r.nodes.slice(gate.routeIndex + 1), outward);
    const c = inLand(b.nodes, outward);
    const nodes = [...a.nodes, ...c.nodes];
    if (nodes.length !== r.nodes.length || nodes.some((v, k) => v !== r.nodes[k])) {
      const middles = [r, ...(a.to === null ? [] : [a.to]), ...b.to, ...(c.to === null ? [] : [c.to])].flatMap((q) => q.middles);
      const routeIndex = a.nodes.length - 1;
      const passes = nodes.indexOf(picks.find((p) => p.ordinal === r.ordinal)?.node ?? -1);
      const { attach, attachIndex } = a.to ?? r;
      joined[at] = { ...r, attach, attachIndex, nodes, middles: trueMiddles(lattice, nodes, middles), pickAt: passes === -1 ? Math.min(r.pickAt, routeIndex) : passes, cost: costAlong(lattice, nodes) };
      placed[i] = { ...gate, routeIndex };
    }
    inward.push(standingPart(a.nodes, joined[at]));
    if (gate.ordinal !== opts.bridge) outward.push(standingPart(c.nodes, joined[at]));
  }
  return { routes: joined, gates: placed };
}
