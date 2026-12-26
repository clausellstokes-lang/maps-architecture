// Test support for M0-a-09's kernel-side tests (kerb, corridorUnion, bandUnion, tileRings; §3.7, §3.4, §13.1, §13.2):
// L1 street networks in a framed square, width declarations, the faces of a level inside an L1 face, ring
// normalisation for the Hausdorff-0 comparison (a ring's point set: straight-through vertices dropped, started at its
// lowest-leftmost vertex — two rings with one normal form bound one point set) and exact areas (BigInt shoelace),
// written here from their definitions, never with the code under test.
import { readFileSync } from 'node:fs';
import { faceWalk, idOf, isFaceLive, rowsOn, roleInfo, type FaceId, type Plat } from '../../../src/arena/index.js';
import { insertChain } from '../../../src/insert/index.js';
import type { KernelResult } from '../../../src/num/index.js';
import { setOwner, tx, type KernelTx, type Overlay } from '../../../src/tx/index.js';
import type { ChainProfile, ChainRef, Cm, LatticePoint, Level, StageId } from '../../../src/types/index.js';
import type { KerbRead, Spine, SpineWidth, SpineWidths } from '../../../src/arr/kerb.js';
import type { Closing } from '../../../src/arr/bandUnion.js';
import { HOT_PIXEL_CM } from '../../../src/index/index.js';
import { LATTICE } from '../../../src/num/index.js';
import { commit, framed, healthy, pt, spec, state } from '../../tx/support.js';
import { faceAt } from '../../faces/support.js';
import { emptyArena, ins, tx as shell } from '../../insert/step3-5/support.js';

export { commit, faceAt, framed, healthy, pt, spec, state };

export const TIMEOUT = 600_000;

/** S9's registry id (C-0020's order: the base's ids are their §4.1 ranks at M0). */
export const S9 = 9 as StageId;

/** A corridorUnion batch's spec overrides: stage S9, re-deriving from S9. */
export const AT_S9 = { stage: S9, rederivesFrom: S9 };

/** A lattice point from a pair. */
export const P = (x: number, y: number): LatticePoint => pt(x, y);

/** Widths: every `way` (and `tunnel`, `gallery`) chain by its entity's half-width (a number or a profile), others none. */
export function widthsOf(table: Readonly<Record<string, number | ChainProfile<number> | SpineWidth>>, roles: readonly string[] = ['way', 'tunnel', 'gallery']): SpineWidths {
  return (c: ChainRef) => {
    if (!roles.includes(c.role)) return null;
    const w = table[c.entity];
    if (w === undefined) return null;
    if (typeof w === 'number' || 'knotRole' in w) return { halfWidthCm: w };
    return w;
  };
}

/** Inserts an L1 way chain in its own batch; its knots (width_knot ordinals) on the listed point indices. */
export function way(p: Plat, entity: string, pts: readonly (readonly [number, number])[], knots: readonly number[] = [], role = 'way'): void {
  commit(p, 1, (o) =>
    insertChain(
      o,
      pts.map(([x, y]) => pt(x, y)),
      [{ role, entity }],
      'mandatory',
      knots.length > 0 ? { knots: knots.map((index, ordinal) => ({ index, role: 'width_knot', ordinal })) } : {},
    ),
  );
}

/** Owns the L1 faces holding each point by `owner`. */
export function own(p: Plat, owner: string, points: readonly (readonly [number, number])[]): FaceId[] {
  const fs = points.map(([x, y]) => faceAt(p, 1, x, y));
  commit(p, 1, (o) => setOwner(o, fs, owner));
  return fs;
}

/** The frame [0, 4000]² with ways along y = 2000 and x = 2000 (way:1, way:2): four L1 faces owned by district:1. */
export function crossing(): { p: Plat; faces: FaceId[] } {
  const p = framed();
  way(p, 'way:1', [[0, 2000], [4000, 2000]]);
  way(p, 'way:2', [[2000, 0], [2000, 4000]]);
  const faces = own(p, 'district:1', [[1000, 1000], [3000, 1000], [1000, 3000], [3000, 3000]]);
  return { p, faces };
}

/** The live records of `level` whose L1 ancestor is `f`. */
export function childrenOf(p: Plat, level: Level, f: FaceId): FaceId[] {
  const out: FaceId[] = [];
  for (let c = 0; c < p.slots.face[level].top; c += 1) {
    if (!isFaceLive(p, level, c)) continue;
    let g = c;
    for (let l = level; l > 1; l -= 1) g = p.faces[l].parent[g];
    if (g === f) out.push(c);
  }
  return out;
}

/** A face's rings at its level as lattice points (walk order). */
export function ringsOf(p: Plat, level: Level, f: FaceId): LatticePoint[][] {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const O = p.halfEdges.origin;
  return faceWalk(p, level, f).map((r) => r.map((h) => pt(X[O[h]], Y[O[h]])));
}

/** Twice the signed area of a ring, exact. */
export function area2(ring: readonly LatticePoint[]): bigint {
  let s = 0n;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    s += BigInt(a.x) * BigInt(b.y) - BigInt(b.x) * BigInt(a.y);
  }
  return s;
}

/** Twice the signed area of a ring set. */
export function area2Of(rings: readonly (readonly LatticePoint[])[]): bigint {
  let s = 0n;
  for (const r of rings) s += area2(r);
  return s;
}

/** Twice a face record's area at its level (outer positive, holes negative). */
export function faceArea2(p: Plat, level: Level, f: FaceId): bigint {
  return area2Of(ringsOf(p, level, f));
}

