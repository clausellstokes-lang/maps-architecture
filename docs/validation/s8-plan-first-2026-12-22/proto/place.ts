// The kernel's placement rule (insert/placement.ts placePoint, without a crossing) on the district's copy: the lattice point a street is split at for
// a lane's end, or the nearer end of the street where no point keeps minEdge from everything round it.
import { LATTICE } from '@plat/kernel';
import { inSweptWedge, placementCandidates } from '../../../packages/kernel/src/insert/placement.js';
import { segmentCloserThan, segmentsMeet } from '../../../packages/kernel/src/num/exact.js';
import { belowMinEdge, orient2d } from '../../../packages/kernel/src/num/index.js';
import type { World } from './world.js';
const MIN = LATTICE.minEdgeCm; const A = LATTICE.attractCm; const HOT = 0.71 * 0.71;
/** placement.ts splitEndsBreachClearance: would a split anywhere leave an end too near a street at the other end? */
export function endsBreach(w: World, s: number, t: number): boolean {
  const X = w.vx; const Y = w.vy; const O = w.org; for (const [x, y] of [[s, t], [t, s]] as const) for (const h of w.vout[y]) { const u = O[h ^ 1]; if (u === x || !segmentCloserThan(X[x], Y[x], X[y], Y[y], X[u], Y[u], MIN)) continue; if (!w.vout[x].some((g) => O[g ^ 1] === u)) return true; } return false;
}
export function place(w: World, s: number, t: number, exact: { x: number; y: number }): { at: { x: number; y: number } } | { vertex: number } {
  const X = w.vx; const Y = w.vy; const O = w.org; const ds = (X[s] - exact.x) ** 2 + (Y[s] - exact.y) ** 2; const dt = (X[t] - exact.x) ** 2 + (Y[t] - exact.y) ** 2; const back = { vertex: ds < dt || (ds === dt && (Y[s] < Y[t] || (Y[s] === Y[t] && X[s] < X[t]))) ? s : t };
  if (endsBreach(w, s, t)) return back;
  const ux = X[t] - X[s]; const uy = Y[t] - Y[s]; const l2 = ux * ux + uy * uy; const x0 = Math.min(X[s], X[t]) - A; const x1 = Math.max(X[s], X[t]) + A; const y0 = Math.min(Y[s], Y[t]) - A; const y1 = Math.max(Y[s], Y[t]) + A;
  const V: number[] = []; for (let v = 0; v < X.length; v += 1) if (v !== s && v !== t && X[v] >= x0 && X[v] <= x1 && Y[v] >= y0 && Y[v] <= y1) V.push(v);
  const E: [number, number][] = []; for (let h = 0; h < O.length; h += 2) { const a = O[h]; const b = O[h + 1]; if ((a === s && b === t) || (a === t && b === s)) continue; if ((X[a] < x0 && X[b] < x0) || (X[a] > x1 && X[b] > x1) || (Y[a] < y0 && Y[b] < y0) || (Y[a] > y1 && Y[b] > y1)) continue; E.push([a, b]); }
  const nb = (v: number, u: number): boolean => w.vout[v].some((g) => O[g ^ 1] === u);
  const ok = (qx: number, qy: number): boolean => {
    const tq = (qx - X[s]) * ux + (qy - Y[s]) * uy; if (tq <= 0 || tq >= l2) return false; const o = ux * (qy - Y[s]) - uy * (qx - X[s]); if (o * o > HOT * l2) return false;
    if (belowMinEdge(qx, qy, X[s], Y[s]) || belowMinEdge(qx, qy, X[t], Y[t])) return false; for (const v of V) if (belowMinEdge(qx, qy, X[v], Y[v])) return false;
    for (const [a, b] of E) if (a !== s && a !== t && b !== s && b !== t && segmentCloserThan(qx, qy, X[a], Y[a], X[b], Y[b], MIN)) return false;
    for (const e of [s, t]) { for (const v of V) if (!nb(e, v) && segmentCloserThan(X[v], Y[v], qx, qy, X[e], Y[e], MIN)) return false;
      for (const [a, b] of E) { if (a === e || b === e) { const c = a === e ? b : a; if (orient2d(X[e], Y[e], qx, qy, X[c], Y[c]) === 0 && (X[c] - X[e]) * (qx - X[e]) + (Y[c] - Y[e]) * (qy - Y[e]) > 0) return false; continue; } if (segmentsMeet(qx, qy, X[e], Y[e], X[a], Y[a], X[b], Y[b])) return false; } }
    for (const [x, z] of [[s, t], [t, s]] as const) for (const h of w.vout[x]) { const c = O[h ^ 1]; if (c !== z && inSweptWedge(X[z] - X[x], Y[z] - Y[x], qx - X[x], qy - Y[x], X[c] - X[x], Y[c] - Y[x])) return false; }
    return true;
  };
  for (const c of placementCandidates(exact, { a: { x: X[s], y: Y[s] }, b: { x: X[t], y: Y[t] } }, A)) if (ok(c.x, c.y)) return { at: { x: c.x, y: c.y } };
  return back;
}
