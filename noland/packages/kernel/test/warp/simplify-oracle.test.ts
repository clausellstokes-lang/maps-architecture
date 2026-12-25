// M0-a-13: `simplify` reads less than its plain form and answers the same (src/warp/simplify.ts). It weighs again only the
// two neighbours of the vertex that went, tests a chain segment, a chain vertex and an obstacle exactly only where their
// boxes meet the new segment's or the cut-off triangle's, and finds the obstacles' vertices through their edges' index.
// The plain form stands here as the oracle; the outputs are equal byte for byte on random and degenerate chains and on
// one named case for each part. The exact tests (`segmentsMeet`, `inTriangle`) and the orientations of the function under
// test are counted: the counts pin the work, and a run far beyond the oracle's own stops with an error, so a loop that
// never ends is a failure of its test and no hang.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { packBoxes, searchPacked, type PackedTree } from '../../src/adapters/flatbush.js';
import { dmath } from '../../src/dmath/index.js';
import { PI } from '../../src/num/exact.js';
import { err, ok, orient2d, type KernelResult } from '../../src/num/index.js';
import type { Cm, Point, Polygon } from '../../src/types/index.js';
import { check } from '../../src/warp/held.js';
import { simplify } from '../../src/warp/simplify.js';
import { P } from './support.js';

/** The calls of the function under test: its exact tests, all its calls with its orientations, and the most allowed. */
const work = vi.hoisted(() => ({ on: false, exact: 0, all: 0, most: Infinity }));
const count = vi.hoisted(() => (exact: boolean): void => {
  if (!work.on) return;
  if (exact) work.exact += 1;
  work.all += 1;
  if (work.all > work.most) throw new Error(`simplify made more than ${String(work.most)} tests: its loop does not end`);
});
vi.mock('../../src/num/exact.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/num/exact.js')>();
  const segmentsMeet: typeof real.segmentsMeet = (...a) => (count(true), real.segmentsMeet(...a));
  return { ...real, segmentsMeet };
});
vi.mock('../../src/warp/validate.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/warp/validate.js')>();
  const inTriangle: typeof real.inTriangle = (...a) => (count(true), real.inTriangle(...a));
  return { ...real, inTriangle };
});
vi.mock('../../src/num/index.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/num/index.js')>();
  const orient2d: typeof real.orient2d = (...a) => (count(false), real.orient2d(...a));
  return { ...real, orient2d };
});

/** The oracle's own exact tests, counted apart. */
const ORACLE = {
  exact: 0,
  meet: null as unknown as (typeof import('../../src/num/exact.js'))['segmentsMeet'],
  within: null as unknown as (typeof import('../../src/warp/validate.js'))['inTriangle'],
  segmentsMeet(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
    ORACLE.exact += 1;
    return ORACLE.meet(ax, ay, bx, by, cx, cy, dx, dy);
  },
  inTriangle(px: number, py: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): boolean {
    ORACLE.exact += 1;
    return ORACLE.within(px, py, ax, ay, bx, by, cx, cy);
  },
};
beforeAll(async () => {
  ORACLE.meet = (await vi.importActual<typeof import('../../src/num/exact.js')>('../../src/num/exact.js')).segmentsMeet;
  ORACLE.within = (await vi.importActual<typeof import('../../src/warp/validate.js')>('../../src/warp/validate.js')).inTriangle;
});

/** Does the vertex b, between a and c, turn by an interior angle below the floor (cosine `cosFloor`)? */
function angleBelow(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, cosFloor: number): boolean {
  const ux = ax - bx;
  const uy = ay - by;
  const vx = cx - bx;
  const vy = cy - by;
  const lu = Math.sqrt(ux * ux + uy * uy);
  const lv = Math.sqrt(vx * vx + vy * vy);
  if (lu === 0 || lv === 0) return true;
  return ux * vx + uy * vy > cosFloor * lu * lv;
}