/** A ring's normal form: consecutive repeats and straight-through vertices dropped, from its lowest-leftmost vertex. */
export function normal(ring: readonly LatticePoint[]): string {
  let pts = ring.filter((q, i) => {
    const r = ring[(i + ring.length - 1) % ring.length];
    return q.x !== r.x || q.y !== r.y;
  });
  let changed = true;
  while (changed && pts.length >= 3) {
    changed = false;
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const a = pts[(i + n - 1) % n];
      const v = pts[i];
      const b = pts[(i + 1) % n];
      const cross = (BigInt(v.x) - BigInt(a.x)) * (BigInt(b.y) - BigInt(v.y)) - (BigInt(v.y) - BigInt(a.y)) * (BigInt(b.x) - BigInt(v.x));
      const dot = (BigInt(v.x) - BigInt(a.x)) * (BigInt(b.x) - BigInt(v.x)) + (BigInt(v.y) - BigInt(a.y)) * (BigInt(b.y) - BigInt(v.y));
      if (cross === 0n && dot > 0n) {
        pts = [...pts.slice(0, i), ...pts.slice(i + 1)];
        changed = true;
        break;
      }
    }
  }
  let k = 0;
  for (let i = 1; i < pts.length; i += 1) if (pts[i].y < pts[k].y || (pts[i].y === pts[k].y && pts[i].x < pts[k].x)) k = i;
  return [...pts.slice(k), ...pts.slice(0, k)].map((q) => `${String(q.x)},${String(q.y)}`).join(' ');
}

/**
 * A ring's normal form up to the hot pixel: as `normal`, and a vertex within the hot pixel (0.71 cm) of the segment
 * its two neighbours span dropped too — the vertex a same-level split places on a route (§2.2 rule 3: it moves the
 * route by at most the hot pixel), which a neighbouring face's batch may leave on a boundary two faces share.
 */
export function normalHot(ring: readonly LatticePoint[]): string {
  let pts = ring.slice();
  let changed = true;
  while (changed && pts.length > 3) {
    changed = false;
    const n = pts.length;
    for (let i = 0; i < n; i += 1) {
      const a = pts[(i + n - 1) % n];
      const v = pts[i];
      const b = pts[(i + 1) % n];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l2 = dx * dx + dy * dy;
      const t = l2 === 0 ? -1 : ((v.x - a.x) * dx + (v.y - a.y) * dy) / l2;
      const d = l2 === 0 ? Infinity : Math.abs((v.x - a.x) * dy - (v.y - a.y) * dx) / Math.sqrt(l2);
      if (t > 0 && t < 1 && d <= 0.71) {
        pts = [...pts.slice(0, i), ...pts.slice(i + 1)];
        changed = true;
        break;
      }
    }
  }
  return normal(pts);
}

/** A ring set's normal form, sorted (the point set of a region's boundary). */
export function normals(rings: readonly (readonly LatticePoint[])[]): string[] {
  return rings.map(normal).sort();
}

/** The (role, entity) texts on the edges of a face record's boundary at its level, sorted, deduplicated. */
export function boundaryRows(p: Plat, level: Level, f: FaceId): string[] {
  const out = new Set<string>();
  for (const ring of faceWalk(p, level, f)) {
    for (const h of ring) {
      for (const r of rowsOn(p, 'edge', h)) out.add(`${roleInfo(p.roles.kind[r]).name}/${idOf(p, p.roles.entity[r])}`);
    }
  }
  return [...out].sort();
}

/** The live edge pairs carrying a role (any entity), as "x,y–x,y" with the smaller end first, sorted. */
export function edgesWithRole(p: Plat, role: string): string[] {
  const out: string[] = [];
  const O = p.halfEdges.origin;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  for (let e = 0; e < p.slots.pair.top; e += 1) {
    if (O[2 * e] < 0) continue;
    if (!rowsOn(p, 'edge', 2 * e).some((r) => roleInfo(p.roles.kind[r]).name === role)) continue;
    const a = [X[O[2 * e]], Y[O[2 * e]]];
    const b = [X[O[2 * e + 1]], Y[O[2 * e + 1]]];
    const [u, w] = a[1] < b[1] || (a[1] === b[1] && a[0] < b[0]) ? [a, b] : [b, a];
    out.push(`${String(u[0])},${String(u[1])}-${String(w[0])},${String(w[1])}`);
  }
  return out.sort();
}

/**
 * The corridor_split edges with a built block on both sides — a split laid across a block, which §3.7 never makes (a
 * split lies in the band; N-52 (2)) — each as "x,y-x,y" from its even half-edge's origin. `blocks` are faces of `level`.
 */
export function splitsBetweenBlocks(p: Plat, level: Level, blocks: readonly FaceId[]): string[] {
  const side = new Map<number, FaceId>();
  for (const b of blocks) for (const ring of faceWalk(p, level, b)) for (const h of ring) side.set(h, b);
  const O = p.halfEdges.origin;
  const out: string[] = [];
  for (const [h, b] of side) {
    const o = side.get(h ^ 1);
    if (o === undefined || o === b || (h & 1) === 1) continue;
    if (!rowsOn(p, 'edge', h).some((r) => roleInfo(p.roles.kind[r]).name === 'corridor_split')) continue;
    out.push(`${String(p.vertices.x[O[h]])},${String(p.vertices.y[O[h]])}-${String(p.vertices.x[O[h ^ 1]])},${String(p.vertices.y[O[h ^ 1]])}`);
  }
  return out.sort();
}

/**
 * The split chains of a face's reading that lie beyond every junction's reach (N-52 (2); C-0277 (1), (2)), each as
 * "x,y x,y …", written here from the definition, never with the code under test. A junction J is a route vertex of F's
 * boundary between two route edges that carry buffered spines; hwIn / hwOut are the widest half-widths those edges'
 * spines sample at J, and its reach is 2·max(hwIn, hwOut) + attractCm. At a corner sharper than a right angle (F's walk
 * turning left by more than 90°) the kerb corner lies out on the bisector, so the bound there is also the distance to
 * the strips' inner edges' meeting point plus attractCm — the two lines offset to F's side by their ends' half-widths
 * (the trapezoid). A chain is held when one junction has every point of it within its bound (+ 1 cm for the snap).
 */
