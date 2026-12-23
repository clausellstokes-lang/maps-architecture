// The planner's geometry services: BASE_GEO is the package's own functions (the reference form).
import { LATTICE, obb, type LatticePoint } from '@plat/kernel';
import { exactRegionOfRead } from '../../../packages/kernel/src/arr/kerbExact.js';
import { compareRings } from '../../../packages/kernel/src/arr/winding.js';
import { deepInterior, interiorSpine, localThickness } from '../../../packages/layout/src/infill/deepInterior.js';
import { antennaCut, antennaTips, judge, kerbEndsSquare, meanNormalCut, needleSuspect, needleTips, reflexPreCut, slideFeet, squaredFarEnd, straightCandidate } from '../../../packages/layout/src/infill/ladder.js';
import { planCut, type CutPlan, type KerbFace, type PlanContext, type PlanStreams } from '../../../packages/layout/src/infill/planner.js';
import { faceSides, insideFace, rayHit, type FaceSides } from '../../../packages/layout/src/infill/sides.js';
import type { KernelResult } from '@plat/kernel';
import type { World } from './world.js';

export interface LandRef { readonly kind: 'v' | 's'; readonly v?: number; readonly h?: number; readonly x: number; readonly y: number }
export interface Geo {
  kerb(w: World, walks: readonly number[][]): LatticePoint[][];
  faceSides: typeof faceSides; judge: typeof judge; kerbEndsSquare: typeof kerbEndsSquare; antennaCut: typeof antennaCut; hasAntenna(r: readonly LatticePoint[]): boolean;
  reflexPreCut(kf: KerbFace, s: () => FaceSides, plotDepth: number, cells: Parameters<typeof reflexPreCut>[3], w: number): ReturnType<typeof reflexPreCut>;
  planCut(kf: KerbFace, c: PlanContext, s: PlanStreams, sides: () => FaceSides): KernelResult<CutPlan>;
  meanNormalCut: typeof meanNormalCut; slideFeet: typeof slideFeet; straightCandidate: typeof straightCandidate; squaredFarEnd: typeof squaredFarEnd;
  needleSuspect: typeof needleSuspect; needleTips: typeof needleTips; rayHit: typeof rayHit; interiorSpine: typeof interiorSpine; deep: typeof deepInterior;
  minor(q: readonly LatticePoint[]): number; seed(r: readonly (readonly LatticePoint[])[]): LatticePoint | null;
  contact(w: World, walks: readonly number[][], q: readonly { x: number; y: number }[], from: LandRef, to: LandRef): boolean;
}
export const cmpPt = (a: LatticePoint, b: LatticePoint): number => (a.y !== b.y ? a.y - b.y : a.x - b.x);
/** kerb.ts canonicalStart on a ring of points: the lowest-leftmost vertex, a tie by what follows. */
export function canonAt(r: readonly LatticePoint[]): number { const n = r.length; let best = 0; for (let i = 1; i < n; i += 1) for (let k = 0; k < n; k += 1) { const c = cmpPt(r[(i + k) % n], r[(best + k) % n]); if (c < 0) best = i; if (c !== 0) break; } return best; }
const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
/** kerb.ts junctionEnd. */
export function junctionEnd(w: World, own: number, v: number): boolean {
  const count = new Map<number, number>(); for (const h of w.vout[v]) for (const c of w.pch[h >> 1]) if (c !== own) count.set(c, (count.get(c) ?? 0) + 1);
  let passes = false; for (const [c, n] of count) { if (n >= 2) passes = true; else if (w.chains[c].role === 'way') return false; } return passes;
}
export function lineEnds(w: World, li: number, r: number): [boolean, boolean] { const l = w.lines[li]; if (l.closed[r]) return [false, false]; const run = l.runs[r]; const a = run[0]; const b = run[run.length - 1]; return [w.vfull[a] ? junctionEnd(w, l.chain, a) : l.jstat[r][0], w.vfull[b] ? junctionEnd(w, l.chain, b) : l.jstat[r][1]]; }
/** kerb.ts readFace on the world: the record exactRegionOfRead reads. */
export function readFaceW(w: World, walks: readonly number[][]): Parameters<typeof exactRegionOfRead>[0] {
  const X = w.vx; const Y = w.vy;
  const spine = (li: number): unknown => { const l = w.lines[li]; const hw = l.widthCm / 2; return { key: w.chains[l.chain].key, ends: 'round', lines: l.runs.map((run, r) => { const vs = l.closed[r] ? run.slice(0, -1) : run; return { points: vs.map((v) => ({ x: X[v], y: Y[v] })), hw: vs.map(() => hw), closed: l.closed[r], junction: lineEnds(w, li, r) }; }) }; };
  const spines = new Map<string, unknown>(); const rings = walks.map((x) => { const r = w.pts(x); const i = canonAt(r); return [...r.slice(i), ...r.slice(0, i)]; }); const own = new Set<number>(); const mine = new Set<number>();
  for (const ring of walks) for (const h of ring) { own.add(h >> 1); for (const c of w.pch[h >> 1]) { const li = w.chains[c].line; if (li >= 0 && w.lines[li].widthCm > 0) mine.add(li); } }
  for (const li of mine) spines.set(w.chains[w.lines[li].chain].key, spine(li));
  const thr = new Set<number>(); for (const ring of walks) for (const h of ring) for (const g of w.vout[w.org[h]]) if (!own.has(g >> 1)) for (const c of w.pch[g >> 1]) { const li = w.chains[c].line; if (li >= 0 && w.lines[li].widthCm > 0 && !mine.has(li)) thr.add(li); }
  const through = [...thr].map(spine).sort((a, b) => byText((a as { key: string }).key, (b as { key: string }).key));
  return { rings: [rings[0], ...rings.slice(1).sort(compareRings)], edges: [], spines, through, seeds: [] } as never;
}
export function kerbExactW(w: World, walks: readonly number[][]): LatticePoint[][] { const r = exactRegionOfRead(readFaceW(w, walks), true); if (!r.ok) throw new Error(`kerb ${r.code} ${r.detail}`); return r.value.region as LatticePoint[][]; }

