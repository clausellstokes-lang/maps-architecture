// M0-c-02, the course of a wall (§4.4 S5a *Trace* (2), (3); C-0566; hardening round S9): `layCourse` and `heightAt` of
// src/enceinte/course.ts. Hand rings pin each rule by its figure; ten stored CITY edges (`fixtures/edge-*.json`: the
// input of one laying each) pin the steadiness, the counts, the reasons and three places of the wall. Five of them hold
// the ground as a grid of 20 m cells; five hold the town's own ground (8 m cells, only within 140 m of the edge, 0 beyond)
// and its arena's vertices near the edge.
//
// The steadiness bar: every point of the edge moved by −1, 0 or 1 cm in x and in y, eight draws, and no place of the wall
// moves by more than 30 cm (60 on relief-60 `coarse` 242). A solver stopped early, or one whose whole cost counts a term
// twice, moves it by half a metre to many metres. Every figure a hand case is held to was measured on the prototype the
// round names.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { heightAt, layCourse, type Course, type CourseInput, type HeightGrid } from '../../src/enceinte/course.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { P } from './support.js';

// A laying is half a second of work and several times that on a loaded machine: no case stands at the default limit.
vi.setConfig({ testTimeout: 120_000 });

type Pt = { x: number; y: number };
const TAU = 2 * Math.PI;
const DEG = Math.PI / 180;
const gap = (a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.y - a.y);
const same = (a: Pt, b: Pt): boolean => a.x === b.x && a.y === b.y;
const point = (x: number, y: number): LatticePoint => P(Math.round(x), Math.round(y));

/** A ring of radius r (cm) in n points, counter-clockwise from the east, each `out(angle)` farther out. */
const ringOf = (r: number, n: number, out: (a: number) => number = () => 0): LatticePoint[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (TAU * i) / n;
    return point((r + out(a)) * Math.cos(a), (r + out(a)) * Math.sin(a));
  });

/** The place `edge` is met by the ray from the origin at angle a. */
function onRay(edge: readonly Pt[], a: number): LatticePoint {
  const c = Math.cos(a);
  const s = Math.sin(a);
  for (let i = 0; i < edge.length; i += 1) {
    const p = edge[i];
    const q = edge[(i + 1) % edge.length];
    const u = p.y * c - p.x * s;
    const v = q.y * c - q.x * s;
    if (u * v > 0 || u === v) continue;
    const t = u / (u - v);
    const x = p.x + t * (q.x - p.x);
    const y = p.y + t * (q.y - p.y);
    if (x * c + y * s > 0) return point(x, y);
  }
  throw new Error('course.test: the ray meets no side');
}

/** A straight street through the edge along the ray at angle a, 150 m to either side of it. */
function street(edge: readonly Pt[], a: number): CourseInput['streets'][number] {
  const at = onRay(edge, a);
  const r = Math.hypot(at.x, at.y);
  return { at, line: [point((r - 15000) * Math.cos(a), (r - 15000) * Math.sin(a)), point((r + 15000) * Math.cos(a), (r + 15000) * Math.sin(a))] };
}

/** An input on level ground without water, its streets along the rays `gates`; the five numbers as the round measured them. */
function input(edge: readonly LatticePoint[], gates: readonly number[], more: Partial<CourseInput> = {}): CourseInput {
  const streets = more.streets ?? gates.map((a) => street(edge, a));
  const banks = (more.waters ?? []).flatMap((w) => [w.ring, ...(w.holes ?? [])].flat());
  return {
    edge,
    streets,
    ways: streets.map((s) => s.line),
    waters: [],
    core: [],
    height: () => 0,
    bandCm: 4000,
    near: (b) => banks.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY),
    pointSpacingCm: 7000,
    crossingSlideCm: 4000,
    turnWeight: 1,
    departureWeight: 1,
    heightCapM: 1,
    ...more,
  };
}

function laid(c: CourseInput): Course {
  const r = layCourse(c);
  if ('why' in r) throw new Error(`course.test: no course: ${r.why}`);
  return r;
}

/** The point `arm` cm along the closed line from its vertex i, forward (1) or back (−1). */
function along(line: readonly Pt[], i: number, arm: number, way: 1 | -1): Pt {
  const n = line.length;
  let need = arm;
  let j = i;
  for (;;) {
    const k = (j + way + n) % n;
    const l = gap(line[j], line[k]);
    if (l >= need) return { x: line[j].x + ((line[k].x - line[j].x) * need) / l, y: line[j].y + ((line[k].y - line[j].y) * need) / l };
    need -= l;
    j = k;
  }
}

const indexOf = (line: readonly Pt[], p: Pt): number => {
  const i = line.findIndex((q) => same(p, q));
  if (i < 0) throw new Error('course.test: the point is not on the line');
  return i;
};

/** The outward turn (degrees) from the 70 m before vertex a of the line to the 70 m after vertex b. */
function outwardTurn(line: readonly Pt[], a: Pt, b: Pt = a): number {
  const i = indexOf(line, a);
  const j = indexOf(line, b);
  const p = along(line, i, 7000, -1);
  const q = along(line, j, 7000, 1);
  const ux = a.x - p.x;
  const uy = a.y - p.y;
  const vx = q.x - b.x;
  const vy = q.y - b.y;
  return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) / DEG;
}

