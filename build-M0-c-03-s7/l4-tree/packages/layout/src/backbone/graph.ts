// The arterial graph (M0-c-03; §4.3 *One graph, then one smoothing*): "all routes are solved first on the lattice; the
// arterial graph is the union of the lattice edges they use, each carrying its multiplicity (how many routes share it).
// The graph is split into chains at every node of degree ≠ 2 and at every pinned node (gates, attach points, deck ends,
// landings); junctions closer than 8 m are merged on the graph". Readings C-0236 (3):
// * a node is a route point, keyed by its exact position; its pin is the first route's that names one (route order);
// * a junction is a node of degree ≠ 2 or a pinned node; two junctions closer than `ways.json` `graph/junctionMergeM`
//   merge into one, nearest pairs first: into the pinned one where one is pinned, else into the one of higher degree
//   (ties: the lower, then leftmost point); two pinned junctions, or a gate and any junction, are kept apart and
//   reported (a gate carries its road out and its street in alone, §4.3 *Routes*);
// * but a junction less than `GATE_FORK_CM` from a gate IS the gate (c-03 S7): the way between the two would land on one
//   vertex and the batch be refused. It is merged into the gate, which keeps its place, its pin and its id. The roads that
//   met at the fork then part at the gate: it may carry more than two ways, and a way may run through it to the next gate;
// * the routes are rewritten through the merge (a merged point becomes its keeper, a repeated point closes a loop that
//   is cut out) and the graph rebuilt from them, so every chain is a run of whole route edges; a parallel fold's splice
//   is cut the same way (c-03 S3);
// * a splice or a merge that makes a course CROSS itself between two of its points — or pass itself within `attractCm`,
//   where §3.6's insertion would lay it through its own vertex (c-03 S6) — is cut there as at a point visited twice
//   (`withoutCrossings`, c-03 S5: the loop goes, unless it holds a pin or a held point or the new join meets what it may
//   not); where that cannot be, the fold is not taken, the merge not made and its pair reported kept apart — so every
//   route part that comes in as a simple path leaves as one, and no loop that is cut held a pin or a held point.
import type { LatticePoint } from '@plat/kernel';
import { d2, footOn, segD2, TOUCH_CM } from '../enceinte/plane.js';
import { distToSegment, segmentsMeet } from '../siting/geom.js';
import type { ArterialGraph, Chain, GraphEdge, GraphNode, JunctionKeptApart, JunctionMerge, RoutePoint, S4Route } from './types.js';

/** The key of a point (its exact position). */
export function pointKey(p: { readonly x: number; readonly y: number }): string {
  return `${String(p.x)},${String(p.y)}`;
}