export function splitsBeyondReach(p: Plat, read: KerbRead): string[] {
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const hwAt = (keys: readonly string[], v: number): number => keys.reduce((w, k) => Math.max(w, (read.spines.get(k) as Spine).hwAt.get(v) ?? 0), 0);
  const bounds: { x: number; y: number; r: number }[] = [];
  for (const es of read.edges) {
    for (let i = 0; i < es.length; i += 1) {
      const ein = es[(i + es.length - 1) % es.length];
      const eout = es[i];
      if (ein.spines.length === 0 || eout.spines.length === 0) continue;
      const A = { x: X[ein.a], y: Y[ein.a] };
      const J = { x: X[eout.a], y: Y[eout.a] };
      const B = { x: X[eout.b], y: Y[eout.b] };
      const hwA = hwAt(ein.spines, ein.a);
      const hwIn = hwAt(ein.spines, eout.a);
      const hwOut = hwAt(eout.spines, eout.a);
      const hwB = hwAt(eout.spines, eout.b);
      let r = 2 * Math.max(hwIn, hwOut) + 26;
      const cross = (J.x - A.x) * (B.y - J.y) - (J.y - A.y) * (B.x - J.x);
      const dot = (J.x - A.x) * (B.x - J.x) + (J.y - A.y) * (B.y - J.y);
      if (cross > 0 && dot < 0) {
        const lu = Math.hypot(J.x - A.x, J.y - A.y);
        const lv = Math.hypot(B.x - J.x, B.y - J.y);
        const nu = { x: -(J.y - A.y) / lu, y: (J.x - A.x) / lu };
        const nv = { x: -(B.y - J.y) / lv, y: (B.x - J.x) / lv };
        const a0 = { x: A.x + nu.x * hwA, y: A.y + nu.y * hwA };
        const a1 = { x: J.x + nu.x * hwIn, y: J.y + nu.y * hwIn };
        const b0 = { x: J.x + nv.x * hwOut, y: J.y + nv.y * hwOut };
        const b1 = { x: B.x + nv.x * hwB, y: B.y + nv.y * hwB };
        const d = (a1.x - a0.x) * (b1.y - b0.y) - (a1.y - a0.y) * (b1.x - b0.x);
        if (d !== 0) {
          const t = ((b0.x - a0.x) * (b1.y - b0.y) - (b0.y - a0.y) * (b1.x - b0.x)) / d;
          const m = { x: a0.x + t * (a1.x - a0.x), y: a0.y + t * (a1.y - a0.y) };
          r = Math.max(r, Math.hypot(m.x - J.x, m.y - J.y) + 26);
        }
      }
      bounds.push({ x: J.x, y: J.y, r: r + 1 });
    }
  }
  return read.splits
    .filter((c) => !bounds.some((b) => c.every((q) => Math.hypot(q.x - b.x, q.y - b.y) <= b.r)))
    .map((c) => c.map((q) => `${String(q.x)},${String(q.y)}`).join(' '));
}

/** The live records of `level` whose parent is the face `parent` of level − 1. */
function kidsOf(p: Plat, level: Level, parent: FaceId): FaceId[] {
  const out: FaceId[] = [];
  for (let c = 0; c < p.slots.face[level].top; c += 1) if (isFaceLive(p, level, c) && p.faces[level].parent[c] === parent) out.push(c);
  return out;
}

/**
 * §13.1's "corridorUnion faces disjoint and covering", read on the arena down to `level`: under each L1 face, the
 * records of every finer level down to `level` — a record with no child standing as its own child (§2.2 rule 2) — sum
 * to their parent's area exactly (integer area2), each with a positive area, so the faces cover their parent with no
 * overlap (a planar subdivision's faces are interior-disjoint, which the oracle `healthy` holds).
 */
export function tilesExactly(p: Plat, level: Level, faces: readonly FaceId[]): string[] {
  const out: string[] = [];
  const check = (l: Level, f: FaceId): void => {
    if (l >= level) return;
    const kids = kidsOf(p, (l + 1) as Level, f);
    if (kids.length === 0) return;
    let sum = 0n;
    for (const c of kids) {
      const a = faceArea2(p, (l + 1) as Level, c);
      if (a <= 0n) out.push(`face ${String(c)} at L${String(l + 1)} has area2 ${String(a)}`);
      sum += a;
      check((l + 1) as Level, c);
    }
    const parent = faceArea2(p, l, f);
    if (sum !== parent) out.push(`L${String(l)} face ${String(f)}: its L${String(l + 1)} faces sum to ${String(sum)}, not ${String(parent)}`);
  };
  for (const f of faces) check(1, f);
  return out;
}

/** A batch's result without throwing. */
export function attemptAt<T>(p: Plat, level: Level, fn: (o: Overlay) => KernelResult<T>, over: Partial<KernelTx> = {}): KernelResult<unknown> {
  return tx(p, spec(level, over), fn);
}

/** A width profile of half-widths on an entity's width_knot rows. */
export function profile(values: readonly number[]): ChainProfile<number> {
  return { knotRole: 'width_knot', values: values.slice(), interp: 'linear' };
}

/** Cm from a number the test holds integral. */
export const cm = (n: number): Cm => n as Cm;

/** Is the ring simple — no two non-adjacent edges meeting, no repeated point (exact orientation tests, BigInt)? */
export function simpleRing(r: readonly LatticePoint[]): boolean {
  const n = r.length;
  if (n < 3) return false;
  if (new Set(r.map((q) => `${String(q.x)},${String(q.y)}`)).size !== n) return false;
  const o = (a: LatticePoint, b: LatticePoint, c: LatticePoint): number => {
    const v = (BigInt(b.x) - BigInt(a.x)) * (BigInt(c.y) - BigInt(a.y)) - (BigInt(b.y) - BigInt(a.y)) * (BigInt(c.x) - BigInt(a.x));
    return v > 0n ? 1 : v < 0n ? -1 : 0;
  };
  const on = (a: LatticePoint, b: LatticePoint, c: LatticePoint): boolean =>
    Math.min(a.x, b.x) <= c.x && c.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= c.y && c.y <= Math.max(a.y, b.y);
  const meet = (p1: LatticePoint, p2: LatticePoint, q1: LatticePoint, q2: LatticePoint): boolean => {
    const d1 = o(q1, q2, p1);
    const d2 = o(q1, q2, p2);
    const d3 = o(p1, p2, q1);
    const d4 = o(p1, p2, q2);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return (d1 === 0 && on(q1, q2, p1)) || (d2 === 0 && on(q1, q2, p2)) || (d3 === 0 && on(p1, p2, q1)) || (d4 === 0 && on(p1, p2, q2));
  };
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      if (meet(r[i], r[(i + 1) % n], r[j], r[(j + 1) % n])) return false;
    }
  }
  return true;
}

