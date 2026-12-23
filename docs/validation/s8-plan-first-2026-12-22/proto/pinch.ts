// A neck of the road edge narrower than the lattice's attraction (26 cm) is closed, as the insertion closes it when the block is committed:
// the ring is cut there into two that share a vertex. Without it the plan stops on ONE block where S9 commits two (3 of 1 328 blocks of
// integrated 4 with the exact road edge; the gate's `driftBeyond` must be 0).
import { LATTICE, type LatticePoint } from '@plat/kernel';
import { thickness } from './fast2.js';
import { ar2 } from './region2.js';
import { compareRings } from '../../../packages/kernel/src/arr/winding.js';
import { canonicalRing } from '../../../packages/kernel/src/arr/winding.js';
const A = LATTICE.attractCm; /** Today's S9 read is not so exact: it was seen to close a neck of 27.9 cm and to leave necks of 26.3 and 26.7 cm open. */ const REACH = A; const A2 = REACH * REACH;
export const pinchStats = { rings: 0, necks: 0, crumbs: 0 };
/** One neck: a vertex and the stretch of the same ring it nearly touches, from inside the region; the narrowest first, then ring order. */
function neck(r: readonly LatticePoint[]): { i: number; j: number; x: number; y: number } | null {
  const n = r.length; let best: { i: number; j: number; x: number; y: number } | null = null; let bd = A2 + 1e-9;
  for (let i = 0; i < n; i += 1) { const p = r[i]; for (let j = 0; j < n; j += 1) { const k = j + 1 === n ? 0 : j + 1; if (j === i || k === i) continue; const a = r[j]; const b = r[k]; if ((a.x < b.x ? a.x : b.x) > p.x + REACH || (a.x > b.x ? a.x : b.x) < p.x - REACH || (a.y < b.y ? a.y : b.y) > p.y + REACH || (a.y > b.y ? a.y : b.y) < p.y - REACH) continue;
    const ux = b.x - a.x; const uy = b.y - a.y; const l2 = ux * ux + uy * uy; let t = l2 > 0 ? ((p.x - a.x) * ux + (p.y - a.y) * uy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = a.x + t * ux; const fy = a.y + t * uy; const x = Math.round(fx); const y = Math.round(fy); const d = (fx - p.x) * (fx - p.x) + (fy - p.y) * (fy - p.y); if (!(d < bd)) continue;
    // across the region's inside: p lies left of the stretch, and neither way round is a mere corner (both parts wider than the neck)
    if (ux * (p.y - a.y) - uy * (p.x - a.x) <= 0) continue; const u = cut(r, i, j, x, y); if (!(wide(u[0]) && wide(u[1]))) continue; bd = d; best = { i, j, x, y }; } }
  return best;
}
/** The two rings of a cut at vertex i and the point (x, y) on stretch j → j + 1; both pass through vertex i. */
function cut(r: readonly LatticePoint[], i: number, j: number, x: number, y: number): [LatticePoint[], LatticePoint[]] { const n = r.length; const q = { x, y } as LatticePoint; const same = (a: LatticePoint): boolean => a.x === x && a.y === y; const one: LatticePoint[] = []; for (let k = i; ; k = k + 1 === n ? 0 : k + 1) { one.push(r[k]); if (k === j) break; } if (!same(one[one.length - 1]) && !same(r[i])) one.push(q); const two: LatticePoint[] = [r[i]]; for (let k = j + 1 === n ? 0 : j + 1; k !== i; k = k + 1 === n ? 0 : k + 1) if (!(two.length === 1 && same(r[k]))) two.push(r[k]); return [one, two]; }
/** Wider than the neck: `ar2` is twice the area, so its mean width over the longest side of its box is more than half the attraction. */
function wide(r: readonly LatticePoint[]): boolean { if (r.length < 3) return false; const a = ar2(r); if (!(a > 0)) return false; let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity; for (const p of r) { if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; } return a > A * Math.max(x1 - x0, y1 - y0); }
export function pinch(rings: LatticePoint[][]): LatticePoint[][] {
  let any = false; const out: LatticePoint[][] = []; const todo = rings.slice(); while (todo.length > 0) { const r = todo.pop() as LatticePoint[]; pinchStats.rings += 1; const a2 = ar2(r); if (a2 > 0 && a2 < 40000 && thickness([r]) < A) { any = true; pinchStats.crumbs += 1; continue; } /* a crumb (under 2 m2 and thinner than the attraction): the insertion keeps none of it */ const k = r.length >= 6 && a2 > 0 ? neck(r) : null; if (k === null) { out.push(r); continue; } any = true; pinchStats.necks += 1; const [a, b] = cut(r, k.i, k.j, k.x, k.y); todo.push(a, b); }
  return any ? (out.map((r) => canonicalRing(r)).sort(compareRings) as LatticePoint[][]) : rings;
}
