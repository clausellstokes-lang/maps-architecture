// The stage's level set (§4.2 S3 (6), §4.4 S5a; C-0017; M0-c-01): the selected nodes are the land nodes with T ≤ t
// (an unselected pocket they enclose filled in, so the boundary is one ring, C-0201 (5)); the outline is traced by
// marching triangles over the lattice's triangle mesh — the indicator of the selected nodes contoured at ½, the
// crossings at edge midpoints (snapped, §3.2 (7)) — then simplified (the kernel's topology-preserving Visvalingam,
// §3.4, every node beside the contour an obstacle so none changes side) and Chaikin-smoothed between the pins (the
// gates, which stay its vertices). A Chaikin pass that would move a node across the outline or make it touch itself is
// not applied (C-0201 (5)). Only interior nodes are land, so the contour always closes inside the frame.
// Rings the stage keeps clear (`keepClear`: the stage-1 boundary's reservations, the main plaza; Q122, C-0496): every
// vertex of a lattice triangle that comes within the attraction distance of such a ring is selected, so no mixed
// triangle — where the contour runs — comes that near it, and the contour keeps the ring inside, clear by at least the
// attraction distance (§3.6 step 2); the simplify and the smoothing are kept only when they keep it so.
// A walled stage's selection is rounded (`round`; rounded.ts, C-0566, C-0602): the nodes chosen as above are what the
// rounding reads, and the rounded nodes are the selection from there on. The land asked of it is the threshold's, the dry
// nodes with T ≤ t, so that a pocket filled above stands inside that land and not on top of it. The contour then crosses
// each lattice edge where the share passes the level (`crossingPoint`). An unwalled stage may ask that water be taken only
// between two of its own banks (`spanReachCm`; no stage asks yet).
// A stage a river bounds reads all this on a view of the lattice (bank.ts `walledView`; Q339) whose CLOSED nodes, the river, the far
// bank and the quay before it, are no land: none is chosen, whatever reached it, but in a pocket the stage grows all round.
import { BinaryHeap, chaikin, LATTICE, simplify, type Cm, type LatticePoint, type Polygon } from '@plat/kernel';
import { fieldSources } from './field.js';
import { area2Of, distToSegment2, insideRing, latticeAt, ringIsSimple, segmentsMeet, type XY } from './geom.js';
import { crossingAt, isClosed, landShare, roundSelection, spannedWater } from './rounded.js';
import type { Field, LevelSet } from './types.js';

/** The Chaikin passes the outline is smoothed with (C-0201 (5): §4.3's two passes of a way's chain, read for the line). */
export const OUTLINE_CHAIKIN_PASSES = 2;

/** A walled stage's rounding, as `levelSet` is asked for it. */
interface RoundAsked {
  /** The reach of a node's share (walls.json `trace.edgeReachM`), in whole centimetres. */
  readonly reachCm: number;
  /** 1 on the nodes held whatever their share (the enclosure of stage k − 1); read, never written, and kept by identity. */
  readonly keep?: Uint8Array | null;
  /** Is this the first walled stage? */
  readonly first: boolean;
}

/** The level set's options: the points the outline keeps as vertices (the gates, which lie on the contour). */
export interface LevelSetOptions {
  pins?: readonly LatticePoint[];
  /**
   * Rings the selection keeps inside and its outline clear of by the attraction distance (the stage-1 boundary's
   * reservations; Q122, C-0496): absent, the selection is T's alone.
   */
  keepClear?: readonly (readonly XY[])[];
  /** A walled stage's selection rounded, the triangles of `keepClear` held; absent, the selection is as chosen. */
  round?: RoundAsked | undefined;
  /**
   * Water stays chosen only between two chosen banks at most twice this reach (cm) apart, and where at least half of the
   * land near it is chosen; a water node at T = 0 (the enclosure's) and the triangles of `keepClear` stay. Not read with
   * `round`, which has its own rule for water. Absent, water is chosen as `selectNodes` chooses it.
   */
  spanReachCm?: number | undefined;
}

