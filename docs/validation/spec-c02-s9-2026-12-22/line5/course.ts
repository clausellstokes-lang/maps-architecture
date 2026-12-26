// PROTOTYPE (M0-c-02 S9 LINE 5): the wall's course on a rounded edge. The wall's points stand at most PART apart along the edge; the points either side of
// a street stand one PART from it and the gate stands where the street cuts the straight side between them; the points move off the edge
// for higher ground, weighed against the turns they cause; a crossing slides along its banks to stand square.
import type { LatticePoint } from '@plat/kernel';
import { bandLimit, d2, dist, distToRing, footOn, inside, lat, openRing, segmentsCross, selfTouches, sideDeparture, sideHolds, crossParams, area2 } from './plane.js';
import type { XY } from './types.js';
import { chordInWater, crossWater, settleChord, type VerticesIn, type WaterCrossing, type WaterRing } from './water.js';
import { wetSides } from './wet.js';

export interface Street { readonly at: LatticePoint; readonly line: readonly XY[] }
export interface CourseIn { edge: readonly LatticePoint[]; streets: readonly Street[]; ways?: readonly (readonly XY[])[]; waters: readonly WaterRing[]; core: readonly (readonly XY[])[]; height: (p: XY) => number; bandCm: number; near?: VerticesIn }
export interface Course { line: LatticePoint[]; gates: LatticePoint[]; held: string[]; next?: XY[]; crossed: { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string> }; halved: number; offsets: number[]; why?: string; ground?: Record<string, number> }
const O = (): any => (globalThis as any).__C ?? {};
const DEG = Math.PI / 180;
const k2 = (q: XY): string => `${String(q.x)},${String(q.y)}`;
const head = (a: XY, b: XY): number => Math.atan2(b.y - a.y, b.x - a.x);
const wrap = (x: number): number => { let y = x; while (y > Math.PI) y -= 2 * Math.PI; while (y <= -Math.PI) y += 2 * Math.PI; return y; };
/** The turn at b, outward positive on a counter-clockwise line. */
const turnAt = (a: XY, b: XY, c: XY): number => wrap(head(b, c) - head(a, b));