const ATT2 = LATTICE.attractCm * LATTICE.attractCm; const SIN5 = 0.08715574274765817; const COS5 = 0.9961946980917455;
const cross = (ax: number, ay: number, bx: number, by: number): number => ax * by - ay * bx;
function meet(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean { const o1 = cross(bx - ax, by - ay, cx - ax, cy - ay); const o2 = cross(bx - ax, by - ay, dx - ax, dy - ay); const o3 = cross(dx - cx, dy - cy, ax - cx, ay - cy); const o4 = cross(dx - cx, dy - cy, bx - cx, by - cy); if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return true; const box = (px: number, py: number, qx: number, qy: number, x: number, y: number): boolean => Math.min(px, qx) <= x && x <= Math.max(px, qx) && Math.min(py, qy) <= y && y <= Math.max(py, qy); return (o1 === 0 && box(ax, ay, bx, by, cx, cy)) || (o2 === 0 && box(ax, ay, bx, by, dx, dy)) || (o3 === 0 && box(cx, cy, dx, dy, ax, ay)) || (o4 === 0 && box(cx, cy, dx, dy, bx, by)); }
export function passes(px: number, py: number, ax: number, ay: number, bx: number, by: number): boolean { const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy; const d = (px - ax) * dx + (py - ay) * dy; if (d <= 0 || d >= l2) return false; const o = cross(dx, dy, px - ax, py - ay); return o * o <= ATT2 * l2; }
function closedWithin(px: number, py: number, ax: number, ay: number, bx: number, by: number): boolean { const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy; const d = (px - ax) * dx + (py - ay) * dy; if (d <= 0 || l2 === 0) return (px - ax) ** 2 + (py - ay) ** 2 <= ATT2; if (d >= l2) return (px - bx) ** 2 + (py - by) ** 2 <= ATT2; const o = cross(dx, dy, px - ax, py - ay); return o * o <= ATT2 * l2; }
function sameWay(hx: number, hy: number, tx: number, ty: number, zx: number, zy: number): boolean { const ux = tx - hx; const uy = ty - hy; const vx = zx - hx; const vy = zy - hy; if (vx === 0 && vy === 0) return false; const d = ux * vx + uy * vy; const c = cross(ux, uy, vx, vy); return d > 0 && (c === 0 || Math.abs(c) * COS5 < SIN5 * d); }
/** faces/common.ts planCut's contact rules on the face's own rings. */
export function contactW(w: World, walks: readonly number[][], q: readonly { x: number; y: number }[], from: LandRef, to: LandRef): boolean {
  const X = w.vx; const Y = w.vy; const O = w.org; const k = q.length;
  const inside = (x2: number, y2: number): boolean => { let inn = false; for (const ring of walks) for (const h of ring) { const a = O[h]; const b = O[h ^ 1]; const ay = 2 * Y[a]; const by = 2 * Y[b]; if (ay <= y2 ? by > y2 && cross(2 * X[b] - 2 * X[a], by - ay, x2 - 2 * X[a], y2 - ay) > 0 : by <= y2 && cross(2 * X[b] - 2 * X[a], by - ay, x2 - 2 * X[a], y2 - ay) < 0) inn = !inn; } return inn; };
  for (let i = 1; i < k - 1; i += 1) { if (!inside(2 * q[i].x, 2 * q[i].y)) return false; for (const ring of walks) for (const h of ring) if (closedWithin(q[i].x, q[i].y, X[O[h]], Y[O[h]], X[O[h ^ 1]], Y[O[h ^ 1]])) return false; }
  for (let i = 0; i < k - 1; i += 1) {
    const s = q[i]; const t = q[i + 1]; const A = i === 0 ? from : null; const B = i === k - 2 ? to : null; if (!inside(s.x + t.x, s.y + t.y)) return false;
    for (const ring of walks) for (const h of ring) {
      const u = O[h]; const z = O[h ^ 1]; if (!((A !== null && A.kind === 'v' && A.v === u) || (B !== null && B.kind === 'v' && B.v === u)) && passes(X[u], Y[u], s.x, s.y, t.x, t.y)) return false;
      let arr = false; for (const [l, here, there] of [[A, s, t], [B, t, s]] as const) { if (l === null) continue; if (l.kind === 's' ? (l.h as number) >> 1 !== h >> 1 : u !== l.v && z !== l.v) continue; arr = true; for (const y of l.kind === 's' ? [u, z] : [u === l.v ? z : u]) if (sameWay(here.x, here.y, there.x, there.y, X[y], Y[y])) return false; }
      if (!arr && meet(s.x, s.y, t.x, t.y, X[u], Y[u], X[z], Y[z])) return false;
    }
  }
  for (let i = 0; i < k - 1; i += 1) { for (let j = 0; j < k; j += 1) if (j !== i && j !== i + 1 && passes(q[j].x, q[j].y, q[i].x, q[i].y, q[i + 1].x, q[i + 1].y)) return false; for (let j = i + 1; j < k - 1; j += 1) { if (j === i + 1) { if (sameWay(q[j].x, q[j].y, q[j + 1].x, q[j + 1].y, q[i].x, q[i].y)) return false; } else if (meet(q[i].x, q[i].y, q[i + 1].x, q[i + 1].y, q[j].x, q[j].y, q[j + 1].x, q[j + 1].y)) return false; } }
  return true;
}
export const BASE_GEO: Geo = {
  kerb: kerbExactW, faceSides, judge, kerbEndsSquare, antennaCut, hasAntenna: (r) => antennaTips(r ?? []).length > 0,
  reflexPreCut: (kf, s, d, c, w) => reflexPreCut(kf, s(), d, c, w), planCut: (kf, c, s) => planCut(kf, c, s),
  meanNormalCut, slideFeet, straightCandidate, squaredFarEnd, needleSuspect, needleTips, rayHit, interiorSpine, deep: deepInterior,
  minor: (q) => { const b = obb(q as LatticePoint[]); return b.ok ? b.value.minorCm : 0; },
  seed: (r) => { if (r.length === 0) return null; const t = localThickness(r); return t.thicknessCm > 0 ? ({ x: Math.round(t.centre.x), y: Math.round(t.centre.y) } as LatticePoint) : null; },
  contact: contactW,
};
void insideFace;