/** A B-FUZZ chord: arc positions on the frame [0, 4000]², a half-width or a two-knot profile, the ends. */
export interface Chord {
  readonly a: number;
  readonly b: number;
  readonly hw: number;
  readonly knots: readonly [number, number] | null;
  readonly ends: 'round' | 'square';
}

/** A point on the frame [0, 4000]²'s boundary by its arc position (counter-clockwise from (0, 0)). */
export function onFrame(s: number): [number, number] {
  if (s < 4000) return [s, 0];
  if (s < 8000) return [4000, s - 4000];
  if (s < 12_000) return [12_000 - s, 4000];
  return [0, 16_000 - s];
}

/** A chord's width declaration: its scalar half-width and ends, or its two-knot profile. */
export type ChordWidth = ChainProfile<number> | { halfWidthCm: number; ends: 'round' | 'square' };

/**
 * B-FUZZ's street network from its chords (a fresh arena each call): each chord far enough from the frame's own sides
 * inserted as an L1 way (its two knots on its ends where it carries a profile), the L1 faces owned by district:1.
 */
export function network(chords: readonly Chord[]): { p: Plat; faces: FaceId[]; table: Record<string, ChordWidth> } {
  const p = framed();
  const table: Record<string, ChordWidth> = {};
  chords.forEach((c, i) => {
    const a = onFrame(c.a);
    const b = onFrame(c.b);
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 300 || (a[0] === b[0] && (a[0] === 0 || a[0] === 4000)) || (a[1] === b[1] && (a[1] === 0 || a[1] === 4000))) return;
    const knots = c.knots === null ? {} : { knots: [{ index: 0, role: 'width_knot', ordinal: 0 }, { index: 1, role: 'width_knot', ordinal: 1 }] };
    const r = tx(p, spec(1), (o) => insertChain(o, [pt(a[0], a[1]), pt(b[0], b[1])], [{ role: 'way', entity: `way:${String(i)}` }], 'mandatory', knots));
    if (!r.ok) return;
    table[`way:${String(i)}`] = c.knots === null ? { halfWidthCm: c.hw, ends: c.ends } : profile([c.knots[0], c.knots[1]]);
  });
  const faces: FaceId[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (p.faces[1].kind[f] !== 0xffff) faces.push(f);
  commit(p, 1, (o) => setOwner(o, faces, 'district:1'));
  return { p, faces, table };
}

/** B-FUZZ's wall band along the network's first chain (in key order): half its half-width (≥ 1) or its profile. */
export function firstBand(table: Readonly<Record<string, ChordWidth>>): { ref: ChainRef; halfWidthCm: number | ChainProfile<number>; ends: 'round' | 'square' }[] {
  const first = Object.keys(table).sort()[0];
  if (first === undefined) return [];
  const w = table[first];
  return 'knotRole' in w ? [{ ref: { role: 'way', entity: first }, halfWidthCm: w, ends: 'round' }] : [{ ref: { role: 'way', entity: first }, halfWidthCm: Math.max(1, Math.floor(w.halfWidthCm / 2)), ends: w.ends }];
}

/**
 * N-57 (2)'s bound on a committed op's closings: the ones beyond it, as lines (empty when every closing stays by
 * kerb(F)). A chord to the contact: at most attractCm + 1 cm, its pin within (1 + 0.71) cm of the
 * contact. Along the run: the tip — where the insertion left the contact — within 2·√2·attractCm of its contact
 * (C-0327 (3)'s hardening bound) and the run's vertex on kerb(F)'s outline (`kerbOf`), so the chord lies within the
 * tip's distance of the run. Pinned first: the pin within attractCm of the contact, every dropped vertex within
 * attractCm of it. Slid (round S23): the pin and every dropped vertex within attractCm of the line from the contact to the
 * vertex kept — by the width of what is cut off, however far the pin stands. Folded: the sliver piece within attractCm of
 * F's boundary.
 */
export function closingsBeyond(closings: readonly Closing[], kerbOf: (face: number) => readonly (readonly LatticePoint[])[] | null): string[] {
  const d = (a: LatticePoint, b: LatticePoint): number => Math.hypot(a.x - b.x, a.y - b.y);
  const offLine = (q: LatticePoint, a: LatticePoint, b: LatticePoint): number => {
    const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l2));
    return Math.hypot(q.x - a.x - t * (b.x - a.x), q.y - a.y - t * (b.y - a.y));
  };
  const onKerb = (face: number, q: LatticePoint): boolean => (kerbOf(face) ?? []).some((r) => r.some((a, i) => offLine(q, a, r[(i + 1) % r.length]) <= 1));
  const out: string[] = [];
  for (const c of closings) {
    const at = `face ${String(c.face)} piece ${String(c.piece)} end ${String(c.end)} contact (${String(c.contact.x)}, ${String(c.contact.y)}) pin (${String(c.pin.x)}, ${String(c.pin.y)})`;
    if (c.kind === 'chord') {
      if (c.chordCm > LATTICE.attractCm + 1) out.push(`${at}: a closing chord of ${c.chordCm.toFixed(2)} cm`);
      if (d(c.pin, c.contact) > 1 + HOT_PIXEL_CM) out.push(`${at}: the chord's pin ${d(c.pin, c.contact).toFixed(2)} cm off its contact`);
    } else if (c.kind === 'along') {
      if (d(c.tip, c.contact) > 2 * Math.SQRT2 * LATTICE.attractCm) out.push(`${at}: the tip ${d(c.tip, c.contact).toFixed(2)} cm off its contact`);
      if (!onKerb(c.face, c.pin)) out.push(`${at}: the run's vertex off kerb(F)`);
    } else if (c.kind === 'folded') {
      if (c.widthCm > LATTICE.attractCm) out.push(`${at}: a piece ${c.widthCm.toFixed(2)} cm from F's boundary folded`);
    } else if (c.kind === 'slid') {
      // a slid end is read by its WIDTH (round S23): what it cuts off, and the pin, off the line from the contact to the vertex kept
      for (const q of [c.pin, ...c.dropped]) if (offLine(q, c.contact, c.next) > LATTICE.attractCm) out.push(`${at}: slid, (${String(q.x)}, ${String(q.y)}) ${offLine(q, c.contact, c.next).toFixed(2)} cm off the line to (${String(c.next.x)}, ${String(c.next.y)})`);
    } else {
      if (d(c.pin, c.contact) > LATTICE.attractCm) out.push(`${at}: pinned ${d(c.pin, c.contact).toFixed(2)} cm off its contact`);
      for (const q of c.dropped) if (d(q, c.contact) > LATTICE.attractCm) out.push(`${at}: dropped (${String(q.x)}, ${String(q.y)}) beyond attractCm`);
    }
  }
  return out;
}

