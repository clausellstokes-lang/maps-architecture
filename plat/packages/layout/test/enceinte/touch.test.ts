// M0-c-02 hardening round S20, LINE 2 (Q379; §4.4 S5a *Trace* (2)): a gate stands where its road passes through the wall, not where it only touches
// it. A road touches where it stays on one side of the line at the place, or comes back to the line having been no farther from it than 60 cm.
import { describe, expect, it, vi } from 'vitest';
import type { CourseInput } from '../../src/enceinte/course.js';
import { cutsOf, gateCut, OWN_CROSSING_CM, streetCrossings, TOUCH_DEEP_CM, touchesAt, type GatePlace } from '../../src/enceinte/plane.js';
import { gap, laid, made, type Pt } from './courses.js';
import { LAW, town20 } from './sites20.js';
import { P } from './support.js';

vi.setConfig({ testTimeout: 60_000 });

/** A wall's side along the x axis, and what a street says of each of its cuts with it, in its order. */
const SIDE = [P(0, 0), P(10_000, 0)];
const touches = (street: readonly Pt[], bends: readonly Pt[] = SIDE): boolean[] => {
  const cuts = cutsOf(street, bends);
  return cuts.slice().sort((a, b) => a.j - b.j || a.t - b.t).map((c) => touchesAt(street, bends, cuts, c));
};

describe('where a street only touches a wall', () => {
  it('a street that comes back 59 cm out touches it at both places, one that comes back 61 cm out passes through at both', () => {
    expect(TOUCH_DEEP_CM).toBe(OWN_CROSSING_CM);
    const back = (out: number): Pt[] => [P(1000, -3000), P(3000, out), P(5000, -3000)];
    expect(touches(back(59))).toEqual([true, true]);
    expect(touches(back(61))).toEqual([false, false]);
  });
  it('a corner on the line: a touch where the street stays on one side, a passage where it goes on to the other', () => {
    expect(touches([P(1000, -3000), P(3000, 0), P(5000, -3000)])).toEqual([true, true]);
    // The two sides that meet in the corner both cut the line there: one place, and no touch.
    expect(touches([P(1000, -3000), P(3000, 0), P(5000, 3000)])).toEqual([false, false]);
    // The street runs on along the line.
    expect(touches([P(1000, -3000), P(3000, 0), P(5000, 0), P(6000, 3000)])[0]).toBe(true);
  });
  it('a street that begins or ends on the line is asked the second question alone', () => {
    expect(touches([P(3000, 0), P(3000, 4000)])).toEqual([false]);
    expect(touches([P(3000, -4000), P(3000, 0)])).toEqual([false]);
    expect(touches([P(3000, 0), P(3000, 40), P(3500, -4000)])).toEqual([true, true]);
  });
  it('a straight street across a bend of the wall is 7 m from it between the two cuts: it passes through at both', () => {
    const bend = [P(0, 0), P(5000, 0), P(5000, 5000)];
    expect(touches([P(3000, -1000), P(6000, 2000)], bend)).toEqual([false, false]);
    expect(touches([P(4000, -950), P(6000, 1050)], bend)).toEqual([true, true]);
  });
});

describe('the cut a gate stands at', () => {
  const anywhere: GatePlace = { clear: () => true, reach: () => true };
  // It comes along inside, meets the line in a corner at x 2000, runs back in, and passes through at x 6000 and, back and out again, at 8000 and 9000.
  const road = [P(500, -3000), P(2000, 0), P(3000, -500), P(6000, -500), P(6000, 3000), P(8000, 3000), P(8000, -3000), P(9000, -3000), P(9000, 4000)];
  const at = (old: Pt, place: Partial<GatePlace> = {}): Pt | null => gateCut(road, SIDE, old, { ...anywhere, ...place })?.p ?? null;
  it('the nearest it passes through at, not the touch, though that is nearer', () => {
    expect(at(P(2100, 0))).toEqual({ x: 6000, y: 0 });
    expect(at(P(7900, 0))).toEqual({ x: 8000, y: 0 });
  });
  it('the touch, where the passage lies out of reach, or in the water, or there is none', () => {
    expect(at(P(2100, 0), { reach: (p) => p.x < 5000 })).toEqual({ x: 2000, y: 0 });
    expect(at(P(2100, 0), { clear: (p) => p.x < 5000 })).toEqual({ x: 2000, y: 0 });
    expect(gateCut(road.slice(0, 4), SIDE, P(2100, 0), anywhere)?.p).toEqual({ x: 2000, y: 0 });
  });
  it('none within 2 % of the side\'s ends', () => {
    expect(gateCut([P(190, -100), P(190, 100)], SIDE, P(190, 0), anywhere)).toBeNull();
    expect(gateCut([P(210, -100), P(210, 100)], SIDE, P(190, 0), anywhere)?.p).toEqual({ x: 210, y: 0 });
  });
});

describe('on a whole wall', () => {
  it('a road that passes through the wall at a corner of its own keeps its gate there', () => {
    const line = [P(-20_000, 0), P(-40_465, 0), P(-45_000, 500), P(-45_000, 6000), P(-35_000, 6000), P(-35_000, 9000), P(-60_000, 9000)];
    const i = made(400, 150, [{ at: P(-40_000, 0), line }]);
    expect(laid(i).gates).toEqual([P(-40_465, 0)]);
    expect(laid({ ...i, ...LAW }).gates).toEqual([P(-40_465, 0)]);
  });

  it('relief-60 CITY 1, second wall: gate 6 stands where way:48 passes through, 46.5 m from the corner it touches the wall with', () => {
    const own = (i: CourseInput): { at: Pt; off: number; held: string[] } => {
      const c = laid(i);
      const at = c.gates[6];
      return { at, off: Math.min(...streetCrossings(i.streets[6].line, c.line).map((p) => gap(p, at))), held: c.held.map((h) => `${h.why} ${String(h.index)}`) };
    };
    const { at, off, held } = own(town20('relief-60-1-s20-wall2', true));
    expect(off).toBeLessThanOrEqual(OWN_CROSSING_CM);
    expect(Math.abs(gap(at, P(-99_975, -17_645)) - 4650)).toBeLessThanOrEqual(10);
    expect(held).toEqual([]);
  });
});
