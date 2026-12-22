/* eslint-disable */
// PROBE ONLY (spec seat ER): shapes for B2, switched by globalThis.__b2 = { shape, thr, stats, cap }.
import { LATTICE, orient2d } from '../num/index.js';
type P = { x: number; y: number };
export interface FaceRec { f: number; loops: number[][]; a2: number; per: number; nb: Map<number, number> }
export function facesOf(ov: any, labels: any): Map<number, FaceRec> {
  const p = ov.plat, O = p.halfEdges.origin, X = p.vertices.x, Y = p.vertices.y, N = p.halfEdges.next, faceOf = labels.faceOf;
  const seen = new Uint8Array(faceOf.length); const out = new Map<number, FaceRec>();
  for (let h = 0; h < faceOf.length; h++) { const f = faceOf[h]; if (f < 0 || seen[h]) continue;
    let r = out.get(f); if (!r) { r = { f, loops: [], a2: 0, per: 0, nb: new Map() }; out.set(f, r); }
    const cyc: number[] = []; let g = h;
    do { seen[g] = 1; const u = O[g], v = O[g ^ 1]; cyc.push(u); r.a2 += X[u] * Y[v] - X[v] * Y[u]; const L = Math.hypot(X[v] - X[u], Y[v] - Y[u]); r.per += L; const n = faceOf[g ^ 1]; r.nb.set(n, (r.nb.get(n) ?? 0) + L); g = N[g]; } while (g !== h);
    r.loops.push(cyc); }
  return out;
}
export function ears(ring: P[]): [P, P, P][] {
  let v = ring.slice(); const out: [P, P, P][] = []; let guard = 0;
  while (v.length >= 3 && guard++ < 5000) {
    let cut = -1; const n = v.length;
    for (let i = 0; i < n; i++) { const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n]; const o = orient2d(a.x, a.y, b.x, b.y, c.x, c.y);
      if (o === 0) { cut = i; break; } if (o < 0) continue; let ok = true;
      for (const q of v) { if ((q.x === a.x && q.y === a.y) || (q.x === b.x && q.y === b.y) || (q.x === c.x && q.y === c.y)) continue;
        if (orient2d(a.x, a.y, b.x, b.y, q.x, q.y) >= 0 && orient2d(b.x, b.y, c.x, c.y, q.x, q.y) >= 0 && orient2d(c.x, c.y, a.x, a.y, q.x, q.y) >= 0) { ok = false; break; } }
      if (ok) { cut = i; break; } }
    if (cut < 0) break; const a = v[(cut + n - 1) % n], b = v[cut], c = v[(cut + 1) % n];
    if (orient2d(a.x, a.y, b.x, b.y, c.x, c.y) > 0) out.push([a, b, c]); v.splice(cut, 1);
  } return out;
}
const tri2 = (t: [P, P, P]) => (t[1].x - t[0].x) * (t[2].y - t[0].y) - (t[1].y - t[0].y) * (t[2].x - t[0].x);
/** the operand segments whose box can meet a leftward/rightward ray from the ring's box */
const near = (operands: any, r: P[]) => { let y0 = Infinity, y1 = -Infinity, x1 = Infinity; for (const q of r) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); x1 = Math.min(x1, q.x); }
  return operands.map((rings: P[][]) => { const segs: P[][] = []; for (const rg of rings) for (let i = 0, n = rg.length; i < n; i++) { const a = rg[i], b = rg[i + 1 === n ? 0 : i + 1]; if (Math.max(a.y, b.y) < y0 || Math.min(a.y, b.y) > y1 || Math.max(a.x, b.x) < x1) continue; segs.push([a, b]); } return segs; }); };