/** The clearance (cm) the outline keeps from a `keepClear` ring: §3.6's attraction distance (LATTICE.attractCm). */
const CLEAR_CM = LATTICE.attractCm;

/** The squared gap between the closed segments ab and cd: 0 where they meet. */
function segmentGap2(a: XY, b: XY, c: XY, d: XY): number {
  if (segmentsMeet(a, b, c, d)) return 0;
  return Math.min(distToSegment2(a, c, d), distToSegment2(b, c, d), distToSegment2(c, a, b), distToSegment2(d, a, b));
}

/** Is the closed polygon `poly` (a triangle, or a ring) within `cm` of the closed region of `ring`? */
function within(poly: readonly XY[], ring: readonly XY[], cm: number): boolean {
  for (const p of poly) if (insideRing(ring, p, true)) return true;
  for (const q of ring) if (insideRing(poly, q, true)) return true;
  const c2 = cm * cm;
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[i + 1 === poly.length ? 0 : i + 1];
    for (let j = 0; j < ring.length; j += 1) if (segmentGap2(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1]) < c2) return true;
  }
  return false;
}

/** Does `outline` keep each ring of `clear` strictly inside, no side of it nearer a side of the ring than `CLEAR_CM`? */
export function keepsClear(outline: readonly XY[], clear: readonly (readonly XY[])[]): boolean {
  const c2 = CLEAR_CM * CLEAR_CM;
  for (const ring of clear) {
    for (const q of ring) if (!insideRing(outline, q)) return false;
    for (let i = 0; i < outline.length; i += 1) {
      const a = outline[i];
      const b = outline[i + 1 === outline.length ? 0 : i + 1];
      for (let j = 0; j < ring.length; j += 1) if (segmentGap2(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1]) < c2) return false;
    }
  }
  return true;
}

/**
 * The rings kept clear, added to a selection: every interior vertex of a lattice triangle within `CLEAR_CM` (and the
 * snap's centimetre) of a ring of `clear` is selected. A rim node is never land, so it is never added.
 */
function clearNodes(field: Field, selected: Uint8Array, clear: readonly (readonly XY[])[]): void {
  const { points, adjacency, interior } = field.lattice;
  const reach = CLEAR_CM + 1;
  for (const ring of clear) {
    if (ring.length === 0) continue;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const q of ring) {
      x0 = Math.min(x0, q.x);
      y0 = Math.min(y0, q.y);
      x1 = Math.max(x1, q.x);
      y1 = Math.max(y1, q.y);
    }
    const tri = (p: number, q: number, r: number): void => {
      const a = points[p];
      const b = points[q];
      const c = points[r];
      if (Math.max(a.x, b.x, c.x) < x0 - reach || Math.min(a.x, b.x, c.x) > x1 + reach || Math.max(a.y, b.y, c.y) < y0 - reach || Math.min(a.y, b.y, c.y) > y1 + reach) return;
      if (!within([a, b, c], ring, reach)) return;
      for (const v of [p, q, r]) if (interior[v] === 1) selected[v] = 1;
    };
    for (let i = 0; i < points.length; i += 1) {
      const e = adjacency[6 * i];
      const ne = adjacency[6 * i + 1];
      const nw = adjacency[6 * i + 2];
      if (e !== -1 && ne !== -1) tri(i, e, ne);
      if (ne !== -1 && nw !== -1) tri(i, ne, nw);
    }
  }
}

/**
 * The selection of `field` at `t`: the land nodes (interior, not in water) with T ≤ t; then the water the selection
 * reaches across from its banks — a water node whose least bank T plus the distance across the water to it is ≤ t, the
 * water never carrying cost back to land (C-0201 (8)), so the stage's boundary crosses a river where its reach ends;
 * then every vertex of a lattice triangle near a ring of `keepClear` (`clearNodes`; Q122, C-0496); less every closed node;
 * then every unselected node not connected (through unselected nodes) to the lattice's rim filled in. Returns the selection and the
 * filled count.
 */
