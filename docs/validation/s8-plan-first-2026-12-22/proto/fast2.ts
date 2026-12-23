// The planner's inner functions on scalars and flat arrays: the package's statements in the package's order of operations, so every answer is
// the same to the last bit (checked: `bothGeo` runs each beside the original and counts differences).
import { createRng, dmath, LATTICE, type LatticePoint } from '@plat/kernel';
import { deepInterior, pickWeighted, DEEP_TREATMENTS, REACHES, localThickness, type InteriorRow } from '../../../packages/layout/src/infill/deepInterior.js';
import { BASE_GEO, type Geo } from './geo1.js';
import { orient } from './fastkerb.js';

// ---- the largest inscribed circle ---------------------------------------------------------------------------------------
let cap = 1024; let EX = new Float64Array(cap); let EY = new Float64Array(cap); let ED = new Float64Array(cap); let EE = new Float64Array(cap); let EL = new Float64Array(cap); let EN = 0;
function load(rings: readonly (readonly LatticePoint[])[]): void {
  let n = 0; for (const r of rings) n += r.length; if (n > cap) { cap = 2 * n; EX = new Float64Array(cap); EY = new Float64Array(cap); ED = new Float64Array(cap); EE = new Float64Array(cap); EL = new Float64Array(cap); }
  EN = 0; for (const r of rings) { const m = r.length; for (let i = 0; i < m; i += 1) { const a = r[i]; const b = r[i + 1 === m ? 0 : i + 1]; EX[EN] = a.x; EY[EN] = a.y; const dx = b.x - a.x; const dy = b.y - a.y; ED[EN] = dx; EE[EN] = dy; EL[EN] = dx * dx + dy * dy; EN += 1; } }
}
function sdist(px: number, py: number): number {
  let d2 = Infinity; let inside = false;
  for (let i = 0; i < EN; i += 1) {
    const ax = EX[i]; const ay = EY[i]; const dx = ED[i]; const dy = EE[i]; const l = EL[i]; const qx = px - ax; const qy = py - ay;
    let t = 0; if (l >= 1) { t = (qx * dx + qy * dy) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; }
    const ex = px - (ax + dx * t); const ey = py - (ay + dy * t); const d = ex * ex + ey * ey; if (d < d2) d2 = d;
    const by = ay + dy; if (by > py !== ay > py) { const den = -dy; const k = den >= 1 || den <= -1 ? (py - by) / den : 0; if (px < ax + dx + -dx * k) inside = !inside; }
  }
  const d = Math.sqrt(d2); return inside ? d : -d;
}
const HC = 4100; const cxs = new Float64Array(HC); const cys = new Float64Array(HC); const chs = new Float64Array(HC); const cds = new Float64Array(HC); const cms = new Float64Array(HC); const heap = new Int32Array(HC); let hn = 0;
/** each cell's edges that can still be nearest: a stretch of the pool (−1: all of them) */
const ls = new Int32Array(HC); const le = new Int32Array(HC); let pool = new Int32Array(1 << 16); let pn = 0; let dtmp = new Float64Array(1024);
const before = (a: number, b: number): boolean => cms[a] > cms[b] || (cms[a] === cms[b] && a < b);
function hpush(c: number): void { let i = hn; hn += 1; while (i > 0) { const p = (i - 1) >> 1; if (!before(c, heap[p])) break; heap[i] = heap[p]; i = p; } heap[i] = c; }
function hpop(): number { const top = heap[0]; hn -= 1; const c = heap[hn]; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= hn) break; if (k + 1 < hn && before(heap[k + 1], heap[k])) k += 1; if (!before(heap[k], c)) break; heap[i] = heap[k]; i = k; } heap[i] = c; return top; }
const SQRT2 = 1.4142135623730951;
export let TX = 0; export let TY = 0; export let cellsN = 0;
function edgeD2(i: number, px: number, py: number): number { const ax = EX[i]; const ay = EY[i]; const dx = ED[i]; const dy = EE[i]; const l = EL[i]; let t = 0; if (l >= 1) { t = ((px - ax) * dx + (py - ay) * dy) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; } const ex = px - (ax + dx * t); const ey = py - (ay + dy * t); return ex * ex + ey * ey; }
export function thickness(rings: readonly (readonly LatticePoint[])[]): number {
  TX = 0; TY = 0; const outer = rings[0]; if (outer === undefined || outer.length < 3) return 0; let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const p of outer) { if (p.x < x0) x0 = p.x; if (p.y < y0) y0 = p.y; if (p.x > x1) x1 = p.x; if (p.y > y1) y1 = p.y; }
  const w = x1 - x0; const h = y1 - y0; const size = w < h ? w : h; if (!(size > 0)) { TX = x0; TY = y0; return 0; }
  load(rings); if (EN > dtmp.length) dtmp = new Float64Array(2 * EN); let n = 0; hn = 0; pn = 0;
  const put = (x: number, y: number, f: number, d: number, s: number, e: number): void => { cxs[n] = x; cys[n] = y; chs[n] = f; cds[n] = d; cms[n] = d + f * SQRT2; ls[n] = s; le[n] = e; hpush(n); n += 1; };
  const f0 = size / 2; for (let x = x0; x < x1; x += size) for (let y = y0; y < y1; y += size) if (n < HC) put(x + f0, y + f0, f0, sdist(x + f0, y + f0), -1, 0);
  let bx = (x0 + x1) / 2; let by = (y0 + y1) / 2; let bd = sdist(bx, by);
  while (hn > 0 && n < 4000) {
    const i = hpop(); const d = cds[i]; if (d > bd) { bd = d; bx = cxs[i]; by = cys[i]; } if (cms[i] - bd <= 5) continue; const q = chs[i] / 2; const x = cxs[i]; const y = cys[i];
    // the edges any point of the cell can have nearest: within |d| + twice the cell's half-diagonal (4 steps, and a hair) of its centre
    const st = q * SQRT2; const lim = Math.abs(d) + 4 * st + 1e-3; const lim2 = lim * lim; const s = ls[i]; const e = s < 0 ? EN : le[i]; const ps = pn; if (pn + (s < 0 ? EN : e - s) > pool.length) { const z = new Int32Array(2 * pool.length + EN); z.set(pool); pool = z; }
    for (let k = s < 0 ? 0 : s; k < e; k += 1) { const c = s < 0 ? k : pool[k]; if (edgeD2(c, x, y) <= lim2) { pool[pn] = c; pn += 1; } } const pe = pn; const same = Math.abs(d) > st + 1e-3;
    for (let c = 0; c < 4; c += 1) { const cx = c & 1 ? x + q : x - q; const cy = c & 2 ? y + q : y - q; let v: number; if (same) { let d2 = Infinity; for (let k = ps; k < pe; k += 1) { const z = edgeD2(pool[k], cx, cy); if (z < d2) d2 = z; } v = Math.sqrt(d2); if (d < 0) v = -v; } else v = sdist(cx, cy); put(cx, cy, q, v, ps, pe); }
  }
  cellsN += n; TX = bx; TY = by; return bd > 0 ? 2 * bd : 0;
}
// ---- the smallest box (hull and calipers) -------------------------------------------------------------------------------
export let HX = new Float64Array(512); export let HY = new Float64Array(512); let SX = new Float64Array(512); let SY = new Float64Array(512); let KY = new Float64Array(512);
/** The hull of a ring's points in HX, HY from its lowest-leftmost corner; its size, 0 for a flat one. */
export function hullOfRing(r: readonly { x: number; y: number }[]): number {
  const n = r.length; if (n < 3) return 0; if (2 * n + 2 > HX.length) { HX = new Float64Array(4 * n); HY = new Float64Array(4 * n); SX = new Float64Array(4 * n); SY = new Float64Array(4 * n); KY = new Float64Array(4 * n); }
  const k = KY.subarray(0, n); for (let i = 0; i < n; i += 1) k[i] = (r[i].x + 8388608) * 16777216 + (r[i].y + 8388608); k.sort(); for (let i = 0; i < n; i += 1) { const q = Math.floor(k[i] / 16777216); SX[i] = q - 8388608; SY[i] = k[i] - q * 16777216 - 8388608; }
  let m = 0; for (let i = 0; i < n; i += 1) { while (m >= 2 && orient(HX[m - 2], HY[m - 2], HX[m - 1], HY[m - 1], SX[i], SY[i]) <= 0) m -= 1; HX[m] = SX[i]; HY[m] = SY[i]; m += 1; }
  const lower = m + 1; for (let i = n - 2; i >= 0; i -= 1) { while (m >= lower && orient(HX[m - 2], HY[m - 2], HX[m - 1], HY[m - 1], SX[i], SY[i]) <= 0) m -= 1; HX[m] = SX[i]; HY[m] = SY[i]; m += 1; }
  m -= 1; return m < 3 ? 0 : m;
}
/** The minor extent of the smallest box of a ring (obb's `minorCm`), 0 for a flat ring. */
export function minorOf(r: readonly { x: number; y: number }[]): number {
  const m = hullOfRing(r); if (m === 0) return 0; let s = 0; for (let i = 1; i < m; i += 1) if (HY[i] < HY[s] || (HY[i] === HY[s] && HX[i] < HX[s])) s = i;
  const X = (i: number): number => HX[(s + i) % m]; const Y = (i: number): number => HY[(s + i) % m]; let j = 1; let k = 1; let l = 1; let best = -1; let bn = Infinity; let bl = 1; let bdl = 0; let bdj = 0; let bck = 0;
  for (let i = 0; i < m; i += 1) { const ex = X(i + 1) - X(i); const ey = Y(i + 1) - Y(i); if (j < i + 1) j = i + 1; while (ex * (X(j + 1) - X(j)) + ey * (Y(j + 1) - Y(j)) > 0) j += 1; if (k < j) k = j; while (ex * (Y(k + 1) - Y(k)) - ey * (X(k + 1) - X(k)) > 0) k += 1; if (l < k) l = k; while (ex * (X(l + 1) - X(l)) + ey * (Y(l + 1) - Y(l)) < 0) l += 1;
    const dj = ex * (X(j) - X(i)) + ey * (Y(j) - Y(i)); const dl = ex * (X(l) - X(i)) + ey * (Y(l) - Y(i)); const ck = ex * (Y(k) - Y(i)) - ey * (X(k) - X(i)); const l2 = ex * ex + ey * ey; const num = (dj - dl) * ck; if (best === -1 || num * bl < bn * l2) { bn = num; bl = l2; best = i; bdl = dl; bdj = dj; bck = ck; } }
  const ex = X(best + 1) - X(best); const ey = Y(best + 1) - Y(best); const len = Math.sqrt(ex * ex + ey * ey); const wd = bdj / len - bdl / len; const h = bck / len; return wd >= h ? h : wd;
}
// ---- the judgement --------------------------------------------------------------------------------------------------------
const ATT = LATTICE.attractCm; const A2 = ATT * ATT;
type XY = { readonly x: number; readonly y: number }; type Rings = readonly (readonly LatticePoint[])[];
let LR = -1; let LE = -1; let LD = 0; let LFX = 0; let LFY = 0;
function locate(rings: Rings, px: number, py: number): void { // ladder.ts locateOnRings
  LR = -1; LE = -1; LD = Infinity; LFX = px; LFY = py;
  for (let r = 0; r < rings.length; r += 1) { const g = rings[r]; const m = g.length; for (let i = 0; i < m; i += 1) { const a = g[i]; const b = g[i + 1 === m ? 0 : i + 1]; const dx = b.x - a.x; const dy = b.y - a.y; const l = dx * dx + dy * dy; let t = l >= 1 ? ((px - a.x) * dx + (py - a.y) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const fx = a.x + dx * t; const fy = a.y + dy * t; const ex = px - fx; const ey = py - fy; const d = Math.sqrt(ex * ex + ey * ey); if (d < LD) { LD = d; LR = r; LE = i; LFX = fx; LFY = fy; } } }
}
export function insideF(rings: Rings, px: number, py: number): boolean { // sides.ts insideFace
  let inn = false; for (let r = 0; r < rings.length; r += 1) { const g = rings[r]; const m = g.length; let b = g[m - 1]; for (let i = 0; i < m; i += 1) { const a = g[i]; if (a.y > py !== b.y > py) { const den = b.y - a.y; const k = den >= 1 || den <= -1 ? (py - a.y) / den : 0; if (px < a.x + (b.x - a.x) * k) inn = !inn; } b = a; } } return inn;
}
export function clearF(rings: Rings, px: number, py: number, qx: number, qy: number, tol: number): boolean { // sides.ts segmentClear
  const dx = qx - px; const dy = qy - py; const l = Math.sqrt(dx * dx + dy * dy); if (!(l > 2 * tol)) return true;
  for (let r = 0; r < rings.length; r += 1) { const g = rings[r]; const m = g.length; let a = g[0]; for (let i = 0; i < m; i += 1) { const b = g[i + 1 === m ? 0 : i + 1]; const ex = b.x - a.x; const ey = b.y - a.y; const den = dx * ey - dy * ex; if (den >= 1 || den <= -1) { const wx = a.x - px; const wy = a.y - py; const u = (wx * dy - wy * dx) / den; if (u >= 0 && u <= 1) { const at = ((wx * ey - wy * ex) / den) * l; if (at > tol && at < l - tol) return false; } } a = b; } } return true;
}
const S2 = 1048576;
let UX = 0; let UY = 0;
function unit2(x: number, y: number): boolean { const a = x * S2; const b = y * S2; const l = Math.sqrt(a * a + b * b); if (!(l < Infinity) || !(l >= 1)) return false; UX = a / l; UY = b / l; return true; }
function cornerBelow(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, fc: number): boolean { if (!unit2(ax - bx, ay - by)) return true; const ux = UX; const uy = UY; if (!unit2(cx - bx, cy - by)) return true; return UX * uy - UY * ux >= 0 && ux * UX + uy * UY > fc; }
const RADC = 3.141592653589793 / 18000; let fcKey = -1; let fcVal = 0; const floorCos = (c: number): number => { if (c !== fcKey) { fcKey = c; fcVal = dmath.cos(c * RADC); } return fcVal; };
const rh = (v: number): number => (v < 0 ? -Math.round(-v) : Math.round(v)) + 0; const childBuf: { x: number; y: number }[] = [];
export const judge2: Geo['judge'] = (rings, chain, floor, extra = 0) => {
  const n = chain.length; const c0 = chain[0]; const cn = chain[n - 1]; locate(rings, c0.x, c0.y); const ar = LR; const ae = LE; const ad = LD; const afx = LFX; const afy = LFY; locate(rings, cn.x, cn.y); const br = LR; const be = LE; const bd = LD; const bfx = LFX; const bfy = LFY;
  if (!(ad <= ATT) || !(bd <= ATT)) return { ok: false, why: 'landing' };
  for (let i = 1; i + 1 < n; i += 1) { if (!insideF(rings, chain[i].x, chain[i].y)) return { ok: false, why: 'crossing' }; locate(rings, chain[i].x, chain[i].y); if (LD <= ATT) return { ok: false, why: 'contact' }; }
  for (let i = 0; i + 1 < n; i += 1) { const p = chain[i]; const q = chain[i + 1]; if (!clearF(rings, p.x, p.y, q.x, q.y, ATT)) return { ok: false, why: 'crossing' }; if (!insideF(rings, (p.x + q.x) / 2, (p.y + q.y) / 2)) return { ok: false, why: 'crossing' };
    const dx = q.x - p.x; const dy = q.y - p.y; const l = dx * dx + dy * dy;
    for (const g of rings) for (const v of g) { let t = l >= 1 ? ((v.x - p.x) * dx + (v.y - p.y) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = v.x - (p.x + dx * t); const ey = v.y - (p.y + dy * t); if (!(ex * ex + ey * ey <= A2)) continue; const ux = v.x - c0.x; const uy = v.y - c0.y; if (Math.sqrt(ux * ux + uy * uy) <= ATT) continue; const zx = v.x - cn.x; const zy = v.y - cn.y; if (Math.sqrt(zx * zx + zy * zy) <= ATT) continue; return { ok: false, why: 'contact' }; } }
  if (ar !== 0 && br !== 0) return { ok: false, why: 'holes' }; if (ar !== 0 || br !== 0) return { ok: true, kind: 'slit' };
  const o = rings[0]; const m = o.length; const wd: number[] = [];
  for (let s = 0; s < 2; s += 1) {
    const B = childBuf; let k = 0; const put = (x: number, y: number): void => { const rx = rh(x); const ry = rh(y); if (k > 0 && B[k - 1].x === rx && B[k - 1].y === ry) return; if (k === B.length) B.push({ x: rx, y: ry }); else { B[k].x = rx; B[k].y = ry; } k += 1; };
    for (let i = 0; i < n; i += 1) { const c = chain[s === 0 ? i : n - 1 - i]; put(c.x, c.y); }
    const fe = s === 0 ? be : ae; const te = s === 0 ? ae : be; const fx = s === 0 ? bfx : afx; const fy = s === 0 ? bfy : afy; const tx = s === 0 ? afx : bfx; const ty = s === 0 ? afy : bfy; let skip = false;
    if (fe === te) { const e = o[fe]; const a = Math.sqrt((tx - e.x) * (tx - e.x) + (ty - e.y) * (ty - e.y)); const b = Math.sqrt((fx - e.x) * (fx - e.x) + (fy - e.y) * (fy - e.y)); skip = a > b; }
    if (!skip) { let i = (fe + 1) % m; for (let z = 0; z <= m; z += 1) { put(o[i].x, o[i].y); if (i === te) break; i = i + 1 === m ? 0 : i + 1; } }
    const keep = B.splice(k); const w = minorOf(B); for (const z of keep) B.push(z); if (!(w > 0)) return { ok: false, why: 'width' }; if (!(w >= floor.minWidthCm + extra)) return { ok: false, why: 'width' }; wd.push(w);
  }
  const fc = floorCos(floor.minAngleCdeg);
  for (let s = 0; s < 2; s += 1) { const e = s === 0 ? c0 : cn; const q = s === 0 ? chain[1] : chain[n - 2]; const ed = s === 0 ? ae : be; let base: LatticePoint | null = null; for (let i = 0; i < m; i += 1) if (o[i].x === e.x && o[i].y === e.y) { const a = o[(i + m - 1) % m]; const b = o[(i + 1) % m]; if (a.x === b.x && a.y === b.y) { base = a; break; } }
    if (base !== null) { if (cornerBelow(base.x, base.y, e.x, e.y, q.x, q.y, fc) || cornerBelow(q.x, q.y, e.x, e.y, base.x, base.y, fc)) return { ok: false, why: 'angle' }; }
    else { const u = o[ed]; const v = o[(ed + 1) % m]; let dx = 1; let dy = 0; if (unit2(v.x - u.x, v.y - u.y)) { dx = UX; dy = UY; } if (cornerBelow(e.x + dx * -100, e.y + dy * -100, e.x, e.y, q.x, q.y, fc) || cornerBelow(q.x, q.y, e.x, e.y, e.x + dx * 100, e.y + dy * 100, fc)) return { ok: false, why: 'angle' }; } }
  for (let i = 1; i + 1 < n; i += 1) { const a = chain[i - 1]; const b = chain[i]; const c = chain[i + 1]; if (cornerBelow(a.x, a.y, b.x, b.y, c.x, c.y, fc) || cornerBelow(c.x, c.y, b.x, b.y, a.x, a.y, fc)) return { ok: false, why: 'angle' }; }
  return { ok: true, kind: 'split', widths: [wd[0], wd[1]] };
};
// ---- the needle's cheap pre-test ----------------------------------------------------------------------------------------------
const SIN15 = dmath.sin(1500 * RADC); const SIN15_2 = SIN15 * SIN15;
const nd2 = (qx: number, qy: number, ax: number, ay: number, bx: number, by: number): number => { const dx = bx - ax; const dy = by - ay; const l = dx * dx + dy * dy; let t = l >= 1 ? ((qx - ax) * dx + (qy - ay) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = qx - (ax + dx * t); const ey = qy - (ay + dy * t); return ex * ex + ey * ey; };
export const needleSuspect2: Geo['needleSuspect'] = (rings, chain, reach) => {
  const n = chain.length; const r2 = reach * reach; let bx0 = Infinity; let by0 = Infinity; let bx1 = -Infinity; let by1 = -Infinity; for (const c of chain) { if (c.x < bx0) bx0 = c.x; if (c.x > bx1) bx1 = c.x; if (c.y < by0) by0 = c.y; if (c.y > by1) by1 = c.y; } bx0 -= reach; by0 -= reach; bx1 += reach; by1 += reach;
  const on = (x: number, y: number): boolean => { for (let j = 0; j + 1 < n; j += 1) if (nd2(x, y, chain[j].x, chain[j].y, chain[j + 1].x, chain[j + 1].y) <= 4) return true; return false; };
  for (const g of rings) { const m = g.length; for (let i = 0; i < m; i += 1) { const a = g[i]; const b = g[i + 1 === m ? 0 : i + 1]; if ((a.x < bx0 && b.x < bx0) || (a.x > bx1 && b.x > bx1) || (a.y < by0 && b.y < by0) || (a.y > by1 && b.y > by1)) continue; if (!unit2(b.x - a.x, b.y - a.y)) continue; const ex = UX; const ey = UY; let tested = false;
    for (let j = 0; j + 1 < n; j += 1) { const p = chain[j]; const q = chain[j + 1]; if (!unit2(q.x - p.x, q.y - p.y)) continue; const sn = ex * UY - ey * UX; if (!(sn * sn < SIN15_2)) continue;
      const o1 = orient(a.x, a.y, b.x, b.y, p.x, p.y); const o2 = orient(a.x, a.y, b.x, b.y, q.x, q.y); const o3 = orient(p.x, p.y, q.x, q.y, a.x, a.y); const o4 = orient(p.x, p.y, q.x, q.y, b.x, b.y);
      if ((((o1 >= 0 && o2 <= 0) || (o1 <= 0 && o2 >= 0)) && ((o3 >= 0 && o4 <= 0) || (o3 <= 0 && o4 >= 0))) || nd2(a.x, a.y, p.x, p.y, q.x, q.y) < r2 || nd2(b.x, b.y, p.x, p.y, q.x, q.y) < r2 || nd2(p.x, p.y, a.x, a.y, b.x, b.y) < r2 || nd2(q.x, q.y, a.x, a.y, b.x, b.y) < r2) { if (!tested) { tested = true; if (on(a.x, a.y) && on(b.x, b.y)) break; } return true; } } } }
  return false;
};
export const deep2: Geo['deep'] = (block, row: InteriorRow, stream) => {
  const th = thickness(block.rings); const centre = { x: TX, y: TY }; if (!(th > row.deepFactor * row.plotDepthCm)) return { depthClass: 'standard', interior: 'plots', reach: 'open', thicknessCm: th, centre, uniforms: null };
  const u1 = stream.float01(); const u2 = stream.float01(); const t = pickWeighted(row.shares, u1); const interior = t < 0 ? 'court' : DEEP_TREATMENTS[t]; const r = pickWeighted(row.reach, u2); return { depthClass: 'deep', interior, reach: interior === 'back_lane' || interior === 'through_alley' || r < 0 ? 'open' : REACHES[r], thicknessCm: th, centre, uniforms: [u1, u2] };
};
export const seed2: Geo['seed'] = (r) => { if (r.length === 0) return null; const t = thickness(r); return t > 0 ? ({ x: Math.round(TX), y: Math.round(TY) } as LatticePoint) : null; };
export const bothStats: Record<string, [number, number]> = {};
/** Every function of `f` beside the reference's, the answers compared as text. */
export function bothGeo(f: Geo, ref: Geo = BASE_GEO): Geo { const out: Record<string, unknown> = {}; for (const k of Object.keys(ref) as (keyof Geo)[]) { const a = f[k] as (...x: unknown[]) => unknown; const b = ref[k] as (...x: unknown[]) => unknown; if (a === b || k === 'kerb' || k === 'deep') { out[k] = a; continue; } out[k] = (...x: unknown[]): unknown => { const own = (z: unknown[]): unknown[] => (k === 'planCut' ? [z[0], z[1], { ...(z[2] as object), rng: createRng() }, z[3]] : z); const p = a(...own(x)); const q = b(...own(x)); const s = (bothStats[k] ??= [0, 0]); if (JSON.stringify(p) === JSON.stringify(q)) s[0] += 1; else { s[1] += 1; if (s[1] < 3) console.log('GEO', k, JSON.stringify(p)?.slice(0, 300), JSON.stringify(q)?.slice(0, 300)); } return q; }; } return out as unknown as Geo; }
void localThickness; void deepInterior;
