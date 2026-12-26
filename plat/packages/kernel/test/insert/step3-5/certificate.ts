// THE BAND CERTIFICATE (round S18, LINE 3; N-58: "a refusal stays only with the proof that no in-bound route exists"):
// for a chain insertChain refuses for the fidelity bound, either a proof that no lawful route exists — a CUT of one of its
// segments, its walls named — or 'connected', which proves nothing. Written from §3.6, §3.10, §3.3 and §2.2 rule 2 alone:
// it imports nothing from insert/ (exact predicates and the arena's own readings only). It replaces noseat.ts's segment
// form (noSeatS, round S15), which read two routable chains as certified (router set 751 and flat-16).
//
// THE FLOOD, for one input segment pa → pb of a chain at level n. Every vertex of a lawful route of that segment stands
// within the bound (8 · attractCm² = 5 408 cm²) of it, so the route is a connected curve inside the band, from within the
// bound of pa to within the bound of pb. The ground is every lattice point of the band grown by 3 cm (RIM). A unit step
// is open unless its closed segment meets an existing edge; a point is closed on an edge, strictly inside a face record of
// level n + 1 (kept content), or — n ≥ 1 — in no L0 record. The open points fall into 4-connected CELLS. GATES join them:
//   · a usable vertex of the band (level ≤ n, or on an edge of level ≤ n) joins the cells round it and along its edges;
//   · a HOST, an edge of level ≤ n with at least one admissible seat in the band, joins the cells round its seats and along
//     its two sides, and its own ends where they are gates (a shared stretch); an edge between two gates joins them;
//   · an admissible ARC joins the two gates at its ends whatever the gates' edges share (R1: §3.10's one-ring lets two
//     edges that share no vertex stand nearer than minEdge, so no lattice point need lie between them) — read between
//     every two gates whose edges stand within minEdge of one another, and between every two vertices;
//   · a LEAK: a new arc may pass nearer than minEdge to a vertex that is, or is joined to, a usable one, so both sides of
//     each edge at such a vertex are joined.
// Every rule is read at its WIDEST, so that a lawful route always has a path in this graph: "cut" is then a proof.
//
// JOINTLY OVER THE CHAIN (R2): another segment of the same chain can give a standing vertex or a seat a new neighbour, and
// so restore an exemption. Every exemption is therefore read over the union U of the chain's bands: a usable vertex of U,
// or a possible seat of U, may be a route neighbour. A SEAT is a lattice point (i) within the hot pixel of its run's
// own-level route (R6), (ii) at least minEdge from its sub-edge's ends, on no sub-edge that is UNSPLITTABLE (a split of
// s – t ends the exemption between s and t, so s must clear every edge t – w whose far end is no neighbour of s, unless s
// is a usable vertex of U and can gain one); (iii) nearer than minEdge to a vertex only where each of that vertex's edges
// can end at a neighbour of the seat, and to an edge outside its one-ring only where that edge has a usable end in U or a
// possible seat in U an arc can join to it — at most two such edges when the chain has one segment (a route vertex has two
// route neighbours there; at a knot of several segments it may have more). A CONFLICT PAIR — two hosts every possible seat
// of each of which stands within minEdge of the other, no arc joining a seat of one to a seat of the other and no end of
// either a usable vertex of U — cannot both be split: the flood is read with one host of each pair closed, for every
// choice (past MAX_PAIRS pairs the rest are left open, the wider reading).
//
// An edge of level ≤ n that a route splits moves by up to its hot pixel at the seat, and by the seat's share of it
// between the seat and its ends; it is split only inside U. So "nearer than minEdge" is read of such an edge short by
// what a split in U can move it at that place (`near`): a pair the committed geometry could hold apart is never called
// near.
//
// FOUR RULES MORE (round S24, LINE 2), each only closing what no lawful mesh can use, read of §3.10's clearance on the
// edges as a route splits them:
//   · THE SHADOW (`shadowed`): a vertex z beside a host u – w that is no neighbour of w and can become none is nearer than
//     minEdge to the piece from a seat q to w: q is closed, unless an arc can join z to a seat of the host at q or between
//     q and w. With it THE FLIP (`flipped`): a seat that stands across another edge from its own host's line needs that
//     edge split too, at least minEdge away;
//   · REACH (`joinable`): an end of a near edge, or z, is a partner only where a straight arc can get to it. The two are
//     read again until no seat falls;
//   · LANDING (`landable`): a free end is a lattice point within the bound itself, at least minEdge from every edge that no
//     seat splits and no end of which an arc from it reaches;
//   · THE RIM (`leakRim`): a leak, and a way round a vertex through the 3 cm rim, need the vertex inside the band: an arc
//     that passes it lies in the band, which is convex.
// ONE READING APART, off unless asked (`exact`): an end asked exactly on a standing usable vertex ends there, as round S22
// rules step 2 for the port route. A cut that needs it is NO PROOF that no route exists — flat-9 and integrated-751 each
// have a route in bound that ends beside the vertex asked, and the ordinary passes land such a point elsewhere (Q357) —: it
// is 'refused by step 2', a class of its own (certifyChain.ts `verdictOf`).
//
// `rules` turns single rules off for the mutants the tests kill (C-SPLIT, C-CONF, C-SHARE, C-ALONE, C-LEAK, C-PAIR, C-RIM;
// S24: SHADOW, REACH, LANDING, THE RIM).
import { edgeLevel, faceWalk, isFaceLive, isHalfEdgeLive, isVertexLive, outgoing, type Plat, type VertexId } from '../../../src/arena/index.js';
import { routeRun } from '../../../src/index/index.js';
import { insideDoubledRing, segmentCloserThan, segmentsMeet } from '../../../src/num/exact.js';
import { LATTICE } from '../../../src/num/index.js';
import type { Level } from '../../../src/types/index.js';

