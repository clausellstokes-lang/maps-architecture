// M0-c-02 hardening round S20, LINE 7 (J880; the two faults M0-c-01 S21's trial found; §4.4 S5a *Trace* (2)): no two gates of a wall end nearer than
// 60 m and nearer than their streets met the edge, and no street is cut off from its gate by the wall. The gate that gives way has the wall on the
// edge itself at the points beside it. Where no laying cures the fault the wall stands as it was, and the fault is told.
import { describe, expect, it, vi } from 'vitest';
import { gatesHold, layCourse, streetsCut, toldGates, type Course, type CourseInput } from '../../src/enceinte/course.js';
import { streetCrossings } from '../../src/enceinte/plane.js';
import { FOUR, gap, input, laid, made, point, RING, ringOf, west, type Street } from './courses.js';
import { LAW, leastGap, text, town20 } from './sites20.js';
import { P } from './support.js';

vi.setConfig({ testTimeout: 120_000 });

const M = (x: number, y: number) => point(100 * x, 100 * y);
/** Ground with a ridge 14 m inside the east side. */
const hill = { height: (p: { x: number }) => Math.max(0, 1 - Math.abs(p.x / 100 - 386) / 14) * 6 };
const site = (streets: readonly Street[]): CourseInput => made(400, 150, [...streets, west(400)], hill);
/** How far from its gate (m) each street passes through the wall again. */
const again = (i: CourseInput, c: Course): number[][] => i.streets.map((s, k) => streetCrossings(s.line, c.line).map((p) => gap(p, c.gates[k]) / 100).filter((d) => d > 0.6));

describe('two roads that meet 14 m inside the east side', () => {
  const road = (y: number): Street => ({ at: M(400, y), line: [M(260, 0), M(386, 0), M(400, y), M(550, 2.5 * y)] });
  it.each([
    [55, 12.8, 94],
    [-55, 12.8, 94],
    [45, 10.5, 78.6],
  ])('%i m to either side of it: %f m apart today, %f m with the law, the later one at its place on the edge', (y, before, after) => {
    const i = site([road(y), road(-y)]);
    expect(Math.abs(leastGap(laid(i).gates) - before)).toBeLessThanOrEqual(0.1);
    const c = laid({ ...i, ...LAW });
    expect(Math.abs(leastGap(c.gates) - after)).toBeLessThanOrEqual(0.1);
    expect(c.gates[1]).toEqual(M(400, -y));
    expect(c.gates[0]).not.toEqual(M(400, y));
    expect(c.held).toEqual([]);
  });
  it.each([
    [20, 4.7],
    [28, 7.4],
    [32, 8.3],
  ])('%i m to either side, with no point between them: %f m apart today; both give way and stand where the edge has them', (y, before) => {
    const i = site([road(y), road(-y)]);
    expect(Math.abs(leastGap(laid(i).gates) - before)).toBeLessThanOrEqual(0.1);
    const c = laid({ ...i, ...LAW });
    expect(c.gates.slice(0, 2)).toEqual([M(400, y), M(400, -y)]);
    expect(c.held).toEqual([]);
  });
});

describe('a street that runs 80 m along the inside of the east side to its gate', () => {
  const along = (d: number): Street => ({ at: M(400, 0), line: [M(250, 80), M(400 - d, 80), M(400 - d, 5), M(400, 0), M(550, 0)] });
  it.each([4, 6, 8])('%i m inside: the wall cuts it off today, twice, and nowhere with the law', (d) => {
    const i = site([along(d)]);
    const before = laid(i);
    expect(again(i, before)[0]).toHaveLength(2);
    expect(streetsCut(i, before)).toEqual([0]);
    const c = laid({ ...i, ...LAW });
    expect(again(i, c)[0]).toEqual([]);
    expect(c.gates[0]).toEqual(M(400, 0));
    expect(c.held).toEqual([]);
  });
  it.each([10, 12, 20])('%i m inside: no cut, the same bytes', (d) => {
    const i = site([along(d)]);
    expect(text({ ...i, ...LAW })).toBe(text(i));
  });
});

it('a wall with neither fault is laid as before, with no laying more', () => {
  const i = input(RING, FOUR);
  expect(text({ ...i, ...LAW })).toBe(text(i));
  let asked = 0;
  const counted = (more: Partial<CourseInput>): number => {
    asked = 0;
    layCourse({ ...i, height: () => ((asked += 1), 0), ...more });
    return asked;
  };
  expect(counted(LAW)).toBe(counted({}));
});

describe('which streets a wall cuts off', () => {
  // The edge a square of 200 m, the wall 5 m inside it on the east side but for a bay there; the street's gate at (95, 0).
  const edge = [M(100, -100), M(100, 100), M(-100, 100), M(-100, -100)];
  const wall = (bay: number): Course => ({ line: [M(95, -100), P(9500, 0), M(95, 20), M(95 - bay, 21), M(95 - bay, 59), M(95, 60), M(95, 100), M(-100, 100), M(-100, -100)], gates: [P(9500, 0)], crossings: [], shores: [], held: [], counts: { layings: [] } });
  const cut = (line: Street['line'], c: Course, at = M(100, 0)): number[] => streetsCut(input(edge, [], { streets: [{ at, line }] }), c);
  const inward = [M(200, 0), M(100, 0), M(90, 0), M(90, 80), M(0, 80)];
  it('one that runs behind a bay of the wall on its way in; either way round', () => {
    expect(cut(inward, wall(20))).toEqual([0]);
    expect(cut([...inward].reverse(), wall(20))).toEqual([0]);
    expect(cut(inward, wall(4))).toEqual([]);
  });
  it('one outside it by 60 cm or less only grazes it', () => {
    expect(cut(inward, wall(5.6))).toEqual([]);
    expect(cut(inward, wall(5.7))).toEqual([0]);
  });
  it('not what lies on the country\'s side of the gate, nor a street whose own way in meets the edge again', () => {
    expect(cut([M(0, 0), M(100, 0), M(110, 0), M(110, 30), M(90, 30), M(90, 40), M(110, 40), M(200, 40)], wall(20))).toEqual([]);
    expect(cut([M(200, 0), M(100, 0), M(90, 0), M(90, 10), M(120, 10), M(120, 80), M(0, 80)], wall(20))).toEqual([]);
  });
  it('nor one that lies inside the edge both ways from its place, or neither way', () => {
    expect(cut([M(0, 0), M(100, 0), M(90, 1), M(90, 80), M(0, 80)], wall(20))).toEqual([]);
    expect(cut([M(200, 0), M(100, 0), M(200, 10)], wall(20))).toEqual([]);
  });
});

