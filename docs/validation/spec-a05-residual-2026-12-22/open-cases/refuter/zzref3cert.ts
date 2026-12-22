// REFUTER 3 COPY of zzcert2.ts (knobs on globalThis.__ref3: shm, tm margins in cm; full, fullBase seat enumeration)
// PROBE (zzcert2: the review-corrected certificate — R1's pair join, R2's chain-wide gates — with every join TAGGED, so a
// verdict can be re-read with one class of joins left out and a connection's witness listed)
// PROBE (spec child's worktree only; never in the tree): THE BAND SEARCH, written from §3.6 / §3.10 / §3.3 with its own
// predicates (it imports nothing from src/insert). Two halves:
//
//   certify()   — EXHAUSTIVE over the lattice points of one input segment's fidelity band: a flood over every lattice
//                 point, steps blocked by existing edges, joined only at GATES (a usable vertex, a seat on an edge of
//                 level ≤ n). A lawful route is a connected curve inside the band that meets existing edges only at
//                 gates, so if the flood from the points within the bound of pa never reaches one within the bound of pb,
//                 NO lawful route exists. Every row is read at its WIDEST (README, 'the certificate').
//   candidate() — a visibility search over a sparse set of lattice points under the NARROW readings: a path is only a
//                 CANDIDATE, proven by committing it through the kernel and judging the commit against the original
//                 input (zzverify.test.ts).
export interface Dump {
  verts: number[][]; // [x, y, level, flags]
  edges: number[][]; // [u, w, level]
  faces: number[][][][]; // per level: records: rings as flat [x0, y0, x1, y1, …] (outer first)
}

const MIN2 = 625; // minEdge²
const ATT2 = 676; // attractCm²
export const F2 = 5408; // 8 · attractCm²
const HOTN = 5041; // 0.71² · 10⁴
const EXACT = 9007199254740992;

function orient(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  const v = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(v) < EXACT / 4) return v;
  const b = (BigInt(bx) - BigInt(ax)) * (BigInt(cy) - BigInt(ay)) - (BigInt(by) - BigInt(ay)) * (BigInt(cx) - BigInt(ax));
  return b > 0n ? 1 : b < 0n ? -1 : 0;
}
function cmpSq(o: number, r2: number, l2: number): number {
  // sign of o² − r2 · l2, exact
  const lhs = o * o;
  const rhs = r2 * l2;
  if (lhs < EXACT && rhs < EXACT) return lhs - rhs;
  if (Math.abs(lhs - rhs) > 1e-6 * rhs) return lhs - rhs;
  const d = BigInt(o) * BigInt(o) - BigInt(r2) * BigInt(l2);
  return d > 0n ? 1 : d < 0n ? -1 : 0;
}
/** dist(q, segment a–b)² < r2 (strict), exact. */
export function closer(qx: number, qy: number, ax: number, ay: number, bx: number, by: number, r2: number): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const vx = qx - ax;
  const vy = qy - ay;
  const dot = vx * dx + vy * dy;
  if (dot <= 0 || l2 === 0) return vx * vx + vy * vy < r2;
  if (dot >= l2) return (qx - bx) * (qx - bx) + (qy - by) * (qy - by) < r2;
  return cmpSq(vx * dy - vy * dx, r2, l2) < 0;
}
/** dist(q, segment a–b)² ≤ r2 (inclusive), exact. */
export function within(qx: number, qy: number, ax: number, ay: number, bx: number, by: number, r2: number): boolean {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const vx = qx - ax;
  const vy = qy - ay;
  const dot = vx * dx + vy * dy;
  if (dot <= 0 || l2 === 0) return vx * vx + vy * vy <= r2;
  if (dot >= l2) return (qx - bx) * (qx - bx) + (qy - by) * (qy - by) <= r2;
  return cmpSq(vx * dy - vy * dx, r2, l2) <= 0;
}
/** Do the closed segments a–b and c–d share a point? Exact. */
function meet(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  if (Math.max(ax, bx) < Math.min(cx, dx) || Math.max(cx, dx) < Math.min(ax, bx) || Math.max(ay, by) < Math.min(cy, dy) || Math.max(cy, dy) < Math.min(ay, by)) return false;
  const o1 = orient(ax, ay, bx, by, cx, cy);
  const o2 = orient(ax, ay, bx, by, dx, dy);
  const o3 = orient(cx, cy, dx, dy, ax, ay);
  const o4 = orient(cx, cy, dx, dy, bx, by);
  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) return true;
  const on = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): boolean => Math.min(px, qx) <= rx && rx <= Math.max(px, qx) && Math.min(py, qy) <= ry && ry <= Math.max(py, qy);
  if (o1 === 0 && on(ax, ay, bx, by, cx, cy)) return true;
  if (o2 === 0 && on(ax, ay, bx, by, dx, dy)) return true;
  if (o3 === 0 && on(cx, cy, dx, dy, ax, ay)) return true;
  if (o4 === 0 && on(cx, cy, dx, dy, bx, by)) return true;
  return false;
}
/** Is q strictly inside the polygon (crossing number; on the boundary → false)? Exact. */
function insideRing(xs: number[], ys: number[], qx: number, qy: number): boolean {
  let inside = false;
  const k = xs.length;
  for (let i = 0; i < k; i++) {
    const ax = xs[i];
    const ay = ys[i];
    const bx = xs[(i + 1) % k];
    const by = ys[(i + 1) % k];
    const o = orient(ax, ay, bx, by, qx, qy);
    if (o === 0 && Math.min(ax, bx) <= qx && qx <= Math.max(ax, bx) && Math.min(ay, by) <= qy && qy <= Math.max(ay, by)) return false;
    if ((ay > qy) !== (by > qy)) {
      if (by > ay ? o > 0 : o < 0) inside = !inside;
    }
  }
  return inside;
}

interface Local {
  V: number[][];
  E: number[][];
  deg: number[][];
  nbr: number[][];
  usable: boolean[];
  lv: number[];
  le: number[];
  inRecord2: (which: 'finer' | 'l0', x2: number, y2: number) => boolean;
  hasFiner: boolean;
}