export type P2 = readonly [number, number];

const MIN = LATTICE.minEdgeCm;
const MIN2 = MIN * MIN;
const BOUND2 = 8 * LATTICE.attractCm * LATTICE.attractCm;
const RIM = 3;
/** (√5 408 + 3)², rounded up. */
const GROUND2 = 5859;
/** (√5 408 + 2)², rounded up: a lattice point beside a route point within the bound of an end. */
const END2 = 5710;
const HOT2 = 0.71 * 0.71;
const MAX_PAIRS = 12;
/** How finely an edge is read for the parts of it a chain can split, cm. */
const STEP_CM = 4;

export interface Rules {
  readonly split?: boolean;
  readonly conflict?: boolean;
  /** R1's arcs between edges that share no vertex. */
  readonly share?: boolean;
  /** R2: the exemptions over the union of the chain's bands. */
  readonly joint?: boolean;
  readonly leak?: boolean;
  /** Seats admitted by a partner on the near edge. */
  readonly pair?: boolean;
  readonly rim?: boolean;
  /** S24: a seat whose piece comes nearer than minEdge to a vertex no arc joins to the host is closed; the flip. */
  readonly shadow?: boolean;
  /** S24: a route vertex frees a seat of a near edge only where an arc joins the two. */
  readonly reach?: boolean;
  /** S24: a free end keeps minEdge from an edge no seat splits and no end of which it can join. */
  readonly landing?: boolean;
  /** S24: a leak, and a way round a vertex through the rim, need the vertex inside the band itself. */
  readonly leakRim?: boolean;
  /** S24, OFF unless asked: an end asked exactly on a standing usable vertex ends on it (never a proof; see above). */
  readonly exact?: boolean;
}

export interface Cut {
  readonly segment: readonly [P2, P2];
  /** The edges that bound what the flood reaches from pa, each with why it cannot be crossed. */
  readonly walls: readonly string[];
}

const dist2 = (ax: number, ay: number, bx: number, by: number): number => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);

/** Is (x, y) within √r2 of the segment a – b (inclusive)? On lattice points of the test arenas every product is exact. */
function within(x: number, y: number, a: P2, b: P2, r2: number): boolean {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const dot = (x - a[0]) * dx + (y - a[1]) * dy;
  if (dot <= 0 || l2 === 0) return dist2(x, y, a[0], a[1]) <= r2;
  if (dot >= l2) return dist2(x, y, b[0], b[1]) <= r2;
  const o = (x - a[0]) * dy - (y - a[1]) * dx;
  return o * o <= r2 * l2;
}

/** The arena as the certificate reads it: live vertices and edges with their neighbours, and the two levels of records it needs. */
interface Arena {
  readonly n: number;
  readonly x: number[];
  readonly y: number[];
  readonly usable: boolean[];
  readonly nb: number[][];
  readonly at: number[][];
  readonly edges: readonly { readonly s: number; readonly t: number; readonly level: number; readonly run: readonly [number, number] }[];
  /** Is the point nearer than minEdge to the edge wherever a split may move it? */
  readonly near: (e: number, x: number, y: number) => boolean;
  readonly closedPoint: (x: number, y: number) => boolean;
  /** How far a split can move the edge anywhere, cm. */
  readonly off: (e: number) => number;
}