export function selectNodes(field: Field, t: number, keepClear: readonly (readonly XY[])[] = []): { selected: Uint8Array; filled: number } {
  const { selected, pockets } = choose(field, t, keepClear);
  return { selected, filled: pockets.length };
}

/** `selectNodes`'s selection, with the pocket nodes filled into it. */
function choose(field: Field, t: number, keepClear: readonly (readonly XY[])[]): { selected: Uint8Array; pockets: number[] } {
  const { lattice, T } = field;
  const n = T.length;
  const selected = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] <= t) selected[i] = 1;
  spreadOverWater(field, t, selected);
  // The rings kept clear (Q122, C-0496): the lattice triangles near them selected whole.
  if (keepClear.length > 0) clearNodes(field, selected, keepClear);
  if (lattice.room !== undefined) for (let i = 0; i < n; i += 1) if (isClosed(lattice, i)) selected[i] = 0;
  return { selected, pockets: fillPockets(field, selected) };
}

/** Every unselected node not connected (through unselected nodes) to the lattice's rim, selected; returns them. */
function fillPockets(field: Field, selected: Uint8Array): number[] {
  const { lattice } = field;
  const n = selected.length;
  // The outside: unselected nodes reached from the rim through unselected nodes.
  const outside = new Uint8Array(n);
  const stack: number[] = [];
  for (let i = 0; i < n; i += 1) {
    if (lattice.rim[i] === 1 && selected[i] === 0) {
      outside[i] = 1;
      stack.push(i);
    }
  }
  while (stack.length > 0) {
    const u = stack.pop() as number;
    for (let d = 0; d < 6; d += 1) {
      const v = lattice.adjacency[6 * u + d];
      if (v === -1 || outside[v] === 1 || selected[v] === 1) continue;
      outside[v] = 1;
      stack.push(v);
    }
  }
  const pockets: number[] = [];
  for (let i = 0; i < n; i += 1) {
    if (selected[i] === 0 && outside[i] === 0) {
      selected[i] = 1;
      pockets.push(i);
    }
  }
  return pockets;
}

/**
 * The water of an unwalled stage (`spanReachCm`): of the water nodes chosen, those between two chosen banks with at least
 * half of the land near them chosen, and those at T = 0; the others go, the triangles near `clear` come back, and the
 * pockets are filled again, so that a lake inside the town makes no hole. Returns the pocket nodes of both fills.
 */
function spanWater(field: Field, selected: Uint8Array, pockets: readonly number[], reachCm: number, clear: readonly (readonly XY[])[]): number[] {
  const { water } = field.lattice;
  const share = landShare(field, selected, reachCm);
  const spanned = spannedWater(field, selected, reachCm);
  for (let i = 0; i < selected.length; i += 1) {
    if (water[i] === 1 && field.T[i] !== 0 && !(spanned[i] === 1 && share[i] >= 0.5)) selected[i] = 0;
  }
  if (clear.length > 0) clearNodes(field, selected, clear);
  const first = pockets.filter((i) => selected[i] === 1);
  return [...first, ...fillPockets(field, selected)];
}

/** The water the selection reaches from its banks (C-0201 (8)): a Dijkstra over the water nodes alone. */
function spreadOverWater(field: Field, t: number, selected: Uint8Array): void {
  const { lattice, T } = field;
  const { points, adjacency, water, interior } = lattice;
  const n = T.length;
  const reach = new Float64Array(n).fill(Infinity);
  const heap = new BinaryHeap();
  const len = (i: number, j: number): number => Math.sqrt((points[j].x - points[i].x) * (points[j].x - points[i].x) + (points[j].y - points[i].y) * (points[j].y - points[i].y));
  /** May the spread take the node: interior water that no bounding river closes? */
  const wet = (w: number): boolean => w !== -1 && water[w] === 1 && interior[w] === 1 && !isClosed(lattice, w);
  for (let i = 0; i < n; i += 1) {
    if (selected[i] !== 1) continue;
    for (let d = 0; d < 6; d += 1) {
      const w = adjacency[6 * i + d];
      if (!wet(w)) continue;
      const r = T[i] + len(i, w);
      if (r < reach[w]) {
        reach[w] = r;
        heap.push(w, r);
      }
    }
  }
  while (heap.size > 0) {
    const u = heap.pop();
    const ru = reach[u];
    if (ru > t || selected[u] === 1) continue;
    selected[u] = 1;
    for (let d = 0; d < 6; d += 1) {
      const w = adjacency[6 * u + d];
      if (!wet(w) || selected[w] === 1) continue;
      const r = ru + len(u, w);
      if (r < reach[w]) {
        reach[w] = r;
        heap.push(w, r);
      }
    }
  }
}

