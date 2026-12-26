// M0-c-02 hardening round S20, LINE 6 (Q374; §4.4 S5a *Trace* (2)): the pull lays a side right at the distance it is asked to keep from a line of
// `apart`, and the laws' repair cuts one that comes 25 cm nearer (our own number), so that no rounding decides whether a point is set on the edge,
// 10 to 27 m from the wall. A centimetre on the edge then moves the wall by centimetres.
import { describe, expect, it, vi } from 'vitest';
import type { CourseInput } from '../../src/enceinte/course.js';
import { segD2 } from '../../src/enceinte/plane.js';
import { apart, input, laid, nudged, ringOf, sidesOf, type Pt } from './courses.js';
import { LAW, town20 } from './sites20.js';

vi.setConfig({ testTimeout: 120_000 });

/** The farthest the wall moves (cm) under the first `draws` nudges of a centimetre, the streets' places still. */
function moves(i: CourseInput, draws: number): number {
  const c = laid(i);
  const still = i.streets.map((s) => s.at);
  return Math.max(...Array.from({ length: draws }, (_, q) => apart(c.line, laid({ ...i, edge: nudged(i.edge, q + 1, still) }).line)));
}

const between = (ring: readonly Pt[], u: Pt, v: Pt): number => Math.sqrt(Math.min(...sidesOf(ring).map(([a, b]) => segD2(a, b, u, v))));

/** How much nearer (cm) to a line of `apart` the wall comes than it may: the lesser of the distance asked and the edge's own less 50 cm, less the 25; at most 0 where it keeps it. */
function tooNear(i: CourseInput, line: readonly Pt[]): number {
  let worst = -Infinity;
  for (const { ring, cm } of i.apart ?? []) {
    for (const [u, v] of sidesOf(ring)) {
      const own = between(i.edge, u, v);
      if (own <= 50 || own > i.bandCm + cm) continue;
      worst = Math.max(worst, Math.min(cm, own - 50) - 25 - between(line, u, v));
    }
  }
  return worst;
}

describe('a ring of 600 m drawn in six times, a line to stand 15 m off from beside it, ground that falls inward', () => {
  const site = (k: number): CourseInput => {
    const edge = ringOf(60_000, 180, (a) => -400 * Math.max(0, Math.cos(6 * a)) * (k + 1));
    const line = ringOf(62_700, 180, (a) => 300 * Math.sin(5 * a));
    return input(edge, [0.3, 3.4], { apart: [{ ring: line, cm: 1500 }], height: (p) => (Math.hypot(p.x, p.y) / 100) * 0.06, ...LAW });
  };
  it.each([0, 1, 2, 3, 4, 5])('drawn in by %i steps more: a centimetre moves the wall by at most 12, and no point is set for nothing', (k) => {
    const i = site(k);
    expect(moves(i, 8)).toBeLessThanOrEqual(12);
    const c = laid(i);
    expect(c.line.length).toBeGreaterThanOrEqual(58);
    expect(c.line.length).toBeLessThanOrEqual(59);
    expect(tooNear(i, c.line)).toBeLessThanOrEqual(1);
  });
});

describe('walls of named towns', () => {
  it.each([
    ['relief-60-1-wall1', 0.6],
    ['relief-60-coarse-31-wall1', 0.2],
    ['relief-60-coarse-44-wall1', 2.4],
  ] as const)('%s: three draws move it by at most %f m, and it keeps the distance less 25 cm', (name, most) => {
    const i = town20(name);
    expect(moves(i, 3)).toBeLessThanOrEqual(100 * most + 10);
    expect(tooNear(i, laid(i).line)).toBeLessThanOrEqual(1);
  });
});