function arenaOf(p: Plat, n: Level, segs: readonly (readonly [P2, P2])[]): Arena {
  const O = p.halfEdges.origin;
  const id = new Map<VertexId, number>();
  const x: number[] = [];
  const y: number[] = [];
  const usable: boolean[] = [];
  for (let v = 0; v < p.slots.vertex.top; v++) {
    if (!isVertexLive(p, v)) continue;
    id.set(v, x.length);
    x.push(p.vertices.x[v]);
    y.push(p.vertices.y[v]);
    usable.push(p.vertices.level[v] <= n || outgoing(p, v).some((h) => edgeLevel(p, h) <= n));
  }
  const nb: number[][] = x.map(() => []);
  const at: number[][] = x.map(() => []);
  const edges: { s: number; t: number; level: number; run: [number, number] }[] = [];
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e)) continue;
    const s = id.get(O[2 * e]) as number;
    const t = id.get(O[2 * e + 1]) as number;
    const run = routeRun(p, 2 * e).halfEdges;
    nb[s].push(t);
    nb[t].push(s);
    at[s].push(edges.length);
    at[t].push(edges.length);
    edges.push({ s, t, level: edgeLevel(p, 2 * e), run: [id.get(O[run[0]]) as number, id.get(O[run[run.length - 1] ^ 1]) as number] });
  }
  type Ring = { x: number; y: number }[];
  const records = (level: number): { ring: Ring; holes: Ring[]; box: number[] }[] => {
    const out: { ring: Ring; holes: Ring[]; box: number[] }[] = [];
    const l = level as Level;
    for (let f = 0; f < p.slots.face[l].top; f++) {
      if (!isFaceLive(p, l, f)) continue;
      const [ring, ...holes] = faceWalk(p, l, f).map((r) => r.map((h) => ({ x: p.vertices.x[O[h]], y: p.vertices.y[O[h]] })));
      out.push({ ring, holes, box: [Math.min(...ring.map((q) => q.x)), Math.max(...ring.map((q) => q.x)), Math.min(...ring.map((q) => q.y)), Math.max(...ring.map((q) => q.y))] });
    }
    return out;
  };
  const held = (rs: ReturnType<typeof records>, qx: number, qy: number): boolean => rs.some(({ ring, holes, box }) =>
    qx >= box[0] && qx <= box[1] && qy >= box[2] && qy <= box[3] && insideDoubledRing(ring, 2 * qx, 2 * qy) && !holes.some((h) => insideDoubledRing(h, 2 * qx, 2 * qy)));
  const finer = n < 4 ? records(n + 1) : [];
  const l0 = n > 0 ? records(0) : [];
  // Where the chain can split the edge: the parts of it inside U, as parameters from s to t (read every STEP_CM, wide by
  // one step); and how far a seat there can stand off its line: the hot pixel of the run's route, and the edge's own ends'
  // distance off that route.
  const parts = new Map<number, { readonly off: number; readonly len: number; readonly at: readonly (readonly [number, number])[] }>();
  const partsOf = (e: number): { readonly off: number; readonly len: number; readonly at: readonly (readonly [number, number])[] } => {
    const known = parts.get(e);
    if (known !== undefined) return known;
    const { s, t, run: [a, b] } = edges[e];
    const l = Math.sqrt(dist2(x[a], y[a], x[b], y[b]));
    const away = (v: number): number => Math.abs((x[b] - x[a]) * (y[v] - y[a]) - (y[b] - y[a]) * (x[v] - x[a])) / l;
    const len = Math.sqrt(dist2(x[s], y[s], x[t], y[t]));
    const steps = Math.max(1, Math.ceil(len / STEP_CM));
    const wide2 = (Math.sqrt(BOUND2) + STEP_CM) ** 2;
    const found: (readonly [number, number])[] = [];
    for (const [pa, pb] of segs) {
      let lo = -1;
      let hi = -1;
      for (let k = 0; k <= steps; k++) {
        if (!within(x[s] + ((x[t] - x[s]) * k) / steps, y[s] + ((y[t] - y[s]) * k) / steps, pa, pb, wide2)) continue;
        if (lo < 0) lo = k;
        hi = k;
      }
      if (lo >= 0) found.push([Math.max(0, lo - 1) / steps, Math.min(steps, hi + 1) / steps]);
    }
    const r = { off: 0.71 + Math.max(away(s), away(t)), len, at: found };
    parts.set(e, r);
    return r;
  };
  /** How far a split of the edge in U can move it beside the point (its foot, give or take minEdge along the edge). */
  const slack = (e: number, qx: number, qy: number): number => {
    const { s, t, level } = edges[e];
    if (level > n) return 0;
    const { off, len, at: where } = partsOf(e);
    const foot = ((qx - x[s]) * (x[t] - x[s]) + (qy - y[s]) * (y[t] - y[s])) / (len * len);
    let share = 0;
    for (const f of [foot - MIN / len, foot, foot + MIN / len].map((v) => Math.max(0, Math.min(1, v)))) {
      for (const [lo, hi] of where) share = Math.max(share, f < lo ? f / lo : f > hi ? (1 - f) / (1 - hi) : 1);
    }
    return off * share;
  };
  return {
    n, x, y, usable, nb, at, edges,
    off: (e) => (edges[e].level > n ? 0 : partsOf(e).off),
    near: (e, qx, qy) => {
      const { s, t } = edges[e];
      if (!segmentCloserThan(qx, qy, x[s], y[s], x[t], y[t], MIN)) return false;
      const k = slack(e, qx, qy);
      return k === 0 || segmentCloserThan(qx, qy, x[s], y[s], x[t], y[t], MIN - k);
    },
    closedPoint: (qx, qy) => held(finer, qx, qy) || (n > 0 && !held(l0, qx, qy)),
  };
}

/** What the chain's bands share: the usable vertices and possible seats of U, read once. */
interface Joint {
  readonly one: boolean;
  readonly inU: (x: number, y: number) => boolean;
  /** Per edge of level ≤ n near U: its seats by (i), (ii) and the vertex half of (iii). */
  readonly possible: ReadonlyMap<number, readonly P2[]>;
  readonly unsplittable: ReadonlySet<number>;
  /** … and those that keep the edge half too. */
  readonly seats: ReadonlyMap<number, readonly P2[]>;
  readonly conflicts: readonly (readonly [number, number])[];
  readonly arcClear: (a: P2, b: P2, skip: (e: number) => boolean) => boolean;
  readonly meetsArc: (e: number, f: number, from: readonly P2[], to: readonly P2[]) => boolean;
  /** Can a straight arc from the point (a seat of the edge `e`, or −1) end at the vertex v? */
  readonly toVertex: (q: P2, e: number, v: number) => boolean;
}