/**
 * Where the contour crosses the lattice edge from the chosen node u to the unchosen node v, snapped (§3.2 (7)): where the
 * share passes the level on a rounded selection (`crossingAt`), else the edge's midpoint. The one reading of it: the
 * contour's vertices and the gates are the same points.
 */
export function crossingPoint(points: readonly LatticePoint[], u: number, v: number, rounded?: LevelSet['rounded']): LatticePoint {
  const f = rounded === undefined ? 0.5 : crossingAt(rounded, u, v);
  const a = points[u];
  const b = points[v];
  return latticeAt(a.x + f * (b.x - a.x), a.y + f * (b.y - a.y));
}

/**
 * The marching-triangle rings of a selection (C-0017): each mixed triangle gives one segment between the crossings of
 * its two mixed edges (their midpoints; on a `rounded` selection, `crossingPoint`), oriented with the selection on its
 * left; segments link at shared crossings into counter-clockwise rings. Each ring's vertices carry their lattice edge as
 * [inside node, outside node].
 */
export function marchingRings(field: Field, selected: Uint8Array, rounded?: LevelSet['rounded']): { ring: LatticePoint[]; edges: [number, number][] }[] {
  const { lattice } = field;
  const { points, adjacency } = lattice;
  const n = points.length;
  const keyOf = (u: number, v: number): number => (u < v ? u * n + v : v * n + u);
  const next = new Map<number, number>();
  const ends = new Map<number, [number, number]>();
  const seg = (fromU: number, fromV: number, toU: number, toV: number): void => {
    const a = keyOf(fromU, fromV);
    const b = keyOf(toU, toV);
    next.set(a, b);
    if (!ends.has(a)) ends.set(a, selected[fromU] === 1 ? [fromU, fromV] : [fromV, fromU]);
    if (!ends.has(b)) ends.set(b, selected[toU] === 1 ? [toU, toV] : [toV, toU]);
  };
  const tri = (p: number, q: number, r: number): void => {
    const sp = selected[p];
    const sq = selected[q];
    const sr = selected[r];
    if (sp === sq && sq === sr) return;
    // Rotate so the lone vertex X comes first (counter-clockwise X, Y, Z).
    let X = p;
    let Y = q;
    let Z = r;
    if (sq !== sp && sq !== sr) {
      X = q;
      Y = r;
      Z = p;
    } else if (sr !== sp && sr !== sq) {
      X = r;
      Y = p;
      Z = q;
    }
    if (selected[X] === 1) seg(X, Y, Z, X); // lone selected: from XY's crossing to ZX's
    else seg(Z, X, X, Y); // lone unselected: from ZX's to XY's
  };
  for (let i = 0; i < n; i += 1) {
    const e = adjacency[6 * i];
    const ne = adjacency[6 * i + 1];
    const nw = adjacency[6 * i + 2];
    if (e !== -1 && ne !== -1) tri(i, e, ne);
    if (ne !== -1 && nw !== -1) tri(i, ne, nw);
  }
  // Link into rings, starting each at its least key (deterministic order).
  const starts = [...next.keys()].sort((a, b) => a - b);
  const used = new Set<number>();
  const rings: { ring: LatticePoint[]; edges: [number, number][] }[] = [];
  for (const s of starts) {
    if (used.has(s)) continue;
    const ring: LatticePoint[] = [];
    const edges: [number, number][] = [];
    let k = s;
    while (!used.has(k)) {
      used.add(k);
      const [u, v] = ends.get(k) as [number, number];
      edges.push([u, v]);
      ring.push(crossingPoint(points, u, v, rounded));
      const nk = next.get(k);
      if (nk === undefined) throw new RangeError('marchingRings: an open contour (a selected node on the rim)');
      k = nk;
    }
    if (k !== s) throw new RangeError('marchingRings: a contour that does not close on its start');
    rings.push({ ring, edges });
  }
  return rings;
}