const sidesOf = (line: readonly Pt[]): [Pt, Pt][] => line.map((p, i) => [p, line[(i + 1) % line.length]]);
const isCrossing = (c: Course, a: Pt, b: Pt): boolean => c.crossings.some((x) => same(x.entry, a) && same(x.exit, b));
const longestSide = (c: Course): number => Math.max(...sidesOf(c.line).filter(([a, b]) => !isCrossing(c, a, b)).map(([a, b]) => gap(a, b)));
const shapeOf = (c: Course): LatticePoint[] => c.line.filter((p) => !c.gates.some((g) => same(g, p)));

/** The largest distance of a place of one closed line, read every 50 cm, from the other, both ways (cm). */
function apart(a: readonly Pt[], b: readonly Pt[]): number {
  const far = (l: readonly Pt[], m: readonly Pt[]): number => {
    let worst = 0;
    for (const [p, q] of sidesOf(l)) {
      const n = Math.max(1, Math.floor(gap(p, q) / 50));
      for (let s = 0; s < n; s += 1) {
        const t = (s + 0.5) / n;
        worst = Math.max(worst, distToRing({ x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) }, m));
      }
    }
    return worst;
  };
  return Math.max(far(a, b), far(b, a));
}

/** The banks of a straight river 30 m wide along y, its middle at x. */
const river = (x: number, halfWidth = 1500): CourseInput['waters'][number] => {
  const bank = (at: number): LatticePoint[] => Array.from({ length: 41 }, (_, i) => point(at, -120000 + 6000 * i));
  return { body: 'w', ring: [...bank(x + halfWidth), ...bank(x - halfWidth).reverse()] };
};

const RING = ringOf(60000, 180);
const FOUR = [0.3, 1.9, 3.4, 5.0];

const STORED = [
  'flat-1-wall1',
  'relief-3000-7-wall1',
  'relief-3000-8-wall1',
  'relief-60-1-wall2',
  'relief-60-5-wall2',
  'relief-60-42-wall2',
  'relief-60-156-wall2',
  'relief-60-coarse-197-wall1',
  'relief-60-coarse-242-wall1',
  'river-9-wall2',
] as const;
type Stored = (typeof STORED)[number];

interface StoredEdge extends Pick<CourseInput, 'streets' | 'ways' | 'waters' | 'core' | 'bandCm'> {
  readonly edge: LatticePoint[];
  readonly terrain: HeightGrid;
  readonly nearPts?: Pt[];
}

/** A stored edge's input; without vertices of its own the arena's near a crossing are the water rings'. */
function stored(name: Stored): CourseInput {
  const { terrain, nearPts, edge, streets, ways, waters, core, bandCm } = JSON.parse(readFileSync(new URL(`./fixtures/edge-${name}.json`, import.meta.url), 'utf8')) as StoredEdge;
  const near = nearPts === undefined ? {} : { near: ((b) => nearPts.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY)) satisfies CourseInput['near'] };
  return input(edge, [], { streets, ways, waters, core, bandCm, height: heightAt(terrain), ...near });
}

/** The edge with every point moved by −1, 0 or 1 cm in x and in y, draw q of eight. */
function nudged(edge: readonly LatticePoint[], q: number): LatticePoint[] {
  let h = q * 7919;
  const draw = (): number => {
    h = (h * 1103515245 + 12345) % 2147483648;
    return ((h >> 16) % 3) - 1;
  };
  return edge.map((p) => P(p.x + draw(), p.y + draw()));
}

