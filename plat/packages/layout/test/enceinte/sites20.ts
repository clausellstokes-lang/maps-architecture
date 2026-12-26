// M0-c-02 hardening round S20 — what its test files share: the two numbers the callers hand in, the stored inputs of the round's towns, a river
// that winds, and the measures its pins read. No test stands here.
import { layCourse, type Course, type CourseInput } from '../../src/enceinte/course.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { gap, isCrossing, point, same, sidesOf, stored, type Pt, type Stored } from './courses.js';
import { depthOf } from './support.js';

/** What `courseCells` hands in beside the five numbers `input` has: walls.json's least angle in a gate and least distance between two walls. */
export const LAW = { gateAngleCdeg: 10_000, wallsApartCm: 15_000 } as const;

/**
 * The inputs of walls of named towns, in the form of the stored edges (numbers only; the ground is 0 where no point of the wall reads it): as
 * `layCourse` had them on the round's base or the trial's, relief-3000 34's as M0-c-01 S21's siting gives it.
 */
export const TOWNS20 = [
  'relief-60-1-s20-wall2',
  'relief-60-1-wall1',
  'relief-60-coarse-20-wall2',
  'relief-60-coarse-31-wall1',
  'relief-60-coarse-44-wall1',
  'relief-3000-10-wall1',
  'relief-3000-17-wall1',
  'relief-3000-18-wall1',
  'relief-3000-20-wall2',
  'relief-3000-24-wall2',
  'relief-3000-28-wall2',
  'relief-3000-34-wall1',
  'relief-3000-37-wall1',
  'river-21-small-wall1',
  'river-32-small-wall1',
  'river-43-small-wall1',
  'river-46-small-wall1',
  'river-48-small-wall1',
  'river-64-small-wall1',
  'river-4008-small-wall1',
] as const;
export type Town20 = (typeof TOWNS20)[number];

/** A stored input as its caller hands it in; `bare`: without the two numbers of `LAW`. */
export const town20 = (name: Town20, bare = false): CourseInput => ({ ...stored(name as string as Stored), ...(bare ? {} : LAW) });

/** A river `wide` m wide whose middle runs at x = x0 + am·sin(2πy/la) (m), a corner of its banks every 12.5 m from y = −`half` to `half`. */
export function winding(x0: number, am: number, la: number, half = 2500, wide = 20): CourseInput['waters'][number] {
  const n = (2 * half) / 12.5 + 1;
  const bank = (side: 1 | -1) => Array.from({ length: n }, (_, i) => -half + 12.5 * i).map((t) => point(100 * (x0 + am * Math.sin((t / la) * 2 * Math.PI) + (side * wide) / 2), 100 * t));
  return { body: 'w', ring: [...bank(1), ...bank(-1).reverse()] };
}

/** The course's bytes. */
export const text = (i: CourseInput): string => JSON.stringify(layCourse(i));

/** The angle (degrees) the closed line's two sides meet at in its point p. */
export function angleAt(line: readonly Pt[], p: Pt): number {
  const i = line.findIndex((q) => same(p, q));
  if (i < 0) throw new Error('sites20: the point is not on the line');
  const [a, b] = [line[(i + line.length - 1) % line.length], line[(i + 1) % line.length]];
  const [ux, uy, vx, vy] = [a.x - p.x, a.y - p.y, b.x - p.x, b.y - p.y];
  return (Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) * 180) / Math.PI;
}

/** The deepest a side that is no crossing lies in the water (cm). */
export const deepest = (c: Course, i: CourseInput): number => Math.max(0, ...sidesOf(c.line).filter(([a, b]) => !isCrossing(c, a, b)).flatMap(([a, b]) => i.waters.map((w) => depthOf(a, b, w.ring))));

/** The least distance (m) from one point of `gates` to another. */
export const leastGap = (gates: readonly Pt[]): number => Math.min(...gates.flatMap((p, i) => gates.slice(0, i).map((q) => gap(p, q)))) / 100;

/** The least distance (cm) of the points of a closed line, read every metre, from a ring. */
export const nearestTo = (line: readonly Pt[], ring: readonly Pt[]): number =>
  Math.min(
    ...sidesOf(line).flatMap(([a, b]) => {
      const n = Math.max(1, Math.ceil(gap(a, b) / 100));
      return Array.from({ length: n }, (_, k) => distToRing({ x: a.x + (k / n) * (b.x - a.x), y: a.y + (k / n) * (b.y - a.y) }, ring));
    }),
  );