/** Every node on either side of the contour (the ends of its crossed edges), with its side. */
function guards(contourEdges: readonly [number, number][]): { inside: Set<number>; outside: Set<number> } {
  const inside = new Set<number>();
  const outside = new Set<number>();
  for (const [u, v] of contourEdges) {
    inside.add(u);
    outside.add(v);
  }
  return { inside, outside };
}

/** Does `ring` keep every guard node on its side, stay simple and keep the `clear` rings clear? */
function keepsSides(ring: readonly XY[], points: readonly LatticePoint[], g: { inside: Set<number>; outside: Set<number> }, clear: readonly (readonly XY[])[] = []): boolean {
  if (!ringIsSimple(ring)) return false;
  if (clear.length > 0 && !keepsClear(ring, clear)) return false;
  for (const i of g.inside) if (!insideRing(ring, points[i])) return false;
  for (const i of g.outside) if (insideRing(ring, points[i], true)) return false;
  return true;
}

/**
 * The Chaikin smoothing of a simplified ring between its pins (C-0201 (5)): `OUTLINE_CHAIKIN_PASSES` passes, or fewer
 * when a deeper one would carry a guard node across the ring or make it touch itself; 0 passes keeps the ring.
 */
export function smoothOutline(
  ring: readonly LatticePoint[],
  pins: readonly number[],
  points: readonly LatticePoint[],
  g: { inside: Set<number>; outside: Set<number> },
  clear: readonly (readonly XY[])[] = [],
): { outline: LatticePoint[]; passes: number } {
  for (let k = OUTLINE_CHAIKIN_PASSES; k >= 1; k -= 1) {
    const smooth = chaikinPinned(ring, pins, k);
    if (keepsSides(smooth, points, g, clear)) return { outline: smooth, passes: k };
  }
  return { outline: [...ring], passes: 0 };
}

/** Chaikin over a closed ring with pinned vertices: each open run between pins smoothed with both ends kept. */
function chaikinPinned(ring: readonly LatticePoint[], pinned: readonly number[], passes: number): LatticePoint[] {
  const n = ring.length;
  if (pinned.length === 0) return dedupe(chaikin(ring, { closed: true, iterations: passes }).map((p) => latticeAt(p.x, p.y)));
  const pins = [...pinned].sort((a, b) => a - b);
  const out: LatticePoint[] = [];
  for (let k = 0; k < pins.length; k += 1) {
    const from = pins[k];
    const to = k + 1 < pins.length ? pins[k + 1] : pins[0] + n;
    const run: LatticePoint[] = [];
    for (let i = from; i <= to; i += 1) run.push(ring[i % n]);
    const smooth = chaikin(run, { closed: false, iterations: passes });
    // Keep the run's first point (its pin) exactly; the last is the next run's first.
    out.push(ring[from]);
    for (let i = 1; i < smooth.length - 1; i += 1) out.push(latticeAt(smooth[i].x, smooth[i].y));
  }
  return dedupe(out);
}

/** Consecutive duplicates removed (the snap may land two smoothed points on one centimetre). */
function dedupe(ring: LatticePoint[]): LatticePoint[] {
  const out: LatticePoint[] = [];
  for (const p of ring) {
    const q = out.length > 0 ? out[out.length - 1] : null;
    if (q === null || q.x !== p.x || q.y !== p.y) out.push(p);
  }
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}