function len(a: LatticePoint, b: LatticePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Lower, then leftmost (§6.3's canonical vertex order). */
function lowerLeft(a: LatticePoint, b: LatticePoint): number {
  return a.y - b.y || a.x - b.x;
}

/** The nodes and edges of the union of the routes' consecutive point pairs. */
function union(routes: readonly S4Route[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const byKey = new Map<string, number>();
  const edges: GraphEdge[] = [];
  const edgeKey = new Map<string, number>();
  const nodeOf = (p: RoutePoint): number => {
    const k = pointKey(p.at);
    let i = byKey.get(k);
    if (i === undefined) {
      i = nodes.length;
      byKey.set(k, i);
      nodes.push({ at: p.at, pin: p.pin ?? null, pinId: p.pinId ?? null, pinOrdinal: p.pinOrdinal ?? 0, held: p.held === true, edges: [] });
    } else {
      const n = nodes[i];
      if (n.pin === null && p.pin !== undefined) {
        n.pin = p.pin;
        n.pinId = p.pinId ?? null;
        n.pinOrdinal = p.pinOrdinal ?? 0;
      }
      if (p.held === true) n.held = true;
    }
    return i;
  };
  routes.forEach((r, ri) => {
    const spanAt = new Map<number, string>();
    for (const s of r.spans) spanAt.set(s.at, s.bridge);
    let prev = -1;
    r.points.forEach((p, pi) => {
      const v = nodeOf(p);
      if (prev !== -1 && prev !== v) {
        const a = Math.min(prev, v);
        const b = Math.max(prev, v);
        const k = `${String(a)}:${String(b)}`;
        let e = edgeKey.get(k);
        if (e === undefined) {
          e = edges.length;
          edgeKey.set(k, e);
          edges.push({ a, b, routes: [], span: null, lengthCm: len(nodes[a].at, nodes[b].at) });
          nodes[a].edges.push(e);
          nodes[b].edges.push(e);
        }
        const edge = edges[e];
        if (edge.routes[edge.routes.length - 1] !== ri) edge.routes.push(ri);
        const span = spanAt.get(pi - 1);
        if (span !== undefined && edge.span === null) edge.span = span;
      }
      prev = v;
    });
  });
  return { nodes, edges };
}

/** A junction nearer to a gate than this (cm) is the gate (see the header). */
const GATE_FORK_CM = 100;

function isJunction(n: GraphNode): boolean {
  return n.pin !== null || n.edges.length !== 2;
}

/**
 * The junction merge (see the header): which node each node is merged into (itself when kept), the merges made and the
 * pairs kept apart. The nodes of `alone` take part in no merge; a pair with one of them is kept apart as `crossing`, or as
 * `gate` where it is a gate's.
 */
function mergePlan(nodes: readonly GraphNode[], mergeCm: number, alone: ReadonlySet<number>): { rep: Int32Array; merges: JunctionMerge[]; keptApart: JunctionKeptApart[] } {
  const rep = new Int32Array(nodes.length);
  for (let i = 0; i < nodes.length; i += 1) rep[i] = i;
  const find = (i: number): number => {
    let r = i;
    while (rep[r] !== r) r = rep[r];
    return r;
  };
  const js: number[] = [];
  for (let i = 0; i < nodes.length; i += 1) if (isJunction(nodes[i])) js.push(i);
  const limit2 = mergeCm * mergeCm;
  const pairs: { i: number; j: number; d2: number }[] = [];
  for (let a = 0; a < js.length; a += 1) {
    for (let b = a + 1; b < js.length; b += 1) {
      const p = nodes[js[a]].at;
      const q = nodes[js[b]].at;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      if (Math.abs(dx) >= mergeCm || Math.abs(dy) >= mergeCm) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 < limit2) pairs.push({ i: js[a], j: js[b], d2 });
    }
  }
  pairs.sort((u, v) => u.d2 - v.d2 || u.i - v.i || u.j - v.j);
  const merges: JunctionMerge[] = [];
  const keptApart: JunctionKeptApart[] = [];
  for (const { i, j, d2 } of pairs) {
    const ri = find(i);
    const rj = find(j);
    if (ri === rj) continue;
    const a = nodes[ri];
    const b = nodes[rj];
    const dist = Math.sqrt(d2);
    if (a.pin === 'gate' || b.pin === 'gate') {
      // A fork this near is the gate; not a second pin, nor a node whose merge would lay a route across itself.
      if (dist < GATE_FORK_CM && (a.pin === null || b.pin === null) && !alone.has(i) && !alone.has(j)) {
        const [gate, fork] = a.pin === 'gate' ? [ri, rj] : [rj, ri];
        rep[fork] = gate;
        merges.push({ kept: nodes[gate].at, merged: nodes[fork].at, distanceCm: dist });
        continue;
      }
      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'gate' });
      continue;
    }
    if (a.pin !== null && b.pin !== null) {
      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'both_pinned' });
      continue;
    }
    if (alone.has(i) || alone.has(j)) {
      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'crossing' });
      continue;
    }
    let keep: number;
    if (a.pin !== null) keep = ri;
    else if (b.pin !== null) keep = rj;
    else if (a.edges.length !== b.edges.length) keep = a.edges.length > b.edges.length ? ri : rj;
    else keep = lowerLeft(a.at, b.at) <= 0 ? ri : rj;
    const gone = keep === ri ? rj : ri;
    rep[gone] = keep;
    merges.push({ kept: nodes[keep].at, merged: nodes[gone].at, distanceCm: dist });
  }
  for (let i = 0; i < nodes.length; i += 1) rep[i] = find(i);
  return { rep, merges, keptApart };
}

/** Is a point one that no cut may take from a course: pinned, or held (its gate's corridor)? */
function isKept(p: RoutePoint): boolean {
  return p.pin !== undefined || p.held === true;
}

