// tileRings(rings) — the seed clip (§3.4 *Transient arenas*: "the faces of one overlay of the storey's rings on the
// arrangement (§3.7's boolean machinery), each face going to the first ring in the order passed (§2.6's clip order)
// that contains it and each ring's faces united"; §3.4's signature; §13.1's fixtures and oracle comparison). M0-a-09;
// built at M0 inside the arrangement though its reader, the transient arena, is M6-P's (C-0041).
//
// One exact pass over every ring (onePass.ts; each ring its own operand), one reader a ring — 'the first ring whose winding
// here is not 0' —, so each ring's pieces come out of the one cut: outer rings counter-clockwise, each from its
// lowest-leftmost vertex, in that vertex order. "Each ring is thereby minus every ring before it — a ring the earlier ones
// cover has no piece, one they cut in two has two — and every ring, an earlier one included, carries each crossing vertex
// the overlay placed on its sides, so the joints are shared sides vertex for vertex": a straight-through vertex of a piece
// is dropped unless a third edge of the cut meets there (a crossing, or another ring's vertex on the side; the engine's
// `thirdEdge`) — such a vertex stays a vertex of every piece through it. "A piece left with a hole — earlier rings lying
// inside a later one without reaching its sides — is refused (detail `overlap`, naming a vertex of the hole)":
// `TileOverlap` names the ring (its index) and the hole's lowest-leftmost vertex. No rings → []. A ring whose pieces the
// rounding left with no area has none. A piece is exact within the hot pixel and may hold an edge shorter than `minEdge`;
// nothing is attracted, so no result carries a warning. Readings: C-0212.
import { area2, err, ok, type KernelResult, type Warning } from '../num/index.js';
import type { LatticePoint } from '../types/index.js';
import { cutRegion, type WindingReader } from './onePass.js';
import { type Ring } from './winding.js';

/** tileRings' refusal of a piece with a hole: E_DEGENERATE `overlap`, the ring and a vertex of the hole (§3.4). */
export type TileOverlap = Extract<KernelResult<Ring[][]>, { ok: false }> & {
  readonly detail: 'overlap';
  /** The index of the ring whose piece holds the hole. */
  readonly ring: number;
  /** The hole's lowest-leftmost vertex. */
  readonly at: LatticePoint;
  /** Always []: nothing is attracted (M0-a-08's hardening round S7). */
  readonly warnings: Warning[];
};

/** Keeps the sides whose first ring is ring i: the ring winds there and none before it does. */
function firstIs(i: number): WindingReader {
  return (w) => {
    for (let j = 0; j < i; j += 1) if (w[j] !== 0) return false;
    return w[i] !== 0;
  };
}

/**
 * §3.4's `tileRings`: per input ring, in the order passed, its pieces — counter-clockwise, none where the rings before
 * it cover it; no rings → []. A piece with a hole is refused E_DEGENERATE `overlap` (a `TileOverlap`); a coordinate off
 * the lattice E_OUT_OF_RANGE; the engine's own refusal is passed on.
 */
export function tileRings(rings: readonly (readonly LatticePoint[])[]): KernelResult<Ring[][]> {
  if (rings.length === 0) return ok([]);
  const r = cutRegion(rings.map((ring) => [ring]), rings.map((_, i) => firstIs(i)), 'thirdEdge');
  if (!r.ok) return err(r.code, r.detail);
  for (let i = 0; i < rings.length; i += 1) {
    const hole = r.value[i].find((piece) => area2(piece) < 0);
    if (hole !== undefined) {
      // a ring of a region starts at its lowest-leftmost vertex
      const refusal: TileOverlap = { ok: false, code: 'E_DEGENERATE', detail: 'overlap', ring: i, at: { x: hole[0].x, y: hole[0].y }, warnings: [] };
      return refusal;
    }
  }
  return r;
}