/** exact winding at (x/s, y/s), integers: |b-a| < 2^24, |s*a - x| < s*2^24: s <= 12 stays below 2^53 */
const windSegs = (segs: P[][][], x: number, y: number, s: number): number[] => segs.map((l) => { let w = 0; for (const [a, b] of l) { const c = (b.x - a.x) * (y - a.y * s) - (b.y - a.y) * (x - a.x * s); if (a.y * s <= y) { if (b.y * s > y && c > 0) w++; } else if (b.y * s <= y && c < 0) w--; } return w; });
/** the centroids (times 3M) of the M^2 equal parts of a triangle */
const cents = (t: [P, P, P], M: number): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i < M; i++) for (let j = 0; j + i < M; j++) for (const up of [1, 2]) { if (up === 2 && i + j >= M - 1) continue; const u = 3 * i + up, v = 3 * j + up, w = 3 * M - u - v; o.push([t[0].x * w + t[1].x * u + t[2].x * v, t[0].y * w + t[1].y * u + t[2].y * v]); } return o; };
const MOVED = ['W_ATTRACTED', 'W_STRETCH_SHARED', 'W_WEDGE_ROUTED', 'W_PLACED'];
export function relabel(ov: any, labels: any, operandsIn: any, keep: (w: readonly number[]) => boolean, trace: (l: any) => any): any {
  const g = ((globalThis as any).__b2 ??= process.env.B2 ? { plain: process.env.B2 === 'plain', shape: process.env.B2, reorder: 4, joins: false, retry: false, rows: [] } : undefined); if (!g) return labels;
  const moved = ov.warnings.some((w: any) => MOVED.includes(w.code) && w.count > 0);
  if (g.multi) { const fs = facesOf(ov, labels); const res: any = {}; let any = false; const truth = truthOf(ov, labels, operandsIn, keep, fs); for (const s of g.multi) { const r = one(g, s, ov, labels, operandsIn, keep, moved, fs); res[s] = score(ov, labels, r, keep, fs, truth, trace); if (r.flips > 0) any = true; } g.rows.push({ tag: g.tag?.() ?? '', faces: fs.size, moved, base: res.base, res, any, overMs: g.t0 ? undefined : undefined }); if (any && g.onFlip) g.onFlip(operandsIn, keep, res); }
  if (!g.shape || g.shape === 'base') return labels; const r = one(g, g.shape, ov, labels, operandsIn, keep, moved, facesOf(ov, labels)); g.flips = (g.flips ?? 0) + r.flips; g.overlays = (g.overlays ?? 0) + 1; g.ms = (g.ms ?? 0) + r.ms; if (r.flips > 0) g.flipped = (g.flipped ?? 0) + 1; return r.labels;
}
function one(g: any, shape0: string, ov: any, labels: any, operandsIn: any, keep: any, moved: boolean, fs0: Map<number, FaceRec>): any {
  const t0 = performance.now(); const X = ov.plat.vertices.x, Y = ov.plat.vertices.y; const gate = shape0.endsWith('-moved'); const shape = shape0.replace('-moved', '');
  if (shape === 'base' || (gate && !moved)) return { labels, moves: 0, flips: 0, ms: 0, flipped: [] };
  const fs = facesOf(ov, labels); const out = new Map<number, number[]>(labels.winding); const pts = (c: number[]): P[] => c.map((v) => ({ x: X[v], y: Y[v] })); let moves = 0; const flipped: number[] = []; let holed = 0, noear = 0;
  for (const r of [...fs.values()].sort((a, b) => a.f - b.f)) { if (!(r.a2 > 0)) continue; if (shape === 'fin') { if (r.loops.length > 1) { if (r.a2 <= 4 * LATTICE.attractCm * r.per) holed++; continue; } let l1 = 0; const c = r.loops[0]; for (let i = 0; i < c.length; i++) { const u = c[i], v = c[i + 1 === c.length ? 0 : i + 1]; l1 += Math.abs(X[v] - X[u]) + Math.abs(Y[v] - Y[u]); } if (r.a2 > 4 * LATTICE.attractCm * l1) continue; } else if (r.a2 > 4 * LATTICE.attractCm * r.per) continue; let nw: number[] | null = null; const old = labels.winding.get(r.f) as number[];
    if (shape === 'neigh') { if (r.a2 > LATTICE.attractCm * r.per) continue; let bl = -1; for (const [n, L] of r.nb) if (n !== r.f && L > bl) { bl = L; nw = labels.winding.get(n) as number[]; } }
    else { if (r.loops.length > 1) { holed++; continue; } let ring = pts(r.loops[0]); if (shape === 'fin') { let b = 0; for (let i = 1; i < ring.length; i++) if (ring[i].y < ring[b].y || (ring[i].y === ring[b].y && ring[i].x < ring[b].x)) b = i; ring = [...ring.slice(b), ...ring.slice(0, b)]; } const ts = ears(ring); if (ts.length === 0) { noear++; continue; } const segs = near(operandsIn, ring);
      if (shape === 'one') { let b = ts[0]; for (const t of ts) if (tri2(t) > tri2(b)) b = t; nw = windSegs(segs, b[0].x + b[1].x + b[2].x, b[0].y + b[1].y + b[2].y, 3); }
      else { const M = shape === 'maj16' || shape === 'fin' || shape === 'q34' ? 4 : shape === 'all4' ? 2 : 1; const quorum = shape === 'q34' ? 0.75 : shape.startsWith('all') ? 1 : 0.5; const votes = new Map<string, [number[], number]>(); let tot = 0, dis = 0; const was = keep(old);
        for (const t of ts) for (const [x, y] of cents(t, M)) { const w = windSegs(segs, x, y, 3 * M); const a = tri2(t); tot += a; if (keep(w) !== was) dis += a; const k = w.join(); const e = votes.get(k); if (e) e[1] += a; else votes.set(k, [w, a]); }
        if (quorum === 0.5 ? 2 * dis > tot : dis >= quorum * tot) { let ba = -1; for (const [w, a] of votes.values()) if (keep(w) !== was && a > ba) { ba = a; nw = w; } } else nw = old; } }
    if (nw && nw.join() !== old.join()) { if (g.inr && keep(nw) !== keep(old)) { const ring = pts(r.loops[0]); let m = 0; for (const t of ears(ring)) for (const [x, y] of cents(t, 8)) { let d = Infinity; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy; const u = L ? Math.max(0, Math.min(1, ((x / 24 - a.x) * dx + (y / 24 - a.y) * dy) / L)) : 0; d = Math.min(d, Math.hypot(x / 24 - a.x - u * dx, y / 24 - a.y - u * dy)); } m = Math.max(m, d); } g.inr.push(+m.toFixed(1)); } moves++; if (keep(nw) !== keep(old)) flipped.push(r.f); out.set(r.f, nw); } }
  return { labels: { ...labels, winding: out }, moves, flips: flipped.length, flipped, ms: performance.now() - t0, holed, noear };
}
function truthOf(ov: any, labels: any, operandsIn: any, keep: any, fs: Map<number, FaceRec>): Map<number, number> { const X = ov.plat.vertices.x, Y = ov.plat.vertices.y; const m = new Map<number, number>();
  for (const r of fs.values()) { if (!(r.a2 > 0) || r.loops.length > 1 || r.a2 > 208 * r.per) continue; const ts = ears(r.loops[0].map((v) => ({ x: X[v], y: Y[v] }))); const segs = near(operandsIn, r.loops[0].map((v) => ({ x: X[v], y: Y[v] }))); let i = 0, tot = 0; const was = keep(labels.winding.get(r.f)); if (!ts.some((t) => cents(t, 2).some(([x, y]) => keep(windSegs(segs, x, y, 6)) !== was))) { if (ts.length) m.set(r.f, was ? 1 : 0); continue; } const M = 10; for (const t of ts) { const a = tri2(t); let c = 0; for (const [x, y] of cents(t, M)) if (keep(windSegs(segs, x, y, 3 * M))) c++; i += (a * c) / (M * M); tot += a; } if (tot > 0) m.set(r.f, i / tot); } return m; }
