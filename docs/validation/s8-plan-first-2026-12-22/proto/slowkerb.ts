// The exact region of a face where the short road edge gives no answer: kerbExactW's definition with each way's parts kept per way and the
// arrangement on flat arrays (region2).
import { type LatticePoint } from '@plat/kernel';
import { bufferParts } from '../../../packages/kernel/src/arr/buffer.js';
import { straightRun, kerbParts } from '../../../packages/kernel/src/arr/kerb.js';
import { canonicalRing, compareRings } from '../../../packages/kernel/src/arr/winding.js';
import { lineEnds, kerbExactW } from './geo1.js';
import { region2, seg, segReset } from './region2.js';
import type { World } from './world.js';
interface Parts { ver: number; rings: Float64Array[]; box: Float64Array; cap0: boolean; cap1: boolean; run: number }
const cache = new WeakMap<object, Parts[]>();
function partsOf(w: World, li: number): Parts[] {
  const l = w.lines[li]; const got = cache.get(l); if (got !== undefined && got[0]?.ver === l.ver) return got; const hw = l.widthCm / 2; const out: Parts[] = [];
  l.runs.forEach((run, r) => {
    const closed = l.closed[r]; const vs = closed ? run.slice(0, -1) : run; const line = straightRun({ points: vs.map((v) => ({ x: w.vx[v], y: w.vy[v] }) as LatticePoint), hw: vs.map(() => hw), closed, junction: [false, false] });
    const pts = closed ? [...line.points, line.points[0], line.points[1]] : line.points; const b = bufferParts([pts as LatticePoint[]], hw, 'round', closed ? 'flat' : 'round'); if (!b.ok) throw new Error('parts');
    const n = b.value.length; const box = new Float64Array(4 * n); const rings = b.value.map((q, i) => { const f = new Float64Array(2 * q.length); let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity; q.forEach((z, k) => { f[2 * k] = z.x; f[2 * k + 1] = z.y; if (z.x < x0) x0 = z.x; if (z.x > x1) x1 = z.x; if (z.y < y0) y0 = z.y; if (z.y > y1) y1 = z.y; }); box.set([x0, y0, x1, y1], 4 * i); return f; });
    out.push({ ver: l.ver, rings, box, cap0: !closed, cap1: !closed, run: r });
  }); cache.set(l, out); return out;
}
function put(w: World, li: number, b: number[]): void { for (const p of partsOf(w, li)) { const [f0, f1] = lineEnds(w, li, p.run); const n = p.rings.length; for (let i = 0; i < n; i += 1) { if ((i === 0 && p.cap0 && f0) || (i === n - 1 && p.cap1 && f1)) continue; const o = 4 * i; if (p.box[o] > b[2] + 2 || p.box[o + 2] < b[0] - 2 || p.box[o + 1] > b[3] + 2 || p.box[o + 3] < b[1] - 2) continue; const r = p.rings[i]; const m = r.length; for (let k = 0; k < m; k += 2) seg(r[k], r[k + 1], r[k + 2 === m ? 0 : k + 2], r[k + 3 > m ? 1 : k + 3], 1); } } }
function reaches(w: World, li: number, rings: readonly (readonly LatticePoint[])[]): boolean {
  const l = w.lines[li]; const r = l.widthCm / 2; const r2 = r * r; let b0 = Infinity; let b1 = Infinity; let b2 = -Infinity; let b3 = -Infinity; for (const q of rings) for (const z of q) { if (z.x < b0) b0 = z.x; if (z.x > b2) b2 = z.x; if (z.y < b1) b1 = z.y; if (z.y > b3) b3 = z.y; }
  for (const run of l.runs) for (let i = 0; i + 1 < run.length; i += 1) { const ax = w.vx[run[i]]; const ay = w.vy[run[i]]; const bx = w.vx[run[i + 1]]; const by = w.vy[run[i + 1]]; if (Math.max(ax, bx) < b0 - r || Math.min(ax, bx) > b2 + r || Math.max(ay, by) < b1 - r || Math.min(ay, by) > b3 + r) continue; for (const q of rings) for (let j = 0; j < q.length; j += 1) { const c = q[j]; const d = q[j + 1 === q.length ? 0 : j + 1]; if (sd2(ax, ay, bx, by, c.x, c.y, d.x, d.y) < r2) return true; } }
  return false;
}
function pd(px: number, py: number, ax: number, ay: number, bx: number, by: number): number { const dx = bx - ax; const dy = by - ay; const l = dx * dx + dy * dy; let t = l >= 1 ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - (ax + dx * t); const ey = py - (ay + dy * t); return ex * ex + ey * ey; }
function sd2(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): number { const o1 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); const o2 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax); const o3 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx); const o4 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx); if (((o1 >= 0 && o2 <= 0) || (o1 <= 0 && o2 >= 0)) && ((o3 >= 0 && o4 <= 0) || (o3 <= 0 && o4 >= 0)) && !(o1 === 0 && o2 === 0)) return 0; return Math.min(pd(cx, cy, ax, ay, bx, by), pd(dx, dy, ax, ay, bx, by), pd(ax, ay, cx, cy, dx, dy), pd(bx, by, cx, cy, dx, dy)); }
export function kerbExact2(w: World, walks: readonly number[][]): LatticePoint[][] {
  const mine = new Set<number>(); let b0 = Infinity; let b1 = Infinity; let b2 = -Infinity; let b3 = -Infinity; const X = w.vx; const Y = w.vy; const O = w.org;
  for (const r of walks) for (const h of r) { const v = O[h]; if (X[v] < b0) b0 = X[v]; if (X[v] > b2) b2 = X[v]; if (Y[v] < b1) b1 = Y[v]; if (Y[v] > b3) b3 = Y[v]; for (const c of w.pch[h >> 1]) { const l = w.chains[c].line; if (l >= 0 && w.lines[l].widthCm > 0) mine.add(l); } }
  if (mine.size === 0) { const t = through(w, walks, mine); if (t.length === 0) { const rs = walks.map((x) => w.pts(x)); return [canonicalRing(rs[0]), ...rs.slice(1).map(canonicalRing).sort(compareRings)]; } }
  const box = [b0, b1, b2, b3]; const run = (ls: readonly number[]): LatticePoint[][] => { segReset(); for (const r of walks) for (const h of r) seg(X[O[h]], Y[O[h]], X[O[h ^ 1]], Y[O[h ^ 1]], 0); for (const l of ls) put(w, l, box); return region2(); };
  const base = run([...mine]); const thr = through(w, walks, mine); if (thr.length === 0) return base; const hit = thr.filter((l) => reaches(w, l, base)); return hit.length === 0 ? base : run([...mine, ...hit]);
}
function through(w: World, walks: readonly number[][], mine: ReadonlySet<number>): number[] { const s = new Set<number>(); for (const r of walks) for (const h of r) for (const g of w.vout[w.org[h]]) for (const c of w.pch[g >> 1]) { const l = w.chains[c].line; if (l >= 0 && w.lines[l].widthCm > 0 && !mine.has(l)) s.add(l); } return [...s]; }
export const slowCheck = { same: 0, off: 0 };
export function kerbExactBoth(w: World, walks: readonly number[][]): LatticePoint[][] { const a = kerbExact2(w, walks); const b = kerbExactW(w, walks); if (JSON.stringify(a) === JSON.stringify(b)) slowCheck.same += 1; else { slowCheck.off += 1; if (slowCheck.off < 4) { const s = (r: LatticePoint[][]): Set<string> => new Set(r.flat().map((q) => `${q.x},${q.y}`)); const A = s(a); const B = s(b); console.log('SLOWOFF', a.length, b.length, 'only 2:', [...A].filter((q) => !B.has(q)).slice(0, 5).join(' '), 'only X:', [...B].filter((q) => !A.has(q)).slice(0, 5).join(' ')); } } return b; }
void kerbParts;