describe('the shape on hand rings', () => {
  it('P1: on level ground the points keep their places on the edge, and no side is over 77 m', () => {
    const free = laid(input(RING, []));
    const step = (TAU * 60000) / Math.ceil((TAU * 60000) / 7000);
    expect(free.line).toHaveLength(54);
    // The ring's own length is a hair under the circle's: the places are read as angles.
    for (const [i, p] of free.line.entries()) {
      expect(gap(p, onRay(RING, (i * step) / 60000)), `point ${String(i)}`).toBeLessThanOrEqual(10);
    }
    expect(longestSide(free)).toBeLessThanOrEqual(7700);
    const gated = laid(input(RING, FOUR));
    for (const p of shapeOf(gated)) expect(distToRing(p, RING)).toBeLessThanOrEqual(180);
    for (const g of gated.gates) expect(distToRing(g, RING)).toBeLessThanOrEqual(700);
    expect(longestSide(gated)).toBeLessThanOrEqual(7700);
    expect(gated.held).toEqual([]);
  });

  it('P1b: a steady slope moves the wall uphill, by at most 17 m at 30 %', () => {
    const c = laid(input(RING, FOUR, { height: (p) => (p.x / 100) * 0.3 }));
    const shape = shapeOf(c);
    for (const p of shape) expect(distToRing(p, RING)).toBeLessThanOrEqual(1700);
    // A gate on its straight side stands farther off.
    for (const g of c.gates) expect(distToRing(g, RING)).toBeLessThanOrEqual(2000);
    const free = laid(input(RING, [], { height: (p) => (p.x / 100) * 0.3 }));
    for (const p of free.line) expect(distToRing(p, RING)).toBeLessThanOrEqual(1500);
    // A point beside a gate goes inward at most 15 m: the western gates' neighbours stand there.
    const beside = c.gates.flatMap((g) => [-1, 1].map((d) => c.line[(indexOf(c.line, g) + d + c.line.length) % c.line.length]));
    expect(Math.min(...beside.map((p) => Math.hypot(p.x, p.y) - 60000))).toBeGreaterThanOrEqual(-1510);
    // Uphill is east: outward there, inward in the west.
    const outward = (p: Pt): number => Math.hypot(p.x, p.y) - 60000;
    const mean = (l: readonly Pt[]): number => l.reduce((s, p) => s + outward(p), 0) / l.length;
    expect(mean(shape.filter((p) => p.x > 45000))).toBeGreaterThan(1000);
    expect(mean(shape.filter((p) => p.x < -45000))).toBeLessThan(-800);
  });

  it('P2: a ridge 20 m outside draws the wall as far as its gain is worth the turn', () => {
    const S = 60000;
    const row = Array.from({ length: 120 }, (_, i) => -S + 1000 * i);
    const square = [...row.map((t) => P(S, t)), ...row.map((t) => P(-t, S)), ...row.map((t) => P(-S, -t)), ...row.map((t) => P(t, -S))];
    const ridge = (halfLength: number) => (p: Pt): number => {
      const across = (p.x - 62000) / 1000;
      const past = Math.max(0, Math.abs(p.y) - halfLength) / 1000;
      return 5 * Math.exp(-across * across - past * past);
    };
    // The two points nearest the straight stretch's middle, off the edge (m).
    const drawn = (halfLength: number): number => {
      const c = laid(input(square, [Math.PI / 2, 3.1, 4.6], { height: ridge(halfLength) }));
      const near = c.line.filter((p) => p.x > 50000).sort((a, b) => Math.abs(a.y) - Math.abs(b.y));
      return (near[0].x + near[1].x - 2 * S) / 200;
    };
    expect(Math.abs(drawn(25000) - 14.6)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(drawn(3000) - 13.2)).toBeLessThanOrEqual(0.5);
  });

  it('P3: a gate on a tip of 25 degrees slides along its street to the straight side', () => {
    const tip = ringOf(60000, 720, (a) => Math.max(0, 9000 - Math.abs(a - 0.3) * 60000) * Math.tan(12.5 * DEG));
    const c = laid(input(tip, FOUR));
    const { line } = street(tip, 0.3);
    expect(outwardTurn(c.line, c.gates[0])).toBeLessThanOrEqual(10);
    expect(distToRing(c.gates[0], line)).toBeLessThanOrEqual(1);
    // It slid: the tip stands some 20 m outside the side.
    expect(gap(c.gates[0], onRay(tip, 0.3))).toBeGreaterThan(1000);
    expect(c.held).toEqual([]);
  });

  it('P4: a slanting river is crossed by the shortest chord the slides allow', () => {
    const w = river(30000);
    const c = laid(input(RING, [0.3, 3.4], { waters: [w] }));
    expect(c.crossings).toHaveLength(2);
    // The banks stand at x = 285 m and 315 m; the edge crosses them where the ring does, each end slides along y.
    const place = (x: number, way: number): number => way * Math.sqrt(60000 * 60000 - x * x);
    for (const x of c.crossings) {
      const way = Math.sign(x.entry.y);
      let least = Infinity;
      for (let a = -4000; a <= 4000; a += 100) for (let b = -4000; b <= 4000; b += 100) least = Math.min(least, Math.hypot(3000, place(28500, way) + a - place(31500, way) - b));
      expect(gap(x.entry, x.exit)).toBeLessThanOrEqual(1.02 * least);
      expect(gap(P(28500, Math.round(place(28500, way))), P(31500, Math.round(place(31500, way))))).toBeGreaterThan(1.1 * least);
      for (const e of [x.entry, x.exit]) {
        expect(distToRing(e, w.ring)).toBeLessThanOrEqual(1);
        for (const p of shapeOf(c)) if (!same(p, x.entry) && !same(p, x.exit)) expect(gap(p, e)).toBeGreaterThan(1200);
      }
      expect(x.course).toEqual([x.entry, x.exit]);
      expect(outwardTurn(c.line, x.entry, x.exit)).toBeLessThanOrEqual(10);
    }
    expect(c.held).toEqual([]);
  });

  it('a wide river: the ends slide only as far as the whole chord keeps the band', () => {
    // 380 m wide, off the ring's middle: the shortest chord within 40 m of slide runs some 43 m inside the edge.
    const c = laid(input(RING, [], { waters: [river(16000, 19000)] }));
    expect(c.crossings).toHaveLength(2);
    for (const { entry: a, exit: b } of c.crossings) {
      for (let t = 0; t <= 1; t += 0.005) expect(distToRing({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }, RING)).toBeLessThanOrEqual(4000);
    }
    expect(c.held).toEqual([]);
    // 440 m wide across the middle: the chord the edge gives runs 42 m inside it, the slid one keeps the band.
    expect(layCourse(input(RING, [], { waters: [river(0, 22000)], crossingSlideCm: 0 }))).toEqual({ why: 'out of the band' });
    expect(laid(input(RING, [], { waters: [river(0, 22000)] })).crossings).toHaveLength(2);
  });

  it('a crossing whose neighbours are drawn inward has them pushed out until it turns by at most 10 degrees', () => {
    // A ridge 50 m high, 5 m inside a ring of 200 m radius: without the push both crossings turn outward by 29 degrees.
    const height = (p: Pt): number => 50 * Math.exp(-(((Math.hypot(p.x, p.y) - 19500) / 500) ** 2));
    const c = laid(input(ringOf(20000, 180), [], { waters: [river(0)], height }));
    expect(c.crossings).toHaveLength(2);
    for (const x of c.crossings) expect(outwardTurn(c.line, x.entry, x.exit)).toBeLessThanOrEqual(10);
    expect(c.held).toEqual([]);
  });

  it('P14: every point keeps the clearance inside the map\'s border', () => {
    // A map of 12 ha that its wall fills: sides of 346 m, the edge 16 m inside them, its corners rounded.
    const half = 17300;
    const border = [P(-half, -half), P(half, -half), P(half, half), P(-half, half)];
    const reach = half - 1600;
    const round = 5000;
    const edge = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) =>
      Array.from({ length: 13 }, (_, i) => {
        const a = ((q + i / 12) * Math.PI) / 2;
        return point(x * (reach - round) + round * Math.cos(a), y * (reach - round) + round * Math.sin(a));
      }),
    );
    const nearest = (c: Course): number => Math.min(...c.line.map((p) => distToRing(p, border)));
    const c = input(edge, [0, Math.PI]);
    const kept = laid({ ...c, frame: { ring: border, clearanceCm: 1500 } });
    expect(nearest(kept)).toBeGreaterThanOrEqual(1500);
    expect(kept.held).toEqual([]);
    expect(nearest(laid(c))).toBeLessThan(1500);
    // Outside the border is no better than near it: with a clearance of nothing no point stands beyond it.
    for (const p of laid({ ...c, height: (q) => Math.hypot(q.x, q.y) / 50, frame: { ring: border, clearanceCm: 0 } }).line) expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThanOrEqual(half);
  });

  it('a slid crossing keeps the clearance too: a river that narrows outward', () => {
    // Its source is in the town, and it loses 0.6 m of width a metre: the shortest chord lies beyond the clearance.
    const across = (y: number): number => 1500 + 0.3 * (60000 - y);
    const ys = Array.from({ length: 12 }, (_, i) => 20000 + 4000 * i);
    const w: CourseInput['waters'][number] = { body: 'w', ring: [...ys.map((y) => point(across(y), y)), ...ys.map((y) => point(-across(y), y)).reverse()] };
    const S = 61600;
    const frame = { ring: [P(-S, -S), P(S, -S), P(S, S), P(-S, S)], clearanceCm: 1500 };
    const ends = (c: Course): number[] => c.crossings.flatMap((x) => [x.entry.y, x.exit.y]);
    const free = laid(input(RING, [], { waters: [w] }));
    expect(free.crossings).toHaveLength(1);
    expect(Math.max(...ends(free))).toBeGreaterThan(S - 1500);
    const kept = laid(input(RING, [], { waters: [w], frame }));
    expect(kept.crossings).toHaveLength(1);
    expect(Math.max(...ends(kept))).toBeLessThanOrEqual(S - 1500);
    expect(kept.held).toEqual([]);
  });

  it('P12: a gate with a river\'s bank inside its arm turns outward, and is told with its angle', () => {
    const core = ringOf(2000, 12).map((p) => P(p.x - 30000, p.y));
    const c = laid(input(RING, [0.3, 3.4], { waters: [river(55000)], core: [core] }));
    expect(Math.abs(outwardTurn(c.line, c.gates[0]) - 17)).toBeLessThanOrEqual(0.5);
    expect(c.held).toEqual([{ at: 'gate', index: 0, why: 'outward', turnCdeg: Math.round(100 * outwardTurn(c.line, c.gates[0])) }]);
  });

  it('P5: between a crossing and a gate 28 m from it stands no point', () => {
    const c = laid(input(RING, [Math.acos(28500 / 60000) + 2800 / 60000, 3.4], { waters: [river(30000)] }));
    const at = indexOf(c.line, c.gates[0]);
    expect(isCrossing(c, c.line[at - 2], c.line[at - 1])).toBe(true);
    expect(gap(c.line[at], c.line[at + 1])).toBeGreaterThan(3000);
  });

  it('a street that ends just outside the edge draws its side out to it', () => {
    // It ends 3 m outside the edge, where the level ground's course runs 5 m inside: a side that misses its street is priced.
    const at = onRay(RING, 0.3);
    const line = [point(at.x * 1.005, at.y * 1.005), P(at.x * 2, at.y * 2)];
    const c = laid(input(RING, [], { streets: [{ at, line }, street(RING, 3)] }));
    expect(distToRing(c.gates[0], line)).toBeLessThanOrEqual(1);
    expect(Math.hypot(c.gates[0].x, c.gates[0].y)).toBeGreaterThan(60290);
    expect(c.held).toEqual([]);
  });

  it('P11: two streets that change places between the edge and the side: the gates stand in the side\'s order', () => {
    // They cross 3 m inside the edge; the straight side runs some 6 m inside it.
    const a = P(60000, -500);
    const b = P(60000, 500);
    const through = (p: Pt): Pt[] => [point(66000, p.y * 21), point(57000 - 3000, -p.y * 19)];
    const streets = [a, b].map((at) => ({ at, line: through(at) }));
    const c = laid(input(RING, [], { streets }));
    expect(c.gates[0].y).toBeGreaterThan(0);
    expect(c.gates[1].y).toBeLessThan(0);
    // Counter-clockwise at the east the line runs north: the second street's gate is met first.
    const i = indexOf(c.line, c.gates[1]);
    expect(c.line[(i + 1) % c.line.length]).toEqual(c.gates[0]);
    expect(c.held).toEqual([]);
  });

  it('gates at one place, alone on the ring, leave the whole ring to its points', () => {
    const c = laid(input(RING, [1, 1]));
    expect(c.gates[0]).toEqual(c.gates[1]);
    expect(c.line).toHaveLength(54);
  });

  it('a ring of four points keeps its places: a pair of corners is read once', () => {
    const c = laid(input(ringOf(4000, 60), []));
    expect(c.line).toHaveLength(4);
    for (const p of c.line) expect(distToRing(p, ringOf(4000, 60))).toBeLessThanOrEqual(50);
    for (const l of c.counts.layings) expect(l.newtonSteps).toBeLessThanOrEqual(30);
  });

  it('a pond across the edge is passed on dry land', () => {
    // 120 m across, its middle 40 m inside the edge.
    const pond = ringOf(6000, 60).map((p) => P(p.x + 56000, p.y));
    const c = laid(input(RING, [], { waters: [{ body: 'w', ring: pond }] }));
    const depth = (p: Pt): number => (Math.hypot(p.x - 56000, p.y) < 5990 ? distToRing(p, pond) : 0);
    for (const [a, b] of sidesOf(c.line)) {
      for (let t = 0; t <= 1; t += 0.01) expect(depth({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) })).toBeLessThanOrEqual(5);
    }
    expect(c.crossings).toEqual([]);
  });
});