export function layCourse(inp: CourseIn): Course | { why: string } {
  let at: readonly XY[] = inp.streets.map((g) => g.at); let best: Course | { why: string } = { why: 'none' }; let bk = Infinity;
  const passes: number = O().passes ?? 2;
  for (let r = 0; r < passes; r += 1) {
    let c = layOnce(inp, at); const still = new Set<number>(); for (let g = 0; g < 4 && !('line' in c) && c.by !== undefined && !still.has(c.by); g += 1) { still.add(c.by); c = layOnce(inp, at, still); } if (!('line' in c) && c.by !== undefined) { const c2 = layOnce(inp, at, null); if ('line' in c2) c = c2; } if (!('line' in c)) { if (!('line' in best)) best = c; break; }
    // How far each gate ended beside the place its points were centred on.
    const go = c.gates.map((g, i) => dist(g, at[i])); const k = O().allr === false ? c.held.filter((h) => !h.endsWith('outward')).length : c.held.length; if (k <= bk) { bk = k; best = c; }
    void go; at = c.next ?? c.gates;
  }
  const hook = (globalThis as any).__CHOOK; if (hook !== undefined) { (globalThis as any).__CHOOK = undefined; try { hook(inp, best); } finally { (globalThis as any).__CHOOK = hook; } }
  return best;
}
function layOnce(inp: CourseIn, anchorAt: readonly XY[], still: ReadonlySet<number> | null = new Set()): (Course & { side: number[] }) | { why: string; by?: number } {
  const PART: number = O().part ?? 7000, mode: string = O().pull ?? 'turn', slide: number = O().slide ?? 4000;
  const limit = bandLimit(inp.bandCm); const held: string[] = [];
  const edge0 = openRing(inp.edge); const E = area2(edge0) < 0 ? [...edge0].reverse() : edge0;
  const cr = crossWater(E, new Set(), inp.waters, inp.near, { ring: E, bandCm: inp.bandCm });
  const R = cr.ring; const n = R.length; const cum = [0]; for (let i = 0; i < n; i += 1) cum.push(cum[i] + dist(R[i], R[(i + 1) % n])); const L = cum[n];
  const at = (sIn: number): XY => { let s = sIn % L; if (s < 0) s += L; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; } const a = R[lo], b = R[(lo + 1) % n], w = cum[lo + 1] - cum[lo], t = w > 0 ? (s - cum[lo]) / w : 0; return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }; };
  const param = (p: XY): number => { let b = Infinity, s = 0; for (let i = 0; i < n; i += 1) { const f = footOn(p, R[i], R[(i + 1) % n]); if (f.d2 < b) { b = f.d2; s = cum[i] + f.t * (cum[i + 1] - cum[i]); } } return s; };
  const normal = (s: number): XY => { const a = at(s - PART / 2), b = at(s + PART / 2), l = dist(a, b) || 1; return { x: (b.y - a.y) / l, y: -(b.x - a.x) / l }; };
  // The crossings: each end slid along its own bank to the shortest chord, the slide at a small price.
  const crossings: WaterCrossing[] = []; const shore = new Set<string>(); for (const w of inp.waters) for (const r of [w.ring, ...(w.holes ?? [])]) for (const q of r) shore.add(k2(q));
  type Anchor = { s0: number; s1: number; kind: 'gate' | 'water'; i: number };
  const anchors: Anchor[] = [];
  cr.crossings.forEach((c) => {
    const w = inp.waters.find((x) => x.body === c.body && distToRing(c.entry, x.ring) < 30) ?? inp.waters.find((x) => x.body === c.body);
    const s0 = param(c.entry); let s1 = param(c.exit); if (s1 < s0) s1 += L;
    let best = c; if (w !== undefined && slide > 0 && still !== null && !still.has(crossings.length)) {
      const m = w.ring.length; const walk = (p: XY): { q: XY; d: number }[] => { let bi = 0, bf = Infinity, bt = 0; for (let i = 0; i < m; i += 1) { const f = footOn(p, w.ring[i], w.ring[(i + 1) % m]); if (f.d2 < bf) { bf = f.d2; bi = i; bt = f.t; } } const out = [{ q: p, d: 0 }]; for (const sg of [1, -1]) { let i = bi, pos = bt * dist(w.ring[bi], w.ring[(bi + 1) % m]), gone = 0; for (let st = 200; st <= slide; st += 200) { let need = st - gone; for (;;) { const a = w.ring[i], b = w.ring[(i + 1) % m], l = dist(a, b); const room = sg > 0 ? l - pos : pos; if (need <= room) { pos += sg * need; gone = st; const f = l > 0 ? pos / l : 0; out.push({ q: { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }, d: st }); break; } need -= room; i = (i + sg + m) % m; pos = sg > 0 ? 0 : dist(w.ring[i], w.ring[(i + 1) % m]); } } } return out; };
      const A = walk(c.entry), B = walk(c.exit); const cand: { a: XY; b: XY; j: number }[] = []; for (const a of A) for (const b of B) cand.push({ a: a.q, b: b.q, j: dist(a.q, b.q) + 0.1 * (a.d + b.d) }); cand.sort((x, y) => x.j - y.j);
      // Every start chord that is lawful and stands 6 m or more from those already tried is slid to its own least price, each step lawful; the least of all is taken.
      const m2 = w.ring.length; const rc = [0]; for (let i = 0; i < m2; i += 1) rc.push(rc[i] + dist(w.ring[i], w.ring[(i + 1) % m2])); const RL = rc[m2];
      const on = (u0: number): XY => { let u = u0 % RL; if (u < 0) u += RL; let lo = 0, hi = m2; while (hi - lo > 1) { const mm = (lo + hi) >> 1; if (rc[mm] <= u) lo = mm; else hi = mm; } const A0 = w.ring[lo], B0 = w.ring[(lo + 1) % m2], l = rc[lo + 1] - rc[lo], f = l > 0 ? (u - rc[lo]) / l : 0; return { x: A0.x + f * (B0.x - A0.x), y: A0.y + f * (B0.y - A0.y) }; };
      const pos = (q: XY): number => { let bf = Infinity, bu = 0; for (let i = 0; i < m2; i += 1) { const f = footOn(q, w.ring[i], w.ring[(i + 1) % m2]); if (f.d2 < bf) { bf = f.d2; bu = rc[i] + f.t * (rc[i + 1] - rc[i]); } } return bu; };
      const way = (u: number, v: number): number => { let d = Math.abs(u - v) % RL; d = Math.min(d, RL - d); return d; };
      const ue = pos(c.entry), ux = pos(c.exit); const J2 = (u: number, v: number): number => dist(on(u), on(v)) + 0.1 * (way(u, ue) + way(v, ux));
      const dry1 = wetSides([...inp.waters.map((z) => [...z.ring])] as never, inp.waters.length, []); const DA: number = O().da ?? PART; const Pa = at(s0 - DA), Pb = at(s1 + DA); const askA = O().dry !== false && !dry1.over(c.entry, Pa), askB = O().dry !== false && !dry1.over(c.exit, Pb);
      const lawful = (u: number, v: number): boolean => { if (way(u, ue) > slide || way(v, ux) > slide) return false; const a = lat(on(u)), b = lat(on(v)); return chordInWater(w, a, b) && distToRing(a, E) <= limit && distToRing(b, E) <= limit && !(askA && dry1.over(a, Pa)) && !(askB && dry1.over(b, Pb)); };
      const starts: [number, number][] = []; const ends2: { j: number; u: number; v: number }[] = []; let seenC = 0;
      for (const x of cand) { if (starts.length >= (O().starts ?? 6) || seenC > 400) break; const u0 = pos(x.a), v0 = pos(x.b); if (starts.some(([p0, q0]) => way(p0, u0) < 600 && way(q0, v0) < 600)) continue; seenC += 1; if (!lawful(u0, v0)) continue; starts.push([u0, v0]);
        let u = u0, v = v0, jb = J2(u, v); for (const hs of [100, 30, 10, 3]) for (let it = 0; it < 40; it += 1) { let ch = false; for (const [du, dv] of [[hs, 0], [-hs, 0], [0, hs], [0, -hs], [hs, -hs], [-hs, hs], [hs, hs], [-hs, -hs]]) { const j = J2(u + du, v + dv); if (j < jb - 1e-6 && lawful(u + du, v + dv)) { u += du; v += dv; jb = j; ch = true; } } if (!ch) break; }
        ends2.push({ j: jb, u, v }); }
      ends2.sort((x, y) => x.j - y.j);
      const corner = (p: LatticePoint, o: LatticePoint, first: boolean): LatticePoint => { let g = p, bd = 50; if (O().snap === false) return p; for (const r of [w.ring, ...(w.holes ?? [])]) for (const q of r) { const d = dist(p, q); if (d > 0 && d < bd && (first ? chordInWater(w, lat(q), o) : chordInWater(w, o, lat(q)))) { bd = d; g = lat(q); } } return g; };
      for (const q of ends2) { const e0 = corner(lat(on(q.u)), lat(on(q.v)), true), x0 = corner(lat(on(q.v)), e0, false); const st = settleChord(e0, x0, w, shore, inp.near ?? (() => [])); if (!st.clear) continue; best = { ...c, entry: st.entry, exit: st.exit, chord: true, clear: true, course: [st.entry, st.exit] }; break; }
    }
    anchors.push({ s0, s1, kind: 'water', i: crossings.length }); crossings.push(best);
  });
  inp.streets.forEach((g, i) => { const s = param(anchorAt[i]); if (anchors.some((a) => a.kind === 'water' && ((s >= a.s0 && s <= a.s1) || (s + L >= a.s0 && s + L <= a.s1)))) { held.push(`gate ${i}: in a crossing`); return; } anchors.push({ s0: s, s1: s, kind: 'gate', i }); });
  if (inp.streets.length > anchors.filter((a) => a.kind === 'gate').length) return { why: 'a street in a crossing' };
  anchors.sort((a, b) => a.s0 - b.s0);
  // The points: a ring of slots — free points (s) and anchors.
  type Slot = { s: number; a?: Anchor };
  const slots: Slot[] = [];
  if (anchors.length === 0) { const N = Math.ceil(L / PART); for (let i = 0; i < N; i += 1) slots.push({ s: (i * L) / N }); }
  anchors.forEach((a, i) => { slots.push({ s: a.s0, a }); const b = anchors[(i + 1) % anchors.length]; let D = b.s0 - a.s1; while (D < 0) D += L; if (anchors.length === 1) D = L - (a.s1 - a.s0);
    // A gate's neighbours stand GARM from it, a little over the arm its turn is read over; between a gate and a crossing the one point stands GARM from the gate, or none.
    const GARM: number = O().garm ?? 1.1 * PART; const ga = a.kind === 'gate', gb = b.kind === 'gate'; const A = ga ? GARM : PART, B = gb ? GARM : PART; const put = (d: number): void => { slots.push({ s: a.s1 + d }); };
    if (ga !== gb && O().gw !== false) { if (D <= GARM + 2400) return; if (D < A + B) { put(ga ? GARM : D - GARM); return; } }
    else if (D < A + B) { if (D > PART) { const N = ga ? 2 : Math.max(2, Math.ceil(D / PART)); for (let q = 1; q < N; q += 1) put((q * D) / N); } return; }
    const rem = D - A - B; const N = Math.ceil(rem / PART - 1e-9); for (let q = 0; q <= N; q += 1) put(A + (N === 0 ? 0 : (q * rem) / N)); });
  const m = slots.length; if (m < 4) return { why: 'few points' };
  // The pull: each free point off the edge along its normal. A side's gain is the mean height it stands on.
  const nor = slots.map((q) => normal(q.s)); const base = slots.map((q) => at(q.s)); const off = new Array<number>(m).fill(0); const place = (i: number, o: number): XY => ({ x: base[i].x + o * nor[i].x, y: base[i].y + o * nor[i].y });
  const free = slots.map((q) => q.a === undefined); const barred = (p: XY): boolean => inp.waters.some((w) => inside(w.ring, p)) || inp.core.some((c) => inside(c, p) || distToRing(p, c) < 200);
  const next = (i: number): number => { let j = (i + 1) % m; while (slots[j].a?.kind === 'gate') j = (j + 1) % m; return j; };
  const ends = (i: number, o: number, side: 0 | 1): XY => { const a = slots[i].a; if (a === undefined) return place(i, o); const c = crossings[a.i]; return side === 0 ? c.entry : c.exit; };
  const nodes: number[] = []; for (let i = 0; i < m; i += 1) if (slots[i].a?.kind !== 'gate') nodes.push(i);
  if (mode !== 'off' && nodes.length >= 4) {
    const top = inp.bandCm - 200; const STEP = 500; const ks: number[] = []; for (let o = -Math.floor(top / STEP) * STEP; o <= top; o += STEP) ks.push(o); const K = ks.length; const N = nodes.length;
    const room = nodes.map((i) => { if (!free[i]) return 0; if (mode === 'turn') return top; let d = Infinity; for (const a of anchors) for (const s of [a.s0, a.s1]) { const e = Math.abs(((slots[i].s - s) % L + L) % L); d = Math.min(d, e, L - e); } return Math.min(top, Math.max(0, (d - PART) * 0.3)); });
    const inn = nodes.map((i, q) => { const g = (j: number): boolean => slots[(j + m) % m].a?.kind === 'gate'; return g(i - 1) || g(i + 1) ? Math.min(room[q], 1500) : room[q]; });
    const ok = nodes.map((i, q) => ks.map((o) => (Math.abs(o) <= room[q] + 1e-6 && o >= -inn[q] - 1e-6 ? (o === 0 ? true : !barred(place(i, o)) && distToRing(place(i, o), E) <= limit) : false)));
    const H: number = O().cap ?? 1; const sat = (g: number): number => (g > 0 ? g / (1 + g / H) : g);
    const mu: number = O().mu ?? 1, sign = 1; const w0 = PART;
    const nu: number = O().nu ?? 1; const lie = (o: number): number => nu * (o / inp.bandCm) ** 2;
    const side = (q: number, a: number, b: number): number => { const i = nodes[q], j = nodes[(q + 1) % N]; const p = ends(i, ks[a], 1), r = ends(j, ks[b], 0); const l = dist(p, r); let h = 0; for (let t = 0.125; t < 1; t += 0.25) { const e0 = ends(i, 0, 1), e1 = ends(j, 0, 0); h += inp.height({ x: p.x + t * (r.x - p.x), y: p.y + t * (r.y - p.y) }) - inp.height({ x: e0.x + t * (e1.x - e0.x), y: e0.y + t * (e1.y - e0.y) }); } void l; return (-sign * sat(h / 4) * dist(ends(i, 0, 1), ends(j, 0, 0))) / w0; };
    // A side is barred where it leaves the band, lies over water or the core, or crosses a street anywhere but at a gate it holds.
    const segs: [XY, XY][] = []; for (const w of inp.ways ?? []) for (let i = 0; i + 1 < w.length; i += 1) if (Math.min(distToRing(w[i], E), distToRing(w[i + 1], E)) < 2 * inp.bandCm + dist(w[i], w[i + 1])) segs.push([w[i], w[i + 1]]);
    const wet0 = wetSides([...inp.waters.map((w) => [...w.ring]), ...inp.core.map((c) => [...c])] as never, inp.waters.length, crossings.map((c) => c.course));
    const crossesOf = (a: XY, b: XY): number => { let c = 0; const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y); const seen: XY[] = []; for (const [u, v] of segs) { if (Math.max(u.x, v.x) < x0 || Math.min(u.x, v.x) > x1 || Math.max(u.y, v.y) < y0 || Math.min(u.y, v.y) > y1) continue; const x = crossParams(u, v, a, b); if (x === null) continue; const q = { x: u.x + x.t * (v.x - u.x), y: u.y + x.t * (v.y - u.y) }; if (seen.some((z) => dist(z, q) < 100)) continue; seen.push(q); c += 1; } return c; };
    const gatesIn = nodes.map((i) => { let c = 0; for (let j = (i + 1) % m; slots[j].a?.kind === 'gate'; j = (j + 1) % m) c += 1; return c; });
    const FOUL = 1000; const endsOf = new Set(crossings.flatMap((c) => [k2(c.entry), k2(c.exit)])); const shoreOf = (q: XY): boolean => endsOf.has(k2(q));
    const foul = (q: number, p: XY, z: XY): number => { let f = 0; if (crossesOf(p, z) !== gatesIn[q]) f += FOUL; for (const t of [0.25, 0.5, 0.75]) if (distToRing({ x: p.x + t * (z.x - p.x), y: p.y + t * (z.y - p.y) }, E) > limit - 300) { f += FOUL; break; } if (wet0.over(p, z)) f += FOUL; else if (O().gap !== 0 && !shoreOf(p) && !shoreOf(z)) { const l = dist(p, z) || 1, g = O().gap ?? 50, nx = (g * (z.y - p.y)) / l, ny = (-g * (z.x - p.x)) / l; if (wet0.over({ x: p.x + nx, y: p.y + ny }, { x: z.x + nx, y: z.y + ny }) || wet0.over({ x: p.x - nx, y: p.y - ny }, { x: z.x - nx, y: z.y - ny })) f += FOUL; } return f; };
    const SM: Float64Array[] = nodes.map((_, q) => { const M = new Float64Array(K * K).fill(Infinity); for (let a = 0; a < K; a += 1) if (ok[q][a]) for (let b = 0; b < K; b += 1) if (ok[(q + 1) % N][b]) M[a * K + b] = side(q, a, b) + lie(ks[a]) + (O().rules === false ? 0 : foul(q, ends(nodes[q], ks[a], 1), ends(nodes[(q + 1) % N], ks[b], 0))); return M; });
    const z = ks.indexOf(0); const t0 = new Float64Array(N);
    const turnCost = (q: number, a: number, b: number, c: number): number => { const h = nodes[(q + N - 1) % N], i = nodes[q], j = nodes[(q + 1) % N]; if (slots[i].a?.kind === 'water') { const cc = crossings[slots[i].a!.i]; const t = wrap(head(cc.exit, ends(j, ks[c], 0)) - head(ends(h, ks[a], 1), cc.entry)) / DEG; return mode === 'taper' ? 0 : mu * ((Math.max(0, t - 5) / 10) ** 2) * 4; } const t = turnAt(ends(h, ks[a], 1), place(i, ks[b]), ends(j, ks[c], 0)) / DEG; if (mode === 'taper') return Math.abs(t) > 90 ? 1e6 : 0; const ex = t - 25; return mu * ((t / 30) ** 2 + (ex > 0 ? (ex / 10) ** 2 : 0)) + (t > 55 ? 200 : 0); };
    void t0;
    // The ring is opened at the point whose candidates differ least in height, solved with its pair fixed, then opened again opposite.
    let sol = new Array<number>(N).fill(z);
    for (let pass = 0; pass < 2; pass += 1) {
      const start = pass === 0 ? 0 : N >> 1; const id = (r: number): number => (start + r) % N; const f0 = sol[id(0)], f1 = sol[id(1)];
      const lab: Float64Array[] = []; const prv: Int16Array[] = []; const L1 = new Float64Array(K * K).fill(Infinity); L1[f0 * K + f1] = SM[id(0)][f0 * K + f1]; lab.push(L1); prv.push(new Int16Array(0));
      const go = (r: number, only: number): void => { const P = lab[lab.length - 1]; const C = new Float64Array(K * K).fill(Infinity); const B = new Int16Array(K * K).fill(-1); const q = id(r); for (let b = 0; b < K; b += 1) for (let a = 0; a < K; a += 1) { const v = P[a * K + b]; if (v === Infinity) continue; for (let c = 0; c < K; c += 1) { if (only >= 0 && c !== only) continue; const s = SM[q][b * K + c]; if (s === Infinity) continue; const u = v + s + turnCost(q, a, b, c); if (u < C[b * K + c]) { C[b * K + c] = u; B[b * K + c] = a; } } } lab.push(C); prv.push(B); };
      for (let r = 1; r < N; r += 1) go(r, r + 1 === N ? f0 : r + 1 === N + 1 ? f1 : -1);
      go(N, f1);
      const F = lab[N]; if (F[f0 * K + f1] === Infinity) break; const seq = new Array<number>(N + 2); seq[N + 1] = f1; seq[N] = f0; for (let r = N; r >= 1; r -= 1) seq[r - 1] = prv[r][seq[r] * K + seq[r + 1]]; const s2 = sol.slice(); for (let r = 0; r < N; r += 1) s2[id(r)] = seq[r]; sol = s2;
    }
    nodes.forEach((i, q) => { off[i] = ks[sol[q]]; });
    // Finer steps round the best path.
    if (O().fine !== false) for (const st of [250, 100, 25, 5]) for (let it = 0; it < 6; it += 1) { let ch = false; for (let q = 0; q < N; q += 1) { const i = nodes[q]; if (!free[i] || room[q] === 0) continue; const g = [-2, -1, 1, 2].map((d) => nodes[(q + d + N) % N]); const local = (o: number): number => { const P = (j: number, sd: 0 | 1): XY => ends(j, j === i ? o : off[j], sd); const hh = (x: number, y: number): number => { const a = P(x, 1), b = P(y, 0), e0 = ends(x, 0, 1), e1 = ends(y, 0, 0); let h = 0; for (let t = 0.125; t < 1; t += 0.25) h += inp.height({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }) - inp.height({ x: e0.x + t * (e1.x - e0.x), y: e0.y + t * (e1.y - e0.y) }); return (-sat(h / 4) * dist(e0, e1)) / w0; }; const tc = (h: number, c: number, j: number): number => { if (!free[c]) return 0; const t = turnAt(P(h, 1), P(c, 0), P(j, 0)) / DEG; if (mode === 'taper') return 0; const ex = t - 25; return mu * ((t / 30) ** 2 + (ex > 0 ? (ex / 10) ** 2 : 0)) + (t > 55 ? 200 : 0); }; const qa = (q + N - 1) % N; return (O().rules === false ? 0 : foul(qa, P(g[1], 1), P(i, 0)) + foul(q, P(i, 1), P(g[2], 0))) + lie(o) + hh(g[1], i) + hh(i, g[2]) + tc(g[0], g[1], i) + tc(g[1], i, g[2]) + tc(i, g[2], g[3]); }; let bo = off[i], bc = local(bo); for (const o of [off[i] - st, off[i] + st]) { if (Math.abs(o) > room[q] || o < -inn[q] || barred(place(i, o)) || distToRing(place(i, o), E) > limit) continue; const c = local(o); if (c < bc - 1e-9) { bc = c; bo = o; } } if (bo !== off[i]) { off[i] = bo; ch = true; } } if (!ch) break; }
    // The last solve: Newton's steps on the whole ring at once (the cost is smooth but for its bars), a point that would break a bar held.
    if (O().newton !== false) {
      const FR = nodes.map((_, q) => q).filter((q) => free[nodes[q]] && room[q] > 0); const x = nodes.map((i) => off[i]);
      const P = (q: number, sd: 0 | 1): XY => ends(nodes[(q + N) % N], x[(q + N) % N], sd);
      const high = (q: number): number => { const a = P(q, 1), b = P(q + 1, 0), e0 = ends(nodes[(q + N) % N], 0, 1), e1 = ends(nodes[(q + 1 + N) % N], 0, 0); let h = 0; for (let t = 0.125; t < 1; t += 0.25) h += inp.height({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }) - inp.height({ x: e0.x + t * (e1.x - e0.x), y: e0.y + t * (e1.y - e0.y) }); return -(sat(h / 4) * dist(e0, e1)) / w0; };
      const bend = (q: number): number => { if (mode === 'taper') return 0; const qq = (q + N) % N; if (!free[nodes[qq]]) { const cc = crossings[slots[nodes[qq]].a!.i]; const t = wrap(head(cc.exit, P(q + 1, 0)) - head(P(q - 1, 1), cc.entry)) / DEG; return mu * ((Math.max(0, t - 5) / 10) ** 2) * 4; } const t = turnAt(P(q - 1, 1), P(q, 0), P(q + 1, 0)) / DEG; const ex = t - 25; return mu * ((t / 30) ** 2 + (ex > 0 ? (ex / 10) ** 2 : 0)); };
      const smooth = (q: number): number => lie(x[q]) + high(q - 1) + high(q) + bend(q - 1) + bend(q) + bend(q + 1); // every term that reads offset q
      const hd: number = O().hd ?? 50; const fouls = (q: number): number => foul((q + N - 1) % N, P(q - 1, 1), P(q, 0)) + foul(q, P(q, 1), P(q + 1, 0));
      const heldPts = new Set<number>();
      const V0 = (): number => { let c = 0; for (let q = 0; q < N; q += 1) c += lie(x[q]) + high(q) + bend(q); return c; };
      let lam = 0; for (let it = 0; it < 60; it += 1) {
        // A point at the end of its room whose cost still falls outward is no unknown of this step.
        const V = FR.filter((q) => { if (heldPts.has(q)) return false; const lo = -inn[q], hi = room[q]; if (x[q] > lo + 1e-6 && x[q] < hi - 1e-6) return true; const o = x[q]; x[q] = o + 20; const cp = smooth(q); x[q] = o - 20; const cm = smooth(q); x[q] = o; const slope = cp - cm; return x[q] <= lo + 1e-6 ? slope < 0 : slope > 0; }); const M = V.length; if (M === 0) break; const ix = new Map(V.map((q, i) => [q, i])); const A = Array.from({ length: M }, () => new Float64Array(M)); const g = new Float64Array(M);
        V.forEach((q, i) => { const o = x[q]; const c0 = smooth(q); x[q] = o + hd; const cp = smooth(q); x[q] = o - hd; const cm = smooth(q); x[q] = o; g[i] = (cp - cm) / (2 * hd); A[i][i] = Math.max((cp + cm - 2 * c0) / (hd * hd), (2 * nu) / inp.bandCm ** 2);
          for (const dq of [1, 2]) { const q2 = (q + dq) % N; const k2x = ix.get(q2); if (k2x === undefined || q2 === q) continue; const o2 = x[q2]; const f = (u: number, v: number): number => { x[q] = o + u; x[q2] = o2 + v; const c = smooth(q); x[q] = o; x[q2] = o2; return c; }; const m2 = (f(hd, hd) - f(hd, -hd) - f(-hd, hd) + f(-hd, -hd)) / (4 * hd * hd); A[i][k2x] += m2; A[k2x][i] += m2; } });
        // Damped steps (Levenberg's rule): the damping grows until the matrix is positive and the whole step lowers the cost, and shrinks after it.
        let most = 0; const was = x.slice(); const fw = V.map((q) => fouls(q)); const c0 = V0(); let took = false;
        for (let tr = 0; tr < 24 && !took; tr += 1) {
          const W = A.map((row, i) => { const w = Array.from(row); w[i] += lam * Math.max(A[i][i], 1e-7); w.push(-g[i]); return w; }); let good = true;
          for (let c = 0; c < M && good; c += 1) { if (!(W[c][c] > 1e-12)) { good = false; break; } for (let rr = c + 1; rr < M; rr += 1) { const f = W[rr][c] / W[c][c]; if (f === 0) continue; for (let u = c; u <= M; u += 1) W[rr][u] -= f * W[c][u]; } }
          if (good) { const dx = new Float64Array(M); for (let c = M - 1; c >= 0; c -= 1) { let v = W[c][M]; for (let u = c + 1; u < M; u += 1) v -= W[c][u] * dx[u]; dx[c] = v / W[c][c]; }
            most = 0; V.forEach((q, i) => { x[q] = Math.max(-inn[q], Math.min(room[q], was[q] + Math.max(-600, Math.min(600, dx[i])))); most = Math.max(most, Math.abs(x[q] - was[q])); });
            if (V0() <= c0) { took = true; break; } V.forEach((q) => { x[q] = was[q]; }); if (most < 0.05) break; }
          lam = Math.max(lam * 4, 1e-3);
        }
        if (took) lam /= 10;
        let fresh = false; V.forEach((q, i) => { const bad = barred(P(q, 0)) || distToRing(P(q, 0), E) > limit || fouls(q) > fw[i] + 1; if (bad) { x[q] = was[q]; heldPts.add(q); fresh = true; } });
        (globalThis as any).__TR?.push([it, M, +V0().toFixed(5), +most.toFixed(2), +lam.toExponential(1), took, fresh]); if (!fresh && (!took || most < 0.05)) break;
      }
      (globalThis as any).__DBG?.push({ N, m, held: [...heldPts], dp: sol.map((k) => ks[k]), end: x.map((v) => Math.round(v)), cost: V0(), s: nodes.map((i) => Math.round(slots[i].s)) });
      nodes.forEach((i, q) => { off[i] = x[q]; });
    }
  }
  // The water gates' neighbours pushed out until the whole crossing turns outward by at most 10 degrees.
  const gates: LatticePoint[] = inp.streets.map((g) => g.at); const missed: number[] = [];
  let line: { q: LatticePoint; s: number; pin: boolean }[] = [];
  const pts = slots.map((q, i) => (free[i] ? place(i, off[i]) : null));
  slots.forEach((q, i) => { if (q.a?.kind !== 'water' || O().noslide) return; const c = crossings[q.a.i]; let a = (i + m - 1) % m, b = (i + 1) % m; while (slots[a].a?.kind === 'gate') a = (a + m - 1) % m; while (slots[b].a?.kind === 'gate') b = (b + 1) % m; if (pts[a] === null || pts[b] === null) return; for (let r = 0; r < 60; r += 1) { const t = wrap(head(c.exit, pts[b]!) - head(pts[a]!, c.entry)) / DEG; if (t <= 9.5) break; const A = { x: pts[a]!.x + 50 * nor[a].x, y: pts[a]!.y + 50 * nor[a].y }, B = { x: pts[b]!.x + 50 * nor[b].x, y: pts[b]!.y + 50 * nor[b].y }; const oa = distToRing(A, E) <= limit && !barred(A), ob = distToRing(B, E) <= limit && !barred(B); if (oa) pts[a] = A; if (ob) pts[b] = B; if (!oa && !ob) { (globalThis as any).__DIA?.push({ water: q.a.i, t, c: c.course, a: pts[a], b: pts[b], da: distToRing(pts[a]!, E), db: distToRing(pts[b]!, E), ba: barred(A), bb: barred(B), la: distToRing(A, E), lb: distToRing(B, E), limit, edge: edge0, waters: inp.waters.map((w) => w.ring) }); held.push(`water ${q.a.i}: ${t.toFixed(0)} out, the band`); break; } } });
  slots.forEach((q, i) => {
    if (q.a === undefined) { line.push({ q: lat(pts[i] as XY), s: q.s, pin: false }); return; }
    if (q.a.kind === 'water') { const c = crossings[q.a.i]; line.push({ q: c.entry, s: q.a.s0, pin: true }, { q: c.exit, s: q.a.s1, pin: true }); return; }
    // The nearest points either side that are no gates: gates close together stand on one straight side.
    let ia = (i + m - 1) % m, ib = (i + 1) % m; while (slots[ia].a?.kind === 'gate' && ia !== i) ia = (ia + m - 1) % m; while (slots[ib].a?.kind === 'gate' && ib !== i) ib = (ib + 1) % m;
    const a = slots[ia], b = slots[ib]; const p = a.a === undefined ? pts[ia]! : a.a.kind === 'water' ? crossings[a.a.i].exit : null, r = b.a === undefined ? pts[ib]! : b.a.kind === 'water' ? crossings[b.a.i].entry : null;
    const st = inp.streets[q.a.i]; let g: XY | null = null, bd = Infinity;
    if (p !== null && r !== null && !O().noslide) { const Lp = lat(p), Lr = lat(r); for (let j = 0; j + 1 < st.line.length; j += 1) { const x = crossParams(st.line[j], st.line[j + 1], Lp, Lr); if (x === null || x.u < 0.02 || x.u > 0.98) continue; const c = { x: st.line[j].x + x.t * (st.line[j + 1].x - st.line[j].x), y: st.line[j].y + x.t * (st.line[j + 1].y - st.line[j].y) }; const d = dist(c, st.at); if (d < bd && !inp.waters.some((w) => inside(w.ring, c) || distToRing(c, w.ring) < 54)) { bd = d; g = c; } } }
    if (g === null || bd > (O().gfar ?? 3) * inp.bandCm || distToRing(g, E) > limit) { (globalThis as any).__DIA?.push({ gate: q.a.i, p, r, at: st.at, line: st.line, edge: edge0 }); held.push(`gate ${q.a.i}: ${p === null || r === null ? 'no neighbour' : g === null ? 'the street misses the side' : 'too far'}`); g = st.at; missed.push(q.a.i); }
    gates[q.a.i] = lat(g); line.push({ q: lat(g), s: q.s, pin: true });
  });
  // Gates sharing one straight side stand in the order they have on it (streets may have changed places between the edge and the side).
  { const gk = new Set(gates.filter((g) => g !== undefined).map((g) => k2(g))); let st = line.findIndex((q) => !gk.has(k2(q.q))); if (st >= 0) { line = [...line.slice(st), ...line.slice(0, st)]; for (let i = 0; i < line.length; i += 1) { let j = i + 1; while (j < line.length && gk.has(k2(line[j].q))) j += 1; if (j - i > 2) { const a = line[i].q; const run = line.slice(i + 1, j); const ss = run.map((q) => q.s); const sorted = [...run].sort((x, y) => dist(x.q, a) - dist(y.q, a)); if (sorted.some((q, t) => q !== run[t])) sorted.forEach((q, t) => { line[i + 1 + t] = { ...q, s: ss[t] }; }); } i = Math.max(i, j - 1); } } }
  // The laws: a side out of the band, over water or through the core is halved at the edge's own farthest point.
  const crossed = { ring: [] as LatticePoint[], crossings, keep: new Set<string>(crossings.flatMap((c) => [k2(c.entry), k2(c.exit)])) };
  const wet = wetSides([...inp.waters.map((w) => [...w.ring]), ...inp.core.map((c) => [...c])] as never, inp.waters.length, crossings.map((c) => c.course)); let halved = 0;
  const coreCut = (a: XY, b: XY): boolean => inp.core.some((c) => c.some((q, i) => segmentsCross(a, b, q, c[(i + 1) % c.length])));
  for (let g = 0; g < 10; g += 1) { const add: { q: LatticePoint; s: number; pin: boolean }[] = []; for (let i = 0; i < line.length; i += 1) { const a = line[i], b = line[(i + 1) % line.length]; if (crossings.some((c) => k2(c.entry) === k2(a.q) && k2(c.exit) === k2(b.q))) continue; let D = b.s - a.s; while (D <= 0) D += L; if (D > L / 2 && line.length > 6) continue; if (D < 150) continue; if ((sideHolds(a.q, b.q, E, limit) || sideDeparture(a.q, b.q, E, limit) <= limit) && !wet.over(a.q, b.q) && !coreCut(a.q, b.q)) continue;
      let far = -1, fs = 0, fq: XY | null = null; for (let v = 0; v < n; v += 1) { let s = cum[v] - a.s; while (s < 0) s += L; while (s >= L) s -= L; if (s <= 1 || s >= D - 1) continue; const e = footOn(R[v], a.q, b.q).d2; if (e > far) { far = e; fs = a.s + s; fq = R[v]; } } if (fq === null || far < 4 || O().mid !== false) { fs = a.s + D / 2; fq = at(fs); } add.push({ q: lat(fq), s: fs, pin: false }); }
    if (add.length === 0) break; halved += add.length; line = [...line, ...add].sort((x, y) => ((x.s % L) + L) % L - (((y.s % L) + L) % L)); }
  line.sort((x, y) => (((x.s % L) + L) % L) - (((y.s % L) + L) % L));
  // No side longer than a tenth over PART: equal parts on the straight side itself.
  const laidPts: LatticePoint[] = []; line.forEach((q, i) => { laidPts.push(q.q); const b = line[(i + 1) % line.length]; if (crossings.some((c) => k2(c.entry) === k2(q.q) && k2(c.exit) === k2(b.q))) return; const l = dist(q.q, b.q); if (l <= 1.1 * PART) return; const N = Math.ceil(l / PART - 1e-9); for (let j = 1; j < N; j += 1) laidPts.push(lat({ x: q.q.x + (j * (b.q.x - q.q.x)) / N, y: q.q.y + (j * (b.q.y - q.q.y)) / N })); });
  const out = openRing(laidPts); crossed.ring = out;
  if (area2(out) <= 0) return { why: 'turned inside out' };
  if (selfTouches(out)) return { why: 'touches itself' };
  crossings.forEach((c, k) => { const i = out.findIndex((q) => k2(q) === k2(c.entry)), M = out.length, j = (i + 1) % M; const t = wrap(head(out[j], out[(j + 1) % M]) - head(out[(i + M - 1) % M], out[i])) / DEG; const sl = slots.findIndex((q) => q.a?.kind === 'water' && q.a.i === k); const nb = (d: number): string => { const v = (sl + d + m) % m; return `${slots[v].a?.kind ?? 'free'}:${String(Math.round(off[v]))}:${pts[v] ? String(Math.round(distToRing(pts[v]!, E))) : '-'}`; }; (globalThis as any).__DIA?.push({ fin: k, t, nb: [nb(-2), nb(-1), nb(1), nb(2)], halved, limit, c: c.course, near: [-3, -2, -1, 0, 1, 2, 3, 4].map((d) => out[(i + d + M) % M]) }); });
  const isCross = (a: XY, b: XY): boolean => crossings.some((c) => k2(c.entry) === k2(a) && k2(c.exit) === k2(b));
  for (let i = 0; i < out.length; i += 1) { const a = out[i], b = out[(i + 1) % out.length]; if (isCross(a, b)) continue; if (wet.over(a, b)) (globalThis as any).__DIA?.push({ wet: [a, b], out, edge: edge0, waters: inp.waters.map((w) => w.ring), core: inp.core, cross: crossings.map((c) => c.course) }); if (wet.over(a, b)) { let by = -1, bd = Infinity; crossings.forEach((q, z) => { const e = Math.min(dist(q.entry, a), dist(q.exit, a), dist(q.entry, b), dist(q.exit, b)); if (e < bd) { bd = e; by = z; } }); return { why: `wet side at ${k2(a)}`, by }; } if (coreCut(a, b)) return { why: 'core' }; if (!sideHolds(a, b, E, limit) && sideDeparture(a, b, E, limit) > limit) return { why: `band at ${k2(a)}` }; }
  // Every gate and crossing is read over 70 m arms on the finished line; one outward by more than 10 degrees is told.
  { const M = out.length; const c0 = [0]; for (let i = 0; i < M; i += 1) c0.push(c0[i] + dist(out[i], out[(i + 1) % M])); const T = c0[M]; const on = (s0: number): XY => { let v = s0 % T; if (v < 0) v += T; let lo = 0, hi = M; while (hi - lo > 1) { const mm = (lo + hi) >> 1; if (c0[mm] <= v) lo = mm; else hi = mm; } const A = out[lo], B = out[(lo + 1) % M], l = c0[lo + 1] - c0[lo], f = l > 0 ? (v - c0[lo]) / l : 0; return { x: A.x + f * (B.x - A.x), y: A.y + f * (B.y - A.y) }; };
    const turn = (a: XY, b: XY): number => { const i = out.findIndex((q) => k2(q) === k2(a)), j = out.findIndex((q) => k2(q) === k2(b)); return i < 0 || j < 0 ? 0 : wrap(head(b, on(c0[j] + 7000)) - head(on(c0[i] - 7000), a)) / DEG; };
    gates.forEach((g, i) => { const t = turn(g, g); if (t > 10 && !held.some((h) => h.startsWith(`gate ${i}:`))) held.push(`gate ${i}: turns ${t.toFixed(1)} outward`); }); crossings.forEach((c, i) => { const t = turn(c.entry, c.exit); if (t > 10 && !held.some((h) => h.startsWith(`water ${i}:`))) held.push(`water ${i}: turns ${t.toFixed(1)} outward`); }); }
  // A street that missed its side is centred, for the next pass, where it crosses the wall as laid without its gate.
  const centres: XY[] = gates.slice(); if (O().next !== false) for (const i of missed) { const l = out.filter((q) => k2(q) !== k2(gates[i])), st = inp.streets[i]; let bd = Infinity; for (let j = 0; j + 1 < st.line.length; j += 1) for (let z = 0; z < l.length; z += 1) { const x = crossParams(st.line[j], st.line[j + 1], l[z], l[(z + 1) % l.length]); if (x === null) continue; const c = { x: st.line[j].x + x.t * (st.line[j + 1].x - st.line[j].x), y: st.line[j].y + x.t * (st.line[j + 1].y - st.line[j].y) }; const d = dist(c, st.at); if (d < bd && d < (O().far ?? 3) * inp.bandCm) { bd = d; centres[i] = c; } } }
  void d2;
  const ground = (l: readonly XY[]): number[] => groundOf(l, inp.height, inp.waters);
  const gw = ground(out), ge = ground(E);
  return { ground: { up: gw[0] - ge[0], fall: gw[1], fallEdge: ge[1], crest: gw[2], crestEdge: ge[2], bank: gw[3], bankEdge: ge[3] }, line: out, gates, next: centres, held, crossed, halved, offsets: off, side: inp.streets.map((_g, i) => { const a = anchors.find((x) => x.kind === 'gate' && x.i === i); if (a === undefined) return 0; let d = Math.abs(param(gates[i]) - a.s0); d = Math.min(d, L - d); return d; }) };
}

