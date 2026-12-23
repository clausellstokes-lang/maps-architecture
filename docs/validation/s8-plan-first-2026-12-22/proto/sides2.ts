// sides.ts on scalars: the same answers, no result objects inside the loops. The copies of the planner and the ladder import this file.
import { ratio, type LatticePoint, type Run } from '@plat/kernel';
import * as S from '../../../packages/layout/src/infill/sides.js';
import { clearF, insideF } from './fast2.js';
export { along, canonicalRings, cross, dot, faceSides, isCurved, leftOf, len, lineLength, sub, type FaceSides, type XY, type Crossing } from '../../../packages/layout/src/infill/sides.js';
type XY = S.XY; type Rings = readonly (readonly LatticePoint[])[];
const D = 1048576; const RAY = 33554432;
export function unit(v: XY): XY | null { const a = v.x * D; const b = v.y * D; const l = Math.sqrt(a * a + b * b); if (!(l < Infinity) || !(l >= 1)) return null; return { x: a / l, y: b / l }; }
export function nearestOnSegment(q: XY, a: XY, b: XY): { p: XY; t: number; d2: number } { const dx = b.x - a.x; const dy = b.y - a.y; const l = dx * dx + dy * dy; let t = l >= 1 ? ((q.x - a.x) * dx + (q.y - a.y) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const x = a.x + dx * t; const y = a.y + dy * t; const ex = q.x - x; const ey = q.y - y; return { p: { x, y }, t, d2: ex * ex + ey * ey }; }
export const insideFace = (rings: Rings, p: XY): boolean => insideF(rings, p.x, p.y);
export const segmentClear = (rings: Rings, p: XY, q: XY, tol: number): boolean => clearF(rings, p.x, p.y, q.x, q.y, tol);
export function rayHit(rings: Rings, o: XY, d: XY, minT: number, maxT = Infinity): S.Crossing | null {
  let bt = Infinity; let br = -1; let be = -1; const dx = o.x + d.x * RAY - o.x; const dy = o.y + d.y * RAY - o.y;
  for (let r = 0; r < rings.length; r += 1) { const g = rings[r]; const m = g.length; let a = g[0]; for (let i = 0; i < m; i += 1) { const b = g[i + 1 === m ? 0 : i + 1]; const ex = b.x - a.x; const ey = b.y - a.y; const den = dx * ey - dy * ex; if (den >= 1 || den <= -1) { const wx = a.x - o.x; const wy = a.y - o.y; const u = (wx * dy - wy * dx) / den; if (u >= 0 && u <= 1) { const t = ((wx * ey - wy * ex) / den) * RAY; if (t > minT && t <= maxT && (br < 0 || t < bt)) { bt = t; br = r; be = i; } } } a = b; } }
  return br < 0 ? null : { t: bt, ring: br, edge: be, point: { x: o.x + d.x * bt, y: o.y + d.y * bt } };
}
export function lineCrossings(rings: Rings, o: XY, d: XY): S.Crossing[] {
  const nx = -d.y; const ny = d.x; const out: S.Crossing[] = [];
  for (let r = 0; r < rings.length; r += 1) { const g = rings[r]; const m = g.length; let p = g[0]; let sp = (p.x - o.x) * nx + (p.y - o.y) * ny; for (let i = 0; i < m; i += 1) { const q = g[i + 1 === m ? 0 : i + 1]; const sq = (q.x - o.x) * nx + (q.y - o.y) * ny; if (sp > 0 !== sq > 0) { const den = sp - sq; const k = den >= 1 || den <= -1 ? sp / den : 0.5; const x = p.x + (q.x - p.x) * k; const y = p.y + (q.y - p.y) * k; out.push({ t: (x - o.x) * d.x + (y - o.y) * d.y, ring: r, edge: i, point: { x, y } }); } p = q; sp = sq; } }
  out.sort((a, b) => a.t - b.t || a.ring - b.ring || a.edge - b.edge); return out;
}
export function runAt(s: S.FaceSides, ring: number, at: XY): number { let best = -1; let bd = Infinity; for (let i = 0; i < s.runs.length; i += 1) { const run = s.runs[i]; if (run.ring !== ring) continue; const g = run.points; for (let k = 0; k + 1 < g.length; k += 1) { const a = g[k]; const b = g[k + 1]; const dx = b.x - a.x; const dy = b.y - a.y; const l = dx * dx + dy * dy; let t = l >= 1 ? ((at.x - a.x) * dx + (at.y - a.y) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = at.x - (a.x + dx * t); const ey = at.y - (a.y + dy * t); const d = ex * ex + ey * ey; if (d < bd) { bd = d; best = i; } } } return best; }
export function pointAtLength(line: readonly XY[], s: number): { p: XY; dir: XY; seg: number } | null { let acc = 0; const n = line.length; for (let i = 0; i + 1 < n; i += 1) { const a = line[i]; const b = line[i + 1]; const dx = b.x - a.x; const dy = b.y - a.y; const l = Math.sqrt(dx * dx + dy * dy); if (s <= acc + l || i + 2 === n) { const u = unit({ x: dx, y: dy }); if (u !== null) { const k = s - acc < 0 ? 0 : s - acc > l ? l : s - acc; return { p: { x: a.x + u.x * k, y: a.y + u.y * k }, dir: u, seg: i }; } if (s > acc + l) return null; } if (!(l * D >= 1)) continue; acc += l; } return null; }
export function lengthAt(line: readonly XY[], q: XY): number { let acc = 0; let best = 0; let bd = Infinity; for (let i = 0; i + 1 < line.length; i += 1) { const a = line[i]; const b = line[i + 1]; const dx = b.x - a.x; const dy = b.y - a.y; const l2 = dx * dx + dy * dy; let t = l2 >= 1 ? ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = q.x - (a.x + dx * t); const ey = q.y - (a.y + dy * t); const d = ex * ex + ey * ey; const l = Math.sqrt(l2); if (d < bd) { bd = d; best = acc + t * l; } acc += l; } return best; }
// ---- a run's tangent over the window, its line and lengths kept per run ----------------------------------------------------
interface RunLine { x: Float64Array; y: Float64Array; c: Float64Array; dx: Float64Array; dy: Float64Array; l2: Float64Array; ln: Float64Array; n: number }
const lines = new WeakMap<Run, RunLine>();
function lineOf(run: Run): RunLine { let r = lines.get(run); if (r !== undefined) return r; const q: XY[] = []; for (const p of [run.a, ...run.points, run.b]) { const z = q[q.length - 1]; if (z === undefined || z.x !== p.x || z.y !== p.y) q.push(p); } const n = q.length; r = { x: new Float64Array(n), y: new Float64Array(n), c: new Float64Array(n), dx: new Float64Array(n), dy: new Float64Array(n), l2: new Float64Array(n), ln: new Float64Array(n), n }; for (let i = 0; i < n; i += 1) { r.x[i] = q[i].x; r.y[i] = q[i].y; } for (let i = 0; i + 1 < n; i += 1) { const dx = r.x[i + 1] - r.x[i]; const dy = r.y[i + 1] - r.y[i]; r.dx[i] = dx; r.dy[i] = dy; r.l2[i] = dx * dx + dy * dy; r.ln[i] = Math.sqrt(dx * dx + dy * dy); r.c[i + 1] = r.c[i] + r.ln[i]; } lines.set(run, r); return r; }
let PX = 0; let PY = 0;
function pt(r: RunLine, s: number): void { const total = r.c[r.n - 1]; const c = s < 0 ? 0 : s > total ? total : s; let i = 0; while (i + 2 < r.n && r.c[i + 1] < c) i += 1; const seg = r.c[i + 1] - r.c[i]; const t = seg >= 1 ? (c - r.c[i]) / seg : 0; PX = r.x[i] + (r.x[i + 1] - r.x[i]) * t; PY = r.y[i] + (r.y[i + 1] - r.y[i]) * t; }
export let TDX = 0; export let TDY = 0;
export function tangent(run: Run, ax: number, ay: number, win: number): void {
  const r = lineOf(run); TDX = run.dir.x; TDY = run.dir.y; if (r.n < 2) return; let bd = Infinity; let bs = 0;
  for (let i = 0; i + 1 < r.n; i += 1) { const l = r.l2[i]; let t = l >= 1 ? ((ax - r.x[i]) * r.dx[i] + (ay - r.y[i]) * r.dy[i]) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = r.x[i] + r.dx[i] * t - ax; const fy = r.y[i] + r.dy[i] * t - ay; const d = fx * fx + fy * fy; if (d < bd) { bd = d; bs = r.c[i] + r.ln[i] * t; } }
  pt(r, bs - win); const x0 = PX; const y0 = PY; pt(r, bs + win); const a = (PX - x0) * D; const b = (PY - y0) * D; const l = Math.sqrt(a * a + b * b); if (!(l < Infinity) || !(l >= 1)) return; TDX = a / l; TDY = b / l;
}
export function sideDir(s: S.FaceSides, run: Run, at: XY): XY { if (!(run.spreadCdeg > 0)) return run.dir; tangent(run, at.x, at.y, s.windowCm); return { x: TDX, y: TDY }; }
/** planner.ts footOn: the perpendicular foot from K on a run. */
export function footOn(s: S.FaceSides, ri: number, K: XY): { foot: XY; dir: XY } | null {
  const run = s.runs[ri]; const g = run.points; const n = g.length; let total = 0; for (let i = 0; i + 1 < n; i += 1) { const dx = g[i + 1].x - g[i].x; const dy = g[i + 1].y - g[i].y; total += Math.sqrt(dx * dx + dy * dy); } if (!(total > 1)) return null;
  const curved = run.spreadCdeg > 0; const win = s.windowCm; let qx = 0; let qy = 0; let dx = run.dir.x; let dy = run.dir.y;
  const at = (z: number): number => { let acc = 0; for (let i = 0; ; i += 1) { const a = g[i]; const b = g[i + 1]; const ex = b.x - a.x; const ey = b.y - a.y; const l = Math.sqrt(ex * ex + ey * ey); if (z <= acc + l || i + 2 === n) { const u = ex * D; const v = ey * D; const m = Math.sqrt(u * u + v * v); const k = z - acc < 0 ? 0 : z - acc > l ? l : z - acc; qx = a.x + (u / m) * k; qy = a.y + (v / m) * k; break; } acc += l; } if (curved) { tangent(run, qx, qy, win); dx = TDX; dy = TDY; } return (K.x - qx) * dx + (K.y - qy) * dy; };
  let best = Infinity; let bx = 0; let by = 0; let bdx = 0; let bdy = 0; let s0 = 0; let g0 = at(0); let acc = 0;
  for (let i = 0; i + 1 < n; i += 1) { const ex = g[i + 1].x - g[i].x; const ey = g[i + 1].y - g[i].y; const l = Math.sqrt(ex * ex + ey * ey);
    for (let h = 0; h < 2; h += 1) { const s1 = h === 0 ? acc + l / 2 : i + 2 === n ? total : acc + l; const g1 = at(s1);
      if (g0 > 0 !== g1 > 0) { let lo = s0; let hi = s1; const pos = g0 > 0; for (let k = 0; k < 60; k += 1) { const mid = (lo + hi) / 2; if (mid === lo || mid === hi) { if (at(mid) > 0 === pos) lo = mid; else hi = mid; const m2 = (lo + hi) / 2; if (m2 === mid || lo === hi) break; continue; } if (at(mid) > 0 === pos) lo = mid; else hi = mid; } const z = (lo + hi) / 2; at(z); if (z > 0.5 && z < total - 0.5) { const fx = K.x - qx; const fy = K.y - qy; const d2 = fx * fx + fy * fy; if (d2 < best) { best = d2; bx = qx; by = qy; bdx = dx; bdy = dy; } } }
      s0 = s1; g0 = g1; }
    acc += l; }
  return best === Infinity ? null : { foot: { x: bx, y: by }, dir: { x: bdx, y: bdy } };
}
void ratio;

/** `lengthAt`, kept per line: where a portal sits along a street does not change while the street's points stand (a split makes a new array). */
const kept = new WeakMap<readonly XY[], Map<number, number>>();
export function lengthAtKept(line: readonly XY[], q: XY): number { let m = kept.get(line); if (m === undefined) { m = new Map(); kept.set(line, m); } if (!Number.isInteger(q.x) || !Number.isInteger(q.y)) return lengthAt(line, q); const k = (q.x + 8388608) * 16777216 + (q.y + 8388608); let s = m.get(k); if (s === undefined) { s = lengthAt(line, q); m.set(k, s); } return s; }
