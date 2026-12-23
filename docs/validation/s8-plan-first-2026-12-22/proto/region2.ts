// kerbExact.ts's exactRegion on flat arrays: the same arrangement (every original segment through the rounding cells of all corners and
// crossings), the same kept region, the same rings — without a map of strings or an object per piece. Used where the short road edge
// gives no answer; held equal to exactRegion by the check runs.
import { type LatticePoint } from '@plat/kernel';
import { dropStraight, compareRings, simpleLoops, canonicalRing, type Ring } from '../../../packages/kernel/src/arr/winding.js';
import { unspiked } from '../../../packages/kernel/src/arr/kerb.js';
import { crossAt, CX, CY, orient, pixel } from './fastkerb.js';

let N = 0; let cap = 4096;
let AX = new Float64Array(cap); let AY = new Float64Array(cap); let BX = new Float64Array(cap); let BY = new Float64Array(cap); let OP = new Uint8Array(cap);
export function segReset(): void { N = 0; }
export function seg(ax: number, ay: number, bx: number, by: number, op: number): void {
  if (ax === bx && ay === by) return; if (N === cap) { const g = (a: Float64Array): Float64Array => { const b = new Float64Array(2 * cap); b.set(a); return b; }; AX = g(AX); AY = g(AY); BX = g(BX); BY = g(BY); const o = new Uint8Array(2 * cap); o.set(OP); OP = o; cap *= 2; }
  AX[N] = ax; AY[N] = ay; BX[N] = bx; BY[N] = by; OP[N] = op; N += 1;
}
const SP = 8388608; const ST = 16777216; const key = (x: number, y: number): number => (x + SP) * ST + (y + SP);
export function region2(): LatticePoint[][] {
  const n = N; const hs: number[] = []; for (let i = 0; i < n; i += 1) hs.push(key(AX[i], AY[i]), key(BX[i], BY[i]));
  const order = new Int32Array(n); for (let i = 0; i < n; i += 1) order[i] = i; const mn = new Float64Array(n); for (let i = 0; i < n; i += 1) mn[i] = Math.min(AX[i], BX[i]); order.sort((a, b) => mn[a] - mn[b]);
  for (let k = 0; k < n; k += 1) { const s = order[k]; const ax = AX[s]; const ay = AY[s]; const bx = BX[s]; const by = BY[s]; const x1 = ax > bx ? ax : bx; const y0 = ay < by ? ay : by; const y1 = ay < by ? by : ay;
    for (let m = k + 1; m < n; m += 1) { const u = order[m]; if (mn[u] > x1) break; const c = AY[u]; const d = BY[u]; if ((c < y0 && d < y0) || (c > y1 && d > y1)) continue; if (crossAt(ax, ay, bx, by, AX[u], c, BX[u], d)) hs.push(key(CX, CY)); } }
  const sorted = Float64Array.from(hs).sort(); let H = 0; for (let i = 0; i < sorted.length; i += 1) if (i === 0 || sorted[i] !== sorted[i - 1]) { sorted[H] = sorted[i]; H += 1; }
  const hx = new Float64Array(H); const hy = new Float64Array(H); for (let i = 0; i < H; i += 1) { const q = Math.floor(sorted[i] / ST); hx[i] = q - SP; hy[i] = sorted[i] - q * ST - SP; }
  const low = (x: number): number => { let lo = 0; let hi = H; while (lo < hi) { const m = (lo + hi) >> 1; if (hx[m] < x) lo = m + 1; else hi = m; } return lo; };
  // pieces between corner ids, the lattice-lower end first; windings summed
  const sum = new Map<number, number>(); const pa: number[] = []; const pb: number[] = []; const c0: number[] = []; const c1: number[] = [];
  const add = (a: number, b: number, op: number): void => { const f = hy[a] < hy[b] || (hy[a] === hy[b] && hx[a] < hx[b]); const p = f ? a : b; const q = f ? b : a; const k = p * H + q; let e = sum.get(k); if (e === undefined) { e = pa.length; sum.set(k, e); pa.push(p); pb.push(q); c0.push(0); c1.push(0); } if (op === 0) c0[e] += f ? 1 : -1; else c1[e] += f ? 1 : -1; };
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
  let m = 0; for (let e = 0; e < pa.length; e += 1) if (c0[e] !== 0 || c1[e] !== 0) { pa[m] = pa[e]; pb[m] = pb[e]; c0[m] = c0[e]; c1[m] = c1[e]; m += 1; } if (m === 0) return [];
  const org = new Int32Array(2 * m); for (let e = 0; e < m; e += 1) { org[2 * e] = pa[e]; org[2 * e + 1] = pb[e]; }
  const head = new Int32Array(H + 1); for (let h = 0; h < 2 * m; h += 1) head[org[h] + 1] += 1; for (let i = 0; i < H; i += 1) head[i + 1] += head[i]; const fill = head.slice(); const list = new Int32Array(2 * m); for (let h = 0; h < 2 * m; h += 1) { list[fill[org[h]]] = h; fill[org[h]] += 1; }
  const DX = new Float64Array(2 * m); const DY = new Float64Array(2 * m); const half = new Uint8Array(2 * m); for (let h = 0; h < 2 * m; h += 1) { DX[h] = hx[org[h ^ 1]] - hx[org[h]]; DY[h] = hy[org[h ^ 1]] - hy[org[h]]; half[h] = DY[h] > 0 || (DY[h] === 0 && DX[h] > 0) ? 0 : 1; }
  const nxt = new Int32Array(2 * m);
  for (let v = 0; v < H; v += 1) { const s = head[v]; const e = head[v + 1]; for (let i = s + 1; i < e; i += 1) { const h = list[i]; let j = i; while (j > s) { const g = list[j - 1]; const lt = half[h] !== half[g] ? half[h] < half[g] : DX[h] * DY[g] - DY[h] * DX[g] > 0; if (!lt) break; list[j] = g; j -= 1; } list[j] = h; } for (let i = s; i < e; i += 1) nxt[list[i] ^ 1] = list[i === s ? e - 1 : i - 1]; }
  // the cycles' windings: one ray a connected part, then across the edges
  const cyc = new Int32Array(2 * m).fill(-1); const starts: number[] = []; for (let h0 = 0; h0 < 2 * m; h0 += 1) { if (cyc[h0] >= 0) continue; const id = starts.length; starts.push(h0); let h = h0; do { cyc[h] = id; h = nxt[h]; } while (h !== h0); }
  const C = starts.length; const w0 = new Int32Array(C); const w1 = new Int32Array(C); const done = new Uint8Array(C); const stack: number[] = [];
  for (let c = 0; c < C; c += 1) {
    if (done[c] === 1) continue; const h = starts[c]; const a = org[h]; const b = org[h ^ 1]; const mx = hx[a] + hx[b]; const my = hy[a] + hy[b]; let r0 = 0; let r1 = 0;
    for (let i = 0; i < m; i += 1) { if (i === h >> 1) continue; const p = pa[i]; const q = pb[i]; const py = 2 * hy[p]; const qy = 2 * hy[q]; if (py <= my && my < qy) { if (orient(2 * hx[p], py, 2 * hx[q], qy, mx, my) > 0) { r0 += c0[i]; r1 += c1[i]; } } else if (qy <= my && my < py && orient(2 * hx[p], py, 2 * hx[q], qy, mx, my) < 0) { r0 -= c0[i]; r1 -= c1[i]; } }
    const sg = (h & 1) === 0 ? 1 : -1; if (hy[b] > hy[a] || (hy[b] === hy[a] && hx[b] < hx[a])) { r0 += sg * c0[h >> 1]; r1 += sg * c1[h >> 1]; }
    w0[c] = r0; w1[c] = r1; done[c] = 1; stack.push(c); while (stack.length > 0) { const z = stack.pop() as number; const s0 = starts[z]; let g = s0; do { const o = cyc[g ^ 1]; if (done[o] === 0) { const sgn = (g & 1) === 0 ? 1 : -1; w0[o] = w0[z] - sgn * c0[g >> 1]; w1[o] = w1[z] - sgn * c1[g >> 1]; done[o] = 1; stack.push(o); } g = nxt[g]; } while (g !== s0); }
  }
  const kept = (h: number): boolean => w0[cyc[h]] !== 0 && w1[cyc[h]] === 0; const bnd = (h: number): boolean => kept(h) && !kept(h ^ 1);
  const B: number[] = []; for (let h = 0; h < 2 * m; h += 1) if (bnd(h)) B.push(h); const od = (u: number, v: number): number => hy[org[u]] - hy[org[v]] || hx[org[u]] - hx[org[v]] || hy[org[u ^ 1]] - hy[org[v ^ 1]] || hx[org[u ^ 1]] - hx[org[v ^ 1]]; B.sort(od);
  const lv = new Uint8Array(H); for (const h of B) if (lv[org[h]] < 2) lv[org[h]] += 1; const touch = new Set<number>(); for (let v = 0; v < H; v += 1) if (lv[v] > 1) touch.add(key(hx[v], hy[v]));
  const seen = new Uint8Array(2 * m); const rings: Ring[] = [];
  for (const h0 of B) { if (seen[h0] === 1) continue; const vs: number[] = []; let h = h0; do { seen[h] = 1; vs.push(org[h]); let g = nxt[h]; while (!bnd(g)) g = nxt[g ^ 1]; h = g; } while (h !== h0);
    for (const loop of simpleLoops(vs)) { const r = dropStraight(loop.map((v) => ({ x: hx[v], y: hy[v] }) as LatticePoint), (q) => touch.has(key(q.x, q.y))); if (r.length < 3 || ar2(r) === 0) continue; rings.push(canonicalRing(r)); } }
  return rings.map(unspiked).filter((q) => q.length >= 3 && ar2(q) !== 0).sort(compareRings) as LatticePoint[][];
}
export function ar2(r: readonly { x: number; y: number }[]): number { let a = 0; const o = r[0]; for (let i = 1; i + 1 < r.length; i += 1) a += (r[i].x - o.x) * (r[i + 1].y - o.y) - (r[i].y - o.y) * (r[i + 1].x - o.x); return a; }
