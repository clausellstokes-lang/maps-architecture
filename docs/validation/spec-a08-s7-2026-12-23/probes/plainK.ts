/* eslint-disable */
// A region cut in ONE exact pass on plain integer coordinates (prototype, child FA; Q129) — child EY's engine
// (docs/validation/s8-plan-first-2026-12-22/proto/region2.ts, itself arr/kerbExact.ts's exactRegion on flat arrays): one
// arrangement of every input segment, each crossing rounded once, every segment through the rounding cells it meets, the
// windings summed. No arena, no insertion, no attraction: a vertex is an input vertex or one rounded crossing.
import type { LatticePoint } from '../types/index.js';
import { canonicalRing, compareRings, dropStraight, simpleLoops, type Ring } from './winding.js';

const rh = (v: number): number => (v < 0 ? -Math.round(-v) : Math.round(v)) + 0;
const orient = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
function pixel(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): boolean { // does a-b meet the rounding cell of c (exact on doubled coordinates)
  let lo = 0; let ld = 1; let lc = true; let hi = 1; let hd = 1; let hc = true;
  for (let k = 0; k < 2; k += 1) { const A = 2 * (k === 0 ? ax : ay); const B = 2 * (k === 0 ? bx : by); const C = 2 * (k === 0 ? cx : cy); const li = C > 0; const hiI = C < 0; const d = B - A;
    if (d === 0) { if (!((li ? C - 1 <= A : C - 1 < A) && (hiI ? A <= C + 1 : A < C + 1))) return false; continue; }
    const ln = d > 0 ? C - 1 - A : A - C - 1; const hn = d > 0 ? C + 1 - A : A - C + 1; const dd = d > 0 ? d : -d; const lcl = d > 0 ? li : hiI; const hcl = d > 0 ? hiI : li;
    const a = ln * ld - lo * dd; if (a > 0 || (a === 0 && !lcl)) { lo = ln; ld = dd; lc = lcl; } const b = hn * hd - hi * dd; if (b < 0 || (b === 0 && !hcl)) { hi = hn; hd = dd; hc = hcl; } }
  const z = lo * hd - hi * ld; return z < 0 || (z === 0 && lc && hc);
}
let CX = 0;
let CY = 0;
function crossAt(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const o1 = orient(ax, ay, bx, by, cx, cy); const o2 = orient(ax, ay, bx, by, dx, dy); if (!((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))) return false;
  const o3 = orient(cx, cy, dx, dy, ax, ay); const o4 = orient(cx, cy, dx, dy, bx, by); if (!((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return false;
  const t = o3 / (o3 - o4); let x = ax + t * (bx - ax); let y = ay + t * (by - ay);
  // a double decides unless it stands within 1e-6 of a half: then exactly
  const fx = Math.abs(Math.abs(x - Math.trunc(x)) - 0.5); const fy = Math.abs(Math.abs(y - Math.trunc(y)) - 0.5);
  if (fx < 1e-6 || fy < 1e-6) { const D = BigInt(o3 - o4); const q = (a: number, d: number): number => { let N = BigInt(a) * D + BigInt(o3) * BigInt(d); let E = D; if (E < 0n) { N = -N; E = -E; } const neg = N < 0n; if (neg) N = -N; const k = Number((2n * N + E) / (2n * E)); return neg ? -k : k; }; x = q(ax, bx - ax); y = q(ay, by - ay); CX = x + 0; CY = y + 0; return true; }
  CX = rh(x); CY = rh(y); return true;
}
let N = 0; let cap = 4096;
let AX = new Float64Array(cap); let AY = new Float64Array(cap); let BX = new Float64Array(cap); let BY = new Float64Array(cap); let OP = new Int32Array(cap);
function segReset(): void { N = 0; }
function seg(ax: number, ay: number, bx: number, by: number, op: number): void {
  if (ax === bx && ay === by) return; if (N === cap) { const g = (a: Float64Array): Float64Array => { const b = new Float64Array(2 * cap); b.set(a); return b; }; AX = g(AX); AY = g(AY); BX = g(BX); BY = g(BY); const o = new Int32Array(2 * cap); o.set(OP); OP = o; cap *= 2; }
  AX[N] = ax; AY[N] = ay; BX[N] = bx; BY[N] = by; OP[N] = op; N += 1;
}
const SP = 8388608; const ST = 16777216; const key = (x: number, y: number): number => (x + SP) * ST + (y + SP);
function regionK(keeps: ((w: readonly number[]) => boolean)[], k: number): LatticePoint[][][] {
  const n = N; const hs: number[] = []; for (let i = 0; i < n; i += 1) hs.push(key(AX[i], AY[i]), key(BX[i], BY[i]));
  const order = new Int32Array(n); for (let i = 0; i < n; i += 1) order[i] = i; const mn = new Float64Array(n); for (let i = 0; i < n; i += 1) mn[i] = Math.min(AX[i], BX[i]); order.sort((a, b) => mn[a] - mn[b]);
  for (let k = 0; k < n; k += 1) { const s = order[k]; const ax = AX[s]; const ay = AY[s]; const bx = BX[s]; const by = BY[s]; const x1 = ax > bx ? ax : bx; const y0 = ay < by ? ay : by; const y1 = ay < by ? by : ay;
    for (let m = k + 1; m < n; m += 1) { const u = order[m]; if (mn[u] > x1) break; const c = AY[u]; const d = BY[u]; if ((c < y0 && d < y0) || (c > y1 && d > y1)) continue; if (crossAt(ax, ay, bx, by, AX[u], c, BX[u], d)) hs.push(key(CX, CY)); } }
  const sorted = Float64Array.from(hs).sort(); let H = 0; for (let i = 0; i < sorted.length; i += 1) if (i === 0 || sorted[i] !== sorted[i - 1]) { sorted[H] = sorted[i]; H += 1; }
  const hx = new Float64Array(H); const hy = new Float64Array(H); for (let i = 0; i < H; i += 1) { const q = Math.floor(sorted[i] / ST); hx[i] = q - SP; hy[i] = sorted[i] - q * ST - SP; }
  const low = (x: number): number => { let lo = 0; let hi = H; while (lo < hi) { const m = (lo + hi) >> 1; if (hx[m] < x) lo = m + 1; else hi = m; } return lo; };
  // pieces between corner ids, the lattice-lower end first; windings summed
  const sum = new Map<number, number>(); const pa: number[] = []; const pb: number[] = []; const cc: number[] = [];
  const add = (a: number, b: number, op: number): void => { const f = hy[a] < hy[b] || (hy[a] === hy[b] && hx[a] < hx[b]); const p = f ? a : b; const q = f ? b : a; const kk = p * H + q; let e = sum.get(kk); if (e === undefined) { e = pa.length; sum.set(kk, e); pa.push(p); pb.push(q); for (let j = 0; j < k; j += 1) cc.push(0); } cc[e * k + op] += f ? 1 : -1; };
  const met: number[] = []; const mt: number[] = [];
  for (let s = 0; s < n; s += 1) {
    const ax = AX[s]; const ay = AY[s]; const bx = BX[s]; const by = BY[s]; const dx = bx - ax; const dy = by - ay; const lim = 0.75 * (dx * dx + dy * dy); const x1 = Math.max(ax, bx) + 1; const y0 = Math.min(ay, by) - 1; const y1 = Math.max(ay, by) + 1; met.length = 0; mt.length = 0;
    for (let i = low(Math.min(ax, bx) - 1); i < H && hx[i] <= x1; i += 1) { const y = hy[i]; if (y < y0 || y > y1) continue; const o = dx * (y - ay) - dy * (hx[i] - ax); if (o * o > lim) continue; if (!pixel(ax, ay, bx, by, hx[i], y)) continue; const t = hx[i] * dx + y * dy; let j = met.length; met.push(i); mt.push(t); while (j > 0 && mt[j - 1] > t) { mt[j] = mt[j - 1]; met[j] = met[j - 1]; j -= 1; } mt[j] = t; met[j] = i; }
    for (let i = 0; i + 1 < met.length; i += 1) {
      const a = met[i]; const b = met[i + 1]; const ex = hx[b] - hx[a]; const ey = hy[b] - hy[a];
      if (Math.abs(ex) <= 1 && Math.abs(ey) <= 1) { add(a, b, OP[s]); continue; }
      let prev = a; const inner: number[] = []; const lx = Math.min(hx[a], hx[b]); const ux = Math.max(hx[a], hx[b]); const ly = Math.min(hy[a], hy[b]); const uy = Math.max(hy[a], hy[b]);
      for (let q = low(lx); q < H && hx[q] <= ux; q += 1) { if (q === a || q === b) continue; const y = hy[q]; if (y < ly || y > uy) continue; if (ex * (y - hy[a]) - ey * (hx[q] - hx[a]) !== 0) continue; inner.push(q); }
      if (inner.length > 1) inner.sort((u, v) => (hx[u] - hx[v]) * ex + (hy[u] - hy[v]) * ey); for (const q of inner) { add(prev, q, OP[s]); prev = q; } add(prev, b, OP[s]);
    }
  }
  // the pieces that carry a winding
  let m = 0; for (let e = 0; e < pa.length; e += 1) { let nz = false; for (let j = 0; j < k; j += 1) if (cc[e * k + j] !== 0) nz = true; if (nz) { pa[m] = pa[e]; pb[m] = pb[e]; for (let j = 0; j < k; j += 1) cc[m * k + j] = cc[e * k + j]; m += 1; } } if (m === 0) return keeps.map(() => []);
  const org = new Int32Array(2 * m); for (let e = 0; e < m; e += 1) { org[2 * e] = pa[e]; org[2 * e + 1] = pb[e]; }
  const head = new Int32Array(H + 1); for (let h = 0; h < 2 * m; h += 1) head[org[h] + 1] += 1; for (let i = 0; i < H; i += 1) head[i + 1] += head[i]; const fill = head.slice(); const list = new Int32Array(2 * m); for (let h = 0; h < 2 * m; h += 1) { list[fill[org[h]]] = h; fill[org[h]] += 1; }
  const DX = new Float64Array(2 * m); const DY = new Float64Array(2 * m); const half = new Uint8Array(2 * m); for (let h = 0; h < 2 * m; h += 1) { DX[h] = hx[org[h ^ 1]] - hx[org[h]]; DY[h] = hy[org[h ^ 1]] - hy[org[h]]; half[h] = DY[h] > 0 || (DY[h] === 0 && DX[h] > 0) ? 0 : 1; }
  const nxt = new Int32Array(2 * m);
  for (let v = 0; v < H; v += 1) { const s = head[v]; const e = head[v + 1]; for (let i = s + 1; i < e; i += 1) { const h = list[i]; let j = i; while (j > s) { const g = list[j - 1]; const lt = half[h] !== half[g] ? half[h] < half[g] : DX[h] * DY[g] - DY[h] * DX[g] > 0; if (!lt) break; list[j] = g; j -= 1; } list[j] = h; } for (let i = s; i < e; i += 1) nxt[list[i] ^ 1] = list[i === s ? e - 1 : i - 1]; }
  // the cycles' windings: one ray a connected part, then across the edges
  const cyc = new Int32Array(2 * m).fill(-1); const starts: number[] = []; for (let h0 = 0; h0 < 2 * m; h0 += 1) { if (cyc[h0] >= 0) continue; const id = starts.length; starts.push(h0); let h = h0; do { cyc[h] = id; h = nxt[h]; } while (h !== h0); }
  const C = starts.length; const W = new Int32Array(C * k); const done = new Uint8Array(C); const stack: number[] = [];
  for (let c = 0; c < C; c += 1) { if (done[c] === 1) continue; const h = starts[c]; const a = org[h]; const b = org[h ^ 1]; const mx = hx[a] + hx[b]; const my = hy[a] + hy[b];
    for (let i = 0; i < m; i += 1) { if (i === h >> 1) continue; const p = pa[i]; const q = pb[i]; const py = 2 * hy[p]; const qy = 2 * hy[q]; let sg = 0; if (py <= my && my < qy) { if (orient(2 * hx[p], py, 2 * hx[q], qy, mx, my) > 0) sg = 1; } else if (qy <= my && my < py && orient(2 * hx[p], py, 2 * hx[q], qy, mx, my) < 0) sg = -1; if (sg !== 0) for (let j = 0; j < k; j += 1) W[c * k + j] += sg * cc[i * k + j]; }
    if (hy[b] > hy[a] || (hy[b] === hy[a] && hx[b] < hx[a])) { const sg = (h & 1) === 0 ? 1 : -1; for (let j = 0; j < k; j += 1) W[c * k + j] += sg * cc[(h >> 1) * k + j]; }
    done[c] = 1; stack.push(c); while (stack.length > 0) { const z = stack.pop() as number; const s0 = starts[z]; let g = s0; do { const o = cyc[g ^ 1]; if (done[o] === 0) { const sgn = (g & 1) === 0 ? 1 : -1; for (let j = 0; j < k; j += 1) W[o * k + j] = W[z * k + j] - sgn * cc[(g >> 1) * k + j]; done[o] = 1; stack.push(o); } g = nxt[g]; } while (g !== s0); }
  }
  const out: LatticePoint[][][] = []; for (const keep of keeps) { const kc = new Uint8Array(C); for (let c = 0; c < C; c += 1) kc[c] = keep(Array.from(W.subarray(c * k, c * k + k))) ? 1 : 0; const kept = (h: number): boolean => kc[cyc[h]] === 1; const bnd = (h: number): boolean => kept(h) && !kept(h ^ 1);
  const B: number[] = []; for (let h = 0; h < 2 * m; h += 1) if (bnd(h)) B.push(h); const od = (u: number, v: number): number => hy[org[u]] - hy[org[v]] || hx[org[u]] - hx[org[v]] || hy[org[u ^ 1]] - hy[org[v ^ 1]] || hx[org[u ^ 1]] - hx[org[v ^ 1]]; B.sort(od);
  const lv = new Uint8Array(H); for (const h of B) if (lv[org[h]] < 2) lv[org[h]] += 1; const touch = new Set<number>(); for (let v = 0; v < H; v += 1) if (lv[v] > 1 || head[v + 1] - head[v] > 2) touch.add(key(hx[v], hy[v]));
  const seen = new Uint8Array(2 * m); const rings: Ring[] = [];
  for (const h0 of B) { if (seen[h0] === 1) continue; const vs: number[] = []; let h = h0; do { seen[h] = 1; vs.push(org[h]); let g = nxt[h]; while (!bnd(g)) g = nxt[g ^ 1]; h = g; } while (h !== h0);
    for (const loop of simpleLoops(vs)) { const r = dropStraight(loop.map((v) => ({ x: hx[v], y: hy[v] }) as LatticePoint), (q) => touch.has(key(q.x, q.y))); if (r.length < 3 || ar2(r) === 0) continue; rings.push(canonicalRing(r)); } }
  out.push(rings.map(unspiked).filter((q) => q.length >= 3 && ar2(q) !== 0).sort(compareRings) as LatticePoint[][]); }
  return out;
}
function ar2(r: readonly { x: number; y: number }[]): number { let a = 0; const o = r[0]; for (let i = 1; i + 1 < r.length; i += 1) a += (r[i].x - o.x) * (r[i + 1].y - o.y) - (r[i].y - o.y) * (r[i + 1].x - o.x); return a; }

function unspiked(ring: Ring): Ring {
  let pts = ring.slice();
  for (let changed = true; changed && pts.length >= 3; ) {
    changed = false;
    for (let i = 0; i < pts.length; i += 1) {
      const a = pts[(i + pts.length - 1) % pts.length];
      const v = pts[i];
      const b = pts[(i + 1) % pts.length];
      if (orient(a.x, a.y, v.x, v.y, b.x, b.y) === 0 && (v.x - a.x) * (b.x - v.x) + (v.y - a.y) * (b.y - v.y) < 0) {
        pts = [...pts.slice(0, i), ...pts.slice(i + 1)];
        changed = true;
        break;
      }
    }
  }
  return pts.length < 3 ? pts : canonicalRing(pts);
}


export function plainRegionsBy(operands: readonly (readonly (readonly LatticePoint[])[])[], keeps: ((w: readonly number[]) => boolean)[]): Ring[][] {
  segReset(); operands.forEach((set, op) => { for (const r of set) for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[i + 1 === r.length ? 0 : i + 1]; seg(a.x, a.y, b.x, b.y, op); } }); if (N === 0) return keeps.map(() => []);
  return regionK(keeps, operands.length) as Ring[][];
}