function jointOf(A: Arena, segs: readonly (readonly [P2, P2])[], rules: Rules): Joint {
  const { x, y, edges, nb, at, usable, n } = A;
  const inU = (qx: number, qy: number): boolean => segs.some(([a, b]) => within(qx, qy, a, b, BOUND2));
  const routeVertex = (v: number): boolean => usable[v] && inU(x[v], y[v]);
  // The edges near U, and the vertices.
  const reach = Math.ceil(Math.sqrt(BOUND2)) + 2 * MIN;
  const nearU = (s: number, t: number): boolean => segs.some(([a, b]) => {
    if (Math.max(x[s], x[t]) < Math.min(a[0], b[0]) - reach || Math.min(x[s], x[t]) > Math.max(a[0], b[0]) + reach) return false;
    if (Math.max(y[s], y[t]) < Math.min(a[1], b[1]) - reach || Math.min(y[s], y[t]) > Math.max(a[1], b[1]) + reach) return false;
    return segmentsMeet(a[0], a[1], b[0], b[1], x[s], y[s], x[t], y[t]) || within(x[s], y[s], a, b, reach * reach) || within(x[t], y[t], a, b, reach * reach)
      || within(a[0], a[1], [x[s], y[s]], [x[t], y[t]], reach * reach) || within(b[0], b[1], [x[s], y[s]], [x[t], y[t]], reach * reach);
  });
  const local = edges.map((_, e) => e).filter((e) => nearU(edges[e].s, edges[e].t));
  const localV = [...new Set(local.flatMap((e) => [edges[e].s, edges[e].t]))];
  const unsplittable = new Set<number>();
  for (const e of local) {
    const { s, t, level } = edges[e];
    if (level > n || rules.split === false) continue;
    for (const [u, w] of [[s, t], [t, s]]) {
      if (routeVertex(u)) continue;
      if (at[w].some((f) => {
        const z = edges[f].s === w ? edges[f].t : edges[f].s;
        return z !== u && !nb[u].includes(z) && A.near(f, x[u], y[u]);
      })) unsplittable.add(e);
    }
  }
  const possible = new Map<number, P2[]>();
  const splittable = (e: number): boolean => edges[e].level <= n && !unsplittable.has(e);
  for (const e of local) {
    const { s, t, level, run } = edges[e];
    if (level > n || unsplittable.has(e)) continue;
    const ax = x[run[0]];
    const ay = y[run[0]];
    const ux = x[run[1]] - ax;
    const uy = y[run[1]] - ay;
    const l2 = ux * ux + uy * uy;
    const ts = (x[s] - ax) * ux + (y[s] - ay) * uy;
    const tt = (x[t] - ax) * ux + (y[t] - ay) * uy;
    const shallow = Math.abs(ux) >= Math.abs(uy);
    const list: P2[] = [];
    const lo = shallow ? Math.min(x[s], x[t]) : Math.min(y[s], y[t]);
    const hi = shallow ? Math.max(x[s], x[t]) : Math.max(y[s], y[t]);
    for (let i = lo; i <= hi; i++) {
      const mid = shallow ? ay + ((i - ax) * uy) / ux : ax + ((i - ay) * ux) / uy;
      for (let j = Math.floor(mid) - 1; j <= Math.ceil(mid) + 1; j++) {
        const qx = shallow ? i : j;
        const qy = shallow ? j : i;
        const o = ux * (qy - ay) - uy * (qx - ax);
        if (o * o > HOT2 * l2 || !inU(qx, qy)) continue;
        const tq = (qx - ax) * ux + (qy - ay) * uy;
        if (tq <= Math.min(ts, tt) || tq >= Math.max(ts, tt)) continue;
        if (dist2(qx, qy, x[s], y[s]) < MIN2 || dist2(qx, qy, x[t], y[t]) < MIN2) continue;
        // A vertex nearer than minEdge: lawful only where each of its edges can end at a neighbour of the seat.
        if (localV.some((v) => v !== s && v !== t && dist2(qx, qy, x[v], y[v]) < MIN2 && !at[v].every((f) => {
          const z = edges[f].s === v ? edges[f].t : edges[f].s;
          return z === s || z === t || routeVertex(z) || splittable(f);
        }))) continue;
        list.push([qx, qy]);
      }
    }
    possible.set(e, list);
  }
  const arcClear = (a: P2, b: P2, skip: (e: number) => boolean): boolean => {
    if (dist2(a[0], a[1], b[0], b[1]) < MIN2) return false;
    return !local.some((f) => !skip(f) && segmentsMeet(a[0], a[1], b[0], b[1], x[edges[f].s], y[edges[f].s], x[edges[f].t], y[edges[f].t]));
  };
  const meetsArc = (e: number, f: number, from: readonly P2[], to: readonly P2[]): boolean => from.some((a) => to.some((b) => arcClear(a, b, (h) => h === e || h === f)));
  const one = segs.length === 1;
  /** The seat's place on its host's own line (a seat stands up to a hot pixel off it); a point of no edge (−1) as it is. */
  const foot = (q: P2, e: number): P2 => {
    if (e < 0) return q;
    const { s, t } = edges[e];
    const [ux, uy] = [x[t] - x[s], y[t] - y[s]];
    const k = ((q[0] - x[s]) * ux + (q[1] - y[s]) * uy) / (ux * ux + uy * uy);
    return [x[s] + k * ux, y[s] + k * uy];
  };
  /** Does the segment a – b cross the edge f, each properly on both sides of the other? */
  const parts = (f: number, a: P2, b: P2): boolean => {
    const { s, t } = edges[f];
    const side = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): number => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    const [d1, d2] = [side(x[s], y[s], x[t], y[t], a[0], a[1]), side(x[s], y[s], x[t], y[t], b[0], b[1])];
    if (!((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0))) return false;
    const [c1, c2] = [side(a[0], a[1], b[0], b[1], x[s], y[s]), side(a[0], a[1], b[0], b[1], x[t], y[t])];
    return (c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0);
  };
  /**
   * REACH: can a straight arc a – b stand, whatever the route splits (`ea`, `eb` the hosts its seats stand on, or −1)? An edge
   * f stops it for good where the arc crosses f both as given and with its seats put back on their hosts' lines — it is the
   * host that lies on one side of f, before a split and after it —: f and its split form bound a sliver that holds no
   * vertex and no host, so a straight arc that enters it leaves it only across the split form.
   */
  const joinable = (a: P2, ea: number, b: P2, eb: number, skip: (e: number) => boolean): boolean => dist2(a[0], a[1], b[0], b[1]) >= MIN2
    && !local.some((f) => !skip(f) && parts(f, a, b) && parts(f, foot(a, ea), foot(b, eb)));
  const toVertex = (q: P2, e: number, v: number): boolean => routeVertex(v) && joinable(q, e, [x[v], y[v]], -1, (h) => h === e || edges[h].s === v || edges[h].t === v);
  // THE SHADOW: z beside the host u – w. The piece from a seat q on to w hangs on q and on w (or on a later seat of the
  // host): where z is no neighbour of w, cannot become one, and no arc joins it to a seat of the host at q or between q and
  // w, no seat may leave z nearer than minEdge to that piece.
  const shadowed = (e: number, list: readonly P2[]): P2[] => {
    let open = [...list];
    const { s, t } = edges[e];
    const k = MIN - A.off(e);
    for (const z of localV) {
      if (z === s || z === t || !segmentCloserThan(x[z], y[z], x[s], y[s], x[t], y[t], k)) continue;
      const partners = routeVertex(z) ? list.filter((q) => toVertex(q, e, z)) : [];
      for (const w of [s, t]) {
        if (nb[z].includes(w) || (routeVertex(z) && toVertex([x[z], y[z]], -1, w))) continue;
        // Only a partner at q itself or between q and w ends the piece z stands beside.
        const next = Math.min(Infinity, ...partners.map((q) => dist2(q[0], q[1], x[w], y[w])));
        open = open.filter((q) => dist2(q[0], q[1], x[w], y[w]) >= next || !segmentCloserThan(x[z], y[z], q[0], q[1], x[w], y[w], k));
      }
    }
    return open;
  };
  // THE FLIP: a seat across another edge f from its own host stands only where f is split too, at a seat at least minEdge
  // away (two vertices nearer than that are exempt from one another's edges only by two arcs that would cross).
  const flipped = (e: number, q: P2): boolean => {
    const at0 = foot(q, e);
    return local.some((f) => f !== e && segmentsMeet(at0[0], at0[1], q[0], q[1], x[edges[f].s], y[edges[f].s], x[edges[f].t], y[edges[f].t])
      && !(possible.get(f) ?? []).some((r) => dist2(q[0], q[1], r[0], r[1]) >= MIN2));
  };
  const seats = new Map<number, P2[]>();
  // Read again until no seat falls: a seat closed is a partner no more.
  for (;;) {
    if (rules.shadow !== false) {
      for (const [e, list] of possible) possible.set(e, list.filter((q) => !flipped(e, q)));
      for (const [e, list] of possible) possible.set(e, shadowed(e, list));
    }
    const joinsHost = new Map<string, boolean>();
    for (const [e, list] of possible) {
      const { s, t } = edges[e];
      seats.set(e, list.filter((q) => {
        let needs = 0;
        for (const f of local) {
          const g = edges[f];
          if (f === e || g.s === s || g.s === t || g.t === s || g.t === t || !A.near(f, q[0], q[1])) continue;
          if (rules.reach === false ? routeVertex(g.s) || routeVertex(g.t) : toVertex(q, e, g.s) || toVertex(q, e, g.t)) continue;
          if (rules.pair === false || g.level > n) return false;
          // A partner on f: a possible seat of it that an arc from q joins.
          const key = `${q[0]},${q[1]}/${f}`;
          let joins = joinsHost.get(key);
          if (joins === undefined) {
            joins = meetsArc(e, f, [q], possible.get(f) ?? []);
            joinsHost.set(key, joins);
          }
          if (!joins) return false;
          needs += 1;
        }
        return !one || needs <= 2;
      }));
    }
    if (rules.shadow === false && rules.reach === false) break;
    let fell = false;
    for (const [e, list] of seats) {
      if (list.length < (possible.get(e) as P2[]).length) fell = true;
      possible.set(e, [...list]);
    }
    if (!fell) break;
  }
  // The conflict pairs, over every seat of U.
  const conflicts: [number, number][] = [];
  if (rules.conflict !== false) {
    const hosts = [...seats].filter(([, l]) => l.length > 0);
    for (let i = 0; i < hosts.length; i++) for (let j = i + 1; j < hosts.length; j++) {
      const [e, se] = hosts[i];
      const [f, sf] = hosts[j];
      if ([edges[e].s, edges[e].t, edges[f].s, edges[f].t].some(routeVertex)) continue;
      if (!se.every((q) => A.near(f, q[0], q[1])) || !sf.every((q) => A.near(e, q[0], q[1]))) continue;
      if (!meetsArc(e, f, se, sf)) conflicts.push([e, f]);
    }
  }
  return { one, inU, possible, unsplittable, seats, conflicts, arcClear, meetsArc, toVertex };
}