function localOf(d: Dump, n: number, pa: [number, number], pb: [number, number], reach: number): Local {
  const V = d.verts;
  const E = d.edges;
  const deg: number[][] = V.map(() => []);
  E.forEach(([u, w], e) => {
    deg[u].push(e);
    deg[w].push(e);
  });
  const usable = V.map((v, i) => v[2] <= n || deg[i].some((e) => E[e][2] <= n));
  const nbr = V.map((_, i) => deg[i].map((e) => (E[e][0] === i ? E[e][1] : E[e][0])));
  const [ax, ay] = pa;
  const [bx, by] = pb;
  const lv: number[] = [];
  V.forEach((v, i) => {
    if (within(v[0], v[1], ax, ay, bx, by, reach * reach)) lv.push(i);
  });
  const minX = Math.min(ax, bx) - reach;
  const maxX = Math.max(ax, bx) + reach;
  const minY = Math.min(ay, by) - reach;
  const maxY = Math.max(ay, by) + reach;
  const le: number[] = [];
  E.forEach(([u, w], e) => {
    const x1 = V[u][0];
    const y1 = V[u][1];
    const x2 = V[w][0];
    const y2 = V[w][1];
    if (Math.max(x1, x2) < minX || Math.min(x1, x2) > maxX || Math.max(y1, y2) < minY || Math.min(y1, y2) > maxY) return;
    // near the band: an end within reach, or the edge meets the segment's reach
    if (within(x1, y1, ax, ay, bx, by, reach * reach) || within(x2, y2, ax, ay, bx, by, reach * reach) || within(ax, ay, x1, y1, x2, y2, reach * reach) || within(bx, by, x1, y1, x2, y2, reach * reach) || meet(ax, ay, bx, by, x1, y1, x2, y2)) le.push(e);
  });
  const ringsOf = (level: number): { xs: number[]; ys: number[]; b: number[] }[][] => (d.faces[level] ?? []).map((rec) => rec.map((ring) => {
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k < ring.length; k += 2) {
      xs.push(2 * ring[k]);
      ys.push(2 * ring[k + 1]);
    }
    return { xs, ys, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] };
  }));
  const finer = n < 4 ? ringsOf(n + 1) : [];
  const l0 = n >= 1 ? ringsOf(0) : [];
  const inRecord2 = (which: 'finer' | 'l0', x2: number, y2: number): boolean => {
    for (const rec of which === 'finer' ? finer : l0) {
      const o = rec[0];
      if (x2 < o.b[0] || x2 > o.b[1] || y2 < o.b[2] || y2 > o.b[3]) continue;
      if (!insideRing(o.xs, o.ys, x2, y2)) continue;
      if (rec.slice(1).some((r) => insideRing(r.xs, r.ys, x2, y2))) continue;
      return true;
    }
    return false;
  };
  return { V, E, deg, nbr, usable, lv, le, inRecord2, hasFiner: finer.length > 0 };
}

export interface Certificate {
  verdict: 'connected' | 'cut';
  band: number; // lattice points of the band (within the bound of the segment)
  flooded: number; // lattice points the flood may stand on (in the band grown by 3 cm)
  cells: number;
  gates: { vtx: number; seat: number };
  startPoints: number;
  endPoints: number;
  reachedPoints: number;
  walls: string[]; // for a cut: the existing edges with the reached side on one side only
  unsplittable: number; // edges of level ≤ n near the band no point of which can be a seat
  conflicts: number; // pairs of hosts no lawful route splits both of
  annulus: number; // vertices in the 6 cm ring just outside the band whose surroundings were merged (a wider reading)
  ms: number;
  by?: Record<string, boolean>;
  tagCount?: Record<string, number>;
  witness?: string[];
  shadowed?: number;
  tightPairs?: number;
  triples?: string[];
  fans?: string[];
  fanVisited?: number;
  fanCapped?: number;
}

/**
 * THE CERTIFICATE. The band B = lattice points within the bound of pa–pb; the flood's ground B⁺ = lattice points within the
 * bound + 3 cm (so a path round a tip just inside the band's rim is not lost). A unit step is open unless its closed
 * segment meets an existing edge; a point on an existing edge, strictly inside a finer face record (kept content), or —
 * for n ≥ 1 — in no L0 face record is closed. Gates join the cells round them (points within 2 cm): a usable vertex of B
 * (level ≤ n, or on a route of level ≤ n); a seat — a lattice point of B within the hot pixel of an edge of level ≤ n,
 * strictly inside it, at least minEdge from its two ends, and clear by minEdge of every other vertex and edge except
 * where §3.10's one-ring could exempt it through a route neighbour. Gates on one edge are joined (a shared stretch).
 */