/**
 * Consecutive repeats, then loops: a point met again cuts out everything between its two visits. The first visit stays,
 * and takes the later one's pin or hold where it has no pin of its own. Null where a point between them is pinned or held
 * (c-03 S6; N-s5-2): no cut loses one.
 */
function cutLoops(points: readonly RoutePoint[]): RoutePoint[] | null {
  const out: RoutePoint[] = [];
  const seen = new Map<string, number>();
  for (const p of points) {
    const k = pointKey(p.at);
    const at = seen.get(k);
    if (at !== undefined) {
      if (out.slice(at + 1).some(isKept)) return null;
      for (let q = at + 1; q < out.length; q += 1) seen.delete(pointKey(out[q].at));
      out.length = at + 1;
      if (out[at].pin === undefined && isKept(p)) out[at] = p;
      continue;
    }
    seen.set(k, out.length);
    out.push(p);
  }
  return out;
}

/** Does a course visit a point twice but in place (a loop, not a repeated point)? */
function revisits(points: readonly RoutePoint[]): boolean {
  const at = new Map<string, number>();
  for (let i = 0; i < points.length; i += 1) {
    const k = pointKey(points[i].at);
    const was = at.get(k);
    if (was !== undefined && was !== i - 1) return true;
    at.set(k, i);
  }
  return false;
}

function samePoint(p: LatticePoint, q: LatticePoint): boolean {
  return p.x === q.x && p.y === q.y;
}

const TOUCH2 = TOUCH_CM * TOUCH_CM;

/**
 * The points of a course that the insertion keeps (§3.6 step 1), by index: a point within `attractCm` of the last one kept
 * is that point — or takes its place where it is pinned to the insertion (`fixed`; the course's two ends always are) and
 * the one before it is not.
 */
function laidPoints(course: readonly LatticePoint[], fixed: (i: number) => boolean = () => false): number[] {
  const pinned = (i: number): boolean => i === 0 || i === course.length - 1 || fixed(i);
  const laid: number[] = [];
  course.forEach((p, i) => {
    while (laid.length > 0 && d2(course[laid[laid.length - 1]], p) <= TOUCH2) {
      if (!pinned(i) || pinned(laid[laid.length - 1])) return;
      laid.pop();
    }
    laid.push(i);
  });
  return laid;
}

/** Do the segments ab and cd come within `attractCm` of each other — off `s`, where they leave it together (else null)? */
function passNear(a: LatticePoint, b: LatticePoint, c: LatticePoint, d: LatticePoint, s: LatticePoint | null): boolean {
  if (Math.max(a.x, b.x) + TOUCH_CM < Math.min(c.x, d.x) || Math.max(c.x, d.x) + TOUCH_CM < Math.min(a.x, b.x) || Math.max(a.y, b.y) + TOUCH_CM < Math.min(c.y, d.y) || Math.max(c.y, d.y) + TOUCH_CM < Math.min(a.y, b.y)) return false;
  if (s === null) return segD2(a, b, c, d) <= TOUCH2;
  const u = samePoint(a, s) ? b : a;
  const v = samePoint(c, s) ? d : c;
  return (u.x - s.x) * (v.x - s.x) + (u.y - s.y) * (v.y - s.y) > 0 && Math.min(footOn(u, s, v).d2, footOn(v, s, u).d2) <= TOUCH2;
}

/**
 * Where a course meets itself (c-03 S5): its segments i < j (from points i and j) that come within `attractCm` of each
 * other — the first j that meets an earlier one and the last such i, so the loop between them holds no other — or null.
 * Neighbours meet only where they run back over each other from the point between them. The course is read as §3.6's
 * insertion lays it (`laidPoints`). A pair for which `skip` holds is passed over. A point for which `joint` holds is one
 * where another street will end: the course is laid as two chains there, and the later one lands on the earlier one's
 * points within √2 · `attractCm` — so a point of the course that near it, but the next one, meets it.
 */
