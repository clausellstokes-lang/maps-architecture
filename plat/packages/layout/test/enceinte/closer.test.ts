// M0-c-02 hardening round S20, LINE 3 (Q354's second place, N-s18-3, N-s20-1, Q386; §4.4 S5a *Trace*): a wall with a gate that does not hold, or
// without a course, is laid once more with its points nearer together: at half the spacing, then at 0.67. A gate holds where the wall's two
// sides meet in it at 100 degrees or more, its street passes through the line within 60 cm of it, and neither end of the street stands there.
import { describe, expect, it, vi } from 'vitest';
import { gatesHold, layCourse, type Course, type CourseInput } from '../../src/enceinte/course.js';
import { streetCrossings } from '../../src/enceinte/plane.js';
import { courseCells } from '../../src/enceinte/trace.js';
import { FOUR, gap, input, laid, point, RING, ringOf } from './courses.js';
import { angleAt, LAW, text, town20 } from './sites20.js';
import { SMALL_RIVER, throughS3 } from './towns20.js';
import { P, smallSite } from './support.js';

vi.setConfig({ testTimeout: 120_000 });

/** The three conditions, read here on the finished line: the gates that break one. */
function lost(i: CourseInput, c: Course): string[] {
  return c.gates.flatMap((g, k) => {
    const { line } = i.streets[k];
    const out: string[] = [];
    if (angleAt(c.line, g) < 100) out.push(`${String(k)}: angle`);
    if (!streetCrossings(line, c.line).some((p) => gap(p, g) <= 60)) out.push(`${String(k)}: not passed`);
    if (Math.min(gap(line[0], g), gap(line[line.length - 1], g)) <= 100) out.push(`${String(k)}: the street's end`);
    return out;
  });
}

describe('a ring of 80 m radius, two roads that begin 20 m inside it', () => {
  const road = (s: 1 | -1): CourseInput['streets'][number] => ({ at: point(s * 8000, 0), line: [point(s * 6000, 0), point(s * 23_000, 0)] });
  const i = input(ringOf(8000, 24), [], { streets: [road(1), road(-1)] });
  it('today the east gate stands on its road\'s first point; with the law the wall has 14 points and both gates are passed', () => {
    const before = laid(i);
    expect(before.gates[0]).toEqual(P(6000, 0));
    expect(lost(i, before)).toContain("0: the street's end");
    const c = laid({ ...i, ...LAW });
    expect(c.line).toHaveLength(14);
    expect(c.gates).toEqual([P(6615, 0), P(-6615, 0)]);
    expect(lost(i, c)).toEqual([]);
  });
  it('it is the laying at half the spacing, asked first; the one at 0.67 holds too, and is another wall', () => {
    expect(text({ ...i, ...LAW })).toBe(text({ ...i, pointSpacingCm: 3500 }));
    const other = laid({ ...i, pointSpacingCm: 4690 });
    expect(lost(i, other)).toEqual([]);
    expect(other.line).not.toHaveLength(14);
  });
});

it('a ring of 600 m whose gates hold: the same bytes with the law and without', () => {
  expect(text(input(RING, FOUR, LAW))).toBe(text(input(RING, FOUR)));
  expect(text(town20('relief-60-coarse-31-wall1'))).toBe(text(town20('relief-60-coarse-31-wall1', true)));
});

describe('the three conditions of a gate', () => {
  const g = P(10_000, 0);
  const wall = (dent: number): Course => ({ line: [P(10_000 - dent, -5000), g, P(10_000 - dent, 5000), P(-10_000, 5000), P(-10_000, -5000)], gates: [g], crossings: [], shores: [], held: [], counts: { layings: [] } });
  const through = [P(0, 0), P(20_000, 0)];
  const ask = (line: CourseInput['streets'][number]['line'], dent = 0, more: Partial<CourseInput> = LAW): boolean => gatesHold(input([], [], { streets: [{ at: g, line }], ...more }), wall(dent));
  it('all three hold; without `gateAngleCdeg` none is asked', () => {
    expect(ask(through)).toBe(true);
    expect(ask([g], 9000, {})).toBe(true);
  });
  it('(a) the two sides meet at 100 degrees or more, whichever way the wall bends', () => {
    // 2·atan(5000/dent) at the gate: 100 degrees at a dent of 4195.5.
    expect(ask(through, 4190)).toBe(true);
    expect(ask(through, 4200)).toBe(false);
    expect(ask(through, -4200)).toBe(false);
  });
  it('(b) its street passes through within 60 cm: one that comes to the gate and turns back does not', () => {
    expect(ask([P(0, 0), g, P(0, 2000)])).toBe(false);
    expect(ask([P(0, 60), P(20_000, 60)])).toBe(true);
    expect(ask([P(0, 61), P(20_000, 61)])).toBe(false);
  });
  it('(c) neither end of the street stands within a metre of the gate', () => {
    expect(ask([P(0, 0), P(10_100, 0)])).toBe(false);
    expect(ask([P(0, 0), P(10_101, 0)])).toBe(true);
    expect(ask([P(9900, 0), P(20_000, 0)])).toBe(false);
    expect(ask([g])).toBe(false);
  });
});

it('the callers hand in walls.json\'s least angle and its least distance between two walls', () => {
  const site = smallSite(2);
  const t = site.tables.table('walls');
  const cells = courseCells(site);
  expect(cells.gateAngleCdeg).toBe(t.num('trace', 'simplifyMinAngleCdeg'));
  expect(cells.wallsApartCm).toBe(t.num('gateLaw', 'wallsApartM') * 100);
  expect({ gateAngleCdeg: cells.gateAngleCdeg, wallsApartCm: cells.wallsApartCm }).toEqual(LAW);
});

describe('the walls of the count that stood on their trace, or had a gate that does not hold', () => {
  it.each([
    ['relief-3000-17-wall1', 0.5],
    ['relief-3000-20-wall2', 0.5],
    ['relief-3000-24-wall2', 0.67],
    ['relief-3000-37-wall1', 0.5],
    ['river-21-small-wall1', 0.5],
    ['river-32-small-wall1', 0.5],
    ['river-43-small-wall1', 0.5],
    ['river-46-small-wall1', 0.5],
    ['river-4008-small-wall1', 0.5],
  ] as const)('%s: every gate holds, laid at %f of the spacing', (name, share) => {
    const i = town20(name);
    const bare = layCourse(town20(name, true));
    if (!('why' in bare)) expect(lost(i, bare)).not.toEqual([]);
    const c = laid(i);
    expect(lost(i, c)).toEqual([]);
    expect(c.line).toEqual(laid({ ...town20(name, true), wallsApartCm: LAW.wallsApartCm, pointSpacingCm: Math.round(7000 * share) }).line);
  });
});

it('the small river frame at seed 4008: the town has its map, its first wall on its course (Q386: S3 refused it, the smoothed trace crossed the core)', () => {
  const { commit, refused } = throughS3(SMALL_RIVER, 4008);
  expect(refused).toBeNull();
  expect(commit?.traced.report.course?.laid).toBe(true);
  expect(commit?.strips.faces).toEqual({ inner: 1, outer: 1 });
});
