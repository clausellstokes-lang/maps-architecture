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
export interface RefOpt { rules?: string; pair?: boolean; wide?: [[number, number], [number, number]][] }
export function certify(d: Dump, n: number, pa: [number, number], pb: [number, number], opt: RefOpt = {}): Certificate {
  const others = (opt.wide ?? []).filter(([a, b]) => !(a[0] === pa[0] && a[1] === pa[1] && b[0] === pb[0] && b[1] === pb[1]));
  const inAny = (x: number, y: number): boolean => within(x, y, pa[0], pa[1], pb[0], pb[1], F2) || others.some(([a, b]) => within(x, y, a[0], a[1], b[0], b[1], F2));
  const nearOther = (f: number): boolean => { const [s, t] = d.edges[f]; const [x1, y1] = d.verts[s]; const [x2, y2] = d.verts[t]; return others.some(([a, b]) => meet(a[0], a[1], b[0], b[1], x1, y1, x2, y2) || within(x1, y1, a[0], a[1], b[0], b[1], F2) || within(x2, y2, a[0], a[1], b[0], b[1], F2) || within(a[0], a[1], x1, y1, x2, y2, F2) || within(b[0], b[1], x1, y1, x2, y2, F2)); };
  const R = (k: string): boolean => opt.wide !== undefined && (opt.rules ?? 'UVPNHC').includes(k);
  const HOT = R('H') ? 20164 : HOTN;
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
  const union = (x: number, y: number): void => {
    joins.push(hostOf, x, y);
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
      vGate.set(i, g);
      nVtx += 1;
      joinRound(g, x, y, 2, (e) => E[e][0] === i || E[e][1] === i);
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
    for (let k = 0; k <= steps; k++) {
      const fx = x1 + (dx * k) / steps;
      const fy = y1 + (dy * k) / steps;
      for (const x of [Math.floor(fx), Math.ceil(fx)]) for (const y of [Math.floor(fy), Math.ceil(fy)]) {
        if (x < minX || x > maxX || y < minY || y > maxY) continue;
        const key = idx(x, y);
        if (seen.has(key)) continue;
        seen.add(key);
        if (!inB(x, y)) continue;
        const dot = (x - x1) * dx + (y - y1) * dy;
        if (dot <= 0 || dot >= l2) continue;
        const oo = dx * (y - y1) - dy * (x - x1);
        if (oo * oo * 10000 > HOT * l2) continue; // (i)
        if ((x - x1) ** 2 + (y - y1) ** 2 < MIN2 || (x - x2) ** 2 + (y - y2) ** 2 < MIN2) continue; // (ii)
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
      if (gu0 !== undefined && gw0 !== undefined) union(gu0, gw0);
      continue;
    }
    const host = newItem();
    hostOf = e;
    let any = false;
    const gu = vGate.get(u);
    const gw = vGate.get(w);
    hostOf = -1;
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
      joinRound(host, x, y, 2, (h) => h === e);
      valid.set(e, [...(valid.get(e) ?? []), [x, y]]);
      if (nearA(x, y)) startItems.push(host, e);
      if (nearB(x, y)) endItems.push(host, e);
    }
    seatCount.set(e, (seatCount.get(e) ?? 0) + (any ? 1 : 0));
    if (any) {
      hostItem.set(e, host);
      joinSides(host, e); // a seat joins the cells along its host's two sides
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
    for (const [e, he] of hostItem) if ((valid.get(e) ?? []).some(([x, y]) => clearTo(x, y, e))) { hostOf = e; union(g, he); hostOf = -1; }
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
  const evaluate = (closed: Set<number>): boolean => {
    parent = Array.from({ length: items }, (_, i) => i);
    for (let k = 0; k < joins.length; k += 3) {
      if (joins[k] >= 0 && closed.has(joins[k])) continue;
      parent[find(joins[k + 1])] = find(joins[k + 2]);
    }
    for (let k = 0; k < pairJoin.length; k += 4) {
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
  for (let mask = 0; mask < 1 << kc && !hit; mask++) {
    const closed = new Set<number>();
    for (let i = 0; i < kc; i++) closed.add(conflicts[i][(mask >> i) & 1]);
    hit = evaluate(closed);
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
  return { verdict: hit ? 'connected' : 'cut', band, flooded, cells, gates: { vtx: nVtx, seat: nSeat }, startPoints: startPoints + startItems.length / 2, endPoints: endPoints + endItems.length / 2, reachedPoints, walls: [...walls], unsplittable: unsplit, conflicts: conflicts.length, annulus, ms: Date.now() - t0 };
}

// ---- the candidate search ---------------------------------------------------------------------------------------------

export interface NodeOut { x: number; y: number; kind: 'free' | 'seat' | 'vtx'; host?: [number, number, number, number] }
export interface Candidate {
  verdict: 'path' | 'none';
  nodes: { free: number; seat: number; vtx: number };
  arcTests: number;
  ms: number;
  tier?: number;
  path?: NodeOut[];
}
export interface CandOpts {
  tiers: [number, number][];
  /** Extra uncrossable, keep-clear segments [ax, ay, bx, by] (the chain's own other parts). */
  extra?: number[][];
  /** Nodes never used (a path already tried and refused). */
  ban?: Set<string>;
  /** Free-point grid step (cm); 0 = chosen from the band's size. */
  step?: number;
  /** Clearance² a free point and a new arc keep from every vertex and edge (default 677: strictly beyond attractCm). */
  clear2?: number;
}

interface N {
  x: number;
  y: number;
  kind: 0 | 1 | 2;
  ref: number;
  seen: boolean;
  from: number;
  off: number;
}

/**
 * Candidates under the narrow readings: free points and new arcs strictly beyond attractCm of every existing vertex and
 * edge (so steps 2 – 3 leave them where they are), seats keeping the placement rule's (i) – (iii) with no exemption, a
 * new arc leaving an edge at no shallow angle. Free points are a SAMPLE of the band (a grid, rings round the vertices,
 * the neighbourhoods of pa and pb) — this half is a generator, not a proof.
 */
export function candidate(d: Dump, n: number, cls: 'mandatory' | 'optional', pa: [number, number], pb: [number, number], o: CandOpts): Candidate {
  const t0 = Date.now();
  const L = localOf(d, n, pa, pb, 74 + 60);
  const { V, E, deg, nbr, usable, lv, le } = L;
  const CL2 = o.clear2 ?? ATT2 + 1;
  const [ax, ay] = pa;
  const [bx, by] = pb;
  const extra = o.extra ?? [];
  const ban = o.ban ?? new Set<string>();
  const inB = (x: number, y: number): boolean => within(x, y, ax, ay, bx, by, F2);
  const vAt = new Map<string, number>();
  for (const i of lv) vAt.set(`${V[i][0]},${V[i][1]}`, i);
  const breach = (s: number, t: number): boolean => {
    for (const [p, q] of [[s, t], [t, s]] as const) {
      for (const e of deg[q]) {
        const w = E[e][0] === q ? E[e][1] : E[e][0];
        if (w === p || nbr[p].includes(w)) continue;
        if (closer(V[p][0], V[p][1], V[q][0], V[q][1], V[w][0], V[w][1], MIN2)) return true;
      }
    }
    return false;
  };
  const nodes: N[] = [];
  const taken = new Set<string>();
  const len = Math.hypot(bx - ax, by - ay);
  const offOf = (x: number, y: number): number => {
    const l2 = (bx - ax) ** 2 + (by - ay) ** 2;
    if (l2 === 0) return Math.hypot(x - ax, y - ay);
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2));
    return Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y);
  };
  const add = (x: number, y: number, kind: 0 | 1 | 2, ref: number): void => {
    const key = `${x},${y}`;
    if (taken.has(key) || ban.has(key)) return;
    taken.add(key);
    nodes.push({ x, y, kind, ref, seen: false, from: -1, off: offOf(x, y) });
  };
  let nFree = 0;
  let nSeat = 0;
  let nVtx = 0;
  for (const i of lv) {
    if (!usable[i] || !inB(V[i][0], V[i][1])) continue;
    if (extra.some((s) => closer(V[i][0], V[i][1], s[0], s[1], s[2], s[3], CL2))) continue;
    add(V[i][0], V[i][1], 2, i);
    nVtx += 1;
  }
  // seats: every lattice point of a host keeping (i) – (iii), thinned to one in three away from the segment's crossing
  for (const e of le) {
    const [u, w, level] = E[e];
    if (level > n || breach(u, w)) continue;
    const x1 = V[u][0];
    const y1 = V[u][1];
    const x2 = V[w][0];
    const y2 = V[w][1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    let count = 0;
    for (let k = 0; k <= steps; k++) {
      const fx = x1 + (dx * k) / steps;
      const fy = y1 + (dy * k) / steps;
      for (const x of [Math.floor(fx), Math.ceil(fx)]) for (const y of [Math.floor(fy), Math.ceil(fy)]) {
        if (!inB(x, y)) continue;
        const dot = (x - x1) * dx + (y - y1) * dy;
        if (dot <= 0 || dot >= l2) continue;
        const oo = dx * (y - y1) - dy * (x - x1);
        if (oo * oo * 10000 > HOTN * l2) continue;
        if ((x - x1) ** 2 + (y - y1) ** 2 < CL2 || (x - x2) ** 2 + (y - y2) ** 2 < CL2) continue;
        if (lv.some((i) => i !== u && i !== w && (x - V[i][0]) ** 2 + (y - V[i][1]) ** 2 < CL2)) continue;
        if (le.some((f) => f !== e && E[f][0] !== u && E[f][0] !== w && E[f][1] !== u && E[f][1] !== w && closer(x, y, V[E[f][0]][0], V[E[f][0]][1], V[E[f][1]][0], V[E[f][1]][1], MIN2))) continue;
        // an edge at the host's end passing within minEdge of the seat: the placement rule's (iii) reads it (no exemption here)
        if (le.some((f) => f !== e && (E[f][0] === u || E[f][0] === w || E[f][1] === u || E[f][1] === w) && closer(x, y, V[E[f][0]][0], V[E[f][0]][1], V[E[f][1]][0], V[E[f][1]][1], MIN2))) continue;
        if (extra.some((s) => closer(x, y, s[0], s[1], s[2], s[3], CL2))) continue;
        count += 1;
        const nearSeg = offOf(x, y) <= 30;
        if (!nearSeg && count % 3 !== 0) continue;
        add(x, y, 1, e);
        nSeat += 1;
      }
    }
  }
  // free points
  const freeOk = (x: number, y: number): boolean => {
    if (!inB(x, y) || vAt.has(`${x},${y}`)) return false;
    for (const i of lv) if ((x - V[i][0]) ** 2 + (y - V[i][1]) ** 2 < CL2) return false;
    for (const e of le) if (closer(x, y, V[E[e][0]][0], V[E[e][0]][1], V[E[e][1]][0], V[E[e][1]][1], CL2)) return false;
    for (const s of extra) if (closer(x, y, s[0], s[1], s[2], s[3], CL2)) return false;
    if (L.hasFiner && L.inRecord2('finer', 2 * x, 2 * y)) return false;
    if (n >= 1 && !L.inRecord2('l0', 2 * x, 2 * y)) return false;
    return true;
  };
  const free = (x: number, y: number): void => {
    if (taken.has(`${x},${y}`)) return;
    if (!freeOk(x, y)) return;
    add(x, y, 0, -1);
    nFree += 1;
  };
  for (const [cx, cy] of [pa, pb]) for (let dx = -14; dx <= 14; dx += 1) for (let dy = -14; dy <= 14; dy += 1) free(cx + dx, cy + dy);
  for (const [cx, cy] of [pa, pb]) for (let r = 18; r <= 72; r += 6) for (let k = 0; k < 24; k++) free(Math.round(cx + r * Math.cos((k * Math.PI) / 12)), Math.round(cy + r * Math.sin((k * Math.PI) / 12)));
  for (const i of lv) for (let r = 27; r <= 57; r += 5) for (let k = 0; k < 24; k++) free(Math.round(V[i][0] + r * Math.cos((k * Math.PI) / 12)), Math.round(V[i][1] + r * Math.sin((k * Math.PI) / 12)));
  const step = o.step !== undefined && o.step > 0 ? o.step : Math.max(5, Math.ceil(Math.sqrt(((len + 148) * 148) / 5000)));
  if (len > 0) {
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    for (let s = -72; s <= len + 72; s += step) for (let t = -72; t <= 72; t += step) free(Math.round(ax + s * ux - t * uy), Math.round(ay + s * uy + t * ux));
  }
  // ---- arcs
  let arcTests = 0;
  const onHost = (nd: N, e: number): boolean => (nd.kind === 1 && nd.ref === e) || (nd.kind === 2 && (E[e][0] === nd.ref || E[e][1] === nd.ref));
  const existing = (u: N, w: N): boolean => {
    // a shared sub-edge: two vertices an edge of level ≤ n joins; a seat and its host's end; two seats of one host at least minEdge apart
    for (const e of le) {
      if (E[e][2] > n || !onHost(u, e) || !onHost(w, e)) continue;
      if (u.kind === 1 && w.kind === 1) return (u.x - w.x) ** 2 + (u.y - w.y) ** 2 >= MIN2;
      return true;
    }
    return false;
  };
  const newArc = (u: N, w: N): boolean => {
    arcTests += 1;
    const ux = u.x;
    const uy = u.y;
    const wx = w.x;
    const wy = w.y;
    if ((wx - ux) ** 2 + (wy - uy) ** 2 < CL2) return false;
    for (const e of le) {
      const [s, t] = E[e];
      const uOn = onHost(u, e);
      const wOn = onHost(w, e);
      if (uOn && wOn) return false;
      if (uOn || wOn) {
        const end = uOn ? u : w;
        const far = uOn ? w : u;
        // no shallow leave: the angle to each arm of the host at least ~12° (step 3 shares a near-parallel stretch)
        for (const k of end.kind === 1 ? [s, t] : [E[e][0] === end.ref ? t : s]) {
          const hx = V[k][0] - end.x;
          const hy = V[k][1] - end.y;
          const fx = far.x - end.x;
          const fy = far.y - end.y;
          const dt = hx * fx + hy * fy;
          if (dt > 0 && Math.abs(hx * fy - hy * fx) < 0.21 * dt) return false;
        }
        continue;
      }
      if (meet(ux, uy, wx, wy, V[s][0], V[s][1], V[t][0], V[t][1])) return false;
    }
    for (const s of extra) if (meet(ux, uy, wx, wy, s[0], s[1], s[2], s[3]) || closer(s[0], s[1], ux, uy, wx, wy, CL2) || closer(s[2], s[3], ux, uy, wx, wy, CL2)) return false;
    for (const i of lv) {
      if ((u.kind === 2 && u.ref === i) || (w.kind === 2 && w.ref === i)) continue;
      if (closer(V[i][0], V[i][1], ux, uy, wx, wy, CL2)) return false;
    }
    if (L.hasFiner && L.inRecord2('finer', ux + wx, uy + wy)) return false;
    if (n >= 1 && !L.inRecord2('l0', ux + wx, uy + wy)) return false;
    return true;
  };
  void cls;
  // nodes nearest the segment first, so a path of few hops hugs it
  nodes.sort((p, q) => p.off - q.off);
  for (let ti = 0; ti < o.tiers.length; ti++) {
    const [sr2, er2] = o.tiers[ti];
    for (const q of nodes) { q.seen = false; q.from = -1; }
    const isEnd = (q: N): boolean => (q.x - bx) ** 2 + (q.y - by) ** 2 <= er2;
    const queue: number[] = [];
    nodes.forEach((q, i) => {
      if ((q.x - ax) ** 2 + (q.y - ay) ** 2 <= sr2) { q.seen = true; queue.push(i); }
    });
    if (queue.length === 0 || !nodes.some(isEnd)) continue;
    queue.sort((i, j) => ((nodes[i].x - ax) ** 2 + (nodes[i].y - ay) ** 2) - ((nodes[j].x - ax) ** 2 + (nodes[j].y - ay) ** 2));
    let hit = queue.find((i) => isEnd(nodes[i])) ?? -1;
    let und = nodes.map((_, i) => i).filter((i) => !nodes[i].seen);
    // ends nearest pb first among the undiscovered
    for (let head = 0; head < queue.length && hit < 0; head++) {
      const ui = queue[head];
      const u = nodes[ui];
      const rest: number[] = [];
      let best = -1;
      for (const wi of und) {
        const w = nodes[wi];
        if (existing(u, w) || newArc(u, w)) {
          w.seen = true;
          w.from = ui;
          queue.push(wi);
          if (isEnd(w) && (best < 0 || (w.x - bx) ** 2 + (w.y - by) ** 2 < (nodes[best].x - bx) ** 2 + (nodes[best].y - by) ** 2)) best = wi;
        } else rest.push(wi);
      }
      und = rest;
      if (best >= 0) hit = best;
    }
    let pending: number[][] | undefined;
    if (hit < 0 && pend >= 0) {
      hit = pend;
      const q = nodes[pend >> 2];
      pending = q.needs.filter((_, k) => ((pend & 3) & (1 << k)) === 0).map((e) => [V[E[e][0]][0], V[E[e][0]][1], V[E[e][1]][0], V[E[e][1]][1]]);
    }
    if (hit >= 0) {
      const path: NodeOut[] = [];
      for (let k = hit; k >= 0; k = nodes[k].from) {
        const q = nodes[k];
        path.push({ x: q.x, y: q.y, kind: q.kind === 0 ? 'free' : q.kind === 1 ? 'seat' : 'vtx', ...(q.kind === 1 ? { host: [V[E[q.ref][0]][0], V[E[q.ref][0]][1], V[E[q.ref][1]][0], V[E[q.ref][1]][1]] as [number, number, number, number] } : {}) });
      }
      return { verdict: 'path', nodes: { free: nFree, seat: nSeat, vtx: nVtx }, arcTests, ms: Date.now() - t0, tier: ti, path: path.reverse() };
    }
  }
  return { verdict: 'none', nodes: { free: nFree, seat: nSeat, vtx: nVtx }, arcTests, ms: Date.now() - t0 };
}

// ---- the route search for the direct construction ----------------------------------------------------------------------

export interface RouteNode { x: number; y: number; kind: 'free' | 'seat' | 'vtx'; needs?: number }
export interface RouteOut { pending?: number[][]; debug?: string; verdict: 'path' | 'none'; nodes: { free: number; seat: number; vtx: number; needy: number }; arcTests: number; ms: number; tier?: number; path?: RouteNode[] }
export interface RouteOpts {
  /** The start: a fixed lattice point (the previous segment's end), or null — then `startR2` lists the radii² about pa. */
  startFixed: [number, number] | null;
  startR2: number[];
  endFixed: [number, number] | null;
  endR2: number[];
  ban?: Set<string>;
  /** Hosts never split, as [x1, y1, x2, y2]. */
  banHost?: number[][];
  step?: number;
  /** Edges (as [x1, y1, x2, y2]) the start vertex still needs a route neighbour on: the first hop must stand on each. */
  startNeeds?: number[][];
  /** May the end be a seat with needs left open (the next segment's first hop then covers them)? */
  allowPending?: boolean;
}

/**
 * A route for one segment under §3.10 as written (minEdge 25 cm, the one-ring's exemptions at existing neighbours, the
 * step across a sliver as a pair of seats each in the other's one-ring) and §3.3's kept content as the kernel reads it;
 * an optional chain's corners hard (minFaceAngle). Free points are a sample of the band. A generator: its path is proven
 * only by building it with the kernel's raw writers and judging the arena (zzverify.test.ts `buildChain`).
 */
export function route(d: Dump, n: number, cls: 'mandatory' | 'optional', pa: [number, number], pb: [number, number], o: RouteOpts): RouteOut {
  const t0 = Date.now();
  const L = localOf(d, n, pa, pb, 74 + 60);
  const { V, E, deg, nbr, usable, lv, le } = L;
  const [ax, ay] = pa;
  const [bx, by] = pb;
  const ban = o.ban ?? new Set<string>();
  const inB = (x: number, y: number): boolean => within(x, y, ax, ay, bx, by, F2);
  const vAt = new Map<string, number>();
  for (const i of lv) vAt.set(`${V[i][0]},${V[i][1]}`, i);
  const breach = (s: number, t: number): boolean => {
    for (const [p, q] of [[s, t], [t, s]] as const) {
      for (const e of deg[q]) {
        const w = E[e][0] === q ? E[e][1] : E[e][0];
        if (w === p || nbr[p].includes(w)) continue;
        if (closer(V[p][0], V[p][1], V[q][0], V[q][1], V[w][0], V[w][1], MIN2)) return true;
      }
    }
    return false;
  };
  interface RN { x: number; y: number; kind: 0 | 1 | 2; ref: number; needs: number[]; off: number; seen: number; from: Int32Array }
  const nodes: RN[] = [];
  const taken = new Set<string>();
  const len = Math.hypot(bx - ax, by - ay);
  const offOf = (x: number, y: number): number => {
    const l2 = (bx - ax) ** 2 + (by - ay) ** 2;
    if (l2 === 0) return Math.hypot(x - ax, y - ay);
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2));
    return Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y);
  };
  const add = (x: number, y: number, kind: 0 | 1 | 2, ref: number, needs: number[] = []): void => {
    const key = `${x},${y}`;
    if (taken.has(key) || ban.has(key)) return;
    taken.add(key);
    nodes.push({ x, y, kind, ref, needs, off: offOf(x, y), seen: 0, from: new Int32Array(4).fill(-1) });
  };
  let nFree = 0;
  let nSeat = 0;
  let nVtx = 0;
  let nNeedy = 0;
  for (const i of lv) {
    if (!usable[i] || !inB(V[i][0], V[i][1])) continue;
    add(V[i][0], V[i][1], 2, i);
    nVtx += 1;
  }
  for (const e of le) {
    const [u, w, level] = E[e];
    if (level > n || breach(u, w) || (o.banHost ?? []).some((h) => (h[0] === V[u][0] && h[1] === V[u][1] && h[2] === V[w][0] && h[3] === V[w][1]) || (h[2] === V[u][0] && h[3] === V[u][1] && h[0] === V[w][0] && h[1] === V[w][1]))) continue;
    const x1 = V[u][0];
    const y1 = V[u][1];
    const x2 = V[w][0];
    const y2 = V[w][1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    let count = 0;
    for (let k = 0; k <= steps; k++) {
      const fx = x1 + (dx * k) / steps;
      const fy = y1 + (dy * k) / steps;
      for (const x of [Math.floor(fx), Math.ceil(fx)]) for (const y of [Math.floor(fy), Math.ceil(fy)]) {
        if (taken.has(`${x},${y}`) || !inB(x, y)) continue;
        const dot = (x - x1) * dx + (y - y1) * dy;
        if (dot <= 0 || dot >= l2) continue;
        const oo = dx * (y - y1) - dy * (x - x1);
        if (oo * oo * 10000 > HOTN * l2) continue;
        if ((x - x1) ** 2 + (y - y1) ** 2 < MIN2 || (x - x2) ** 2 + (y - y2) ** 2 < MIN2) continue;
        if (lv.some((i) => i !== u && i !== w && (x - V[i][0]) ** 2 + (y - V[i][1]) ** 2 < MIN2)) continue;
        // the point within the hot pixel of ANOTHER edge too: no seat
        const needs: number[] = [];
        let bad = false;
        for (const f of le) {
          if (f === e) continue;
          const [s, t, fl] = E[f];
          if (!closer(x, y, V[s][0], V[s][1], V[t][0], V[t][1], MIN2)) continue;
          if (s === u || s === w || t === u || t === w) {
            // an edge at the host's end is in the seat's one-ring only while it is not split: where the input segment
            // crosses it too, the route will split it, and the seat must then be joined to that split
            if (fl <= n && meet(ax, ay, bx, by, V[s][0], V[s][1], V[t][0], V[t][1])) needs.push(f);
            continue;
          }
          if (fl > n) { bad = true; break; }
          needs.push(f);
        }
        if (bad || needs.length > 2) continue;
        count += 1;
        if (needs.length === 0 && offOf(x, y) > 30 && count % 3 !== 0) continue;
        add(x, y, 1, e, needs);
        nSeat += 1;
        if (needs.length > 0) nNeedy += 1;
      }
    }
  }
  const freeOk = (x: number, y: number): boolean => {
    if (!inB(x, y) || vAt.has(`${x},${y}`)) return false;
    for (const i of lv) if ((x - V[i][0]) ** 2 + (y - V[i][1]) ** 2 < MIN2) return false;
    for (const e of le) if (closer(x, y, V[E[e][0]][0], V[E[e][0]][1], V[E[e][1]][0], V[E[e][1]][1], E[e][2] > n ? ATT2 + 1 : MIN2)) return false;
    if (L.hasFiner && L.inRecord2('finer', 2 * x, 2 * y)) return false;
    if (n >= 1 && !L.inRecord2('l0', 2 * x, 2 * y)) return false;
    return true;
  };
  const free = (x: number, y: number): void => {
    if (taken.has(`${x},${y}`) || !freeOk(x, y)) return;
    add(x, y, 0, -1);
    nFree += 1;
  };
  for (const [cx, cy] of [pa, pb]) for (let dx = -14; dx <= 14; dx += 1) for (let dy = -14; dy <= 14; dy += 1) free(cx + dx, cy + dy);
  for (const [cx, cy] of [pa, pb]) for (let r = 18; r <= 72; r += 6) for (let k = 0; k < 24; k++) free(Math.round(cx + r * Math.cos((k * Math.PI) / 12)), Math.round(cy + r * Math.sin((k * Math.PI) / 12)));
  const relay = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.ZZ_NORELAY !== '1';
  if (relay) for (const i of lv) for (let r = 26; r <= 56; r += 5) for (let k = 0; k < 24; k++) free(Math.round(V[i][0] + r * Math.cos((k * Math.PI) / 12)), Math.round(V[i][1] + r * Math.sin((k * Math.PI) / 12)));
  const step = o.step !== undefined && o.step > 0 ? o.step : Math.max(5, Math.ceil(Math.sqrt(((len + 148) * 148) / 4000)));
  if (len > 0 && relay) {
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    for (let s = -72; s <= len + 72; s += step) for (let t = -72; t <= 72; t += step) free(Math.round(ax + s * ux - t * uy), Math.round(ay + s * uy + t * ux));
  }
  // ---- arcs
  let arcTests = 0;
  const onHost = (nd: RN, e: number): boolean => (nd.kind === 1 && nd.ref === e) || (nd.kind === 2 && (E[e][0] === nd.ref || E[e][1] === nd.ref));
  const nbOf = (nd: RN): number[] => (nd.kind === 2 ? nbr[nd.ref] : nd.kind === 1 ? [E[nd.ref][0], E[nd.ref][1]] : []);
  const existing = (u: RN, w: RN): boolean => {
    for (const e of le) {
      if (E[e][2] > n || !onHost(u, e) || !onHost(w, e)) continue;
      if (u.kind === 1 && w.kind === 1) return (u.x - w.x) ** 2 + (u.y - w.y) ** 2 >= MIN2;
      return true;
    }
    return false;
  };
  const COS5 = 0.9961946980917455;
  const SIN5 = 0.08715574274765817;
  const newArc = (u: RN, w: RN): boolean => {
    arcTests += 1;
    const ux = u.x;
    const uy = u.y;
    const wx = w.x;
    const wy = w.y;
    if ((wx - ux) ** 2 + (wy - uy) ** 2 < MIN2) return false;
    for (const e of le) {
      const [s, t] = E[e];
      const uOn = onHost(u, e);
      const wOn = onHost(w, e);
      if (uOn && wOn) return false;
      if (uOn || wOn) {
        const end = uOn ? u : w;
        const far = uOn ? w : u;
        for (const k of end.kind === 1 ? [s, t] : [E[e][0] === end.ref ? t : s]) {
          const hx = V[k][0] - end.x;
          const hy = V[k][1] - end.y;
          const fx = far.x - end.x;
          const fy = far.y - end.y;
          const dt = hx * fx + hy * fy;
          const cr = Math.abs(hx * fy - hy * fx);
          if (dt > 0 && cr === 0) return false; // along the host: an overlap
          if (cls === 'optional' && dt > 0 && cr * COS5 < SIN5 * dt) return false; // an optional chain's corner below minFaceAngle
        }
        // the far end of the arc must not lie on this edge's line through it (the arc would run inside it): covered above
        continue;
      }
      if (meet(ux, uy, wx, wy, V[s][0], V[s][1], V[t][0], V[t][1])) return false;
    }
    const nu = nbOf(u);
    const nw = nbOf(w);
    for (const i of lv) {
      if ((u.kind === 2 && u.ref === i) || (w.kind === 2 && w.ref === i)) continue;
      const finerOff = !usable[i];
      if (finerOff) {
        // kept content as the kernel reads it: a finer vertex off the routes of level ≤ n within attractCm
        if (within(V[i][0], V[i][1], ux, uy, wx, wy, ATT2)) return false;
        continue;
      }
      if (nu.includes(i) || nw.includes(i)) continue; // §3.10's one-ring
      if (closer(V[i][0], V[i][1], ux, uy, wx, wy, MIN2)) return false;
    }
    // kept content: no finer edge within attractCm but at the arc's own ends
    for (const e of le) {
      if (E[e][2] <= n) continue;
      const [s, t] = E[e];
      if (onHost(u, e) || onHost(w, e)) continue;
      if (within(ux, uy, V[s][0], V[s][1], V[t][0], V[t][1], ATT2) || within(wx, wy, V[s][0], V[s][1], V[t][0], V[t][1], ATT2) || within(V[s][0], V[s][1], ux, uy, wx, wy, ATT2) || within(V[t][0], V[t][1], ux, uy, wx, wy, ATT2)) return false;
    }
    // a vertex end's edges: the far end clear of them unless joined (the far end is this end's neighbour: one-ring) — exempt
    if (L.hasFiner && L.inRecord2('finer', ux + wx, uy + wy)) return false;
    if (n >= 1 && !L.inRecord2('l0', ux + wx, uy + wy)) return false;
    return true;
  };
  // a free end must clear every edge at the other end only through the one-ring (it is that end's neighbour): free points
  // are plain (clear of every edge), so nothing more is read for them.
  nodes.sort((p, q) => p.off - q.off);
  const hostsCover = (w: RN, e: number): boolean => onHost(w, e);
  const starts: [number, number, number][] = o.startFixed !== null ? [[o.startFixed[0], o.startFixed[1], 0]] : o.startR2.map((r) => [ax, ay, r] as [number, number, number]);
  const ends: [number, number, number][] = o.endFixed !== null ? [[o.endFixed[0], o.endFixed[1], 0]] : o.endR2.map((r) => [bx, by, r] as [number, number, number]);
  let tier = 0;
  for (const [sx, sy, sr2] of starts) for (const [ex, ey, er2] of ends) {
    tier += 1;
    for (const q of nodes) { q.seen = 0; q.from.fill(-1); }
    const isEnd = (q: RN): boolean => (q.x - ex) ** 2 + (q.y - ey) ** 2 <= er2;
    const full = (q: RN): number => (1 << q.needs.length) - 1;
    // states: node index * 4 + mask
    const queue: number[] = [];
    nodes.forEach((q, i) => {
      if ((q.x - sx) ** 2 + (q.y - sy) ** 2 <= sr2) {
        // a start standing on an existing vertex or seat: its needs are open (mask 0)
        q.seen |= 1;
        queue.push(i * 4);
      }
    });
    if (queue.length === 0 || !nodes.some(isEnd)) continue;
    queue.sort((i, j) => ((nodes[i >> 2].x - sx) ** 2 + (nodes[i >> 2].y - sy) ** 2) - ((nodes[j >> 2].x - sx) ** 2 + (nodes[j >> 2].y - sy) ** 2));
    let hit = -1;
    let pend = -1;
    const onLine = (w: RN, sg: number[]): boolean => {
      const dx = sg[2] - sg[0];
      const dy = sg[3] - sg[1];
      const l2 = dx * dx + dy * dy;
      const dot = (w.x - sg[0]) * dx + (w.y - sg[1]) * dy;
      if (dot < 0 || dot > l2) return false;
      const oo = dx * (w.y - sg[1]) - dy * (w.x - sg[0]);
      return oo * oo * 10000 <= HOTN * l2 * 4;
    };
    for (let head = 0; head < queue.length && hit < 0; head++) {
      const us = queue[head];
      const ui = us >> 2;
      const u = nodes[ui];
      const um = us & 3;
      const remaining = u.needs.filter((_, k) => (um & (1 << k)) === 0);
      const prev = u.from[um] >= 0 ? nodes[u.from[um] >> 2] : null;
      const first = prev === null ? (o.startNeeds ?? []) : [];
      let best = -1;
      for (let wi = 0; wi < nodes.length; wi++) {
        if (wi === ui) continue;
        const w = nodes[wi];
        let wm = 0;
        w.needs.forEach((e, k) => {
          if (hostsCover(u, e)) wm |= 1 << k;
        });
        if ((w.seen & (1 << wm)) !== 0) continue;
        if (remaining.length > 0 && !remaining.every((e) => hostsCover(w, e))) continue;
        if (first.length > 0 && !first.every((sg) => onLine(w, sg))) continue;
        if (prev !== null && prev === w) continue;
        if (!(existing(u, w) || newArc(u, w))) continue;
        if (cls === 'optional' && prev !== null) {
          // an optional chain's own corner below minFaceAngle (a fold back): refused
          const px = prev.x - u.x;
          const py = prev.y - u.y;
          const fx = w.x - u.x;
          const fy = w.y - u.y;
          const dt = px * fx + py * fy;
          if (dt > 0 && Math.abs(px * fy - py * fx) * COS5 < SIN5 * dt) continue;
        }
        w.seen |= 1 << wm;
        w.from[wm] = us;
        const ws = wi * 4 + wm;
        queue.push(ws);
        if (isEnd(w) && wm !== full(w) && o.allowPending === true && pend < 0) pend = ws;
        if (isEnd(w) && wm === full(w) && (best < 0 || (w.x - ex) ** 2 + (w.y - ey) ** 2 < (nodes[best >> 2].x - ex) ** 2 + (nodes[best >> 2].y - ey) ** 2)) best = ws;
      }
      if (best >= 0) hit = best;
    }
    let pending: number[][] | undefined;
    if (hit < 0 && pend >= 0) {
      hit = pend;
      const q = nodes[pend >> 2];
      pending = q.needs.filter((_, k) => ((pend & 3) & (1 << k)) === 0).map((e) => [V[E[e][0]][0], V[E[e][0]][1], V[E[e][1]][0], V[E[e][1]][1]]);
    }
    if (hit >= 0) {
      const path: RouteNode[] = [];
      for (let st = hit; st >= 0; st = nodes[st >> 2].from[st & 3]) {
        const q = nodes[st >> 2];
        path.push({ x: q.x, y: q.y, kind: q.kind === 0 ? 'free' : q.kind === 1 ? 'seat' : 'vtx', ...(q.needs.length > 0 ? { needs: q.needs.length } : {}) });
      }
      return { verdict: 'path', nodes: { free: nFree, seat: nSeat, vtx: nVtx, needy: nNeedy }, arcTests, ms: Date.now() - t0, tier, path: path.reverse(), ...(pending === undefined ? {} : { pending }) };
    }
  }
  // debug: how far along the segment the last tier's search came, and the reached nodes nearest its front
  const tOf = (q: RN): number => ((q.x - ax) * (bx - ax) + (q.y - ay) * (by - ay)) / Math.max(1, (bx - ax) ** 2 + (by - ay) ** 2);
  const reached = nodes.filter((q) => q.seen !== 0).sort((p, q) => tOf(q) - tOf(p));
  const front = reached.slice(0, 6).map((q) => `${q.x},${q.y},${'fsv'[q.kind]},t=${tOf(q).toFixed(3)},needs=${q.needs.length}`);
  const ahead = nodes.filter((q) => q.seen === 0).sort((p, q) => tOf(p) - tOf(q)).slice(0, 6).map((q) => `${q.x},${q.y},${'fsv'[q.kind]},t=${tOf(q).toFixed(3)},needs=${q.needs.length}`);
  return { verdict: 'none', nodes: { free: nFree, seat: nSeat, vtx: nVtx, needy: nNeedy }, arcTests, ms: Date.now() - t0, debug: `reached ${reached.length}/${nodes.length}; front ${front.join(' | ')}; unreached from ${ahead.join(' | ')}` } as RouteOut;
}

// ---- a path judged before it is built ------------------------------------------------------------------------------------

export interface PathProblem { text: string; banNode?: [number, number]; banHost?: [number, number, number, number] }

/**
 * §3.10's clearance and minEdge rows on the arena as the path would leave it, read locally and whole: every vertex whose
 * neighbours change (the path's vertices, the ends of every split host) against every edge, and every vertex against every
 * new or changed edge (the new arcs, the sub-edges of every split host) — each pair at least minEdge apart unless the edge
 * is at the vertex or at one of its neighbours. `fixed` path points (the segment's given ends) are never proposed to ban.
 */
export function pathProblem(d: Dump, n: number, path: RouteNode[], fixed: Set<string>): PathProblem | null {
  const xs = path.map((q) => q.x);
  const ys = path.map((q) => q.y);
  void xs;
  void ys;
  const V: [number, number][] = [];
  const idOf = new Map<string, number>();
  const vid = (x: number, y: number): number => {
    const k = `${x},${y}`;
    let i = idOf.get(k);
    if (i === undefined) {
      i = V.length;
      V.push([x, y]);
      idOf.set(k, i);
    }
    return i;
  };
  // every edge of the arena (a vertex's ring is read whole); the checks below read the path's surroundings only
  interface Ed { a: number; b: number; level: number; fresh: boolean; host?: [number, number, number, number]; by?: number }
  let edges: Ed[] = [];
  for (const [u, w, level] of d.edges) edges.push({ a: vid(d.verts[u][0], d.verts[u][1]), b: vid(d.verts[w][0], d.verts[w][1]), level, fresh: false });
  const pv = path.map((q) => vid(q.x, q.y));
  const changed = new Set<number>(pv);
  // splits
  path.forEach((q, i) => {
    if (q.kind !== 'seat') return;
    const at = edges.findIndex((e) => {
      if (e.level > n) return false;
      const [x1, y1] = V[e.a];
      const [x2, y2] = V[e.b];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const l2 = dx * dx + dy * dy;
      const dot = (q.x - x1) * dx + (q.y - y1) * dy;
      if (dot <= 0 || dot >= l2) return false;
      const oo = dx * (q.y - y1) - dy * (q.x - x1);
      return oo * oo * 10000 <= HOTN * l2;
    });
    if (at < 0) return; // already a vertex of the arena (a seat an earlier segment made)
    const e = edges[at];
    const host: [number, number, number, number] = e.host ?? [V[e.a][0], V[e.a][1], V[e.b][0], V[e.b][1]];
    changed.add(e.a);
    changed.add(e.b);
    edges.splice(at, 1, { a: e.a, b: pv[i], level: e.level, fresh: true, host, by: i }, { a: pv[i], b: e.b, level: e.level, fresh: true, host, by: i });
  });
  // arcs
  const joined = (a: number, b: number): boolean => edges.some((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
  for (let i = 0; i + 1 < path.length; i++) {
    if (joined(pv[i], pv[i + 1])) continue;
    edges.push({ a: pv[i], b: pv[i + 1], level: n, fresh: true, by: i + 1 });
  }
  edges = edges.filter((e) => e.a !== e.b);
  const nb: Set<number>[] = V.map(() => new Set<number>());
  for (const e of edges) {
    nb[e.a].add(e.b);
    nb[e.b].add(e.a);
  }
  const allV = V.map((_, i) => i);
  const changedList = [...changed];
  const key = (i: number): string => `${V[i][0]},${V[i][1]}`;
  const banOf = (e: Ed, v: number): PathProblem['banNode'] => {
    // the path point to give up: the vertex itself if it is the path's, else the point that made the edge
    const pi = pv.indexOf(v);
    if (pi >= 0 && !fixed.has(key(v))) return [V[v][0], V[v][1]];
    if (e.by !== undefined && !fixed.has(key(pv[e.by]))) return [path[e.by].x, path[e.by].y];
    if (e.by !== undefined && e.by > 0 && !fixed.has(key(pv[e.by - 1]))) return [path[e.by - 1].x, path[e.by - 1].y];
    for (const q of pv) if (!fixed.has(key(q))) return [V[q][0], V[q][1]];
    return undefined;
  };
  for (const e of edges) {
    const [x1, y1] = V[e.a];
    const [x2, y2] = V[e.b];
    if (e.fresh && (x2 - x1) ** 2 + (y2 - y1) ** 2 < MIN2) return { text: `edge (${x1}, ${y1})–(${x2}, ${y2}) shorter than minEdge`, banNode: banOf(e, e.b) };
    const ex0 = Math.min(x1, x2) - 25;
    const ex1 = Math.max(x1, x2) + 25;
    const ey0 = Math.min(y1, y2) - 25;
    const ey1 = Math.max(y1, y2) + 25;
    for (const v of e.fresh ? allV : changedList) {
      if (V[v][0] < ex0 || V[v][0] > ex1 || V[v][1] < ey0 || V[v][1] > ey1) continue;
      if (v === e.a || v === e.b || nb[v].has(e.a) || nb[v].has(e.b)) continue;
      if (!closer(V[v][0], V[v][1], x1, y1, x2, y2, MIN2)) continue;
      const prob: PathProblem = { text: `vertex (${V[v][0]}, ${V[v][1]}) within minEdge of edge (${x1}, ${y1})–(${x2}, ${y2})` };
      const pi = pv.indexOf(v);
      if (pi < 0 && !e.fresh) {
        // an old vertex against an old edge: a split took them out of each other's ring — that host cannot be split here
        const cause = edges.find((g) => g.fresh && g.host !== undefined && (g.a === v || g.b === v));
        if (cause?.host !== undefined) return { ...prob, banHost: cause.host };
      }
      return { ...prob, banNode: banOf(e, v) };
    }
  }
  // the new arcs meet nothing but at shared ends
  const fresh = edges.filter((e) => e.fresh && e.host === undefined);
  for (const e of fresh) for (const g of edges) {
    if (g === e || g.a === e.a || g.a === e.b || g.b === e.a || g.b === e.b) continue;
    if (meet(V[e.a][0], V[e.a][1], V[e.b][0], V[e.b][1], V[g.a][0], V[g.a][1], V[g.b][0], V[g.b][1])) return { text: `arc (${V[e.a][0]}, ${V[e.a][1]})–(${V[e.b][0]}, ${V[e.b][1]}) meets edge (${V[g.a][0]}, ${V[g.a][1]})–(${V[g.b][0]}, ${V[g.b][1]})`, banNode: banOf(e, e.b) };
  }
  return null;
}