/** §3.4's simplify in its plain form: after each removal every vertex is weighed, every obstacle vertex tested. */
function simplifyOracle(chain: readonly Point[], minSegmentCm: Cm, minAngleCdeg: number, obstacles: readonly Polygon[], pinned: readonly number[]): KernelResult<Point[]> {
  check(Number.isFinite(minSegmentCm) && minSegmentCm >= 0, 'a minimum segment is a finite length ≥ 0');
  check(Number.isFinite(minAngleCdeg) && minAngleCdeg >= 0 && minAngleCdeg <= 18_000, 'a minimum angle lies in 0 … 18 000 cdeg');
  for (const q of chain) if (!(Number.isInteger(q.x) && Number.isInteger(q.y) && Math.abs(q.x) < 8_388_608 && Math.abs(q.y) < 8_388_608)) return err('E_OUT_OF_RANGE', 'chain');
  const closed = chain.length >= 4 && chain[0].x === chain[chain.length - 1].x && chain[0].y === chain[chain.length - 1].y;
  const V = closed ? chain.slice(0, -1) : chain.slice();
  const n = V.length;
  for (const i of pinned) check(Number.isInteger(i) && i >= 0 && i < chain.length, `pinned index ${i} lies outside the chain`);
  const isPinned = new Uint8Array(n);
  for (const i of pinned) isPinned[closed && i === n ? 0 : i] = 1;
  const distinct = new Set(V.map((q) => `${q.x},${q.y}`)).size;
  if (n < 2 || distinct < 2) return err('E_DEGENERATE', 'empty');
  // The obstacles' edges in a packed index, and their vertices.
  const oseg: number[] = [];
  const opts: number[] = [];
  for (const ring of obstacles) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      check(Number.isInteger(a.x) && Number.isInteger(a.y), 'an obstacle is a ring of lattice points');
      oseg.push(a.x, a.y, b.x, b.y);
      opts.push(a.x, a.y);
    }
  }
  const m = oseg.length / 4;
  let tree: PackedTree | null = null;
  if (m > 0) {
    const boxes = new Float64Array(4 * m);
    for (let i = 0; i < m; i++) {
      boxes[4 * i] = Math.min(oseg[4 * i], oseg[4 * i + 2]);
      boxes[4 * i + 1] = Math.min(oseg[4 * i + 1], oseg[4 * i + 3]);
      boxes[4 * i + 2] = Math.max(oseg[4 * i], oseg[4 * i + 2]);
      boxes[4 * i + 3] = Math.max(oseg[4 * i + 1], oseg[4 * i + 3]);
    }
    tree = packBoxes(boxes, m);
  }
  const cosFloor = dmath.cos((minAngleCdeg * PI) / 18_000);
  const prev = new Int32Array(n);
  const next = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    prev[i] = closed ? (i + n - 1) % n : i - 1;
    next[i] = closed ? (i + 1) % n : i + 1 < n ? i + 1 : -1;
  }
  const alive = new Uint8Array(n).fill(1);
  const refused = new Uint8Array(n);
  let count = n;
  const X = (i: number): number => V[i].x;
  const Y = (i: number): number => V[i].y;
  const short = (i: number, j: number): boolean => {
    const dx = X(i) - X(j);
    const dy = Y(i) - Y(j);
    return dx * dx + dy * dy < minSegmentCm * minSegmentCm;
  };
  const removable = (i: number): boolean => {
    if (alive[i] === 0 || isPinned[i] === 1 || refused[i] === 1) return false;
    if (prev[i] < 0 || next[i] < 0) return false; // an open chain's ends
    if (closed && count <= 3) return false;
    const a = prev[i];
    const c = next[i];
    return short(a, i) || short(i, c) || angleBelow(X(a), Y(a), X(i), Y(i), X(c), Y(c), cosFloor);
  };
  /** May vertex i go — the segment prev–next touching nothing, the cut-off triangle empty? */
  const allowed = (i: number): boolean => {
    const a = prev[i];
    const c = next[i];
    const ax = X(a);
    const ay = Y(a);
    const cx = X(c);
    const cy = Y(c);
    // The chain's other segments.
    for (let j = 0; j < n; j++) {
      if (alive[j] === 0 || next[j] < 0 || j === i || next[j] === i) continue;
      const k = next[j];
      const jx = X(j);
      const jy = Y(j);
      const kx = X(k);
      const ky = Y(k);
      if (j === c || k === a) {
        // A neighbouring segment shares an end with the new one: it may not fold back over it.
        const s = j === c ? c : a;
        const o = j === c ? k : j;
        const t = s === c ? a : c;
        const sx = X(s);
        const sy = Y(s);
        if (orient2d(sx, sy, X(o), Y(o), X(t), Y(t)) === 0 && (X(o) - sx) * (X(t) - sx) + (Y(o) - sy) * (Y(t) - sy) > 0) return false;
        continue;
      }
      if (ORACLE.segmentsMeet(ax, ay, cx, cy, jx, jy, kx, ky)) return false;
    }
    // The obstacles (through the index).
    if (tree !== null) {
      for (const e of searchPacked(tree, Math.min(ax, cx), Math.min(ay, cy), Math.max(ax, cx), Math.max(ay, cy))) {
        if (ORACLE.segmentsMeet(ax, ay, cx, cy, oseg[4 * e], oseg[4 * e + 1], oseg[4 * e + 2], oseg[4 * e + 3])) return false;
      }
    }
    // Nothing changes side: the cut-off triangle holds no other vertex.
    const ix = X(i);
    const iy = Y(i);
    for (let j = 0; j < n; j++) {
      if (alive[j] === 0 || j === i || j === a || j === c) continue;
      if (ORACLE.inTriangle(X(j), Y(j), ax, ay, ix, iy, cx, cy)) return false;
    }
    for (let k = 0; k < opts.length; k += 2) if (ORACLE.inTriangle(opts[k], opts[k + 1], ax, ay, ix, iy, cx, cy)) return false;
    return true;
  };
  for (;;) {
    let best = -1;
    let bestArea = Infinity;
    for (let i = 0; i < n; i++) {
      if (!removable(i)) continue;
      const a = prev[i];
      const c = next[i];
      const area = Math.abs(orient2d(X(a), Y(a), X(i), Y(i), X(c), Y(c)));
      if (area < bestArea) {
        bestArea = area;
        best = i;
      }
    }
    if (best < 0) break;
    if (!allowed(best)) {
      refused[best] = 1;
      continue;
    }
    const a = prev[best];
    const c = next[best];
    next[a] = c;
    prev[c] = a;
    alive[best] = 0;
    count--;
    refused[a] = 0;
    refused[c] = 0;
  }
  const out: Point[] = [];
  let start = 0;
  while (alive[start] === 0) start++;
  let i = start;
  do {
    out.push({ x: V[i].x, y: V[i].y });
    i = next[i];
  } while (i >= 0 && i !== start);
  if (closed) out.push({ x: V[start].x, y: V[start].y });
  return ok(out);
}

