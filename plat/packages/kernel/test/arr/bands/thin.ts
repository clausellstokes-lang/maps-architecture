// THE THIN MEASURE of round S22 (M0-a-09; the session's ruling (h); rulings Q16, U-7): is a difference piece between two regions
// THINNER THAN THE ATTRACTION DISTANCE, to the lattice's tolerance of 2 cm? It decides bars and reports; it changes no
// geometry. It loads without vitest (the harness runner is a tsx process).
//
// A piece (an outer ring with its holes) is THIN when its erosion by 13 cm — half the attraction distance, computed with §3.7's
// own buffer parts (arr/buffer.ts `bufferParts`, round joins) through the exact routine (arr/kerb.ts `exactRegion`) — leaves
// no residue piece that holds a disc of 1 cm radius. The residue is judged ITSELF, exactly: it holds no such disc when each
// of its vertices and each of its edge midpoints lies within 2 cm of an edge of that piece not incident to it (insert/stretch.ts
// `withinSegment`), a needle's tip by the wedge at it (`holdsNoDisc`, the tip clause) — never by a second buffer at 1 cm, whose arcs are one chord per half turn. So a straight strip is thin up
// to about 28 cm wide; between 27.5 and 28.5 cm lies the measure's declared tolerance (the lattice rounds the erosion's
// sides), where no pin stands.
import { bufferParts } from '../../../src/arr/buffer.js';
import { exactRegion } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import { withinSegment } from '../../../src/insert/stretch.js';
import { area2, LATTICE } from '../../../src/num/index.js';
import type { LatticePoint } from '../../../src/types/index.js';

/** The erosion's radius (cm): half the attraction distance. */
export const EROSION_CM = LATTICE.attractCm / 2;
/** The residue clause's reach (cm): the width a residue piece may have and hold no disc of 1 cm radius. */
export const RESIDUE_CM = 2;

type Pt = { readonly x: number; readonly y: number };

/** Is q inside the ring or on it (non-zero winding, exact on lattice points)? */
function inOrOn(r: readonly Pt[], q: Pt): boolean {
  let w = 0;
  for (let k = 0; k < r.length; k += 1) {
    const a = r[k];
    const b = r[(k + 1) % r.length];
    const s = (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x);
    if (s === 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q.y && q.y <= Math.max(a.y, b.y)) return true;
    if (a.y <= q.y) {
      if (b.y > q.y && s > 0) w += 1;
    } else if (b.y <= q.y && s < 0) w -= 1;
  }
  return w !== 0;
}

/** A region's rings as pieces: each outer ring with the holes whose innermost holder it is. */
export function piecesOf(rings: readonly Ring[]): Ring[][] {
  const outers = rings.filter((r) => area2(r) > 0).map((r) => [r]);
  for (const h of rings) {
    if (area2(h) >= 0) continue;
    let best: Ring[] | null = null;
    for (const o of outers) if (inOrOn(o[0], h[0]) && (best === null || area2(o[0]) < area2(best[0]))) best = o;
    if (best !== null) best.push(h);
  }
  return outers;
}

/** The two-way difference of two regions as pieces (exact; `a` beyond `b`, then `b` beyond `a`). */
export function differencePieces(a: readonly Ring[], b: readonly Ring[]): { readonly side: 'a' | 'b'; readonly piece: Ring[] }[] {
  const less = (u: readonly Ring[], v: readonly Ring[]): Ring[][] => (u.length === 0 ? [] : v.length === 0 ? piecesOf(u) : piecesOf(exactRegion(u, v)));
  return [...less(a, b).map((piece) => ({ side: 'a' as const, piece })), ...less(b, a).map((piece) => ({ side: 'b' as const, piece }))];
}

/** What is left of a piece eroded by `cm`: the piece less the buffer of its own boundary (round joins). */
export function eroded(piece: readonly Ring[], cm: number = EROSION_CM): Ring[] {
  const parts: Ring[] = [];
  for (const r of piece) {
    // once round and on over the first edge again, flat ends: every vertex a join, no cap
    const b = bufferParts([[...r, r[0], r[1]]], cm, 'round', 'flat');
    if (!b.ok) throw new Error(`thin: the erosion's buffer refused ${b.code} ${b.detail}`);
    parts.push(...b.value);
  }
  return exactRegion(piece, parts);
}

/**
 * Does a residue piece hold no disc of 1 cm radius (the residue clause; doubled coordinates, so that a midpoint is exact)?
 * Every edge midpoint and every vertex within 2 cm of an edge of the piece not incident to it — or, at a vertex, THE TIP
 * CLAUSE: the nearer of its two neighbours within 2 cm of its other edge, the wedge there no wider than 2 cm up to its
 * shorter side. (The tip of a needle has no other edge near it: the ruling's own sliver leaves the triangle (1217, 2225)
 * (2169, 3987) (2168, 3987), whose tip stands 2 002 cm from the one edge not incident to it.) `reach`: another width.
 */
export function holdsNoDisc(piece: readonly Ring[], reach: number = RESIDUE_CM): boolean {
  const edges: { a: LatticePoint; b: LatticePoint }[] = piece.flatMap((r) => r.map((a, i) => ({ a, b: r[(i + 1) % r.length] })));
  const within = (x2: number, y2: number, a: Pt, b: Pt): boolean => withinSegment(x2, y2, 2 * a.x, 2 * a.y, 2 * b.x, 2 * b.y, 2 * reach);
  const same = (p: Pt, q: Pt): boolean => p.x === q.x && p.y === q.y;
  const far2 = (p: Pt, q: Pt): number => (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y);
  for (const r of piece) {
    for (let i = 0; i < r.length; i += 1) {
      const v = r[i];
      const next = r[(i + 1) % r.length];
      const prev = r[(i + r.length - 1) % r.length];
      if (!edges.some((e) => !(same(e.a, v) && same(e.b, next)) && within(v.x + next.x, v.y + next.y, e.a, e.b))) return false;
      const [near, far] = far2(v, next) <= far2(v, prev) ? [next, prev] : [prev, next];
      if (within(2 * near.x, 2 * near.y, v, far)) continue;
      if (!edges.some((e) => !same(e.a, v) && !same(e.b, v) && within(2 * v.x, 2 * v.y, e.a, e.b))) return false;
    }
  }
  return true;
}

/** THE MEASURE: is the piece thin? `cm`: the erosion's radius, half another width than the attraction distance (round S23's bar). */
export function isThin(piece: readonly Ring[], cm: number = EROSION_CM): boolean {
  return piecesOf(eroded(piece, cm)).every((q) => holdsNoDisc(q));
}

/** The two regions' difference judged: how many pieces it has, and those that are not thin. */
export function thinDifference(a: readonly Ring[], b: readonly Ring[]): { readonly pieces: number; readonly thick: Ring[][] } {
  const ps = differencePieces(a, b);
  return { pieces: ps.length, thick: ps.filter((q) => !isThin(q.piece)).map((q) => q.piece) };
}