export function crossingOf(course: readonly LatticePoint[], skip: (i: number, j: number) => boolean = () => false, fixed?: (i: number) => boolean, joint: (i: number) => boolean = () => false): readonly [number, number] | null {
  const laid = laidPoints(course, fixed);
  for (let n = 1; n + 1 < laid.length; n += 1) {
    const c = course[laid[n]];
    const d = course[laid[n + 1]];
    for (let m = n - 1; m >= 0; m -= 1) {
      const a = course[laid[m]];
      const b = course[laid[m + 1]];
      const s = m === n - 1 ? b : m === 0 && n + 2 === laid.length && samePoint(a, d) ? a : null;
      if (passNear(a, b, c, d, s) && !skip(laid[m + 1] - 1, laid[n + 1] - 1)) return [laid[m + 1] - 1, laid[n + 1] - 1];
    }
  }
  for (let n = 2; n < laid.length; n += 1) {
    for (let m = n - 2; m >= 0; m -= 1) if ((joint(laid[m]) || joint(laid[n])) && d2(course[laid[m]], course[laid[n]]) <= 2 * TOUCH2) return [laid[m + 1] - 1, laid[n] - 1];
  }
  return null;
}

/**
 * Do two courses meet anywhere but at an end they share (c-03 S6)? Each is read as the insertion lays it (`laidPoints`), a
 * segment of the one against a segment of the other as `crossingOf` reads two of one course. Two courses of ONE street
 * (`street`) meet too where a point of the one stands within √2 · `attractCm` of a point of the other, unless both are
 * laid into the end they share: §3.6's insertion lands the later one's points on the street's own vertices that near.
 */
export function coursesMeet(p: readonly LatticePoint[], q: readonly LatticePoint[], street = false): boolean {
  const lp = laidPoints(p);
  const lq = laidPoints(q);
  const ends = [p[0], p[p.length - 1]].filter((e) => samePoint(e, q[0]) || samePoint(e, q[q.length - 1]));
  for (let m = 0; m + 1 < lp.length; m += 1) {
    const [a, b] = [p[lp[m]], p[lp[m + 1]]];
    for (let n = 0; n + 1 < lq.length; n += 1) {
      const [c, d] = [q[lq[n]], q[lq[n + 1]]];
      const joint = ends.find((e) => (samePoint(a, e) || samePoint(b, e)) && (samePoint(c, e) || samePoint(d, e))) ?? null;
      if (passNear(a, b, c, d, joint)) return true;
    }
  }
  if (!street) return false;
  // The points that the insertion lays into the shared end `e`, counted from it: 0 for a course that does not end there.
  const into = (x: readonly LatticePoint[], l: readonly number[], e: LatticePoint): readonly [number, number] => {
    let [k, h] = [0, l.length];
    if (samePoint(x[0], e)) while (k < l.length && d2(x[l[k]], e) <= 2 * TOUCH2) k += 1;
    if (samePoint(x[x.length - 1], e)) while (h > 0 && d2(x[l[h - 1]], e) <= 2 * TOUCH2) h -= 1;
    return [k, h];
  };
  const at = ends.map((e) => [into(p, lp, e), into(q, lq, e)] as const);
  return lp.some((m, i) => lq.some((n, j) => d2(p[m], q[n]) <= 2 * TOUCH2 && !at.some(([[k, h], [k2, h2]]) => (i < k || i >= h) && (j < k2 || j >= h2))));
}

/**
 * A course cut at each meeting (`crossingOf`) as `cutLoops` cuts at a point visited twice (c-03 S5): the points between
 * the two segments go and the course joins the first segment's start to the second's end, until none is left. Lawful only
 * where the points that go hold no pin and no held point and the new join is `clear`; null where a meeting cannot be cut
 * so. A meeting of two segments of `given`, the course a fold, a merge or a hold started from, is none of its making and
 * stays (c-03 S6: `withoutSpurs` reads the whole part). `joints` are the points where the change ends a chain of the
 * street — the junction a merge moves it to, the two ends of the stretch a fold lays it along: a point of the street
 * within √2 · `attractCm` of one meets it (`crossingOf`). A course with none is returned as it is; the points kept are
 * the ones given.
 */