/**
 * The Hausdorff distance (cm) between two ring sets' outlines, every edge sampled at most 4 cm apart (an upper bound
 * within 2 cm of the exact value): ∞ where one set is empty and the other is not.
 */
export function hausdorffCm(a: readonly (readonly LatticePoint[])[], b: readonly (readonly LatticePoint[])[]): number {
  if (a.length === 0 || b.length === 0) return a.length === b.length ? 0 : Infinity;
  const samples = (rs: readonly (readonly LatticePoint[])[]): { x: number; y: number }[] => {
    const out: { x: number; y: number }[] = [];
    for (const r of rs) {
      for (let i = 0; i < r.length; i += 1) {
        const p = r[i];
        const q = r[(i + 1) % r.length];
        const n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / 4));
        for (let k = 0; k < n; k += 1) out.push({ x: p.x + ((q.x - p.x) * k) / n, y: p.y + ((q.y - p.y) * k) / n });
      }
    }
    return out;
  };
  const to = (q: { x: number; y: number }, rs: readonly (readonly LatticePoint[])[]): number => {
    let d = Infinity;
    for (const r of rs) {
      for (let i = 0; i < r.length; i += 1) {
        const p = r[i];
        const s = r[(i + 1) % r.length];
        const l2 = (s.x - p.x) ** 2 + (s.y - p.y) ** 2;
        const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - p.x) * (s.x - p.x) + (q.y - p.y) * (s.y - p.y)) / l2));
        d = Math.min(d, Math.hypot(q.x - p.x - t * (s.x - p.x), q.y - p.y - t * (s.y - p.y)));
      }
    }
    return d;
  };
  let h = 0;
  for (const q of samples(a)) h = Math.max(h, to(q, b));
  for (const q of samples(b)) h = Math.max(h, to(q, a));
  return h;
}

/**
 * A value read inside a batch of `level` that writes nothing — the read-only service on the open overlay (session round
 * S9, C-0417: kerb(F) is read by a dry-run in the open transaction it is asked on, so every read sits in a batch). A
 * refused batch is the test's failure. A batch of L2 or finer is S9's (`AT_S9`) unless `over` names another stage.
 */
export function readIn<T>(p: Plat, level: Level, fn: (o: Overlay) => T, over: Partial<KernelTx> = level >= 2 ? AT_S9 : {}): T {
  let out: { v: T } | null = null;
  const r = tx(p, spec(level, over), (o) => {
    out = { v: fn(o) };
    return { ok: true, value: null, warnings: [] };
  });
  if (!r.ok) throw new Error(`support: the read's batch was refused: ${r.code} ${r.detail}`);
  return (out as unknown as { v: T }).v;
}

// ---- the fixtures read from M0-c-06's CITY smoke (vertexcontact-faces.json, deadend-faces.json) ----------------------

/** A class-B face of the fusion fixture (vertexcontact-faces.json; vertexcontact.test.ts's module comment). */
export interface ContactFixture {
  readonly seed: number;
  readonly face: number;
  readonly block: string;
  readonly owner: string;
  /** A point inside the block (its seed). */
  readonly at: [number, number];
  /** The way F touches at one route vertex only, that vertex, and how deep the pre-J318 kerb reached into its band. */
  readonly vertexOnly: { readonly role: string; readonly entity: string; readonly at: [number, number]; readonly depthBeforeCm: number };
  /** F's L1 route ring as the derivation left it after S8. */
  readonly ring: [number, number][];
  /** Every L1 chain with an edge within 30 m of F's box: its route there and its declared half-width (null: none). */
  readonly chains: { readonly role: string; readonly entity: string; readonly hw: number | null; readonly points: [number, number][] }[];
  /** kerb(F) as the pre-J318 census read it there, and as J318's reads it. */
  readonly kerbBefore: [number, number][][];
  readonly kerbAfter: [number, number][][];
}

/** One run of a fixture chain as the rebuilt arena holds it: a chain's second and later runs (the route cut by the box) its own entity. */
export interface ContactRun {
  readonly role: string;
  /** The entity the run was inserted as: the chain's, or `<entity>-<k>` for its k-th further run. */
  readonly entity: string;
  /** The chain's entity. */
  readonly of: string;
  readonly hw: number | null;
  readonly points: { readonly x: number; readonly y: number }[];
}

/** The fusion fixture's faces. */
export function contactFixtures(): ContactFixture[] {
  return (JSON.parse(readFileSync(new URL('./vertexcontact-faces.json', import.meta.url), 'utf8')) as { faces: ContactFixture[] }).faces;
}

/** The arterials first (§4.1's order: S4's ways before S5's streets and S8's lanes), then every other chain in key order. */
function contactOrder(fx: ContactFixture): ContactFixture['chains'] {
  const rank = (c: ContactFixture['chains'][number]): number => (c.role !== 'way' ? 0 : c.entity.length <= 7 ? 1 : 2);
  return fx.chains.slice().sort((a, b) => rank(a) - rank(b) || (a.entity < b.entity ? -1 : a.entity > b.entity ? 1 : 0));
}

