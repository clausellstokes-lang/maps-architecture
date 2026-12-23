// The road edge of a face from its outline and the lane widths, without an arrangement: each bounding way's side line (the strips' own
// lattice corners, the round joins' own chords) is kept per way; a face's kerb is those side lines cut where neighbours cross.
// Where any step is not plain (a dead end inside the face, a side that folds, two crossings at one corner, a way that reaches in through a
// corner) the answer is null and the caller takes the exact region of the whole face (kerbExactW): the same definition, the long way.
import { dmath, type LatticePoint } from '@plat/kernel';
import { arcSteps } from '../../../packages/kernel/src/arr/buffer.js';
import { junctionEnd, kerbExactW, lineEnds } from './geo1.js';
import { compareRings } from '../fusion/hausdorff.js';
import { kerbExact2 } from './slowkerb.js';
import { xbug } from './xbug.js';
import type { World } from './world.js';

const S20 = 1048576;
const rh = (v: number): number => (v < 0 ? -Math.round(-v) : Math.round(v)) + 0;
export const orient = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);

/** One side of one run, walked with the band on the right (the face on the left). */
const MN: number[] = []; const OD: number[] = []; const HOT: number[] = []; const NA: number[] = []; const NB: number[] = [];
interface Side { ax: number[]; ay: number[]; bx: number[]; by: number[]; /** the points between element k and k + 1 */ mid: (number[] | null)[]; first: Int32Array; last: Int32Array }
interface RunCache { ver: number; w: number; seg: Int32Array; pos: Map<number, number>; n: number; closed: boolean; side: [Side | null, Side | null]; px: number[]; py: number[]; ux: number[]; uy: number[] }
const cache = new WeakMap<object, RunCache[]>();
export const kerbStats = { fast: 0, slow: 0, why: {} as Record<string, number> };
const HP2 = 0.71 * 0.71;