export function withoutCrossings(points: readonly RoutePoint[], clear: (a: RoutePoint, b: RoutePoint) => boolean, given: readonly RoutePoint[] = [], joints: ReadonlySet<RoutePoint> = new Set()): readonly RoutePoint[] | null {
  const next = new Map(given.map((p, i) => [p, given[i + 1]]));
  let out = points;
  for (;;) {
    const now = out;
    const own = (i: number): boolean => next.get(now[i]) === now[i + 1];
    const at = crossingOf(now.map((p) => p.at), (i, j) => own(i) && own(j), (i) => isKept(now[i]), (i) => joints.has(now[i]));
    if (at === null) return out;
    const [i, j] = at;
    if (out.slice(i + 1, j + 1).some(isKept) || !clear(out[i], out[j + 1])) return null;
    out = [...out.slice(0, i + 1), ...out.slice(j + 1)];
  }
}

/**
 * A route rewritten through the merge: points mapped to their keepers, repeats removed, loops cut out, spans re-found.
 * Null where the merge moves a point of it so that it crosses itself and the crossing cannot be cut (`withoutCrossings`).
 */
function rewrite(r: S4Route, nodes: readonly GraphNode[], byKey: ReadonlyMap<string, number>, rep: Int32Array, clear: (a: RoutePoint, b: RoutePoint) => boolean): S4Route | null {
  const moved = new Set<RoutePoint>();
  const mapped: RoutePoint[] = r.points.map((p) => {
    const i = byKey.get(pointKey(p.at)) as number;
    const k = rep[i];
    if (k === i) return p;
    const n = nodes[k];
    const to: RoutePoint = {
      at: n.at,
      ...(n.pin === null ? {} : { pin: n.pin, ...(n.pinId === null ? {} : { pinId: n.pinId }), pinOrdinal: n.pinOrdinal }),
      ...(p.held === true || n.held ? { held: true } : {}),
    };
    moved.add(to);
    return to;
  });
  const cut = cutLoops(mapped);
  // A route the merge does not move is never given up: its loops and crossings came with it, and giving it up would add
  // nothing to `arterialGraph`'s `alone` (its loop would not end).
  const out = moved.size > 0 ? cut && withoutCrossings(cut, clear, r.points, moved) : (cut ?? mapped);
  if (out === null) return null;
  const spans: { at: number; bridge: string }[] = [];
  for (const s of r.spans) {
    const a = pointKey(r.points[s.at].at);
    const b = pointKey(r.points[s.at + 1].at);
    for (let i = 0; i + 1 < out.length; i += 1) {
      if (pointKey(out[i].at) === a && pointKey(out[i + 1].at) === b) {
        spans.push({ at: i, bridge: s.bridge });
        break;
      }
    }
  }
  return { ...r, points: out, spans };
}

/** The chains of a graph: split at every node of degree ≠ 2 and at every pinned node. */
function chainsOf(nodes: readonly GraphNode[], edges: readonly GraphEdge[]): Chain[] {
  const used = new Uint8Array(edges.length);
  const chains: Chain[] = [];
  const walk = (start: number, e0: number): void => {
    const ns = [start];
    const es: number[] = [];
    let v = start;
    let e = e0;
    for (;;) {
      used[e] = 1;
      es.push(e);
      const w = edges[e].a === v ? edges[e].b : edges[e].a;
      ns.push(w);
      v = w;
      const n = nodes[w];
      if (isJunction(n) || w === start) break;
      const next = n.edges[0] === e ? n.edges[1] : n.edges[0];
      if (used[next] === 1) break;
      e = next;
    }
    const routes = new Set<number>();
    let m = 0;
    let lengthCm = 0;
    let span: string | null = null;
    for (const x of es) {
      for (const r of edges[x].routes) routes.add(r);
      m = Math.max(m, edges[x].routes.length);
      lengthCm += edges[x].lengthCm;
      if (edges[x].span !== null) span = edges[x].span;
    }
    chains.push({ index: chains.length, nodes: ns, edges: es, multiplicity: m, routes: [...routes].sort((a, b) => a - b), span, lengthCm });
  };
  for (let v = 0; v < nodes.length; v += 1) {
    if (!isJunction(nodes[v])) continue;
    for (const e of nodes[v].edges) if (used[e] === 0) walk(v, e);
  }
  // A ring with no junction on it (never from routes whose ends are pinned): started at its lowest node.
  for (let e = 0; e < edges.length; e += 1) if (used[e] === 0) walk(edges[e].a, e);
  return chains;
}