describe('the stored CITY edges', () => {
  /** The crossings each laying left unslid, both passes. */
  const ONCE = [[0, []], [1, []]];
  const UNSLID: Partial<Record<Stored, unknown[]>> = {
    // A side over water at the first crossing in both passes; the second pass of the two below fails at once.
    'relief-60-42-wall2': [[0, []], [0, [0]], [1, []], [1, [0]]],
    'relief-60-coarse-197-wall1': [[0, []], [0, [0]], [1, []]],
  };
  /**
   * Places the wall passes within 50 cm: metres to tens of metres off where a rule is another. Each edge's first is the
   * round's; the others are left if a crossing's place on the edge followed its slid ends (relief-60 1 and
   * 42) or the slide stopped on its grid (relief-60 156, `coarse` 242).
   */
  const PASSES: Partial<Record<Stored, Pt[]>> = {
    'relief-60-1-wall2': [{ x: 82024, y: 27155 }, { x: 81388, y: -26174 }],
    'relief-60-42-wall2': [{ x: 82395, y: 10928 }],
    'relief-60-156-wall2': [{ x: 50905, y: 49589 }, { x: -85658, y: 22532 }],
    'relief-60-coarse-242-wall1': [{ x: 18779, y: -55314 }, { x: 43169, y: -45695 }],
  };

  it.each(STORED)('P6: %s: no place of the wall moves by more than 30 cm when the edge moves by a centimetre', (name) => {
    const c = stored(name);
    const ref = laid(c);
    expect(longestSide(ref)).toBeLessThanOrEqual(7700);
    for (const place of PASSES[name] ?? []) expect(distToRing(place, ref.line)).toBeLessThanOrEqual(50);
    for (let q = 1; q <= 8; q += 1) expect(apart(ref.line, laid({ ...c, edge: nudged(c.edge, q) }).line), `draw ${String(q)}`).toBeLessThanOrEqual(name === 'relief-60-coarse-242-wall1' ? 60 : 30);
  }, 600_000);

  it.each(STORED)('P7, P9, P12, P14: %s: in few steps, every outward turn told, no end beside a corner of its shore', (name) => {
    const c = stored(name);
    const ref = laid(c);
    // P9: two passes, and a laying more for a side over water; P7: relief-60 42 is laid for its first crossing's slide given up.
    expect(ref.counts.layings.map((l) => [l.pass, l.unslid])).toEqual(UNSLID[name] ?? ONCE);
    for (const l of ref.counts.layings) expect(l.newtonSteps).toBeLessThanOrEqual(45);
    expect(ref.counts.layings[0].newtonSteps).toBeGreaterThan(0);
    // P12: the gates and crossings that turn outward by more than 10 degrees, read here, are the ones told; none is left in place.
    const read = [
      ...ref.gates.map((g, index) => ({ at: 'gate', index, turn: outwardTurn(ref.line, g) })),
      ...ref.crossings.map((x, index) => ({ at: 'water', index, turn: outwardTurn(ref.line, x.entry, x.exit) })),
    ].filter((h) => h.turn > 10);
    expect(ref.held).toEqual(read.map(({ at, index, turn }) => ({ at, index, why: 'outward', turnCdeg: Math.round(100 * turn) })));
    if (name === 'relief-60-coarse-197-wall1') {
      expect(read.map((h) => h.index)).toEqual([0]);
      expect(Math.abs(read[0].turn - 27.8)).toBeLessThanOrEqual(0.5);
    } else expect(ref.held).toEqual([]);
    // P14: an end is a corner of its shore or stands more than 50 cm from each; a crossing laid without its slide keeps the ends it had.
    const given = ref.counts.layings.length > 2 ? [0] : [];
    ref.crossings.forEach((x, i) => {
      const shore = c.waters.filter((w) => w.body === x.body).flatMap((w) => [w.ring, ...(w.holes ?? [])].flat());
      for (const e of [x.entry, x.exit]) {
        const nearest = Math.min(...shore.map((q) => gap(q, e)));
        if (given.includes(i)) continue;
        expect(nearest === 0 || nearest > 50, `crossing ${String(i)}: ${String(nearest)} cm`).toBe(true);
      }
    });
    if (name === 'relief-60-42-wall2') expect(Math.min(...c.waters.flatMap((w) => w.ring).map((q) => gap(q, ref.crossings[0].entry)))).toBeCloseTo(45, 0);
  });

  it('P15: a gate whose street meets its side far along the wall stands there, on its street', () => {
    const c = stored('relief-3000-8-wall1');
    const ref = laid(c);
    const moved = ref.gates.map((g, i) => gap(g, c.streets[i].at));
    const i = moved.indexOf(Math.max(...moved));
    expect(Math.abs(moved[i] - 9400)).toBeLessThanOrEqual(100);
    const { line } = c.streets[i];
    expect(distToRing(ref.gates[i], [...line, ...line.slice(1, -1).reverse()])).toBeLessThanOrEqual(1);
  });

  it('P8: the input is unchanged, two calls and the edge the other way round give the same bytes', () => {
    const c = stored('relief-3000-7-wall1');
    const before = JSON.stringify(c);
    const one = JSON.stringify(layCourse(c));
    expect(JSON.stringify(c)).toBe(before);
    expect(JSON.stringify(layCourse(c))).toBe(one);
    expect(JSON.stringify(layCourse({ ...c, edge: [c.edge[0], ...c.edge.slice(1).reverse()] }))).toBe(one);
    // Without an anchor the points are counted from the edge's first point, whichever way round it came.
    const lopsided = ringOf(60000, 180, (a) => 3000 * Math.sin(3 * a));
    expect(laid(input([lopsided[0], ...lopsided.slice(1).reverse()], [])).line).toEqual(laid(input(lopsided, [])).line);
  });
});