/** A margin ring 30 m round the points at L0 (the fixtures' arena). */
function marginRound(points: readonly (readonly [number, number])[]): Plat {
  const x0 = Math.min(...points.map((q) => q[0])) - 3000;
  const y0 = Math.min(...points.map((q) => q[1])) - 3000;
  const x1 = Math.max(...points.map((q) => q[0])) + 3000;
  const y1 = Math.max(...points.map((q) => q[1])) + 3000;
  const p = emptyArena();
  const m = ins(shell(p, 0), [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [{ role: 'margin', entity: 'terrain:1' }], 'mandatory', { closed: true });
  if (!m.ok) throw new Error(`the margin ring was refused: ${m.code}`);
  return p;
}

/** The fusion fixture's arena: a margin ring round it at L0, then its chains' runs at L1; F the face holding the block's seed. */
export function buildContact(fx: ContactFixture): { p: Plat; face: number; runs: ContactRun[]; widths: SpineWidths; without: SpineWidths } {
  const p = marginRound([...fx.ring, ...fx.chains.flatMap((c) => c.points)]);
  const table: Record<string, number> = {};
  const seen = new Map<string, number>();
  const runs: ContactRun[] = [];
  for (const c of contactOrder(fx)) {
    const k = seen.get(`${c.role}:${c.entity}`) ?? 0;
    seen.set(`${c.role}:${c.entity}`, k + 1);
    const entity = k === 0 ? c.entity : `${c.entity}-${String(k)}`;
    commit(p, 1, (o) => insertChain(o, c.points.map((q) => pt(q[0], q[1])), [{ role: c.role, entity }], 'mandatory'));
    if (c.role === 'way' && c.hw !== null) table[entity] = c.hw;
    runs.push({ role: c.role, entity, of: c.entity, hw: c.hw, points: c.points.map(([x, y]) => ({ x, y })) });
  }
  const [face] = own(p, fx.owner, [fx.at]);
  const rest: Record<string, number> = {};
  for (const r of runs) if (r.role === 'way' && r.hw !== null && r.of !== fx.vertexOnly.entity) rest[r.entity] = r.hw;
  return { p, face, runs, widths: widthsOf(table), without: widthsOf(rest) };
}

/** An N-57 (2) face of the integrated smoke (deadend-faces.json; deadend.test.ts's module comment). */
export interface DeadEndFixture {
  seed: number;
  face: number;
  block: string;
  lane: string;
  owner: string;
  at: [number, number];
  ring: [number, number][];
  boundary: [number, number][];
  stubs: [[number, number], [number, number]][];
  spines: { role: string; entity: string; hw: number; points: [number, number][] }[];
  kerb: [number, number][][];
}

/** The dead-end fixture's faces. */
export function deadEndFixtures(): DeadEndFixture[] {
  return (JSON.parse(readFileSync(new URL('./deadend-faces.json', import.meta.url), 'utf8')) as { faces: DeadEndFixture[] }).faces;
}

/** The dead-end fixture's arena: a margin ring round it at L0, then at L1 its spines, the T-junction stubs and the spine-less edge. */
export function buildDeadEnd(fx: DeadEndFixture): { p: Plat; face: FaceId; widths: SpineWidths } {
  const p = marginRound([...fx.ring, ...fx.spines.flatMap((s) => s.points)]);
  const table: Record<string, number> = {};
  for (const s of fx.spines) {
    commit(p, 1, (o) => insertChain(o, s.points.map((q) => pt(q[0], q[1])), [{ role: s.role, entity: s.entity }], 'mandatory'));
    table[s.entity] = s.hw;
  }
  fx.stubs.forEach(([a, b], i) => commit(p, 1, (o) => insertChain(o, [pt(a[0], a[1]), pt(b[0], b[1])], [{ role: 'way', entity: `way:stub${String(i)}` }], 'mandatory')));
  commit(p, 1, (o) => insertChain(o, fx.boundary.map((q) => pt(q[0], q[1])), [{ role: 'way', entity: 'way:edge' }], 'mandatory'));
  const [face] = own(p, fx.owner, [fx.at]);
  return { p, face, widths: widthsOf(table) };
}

/**
 * A recorded ring set with round S9's declared shift applied (C-0417; the choices row lists each move with its
 * attractor): every `from` vertex replaced by `to`, or dropped where `to` is null (a vertex the dry-run's region holds
 * straight through). The pre-S9 record stays the fixture's; the test reads the shift beside it.
 */
export function shifted(rings: readonly (readonly (readonly [number, number])[])[], moves: readonly (readonly [readonly [number, number], readonly [number, number] | null])[]): [number, number][][] {
  const key = (q: readonly [number, number]): string => `${String(q[0])},${String(q[1])}`;
  const by = new Map(moves.map(([a, b]) => [key(a), b]));
  for (const [a] of moves) if (!rings.some((r) => r.some((q) => key(q) === key(a)))) throw new Error(`shifted: ${key(a)} is no vertex of the record`);
  return rings.map((r) => r.flatMap((q): [number, number][] => {
    const to = by.get(key(q));
    return to === undefined ? [[q[0], q[1]]] : to === null ? [] : [[to[0], to[1]]];
  }));
}

// ---- session fix round S15 (lane build/M0-a-09-fix-s15): the fusion smoke's faces (s15-faces.json) -----------------

/**
 * An L1 face of M0-c-06's CITY derivation (the c-06 harness, round S14's engine), read after S8 before S9 — written by
 * the round's probe (`checks/M0-a-09-notes.md` 'Hardening round S15'): F's L1 route ring, every L1 chain with an edge
 * within 30 m of F's box (role, entity, its declared half-width — the harness's way width halved — or null, its route
 * there cut into runs by that box), a point inside F (its label point), the district owning it.
 */
export interface SmokeFace {
  readonly name: string;
  readonly kind: string;
  readonly seed: number;
  readonly river: boolean;
  readonly face: number;
  readonly owner: string;
  readonly at: [number, number];
  readonly ring: [number, number][];
  readonly chains: { readonly role: string; readonly entity: string; readonly hw: number | null; readonly points: [number, number][] }[];
}

/** The round's smoke faces, by name. */
export function smokeFaces(): Map<string, SmokeFace> {
  const all = (JSON.parse(readFileSync(new URL('./s15-faces.json', import.meta.url), 'utf8')) as { faces: SmokeFace[] }).faces;
  return new Map(all.map((f) => [f.name, f]));
}

/**
 * A smoke face's arena, as `buildContact` builds the fusion fixture's: a margin ring 30 m round it at L0, then its chains'
 * runs at L1 (the arterials first, then key order; a chain's k-th further run its own entity `<entity>-<k>`), F the L1
 * face holding `at`, owned by the face's district; the widths every way run's half-width.
 */
export function buildSmoke(fx: SmokeFace): { p: Plat; face: FaceId; widths: SpineWidths; ways: { entity: string; hw: number; points: LatticePoint[] }[] } {
  const p = marginRound([...fx.ring, ...fx.chains.flatMap((c) => c.points)]);
  const rank = (c: SmokeFace['chains'][number]): number => (c.role !== 'way' ? 0 : c.entity.length <= 7 ? 1 : 2);
  const ordered = fx.chains.slice().sort((a, b) => rank(a) - rank(b) || (a.entity < b.entity ? -1 : a.entity > b.entity ? 1 : 0));
  const table: Record<string, number> = {};
  const seen = new Map<string, number>();
  const ways: { entity: string; hw: number; points: LatticePoint[] }[] = [];
  for (const c of ordered) {
    const k = seen.get(`${c.role}:${c.entity}`) ?? 0;
    seen.set(`${c.role}:${c.entity}`, k + 1);
    const entity = k === 0 ? c.entity : `${c.entity}-${String(k)}`;
    commit(p, 1, (o) => insertChain(o, c.points.map((q) => pt(q[0], q[1])), [{ role: c.role, entity }], 'mandatory'));
    if (c.role === 'way' && c.hw !== null) {
      table[entity] = c.hw;
      ways.push({ entity, hw: c.hw, points: c.points.map((q) => pt(q[0], q[1])) });
    }
  }
  const [face] = own(p, fx.owner, [fx.at]);
  return { p, face, widths: widthsOf(table), ways };
}

/**
 * The deepest a ring vertex lies inside a way's band (its half-width less the distance to its route; cm, the largest over
 * the ways) — written here from the definition (§3.7: the band of a route is every point within its half-width; a vertex
 * of kerb(F) more than an insertion's move inside one is no kerb), with the way and the vertex.
 */
export function deepestInWays(rings: readonly (readonly LatticePoint[])[], ways: readonly { entity: string; hw: number; points: readonly LatticePoint[] }[]): { way: string; at: string; depth: number } {
  let worst = { way: '', at: '', depth: -Infinity };
  for (const w of ways) {
    for (const r of rings) {
      for (const q of r) {
        let d2 = Infinity;
        for (let i = 0; i + 1 < w.points.length; i += 1) {
          const a = w.points[i];
          const b = w.points[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const l2 = dx * dx + dy * dy;
          const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2));
          const ex = a.x + t * dx - q.x;
          const ey = a.y + t * dy - q.y;
          d2 = Math.min(d2, ex * ex + ey * ey);
        }
        const depth = w.hw - Math.sqrt(d2);
        if (depth > worst.depth) worst = { way: w.entity, at: `${String(q.x)},${String(q.y)}`, depth };
      }
    }
  }
  return worst;
}