/** The terrain's height at a point, between the four nearest cells (m). */
export function heightAt(t: { cellCm: number; cols: number; rows: number; originX: number; originY: number; heightCm: ArrayLike<number> }): (p: XY) => number {
  // Quadratic B-splines over the nine nearest cells: no kink at a cell's edge.
  const f = (p: XY): number => { const fx = Math.min(t.cols - 2, Math.max(1, (p.x - t.originX) / t.cellCm - 0.5)), fy = Math.min(t.rows - 2, Math.max(1, (p.y - t.originY) / t.cellCm - 0.5)); const c = Math.min(t.cols - 2, Math.max(1, Math.round(fx))), r = Math.min(t.rows - 2, Math.max(1, Math.round(fy))), u = fx - c, v = fy - r; const w = (d: number): number[] => [0.5 * (0.5 - d) ** 2, 0.75 - d * d, 0.5 * (0.5 + d) ** 2]; const wx = w(u), wy = w(v); let h = 0; for (let j = 0; j < 3; j += 1) for (let i = 0; i < 3; i += 1) h += wx[i] * wy[j] * t.heightCm[(r + j - 1) * t.cols + c + i - 1]; return 0.01 * h; }; (f as any).terrain = t; return f;
}

  // What ground the wall stands on against the edge: the mean height (m), how far the ground falls 50 m outside it (m), the share of its length on a crest
  // (lower both 50 m outside and 50 m inside), and the share within 15 m of a bank.
export function groundOf(l: readonly XY[], height: (p: XY) => number, waters: readonly { ring: readonly XY[] }[]): number[] { let w = 0, h = 0, f = 0, cre = 0, bank = 0; for (let i = 0; i < l.length; i += 1) { const a = l[i], b = l[(i + 1) % l.length], len = dist(a, b); if (len === 0) continue; const N = Math.max(1, Math.round(len / 1000)); for (let t = 0; t < N; t += 1) { const u = (t + 0.5) / N; const p = { x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y) }; const nx = (b.y - a.y) / len, ny = -(b.x - a.x) / len; const hp = height(p), o = height({ x: p.x + 5000 * nx, y: p.y + 5000 * ny }), q = height({ x: p.x - 5000 * nx, y: p.y - 5000 * ny }); const g = len / N; w += g; h += g * hp; f += g * (hp - o); if (hp > o && hp > q) cre += g; if (waters.some((x) => distToRing(p, x.ring) < 1500)) bank += g; } } return [h / w, f / w, cre / w, bank / w]; }