describe('P10: why there is no course, and what is left as it was', () => {
  it('few points: a ring of 20 m radius with two gates, and an edge that is no ring', () => {
    expect(layCourse(input(ringOf(2000, 60), [0.3, 3.4]))).toEqual({ why: 'few points' });
    expect(layCourse(input([P(0, 0), P(100, 0)], []))).toEqual({ why: 'few points' });
    expect(layCourse(input([], []))).toEqual({ why: 'few points' });
  });

  it('turned inside out: a ring of 40 m radius with two gates', () => {
    expect(layCourse(input(ringOf(4000, 60), [0.3, 3.4]))).toEqual({ why: 'turned inside out' });
  });

  it('a street in a crossing', () => {
    expect(layCourse(input(RING, [Math.PI / 3, 3.4], { waters: [river(30000)] }))).toEqual({ why: 'a street in a crossing' });
  });

  it('touches itself: two rounds joined by a neck 6 m wide', () => {
    const e = Math.asin(300 / 30000);
    const round = (cx: number, from: number, to: number): LatticePoint[] =>
      Array.from({ length: 40 }, (_, i) => {
        const a = from + ((to - from) * i) / 39;
        return point(cx + 30000 * Math.cos(a), 30000 * Math.sin(a));
      });
    expect(layCourse(input([...round(50000, e - Math.PI, Math.PI - e), ...round(-50000, e, TAU - e)], []))).toEqual({ why: 'touches itself' });
  });

  it('over the core: a core that reaches farther across the edge than the wall can go round it', () => {
    const core = (east: number, west = 58000): Pt[] => [P(west, -2000), P(east, -2000), P(east, 2000), P(west, 2000)];
    // Inward the wall could pass the first, and would leave it outside; the second it cannot but cut.
    expect(layCourse(input(RING, [], { core: [core(66000)] }))).toEqual({ why: 'over the core' });
    expect(layCourse(input(RING, [], { core: [core(66000, 50000)] }))).toEqual({ why: 'over the core' });
    // One that reaches 20 m out is held inside the wall.
    const c = laid(input(RING, [], { core: [core(62000)] }));
    expect(Math.min(...c.line.filter((p) => p.x > 0 && Math.abs(p.y) <= 2000).map((p) => p.x))).toBeGreaterThanOrEqual(62200);
  });

  it('over water: a river that ends 16 m outside the edge, where the map ends', () => {
    // `crossWater` follows its shore round its end, beyond the border; within the frame no dry side is left.
    const half = 17300;
    const across = (x: number): number => 1250 - x * (750 / half);
    const xs = Array.from({ length: 21 }, (_, i) => -half + (2 * half * i) / 20);
    const w: CourseInput['waters'][number] = { body: 'w', ring: [...xs.map((x) => point(x, -across(x))), ...xs.map((x) => point(x, across(x))).reverse()] };
    const reach = half - 1600;
    const edge = [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) =>
      Array.from({ length: 13 }, (_, i) => {
        const a = ((q + i / 12) * Math.PI) / 2;
        return point(x * (reach - 5000) + 5000 * Math.cos(a), y * (reach - 5000) + 5000 * Math.sin(a));
      }),
    );
    const frame = { ring: [P(-half, -half), P(half, -half), P(half, half), P(-half, half)], clearanceCm: 1500 };
    expect(layCourse(input(edge, [], { waters: [w], frame }))).toEqual({ why: 'over water' });
  });

  it('out of the band: a river 600 m wide, whose chord runs 80 m inside the edge and 40 m with both ends slid', () => {
    expect(layCourse(input(RING, [], { waters: [river(0, 30000)] }))).toEqual({ why: 'out of the band' });
  });

  it('a gate whose street misses its side keeps its place, and the reason is given', () => {
    // The street ends 60 m outside the edge, where no side of the wall may go.
    const at = onRay(RING, 0.3);
    const c = laid(input(RING, [], { streets: [{ at, line: [point(at.x * 1.1, at.y * 1.1), P(at.x * 2, at.y * 2)] }, street(RING, 3)] }));
    expect(c.gates[0]).toEqual(at);
    expect(c.held).toContainEqual({ at: 'gate', index: 0, why: 'missed' });
    expect(c.held.filter((h) => h.index === 1)).toEqual([]);
  });

  it('no gate stands within 54 cm of water', () => {
    const at = laid(input(RING, [0, 3])).gates[0];
    // A pond outside the side, its tip so many cm from the place the street cuts it: the side itself is clear of it from 50.
    const pond = (cm: number): CourseInput['waters'] => [{ body: 'w', ring: [P(at.x + cm, at.y), P(at.x + 300, at.y - 60), P(at.x + 300, at.y + 60)] }];
    const c = laid(input(RING, [0, 3], { waters: pond(52) }));
    expect(c.held).toEqual([{ at: 'gate', index: 0, why: 'missed' }]);
    expect(c.gates[0]).toEqual(P(60000, 0));
    expect(laid(input(RING, [0, 3], { waters: pond(56) })).held).toEqual([]);
  });

  it('a side stands half a metre clear of water', () => {
    const at = laid(input(RING, [0, 3])).gates[0];
    // Its bank 10 cm outside the side; a parallel is let 2 cm into the water, as a side is.
    const pond = [P(at.x + 10, at.y + 1000), P(at.x + 300, at.y + 1000), P(at.x + 300, at.y + 3000), P(at.x + 10, at.y + 3000)];
    const c = laid(input(RING, [0, 3], { waters: [{ body: 'w', ring: pond }] }));
    expect(Math.min(distToRing(pond[0], c.line), distToRing(pond[3], c.line))).toBeGreaterThanOrEqual(47);
    expect(c.held).toEqual([]);
  });

  /** So many gates 50 m apart on one side; the fourth's street meets the edge at `degrees`. */
  const inARow = (n: number, degrees: number): CourseInput => {
    const angles = Array.from({ length: n }, (_, i) => 0.3 + i / 12);
    const streets = angles.map((a) => street(RING, a));
    const { at } = streets[3];
    const way = angles[3] + (90 + degrees) * DEG;
    const reach = (r: number): LatticePoint => point(at.x + r * Math.cos(way), at.y + r * Math.sin(way));
    streets[3] = { at, line: [reach(-15000), reach(15000)] };
    return input(RING, [], { streets });
  };

  it('a gate whose street meets its side more than 120 m away keeps its place, told once with its turn', () => {
    // The side runs 36 m inside the edge at its middle, and a street at 17 degrees meets it 148 m away.
    const c = laid(inARow(8, 17));
    const at = inARow(8, 17).streets[3].at;
    expect(c.gates[3]).toEqual(at);
    expect(c.held).toEqual([{ at: 'gate', index: 3, why: 'far', turnCdeg: Math.round(100 * outwardTurn(c.line, at)) }]);
  });

  it('a gate whose street cuts its side beyond the band keeps its place, and the reason is given', () => {
    // Ten in a row: the side runs out of the band, no more than 83 m from any of their old places.
    const c = laid(inARow(10, 90));
    expect(c.gates).toEqual(inARow(10, 90).streets.map((s) => s.at));
    expect(c.held.map((h) => [h.at, h.index, h.why])).toEqual(c.gates.map((_, i) => ['gate', i, 'far']));
  });

  it('a crossing whose cheapest chord cannot be cleared takes the next', () => {
    const w = river(30000);
    const free = laid(input(RING, [], { waters: [w] }));
    const { entry, exit } = free.crossings[0];
    // Vertices every 20 cm across the river, 3 m to either side of the chord it has without them.
    const low = Math.min(entry.y, exit.y) - 300;
    const high = Math.max(entry.y, exit.y) + 300;
    const near: CourseInput['near'] = (b) => {
      const out: Pt[] = w.ring.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY);
      for (let x = Math.max(28700, Math.ceil(b.minX / 20) * 20); x <= Math.min(31300, b.maxX); x += 20) for (let y = Math.max(low, Math.ceil(b.minY / 20) * 20); y <= Math.min(high, b.maxY); y += 20) out.push({ x, y });
      return out;
    };
    const c = laid(input(RING, [], { waters: [w], near }));
    expect(c.crossings.map((x) => x.clear)).toEqual([true, true]);
    expect(c.held).toEqual([]);
    expect(gap(c.crossings[0].entry, entry) + gap(c.crossings[0].exit, exit)).toBeGreaterThan(300);
  });

  it('the second laying is not kept where its list of reasons is the longer', () => {
    // Three slanting streets into a ring of 200 m radius: one gate turns outward in the first laying, two in the second.
    const ring = ringOf(20000, 180);
    const streets = ([[1.43, 71], [3.51, -5], [3.74, -40]] as const).map(([a, tilt]) => {
      const at = point(20000 * Math.cos(a), 20000 * Math.sin(a));
      const way = a + tilt * DEG;
      const reach = (r: number): LatticePoint => point(at.x + r * Math.cos(way), at.y + r * Math.sin(way));
      return { at, line: [reach(-15000), reach(15000)] };
    });
    const c = laid(input(ring, [], { streets }));
    expect(c.counts.layings).toHaveLength(2);
    expect(c.held).toHaveLength(1);
  });

  it('a crossing no pair of ends clears stays as it was found, and the reason is given', () => {
    // Vertices every 20 cm all over the river: every chord passes one.
    const near: CourseInput['near'] = (b) => {
      const out: Pt[] = [];
      for (let x = Math.max(-1400, Math.ceil(b.minX / 20) * 20); x <= Math.min(1400, b.maxX); x += 20) for (let y = Math.ceil(b.minY / 20) * 20; y <= b.maxY; y += 20) out.push({ x, y });
      return out;
    };
    const c = laid(input(RING, [], { waters: [river(0)], near }));
    expect(c.crossings.map((x) => x.clear)).toEqual([false, false]);
    expect(c.held).toEqual([{ at: 'water', index: 0, why: 'unslid' }, { at: 'water', index: 1, why: 'unslid' }]);
    expect(c.counts.layings).toHaveLength(2);
  });
});