/** The flood on one segment: null when it reaches pb's end, else the walls of the cut. */
function floodSegment(A: Arena, J: Joint, pa: P2, pb: P2, rules: Rules): string[] | null {
  const { x, y, edges, usable, nb, at, n } = A;
  const grow = rules.rim === false ? 0 : RIM;
  const ground2 = rules.rim === false ? BOUND2 : GROUND2;
  const r = Math.ceil(Math.sqrt(BOUND2)) + grow + 1;
  const x0 = Math.min(pa[0], pb[0]) - r;
  const y0 = Math.min(pa[1], pb[1]) - r;
  const W = Math.abs(pa[0] - pb[0]) + 2 * r + 1;
  const H = Math.abs(pa[1] - pb[1]) + 2 * r + 1;
  const idx = (qx: number, qy: number): number => (qy - y0) * W + (qx - x0);
  const onGrid = (qx: number, qy: number): boolean => qx >= x0 && qy >= y0 && qx < x0 + W && qy < y0 + H;
  // 0 off the ground, 1 open, 2 closed.
  const ground = new Uint8Array(W * H);
  for (let qy = y0; qy < y0 + H; qy++) for (let qx = x0; qx < x0 + W; qx++) if (within(qx, qy, pa, pb, ground2)) ground[idx(qx, qy)] = A.closedPoint(qx, qy) ? 2 : 1;
  const inB = (qx: number, qy: number): boolean => within(qx, qy, pa, pb, BOUND2);
  const local = edges.map((_, e) => e).filter((e) => {
    const { s, t } = edges[e];
    return Math.max(x[s], x[t]) >= x0 && Math.min(x[s], x[t]) < x0 + W && Math.max(y[s], y[t]) >= y0 && Math.min(y[s], y[t]) < y0 + H;
  });
  // Each step an edge meets: the first such edge, how many meet it, how many of them leak.
  const leaks = (v: number): boolean => rules.leak !== false && (usable[v] || nb[v].some((w) => usable[w])) && within(x[v], y[v], pa, pb, rules.leakRim === false ? GROUND2 : BOUND2);
  const wall = [new Int32Array(W * H).fill(-1), new Int32Array(W * H).fill(-1)];
  const met = [new Uint8Array(W * H), new Uint8Array(W * H)];
  const leaky = [new Uint8Array(W * H), new Uint8Array(W * H)];
  const STEP: readonly P2[] = [[1, 0], [0, 1]];
  for (const e of local) {
    const { s, t } = edges[e];
    const lk = leaks(s) || leaks(t);
    const [sx, sy, tx, ty] = [x[s], y[s], x[t], y[t]];
    for (let qy = Math.max(y0, Math.min(sy, ty) - 1); qy <= Math.min(y0 + H - 1, Math.max(sy, ty) + 1); qy++) {
      // The edge's reach in x over the rows qy − 1 … qy + 1.
      let lo = Math.min(sx, tx);
      let hi = Math.max(sx, tx);
      if (sy !== ty) {
        const a = Math.max(Math.min(sy, ty), qy - 1);
        const b = Math.min(Math.max(sy, ty), qy + 1);
        const xa = sx + ((a - sy) * (tx - sx)) / (ty - sy);
        const xb = sx + ((b - sy) * (tx - sx)) / (ty - sy);
        lo = Math.min(xa, xb);
        hi = Math.max(xa, xb);
      }
      for (let qx = Math.max(x0, Math.floor(lo) - 2); qx <= Math.min(x0 + W - 1, Math.ceil(hi) + 2); qx++) {
        const i = idx(qx, qy);
        if (ground[i] === 0) continue;
        if (ground[i] === 1 && segmentsMeet(qx, qy, qx, qy, sx, sy, tx, ty)) ground[i] = 2;
        for (let d = 0; d < 2; d++) {
          if (!segmentsMeet(qx, qy, qx + STEP[d][0], qy + STEP[d][1], sx, sy, tx, ty)) continue;
          if (wall[d][i] < 0) wall[d][i] = e;
          if (met[d][i] < 255) met[d][i] += 1;
          if (lk && leaky[d][i] < 255) leaky[d][i] += 1;
        }
      }
    }
  }
  // THE RIM: past a vertex that stands outside the band no arc goes round it, for the band is convex: the rim is closed
  // along the ray from it straight away from the segment.
  if (rules.leakRim !== false) for (const v of new Set(local.flatMap((e) => [edges[e].s, edges[e].t]))) {
    if (within(x[v], y[v], pa, pb, BOUND2) || !within(x[v], y[v], pa, pb, (Math.sqrt(GROUND2) + 1) ** 2)) continue;
    const l2 = dist2(pa[0], pa[1], pb[0], pb[1]);
    const k = Math.max(0, Math.min(1, ((x[v] - pa[0]) * (pb[0] - pa[0]) + (y[v] - pa[1]) * (pb[1] - pa[1])) / l2));
    const [ox, oy] = [x[v] - pa[0] - k * (pb[0] - pa[0]), y[v] - pa[1] - k * (pb[1] - pa[1])];
    const len = Math.sqrt(ox * ox + oy * oy);
    const [rx, ry] = [x[v] + (6 * ox) / len, y[v] + (6 * oy) / len];
    const e = at[v][0];
    for (let qy = y[v] - 8; qy <= y[v] + 8; qy++) for (let qx = x[v] - 8; qx <= x[v] + 8; qx++) for (let d = 0; d < 2; d++) {
      if (!onGrid(qx, qy) || ground[idx(qx, qy)] === 0 || !segmentsMeet(qx, qy, qx + STEP[d][0], qy + STEP[d][1], x[v], y[v], rx, ry)) continue;
      const i = idx(qx, qy);
      if (wall[d][i] < 0) wall[d][i] = e;
      met[d][i] = 255;
    }
  }
  // The cells.
  const cell = new Int32Array(W * H).fill(-1);
  let items = 0;
  const stack: number[] = [];
  for (let i0 = 0; i0 < W * H; i0++) {
    if (ground[i0] !== 1 || cell[i0] >= 0) continue;
    cell[i0] = items;
    stack.push(i0);
    while (stack.length > 0) {
      const i = stack.pop() as number;
      const cx = i % W;
      const visit = (j: number, open: boolean): void => {
        if (!open || ground[j] !== 1 || cell[j] >= 0) return;
        cell[j] = items;
        stack.push(j);
      };
      if (cx + 1 < W) visit(i + 1, wall[0][i] < 0);
      if (cx > 0) visit(i - 1, wall[0][i - 1] < 0);
      if (i + W < W * H) visit(i + W, wall[1][i] < 0);
      if (i >= W) visit(i - W, wall[1][i - W] < 0);
    }
    items += 1;
  }
  // The joins, each with the hosts it rests on (−1: none), and the start and end sets.
  const joins: (readonly [number, number, number, number])[] = [];
  const join = (a: number, b: number, h1 = -1, h2 = -1): void => {
    joins.push([a, b, h1, h2]);
  };
  const starts: (readonly [number, number])[] = [];
  const ends: (readonly [number, number])[] = [];
  // LANDING: a free end is a lattice point of its cell within the bound itself, clear of every edge that no seat splits and
  // no end of which an arc from it reaches. With `exact`, an end asked on a standing usable vertex is that vertex alone.
  const exactAt = (q: P2): number => (rules.exact !== true ? -1 : x.findIndex((_, v) => usable[v] && x[v] === q[0] && y[v] === q[1]));
  const exactA = exactAt(pa);
  const exactB = exactAt(pb);
  const freeEnd2 = rules.landing === false ? END2 : BOUND2;
  const landable = (qx: number, qy: number): boolean => rules.landing === false || !local.some((f) => (J.seats.get(f) ?? []).length === 0
    && segmentCloserThan(qx, qy, x[edges[f].s], y[edges[f].s], x[edges[f].t], y[edges[f].t], MIN) && !J.toVertex([qx, qy], -1, edges[f].s) && !J.toVertex([qx, qy], -1, edges[f].t));
  const mark = (item: number, qx: number, qy: number, host: number): void => {
    if (exactA < 0 ? dist2(qx, qy, pa[0], pa[1]) <= END2 : qx === pa[0] && qy === pa[1]) starts.push([item, host]);
    if (exactB < 0 ? dist2(qx, qy, pb[0], pb[1]) <= END2 : qx === pb[0] && qy === pb[1]) ends.push([item, host]);
  };
  const seenS = new Set<number>();
  const seenE = new Set<number>();
  for (let qy = y0; qy < y0 + H; qy++) for (let qx = x0; qx < x0 + W; qx++) {
    const c = cell[idx(qx, qy)];
    if (c < 0) continue;
    if (!seenS.has(c) && exactA < 0 && dist2(qx, qy, pa[0], pa[1]) <= freeEnd2 && landable(qx, qy)) {
      seenS.add(c);
      starts.push([c, -1]);
    }
    if (!seenE.has(c) && exactB < 0 && dist2(qx, qy, pb[0], pb[1]) <= freeEnd2 && landable(qx, qy)) {
      seenE.add(c);
      ends.push([c, -1]);
    }
  }
  const sides = new Map<number, Set<number>>();
  for (let d = 0; d < 2; d++) for (let i = 0; i < W * H; i++) {
    const j = d === 0 ? i + 1 : i + W;
    if (met[d][i] === 0 || j >= W * H) continue;
    if (met[d][i] === leaky[d][i] && cell[i] >= 0 && cell[j] >= 0) join(cell[i], cell[j]);
    // A step one edge alone meets: its two ends lie on that edge's two sides.
    if (met[d][i] !== 1) continue;
    const set = sides.get(wall[d][i]) ?? new Set<number>();
    for (const k of [i, j]) if (cell[k] >= 0) set.add(cell[k]);
    sides.set(wall[d][i], set);
  }
  const joinSides = (item: number, e: number, host: number): void => {
    for (const c of sides.get(e) ?? []) join(item, c, host);
  };
  // The open points within 2 cm of a gate that no edge but the gate's own separates from it.
  const joinRound = (item: number, qx: number, qy: number, own: (e: number) => boolean, host: number): void => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (!onGrid(qx + dx, qy + dy)) continue;
      const c = cell[idx(qx + dx, qy + dy)];
      if (c >= 0 && !local.some((e) => !own(e) && segmentsMeet(qx, qy, qx + dx, qy + dy, x[edges[e].s], y[edges[e].s], x[edges[e].t], y[edges[e].t]))) join(item, c, host);
    }
  };
  const gateOf = new Map<number, number>();
  for (const v of new Set(local.flatMap((e) => [edges[e].s, edges[e].t]))) {
    if (!usable[v] || !inB(x[v], y[v])) continue;
    const g = items++;
    gateOf.set(v, g);
    joinRound(g, x[v], y[v], (e) => edges[e].s === v || edges[e].t === v, -1);
    for (const e of at[v]) joinSides(g, e, -1);
    mark(g, x[v], y[v], -1);
  }
  const hosts = new Map<number, { readonly item: number; readonly seats: readonly P2[] }>();
  for (const e of local) {
    const { s, t, level } = edges[e];
    if (level > n) continue;
    const gs = gateOf.get(s);
    const gt = gateOf.get(t);
    if (gs !== undefined && gt !== undefined) join(gs, gt);
    const list = (J.seats.get(e) ?? []).filter((q) => inB(q[0], q[1]));
    if (list.length === 0) continue;
    const item = items++;
    hosts.set(e, { item, seats: list });
    joinSides(item, e, e);
    if (gs !== undefined) join(item, gs, e);
    if (gt !== undefined) join(item, gt, e);
    for (const q of list) {
      joinRound(item, q[0], q[1], (h) => h === e, e);
      mark(item, q[0], q[1], e);
    }
  }
  // The arcs no lattice path need stand beside: between two hosts within minEdge of one another, a vertex and a host, two
  // vertices.
  const beside = (e: number, v: number): boolean => segmentCloserThan(x[v], y[v], x[edges[e].s], y[edges[e].s], x[edges[e].t], y[edges[e].t], MIN + 3);
  const close = (e: number, f: number): boolean => {
    const [a, b] = [edges[e], edges[f]];
    return segmentsMeet(x[a.s], y[a.s], x[a.t], y[a.t], x[b.s], y[b.s], x[b.t], y[b.t]) || beside(e, b.s) || beside(e, b.t) || beside(f, a.s) || beside(f, a.t);
  };
  const list = [...hosts];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [e, he] = list[i];
    const [f, hf] = list[j];
    const shares = edges[e].s === edges[f].s || edges[e].s === edges[f].t || edges[e].t === edges[f].s || edges[e].t === edges[f].t;
    if ((!shares && rules.share === false) || !close(e, f)) continue;
    if (J.meetsArc(e, f, he.seats, hf.seats)) join(he.item, hf.item, e, f);
  }
  const vs = [...gateOf];
  for (let i = 0; i < vs.length; i++) {
    const [v, gv] = vs[i];
    const at0: P2 = [x[v], y[v]];
    const own = (h: number): boolean => edges[h].s === v || edges[h].t === v;
    if (rules.share !== false) for (const [e, he] of list) if (!own(e) && beside(e, v) && he.seats.some((q) => J.arcClear(at0, q, (h) => h === e || own(h)))) join(gv, he.item, e);
    for (let j = i + 1; j < vs.length; j++) {
      const [w, gw] = vs[j];
      if (J.arcClear(at0, [x[w], y[w]], (h) => own(h) || edges[h].s === w || edges[h].t === w)) join(gv, gw);
    }
  }
  const reach = (closed: ReadonlySet<number>): { readonly parent: Int32Array; readonly find: (i: number) => number; readonly hit: boolean } => {
    const parent = Int32Array.from({ length: items }, (_, i) => i);
    const find = (i0: number): number => {
      let i = i0;
      while (parent[i] !== i) {
        parent[i] = parent[parent[i]];
        i = parent[i];
      }
      return i;
    };
    for (const [a, b, h1, h2] of joins) if (!closed.has(h1) && !closed.has(h2)) parent[find(a)] = find(b);
    const from = new Set(starts.filter(([, h]) => !closed.has(h)).map(([i]) => find(i)));
    return { parent, find, hit: ends.some(([i, h]) => !closed.has(h) && from.has(find(i))) };
  };
  const pairs = J.conflicts.filter(([e, f]) => hosts.has(e) && hosts.has(f)).slice(0, MAX_PAIRS);
  for (let mask = 0; mask < 1 << pairs.length; mask++) if (reach(new Set(pairs.map((q, i) => q[(mask >> i) & 1]))).hit) return null;
  // The report: the edges between what the flood reaches from pa (no host closed) and the rest.
  const { find } = reach(new Set());
  const from = new Set(starts.map(([i]) => find(i)));
  const walls = new Set<string>();
  for (let d = 0; d < 2; d++) for (let i = 0; i < W * H; i++) {
    const j = d === 0 ? i + 1 : i + W;
    const e = wall[d][i];
    if (e < 0 || j >= W * H || (cell[i] >= 0 && from.has(find(cell[i]))) === (cell[j] >= 0 && from.has(find(cell[j])))) continue;
    const { s, t, level } = edges[e];
    const why = level > n ? 'finer' : J.unsplittable.has(e) ? 'unsplittable' : !hosts.has(e) ? 'no seat' : pairs.some((q) => q.includes(e)) ? 'conflict' : '';
    walls.add(`(${x[s]}, ${y[s]})–(${x[t]}, ${y[t]}) L${level}${why === '' ? '' : ` ${why}`}`);
  }
  if (walls.size === 0) walls.add('no open point within the bound of an end');
  return [...walls];
}

/**
 * The certificate of a chain refused at level n on the arena `p`: its first cut segment — no lawful commit of the chain
 * exists —, or null ('connected': nothing proven). `segments` are step 1's points run by run (certificate.test.ts reads
 * them from M0-a-04's `decimate`).
 */
export function certify(p: Plat, n: Level, segments: readonly (readonly [P2, P2])[], rules: Rules = {}): Cut | null {
  const segs = segments.filter(([a, b]) => a[0] !== b[0] || a[1] !== b[1]);
  const A = arenaOf(p, n, segs);
  const joint = rules.joint === false ? null : jointOf(A, segs, rules);
  for (const [a, b] of segs) {
    const walls = floodSegment(A, joint ?? jointOf(A, [[a, b]], rules), a, b, rules);
    if (walls !== null) return { segment: [a, b], walls };
  }
  return null;
}
