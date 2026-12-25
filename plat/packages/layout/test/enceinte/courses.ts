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
export type Stored = (typeof STORED)[number] | (typeof CUT)[number];

export interface StoredEdge extends Pick<CourseInput, 'streets' | 'ways' | 'waters' | 'core' | 'bandCm'> {
  readonly edge: LatticePoint[];
  readonly terrain: HeightGrid;
  readonly nearPts?: Pt[];
}

/** A stored edge's input; without vertices of its own the arena's near a crossing are the water rings'. */
export function stored(name: Stored): CourseInput {
  const { terrain, nearPts, edge, streets, ways, waters, core, bandCm } = JSON.parse(readFileSync(new URL(`./fixtures/edge-${name}.json`, import.meta.url), 'utf8')) as StoredEdge;
  const near = nearPts === undefined ? {} : { near: ((b) => nearPts.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY)) satisfies CourseInput['near'] };
  return input(edge, [], { streets, ways, waters, core, bandCm, height: heightAt(terrain), ...near });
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

/** The edge with every point moved by −1, 0 or 1 cm in x and in y, draw q of eight. */
export function nudged(edge: readonly LatticePoint[], q: number): LatticePoint[] {
  let h = q * 7919;
  const draw = (): number => {
    h = (h * 1103515245 + 12345) % 2147483648;
    return ((h >> 16) % 3) - 1;
  };
  return edge.map((p) => P(p.x + draw(), p.y + draw()));
}