/**
 * How deep the rings reach into a spine's buffer at their vertices (cm, the deepest; ≤ 0 clear of it): its half-width
 * there, interpolated along each segment, less the distance — and at a JUNCTION end (round S15's start-cap rule: an end
 * on another chain's line takes no cap, the band stops on the line through the end square to its last segment) no deeper
 * than the vertex stands behind that line, in the end's reach. Written here from the definition (§3.7 with the rule), with
 * the vertex it is read at.
 */
export function spineDepth(rings: readonly (readonly LatticePoint[])[], s: Spine): { depth: number; at: string } {
  let worst = { depth: -Infinity, at: '' };
  for (const line of s.lines) {
    const n = line.points.length;
    const segs = line.closed ? n : n - 1;
    const ends: { e: LatticePoint; ux: number; uy: number; r: number }[] = [];
    if (!line.closed && n >= 2) {
      for (const [at, from, j] of [[0, 1, 0], [n - 1, n - 2, 1]] as const) {
        if (!line.junction[j]) continue;
        const e = line.points[at];
        const o = line.points[from];
        const l = Math.hypot(e.x - o.x, e.y - o.y);
        if (l > 0) ends.push({ e, ux: (e.x - o.x) / l, uy: (e.y - o.y) / l, r: 1.5 * line.hw[at] });
      }
    }
    for (const r of rings) {
      for (const q of r) {
        let depth = -Infinity;
        for (let k = 0; k < segs; k += 1) {
          const a = line.points[k];
          const b = line.points[(k + 1) % n];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const l2 = dx * dx + dy * dy;
          const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2));
          const hw = line.hw[k] + t * (line.hw[(k + 1) % n] - line.hw[k]);
          depth = Math.max(depth, hw - Math.hypot(q.x - a.x - t * dx, q.y - a.y - t * dy));
        }
        for (const c of ends) if (Math.hypot(q.x - c.e.x, q.y - c.e.y) <= c.r) depth = Math.min(depth, -((q.x - c.e.x) * c.ux + (q.y - c.e.y) * c.uy));
        if (depth > worst.depth) worst = { depth, at: `${String(q.x)},${String(q.y)}` };
      }
    }
  }
  return worst;
}

// ---- hardening round S14 (lane build/M0-a-09-fix-s14): spurs, ring nesting, the widened networks --------------------

