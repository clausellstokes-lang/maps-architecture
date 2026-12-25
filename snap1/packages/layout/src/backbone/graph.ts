// The arterial graph (M0-c-03; §4.3 *One graph, then one smoothing*): "all routes are solved first on the lattice; the
// arterial graph is the union of the lattice edges they use, each carrying its multiplicity (how many routes share it).
// The graph is split into chains at every node of degree ≠ 2 and at every pinned node (gates, attach points, deck ends,
// landings); junctions closer than 8 m are merged on the graph". Readings C-0236 (3):
// * a node is a route point, keyed by its exact position; its pin is the first route's that names one (route order);
// * a junction is a node of degree ≠ 2 or a pinned node; two junctions closer than `ways.json` `graph/junctionMergeM`
//   merge into one, nearest pairs first: into the pinned one where one is pinned, else into the one of higher degree
//   (ties: the lower, then leftmost point); two pinned junctions, or a gate and any junction, are kept apart and
//   reported (a gate carries exactly its road out and its street in, §4.3 *Routes*);
// * the routes are rewritten through the merge (a merged point becomes its keeper, a repeated point closes a loop that
//   is cut out) and the graph rebuilt from them, so every chain is a run of whole route edges; a parallel fold's splice
//   is cut the same way (c-03 S3);
// * a splice or a merge that makes a course CROSS itself between two of its points is cut at the crossing as at a point
//   visited twice (`withoutCrossings`, c-03 S5: the loop goes, unless it holds a pin or a held point or the new join
//   meets what it may not); where that cannot be, the fold is not taken, the merge not made — so every route part that
//   comes in as a simple path leaves as one.
import { orient2d, type LatticePoint } from '@plat/kernel';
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

function isJunction(n: GraphNode): boolean {
  return n.pin !== null || n.edges.length !== 2;
}

/**
 * The junction merge (see the header): which node each node is merged into (itself when kept), the merges made and the
 * pairs kept apart. The nodes of `alone` take part in none.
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
  for (let i = 0; i < nodes.length; i += 1) if (isJunction(nodes[i]) && !alone.has(i)) js.push(i);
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
      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'gate' });
      continue;
    }
    if (a.pin !== null && b.pin !== null) {
      keptApart.push({ a: nodes[i].at, b: nodes[j].at, distanceCm: dist, why: 'both_pinned' });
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

/** Consecutive repeats, then loops: a point met again cuts out everything between its two visits (its first kept). */
function cutLoops(points: readonly RoutePoint[]): RoutePoint[] {
  const out: RoutePoint[] = [];
  const seen = new Map<string, number>();
  for (const p of points) {
    const k = pointKey(p.at);
    const at = seen.get(k);
    if (at !== undefined) {
      for (let q = at + 1; q < out.length; q += 1) seen.delete(pointKey(out[q].at));
      out.length = at + 1;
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

/**
 * Where a course crosses itself (c-03 S5): its segments i < j (from points i and j) that meet off an end they share —
 * the first j that meets an earlier one and the last such i, so the loop between them holds no other — or null. Exact.
 * Two segments sharing an end cross only where they run back over each other from it; so a point repeated in place, a
 * segment of no length, is no crossing (what it lies on, the segments beside it meet).
 */
export function crossingOf(course: readonly LatticePoint[]): readonly [number, number] | null {
  for (let j = 1; j + 1 < course.length; j += 1) {
    const c = course[j];
    const d = course[j + 1];
    const x0 = Math.min(c.x, d.x);
    const x1 = Math.max(c.x, d.x);
    const y0 = Math.min(c.y, d.y);
    const y1 = Math.max(c.y, d.y);
    for (let i = j - 1; i >= 0; i -= 1) {
      const a = course[i];
      const b = course[i + 1];
      if (Math.max(a.x, b.x) < x0 || Math.min(a.x, b.x) > x1 || Math.max(a.y, b.y) < y0 || Math.min(a.y, b.y) > y1) continue;
      const atA = samePoint(a, c) || samePoint(a, d);
      if (atA || samePoint(b, c) || samePoint(b, d)) {
        const s = atA ? a : b;
        const u = atA ? b : a;
        const v = samePoint(c, s) ? d : c;
        if (orient2d(s.x, s.y, u.x, u.y, v.x, v.y) === 0 && (u.x - s.x) * (v.x - s.x) + (u.y - s.y) * (v.y - s.y) > 0) return [i, j];
      } else if (segmentsMeet(a, b, c, d)) return [i, j];
    }
  }
  return null;
}

/**
 * A course cut at each crossing as `cutLoops` cuts at a point visited twice (c-03 S5): the points between the two
 * segments go and the course joins the first segment's start to the second's end, until none is left. Lawful only where
 * the points that go hold no pin and no held point and the new join is `clear`; null where a crossing cannot be cut so.
 * A course with no crossing is returned as it is; the points kept are the ones given.
 */
export function withoutCrossings(points: readonly RoutePoint[], clear: (a: RoutePoint, b: RoutePoint) => boolean): readonly RoutePoint[] | null {
  let out = points;
  for (;;) {
    const at = crossingOf(out.map((p) => p.at));
    if (at === null) return out;
    const [i, j] = at;
    if (out.slice(i + 1, j + 1).some((p) => p.pin !== undefined || p.held === true) || !clear(out[i], out[j + 1])) return null;
    out = [...out.slice(0, i + 1), ...out.slice(j + 1)];
  }
}

/**
 * A route rewritten through the merge: points mapped to their keepers, repeats removed, loops cut out, spans re-found.
 * Null where the merge moves a point of it so that it crosses itself and the crossing cannot be cut (`withoutCrossings`).
 */
function rewrite(r: S4Route, nodes: readonly GraphNode[], byKey: ReadonlyMap<string, number>, rep: Int32Array, clear: (a: RoutePoint, b: RoutePoint) => boolean): S4Route | null {
  let moved = false;
  const mapped: RoutePoint[] = r.points.map((p) => {
    const i = byKey.get(pointKey(p.at)) as number;
    const k = rep[i];
    if (k === i) return p;
    moved = true;
    const n = nodes[k];
    return {
      at: n.at,
      ...(n.pin === null ? {} : { pin: n.pin, ...(n.pinId === null ? {} : { pinId: n.pinId }), pinOrdinal: n.pinOrdinal }),
      ...(p.held === true || n.held ? { held: true } : {}),
    };
  });
  const cut = cutLoops(mapped);
  const out = moved ? withoutCrossings(cut, clear) : cut;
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
 * made: the points of that route it would move take part in no merge, listed neither in `merges` nor in `keptApart`.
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
 * tried). A join that crosses the part's own kept course is cut there with the loop it closes; where that cannot be
 * (`withoutCrossings`, its new joins meeting none of `avoid`'s sides either), the run stays too (c-03 S5): a fold never
 * leaves a part that crosses itself. ≤ `FOLDS_PER_ROUTE` folds per route part.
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
            const spliced: RoutePoint[] = [...pts.slice(0, j), ...along.map((x) => ({ at: x.at, ...(x.pin === undefined ? {} : { pin: x.pin }), ...(x.pinId === undefined ? {} : { pinId: x.pinId }), ...(x.pinOrdinal === undefined ? {} : { pinOrdinal: x.pinOrdinal }) })), ...pts.slice(k + 1)];
            const rewritten = withoutCrossings(revisits(spliced) ? cutLoops(spliced) : spliced, (a, b) => !avoid.some((s) => meets(a.at, b.at, s)));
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
