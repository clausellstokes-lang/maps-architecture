// The random chains of M0-a-05's B-FUZZ (§13.1's first family) as bfuzz.test.ts draws them, and clearGround.test.ts beside it
// (moved here from bfuzz.test.ts by round S22, no draw changed).
import fc from 'fast-check';
import type { Level } from '../../../src/types/index.js';

/** The frame's side (support.ts `framed`). */
export const SIDE = 4000;

/** One chain to insert. */
export interface Case {
  readonly level: Level;
  readonly cls: 'mandatory' | 'optional';
  readonly closed: boolean;
  readonly points: readonly (readonly [number, number])[];
  readonly pinned?: readonly number[];
}

/** A coordinate: mostly inside the frame's square, sometimes just outside it, now and then with a half-centimetre tie. */
const coord = fc.tuple(
  fc.oneof({ arbitrary: fc.integer({ min: 40, max: SIDE - 40 }), weight: 12 }, { arbitrary: fc.integer({ min: -80, max: SIDE + 80 }), weight: 1 }),
  fc.constantFrom(0, 0, 0, 0, 0.5, -0.5, 0.25, 0.499999),
).map(([v, f]) => v + f);
const point = fc.tuple(coord, coord);
const clamp = (v: number): number => Math.max(-80, Math.min(SIDE + 80, v));

/** The random chain shapes of §13.1's first family; `walks` the weight of the ≥ 300-vertex random walk (of 16 in all). */
const shapes = (walks: number): fc.Arbitrary<{ points: [number, number][]; closed: boolean }> => fc.oneof(
  // free points (concave and self-crossing alike)
  { arbitrary: fc.record({ points: fc.array(point, { minLength: 1, maxLength: 10 }), closed: fc.boolean() }), weight: 6 },
  // near-collinear: points along a line, each off it by at most 3 cm
  {
    arbitrary: fc.record({ a: point, b: point, k: fc.integer({ min: 3, max: 9 }), j: fc.array(fc.integer({ min: -3, max: 3 }), { minLength: 18, maxLength: 18 }), closed: fc.boolean() })
      .map(({ a, b, k, j, closed }) => ({
        points: Array.from({ length: k }, (_, i) => [Math.round(a[0] + ((b[0] - a[0]) * i) / (k - 1)) + j[2 * i], Math.round(a[1] + ((b[1] - a[1]) * i) / (k - 1)) + j[2 * i + 1]] as [number, number]),
        closed,
      })),
    weight: 2,
  },
  // duplicated vertices and sub-minEdge steps
  {
    arbitrary: fc.record({ pts: fc.array(fc.tuple(point, fc.integer({ min: 0, max: 2 }), fc.integer({ min: -24, max: 24 })), { minLength: 2, maxLength: 6 }), closed: fc.boolean() })
      .map(({ pts, closed }) => ({
        points: pts.flatMap(([q, dup, d]) => (dup === 0 ? [q] : dup === 1 ? [q, q] : [q, [clamp(q[0] + d), clamp(q[1] - d)] as [number, number]])),
        closed,
      })),
    weight: 2,
  },
  // thin and zero-area rings: a rectangle 0 – 40 cm wide, or collinear points (exact, by integer steps)
  {
    arbitrary: fc.record({ a: point, dx: fc.integer({ min: -300, max: 300 }), dy: fc.integer({ min: -300, max: 300 }), w: fc.integer({ min: 0, max: 40 }), k: fc.integer({ min: 3, max: 6 }) })
      .map(({ a, dx, dy, w, k }) => {
        if (w === 0) return { points: Array.from({ length: k }, (_, i) => [clamp(Math.round(a[0]) + ((i * 3) % k) * dx / 3), clamp(Math.round(a[1]) + ((i * 3) % k) * dy / 3)] as [number, number]), closed: true };
        const len = Math.hypot(dx, dy) || 1;
        const nx = Math.round((-dy / len) * w);
        const ny = Math.round((dx / len) * w);
        const [x, y] = [Math.round(a[0]), Math.round(a[1])];
        return { points: [[x, y], [clamp(x + 4 * dx), clamp(y + 4 * dy)], [clamp(x + 4 * dx + nx), clamp(y + 4 * dy + ny)], [clamp(x + nx), clamp(y + ny)]] as [number, number][], closed: true };
      }),
    weight: 2,
  },
  // self-touching: the chain comes back exactly to an earlier point
  {
    arbitrary: fc.record({ pts: fc.array(point, { minLength: 3, maxLength: 7 }), back: fc.nat(), closed: fc.boolean() })
      .map(({ pts, back, closed }) => ({ points: [...pts, pts[back % (pts.length - 1)], pts[pts.length - 1].map((v) => clamp(v + 333)) as [number, number]], closed })),
    weight: 2,
  },
  // ≥ 300 vertices: a random walk of 5 – 60 cm steps
  {
    arbitrary: fc.record({ start: point, steps: fc.array(fc.tuple(fc.integer({ min: -60, max: 60 }), fc.integer({ min: -60, max: 60 })), { minLength: 300, maxLength: 330 }) })
      .map(({ start, steps }) => {
        const out: [number, number][] = [[Math.round(start[0]), Math.round(start[1])]];
        for (const [sx, sy] of steps) {
          const [x, y] = out[out.length - 1];
          out.push([Math.max(30, Math.min(SIDE - 30, x + sx)), Math.max(30, Math.min(SIDE - 30, y + sy))]);
        }
        return { points: out, closed: false };
      }),
    weight: walks,
  },
  // values snap must refuse (± 2²³, NaN, ± ∞) among ordinary ones: E_OUT_OF_RANGE for either class
  {
    arbitrary: fc.record({ pts: fc.array(point, { minLength: 1, maxLength: 4 }), bad: fc.constantFrom(8_388_608, -8_388_608, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY), at: fc.nat() })
      .map(({ pts, bad, at }) => {
        const out = pts.map((q) => [q[0], q[1]] as [number, number]);
        out.splice(at % (out.length + 1), 0, [bad, 1000]);
        return { points: out, closed: false };
      }),
    weight: 1,
  },
);

export const chainCase = (levels: fc.Arbitrary<Level>, walks = 1): fc.Arbitrary<Case> =>
  fc.record({ level: levels, cls: fc.constantFrom('mandatory' as const, 'optional' as const), s: shapes(walks) })
    .map(({ level, cls, s }) => ({ level, cls, points: s.points, closed: s.closed && s.points.length >= 3 }));

export const anyLevel = fc.integer({ min: 0, max: 4 }) as fc.Arbitrary<Level>;
export const coarseLevel = fc.integer({ min: 0, max: 2 }) as fc.Arbitrary<Level>;