/**
 * Every SPUR a band op wrote into the level-n faces inside the L1 faces (KI-1: C-0212 (8)'s dangling antenna): an edge
 * whose rows are all the op's own (the outline roles and `corridor_split`, at level n) with one face on both sides and an
 * end no other edge reaches, as "roles x,y-x,y" — written here from the definition (an input way's dead end is no op's).
 */
export function spursOf(p: Plat, n: Level, l1: readonly FaceId[], roles: readonly string[] = ['kerb', 'band', 'corridor_split']): string[] {
  const out: string[] = [];
  const O = p.halfEdges.origin;
  const deg = new Map<number, number>();
  for (let h = 0; h < 2 * p.slots.pair.top; h += 1) if (O[h] >= 0 && O[h ^ 1] >= 0) deg.set(O[h], (deg.get(O[h]) ?? 0) + 1);
  for (const f of l1) {
    for (const c of childrenOf(p, n, f)) {
      const mine = new Set<number>();
      for (const ring of faceWalk(p, n, c)) for (const h of ring) mine.add(h);
      for (const h of mine) {
        if ((h & 1) === 1 || !mine.has(h ^ 1)) continue;
        if ((deg.get(O[h]) ?? 0) !== 1 && (deg.get(O[h ^ 1]) ?? 0) !== 1) continue;
        const rows = rowsOn(p, 'edge', h);
        if (rows.length === 0 || !rows.every((r) => p.roles.level[r] === n && roles.includes(roleInfo(p.roles.kind[r]).name))) continue;
        const names = rows.map((r) => roleInfo(p.roles.kind[r]).name).sort().join('+');
        out.push(`${names} ${String(p.vertices.x[O[h]])},${String(p.vertices.y[O[h]])}-${String(p.vertices.x[O[h ^ 1]])},${String(p.vertices.y[O[h ^ 1]])}`);
      }
    }
  }
  return out.sort();
}

/** Is q strictly inside the ring (non-zero winding; exact on lattice points, BigInt cross products)? */
function windsAround(ring: readonly LatticePoint[], q: { x: number; y: number }): boolean {
  let w = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const side = (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x);
    if (a.y <= q.y) {
      if (b.y > q.y && side > 0) w += 1;
    } else if (b.y <= q.y && side < 0) w -= 1;
  }
  return w !== 0;
}

/**
 * The faults of a ring set's nesting (§3.4's ring convention, notes row 13; round S15's B-NEST): each ring's DEPTH — the
 * number of the set's other rings it lies inside, read at its edge midpoints (a simple ring set's rings meet at vertices
 * at most) — has the parity of its orientation: an outer ring (counter-clockwise, positive area) at an even depth, a hole
 * (clockwise) at an odd one. So a kerb island inside a hole of kerb(F) — outer ⊃ hole ⊃ outer, the non-zero winding
 * 1 / 0 / 1 (the S14 closing check's network 561) — is well nested, and an outer ring inside another outer ring with no
 * hole between them, or a hole inside no outer ring, is a fault. Empty where the set is well nested.
 */
export function nestingProblems(rings: readonly (readonly LatticePoint[])[]): string[] {
  const out: string[] = [];
  const mids = (r: readonly LatticePoint[]): { x: number; y: number }[] => r.map((a, i) => ({ x: (a.x + r[(i + 1) % r.length].x) / 2, y: (a.y + r[(i + 1) % r.length].y) / 2 }));
  rings.forEach((r, i) => {
    const a = area2(r);
    const depth = rings.filter((o, j) => j !== i && mids(r).every((m) => windsAround(o, m))).length;
    if (a < 0n && depth % 2 === 0) out.push(depth === 0 ? `hole ${String(i)} inside no outer ring` : `hole ${String(i)} inside a hole (depth ${String(depth)})`);
    else if (a > 0n && depth % 2 === 1) out.push(`outer ring ${String(i)} inside another outer ring`);
  });
  return out;
}

/**
 * A way of the widened B-FUZZ family (notes row 13): a bent chord (frame → an interior bend → frame), a dead end
 * (frame → an interior point: an antenna into a face), or a closed ring way (a rectangle well inside the frame: an island,
 * a face with a hole) — each a scalar half-width or (open ways) a two-knot profile on its ends, round or square ends.
 */
export interface WideWay {
  readonly kind: 'bent' | 'dead' | 'ring';
  readonly a: number;
  readonly b: number;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly hw: number;
  readonly knots: readonly [number, number] | null;
  readonly ends: 'round' | 'square';
}

/** The widened family's network (a fresh arena each call), as `network` builds B-FUZZ's: L1 ways, the faces owned by district:1. */
export function wideNetwork(ways: readonly WideWay[]): { p: Plat; faces: FaceId[]; table: Record<string, ChordWidth> } {
  const p = framed();
  const table: Record<string, ChordWidth> = {};
  ways.forEach((c, i) => {
    let pts: [number, number][];
    if (c.kind === 'ring') pts = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]];
    else if (c.kind === 'dead') pts = [onFrame(c.a), [c.x, c.y]];
    else pts = [onFrame(c.a), [c.x, c.y], onFrame(c.b)];
    if (Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) < 300) return;
    const profiled = c.knots !== null && c.kind !== 'ring';
    const knots = profiled ? { knots: [{ index: 0, role: 'width_knot', ordinal: 0 }, { index: pts.length - 1, role: 'width_knot', ordinal: 1 }] } : {};
    const r = tx(p, spec(1), (o) => insertChain(o, pts.map(([x, y]) => pt(x, y)), [{ role: 'way', entity: `way:${String(i)}` }], 'mandatory', { ...knots, ...(c.kind === 'ring' ? { closed: true } : {}) }));
    if (!r.ok) return;
    table[`way:${String(i)}`] = profiled ? profile([(c.knots as [number, number])[0], (c.knots as [number, number])[1]]) : { halfWidthCm: c.hw, ends: c.ends };
  });
  const faces: FaceId[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (p.faces[1].kind[f] !== 0xffff) faces.push(f);
  commit(p, 1, (o) => setOwner(o, faces, 'district:1'));
  return { p, faces, table };
}