const cm = (v: number): Cm => v as Cm;
const pts = (xs: readonly (readonly [number, number])[]): Point[] => xs.map(([x, y]) => P(x, y));

/** One call of both on the same input: the answers equal byte for byte, the input unwritten; the answer and the counts. */
function both(chain: readonly Point[], minSegment: number, minAngle: number, obstacles: readonly Polygon[] = [], pinned: readonly number[] = []): { out: string; exact: number; oracle: number } {
  const input = JSON.stringify([chain, obstacles]);
  ORACLE.exact = 0;
  const want = JSON.stringify(simplifyOracle(chain, cm(minSegment), minAngle, obstacles, pinned));
  Object.assign(work, { on: true, exact: 0, all: 0, most: 50 * ORACLE.exact + 100 * chain.length + 10_000 });
  let got: string;
  try {
    got = JSON.stringify(simplify(chain, cm(minSegment), minAngle, obstacles, pinned));
  } finally {
    work.on = false;
  }
  if (got !== want) throw new Error(`simplify differs from its oracle: ${got} for ${want} on ${input} at ${String(minSegment)}, ${String(minAngle)}, pins ${JSON.stringify(pinned)}`);
  expect(JSON.stringify([chain, obstacles])).toBe(input);
  const r = JSON.parse(got) as { ok: boolean; code?: string; value?: Point[] };
  return { out: r.ok ? (r.value as Point[]).map((q) => `${String(q.x)},${String(q.y)}`).join(' ') : String(r.code), exact: work.exact, oracle: ORACLE.exact };
}