function score(ov: any, labels: any, r: any, keep: any, fs: Map<number, FaceRec>, truth: Map<number, number>, trace: any): any { const X = ov.plat.vertices.x, Y = ov.plat.vertices.y; let wrong = 0, wrong90 = 0, mis = 0, harm = 0, maxW = 0; const list: any[] = []; const fl = new Set(r.flipped);
  for (const [f, t] of truth) { const q = fs.get(f) as FaceRec; const k = keep(r.labels.winding.get(f)); const bad = k ? 1 - t : t; mis += (bad * q.a2) / 2; if (bad > 0.5) wrong++; if (bad >= 0.9) wrong90++; if (fl.has(f)) { if (bad > 0.5) harm++; maxW = Math.max(maxW, q.a2 / q.per); list.push([k ? 1 : 0, +t.toFixed(2), +(q.a2 / 2e4).toFixed(4), +(q.a2 / q.per).toFixed(1), X[q.loops[0][0]], Y[q.loops[0][0]]]); } }
  let rings: any = null, ok = true; if (r.flips > 0) { const a = trace(labels), b = trace(r.labels); ok = b.ok; rings = [a.value?.length, b.value?.length]; }
  return { wrong, wrong90, mis: Math.round(mis), harm, moves: r.moves, flips: r.flips, maxW: +maxW.toFixed(1), ms: +r.ms.toFixed(2), holed: r.holed, noear: r.noear, rings, ok, list }; }
export function haus(A: P[][], B: P[][]): number { // the farthest point of A's boundary (sampled each ≤ 10 cm on edges that B lacks) from B's
  const key = (a: P, b: P) => `${a.x},${a.y},${b.x},${b.y}`; const has = new Set<string>(); const segs: [P, P][] = []; for (const r of B) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; has.add(key(a, b)); segs.push([a, b]); }
  let m = 0; for (const r of A) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (has.has(key(a, b))) continue; const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.min(400, Math.max(1, Math.ceil(L / 10)));
    for (let k = 0; k <= n; k++) { const x = a.x + ((b.x - a.x) * k) / n, y = a.y + ((b.y - a.y) * k) / n; let d = Infinity; for (const [c, e] of segs) { const dx = e.x - c.x, dy = e.y - c.y, l = dx * dx + dy * dy; const t = Math.max(0, Math.min(1, ((x - c.x) * dx + (y - c.y) * dy) / l)); const q = Math.hypot(x - c.x - t * dx, y - c.y - t * dy); if (q < d) { d = q; if (d <= m) break; } } if (d > m) m = d; } }
  return m;
}