/** The indices of the pins within the ring (each pin must be a ring vertex). */
function pinIndices(ring: readonly LatticePoint[], pins: readonly LatticePoint[]): number[] {
  const out: number[] = [];
  for (const p of pins) {
    const i = ring.findIndex((q) => q.x === p.x && q.y === p.y);
    if (i === -1) throw new RangeError(`levelSet: the pin (${String(p.x)}, ${String(p.y)}) is not a contour vertex`);
    if (!out.includes(i)) out.push(i);
  }
  return out;
}

/** A selection at a threshold, with what the outline reads of it whatever its pins. */
interface Selection {
  readonly t: number;
  /** The rings kept clear it was taken with. */
  readonly clear: readonly (readonly XY[])[];
  /** The rounding, or the water's reach, it was taken with. */
  readonly round: RoundAsked | undefined;
  readonly span: number | undefined;
  readonly selected: Uint8Array;
  readonly filled: number;
  readonly landCm2: number;
  /** What `crossingPoint` reads of the rounding. */
  readonly rounded: LevelSet['rounded'];
  /** How many rings the marching found, and the largest by area (null: none). */
  readonly rings: number;
  readonly best: { ring: LatticePoint[]; edges: [number, number][] } | null;
  /** The contour's guard nodes by side, and each as the tiny obstacle the simplify keeps on its side. */
  readonly g: { inside: Set<number>; outside: Set<number> };
  readonly obstacles: Polygon[];
}

/**
 * The last selection taken of each field: a stage takes one boundary's outline again for every pin it adds (§4.4 S5b). By
 * the field, never by its lattice, which every stage's field shares. It holds while nobody writes what it was read from
 * (the field's T; the lattice's points, adjacency, water, interior and rim, and the nodes the town grows from; a clear
 * ring's points; the held nodes) or what a level set hands out (`selected`, `contour`, `contourEdges`, `rounded`'s shares).
 */
const LAST = new WeakMap<Field, Selection>();

/** Were two selections asked with the same rounding: the reach, the held nodes (by identity), first or later? */
function sameRound(a: RoundAsked | undefined, b: RoundAsked | undefined): boolean {
  if (a === undefined || b === undefined) return a === b;
  return a.reachCm === b.reachCm && a.first === b.first && (a.keep ?? null) === (b.keep ?? null);
}

/** `chosen` rounded (`roundSelection`): the triangles of `clear` held beside `round.keep`, the land asked the threshold's. */
function roundChosen(field: Field, t: number, chosen: Uint8Array, clear: readonly (readonly XY[])[], round: RoundAsked): ReturnType<typeof roundSelection> {
  const { lattice, T } = field;
  const keep = round.keep?.slice() ?? new Uint8Array(chosen.length);
  if (clear.length > 0) clearNodes(field, keep, clear);
  let wantNodes = 0;
  for (let i = 0; i < T.length; i += 1) if (lattice.interior[i] === 1 && lattice.water[i] === 0 && T[i] <= t) wantNodes += 1;
  return roundSelection(field, chosen, { reachCm: round.reachCm, seeds: fieldSources(lattice), keep, wantNodes, first: round.first });
}

/**
 * The selection of `field` at `t` under the options: the last one again where the threshold, the rings kept clear and the
 * held nodes (by identity), the rounding's reach and stage and the water's reach are its own.
 */