describe('walls of named towns', () => {
  it.each([
    ['relief-3000-10-wall1', 4],
    ['relief-3000-28-wall2', 0],
    ['river-48-small-wall1', null],
    ['river-64-small-wall1', null],
  ] as const)('%s: a street cut off today (%s), none with the law, and no more gates left', (name, gate) => {
    const i = town20(name);
    const before = laid(town20(name, true));
    const cut = streetsCut(i, before);
    expect(cut.length).toBeGreaterThan(0);
    if (gate !== null) expect(cut).toEqual([gate]);
    const c = laid(i);
    expect(streetsCut(i, c)).toEqual([]);
    const left = (o: Course): number => o.held.filter((h) => h.why === 'missed' || h.why === 'far').length;
    expect(left(c)).toBeLessThanOrEqual(left(before));
    expect(c.held.filter((h) => h.why === 'near' || h.why === 'cut')).toEqual([]);
  });
  it.each(['relief-3000-18-wall1', 'relief-3000-37-wall1'] as const)('%s: a street that grazes the wall by under 60 cm moves nothing', (name) => {
    const i = town20(name);
    const c = laid(i);
    expect(again(i, c).flat().length).toBeGreaterThan(0);
    const share = name === 'relief-3000-37-wall1' ? 0.5 : 1;
    expect(c.line).toEqual(laid({ ...town20(name, true), wallsApartCm: LAW.wallsApartCm, pointSpacingCm: 7000 * share }).line);
  });
  it('relief-3000 34 with M0-c-01 S21\'s siting: gates 0 and 5, 115 m apart on the edge, end 88.5 m apart, each with its street', () => {
    const i = town20('relief-3000-34-wall1');
    expect(Math.abs(gap(i.streets[0].at, i.streets[5].at) / 100 - 115)).toBeLessThanOrEqual(1);
    const c = laid(i);
    expect(Math.abs(gap(c.gates[0], c.gates[5]) / 100 - 88.5)).toBeLessThanOrEqual(0.1);
    expect(leastGap(c.gates)).toBeGreaterThanOrEqual(60);
    expect(streetsCut(i, c)).toEqual([]);
  });
});

describe('a fault no laying cures is told', () => {
  /** A ring of R m, two roads that pass it `off` m of arc to either side of the east and meet `d` m inside, and one in the west. */
  const ring = (R: number, off: number, d: number): CourseInput => {
    const t = off / R;
    const at = (k: 1 | -1) => M(R * Math.cos(t), k * R * Math.sin(t));
    const road = (k: 1 | -1): Street => ({ at: at(k), line: [M(Math.max(5, R - d - 60), 0), M(R - d, 0), at(k), M(2.5 * R * Math.cos(1.3 * t), k * 2.5 * R * Math.sin(1.3 * t))] });
    return input(ringOf(100 * R, 36), [], { streets: [road(1), road(-1), { at: M(-R, 0), line: [M(50 - R, 0), M(-150 - R, 0)] }] });
  };
  it('two roads that meet 15 m inside a ring of 80 m: the wall stands as LINE 3 laid it, its two gates a metre apart, and the later one is told', () => {
    const i = ring(80, 25, 15);
    expect(Math.abs(gap(i.streets[0].at, i.streets[1].at) / 100 - 49.2)).toBeLessThanOrEqual(0.1);
    const c = laid({ ...i, ...LAW });
    expect(leastGap(c.gates)).toBeLessThanOrEqual(1.1);
    expect(c.held).toEqual([{ at: 'gate', index: 1, why: 'near' }]);
    const plain = [7000, 3500, 4690].map((pointSpacingCm) => layCourse({ ...i, pointSpacingCm })).find((o) => !('why' in o) && gatesHold({ ...i, ...LAW }, o));
    expect({ ...c, held: [] }).toEqual(plain);
  });
  it('beside what the gate has already, after all of it', () => {
    const c = laid({ ...ring(60, 25, 5), ...LAW });
    expect(c.held.map((h) => [h.index, h.why])).toEqual([[0, 'outward'], [1, 'outward'], [2, 'outward'], [1, 'near']]);
  });
  it('after all the course holds, in the streets\' order, `near` first, one entry a gate', () => {
    const c: Course = { ...laid(input(RING, FOUR)), held: [{ at: 'gate', index: 3, why: 'missed' }, { at: 'water', index: 0, why: 'slant' }] };
    const told = toldGates(c, [[0, 2], [1, 2], [0, 1]], [2, 0]);
    expect(told.held).toEqual([
      ...c.held,
      { at: 'gate', index: 0, why: 'cut' },
      { at: 'gate', index: 1, why: 'near' },
      { at: 'gate', index: 2, why: 'near' },
      { at: 'gate', index: 2, why: 'cut' },
    ]);
    expect({ ...told, held: c.held }).toEqual(c);
    expect(toldGates(c, [], [])).toEqual(c);
  });
});
