// M0-c-02 — what the tests of `layCourse` share (course.test.ts, repair.test.ts): made rings, streets and inputs, the stored
// edges, the measures read on a finished line. No test stands here.
import { readFileSync } from 'node:fs';
import { dmath, type LatticePoint } from '@plat/kernel';
import { heightAt, layCourse, type Course, type CourseInput, type HeightGrid } from '../../src/enceinte/course.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { P } from './support.js';

export type Pt = { x: number; y: number };
export const TAU = 2 * Math.PI;
export const DEG = Math.PI / 180;
export const gap = (a: Pt, b: Pt): number => Math.hypot(b.x - a.x, b.y - a.y);
export const same = (a: Pt, b: Pt): boolean => a.x === b.x && a.y === b.y;
export const point = (x: number, y: number): LatticePoint => P(Math.round(x), Math.round(y));

/** A ring of radius r (cm) in n points, counter-clockwise from the east, each `out(angle)` farther out. */
export const ringOf = (r: number, n: number, out: (a: number) => number = () => 0): LatticePoint[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (TAU * i) / n;
    return point((r + out(a)) * Math.cos(a), (r + out(a)) * Math.sin(a));
  });

/** The place `edge` is met by the ray from the origin at angle a. */
export function onRay(edge: readonly Pt[], a: number): LatticePoint {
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
export function street(edge: readonly Pt[], a: number): CourseInput['streets'][number] {
  const at = onRay(edge, a);
  const r = Math.hypot(at.x, at.y);
  return { at, line: [point((r - 15000) * Math.cos(a), (r - 15000) * Math.sin(a)), point((r + 15000) * Math.cos(a), (r + 15000) * Math.sin(a))] };
}

/** An input on level ground without water, its streets along the rays `gates`; the five numbers as the round measured them. */
export function input(edge: readonly LatticePoint[], gates: readonly number[], more: Partial<CourseInput> = {}): CourseInput {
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

export function laid(c: CourseInput): Course {
  const r = layCourse(c);
  if ('why' in r) throw new Error(`course.test: no course: ${r.why}`);
  return r;
}

/** The point `arm` cm along the closed line from its vertex i, forward (1) or back (−1). */
export function along(line: readonly Pt[], i: number, arm: number, way: 1 | -1): Pt {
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

export const indexOf = (line: readonly Pt[], p: Pt): number => {
  const i = line.findIndex((q) => same(p, q));
  if (i < 0) throw new Error('course.test: the point is not on the line');
  return i;
};

/** The outward turn (degrees) from the 70 m before vertex a of the line to the 70 m after vertex b. */
export function outwardTurn(line: readonly Pt[], a: Pt, b: Pt = a): number {
  const i = indexOf(line, a);
  const j = indexOf(line, b);
  const p = along(line, i, 7000, -1);
  const q = along(line, j, 7000, 1);
  const ux = a.x - p.x;
  const uy = a.y - p.y;
  const vx = q.x - b.x;
  const vy = q.y - b.y;
  return dmath.atan2(ux * vy - uy * vx, ux * vx + uy * vy) / DEG;
}

export const sidesOf = (line: readonly Pt[]): [Pt, Pt][] => line.map((p, i) => [p, line[(i + 1) % line.length]]);
export const isCrossing = (c: Course, a: Pt, b: Pt): boolean => c.crossings.some((x) => same(x.entry, a) && same(x.exit, b));
export const longestSide = (c: Course): number => Math.max(...sidesOf(c.line).filter(([a, b]) => !isCrossing(c, a, b)).map(([a, b]) => gap(a, b)));
export const shapeOf = (c: Course): LatticePoint[] => c.line.filter((p) => !c.gates.some((g) => same(g, p)));

/** The largest distance of a place of one closed line, read every 50 cm, from the other, both ways (cm). */
export function apart(a: readonly Pt[], b: readonly Pt[]): number {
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
export const river = (x: number, halfWidth = 1500): CourseInput['waters'][number] => {
  const bank = (at: number): LatticePoint[] => Array.from({ length: 41 }, (_, i) => point(at, -120000 + 6000 * i));
  return { body: 'w', ring: [...bank(x + halfWidth), ...bank(x - halfWidth).reverse()] };
};

export const RING = ringOf(60000, 180);
export const FOUR = [0.3, 1.9, 3.4, 5.0];

export const STORED = [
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
/** The first walls in which the laws cut a side beside a gate (C-0700), stored as the ten are. */
export const CUT = ['relief-60-67-wall1', 'relief-60-156-wall1', 'relief-60-coarse-153-wall1', 'relief-60-233-wall1'] as const;
/** The walls with a crossing longer than 1.5 times its river (Q365), but for relief-60 `coarse` 233's second, whose edge is slow to lay. */
export const LONG = [
  'river-11-wall1',
  'river-62-wall2',
  'river-190-wall2',
  'river-413-wall2',
  'relief-60-17-wall2',
  'relief-60-20-wall2',
  'relief-60-23-wall1',
  'relief-60-31-wall2',
  'relief-60-38-wall1',
  'relief-60-coarse-9-wall2',
  'relief-60-coarse-13-wall2',
  'relief-60-coarse-17-wall2',
  'relief-60-coarse-38-wall2',
  'relief-60-coarse-88-wall2',
] as const;
/** The walls with a corner over 60 degrees (Q333): three have it from the laws' point on the edge, three keep it. */
export const SPIKED = ['river-37-wall1', 'river-44-wall1', 'relief-60-32-wall1', 'river-20-wall1', 'relief-60-coarse-233-wall1', 'river-6-small-wall2'] as const;
export type Stored = (typeof STORED)[number] | (typeof CUT)[number] | (typeof LONG)[number] | (typeof SPIKED)[number];

export interface StoredEdge extends Pick<CourseInput, 'streets' | 'ways' | 'waters' | 'core' | 'bandCm' | 'frame' | 'apart'> {
  readonly edge: LatticePoint[];
  readonly terrain: HeightGrid;
  readonly nearPts?: Pt[];
}

/** A stored edge's input; without vertices of its own the arena's near a crossing are the water rings'. */
export function stored(name: Stored): CourseInput {
  const { terrain, nearPts, edge, streets, ways, waters, core, bandCm, frame, apart: lines } = JSON.parse(readFileSync(new URL(`./fixtures/edge-${name}.json`, import.meta.url), 'utf8')) as StoredEdge;
  const near = nearPts === undefined ? {} : { near: ((b) => nearPts.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY)) satisfies CourseInput['near'] };
  return input(edge, [], { streets, ways, waters, core, bandCm, height: heightAt(terrain), ...near, ...(frame === undefined ? {} : { frame }), ...(lines === undefined ? {} : { apart: lines }) });
}

/**
 * The nine edges of the trial that follow a river or run in it, each laid by the course the round before last as 'over
 * water' (C-0700): laid on level ground, the arena's vertices near a crossing the water's own corners.
 */
export const SHORES = ['river-190-2', 'river-239-1', 'river-413-1', 'cure-relief-60-95-1', 'relief-60-44-1', 'relief-60c-17-2', 'relief-60c-44-1', 'relief-60-95-1', 'relief-60c-95-1'] as const;
export function shoreEdge(name: (typeof SHORES)[number]): CourseInput {
  const { edge, streets, ways, waters, core, bandCm } = JSON.parse(readFileSync(new URL(`./fixtures/shore-${name}.json`, import.meta.url), 'utf8')) as Omit<StoredEdge, 'terrain'>;
  return input(edge, [], { streets, ways, waters, core, bandCm });
}

/** The stored edges and shore fixtures that had a crossing longer than 1.5 times its river (Q365): the lengths of their crossings before the round, and now (m). */
export const SQUARED: Partial<Record<Stored | (typeof SHORES)[number], readonly [readonly number[], readonly number[]]>> = {
  'relief-60-1-wall2': [[123.9, 22.7, 22.5, 38.1], [51.7, 22.7, 22.5, 38.1]],
  'relief-60-42-wall2': [[95.4, 27.6], [44.5, 27.6]],
  'relief-60-156-wall2': [[82.6, 86.9, 81.5, 34.3], [56.3, 52.5, 52.4, 34.3]],
  'relief-60-coarse-197-wall1': [[76.5, 35.2, 48.4, 65.6], [50.5, 35.2, 48.4, 59.9]],
  'relief-60-coarse-242-wall1': [[188.8, 40.2, 44.3, 40.4, 107.4, 34.6], [54.9, 40.2, 44.3, 40.4, 54.3, 34.6]],
  'relief-60-156-wall1': [[35.2, 285.7], [35.2, 51.3]],
  'relief-60-coarse-153-wall1': [[56.1, 61.2], [51.7, 39.7]],
  'relief-60-233-wall1': [[38.2, 72.8, 20.0, 19.6], [38.2, 51.6, 20.0, 19.6]],
  'river-413-1': [[141.6, 46.2], [68.8, 46.2]],
  'cure-relief-60-95-1': [[123.7, 172.1, 172.1, 43.7], [61.4, 62.8, 64.0, 43.7]],
  'relief-60-95-1': [[123.7, 172.1, 178.0, 43.7], [61.4, 62.9, 63.8, 43.7]],
  'relief-60c-95-1': [[158.3, 43.1, 43.7, 329.1], [62.0, 43.1, 43.7, 64.5]],
};
/** Has a wall of `SQUARED` the crossings it is told to have now, to half a metre? True of the others. */
export const squaredAsTold = (name: Stored | (typeof SHORES)[number], c: Course): boolean => {
  const now = SQUARED[name]?.[1];
  return now === undefined || (now.length === c.crossings.length && c.crossings.every((x, i) => Math.abs(gap(x.entry, x.exit) / 100 - now[i]) <= 0.5));
};

/** The edge with every point moved by −1, 0 or 1 cm in x and in y, draw q of eight; the points of `still` stay. */
export function nudged(edge: readonly LatticePoint[], q: number, still: readonly Pt[] = []): LatticePoint[] {
  let h = q * 7919;
  const draw = (): number => {
    h = (h * 1103515245 + 12345) % 2147483648;
    return ((h >> 16) % 3) - 1;
  };
  return edge.map((p) => (still.some((o) => same(o, p)) ? p : P(p.x + draw(), p.y + draw())));
}

/** A square of half width h (m), its corners arcs of radius r in twelve steps, from the south end of the north-east one. */
export const square = (h: number, r: number): LatticePoint[] =>
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = ((q + i / 12) * Math.PI) / 2;
      return point(100 * (x * (h - r) + r * Math.cos(a)), 100 * (y * (h - r) + r * Math.sin(a)));
    }),
  );
export type Street = CourseInput['streets'][number];
/** A straight street through the side at (h, y) (m), so many degrees from the east, from 150 m inside to `out` m outside. */
export const slant = (h: number, y: number, deg: number, out = 150): Street => {
  const at = (m: number) => point(100 * (h + m * Math.cos(deg * DEG)), 100 * (y + m * Math.sin(deg * DEG)));
  return { at: at(0), line: [at(-150), at(out)] };
};
/** The street through the middle of the west side. */
export const west = (h: number): Street => ({ at: P(-100 * h, 0), line: [P(-100 * (h - 150), 0), P(-100 * (h + 150), 0)] });
export const made = (h: number, r: number, streets: readonly Street[], more: Partial<CourseInput> = {}): CourseInput => input(square(h, r), [], { streets, ...more });

/** How far the closed line turns at each of its points (degrees, outward positive). */
export const turnsOf = (line: readonly Pt[]): number[] =>
  line.map((b, i) => {
    const a = line[(i + line.length - 1) % line.length];
    const d = line[(i + 1) % line.length];
    return dmath.atan2((b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x), (b.x - a.x) * (d.x - b.x) + (b.y - a.y) * (d.y - b.y)) / DEG;
  });
export const over60 = (line: readonly Pt[]): number[] => turnsOf(line).filter((t) => Math.abs(t) > 60);