/**
 * §4.3's arterial graph of `routes`: their union with each edge's multiplicity, the junctions closer than `mergeCm`
 * merged on the graph (see the header), split into chains. A merge that would make a route cross itself where the
 * crossing cannot be cut — a pin or a held point in the loop, or a new join meeting one of `avoid`'s sides — is not
 * made: the points of that route it would move take part in no merge, their pairs listed in `keptApart` as `crossing`.
 */
export function arterialGraph(routes: readonly S4Route[], mergeCm: number, avoid: readonly Seg[] = []): ArterialGraph {
  const first = union(routes);
  const byKey = new Map<string, number>();
  first.nodes.forEach((n, i) => byKey.set(pointKey(n.at), i));
  const clear = (a: RoutePoint, b: RoutePoint): boolean => !avoid.some((s) => meets(a.at, b.at, s));
  const alone = new Set<number>();
  for (;;) {
    const plan = mergePlan(first.nodes, mergeCm, alone);
    if (plan.merges.length === 0) return { ...first, chains: chainsOf(first.nodes, first.edges), routes: routes.map((r) => ({ ...r })), merges: plan.merges, keptApart: plan.keptApart };
    const rewritten: S4Route[] = [];
    for (const r of routes) {
      const w = rewrite(r, first.nodes, byKey, plan.rep, clear);
      if (w !== null) {
        rewritten.push(w);
        continue;
      }
      for (const p of r.points) {
        const i = byKey.get(pointKey(p.at)) as number;
        if (plan.rep[i] !== i) alone.add(i);
      }
    }
    if (rewritten.length < routes.length) continue;
    const { nodes, edges } = union(rewritten);
    return { nodes, edges, chains: chainsOf(nodes, edges), routes: rewritten, merges: plan.merges, keptApart: plan.keptApart };
  }
}

/** One fold of a parallel run (C-0236 (16)): the route, the earlier route it now follows, the points replaced. */
export interface ParallelFold {
  readonly route: string;
  readonly onto: string;
  /** The first and last of the route's points replaced, and the run's length (cm). */
  readonly from: LatticePoint;
  readonly to: LatticePoint;
  readonly lengthCm: number;
}

type Seg = readonly [number, number, number, number];

/** Do the closed segments pq and s meet? Exact: siting's `segmentsMeet` on s's two ends. */
function meets(p: LatticePoint, q: LatticePoint, s: Seg): boolean {
  return segmentsMeet(p, q, { x: s[0], y: s[1] }, { x: s[2], y: s[3] });
}

/**
 * Parallel runs folded into one street (C-0236 (16); §4.3: "routes sharing a run … become one street, never braided
 * near-duplicates"; §13.2's separation test): in destination order, a route part's maximal run of free points (not
 * pinned, not held) lying within the class separation (the larger of the two classes') of an earlier part of the same
 * kind (inward with inward, outward with outward) — on no point of it — for more than one step along the route is laid
 * along that earlier part instead: its points replaced by the earlier part's points between the vertices nearest the
 * run's two ends, joined by straight segments that meet none of `avoid`'s sides (else the run stays, and the next is
 * tried). A join that crosses the part's own kept course, or passes it within `attractCm` (c-03 S6), is cut there with
 * the loop it closes; where that cannot be (`withoutCrossings`, its new joins meeting none of `avoid`'s sides either),
 * the run stays too (c-03 S5): no fold makes a part meet itself. ≤ `FOLDS_PER_ROUTE` folds per route part.
 */