function selectionOf(field: Field, t: number, opts: LevelSetOptions): Selection {
  const clear = opts.keepClear ?? [];
  const round = opts.round;
  const span = round === undefined ? opts.spanReachCm : undefined;
  const had = LAST.get(field);
  if (had !== undefined && had.t === t && had.span === span && sameRound(had.round, round) && had.clear.length === clear.length && had.clear.every((r, i) => r === clear[i])) return had;
  const { lattice } = field;
  const chosen = choose(field, t, clear);
  let selected = chosen.selected;
  let filled = chosen.pockets.length;
  let rounded: LevelSet['rounded'];
  if (round !== undefined) {
    const r = roundChosen(field, t, selected, clear, round);
    selected = r.selected;
    filled = r.filled;
    rounded = { share: r.share, level: r.level, rimAt: r.rimAt, ...(r.room === undefined ? {} : { room: r.room }) };
  } else if (span !== undefined) filled = spanWater(field, selected, chosen.pockets, span, clear).length;
  let count = 0;
  for (let i = 0; i < selected.length; i += 1) if (lattice.water[i] === 0) count += selected[i];
  const rings = marchingRings(field, selected, rounded);
  let best: Selection['best'] = null;
  let bestA = -Infinity;
  for (const r of rings) {
    const a = area2Of(r.ring);
    if (a > bestA) {
      best = r;
      bestA = a;
    }
  }
  const g = guards(best === null ? [] : best.edges);
  const obstacles: Polygon[] = [];
  for (const i of [...g.inside, ...g.outside].sort((a, b) => a - b)) {
    const p = lattice.points[i];
    obstacles.push([p, latticeAt(p.x + 1, p.y), latticeAt(p.x, p.y + 1)]);
  }
  const s: Selection = { t, clear: [...clear], round: round === undefined ? undefined : { ...round }, span, selected, filled, landCm2: count * lattice.cellAreaCm2, rounded, rings: rings.length, best, g, obstacles };
  LAST.set(field, s);
  return s;
}

/**
 * The level set of `field` at `t` (C-0017): the selection (rounded with `round`), the exact contour (the largest ring by area when the
 * marching finds several; `rings` counts them) and its outline, simplified and Chaikin-smoothed with `pins` kept.
 */
export function levelSet(field: Field, t: number, opts: LevelSetOptions = {}): LevelSet {
  const { lattice } = field;
  const clear = opts.keepClear ?? [];
  const { selected, filled, landCm2, rounded, rings, best, g, obstacles } = selectionOf(field, t, opts);
  const line = rounded === undefined ? {} : { rounded };
  if (best === null) {
    return { field, t, selected, filled, landCm2, contour: [], contourEdges: [], rings: 0, outline: [], smoothPasses: 0, ...line };
  }
  const contour = best.ring;
  const pins = pinIndices(contour, opts.pins ?? []);

  // Simplify: the topology-preserving Visvalingam of §3.4 with every guard node a tiny obstacle (no node changes side).
  const closed = [...contour, contour[0]];
  const simple = simplify(closed, lattice.spacingCm as Cm, 0, obstacles, pins);
  let simplified: LatticePoint[] = contour;
  if (simple.ok) {
    const s = simple.value;
    simplified = s.length > 1 && s[0].x === s[s.length - 1].x && s[0].y === s[s.length - 1].y ? s.slice(0, -1) : s;
    if (!keepsSides(simplified, lattice.points, g, clear)) simplified = contour;
  }
  // The pins located again on the simplified ring: the simplify drops vertices, so their indices there differ.
  const smooth = smoothOutline(simplified, pinIndices(simplified, opts.pins ?? []), lattice.points, g, clear);
  const outline = smooth.outline;
  const passes = smooth.passes;
  return { field, t, selected, filled, landCm2, contour, contourEdges: best.edges, rings, outline, smoothPasses: passes, ...line };
}

/**
 * The outline of `set` with its vertex at `from` moved to `to`, or null where the ring so made does not hold what the
 * outline holds: every node beside the contour on its side, a simple ring, the rings of `keepClear` clear (`keepsSides`).
 * `set` was taken with the same `keepClear`. The slice moves a gate that stands beside a shore by it (C-0601).
 */
export function movedOutline(set: LevelSet, from: LatticePoint, to: LatticePoint, keepClear: readonly (readonly XY[])[] = []): LatticePoint[] | null {
  const outline = set.outline.map((q) => (q.x === from.x && q.y === from.y ? to : q));
  return keepsSides(outline, set.field.lattice.points, guards(set.contourEdges), keepClear) ? outline : null;
}