describe('P13: heightAt', () => {
  const grid = (height: (col: number, row: number) => number, cols = 12, rows = 9): HeightGrid => ({
    cellCm: 2000,
    cols,
    rows,
    originX: -4000,
    originY: 6000,
    heightCm: Array.from({ length: cols * rows }, (_, i) => height(i % cols, Math.floor(i / cols))),
  });

  it('has one slope on both sides of a line through cells\' centres where the ground\'s slope changes', () => {
    // Level up to column 5's centre, then a rise of 1 in 2.
    const h = heightAt(grid((col) => Math.max(0, col - 5) * 1000));
    const x = -4000 + 5.5 * 2000;
    const mid = h({ x, y: 15000 });
    const before = mid - h({ x: x - 1, y: 15000 });
    const after = h({ x: x + 1, y: 15000 }) - mid;
    expect(after).toBeGreaterThan(0);
    expect(Math.abs(after - before)).toBeLessThanOrEqual(0.01 * after);
    // The rows alike.
    const v = heightAt(grid((_, row) => Math.max(0, row - 4) * 1000));
    const y = 6000 + 4.5 * 2000;
    const at = v({ x: 3000, y });
    const down = at - v({ x: 3000, y: y - 1 });
    const up = v({ x: 3000, y: y + 1 }) - at;
    expect(up).toBeGreaterThan(0);
    expect(Math.abs(up - down)).toBeLessThanOrEqual(0.01 * up);
  });

  it('gives a plane its own height in metres, each cell\'s value at its centre, and stays finite off the grid', () => {
    const h = heightAt(grid((col, row) => 300 * col + 50 * row));
    expect(h({ x: -4000 + 4.5 * 2000, y: 6000 + 3.5 * 2000 })).toBeCloseTo((300 * 4 + 50 * 3) / 100, 9);
    expect(h({ x: -4000 + 6.2 * 2000, y: 6000 + 5.9 * 2000 })).toBeCloseTo((300 * 5.7 + 50 * 5.4) / 100, 9);
    for (const p of [{ x: -9e6, y: 9e6 }, { x: 9e6, y: -9e6 }]) expect(Number.isFinite(h(p))).toBe(true);
    expect(heightAt(grid(() => 700, 1, 1))({ x: 0, y: 0 })).toBeCloseTo(7, 12);
  });
});