/** A stream of fractions in [0, 1), one per seed. */
function fractions(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1_103_515_245) + 12_345) >>> 0;
    return (s >>> 8) / 16_777_216;
  };
}

describe('simplify equals its plain form on families of chains', { timeout: 120_000 }, () => {
  /** A random walk of `n` points with steps to ± `step`, closed or open, with obstacles and pins beside it. */
  function draw(rnd: () => number, n: number, step: number): Parameters<typeof both> {
    const int = (most: number): number => Math.floor(rnd() * (2 * most + 1)) - most;
    const chain: Point[] = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < n; i += 1) {
      x += int(step);
      y += int(step);
      chain.push(P(x, y));
    }
    if (rnd() < 0.5 && n >= 3) chain.push(chain[0]);
    const obstacles: Polygon[] = Array.from({ length: Math.floor(rnd() * 5) }, () => {
      const c = chain[Math.floor(rnd() * chain.length)];
      return Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => P(c.x + int(2 * step), c.y + int(2 * step)));
    });
    const pins = Array.from({ length: Math.floor(rnd() * 3) }, () => Math.floor(rnd() * chain.length));
    return [chain, Math.floor(rnd() * step * 2), Math.floor(rnd() * 18_001), obstacles, pins];
  }

  it('walks of up to 40 points, open and closed, with obstacles and pins', () => {
    const rnd = fractions(11);
    let shorter = 0;
    for (let run = 0; run < 4000; run += 1) {
      const c = draw(rnd, 2 + Math.floor(rnd() * 39), 400);
      if (both(...c).out.split(' ').length < c[0].length) shorter += 1;
    }
    expect(shorter).toBeGreaterThan(1000);
  });

  it('walks on a few lattice points: repeated points, folds, touches, and ties of area at every step', () => {
    const rnd = fractions(12);
    for (let run = 0; run < 20_000; run += 1) both(...draw(rnd, 2 + Math.floor(rnd() * 11), 1 + Math.floor(rnd() * 3)));
  });

  it('a jittered ring of an octagon, its spikes and its pins (the wall trace)', () => {
    const rnd = fractions(13);
    for (let run = 0; run < 10; run += 1) {
      const ring: Point[] = [];
      for (let i = 0; i < 160; i += 1) {
        const a = (2 * Math.PI * i) / 160;
        const r = 10_000 + 60 * rnd() + (rnd() < 0.05 ? 400 : 0);
        ring.push(P(Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))));
      }
      ring.push(ring[0]);
      const r = both(ring, 2000, 10_000, [pts([[9000, 0], [9900, 100], [9900, -100]])], [7, 90]);
      expect(r.out.split(' ').length).toBeLessThan(60);
    }
  });
});