export function foldParallel(routes: readonly S4Route[], sepCm: (r: S4Route) => number, stepCm: number, avoid: readonly Seg[]): { routes: S4Route[]; folds: ParallelFold[] } {
  const out: S4Route[] = routes.map((r) => ({ ...r }));
  const folds: ParallelFold[] = [];
  for (let i = 0; i < out.length; i += 1) {
    for (let f = 0; f < FOLDS_PER_ROUTE; f += 1) {
      const r = out[i];
      const earlier: number[] = [];
      for (let e = 0; e < i; e += 1) if (out[e].part === r.part && out[e].points.length >= 2) earlier.push(e);
      if (earlier.length === 0) break;
      const pts = r.points;
      const n = pts.length;
      // Per point: the nearest earlier part within the separation (−1 none), 0 on it.
      const near = new Int32Array(n).fill(-1);
      for (let j = 1; j + 1 < n; j += 1) {
        const p = pts[j];
        if (p.pin !== undefined || p.held === true) continue;
        let best = Infinity;
        let who = -1;
        for (const e of earlier) {
          const q = out[e].points;
          const sep = Math.max(sepCm(r), sepCm(out[e]));
          for (let s = 0; s + 1 < q.length; s += 1) {
            const a = q[s].at;
            const b = q[s + 1].at;
            if (Math.min(a.x, b.x) - sep > p.at.x || Math.max(a.x, b.x) + sep < p.at.x || Math.min(a.y, b.y) - sep > p.at.y || Math.max(a.y, b.y) + sep < p.at.y) continue;
            const d = distToSegment(p.at, a, b);
            if (d < sep && d < best) {
              best = d;
              who = e;
            }
          }
        }
        near[j] = best === 0 ? -1 : who;
      }
      let done = false;
      let j = 1;
      while (j + 1 < n && !done) {
        if (near[j] === -1) {
          j += 1;
          continue;
        }
        const e = near[j];
        let k = j;
        while (k + 2 < n && near[k + 1] === e) k += 1;
        let arc = 0;
        for (let m = j; m < k; m += 1) arc += len(pts[m].at, pts[m + 1].at);
        if (arc > stepCm) {
          const q = out[e].points;
          const nearest = (p: LatticePoint): number => {
            let bi = 0;
            let bd = Infinity;
            q.forEach((x, xi) => {
              const d = len(x.at, p);
              if (d < bd) {
                bd = d;
                bi = xi;
              }
            });
            return bi;
          };
          const qa = nearest(pts[j].at);
          const qb = nearest(pts[k].at);
          const along = qa <= qb ? q.slice(qa, qb + 1) : q.slice(qb, qa + 1).reverse();
          const before = pts[j - 1].at;
          const after = pts[k + 1].at;
          const ok = along.length > 0 && !avoid.some((s) => meets(before, along[0].at, s) || meets(along[along.length - 1].at, after, s));
          if (ok) {
            // The splice can revisit a point (the earlier part doubling back toward this one's kept stretch): the
            // loop is cut as the merge's rewrite cuts it (a splice that only repeats a point in place — its join on the
            // earlier part's vertex — is kept as it is: no loop, no edge). And a join can cross the kept stretch
            // between two points (c-03 S5): cut there too, else the fold is not taken.
            const stretch: RoutePoint[] = along.map((x) => ({ at: x.at, ...(x.pin === undefined ? {} : { pin: x.pin }), ...(x.pinId === undefined ? {} : { pinId: x.pinId }), ...(x.pinOrdinal === undefined ? {} : { pinOrdinal: x.pinOrdinal }) }));
            const spliced: RoutePoint[] = [...pts.slice(0, j), ...stretch, ...pts.slice(k + 1)];
            const cut = revisits(spliced) ? cutLoops(spliced) : spliced;
            const rewritten = cut && withoutCrossings(cut, (a, b) => !avoid.some((s) => meets(a.at, b.at, s)), pts, new Set([stretch[0], stretch[stretch.length - 1]]));
            if (rewritten === null) {
              j = k + 1;
              continue;
            }
            const spans: { at: number; bridge: string }[] = [];
            for (let m = 0; m + 1 < rewritten.length; m += 1) {
              const a = rewritten[m];
              const b = rewritten[m + 1];
              if (a.pin === 'deck_end' && b.pin === 'deck_end' && a.pinId !== undefined && a.pinId === b.pinId) spans.push({ at: m, bridge: a.pinId });
            }
            out[i] = { ...r, points: rewritten, spans };
            folds.push({ route: r.id, onto: out[e].id, from: pts[j].at, to: pts[k].at, lengthCm: arc });
            done = true;
          }
        }
        j = k + 1;
      }
      if (!done) break;
    }
  }
  return { routes: out, folds };
}

/** The folds one route part may take (C-0236 (16)). */
export const FOLDS_PER_ROUTE = 8;

/** A chain's points in order, from its first node (or reversed). */
export function chainPoints(g: ArterialGraph, c: Chain, reversed = false): LatticePoint[] {
  const pts = c.nodes.map((n) => g.nodes[n].at);
  return reversed ? pts.reverse() : pts;
}