function straightKept(x: number[], y: number[], closed: boolean): number[] {
  const n = x.length; if (n < 3) return x.map((_, i) => i);
  const st = (a: number, i: number, b: number): boolean => { const dx = x[b] - x[a]; const dy = y[b] - y[a]; const l2 = dx * dx + dy * dy; if (!(l2 > 0)) return false; const o = orient(x[a], y[a], x[b], y[b], x[i], y[i]); if (o * o > HP2 * l2) return false; const t = (x[i] - x[a]) * dx + (y[i] - y[a]) * dy; if (l2 < 1) return false; const q = t / l2; return q > 0 && q < 1; };
  let turn = 0; if (closed) { turn = -1; for (let i = 0; i < n && turn < 0; i += 1) if (!st((i + n - 1) % n, i, (i + 1) % n)) turn = i; if (turn < 0) return x.map((_, i) => i); }
  const kept = [turn]; let i = 0; const last = closed ? n : n - 1;
  while (i < last) { let j = i + 1; for (let k = i + 2; k <= last; k += 1) { const b = (turn + k) % n; let ok = true; for (let m = i + 1; m < k && ok; m += 1) ok = st((turn + i) % n, (turn + m) % n, b); if (!ok) break; j = k; } if (j < n) kept.push((turn + j) % n); i = j; }
  if (kept.length === n || (closed && kept.length < 3)) return x.map((_, q) => q); return kept;
}
function runOf(w: World, li: number, r: number): RunCache {
  const l = w.lines[li]; let cs = cache.get(l); if (cs === undefined) { cs = []; cache.set(l, cs); } const got = cs[r]; if (got !== undefined && got.ver === l.ver) return got;
  const closed = l.closed[r]; const vs = l.runs[r]; const n = closed ? vs.length - 1 : vs.length; const x: number[] = []; const y: number[] = []; const pos = new Map<number, number>(); for (let i = 0; i < n; i += 1) { x.push(w.vx[vs[i]]); y.push(w.vy[vs[i]]); pos.set(vs[i], i); }
  const kept = straightKept(x, y, closed); const m = kept.length; const segs = closed ? m : m - 1; const seg = new Int32Array(n);
  for (let k = 0; k < segs; k += 1) { let i = kept[k]; const e = kept[(k + 1) % m]; do { seg[i] = k; i = (i + 1) % n; } while (i !== e); }
  const px = kept.map((i) => x[i]); const py = kept.map((i) => y[i]); const ux: number[] = []; const uy: number[] = [];
  for (let k = 0; k < segs; k += 1) { const dx = (px[(k + 1) % m] - px[k]) * S20; const dy = (py[(k + 1) % m] - py[k]) * S20; const L = Math.sqrt(dx * dx + dy * dy); ux.push(dx / L); uy.push(dy / L); }
  const c: RunCache = { ver: l.ver, w: l.widthCm / 2, seg, pos, n, closed, side: [null, null], px, py, ux, uy }; cs[r] = c; return c;
}
export function pixel(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): boolean { // does a-b meet the rounding cell of c (exact on doubled coordinates)
  let lo = 0; let ld = 1; let lc = true; let hi = 1; let hd = 1; let hc = true;
  for (let k = 0; k < 2; k += 1) { const A = 2 * (k === 0 ? ax : ay); const B = 2 * (k === 0 ? bx : by); const C = 2 * (k === 0 ? cx : cy); const li = C > 0; const hiI = C < 0; const d = B - A;
    if (d === 0) { if (!((li ? C - 1 <= A : C - 1 < A) && (hiI ? A <= C + 1 : A < C + 1))) return false; continue; }
    const ln = d > 0 ? C - 1 - A : A - C - 1; const hn = d > 0 ? C + 1 - A : A - C + 1; const dd = d > 0 ? d : -d; const lcl = d > 0 ? li : hiI; const hcl = d > 0 ? hiI : li;
    const a = ln * ld - lo * dd; if (a > 0 || (a === 0 && !lcl)) { lo = ln; ld = dd; lc = lcl; } const b = hn * hd - hi * dd; if (b < 0 || (b === 0 && !hcl)) { hi = hn; hd = dd; hc = hcl; } }
  const z = lo * hd - hi * ld; return z < 0 || (z === 0 && lc && hc);
}
export let CX = 0; export let CY = 0;
/** The rounded proper crossing of a-b and c-d in CX, CY; false where they do not cross properly. */
export function crossAt(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const o1 = orient(ax, ay, bx, by, cx, cy); const o2 = orient(ax, ay, bx, by, dx, dy); if (!((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))) return false;
  const o3 = orient(cx, cy, dx, dy, ax, ay); const o4 = orient(cx, cy, dx, dy, bx, by); if (!((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return false;
  const t = o3 / (o3 - o4); let x = ax + t * (bx - ax); let y = ay + t * (by - ay);
  // a double decides unless it stands within 1e-6 of a half: then exactly
  const fx = Math.abs(Math.abs(x - Math.trunc(x)) - 0.5); const fy = Math.abs(Math.abs(y - Math.trunc(y)) - 0.5);
  if (fx < 1e-6 || fy < 1e-6) { const D = BigInt(o3 - o4); const q = (a: number, d: number): number => { let N = BigInt(a) * D + BigInt(o3) * BigInt(d); let E = D; if (E < 0n) { N = -N; E = -E; } const neg = N < 0n; if (neg) N = -N; const k = Number((2n * N + E) / (2n * E)); return neg ? -k : k; }; x = q(ax, bx - ax); y = q(ay, by - ay); CX = x + 0; CY = y + 0; return true; }
  CX = rh(x); CY = rh(y); return true;
}
function sideOf(c: RunCache, dir: 0 | 1): Side {
  const got = c.side[dir]; if (got !== null) return got;
  const m = c.px.length; const segs = c.ux.length; const w = c.w; const s: Side = { ax: [], ay: [], bx: [], by: [], mid: [], first: new Int32Array(segs), last: new Int32Array(segs) };
  // the band's left side for dir 0 (walked with the run), its right side walked against the run for dir 1
  const sg = dir === 0 ? 1 : -1; const off = (k: number, i: number): [number, number] => (sg === 1 ? [rh(c.px[i] - c.uy[k] * w), rh(c.py[i] + c.ux[k] * w)] : [rh(c.px[i] + c.uy[k] * w), rh(c.py[i] - c.ux[k] * w)]);
  const total = c.closed ? segs + 1 : segs; // a ring: its first strip again at the end, so the closing join is there
  for (let q = 0; q < total; q += 1) {
    const k = dir === 0 ? q % segs : (((segs - 1 - q) % segs) + segs) % segs; const i0 = dir === 0 ? k : (k + 1) % m; const i1 = dir === 0 ? (k + 1) % m : k; const [ax, ay] = off(k, i0); const [bx, by] = off(k, i1);
    if (q > 0) {
      const kp = dir === 0 ? (k + segs - 1) % segs : (k + 1) % segs; const v = i0; const a = dir === 0 ? kp : k; const b = dir === 0 ? k : kp; // a, b: the strips in the run's order
      const pa = a; const nb = (b + 1) % m; const o = orient(c.px[pa], c.py[pa], c.px[v], c.py[v], c.px[nb], c.py[nb]); const e = s.ax.length - 1; const ex = s.bx[e]; const ey = s.by[e];
      const convex = sg === 1 ? o < 0 : o > 0;
      if (ex === ax && ey === ay) s.mid.push([ax, ay]);
      else if (convex) {
        // the round join's chords, from the part's own points (arcPoints from strip a's corner to strip b's)
        const u1x = c.ux[a]; const u1y = c.uy[a]; const u2x = c.ux[b]; const u2y = c.uy[b]; const cr = u1x * u2y - u1y * u2x; const dt = u1x * u2x + u1y * u2y; const th = dmath.atan2(Math.abs(cr), dt); const st = arcSteps(th, w); const n1x = sg === 1 ? -u1y : u1y; const n1y = sg === 1 ? u1x : -u1x; const sw = sg === 1 ? -th : th;
        const pts: number[] = []; for (let z = 1; z < st; z += 1) { const phi = (sw * z) / st; const cc = dmath.cos(phi); const ss = dmath.sin(phi); const nx = n1x * cc - n1y * ss; const ny = n1x * ss + n1y * cc; pts.push(rh(c.px[v] + nx * w), rh(c.py[v] + ny * w)); }
        if (dir === 1) { const r: number[] = []; for (let z = pts.length - 2; z >= 0; z -= 2) r.push(pts[z], pts[z + 1]); pts.length = 0; pts.push(...r); }
        let x0 = ex; let y0 = ey; pts.push(ax, ay); s.mid.push([ex, ey]);
        for (let z = 0; z < pts.length; z += 2) { if (pts[z] === x0 && pts[z + 1] === y0) continue; s.ax.push(x0); s.ay.push(y0); s.bx.push(pts[z]); s.by.push(pts[z + 1]); s.mid.push([pts[z], pts[z + 1]]); x0 = pts[z]; y0 = pts[z + 1]; }
      } else if (crossAt(s.ax[e], s.ay[e], ex, ey, ax, ay, bx, by)) {
        const X = CX; const Y = CY; const path: number[] = []; if ((ax !== X || ay !== Y) && pixel(s.ax[e], s.ay[e], ex, ey, ax, ay)) path.push(ax, ay); path.push(X, Y); if ((ex !== X || ey !== Y) && pixel(ax, ay, bx, by, ex, ey)) path.push(ex, ey); s.mid.push(path);
      } else {
        // nearly straight: the two strips' corners stand a centimetre apart and their long sides do not cross — the next strip's own end edge, or this one's, does
        const vx = c.px[v]; const vy = c.py[v];
        if (orient(s.ax[e], s.ay[e], ex, ey, ax, ay) === 0 && (ax - s.ax[e]) * (ex - ax) + (ay - s.ay[e]) * (ey - ay) >= 0) s.mid.push(pixel(ax, ay, bx, by, ex, ey) ? [ax, ay, ex, ey] : [ax, ay]);
        else if (orient(ax, ay, bx, by, ex, ey) === 0 && (ex - ax) * (bx - ex) + (ey - ay) * (by - ey) >= 0) s.mid.push(pixel(s.ax[e], s.ay[e], ex, ey, ax, ay) ? [ax, ay, ex, ey] : [ex, ey]);
        else if (crossAt(s.ax[e], s.ay[e], ex, ey, vx, vy, ax, ay)) s.mid.push(CX === ax && CY === ay ? (pixel(ax, ay, bx, by, ex, ey) ? [ax, ay, ex, ey] : [ax, ay]) : [CX, CY, ax, ay]);
        else if (crossAt(ax, ay, bx, by, vx, vy, ex, ey)) s.mid.push(CX === ex && CY === ey ? (pixel(s.ax[e], s.ay[e], ex, ey, ax, ay) ? [ax, ay, ex, ey] : [ex, ey]) : [ex, ey, CX, CY]);
        else s.mid.push(null);
      }
    }
    if (q < segs) s.first[k] = s.ax.length; s.ax.push(ax); s.ay.push(ay); s.bx.push(bx); s.by.push(by); s.last[k] = s.ax.length - 1; if (q < segs) s.first[k] = s.ax.length - 1;
  }
  c.side[dir] = s; return s;
}
/** The round cap of a line's end at p, d pointing out of it: from its left corner to its right one (the band kept on the right). */
function capPts(px: number, py: number, dx: number, dy: number, h: number): number[] { const st = arcSteps(3.141592653589793, h); const p: number[] = [rh(px + dy * h), rh(py - dx * h)]; for (let z = 1; z < st; z += 1) { const ph = (3.141592653589793 * z) / st; const cc = dmath.cos(ph); const ss = dmath.sin(ph); p.push(rh(px + (dy * cc + dx * ss) * h), rh(py + (dy * ss - dx * cc) * h)); } p.push(rh(px - dy * h), rh(py + dx * h)); const o: number[] = []; for (let z = p.length - 2; z >= 0; z -= 2) o.push(p[z], p[z + 1]); return o; }
/** A group's side with the caps of the ends it holds (an end that stops on no other line). */
function withCaps(w: World, g: Group): void {
  if (g.line < 0) return; const c = runOf(w, g.line, g.run); if (c.closed) return; const ch = w.lines[g.line].chain; const p0 = c.pos.get(g.v0) as number; const p1 = c.pos.get(g.v1) as number;
  const c0 = (p0 === 0 || p0 === c.n - 1) && !junctionEnd(w, ch, g.v0); const c1 = (p1 === 0 || p1 === c.n - 1) && !junctionEnd(w, ch, g.v1); if (!c0 && !c1) return;
  const s = g.s as Side; const u: Side = { ax: s.ax.slice(g.lo, g.hi + 1), ay: s.ay.slice(g.lo, g.hi + 1), bx: s.bx.slice(g.lo, g.hi + 1), by: s.by.slice(g.lo, g.hi + 1), mid: s.mid.slice(g.lo, g.hi), first: s.first, last: s.last };
  const dirAt = (p: number): [number, number] => (p === 0 ? [-c.ux[0], -c.uy[0]] : [c.ux[c.ux.length - 1], c.uy[c.uy.length - 1]]); const X = w.vx; const Y = w.vy;
  if (c1) { const [dx, dy] = dirAt(p1); const q = capPts(X[g.v1], Y[g.v1], dx, dy, c.w); for (let z = 0; z + 3 < q.length; z += 2) { u.mid.push([q[z], q[z + 1]]); u.ax.push(q[z]); u.ay.push(q[z + 1]); u.bx.push(q[z + 2]); u.by.push(q[z + 3]); } }
  g.b0 = 0;
  if (c0) { const [dx, dy] = dirAt(p0); const q = capPts(X[g.v0], Y[g.v0], dx, dy, c.w); const k = q.length / 2 - 1; const ax: number[] = []; const ay: number[] = []; const bx: number[] = []; const by: number[] = []; const mid: number[][] = []; for (let z = 0; z + 3 < q.length; z += 2) { ax.push(q[z]); ay.push(q[z + 1]); bx.push(q[z + 2]); by.push(q[z + 3]); mid.push([q[z + 2], q[z + 3]]); } u.ax = ax.concat(u.ax); u.ay = ay.concat(u.ay); u.bx = bx.concat(u.bx); u.by = by.concat(u.by); u.mid = (mid as (number[] | null)[]).concat(u.mid); g.b0 = k; }
  g.b1 = g.b0 + (g.hi - g.lo); g.xl = undefined; g.xh = undefined; g.s = u; g.lo = 0; g.hi = u.ax.length - 1;
}
interface Group { xl?: number; xh?: number; b0?: number; b1?: number;  line: number; run: number; dir: 0 | 1; v0: number; v1: number; s: Side | null; lo: number; hi: number }
/** Is the crossing on the part of element i that shows (between the corners its neighbours cut it at)? */
function seen(s: Side, i: number, lo: number, hi: number, x: number, y: number): boolean { const dx = s.bx[i] - s.ax[i]; const dy = s.by[i] - s.ay[i]; const tol = -2 * Math.sqrt(dx * dx + dy * dy); if (i > lo) { const m = s.mid[i - 1]; if (m !== null && (x - m[m.length - 2]) * dx + (y - m[m.length - 1]) * dy < tol) return false; } if (i < hi) { const m = s.mid[i]; if (m !== null && (m[0] - x) * dx + (m[1] - y) * dy < tol) return false; } return true; }
const no = (why: string): null => { kerbStats.slow += 1; kerbStats.why[why] = (kerbStats.why[why] ?? 0) + 1; return null; };

export function kerbFast(w: World, walks: readonly number[][]): LatticePoint[][] | null {
  const outer = outline(w, walks[0], walks); if (outer === null) return null;
  const rings: LatticePoint[][] = [outer];
  for (let i = 1; i < walks.length; i += 1) {
    // a hole no way runs on and no way touches: its own outline, where the kerb stands clear of it
    for (const h of walks[i]) for (const g of w.vout[w.org[h]]) for (const c of w.pch[g >> 1]) if (w.chains[c].line >= 0 && w.lines[w.chains[c].line].widthCm > 0) return no('hole with a way');
    const r = clean(w.pts(walks[i]).flatMap((q) => [q.x, q.y])); if (r === null) return no('hole shape');
    for (let a = 0; a < outer.length; a += 1) { const p = outer[a]; const q = outer[a + 1 === outer.length ? 0 : a + 1]; for (let b = 0; b < r.length; b += 1) { const u = r[b]; const v = r[b + 1 === r.length ? 0 : b + 1]; if (Math.max(p.x, q.x) + 1 < Math.min(u.x, v.x) || Math.max(u.x, v.x) + 1 < Math.min(p.x, q.x) || Math.max(p.y, q.y) + 1 < Math.min(u.y, v.y) || Math.max(u.y, v.y) + 1 < Math.min(p.y, q.y)) continue; if (meets(p, q, u, v)) return no('hole meets the kerb'); } }
    if (!inRing(outer, r[0].x, r[0].y)) return no('hole outside the kerb');
    rings.push(r);
  }
  kerbStats.fast += 1; if (rings.length > 2 || (rings.length === 2 && (rings[1][0].y < rings[0][0].y))) rings.sort((a, b) => a[0].y - b[0].y || a[0].x - b[0].x); return rings;
}
function outline(w: World, ring: readonly number[], walks: readonly number[][]): LatticePoint[] | null {
  const n = ring.length; const X = w.vx; const Y = w.vy; const O = w.org; const li = new Int32Array(n);
  for (let i = 0; i < n; i += 1) { let l = -1; for (const c of w.pch[ring[i] >> 1]) { const q = w.chains[c].line; if (q >= 0 && w.lines[q].widthCm > 0) { if (l >= 0) return no('two ways on one edge'); l = q; } } li[i] = l; }
  let s0 = -1; for (let i = 0; i < n; i += 1) if (li[i] !== li[(i + n - 1) % n] || ring[i] === (ring[(i + n - 1) % n] ^ 1)) { s0 = i; break; } if (s0 < 0) return no('one way all round');
  const gs: Group[] = [];
  for (let k = 0; k < n; ) {
    const i = (s0 + k) % n; const l = li[i]; let e = k + 1; while (e < n && li[(s0 + e) % n] === l && ring[(s0 + e) % n] !== (ring[(s0 + e - 1) % n] ^ 1)) e += 1; const v0 = O[ring[i]]; const v1 = O[ring[(s0 + e) % n]];
    if (l < 0) { const s: Side = { ax: [], ay: [], bx: [], by: [], mid: [], first: new Int32Array(0), last: new Int32Array(0) }; for (let q = k; q < e; q += 1) { const h = ring[(s0 + q) % n]; const a = O[h]; const b = O[h ^ 1]; if (q > k) s.mid.push([X[a], Y[a]]); s.ax.push(X[a]); s.ay.push(Y[a]); s.bx.push(X[b]); s.by.push(Y[b]); } gs.push({ line: -1, run: 0, dir: 0, v0, v1, s, lo: 0, hi: s.ax.length - 1 }); }
    else {
      const L = w.lines[l]; let r = -1; let c: RunCache | null = null; let p0 = -1; let p1 = -1; const nx = O[ring[i] ^ 1];
      for (let q = 0; q < L.runs.length; q += 1) { const z = runOf(w, l, q); const a = z.pos.get(v0); const b = z.pos.get(nx); if (a !== undefined && b !== undefined) { r = q; c = z; p0 = a; p1 = b; break; } } if (c === null) return no('edge off its run');
      const fw = p1 === p0 + 1 || (c.closed && p0 === c.n - 1 && p1 === 0); const dir: 0 | 1 = fw ? 0 : 1;
      let at = p0; for (let q = k; q < e; q += 1) { const nv = O[ring[(s0 + q) % n] ^ 1]; const z = c.pos.get(nv); const want = fw ? (at + 1 === c.n && c.closed ? 0 : at + 1) : at === 0 && c.closed ? c.n - 1 : at - 1; if (z !== want) return no('a way turned back (dead end)'); at = z as number; }
      const s = sideOf(c, dir); const f = c.seg[fw ? p0 : p1 === undefined ? 0 : (p0 + c.n - 1) % c.n]; const pe = c.pos.get(v1) as number; const t = c.seg[fw ? (pe + c.n - 1) % c.n : pe];
      const lo = s.first[f]; let hi = s.first[t]; if (hi < lo) { if (!c.closed) return no('run order'); hi = -1; }
      if (hi < 0) { // round the ring's seam: the elements to the end, then from the start
        const u: Side = { ax: [], ay: [], bx: [], by: [], mid: [], first: s.first, last: s.last }; const m = s.ax.length - 1; /* the last element is the first strip again */
        for (let z = lo; z < m; z += 1) { u.ax.push(s.ax[z]); u.ay.push(s.ay[z]); u.bx.push(s.bx[z]); u.by.push(s.by[z]); u.mid.push(s.mid[z]); } const e1 = s.first[t]; for (let z = 0; z <= e1; z += 1) { u.ax.push(s.ax[z]); u.ay.push(s.ay[z]); u.bx.push(s.bx[z]); u.by.push(s.by[z]); if (z < e1) u.mid.push(s.mid[z]); } gs.push({ line: l, run: r, dir, v0, v1, s: u, lo: 0, hi: u.ax.length - 1 });
      } else gs.push({ line: l, run: r, dir, v0, v1, s, lo, hi, xl: Math.max(0, lo - 3), xh: Math.min(s.ax.length - 1, hi + 3) });
    }
    k = e;
  }
  for (const q of gs) withCaps(w, q);
  // the corners
  const g = gs.length; if (g < 2) return no('one group'); const inEl = new Int32Array(g); const outEl = new Int32Array(g); const cx = new Float64Array(g); const cy = new Float64Array(g); const extra: (number[] | null)[] = []; const alls: number[][] = []; // corner k: between group k and k + 1
  for (let k = 0; k < g; k += 1) {
    const A = gs[k]; const B = gs[k + 1 === g ? 0 : k + 1]; const a = A.s as Side; const b = B.s as Side; let found = 0; extra.push(null); const v = A.v1; const vx = X[v]; const vy = Y[v]; let bd = Infinity;
    if (A.line >= 0 && A.line === B.line && A.dir !== B.dir && w.vout[v].length === 1) { // a dead end: round its tip
      const e = B.b0 ?? B.lo; outEl[k] = A.hi; inEl[k] = e; cx[k] = b.ax[e]; cy[k] = b.ay[e]; continue; }
    const ah = A.xh ?? A.hi; const bl = B.xl ?? B.lo; const all: number[] = []; alls[k] = all;
    // a crossing inside this reach is nearer the vertex than any beyond it; only where there is none the whole sides are read
    let R = 6 * ((A.line < 0 ? 0 : w.lines[A.line].widthCm / 2) + (B.line < 0 ? 0 : w.lines[B.line].widthCm / 2)) + 200;
    for (let round = 0; round < 2 && found === 0; round += 1) { if (round === 1) { R = Infinity; all.length = 0; } NA.length = 0; NB.length = 0; const wx0 = vx - R; const wx1 = vx + R; const wy0 = vy - R; const wy1 = vy + R;
      for (let i = ah; i >= A.lo; i -= 1) { const p = a.ax[i]; const q = a.bx[i]; if ((p < wx0 && q < wx0) || (p > wx1 && q > wx1)) continue; const r = a.ay[i]; const s = a.by[i]; if ((r < wy0 && s < wy0) || (r > wy1 && s > wy1)) continue; NA.push(i); }
      for (let j = bl; j <= B.hi; j += 1) { const p = b.ax[j]; const q = b.bx[j]; if ((p < wx0 && q < wx0) || (p > wx1 && q > wx1)) continue; const r = b.ay[j]; const s = b.by[j]; if ((r < wy0 && s < wy0) || (r > wy1 && s > wy1)) continue; NB.push(j); }
      for (const i of NA) { const x0 = a.ax[i]; const y0 = a.ay[i]; const x1 = a.bx[i]; const y1 = a.by[i]; const nx = x0 < x1 ? x0 : x1; const mx = x0 < x1 ? x1 : x0; const ny = y0 < y1 ? y0 : y1; const my = y0 < y1 ? y1 : y0;
        for (const j of NB) { const u0 = b.ax[j]; const u1 = b.bx[j]; if ((u0 < nx && u1 < nx) || (u0 > mx && u1 > mx)) continue; const w0 = b.ay[j]; const w1 = b.by[j]; if ((w0 < ny && w1 < ny) || (w0 > my && w1 > my)) continue; if (!crossAt(x0, y0, x1, y1, u0, w0, u1, w1)) continue; all.push(CX, CY); if (!seen(a, i, A.lo, ah, CX, CY) || !seen(b, j, bl, B.hi, CX, CY)) continue; const d = (CX - vx) * (CX - vx) + (CY - vy) * (CY - vy); if (d < bd && (round === 1 || d <= R * R)) { bd = d; found = 1; outEl[k] = i; inEl[k] = j; cx[k] = CX; cy[k] = CY; } } } }
    if (found === 0 && (A.line < 0) !== (B.line < 0)) { // a way ending flat on a bare edge, its corner short of the edge: along the flat end to the vertex
      const W = A.line < 0 ? B : A; const c = runOf(w, W.line, W.run); const ps = c.pos.get(v); if (!c.closed && (ps === 0 || ps === c.n - 1) && junctionEnd(w, w.lines[W.line].chain, v)) { const el = W === A ? (A.b1 ?? A.hi) : (B.b0 ?? B.lo); const s = W.s as Side; const ex = W === A ? s.bx[el] : s.ax[el]; const ey = W === A ? s.by[el] : s.ay[el]; const N = W === A ? B : A; const ns = N.s as Side; const ne = W === A ? N.lo : N.hi; if (orient(ns.ax[ne], ns.ay[ne], ns.bx[ne], ns.by[ne], ex, ey) >= 0 || pixel(ns.ax[ne], ns.ay[ne], ns.bx[ne], ns.by[ne], ex, ey)) { found = 1; if (pixel(ns.ax[ne], ns.ay[ne], ns.bx[ne], ns.by[ne], ex, ey)) { outEl[k] = W === A ? el : A.hi; inEl[k] = W === A ? B.lo : el; cx[k] = ex; cy[k] = ey; continue; } outEl[k] = W === A ? el : A.hi; inEl[k] = W === A ? B.lo : el;
        // the bare line bends into the band past the vertex: the flat end meets it farther on
        let far = false; for (let z = W === A ? N.lo + 1 : N.hi - 1; (W === A ? z <= N.hi : z >= N.lo) && !far; z += W === A ? 1 : -1) if (crossAt(ex, ey, vx, vy, ns.ax[z], ns.ay[z], ns.bx[z], ns.by[z])) { far = true; if (W === A) { inEl[k] = z; extra[k] = [ex, ey]; cx[k] = CX; cy[k] = CY; } else { outEl[k] = z; extra[k] = [CX, CY]; cx[k] = ex; cy[k] = ey; } } if (far) continue;
        // the bare line's next corners lie on the flat end itself (within the rounding): the outline leaves the end there, not at the vertex
        let z0 = ne; let wx = vx; let wy = vy; for (;;) { const nxv = W === A ? ns.bx[z0] : ns.ax[z0]; const nyv = W === A ? ns.by[z0] : ns.ay[z0]; const z1 = z0 + (W === A ? 1 : -1); if (z1 < N.lo || z1 > N.hi || !pixel(ex, ey, vx, vy, nxv, nyv) || d2({ x: nxv, y: nyv }, { x: vx, y: vy }, { x: ex, y: ey }) > 0.6) break; z0 = z1; wx = nxv; wy = nyv; }
        if (z0 !== ne) { if (W === A) { inEl[k] = z0; extra[k] = [ex, ey]; cx[k] = wx; cy[k] = wy; } else { outEl[k] = z0; extra[k] = [wx, wy]; cx[k] = ex; cy[k] = ey; } continue; }
        if (W === A) { extra[k] = [ex, ey]; cx[k] = vx; cy[k] = vy; } else { extra[k] = [vx, vy]; cx[k] = ex; cy[k] = ey; } } } }
    if (found !== 1 && (globalThis as any).__corner !== undefined) { const kind = (G: Group): string => { if (G.line < 0) return 'bare'; const c = runOf(w, G.line, G.run); const q = c.pos.get(v); const e = !c.closed && (q === 0 || q === c.n - 1); return (e ? (junctionEnd(w, w.lines[G.line].chain, v) ? 'flat' : 'cap') : 'pass') + (w.lines[G.line].lane ? 'L' : 'W'); }; const a0 = A.hi; const b0 = B.lo; const ang = Math.atan2(-(a.by[a0] - a.ay[a0]) * (b.bx[b0] - b.ax[b0]) + (a.bx[a0] - a.ax[a0]) * (b.by[b0] - b.ay[b0]), (a.bx[a0] - a.ax[a0]) * (b.bx[b0] - b.ax[b0]) + (a.by[a0] - a.ay[a0]) * (b.by[b0] - b.ay[b0])) * 57.3; const key = `${kind(A)}>${kind(B)} turn ${Math.round(ang / 15) * 15} wd ${A.line < 0 || B.line < 0 ? '-' : Math.sign(w.lines[A.line].widthCm - w.lines[B.line].widthCm)} sp ${w.vout[v].length}`; (globalThis as any).__corner[key] = ((globalThis as any).__corner[key] ?? 0) + 1; }
    if (found !== 1) return no(A.line < 0 || B.line < 0 ? `corner at a bare edge (${found})` : `corner (${found})`);
  }
  const pts: number[] = [];
  for (let k = 0; k < g; k += 1) {
    const p = (k + g - 1) % g; const s = gs[k].s as Side; const i0 = inEl[p]; const i1 = outEl[k]; if (i1 < i0) return no('a side eaten');
    const ek = extra[k]; const kx = ek === null ? cx[k] : ek[0]; const ky = ek === null ? cy[k] : ek[1]; if (i0 === i1 && (kx - cx[p]) * (s.bx[i0] - s.ax[i0]) + (ky - cy[p]) * (s.by[i0] - s.ay[i0]) <= 0) return no('a side eaten');
    let x0 = cx[p]; let y0 = cy[p]; pts.push(x0, y0);
    const ps = gs[p].s as Side; const po = outEl[p]; const nk = k + 1 === g ? 0 : k + 1; const ns = gs[nk].s as Side; const no_ = inEl[k];
    for (let z = i0; z <= i1; z += 1) {
      let x1 = kx; let y1 = ky; let m: number[] | null = null; if (z < i1) { m = s.mid[z]; if (m === null) return no('a fold'); x1 = m[0]; y1 = m[1]; }
      // the other corners whose rounding cell this side runs through, between its two ends
      const C = HOT; C.length = 0; const cand = (x: number, y: number): void => { if ((x === x0 && y === y0) || (x === x1 && y === y1)) return; C.push(x, y); };
      cand(s.ax[z], s.ay[z]); cand(s.bx[z], s.by[z]); if (z > 0) { cand(s.ax[z - 1], s.ay[z - 1]); cand(s.bx[z - 1], s.by[z - 1]); } if (z + 1 < s.ax.length) { cand(s.ax[z + 1], s.ay[z + 1]); cand(s.bx[z + 1], s.by[z + 1]); }
      if (m !== null) for (let q = 2; q < m.length; q += 2) cand(m[q], m[q + 1]); if (z > i0) { const b = s.mid[z - 1] as number[]; for (let q = 0; q < b.length - 2; q += 2) cand(b[q], b[q + 1]); }
      if (z <= i0 + 1) { cand(ps.ax[po], ps.ay[po]); cand(ps.bx[po], ps.by[po]); if (po > gs[p].lo) cand(ps.bx[po - 1], ps.by[po - 1]); if (po < gs[p].hi) cand(ps.ax[po + 1], ps.ay[po + 1]); cand(cx[p], cy[p]); const al = alls[p]; if (al !== undefined) for (let q = 0; q < al.length; q += 2) cand(al[q], al[q + 1]); }
      if (z >= i1 - 1) { cand(ns.ax[no_], ns.ay[no_]); cand(ns.bx[no_], ns.by[no_]); if (no_ > gs[nk].lo) cand(ns.bx[no_ - 1], ns.by[no_ - 1]); if (no_ < gs[nk].hi) cand(ns.ax[no_ + 1], ns.ay[no_ + 1]); cand(cx[k], cy[k]); const al = alls[k]; if (al !== undefined) for (let q = 0; q < al.length; q += 2) cand(al[q], al[q + 1]); }
      if (C.length > 0) { const dx = s.bx[z] - s.ax[z]; const dy = s.by[z] - s.ay[z]; const l2 = dx * dx + dy * dy; const t0 = x0 * dx + y0 * dy; const t1 = x1 * dx + y1 * dy; let hits = 0;
        for (let q = 0; q < C.length; q += 2) { const o = dx * (C[q + 1] - s.ay[z]) - dy * (C[q] - s.ax[z]); if (o * o > 0.75 * l2) continue; const tt = C[q] * dx + C[q + 1] * dy; if (tt <= t0 || tt >= t1) continue; if (!pixel(s.ax[z], s.ay[z], s.bx[z], s.by[z], C[q], C[q + 1])) continue; C[hits] = C[q]; C[hits + 1] = C[q + 1]; hits += 2; }
        if (hits === 2) pts.push(C[0], C[1]); else if (hits > 2) { const h: [number, number][] = []; for (let q = 0; q < hits; q += 2) h.push([C[q], C[q + 1]]); h.sort((a, b) => a[0] * dx + a[1] * dy - (b[0] * dx + b[1] * dy)); for (const q of h) pts.push(q[0], q[1]); } }
      if (m !== null) { for (let q = 0; q < m.length; q += 1) pts.push(m[q]); x0 = m[m.length - 2]; y0 = m[m.length - 1]; }
    }
    if (ek !== null) for (let q = 0; q < ek.length; q += 1) pts.push(ek[q]);
  }
  const out = clean(pts); if (out === null) return no('shape');
  // simple: no two sides of it meet but neighbours
  const m = out.length; let ar = 0; for (let i = 0; i < m; i += 1) { const a = out[i]; const b = out[i + 1 === m ? 0 : i + 1]; ar += (a.x - out[0].x) * (b.y - out[0].y) - (a.y - out[0].y) * (b.x - out[0].x); } if (!(ar > 0)) return no('no area');
  { const mn: number[] = MN; const od: number[] = OD; mn.length = 0; od.length = 0; for (let i = 0; i < m; i += 1) { const a = out[i]; const b = out[i + 1 === m ? 0 : i + 1]; mn.push(a.x < b.x ? a.x : b.x); od.push(i); } od.sort((p, q) => mn[p] - mn[q]);
    for (let z = 0; z < m; z += 1) { const i0 = od[z]; const a0 = out[i0]; const b0 = out[i0 + 1 === m ? 0 : i0 + 1]; const xh = (a0.x < b0.x ? b0.x : a0.x) + 1; const yl = (a0.y < b0.y ? a0.y : b0.y) - 1; const yh = (a0.y < b0.y ? b0.y : a0.y) + 1;
      for (let u = z + 1; u < m; u += 1) { const j0 = od[u]; if (mn[j0] > xh) break; const c0 = out[j0]; const d0 = out[j0 + 1 === m ? 0 : j0 + 1]; if ((c0.y < yl && d0.y < yl) || (c0.y > yh && d0.y > yh)) continue; const i = i0 < j0 ? i0 : j0; const j = i0 < j0 ? j0 : i0; if (j === i + 1 || (i === 0 && j === m - 1)) continue; const a = out[i]; const b = out[i + 1 === m ? 0 : i + 1]; const c = out[j]; const d = out[j + 1 === m ? 0 : j + 1];
        if (j === i + 2 || (i <= 1 && j >= m - 2 + i)) { if (meets(a, b, c, d)) return no('sides meet'); continue; } if (meets(a, b, c, d) || near(a, b, c) || near(a, b, d) || near(c, d, a) || near(c, d, b)) { if (short(out, i, j)) continue; return no('sides meet'); } } } }
  // a bounding way's other stretches (past the corners) stand clear of the kerb by its half-width
  { let bx0 = Infinity; let by0 = Infinity; let bx1 = -Infinity; let by1 = -Infinity; for (const q of out) { if (q.x < bx0) bx0 = q.x; if (q.x > bx1) bx1 = q.x; if (q.y < by0) by0 = q.y; if (q.y > by1) by1 = q.y; }
    const done = new Set<number>(); for (const q of gs) { if (q.line < 0 || done.has(q.line)) continue; done.add(q.line); const L = w.lines[q.line]; const h = L.widthCm / 2 - 2.5; const h2 = h * h;
      for (let r = 0; r < L.runs.length; r += 1) { const c = runOf(w, q.line, r); const kn = c.px.length; const vs = L.runs[r]; const f0 = !c.closed && w.vfull[vs[0]] && junctionEnd(w, L.chain, vs[0]); const f1 = !c.closed && w.vfull[vs[vs.length - 1]] && junctionEnd(w, L.chain, vs[vs.length - 1]); for (let z = 0; z < c.ux.length; z += 1) { const ax = c.px[z]; const ay = c.py[z]; const e = (z + 1) % kn; const bx = c.px[e]; const by = c.py[e]; if ((ax < bx0 - h && bx < bx0 - h) || (ax > bx1 + h && bx > bx1 + h) || (ay < by0 - h && by < by0 - h) || (ay > by1 + h && by > by1 + h)) continue;
          const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy; for (let i = 0; i < m; i += 1) { const u = out[i]; let t = ((u.x - ax) * dx + (u.y - ay) * dy) / l2; if ((f0 && z === 0 && t * t * l2 < 4) || (f0 && z === 0 && t < 0) || (f1 && z === c.ux.length - 1 && (t > 1 || (1 - t) * (1 - t) * l2 < 4))) continue; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = u.x - ax - dx * t; const ey = u.y - ay - dy * t; if (ex * ex + ey * ey < h2) return no('a way reaching over its neighbour'); } } } } }
  // ways that touch the face at a corner only
  const mine = new Set<number>(); for (const k of gs) mine.add(k.line);
  for (const k of gs) for (let i = 0; i < 1; i += 1) void k;
  for (let i = 0; i < n; i += 1) { const v = O[ring[i]]; const sp = w.vout[v]; if (sp.length <= 2) continue; for (const h of sp) for (const c of w.pch[h >> 1]) { const l = w.chains[c].line; if (l < 0 || mine.has(l) || w.lines[l].widthCm <= 0) continue; if (!harmless(w, l, v) && reach(w, l, out)) return no('a way reaching through a corner'); } }
  void walks; return out;
}
/** A way that ends here on another's line and lies wholly beyond it: its flat end adds nothing on this side. */
function harmless(w: World, l: number, v: number): boolean { const L = w.lines[l]; let ends = 0; for (let r = 0; r < L.runs.length; r += 1) { const run = L.runs[r]; if (run[0] === v || run[run.length - 1] === v) ends += 1; else if (run.includes(v)) return false; } if (!(ends === 1 && junctionEnd(w, L.chain, v) && passing(w, L.chain, v))) return false;
  let r = -1; for (let q = 0; q < L.runs.length; q += 1) if (L.runs[q].includes(v)) r = q; const c = runOf(w, l, r); const at = c.pos.get(v) === 0 ? 0 : c.ux.length - 1; const X = w.vx; const Y = w.vy; const h = c.w;
  for (const s of [1, -1]) { const px = X[v] - s * c.uy[at] * h; const py = Y[v] + s * c.ux[at] * h; let inside = false; for (const g of w.vout[v]) for (const z of w.pch[g >> 1]) { const o = w.chains[z].line; if (o < 0 || o === l) continue; const wo = w.lines[o].widthCm / 2 - 2; if (wo <= 0) continue; const b = w.org[g ^ 1]; if (d2({ x: px, y: py }, { x: X[v], y: Y[v] }, { x: X[b], y: Y[b] }) < wo * wo) inside = true; } if (!inside) return false; }
  return true; }
/** The line passed through is a way with a band of its own (a bare line leaves the strip's corners on the edge itself). */
function passing(w: World, own: number, v: number): boolean { const n = new Map<number, number>(); for (const h of w.vout[v]) for (const c of w.pch[h >> 1]) if (c !== own && w.chains[c].line >= 0 && w.lines[w.chains[c].line].widthCm > 0) n.set(c, (n.get(c) ?? 0) + 1); for (const k of n.values()) if (k >= 2) return true; return false; }
function reach(w: World, l: number, ring: readonly LatticePoint[]): boolean {
  let bx0 = Infinity; let by0 = Infinity; let bx1 = -Infinity; let by1 = -Infinity; for (const q of ring) { if (q.x < bx0) bx0 = q.x; if (q.x > bx1) bx1 = q.x; if (q.y < by0) by0 = q.y; if (q.y > by1) by1 = q.y; }
  const L = w.lines[l]; const r = L.widthCm / 2; const r2 = r * r; for (const run of L.runs) for (let i = 0; i + 1 < run.length; i += 1) { const ax = w.vx[run[i]]; const ay = w.vy[run[i]]; const bx = w.vx[run[i + 1]]; const by = w.vy[run[i + 1]]; if (Math.max(ax, bx) < bx0 - r || Math.min(ax, bx) > bx1 + r || Math.max(ay, by) < by0 - r || Math.min(ay, by) > by1 + r) continue; const a = { x: ax, y: ay }; const b = { x: bx, y: by }; for (let j = 0; j < ring.length; j += 1) { const c = ring[j]; const d = ring[j + 1 === ring.length ? 0 : j + 1]; if (meets(a, b, c, d) || d2(c, a, b) < r2 || d2(d, a, b) < r2 || d2(a, c, d) < r2 || d2(b, c, d) < r2) return true; } } return false;
}
/** Are sides i and j joined by a boundary of a few centimetres (the steps of a snapped bend)? */
function short(r: readonly LatticePoint[], i: number, j: number): boolean { const m = r.length; const go = (a: number, b: number): boolean => { let s = 0; for (let k = (a + 1) % m; k !== b; k = (k + 1) % m) { const p = r[k]; const q = r[(k + 1) % m]; s += Math.abs(p.x - q.x) + Math.abs(p.y - q.y); if (s > 8) return false; } return true; }; return go(i, j) || go(j, i); }
type P = { readonly x: number; readonly y: number };
function d2(p: P, a: P, b: P): number { const dx = b.x - a.x; const dy = b.y - a.y; const l = dx * dx + dy * dy; let t = l > 0 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = p.x - a.x - dx * t; const ey = p.y - a.y - dy * t; return ex * ex + ey * ey; }
const near = (a: P, b: P, c: P): boolean => d2(c, a, b) < 0.75;
function meets(a: P, b: P, c: P, d: P): boolean { const o1 = orient(a.x, a.y, b.x, b.y, c.x, c.y); const o2 = orient(a.x, a.y, b.x, b.y, d.x, d.y); if ((o1 > 0 && o2 > 0) || (o1 < 0 && o2 < 0)) return false; const o3 = orient(c.x, c.y, d.x, d.y, a.x, a.y); const o4 = orient(c.x, c.y, d.x, d.y, b.x, b.y); if ((o3 > 0 && o4 > 0) || (o3 < 0 && o4 < 0)) return false; if (o1 === 0 && o2 === 0) return Math.max(a.x, b.x) >= Math.min(c.x, d.x) && Math.max(c.x, d.x) >= Math.min(a.x, b.x) && Math.max(a.y, b.y) >= Math.min(c.y, d.y) && Math.max(c.y, d.y) >= Math.min(a.y, b.y); return true; }
function inRing(r: readonly P[], x: number, y: number): boolean { let inn = false; for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) { const a = r[i]; const b = r[j]; if (a.y > y !== b.y > y && x < a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)) inn = !inn; } return inn; }
/** Repeats and straight-through vertices out, from the lowest-leftmost vertex. */
function clean(p: readonly number[]): LatticePoint[] | null {
  let q: LatticePoint[] = []; for (let i = 0; i < p.length; i += 2) { const l = q[q.length - 1]; if (l === undefined || l.x !== p[i] || l.y !== p[i + 1]) q.push({ x: p[i], y: p[i + 1] } as LatticePoint); } while (q.length > 1 && q[0].x === q[q.length - 1].x && q[0].y === q[q.length - 1].y) q.pop();
  for (let ch = true; ch && q.length >= 3; ) { ch = false; const o: LatticePoint[] = []; const n = q.length; for (let i = 0; i < n; i += 1) { const a = o.length > 0 ? o[o.length - 1] : q[n - 1]; const v = q[i]; const b = q[i + 1 === n ? 0 : i + 1]; if (orient(a.x, a.y, v.x, v.y, b.x, b.y) === 0) { if ((v.x - a.x) * (b.x - v.x) + (v.y - a.y) * (b.y - v.y) > 0) { ch = true; continue; } if (o.length > 0 || i > 0) { ch = true; continue; } } o.push(v); } q = o; }
  if (q.length < 3) return null; let s = 0; for (let i = 1; i < q.length; i += 1) if (q[i].y < q[s].y || (q[i].y === q[s].y && q[i].x < q[s].x)) s = i; return s === 0 ? q : q.slice(s).concat(q.slice(0, s));
}
void lineEnds;
const big = (r: LatticePoint[][]): LatticePoint[] => { let b = r[0]; let m = -Infinity; for (const q of r) { let a = 0; for (let i = 0; i < q.length; i += 1) { const u = q[i]; const v = q[(i + 1) % q.length]; a += u.x * v.y - u.y * v.x; } if (a > m) { m = a; b = q; } } return b; };
export function kerbFastOr(w: World, walks: readonly number[][]): LatticePoint[][] { return kerbFast(w, walks) ?? kerbExact2(w, walks); }
export const kerbCheck = { same: 0, off: 0, shown: 0, within2: 0, worst: 0, parts: 0 };
/** The check: every fast answer beside the exact region. */
export function kerbBoth(w: World, walks: readonly number[][]): LatticePoint[][] { const f = kerbFast(w, walks); const x = kerbExactW(w, walks); const x_ = x; if (f !== null) { const s = (r: LatticePoint[][]): string => r.map((q) => q.map((z) => `${z.x},${z.y}`).join(' ')).join('|'); if (s(f) === s(x)) kerbCheck.same += 1; else { kerbCheck.off += 1; if (f.length !== x.length) kerbCheck.parts += 1; const cm = compareRings(f[0], big(x)).cm; if (cm > kerbCheck.worst) kerbCheck.worst = cm; if (cm <= 2.3) kerbCheck.within2 += 1; else if (kerbCheck.shown < 9) { kerbCheck.shown += 1; const near_ = (q: string): string => { const [x, y] = q.split(',').map(Number); const v: string[] = []; for (const h of walks.flat()) { const i = w.org[h]; if (Math.hypot(w.vx[i] - x, w.vy[i] - y) < 900) v.push(`${w.vx[i]},${w.vy[i]}/${w.vout[i].length}`); } const r = (z: LatticePoint[][]): string => z.flat().filter((k) => Math.hypot(k.x - x, k.y - y) < 420).map((k) => `${k.x},${k.y}`).join(' '); if ((globalThis as any).__corner !== undefined) { const ls = new Set<number>(); for (const h of walks.flat()) for (const g of w.vout[w.org[h]]) for (const c of w.pch[g >> 1]) if (w.chains[c].line >= 0) ls.add(w.chains[c].line); for (const l of ls) for (const run of w.lines[l].runs) { const nr = run.filter((v0) => Math.hypot(w.vx[v0] - x, w.vy[v0] - y) < 3000).map((v0) => `${w.vx[v0]},${w.vy[v0]}`); if (nr.length > 0) console.log('  line', w.lines[l].widthCm.toFixed(0), w.lines[l].lane, nr.join(' ')); } } return `near ${q}: verts ${v.join(' ')} F: ${r(f)} X: ${r(x_)}`; }; const A = new Set(s(f).split(/[ |]/)); const B = new Set(s(x).split(/[ |]/)); if ((globalThis as any).__corner !== undefined) xbug(w, walks); console.log('OFF', cm.toFixed(1), 'rings', f.length, x.length, 'only F', [...A].filter((q) => !B.has(q)).slice(0, 6).join(' '), 'only X', [...B].filter((q) => !A.has(q)).slice(0, 8).join(' '), near_([...A].find((q) => !B.has(q)) ?? [...B].find((q) => !A.has(q)) ?? '0,0')); } } } return x; }