describe('simplify equals its plain form, case by case', () => {
  it('a ring of 2 000 vertices among 5 000 obstacle vertices, with under a hundredth of the exact tests', { timeout: 120_000 }, () => {
    const rnd = fractions(14);
    const at = (r: number, a: number): Point => P(Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a)));
    const ring = Array.from({ length: 2000 }, (_, i) => at(100_000 + 150 * rnd(), (2 * Math.PI * i) / 2000));
    ring.push(ring[0]);
    // Small rings of four on both sides of the ring, some of them near enough to refuse a removal.
    const obstacles: Polygon[] = Array.from({ length: 1250 }, (_, i) => {
      const c = at(100_075 + (i % 2 === 0 ? 1 : -1) * (80 + 2000 * rnd() * rnd()), (2 * Math.PI * (i + rnd())) / 1250);
      return pts([[c.x, c.y], [c.x + 9, c.y], [c.x + 9, c.y + 9], [c.x, c.y + 9]]);
    });
    const r = both(ring, 1500, 9000, obstacles);
    const left = r.out.split(' ').length;
    expect(left).toBeLessThan(1200);
    expect(left).toBeGreaterThan(200);
    expect(r.exact).toBeGreaterThan(0);
    expect(r.exact * 100).toBeLessThan(r.oracle);
  });

  it('ties of area: the lower index goes first', () => {
    // (500, 300) and (400, 200) cut off equal areas; each gone, the other stays.
    expect(both(pts([[800, 0], [500, 300], [400, 200], [0, 400]]), 150, 9000).out).toBe('800,0 400,200 0,400');
    // A row of equal teeth.
    const teeth = Array.from({ length: 21 }, (_, i): [number, number] => [100 * i, i % 2 === 0 ? 0 : 60]);
    both(pts(teeth), 150, 9000);
    both(pts(teeth), 0, 14_000);
  });

  /** The four quarter turns: each side of a box in turn. */
  const TURNS: ((q: readonly [number, number]) => [number, number])[] = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x]];

  it("what touches a side of a box is tested: a chain segment on the new segment's box, a chain vertex and an obstacle's vertex on the triangle's", () => {
    for (const turn of TURNS) {
      const t = (xs: readonly (readonly [number, number])[]): Point[] => pts(xs.map(turn));
      // Point 2 is pinned, so point 1 alone can go. The chain comes back to (0, 30), on the new segment (0, 0) – (0, 100) that would replace the point (0, 50).
      const back = t([[0, 0], [0, 50], [0, 100], [900, 100], [900, 30], [0, 30], [900, -900]]);
      expect(both(back, 60, 0, [], [2]).out).toBe(back.map((q) => `${String(q.x)},${String(q.y)}`).join(' '));
      // The chain comes back to (0, 30), on the triangle's side from (0, 0) to (0, 100), the vertex that would go.
      const side = t([[0, 0], [0, 100], [100, 100], [900, 900], [-900, 900], [-900, 30], [0, 30], [-900, -900]]);
      expect(both(side, 101, 0, [], [2]).out).toBe(side.map((q) => `${String(q.x)},${String(q.y)}`).join(' '));
      // An obstacle's vertex there.
      const alone = t([[0, 0], [0, 100], [100, 100], [900, 900]]);
      expect(both(alone, 101, 0, [], [2]).out.split(' ')).toHaveLength(3);
      expect(both(alone, 101, 0, [t([[0, 30], [-50, 20], [-50, 40]])], [2]).out.split(' ')).toHaveLength(4);
    }
  });

  it('a vertex refused, then freed by its neighbour\'s removal', () => {
    // (200, 600) cuts off the least area and goes first, but the segment (100, 100) – (100, 500) would touch the chain's end
    // (100, 300): refused, and with (100, 100) pinned it stays. Free, (100, 100) goes next; then (200, 600) can go.
    const chain = pts([[200, 100], [100, 100], [200, 600], [100, 500], [100, 300]]);
    expect(both(chain, 0, 9000, [], [1]).out).toBe('200,100 100,100 200,600 100,500 100,300');
    expect(both(chain, 0, 9000).out).toBe('200,100 100,300');
  });

  it('a ring of four that comes down to three, two of them on one point, keeps the three', () => {
    expect(both(pts([[0, 0], [1, 1], [0, 0], [0, 1], [0, 0]]), 10, 18_000).out).toBe('0,0 0,0 0,1 0,0');
  });

  it('a chain whose one removable vertex is refused: two exact tests, and it is not tried again', () => {
    // (100, −100) is the one vertex with a segment under 150. The first obstacle has one edge whose box meets the new
    // segment's and no vertex in the triangle's box; the second one vertex in the triangle. The rest of the chain lies
    // beside both boxes.
    const chain = pts([[0, 0], [100, -100], [200, 20], [400, 20], [600, 20], [800, 20], [1000, 20]]);
    const across = pts([[-20, 10], [30, 60], [-20, 500]]);
    const under = pts([[100, -50], [90, -500], [110, -500]]);
    const r = both(chain, 150, 0, [across, under]);
    expect(r.out.split(' ')).toHaveLength(7);
    expect(r.exact).toBe(2);
    expect(r.oracle).toBeGreaterThan(5);
    // Without the second it goes.
    expect(both(chain, 150, 0, [across]).out.split(' ')).toHaveLength(6);
  });
});