export interface RefOpt { rules?: string; pair?: boolean; wide?: [[number, number], [number, number]][]; off?: string[]; witness?: boolean; shadow?: boolean; triples?: boolean; fans?: boolean; otherRuns?: [[number, number], [number, number]][] }
export function certify2(d: Dump, n: number, pa: [number, number], pb: [number, number], opt: RefOpt = {}): Certificate {
  const others = (opt.wide ?? []).filter(([a, b]) => !(a[0] === pa[0] && a[1] === pa[1] && b[0] === pb[0] && b[1] === pb[1]));
  const inAny = (x: number, y: number): boolean => within(x, y, pa[0], pa[1], pb[0], pb[1], F2) || others.some(([a, b]) => within(x, y, a[0], a[1], b[0], b[1], F2));
  const nearOther = (f: number): boolean => { const [s, t] = d.edges[f]; const [x1, y1] = d.verts[s]; const [x2, y2] = d.verts[t]; return others.some(([a, b]) => meet(a[0], a[1], b[0], b[1], x1, y1, x2, y2) || within(x1, y1, a[0], a[1], b[0], b[1], F2) || within(x2, y2, a[0], a[1], b[0], b[1], F2) || within(a[0], a[1], x1, y1, x2, y2, F2) || within(b[0], b[1], x1, y1, x2, y2, F2)); };
  const R = (k: string): boolean => opt.wide !== undefined && (opt.rules ?? 'UVPNHC').includes(k);
  const HOT = R('H') ? 20164 : HOTN;
  const K3 = (globalThis as { __ref3?: { shm?: number; tm?: number; full?: boolean; fullBase?: boolean; hotExact?: boolean } }).__ref3 ?? {};
  // hotExact: an edge with no end finer than itself is a whole run (items.ts `routeRun`): its hot pixel is the placement rule's 0.71 cm, exactly; a sub-edge of a longer run keeps the wide 1.42
  const hot3 = (u: number, w: number, level: number): number => (K3.hotExact === true ? (d.verts[u][2] > level || d.verts[w][2] > level ? 20164 : HOTN) : HOT);
  const SH2 = (25 - (K3.shm ?? 0)) ** 2;
  const TM2 = (25 - (K3.tm ?? 0)) ** 2;
  const rng3 = (f: number, on: boolean | undefined): number[] => (on === true ? [Math.floor(f) - 2, Math.floor(f) - 1, Math.floor(f), Math.ceil(f), Math.ceil(f) + 1, Math.ceil(f) + 2] : [Math.floor(f), Math.ceil(f)]);
  const gateIn = (k: string, x: number, y: number): boolean => (R(k) ? inAny(x, y) : within(x, y, pa[0], pa[1], pb[0], pb[1], F2));
  const t0 = Date.now();
  const G = 3;
  const RB = 77; // ⌈√5408⌉ + 3
  const FP2 = 5859; // (√5408 + 3)² = 5858.2… rounded up
  const L = localOf(d, n, pa, pb, RB + 30);
  const { V, E, deg, nbr, usable, lv, le } = L;
  const [ax, ay] = pa;
  const [bx, by] = pb;
  const minX = Math.min(ax, bx) - RB - 1;
  const maxX = Math.max(ax, bx) + RB + 1;
  const minY = Math.min(ay, by) - RB - 1;
  const maxY = Math.max(ay, by) + RB + 1;
  const Wd = maxX - minX + 1;
  const Ht = maxY - minY + 1;
  const idx = (x: number, y: number): number => (y - minY) * Wd + (x - minX);
  // state: 0 outside B⁺, 1 open, 2 closed
  const st = new Uint8Array(Wd * Ht);
  const bH = new Uint8Array(Wd * Ht); // step (x, y)–(x+1, y) blocked
  const bV = new Uint8Array(Wd * Ht); // step (x, y)–(x, y+1) blocked
  const wallH = new Int32Array(Wd * Ht).fill(-1);
  const wallV = new Int32Array(Wd * Ht).fill(-1);
  // how many edges meet each step, and how many of them are leaky: a step ONE edge meets is 'clean' (its two ends lie on
  // that edge's two sides and on no other's)
  const metH = new Uint8Array(Wd * Ht);
  const metV = new Uint8Array(Wd * Ht);
  const leakH = new Uint8Array(Wd * Ht);
  const leakVv = new Uint8Array(Wd * Ht);
  let band = 0;
  let flooded = 0;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!within(x, y, ax, ay, bx, by, FP2)) continue;
      if (within(x, y, ax, ay, bx, by, F2)) band += 1;
      let closed = false;
      if (L.hasFiner && L.inRecord2('finer', 2 * x, 2 * y)) closed = true;
      if (!closed && n >= 1 && !L.inRecord2('l0', 2 * x, 2 * y)) closed = true;
      st[idx(x, y)] = closed ? 2 : 1;
    }
  }
  // A LEAK VERTEX: usable, or joined to a usable vertex — a new arc may pass nearer than minEdge to it (§3.10's one-ring:
  // it is, or is joined to, a route vertex), so the lattice path beside such an arc may be cut by its edges: both sides of
  // every edge at a leak vertex standing in B⁺ are joined (a wider reading; a usable vertex of B is a gate anyway).
  const leakV = V.map((_, i) => usable[i] || nbr[i].some((q) => usable[q]));
  // rasterise the edges: closed points and blocked steps
  for (const e of le) {
    const [u, w] = E[e];
    const leaky = (leakV[u] && within(V[u][0], V[u][1], ax, ay, bx, by, FP2)) || (leakV[w] && within(V[w][0], V[w][1], ax, ay, bx, by, FP2));
    const x1 = V[u][0];
    const y1 = V[u][1];
    const x2 = V[w][0];
    const y2 = V[w][1];
    const ylo = Math.max(minY, Math.min(y1, y2) - 1);
    const yhi = Math.min(maxY, Math.max(y1, y2) + 1);
    for (let y = ylo; y <= yhi; y++) {
      // the edge's x-range inside the strip [y − 1, y + 1]
      let xlo: number;
      let xhi: number;
      if (y1 === y2) {
        xlo = Math.min(x1, x2);
        xhi = Math.max(x1, x2);
      } else {
        const t0y = Math.max(Math.min(y1, y2), y - 1);
        const t1y = Math.min(Math.max(y1, y2), y + 1);
        if (t0y > t1y) continue;
        const xa = x1 + ((t0y - y1) * (x2 - x1)) / (y2 - y1);
        const xb = x1 + ((t1y - y1) * (x2 - x1)) / (y2 - y1);
        xlo = Math.min(xa, xb);
        xhi = Math.max(xa, xb);
      }
      const cl = Math.max(minX, Math.floor(xlo) - 2);
      const ch = Math.min(maxX, Math.ceil(xhi) + 2);
      for (let x = cl; x <= ch; x++) {
        const i = idx(x, y);
        if (st[i] === 0) continue;
        if (st[i] === 1 && meet(x, y, x, y, x1, y1, x2, y2)) st[i] = 2;
        if (x < maxX && meet(x, y, x + 1, y, x1, y1, x2, y2)) {
          if (!bH[i]) { bH[i] = 1; wallH[i] = e; }
          if (metH[i] < 255) metH[i] += 1;
          if (leaky && leakH[i] < 255) leakH[i] += 1;
        }
        if (y < maxY && meet(x, y, x, y + 1, x1, y1, x2, y2)) {
          if (!bV[i]) { bV[i] = 1; wallV[i] = e; }
          if (metV[i] < 255) metV[i] += 1;
          if (leaky && leakVv[i] < 255) leakVv[i] += 1;
        }
      }
    }
  }
  // flood: cells
  const cell = new Int32Array(Wd * Ht).fill(-1);
  let cells = 0;
  const stack: number[] = [];
  for (let i0 = 0; i0 < Wd * Ht; i0++) {
    if (st[i0] !== 1 || cell[i0] >= 0) continue;
    cell[i0] = cells;
    stack.push(i0);
    while (stack.length > 0) {
      const i = stack.pop() as number;
      flooded += 1;
      const x = i % Wd;
      const y = (i - x) / Wd;
      if (x + 1 < Wd && !bH[i] && st[i + 1] === 1 && cell[i + 1] < 0) { cell[i + 1] = cells; stack.push(i + 1); }
      if (x > 0 && !bH[i - 1] && st[i - 1] === 1 && cell[i - 1] < 0) { cell[i - 1] = cells; stack.push(i - 1); }
      if (y + 1 < Ht && !bV[i] && st[i + Wd] === 1 && cell[i + Wd] < 0) { cell[i + Wd] = cells; stack.push(i + Wd); }
      if (y > 0 && !bV[i - Wd] && st[i - Wd] === 1 && cell[i - Wd] < 0) { cell[i - Wd] = cells; stack.push(i - Wd); }
    }
    cells += 1;
  }
  // union-find over cells and gates. Every join is RECORDED with the host edge it rests on (−1: none), so the search can
  // be replayed with some hosts closed (the conflict pairs below).
  let parent: number[] = [];
  let items = cells;
  const find = (i: number): number => {
    let r = i;
    while (parent[r] !== r) r = parent[r];
    while (parent[i] !== r) {
      const nx = parent[i];
      parent[i] = r;
      i = nx;
    }
    return r;
  };
  const joins: number[] = []; // triples: host edge or −1, a, b
  let hostOf = -1;
  let tag = 'x';
  const desc = new Map<number, string>();
  const tags: string[] = [];
  const union = (x: number, y: number): void => {
    joins.push(hostOf, x, y);
    tags.push(tag);
  };
  const newItem = (): number => {
    items += 1;
    return items - 1;
  };
  // the cells round a gate: the open points within r of it that no edge but the gate's own separates from it
  const joinRound = (item: number, x: number, y: number, r: number, own: (e: number) => boolean): void => {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const xx = x + dx;
      const yy = y + dy;
      if (xx < minX || xx > maxX || yy < minY || yy > maxY) continue;
      const c = cell[idx(xx, yy)];
      if (c < 0) continue;
      let cutOff = false;
      for (const e of le) {
        if (own(e)) continue;
        if (meet(x, y, xx, yy, V[E[e][0]][0], V[E[e][0]][1], V[E[e][1]][0], V[E[e][1]][1])) { cutOff = true; break; }
      }
      if (!cutOff) union(item, c);
    }
  };
  // the leak: a step every edge it meets is leaky joins its two ends
  for (let i = 0; i < Wd * Ht; i++) {
    tag = 'leak';
    if (metH[i] > 0 && metH[i] === leakH[i] && cell[i] >= 0 && i + 1 < Wd * Ht && cell[i + 1] >= 0) union(cell[i], cell[i + 1]);
    if (metV[i] > 0 && metV[i] === leakVv[i] && cell[i] >= 0 && i + Wd < Wd * Ht && cell[i + Wd] >= 0) union(cell[i], cell[i + Wd]);
  }
  // the cells along an edge's two sides: the ends of its clean steps
  const sides = new Map<number, number[]>();
  for (let i = 0; i < Wd * Ht; i++) {
    if (metH[i] === 1 && wallH[i] >= 0) {
      let l = sides.get(wallH[i]);
      if (l === undefined) sides.set(wallH[i], (l = []));
      if (cell[i] >= 0) l.push(cell[i]);
      if (cell[i + 1] >= 0) l.push(cell[i + 1]);
    }
    if (metV[i] === 1 && wallV[i] >= 0 && i + Wd < Wd * Ht) {
      let l = sides.get(wallV[i]);
      if (l === undefined) sides.set(wallV[i], (l = []));
      if (cell[i] >= 0) l.push(cell[i]);
      if (cell[i + Wd] >= 0) l.push(cell[i + Wd]);
    }
  }
  const joinSides = (item: number, e: number): void => {
    for (const c of sides.get(e) ?? []) union(item, c);
  };
  const inB = (x: number, y: number): boolean => within(x, y, ax, ay, bx, by, F2);
  const vGate = new Map<number, number>();
  let nVtx = 0;
  let nSeat = 0;
  let annulus = 0;
  const startItems: number[] = [];
  const endItems: number[] = [];
  // the route passes within the bound of pa and of pb (the segment-to-route half); the lattice point beside it up to 2 cm more
  const nearA = (x: number, y: number): boolean => (x - ax) ** 2 + (y - ay) ** 2 <= 5710;
  const nearB = (x: number, y: number): boolean => (x - bx) ** 2 + (y - by) ** 2 <= 5710;
  for (const i of lv) {
    const [x, y] = V[i];
    if (inB(x, y)) {
      if (!usable[i]) continue;
      const g = newItem();
      desc.set(g, `v(${x},${y})`);
      vGate.set(i, g);
      nVtx += 1;
      tag = 'vr';
      joinRound(g, x, y, 2, (e) => E[e][0] === i || E[e][1] === i);
      tag = 'vs';
      for (const e of deg[i]) joinSides(g, e);
      if (nearA(x, y)) startItems.push(g, -1);
      if (nearB(x, y)) endItems.push(g, -1);
    } else if (leakV[i] && within(x, y, ax, ay, bx, by, FP2)) annulus += 1; // a leak vertex in the 3 cm rim: counted
  }
  const unsplittableEarly = (s0: number, t0v: number): boolean => {
    for (const [x, y] of [[s0, t0v], [t0v, s0]] as const) {
      if (usable[x] && gateIn('U', V[x][0], V[x][1])) continue;
      for (const e of deg[y]) {
        const w = E[e][0] === y ? E[e][1] : E[e][0];
        if (w === x || nbr[x].includes(w)) continue;
        if (closer(V[x][0], V[x][1], V[y][0], V[y][1], V[w][0], V[w][1], MIN2)) return true;
      }
    }
    return false;
  };
  // seats, pass 1: (i), (ii) and the vertex half of (iii) — per edge of level ≤ n
  let shadowed = 0;
  const base = new Map<number, [number, number][]>();
  for (const e of le) {
    const [u, w, level] = E[e];
    if (level > n) continue;
    const x1 = V[u][0];
    const y1 = V[u][1];
    const x2 = V[w][0];
    const y2 = V[w][1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    const seen = new Set<number>();
    const list: [number, number][] = [];
    const shOf = (p: number, q: number): number[] => (opt.shadow === true ? nbr[p].filter((z) => z !== q && !nbr[q].includes(z) && !(usable[z] && gateIn('U', V[z][0], V[z][1])) && closer(V[z][0], V[z][1], x1, y1, x2, y2, MIN2)) : []);
    const shU = shOf(u, w);
    const shW = shOf(w, u);
    for (let k = 0; k <= steps; k++) {
      const fx = x1 + (dx * k) / steps;
      const fy = y1 + (dy * k) / steps;
      for (const x of rng3(fx, K3.fullBase)) for (const y of rng3(fy, K3.fullBase)) {
        if (x < minX || x > maxX || y < minY || y > maxY) continue;
        const key = idx(x, y);
        if (seen.has(key)) continue;
        seen.add(key);
        if (!inB(x, y)) continue;
        const dot = (x - x1) * dx + (y - y1) * dy;
        if (dot <= 0 || dot >= l2) continue;
        const oo = dx * (y - y1) - dy * (x - x1);
        if (oo * oo * 10000 > hot3(u, w, level) * l2) continue; // (i)
        if ((x - x1) ** 2 + (y - y1) ** 2 < MIN2 || (x - x2) ** 2 + (y - y2) ** 2 < MIN2) continue; // (ii)
        // THE SHADOW (§3.10's one-ring after a split): a vertex z joined to u and not to w that stands nearer than minEdge
        // to u–w is lawful only through u's ring; the piece seat–w is at neither z nor a neighbour of z (z is no route
        // vertex of the chain), so it must clear z — and the same from w
        if (opt.shadow === true && (shU.some((z) => closer(V[z][0], V[z][1], x, y, x2, y2, SH2)) || shW.some((z) => closer(V[z][0], V[z][1], x, y, x1, y1, SH2)))) { shadowed += 1; continue; }
        // (iii), vertices, at its widest: another vertex nearer than minEdge only where each of its neighbours could be the seat's
        let okSeat = true;
        for (const i of lv) {
          if (i === u || i === w) continue;
          if ((x - V[i][0]) ** 2 + (y - V[i][1]) ** 2 < MIN2 && !nbr[i].every((q) => q === u || q === w || (usable[q] && gateIn('V', V[q][0], V[q][1])))) { okSeat = false; break; }
        }
        if (okSeat) list.push([x, y]);
      }
    }
    base.set(e, list);
  }
  for (const e of le) if (E[e][2] <= n && unsplittableEarly(E[e][0], E[e][1])) base.set(e, []);
  // pass 2: (iii), edges. An edge f outside the seat's one-ring nearer than minEdge is lawful only where f is at a ROUTE
  // NEIGHBOUR of the seat (§3.10's one-ring): a usable end of f standing in B, or a pass-1 seat g of f that a new edge
  // q–g can join (at least minEdge long, meeting no existing edge but the two hosts) — the step across a sliver.
  // A split of s–t ends the exemption between its ends (§3.10's one-ring): s must then clear every edge t–w whose far end
  // is no neighbour of s — unless s can itself be a route vertex (usable, in B) and so gain a neighbour. Where it cannot,
  // NO point of s–t is a seat (the kernel's placement reads the same row: placement.ts `splitEndsBreachClearance`).
  const unsplittable = (s0: number, t0v: number): boolean => {
    for (const [x, y] of [[s0, t0v], [t0v, s0]] as const) {
      if (usable[x] && gateIn('U', V[x][0], V[x][1])) continue;
      for (const e of deg[y]) {
        const w = E[e][0] === y ? E[e][1] : E[e][0];
        if (w === x || nbr[x].includes(w)) continue;
        if (closer(V[x][0], V[x][1], V[y][0], V[y][1], V[w][0], V[w][1], MIN2)) return true;
      }
    }
    return false;
  };
  let unsplit = 0;
  const seatCount = new Map<number, number>();
  const hostItem = new Map<number, number>();
  const valid = new Map<number, [number, number][]>();
  for (const e of le) {
    const [u, w, level] = E[e];
    if (level > n) continue;
    if (unsplittable(u, w)) {
      unsplit += 1;
      base.set(e, []);
      const gu0 = vGate.get(u);
      const gw0 = vGate.get(w);
      tag = 'ue';
      if (gu0 !== undefined && gw0 !== undefined) union(gu0, gw0);
      continue;
    }
    const host = newItem();
    desc.set(host, `h(${V[u][0]},${V[u][1]})-(${V[w][0]},${V[w][1]})`);
    hostOf = e;
    let any = false;
    const gu = vGate.get(u);
    const gw = vGate.get(w);
    hostOf = -1;
    tag = 'sh';
    if (gu !== undefined && gw !== undefined) union(gu, gw); // a shared edge joins its two ends
    hostOf = e;
    for (const [x, y] of base.get(e) ?? []) {
      let okSeat = true;
      let needs = 0;
      for (const f of le) {
        if (f === e) continue;
        const [s, t, fl] = E[f];
        if (s === u || s === w || t === u || t === w) continue;
        if (!closer(x, y, V[s][0], V[s][1], V[t][0], V[t][1], MIN2)) continue;
        if ((usable[s] && gateIn('P', V[s][0], V[s][1])) || (usable[t] && gateIn('P', V[t][0], V[t][1]))) continue;
        if (R('N') && fl <= n && nearOther(f)) continue;
        let partner = false;
        if (fl <= n) {
          for (const [gx, gy] of base.get(f) ?? []) {
            if ((gx - x) ** 2 + (gy - y) ** 2 < MIN2) continue;
            let blocked = false;
            for (const h of le) {
              if (h === e || h === f) continue;
              if (meet(x, y, gx, gy, V[E[h][0]][0], V[E[h][0]][1], V[E[h][1]][0], V[E[h][1]][1])) { blocked = true; break; }
            }
            if (!blocked) { partner = true; break; }
          }
        }
        if (!partner) { okSeat = false; break; }
        needs += 1;
      }
      // a route vertex has two route neighbours: more than two such edges cannot all be at one of them
      if (!okSeat || (needs > 2 && !R('N'))) continue;
      nSeat += 1;
      any = true;
      tag = `sr${Math.min(needs, 3)}`;
      joinRound(host, x, y, 2, (h) => h === e);
      valid.set(e, [...(valid.get(e) ?? []), [x, y]]);
      if (nearA(x, y)) startItems.push(host, e);
      if (nearB(x, y)) endItems.push(host, e);
    }
    seatCount.set(e, (seatCount.get(e) ?? 0) + (any ? 1 : 0));
    if (any) {
      hostItem.set(e, host);
      tag = 'hs';
      joinSides(host, e); // a seat joins the cells along its host's two sides
      tag = 'hv';
      if (gu !== undefined) union(host, gu);
      if (gw !== undefined) union(host, gw);
    }
    hostOf = -1;
  }
  const pairJoin: number[] = [];
  const conflicts: [number, number][] = [];
  // two edges at one vertex may lie nearer than a lattice step: a new edge from a seat of one to a seat of the other (at
  // least minEdge long, meeting no other edge) joins them with no lattice point between — the step across a thin wedge
  for (const [e, he] of hostItem) for (const [f, hf] of hostItem) {
    if (f <= e) continue;
    const sharing = E[e][0] === E[f][0] || E[e][0] === E[f][1] || E[e][1] === E[f][0] || E[e][1] === E[f][1];
    const se = valid.get(e) ?? [];
    const sf = valid.get(f) ?? [];
    const near = (pts: [number, number][], g: number): boolean => pts.every(([x, y]) => closer(x, y, V[E[g][0]][0], V[E[g][0]][1], V[E[g][1]][0], V[E[g][1]][1], MIN2));
    const tight = se.length > 0 && sf.length > 0 && near(se, f) && near(sf, e);
    if (!sharing && !tight && !opt.pair) continue;
    let joined = false;
    for (const [x, y] of se) {
      for (const [gx, gy] of sf) {
        if ((gx - x) ** 2 + (gy - y) ** 2 < MIN2) continue;
        let blocked = false;
        for (const h of le) {
          if (h === e || h === f) continue;
          if (meet(x, y, gx, gy, V[E[h][0]][0], V[E[h][0]][1], V[E[h][1]][0], V[E[h][1]][1])) { blocked = true; break; }
        }
        if (!blocked) { joined = true; break; }
      }
      if (joined) break;
    }
    if (joined) {
      if (sharing || opt.pair) pairJoin.push(e, f, he, hf);
      continue;
    }
    // A CONFLICT PAIR: every seat of each stands within minEdge of the other edge, no new edge can join a seat of one to a
    // seat of the other, and no end of either is a gate — then no lawful route splits both (README, 'conflict pairs'): two
    // seats so near each other's host are lawful only as route neighbours (§3.10's one-ring), and here they cannot be.
    if (tight && [E[e][0], E[e][1], E[f][0], E[f][1]].every((v) => !vGate.has(v) && !(usable[v] && gateIn('C', V[v][0], V[v][1]))) && !(R('C') && nearOther(e) && nearOther(f))) conflicts.push([e, f]);
  }
  if (opt.pair) for (const [v, g] of vGate) {
    const [vx, vy] = V[v];
    const clearTo = (x: number, y: number, own: number): boolean => {
      if ((vx - x) ** 2 + (vy - y) ** 2 < MIN2) return false;
      for (const h of le) { if (h === own || E[h][0] === v || E[h][1] === v) continue; if (meet(x, y, vx, vy, V[E[h][0]][0], V[E[h][0]][1], V[E[h][1]][0], V[E[h][1]][1])) return false; }
      return true;
    };
    for (const [e, he] of hostItem) if ((valid.get(e) ?? []).some(([x, y]) => clearTo(x, y, e))) { hostOf = e; tag = 'vh'; union(g, he); hostOf = -1; }
  }
  // THE TIGHT TRIANGLES (§3.10's one-ring, two seats on two hosts): seats x on X and y on Y that are not joined by the
  // route are lawful together only if x clears each piece of Y that is not at one of x's neighbours, and y each such piece
  // of X. Where NO two seats of X and Y (anywhere in the chain's bands) are, X and Y are TIGHT: a route that splits both
  // joins their seats (the seats are THIS segment's: those of its band). Three hosts tight in pairs would be joined in a ring, which no path is: a route splits at most two.
  const triples: [number, number, number][] = [];
  let tightPairs = 0;
  if (opt.triples === true) {
    const bands: [[number, number], [number, number]][] = [[pa, pb], ...others];
    const otherRuns = opt.otherRuns ?? [];
    const nearOtherRun = (f: number): boolean => { const [s0, t0] = E[f]; const [x1, y1] = V[s0]; const [x2, y2] = V[t0]; return otherRuns.some(([a, b]) => meet(a[0], a[1], b[0], b[1], x1, y1, x2, y2) || within(x1, y1, a[0], a[1], b[0], b[1], F2) || within(x2, y2, a[0], a[1], b[0], b[1], F2) || within(a[0], a[1], x1, y1, x2, y2, F2) || within(b[0], b[1], x1, y1, x2, y2, F2)); };
    const wideSeats = new Map<number, [number, number][]>();
    const seatsWide = (e: number): [number, number][] => {
      let l = wideSeats.get(e);
      if (l !== undefined) return l;
      l = [];
      const [u, w] = E[e];
      const x1 = V[u][0]; const y1 = V[u][1]; const x2 = V[w][0]; const y2 = V[w][1];
      const dx = x2 - x1; const dy = y2 - y1; const l2 = dx * dx + dy * dy;
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      const seen = new Set<string>();
      for (let k = 0; k <= steps; k++) {
        const fx = x1 + (dx * k) / steps; const fy = y1 + (dy * k) / steps;
        for (const x of rng3(fx, K3.full)) for (const y of rng3(fy, K3.full)) {
          const key = `${x},${y}`;
          if (seen.has(key)) continue;
          seen.add(key);
          if (!inB(x, y)) continue; // THIS segment's seats: the three seats are its own route's
          const dot = (x - x1) * dx + (y - y1) * dy;
          if (dot <= 0 || dot >= l2) continue;
          const oo = dx * (y - y1) - dy * (x - x1);
          if (oo * oo * 10000 > hot3(u, w, E[e][2]) * l2) continue;
          if ((x - x1) ** 2 + (y - y1) ** 2 < MIN2 || (x - x2) ** 2 + (y - y2) ** 2 < MIN2) continue;
          l.push([x, y]);
        }
      }
      wideSeats.set(e, l);
      return l;
    };
    const clearOf = (x: number, y: number, e: number, f: number, gx: number, gy: number): boolean => {
      // the seat (x, y) of e against the two pieces of f split at (gx, gy)
      const [u, w] = E[e];
      for (const far of [E[f][0], E[f][1]]) {
        // a far end can be the seat's neighbour only by an arc of one segment's route: both in that segment's band
        if (far === u || far === w || (usable[far] && bands.some(([a, b]) => within(V[far][0], V[far][1], a[0], a[1], b[0], b[1], F2) && within(x, y, a[0], a[1], b[0], b[1], F2)))) continue;
        if (closer(x, y, gx, gy, V[far][0], V[far][1], TM2)) return false;
      }
      return true;
    };
    const tight = (e: number, f: number): boolean => {
      const se = seatsWide(e);
      const sf = seatsWide(f);
      if (se.length === 0 || sf.length === 0) return false;
      for (const [x, y] of se) for (const [gx, gy] of sf) if (clearOf(x, y, e, f, gx, gy) && clearOf(gx, gy, f, e, x, y)) return false;
      return true;
    };
    // a seat another RUN of the chain can pass through may gain neighbours there: such a host is left out
    const hs = [...hostItem.keys()].filter((e) => !seatsWide(e).some(([x, y]) => otherRuns.some(([a, b]) => within(x, y, a[0], a[1], b[0], b[1], F2))));
    void nearOtherRun;
    const tp = new Set<string>();
    const segNear = (e: number, f: number): boolean => {
      const [a, b] = E[e]; const [c, d0] = E[f];
      return a === c || a === d0 || b === c || b === d0 || closer(V[a][0], V[a][1], V[c][0], V[c][1], V[d0][0], V[d0][1], MIN2) || closer(V[b][0], V[b][1], V[c][0], V[c][1], V[d0][0], V[d0][1], MIN2) || closer(V[c][0], V[c][1], V[a][0], V[a][1], V[b][0], V[b][1], MIN2) || closer(V[d0][0], V[d0][1], V[a][0], V[a][1], V[b][0], V[b][1], MIN2);
    };
    for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) if (segNear(hs[i], hs[j]) && tight(hs[i], hs[j])) { tp.add(`${hs[i]},${hs[j]}`); tightPairs += 1; }
    for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
      if (!tp.has(`${hs[i]},${hs[j]}`)) continue;
      for (let k = j + 1; k < hs.length; k++) if (tp.has(`${hs[i]},${hs[k]}`) && tp.has(`${hs[j]},${hs[k]}`)) triples.push([hs[i], hs[j], hs[k]]);
    }
  }
  // THE FAN (§3.10 read on three or four hosts at once). Seats here are the lattice points of a host inside THIS segment's
  // band. Two lemmas, each a necessary condition of ANY lawful mesh, however many seats each host carries:
  //  N1  two seats p, q on different hosts lie at least minEdge apart — unless a non-shared end of either host can itself
  //      be a route vertex (it lies in some band of the chain): then the pair is not judged.
  //      (Nearer and not joined, q's host piece on the far side must hang on a neighbour of p: a seat q″ the route joins
  //      to p; likewise p″ to q; p–q″ and q–p″ are the diagonals of a convex four-corner: they cross.)
  //  N2  hosts e, f with a third host m between them (both ends of m outside the band, every band seat of e strictly on
  //      one side of m's line, every band seat of f strictly on the other): a seat x of e, lying in no other segment's
  //      band, clears the whole of f from any seat y of f to f's far end — unless that end is shared with e or lies in a
  //      band. (The piece of f nearest x hangs on seats of f; a neighbour of x among them is joined to x by an edge of
  //      this segment's route, inside the convex band, across m: no edge crosses an edge.)
  // A window of three or four hosts the segment crosses in a row, where the exhaustive walk over one seat per host finds
  // NO tuple meeting N1 and N2, cannot be split whole by any route: one of its hosts stays closed.
  const fanGroups: number[][] = [];
  let fanVisited = 0;
  let fanCapped = 0;
  const fanDbg: string[] = [];
  if (opt.fans === true) {
    const allBands: [[number, number], [number, number]][] = [[pa, pb], ...others];
    const inAnyBand = (x: number, y: number): boolean => allBands.some(([a, b]) => within(x, y, a[0], a[1], b[0], b[1], F2));
    const inOther = (x: number, y: number): boolean => others.some(([a, b]) => within(x, y, a[0], a[1], b[0], b[1], F2));
    const segLen = Math.hypot(bx - ax, by - ay);
    const xs: { t: number; e: number }[] = [];
    E.forEach(([u, w], e) => {
      const [x1, y1] = V[u]; const [x2, y2] = V[w];
      const den = (bx - ax) * (y2 - y1) - (by - ay) * (x2 - x1);
      if (den === 0) return;
      const t = ((x1 - ax) * (y2 - y1) - (y1 - ay) * (x2 - x1)) / den;
      const sgm = ((x1 - ax) * (by - ay) - (y1 - ay) * (bx - ax)) / den;
      if (t < 0 || t > 1 || sgm < 0 || sgm > 1) return;
      xs.push({ t: t * segLen, e });
    });
    xs.sort((p, q) => p.t - q.t);
    const seatCache = new Map<number, [number, number, boolean][]>();
    const seatsOf = (e: number): [number, number, boolean][] => {
      let l = seatCache.get(e);
      if (l !== undefined) return l;
      l = [];
      const [u, w] = E[e];
      const x1 = V[u][0]; const y1 = V[u][1]; const x2 = V[w][0]; const y2 = V[w][1];
      const dx = x2 - x1; const dy = y2 - y1; const l2 = dx * dx + dy * dy;
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      const seen = new Set<string>();
      for (let k = 0; k <= steps; k++) {
        const fx = x1 + (dx * k) / steps; const fy = y1 + (dy * k) / steps;
        for (let x = Math.floor(fx) - 2; x <= Math.ceil(fx) + 2; x++) for (let y = Math.floor(fy) - 2; y <= Math.ceil(fy) + 2; y++) {
          const key = `${x},${y}`;
          if (seen.has(key)) continue;
          seen.add(key);
          if (!inB(x, y)) continue;
          const dot = (x - x1) * dx + (y - y1) * dy;
          if (dot <= 0 || dot >= l2) continue;
          const oo = dx * (y - y1) - dy * (x - x1);
          if (oo * oo * 10000 > hot3(u, w, E[e][2]) * l2) continue;
          if ((x - x1) ** 2 + (y - y1) ** 2 < MIN2 || (x - x2) ** 2 + (y - y2) ** 2 < MIN2) continue;
          l.push([x, y, inOther(x, y)]);
        }
      }
      seatCache.set(e, l);
      return l;
    };
    const side = (m: number, x: number, y: number): number => { const [u, w] = E[m]; return Math.sign((V[w][0] - V[u][0]) * (y - V[u][1]) - (V[w][1] - V[u][1]) * (x - V[u][0])); };
    const fanNone = (hosts: number[]): boolean => {
      const k = hosts.length;
      const lists = hosts.map((e) => seatsOf(e));
      if (lists.some((l) => l.length === 0)) return false;
      const n1: boolean[][] = hosts.map(() => hosts.map(() => false));
      const sep: boolean[][] = hosts.map(() => hosts.map(() => false));
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
        if (i === j) continue;
        const ei = E[hosts[i]]; const ej = E[hosts[j]];
        const ends = [ei[0], ei[1], ej[0], ej[1]].filter((v) => !((v === ei[0] || v === ei[1]) && (v === ej[0] || v === ej[1])));
        n1[i][j] = ends.every((v) => !inAnyBand(V[v][0], V[v][1]));
        if (Math.abs(i - j) >= 2) {
          for (let m = Math.min(i, j) + 1; m < Math.max(i, j) && !sep[i][j]; m++) {
            const em = E[hosts[m]];
            if (inB(V[em[0]][0], V[em[0]][1]) || inB(V[em[1]][0], V[em[1]][1])) continue;
            const si = side(hosts[m], lists[i][0][0], lists[i][0][1]);
            if (si === 0) continue;
            if (lists[i].every(([x, y]) => side(hosts[m], x, y) === si) && lists[j].every(([x, y]) => side(hosts[m], x, y) === -si)) sep[i][j] = true;
          }
        }
      }
      const clearFar = (x: [number, number, boolean], e: number, y: [number, number, boolean], f: number): boolean => {
        if (x[2]) return true;
        const [u, w] = E[e];
        for (const far of [E[f][0], E[f][1]]) {
          if (far === u || far === w || inAnyBand(V[far][0], V[far][1])) continue;
          if (closer(x[0], x[1], y[0], y[1], V[far][0], V[far][1], MIN2)) return false;
        }
        return true;
      };
      const okPair = (i: number, p: [number, number, boolean], j: number, q: [number, number, boolean]): boolean => {
        if (n1[i][j] && (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < MIN2) return false;
        if (sep[i][j] && (!clearFar(p, hosts[i], q, hosts[j]) || !clearFar(q, hosts[j], p, hosts[i]))) return false;
        return true;
      };
      fanDbg.push(`hosts ${hosts.join(',')} seats ${lists.map((l) => `${l.length}/${l.filter((q) => q[2]).length}f`).join(' ')} n1 ${JSON.stringify(n1)} sep ${JSON.stringify(sep)} ends ${hosts.map((e) => `${inB(V[E[e][0]][0], V[E[e][0]][1]) ? 'B' : inAnyBand(V[E[e][0]][0], V[E[e][0]][1]) ? 'o' : '-'}${inB(V[E[e][1]][0], V[E[e][1]][1]) ? 'B' : inAnyBand(V[E[e][1]][0], V[E[e][1]][1]) ? 'o' : '-'}`).join(' ')}`);
      const order = k === 3 ? [0, 2, 1] : [0, 3, 1, 2];
      const cur: ([number, number, boolean] | null)[] = hosts.map(() => null);
      let found = false;
      const rec = (d0: number): void => {
        if (found || fanVisited > 150_000_000) return;
        if (d0 === k) { found = true; return; }
        const i = order[d0];
        for (const q of lists[i]) {
          fanVisited += 1;
          let ok = true;
          for (let c = 0; c < d0 && ok; c++) { const j = order[c]; if (!okPair(i, q, j, cur[j] as [number, number, boolean])) ok = false; }
          if (!ok) continue;
          cur[i] = q;
          rec(d0 + 1);
          if (found) return;
        }
        cur[i] = null;
      };
      rec(0);
      if (fanVisited > 150_000_000) { fanCapped += 1; return false; }
      return !found;
    };
    const es = xs.map((x) => x.e).filter((e) => E[e][2] <= n);
    for (let i = 0; i + 2 < es.length; i++) {
      if (xs.length === 0) break;
      const w3 = [es[i], es[i + 1], es[i + 2]];
      if (new Set(w3).size < 3) continue;
      if (fanNone(w3)) { fanGroups.push(w3); continue; }
      if (i + 3 < es.length) {
        const w4 = [es[i], es[i + 1], es[i + 2], es[i + 3]];
        if (new Set(w4).size === 4 && fanNone(w4)) fanGroups.push(w4);
      }
    }
  }
  const dbg = (globalThis as { __zzMap?: { x0: number; y0: number; x1: number; y1: number; out: string[] } }).__zzMap;
  if (dbg !== undefined) {
    for (let y = dbg.y1; y >= dbg.y0; y--) {
      let row = '';
      for (let x = dbg.x0; x <= dbg.x1; x++) {
        const i = idx(x, y);
        const c = x < minX || x > maxX || y < minY || y > maxY ? -9 : cell[i];
        row += c === -9 ? ' ' : st[i] === 2 ? '#' : c < 0 ? '.' : String.fromCharCode(97 + (find(c) % 26));
      }
      dbg.out.push(`${y} ${row}`);
    }
  }
  // ---- the verdict: connected under SOME choice of one closed host per conflict pair, else cut
  let offNow = new Set<string>(opt.off ?? []);
  const evaluate = (closed: Set<number>): boolean => {
    parent = Array.from({ length: items }, (_, i) => i);
    for (let k = 0; k < joins.length; k += 3) {
      if (offNow.has(tags[k / 3])) continue;
      if (joins[k] >= 0 && closed.has(joins[k])) continue;
      parent[find(joins[k + 1])] = find(joins[k + 2]);
    }
    for (let k = 0; k < pairJoin.length; k += 4) {
      if (offNow.has('pj')) break;
      if (closed.has(pairJoin[k]) || closed.has(pairJoin[k + 1])) continue;
      parent[find(pairJoin[k + 2])] = find(pairJoin[k + 3]);
    }
    const roots = new Set<number>();
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const c = cell[idx(x, y)];
      if (c >= 0 && nearA(x, y)) roots.add(find(c));
    }
    for (let k = 0; k < startItems.length; k += 2) if (startItems[k + 1] < 0 || !closed.has(startItems[k + 1])) roots.add(find(startItems[k]));
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const c = cell[idx(x, y)];
      if (c >= 0 && nearB(x, y) && roots.has(find(c))) return true;
    }
    for (let k = 0; k < endItems.length; k += 2) if ((endItems[k + 1] < 0 || !closed.has(endItems[k + 1])) && roots.has(find(endItems[k]))) return true;
    return false;
  };
  let hit = false;
  const kc = Math.min(conflicts.length, 12);
  const any = (): boolean => {
    // one closed host per conflict pair and per tight triangle; more than 4 096 choices: read as connected (the wide side)
    const groups: number[][] = [...conflicts.slice(0, kc).map((c) => [c[0], c[1]]), ...triples.map((t) => [t[0], t[1], t[2]]), ...fanGroups];
    let combos = 1;
    for (const g of groups) combos *= g.length;
    if (combos > 4096) return true;
    const pick = (gi: number, closed: Set<number>): boolean => {
      if (gi === groups.length) return evaluate(closed);
      if (groups[gi].some((h) => closed.has(h))) return pick(gi + 1, closed);
      for (const h of groups[gi]) {
        const c2 = new Set(closed);
        c2.add(h);
        if (pick(gi + 1, c2)) return true;
      }
      return false;
    };
    return pick(0, new Set<number>());
  };
  hit = any();
  // THE RE-READING: the verdict with one class of joins left out (true: still connected), and the classes' sizes
  const byOff: Record<string, boolean> = {};
  const tagCount: Record<string, number> = {};
  for (const t of tags) tagCount[t] = (tagCount[t] ?? 0) + 1;
  if (pairJoin.length > 0) tagCount.pj = pairJoin.length / 4;
  let witness: string[] | undefined;
  if (hit && opt.witness === true) {
    const base = new Set<string>(opt.off ?? []);
    for (const group of [['leak'], ['vs'], ['hs'], ['vs', 'hs'], ['sr1'], ['sr2'], ['sr3'], ['sr1', 'sr2', 'sr3'], ['sr2', 'sr3'], ['pj'], ['vh'], ['ue'], ['sh'], ['hv'], ['vr'], ['leak', 'vs', 'hs'], ['leak', 'sr1', 'sr2', 'sr3'], ['leak', 'vs', 'hs', 'sr1', 'sr2', 'sr3', 'pj', 'vh', 'ue']]) {
      if (!group.some((g) => (tagCount[g] ?? 0) > 0)) continue;
      offNow = new Set([...base, ...group]);
      byOff[group.join('+')] = any();
    }
    offNow = base;
    // a witness: the fewest exotic joins from the start to the end (0 – 1 search over the items)
    const EXOTIC = new Set(['leak', 'vs', 'hs', 'sr1', 'sr2', 'sr3', 'pj', 'vh', 'ue']);
    const adj: [number, string, number][][] = Array.from({ length: items }, () => []);
    for (let k = 0; k < joins.length; k += 3) {
      if (base.has(tags[k / 3])) continue;
      adj[joins[k + 1]].push([joins[k + 2], tags[k / 3], joins[k]]);
      adj[joins[k + 2]].push([joins[k + 1], tags[k / 3], joins[k]]);
    }
    for (let k = 0; k < pairJoin.length; k += 4) {
      adj[pairJoin[k + 2]].push([pairJoin[k + 3], 'pj', -1]);
      adj[pairJoin[k + 3]].push([pairJoin[k + 2], 'pj', -1]);
    }
    const dist = new Float64Array(items).fill(Infinity);
    const from: [number, string, number][] = Array.from({ length: items }, () => [-1, '', -1]);
    const dq: number[] = [];
    const isEnd = new Uint8Array(items);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const c = cell[idx(x, y)];
      if (c < 0) continue;
      if (nearA(x, y) && dist[c] !== 0) { dist[c] = 0; dq.push(c); }
      if (nearB(x, y)) isEnd[c] = 1;
    }
    for (let k = 0; k < startItems.length; k += 2) if (dist[startItems[k]] !== 0) { dist[startItems[k]] = 0; dq.push(startItems[k]); }
    for (let k = 0; k < endItems.length; k += 2) isEnd[endItems[k]] = 1;
    // Bellman-style relaxation (the graph is small)
    for (let head = 0; head < dq.length; head++) {
      const u = dq[head];
      for (const [w, t, h] of adj[u]) {
        const nd = dist[u] + (EXOTIC.has(t) ? 1 : 0);
        if (nd < dist[w]) { dist[w] = nd; from[w] = [u, t, h]; dq.push(w); }
      }
    }
    let best = -1;
    for (let i = 0; i < items; i++) if (isEnd[i] && dist[i] < Infinity && (best < 0 || dist[i] < dist[best])) best = i;
    if (best >= 0) {
      witness = [`exotic joins: ${dist[best]}`];
      const eDesc = (h: number): string => (h < 0 ? '' : ` host (${V[E[h][0]][0]},${V[E[h][0]][1]})-(${V[E[h][1]][0]},${V[E[h][1]][1]}) L${E[h][2]}`);
      for (let i = best; from[i][0] >= 0; i = from[i][0]) if (EXOTIC.has(from[i][1]) || from[i][1].startsWith('sr')) witness.push(`${from[i][1]}${eDesc(from[i][2])}${desc.get(i) === undefined ? '' : ` → ${desc.get(i)}`}`);
    }
  }
  let startPoints = 0;
  let endPoints = 0;
  let reachedPoints = 0;
  const walls = new Set<string>();
  if (!hit) {
    // the report: the search with no host closed — what it reaches, and the edges that bound it
    evaluate(new Set());
    const roots = new Set<number>();
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const c = cell[idx(x, y)];
      if (c < 0) continue;
      if (nearA(x, y)) { startPoints += 1; roots.add(find(c)); }
      if (nearB(x, y)) endPoints += 1;
    }
    for (let k = 0; k < startItems.length; k += 2) roots.add(find(startItems[k]));
    const reached = (i: number): boolean => cell[i] >= 0 && roots.has(find(cell[i]));
    for (let i = 0; i < Wd * Ht; i++) {
      if (reached(i)) reachedPoints += 1;
      for (const [blocked, wallOf, j] of [[bH[i], wallH[i], i + 1], [bV[i], wallV[i], i + Wd]] as const) {
        if (!blocked || j >= Wd * Ht) continue;
        if (reached(i) !== reached(j) && wallOf >= 0) {
          const [s0, t0v, level] = E[wallOf];
          const why = level > n ? ' finer' : (valid.get(wallOf) ?? []).length === 0 ? ' no seat' : conflicts.some((c) => c[0] === wallOf || c[1] === wallOf) ? ' conflict' : '';
          walls.add(`(${V[s0][0]},${V[s0][1]})-(${V[t0v][0]},${V[t0v][1]}) L${level}${why}`);
        }
      }
    }
  }
  return { verdict: hit ? 'connected' : 'cut', band, flooded, cells, gates: { vtx: nVtx, seat: nSeat }, startPoints: startPoints + startItems.length / 2, endPoints: endPoints + endItems.length / 2, reachedPoints, walls: [...walls], unsplittable: unsplit, conflicts: conflicts.length, annulus, ms: Date.now() - t0, by: byOff, tagCount, shadowed, tightPairs, fans: fanGroups.map((g) => g.map((e) => `(${V[E[e][0]][0]},${V[E[e][0]][1]})-(${V[E[e][1]][0]},${V[E[e][1]][1]})`).join(' | ')), fanVisited, fanCapped, fanDbg, triples: triples.map((t) => t.map((e) => `(${V[E[e][0]][0]},${V[E[e][0]][1]})-(${V[E[e][1]][0]},${V[E[e][1]][1]})`).join(' | ')), ...(witness === undefined ? {} : { witness }) } as Certificate;
}

