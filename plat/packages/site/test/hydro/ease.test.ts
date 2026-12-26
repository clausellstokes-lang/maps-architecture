// M0-e-02, hardening round S7 (queue row Q400 (a)): no bank of a river bends to a point. Where the course bends tighter
// than half the river's width allows, the inner bank's two sides meet in a corner; `easedCourse` (../../src/hydro/
// strategy.ts, on ../../src/hydro/ease.ts) draws the course out there. Pinned on whole towns — the drawn water read by the
// tests' own measure (support.ts `bankCorners`) —, on hand courses, and on the ground where no easing may stand: past the
// cap, on the river itself, out of the core. The oracles are the tests' own: the corridor, its bed and the accumulation made
// again from the ground before the river.
import type { Terrain } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { bankPoints, easeBends } from '../../src/hydro/ease.js';
import { accumulate, arcLengths, firstSelfTouch, hydrology, planCarve, pointAtArc, pointSegDist2, rasterGeom, rasterise, recomputeCorridors, widthProfile, type HydroField, type HydroParams, type XY } from '../../src/hydro/index.js';
import { easedCourse } from '../../src/hydro/strategy.js';
import { hydroGridOver } from '../../src/terrain/index.js';
import { SMALL } from './fixtures.js';
import { bankCorners, CITY, cityHydrology, courseOf, drawnRings, frameOf, heightsOf, reachOf, riverBody, terrainFrom, townRiver, turnDeg, type TownRiver } from './support.js';

/** Whole towns at CITY: a generous timeout for a contended machine. */
const HEAVY = 240_000;
const TOWN = frameOf({ rung: 'CITY', aspect: 1 });
const HALF = TOWN.widthCm / 2;
const everywhere = (): boolean => true;
const same = (a: XY, b: XY): boolean => a.x === b.x && a.y === b.y;

/** The cells a course that leaves by the frame lays its corridor on, the test's own: its path, then straight on to the nearest border. */
function corridorCells(f: HydroField, course: readonly XY[]): number[] {
  const { cols, rows } = f.grid;
  const cells = [...rasterise(f.grid, course, true).cells];
  for (;;) {
    const c = cells[cells.length - 1];
    const i = c % cols;
    const j = Math.floor(c / cols);
    const [e, n, w, s] = [cols - 1 - i, rows - 1 - j, i, j];
    const least = Math.min(e, n, w, s);
    if (least === 0) return cells;
    cells.push(least === e ? c + 1 : least === n ? c + cols : least === w ? c - 1 : c - cols);
  }
}

/** The hydrology a course leaves behind, made by the test on the ground before the river: its corridor on its running least height, one accumulation. */
function fieldBehind(t: TownRiver, course: readonly XY[]): { field: HydroField; cells: number[] } {
  const { field } = hydrology(t.before, hydroGridOver(rasterGeom(t.before), t.cellCm), CITY.lakeThresholdCm);
  const cells = corridorCells(field, course);
  let bed = Infinity;
  recomputeCorridors(field, [{ cells, bedCm: cells.map((c) => (bed = Math.min(bed, field.heightCm[c]))), exit: -1 }]);
  accumulate(field);
  return { field, cells };
}

/** The widths a course would have in a town. */
function widthsIn(t: TownRiver, course: readonly XY[]): number[] {
  const { field, cells } = fieldBehind(t, course);
  return widthProfile(field, CITY, course, cells, CITY.riverBandCm, t.cellCm, false, t.opts.sees);
}

/** The stretches of `after` that are not `before`'s: the first and last vertex of each, both still `before`'s own. */
function stretches(before: readonly XY[], after: readonly XY[]): [number, number][] {
  const old = new Set(before.map((p) => `${String(p.x)},${String(p.y)}`));
  const kept = after.map((p) => old.has(`${String(p.x)},${String(p.y)}`));
  const out: [number, number][] = [];
  for (let v = 1; v < after.length; v += 1) {
    if (kept[v]) continue;
    const from = v - 1;
    while (!kept[v]) v += 1;
    out.push([from, v]);
  }
  return out;
}

/** The sharpest turn of a course over arms of 12 m within 15 m of a point on it. */
function turnNear(course: readonly XY[], p: XY): number {
  const arcs = arcLengths(course);
  let at = 0;
  course.forEach((q, v) => {
    if (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(course[at].x - p.x, course[at].y - p.y)) at = v;
  });
  let most = 0;
  for (let s = arcs[at] - 1500; s <= arcs[at] + 1500; s += 100) {
    if (s < 1200 || s > arcs[arcs.length - 1] - 1200) continue;
    most = Math.max(most, turnDeg(pointAtArc(course, arcs, s - 1200), pointAtArc(course, arcs, s), pointAtArc(course, arcs, s + 1200)));
  }
  return most;
}

describe('no bank of a town\'s river bends to a point (hardening round S7, Q400 (a))', () => {
  it('the plain river town of seed 13: the inner bank turned by over 120 degrees near (-161, -492) m; now no bank turns by over 90; the course outside the eased stretch is the trace\'s, vertex for vertex, and so are the knots', () => {
    const t = townRiver('river', 13);
    const old = t.trace.course;
    const reach = reachOf(TOWN);
    const corners = bankCorners(drawnRings(riverBody(old, widthsIn(t, old)), reach), HALF);
    expect(corners.map((c) => [Math.round(c.x / 1000), Math.round(c.y / 1000), c.deg > 120])).toEqual([[-16, -49, true]]);
    expect(bankCorners(drawnRings(t.body, reach), HALF)).toEqual([]);
    const now = courseOf(t.body);
    const [from, to, ...more] = stretches(old, now).flat();
    expect(more).toEqual([]);
    expect(now.slice(0, from + 1)).toEqual(old.slice(0, from + 1));
    expect(now.slice(to)).toEqual(old.slice(old.length - (now.length - to)));
    // The stretch holds the place, and reaches no farther than it has to: under 200 m from it either way.
    for (const v of [from, to]) expect(Math.hypot(now[v].x + 16_100, now[v].y + 49_200)).toBeLessThan(20_000);
    expect((t.body.controls ?? []).map((k) => ({ x: k.at.x, y: k.at.y }))).toEqual(t.trace.knots.map((k) => k.at));
  }, HEAVY);

  it('a course whose banks bend to no point comes back as the same array: the river of relief-3000 (coarse cells) seed 2, whose sharpest bank turns by over 60 degrees; so does the eased course of seed 13', () => {
    const t = townRiver('relief-3000c', 2);
    const { course } = t.trace;
    const widths = widthsIn(t, course);
    expect(bankPoints(course, widths, t.opts.sees ?? everywhere, 0.5).length).toBeGreaterThan(0);
    expect(easedCourse(t.hyd.field, CITY, course, t.before, t.cellCm, false, t.opts.sees ?? everywhere)).toBe(course);
    expect(courseOf(t.body)).toEqual(course);
    const u = townRiver('river', 13);
    const now = courseOf(u.body);
    expect(easedCourse(u.hyd.field, CITY, now, u.before, u.cellCm, false, u.opts.sees ?? everywhere)).toBe(now);
  }, HEAVY);

  it('at the ends of every eased stretch the course turns, over arms of 12 m, by no more than before and 10 degrees: seeds 1 and 17', () => {
    for (const seed of [1, 17]) {
      const t = townRiver('river', seed);
      const now = courseOf(t.body);
      const ends = stretches(t.trace.course, now).flat();
      expect(ends.length).toBeGreaterThan(0);
      for (const v of ends) expect([seed, v, turnNear(now, now[v]) <= turnNear(t.trace.course, now[v]) + 10]).toEqual([seed, v, true]);
    }
  }, HEAVY);

  it('the flow arrays the run leaves are those of the delivered course alone — the ground before the river, its corridor, one accumulation —, and the easing writes nothing of the field it reads: river 13, relief-60 seed 3', () => {
    for (const [kind, seed] of [['river', 13], ['relief-60', 3]] as const) {
      const t = townRiver(kind, seed);
      const now = courseOf(t.body);
      expect([kind, seed, now.length === t.trace.course.length]).toEqual([kind, seed, false]);
      const { field } = fieldBehind(t, now);
      expect(field.flowDir).toEqual(t.after.flowDir);
      expect(field.flatRank).toEqual(t.after.flatRank);
      expect(field.flowAccum).toEqual(t.after.flowAccum);
      const f = t.hyd.field;
      const read = [f.heightCm, f.filledCm, f.flatRank, f.flowDir, f.flowAccum].map((a) => a.slice());
      expect(easedCourse(f, CITY, t.trace.course, t.before, t.cellCm, false, t.opts.sees ?? everywhere, 0.25 * TOWN.widthCm)).toEqual(now);
      expect([f.heightCm, f.filledCm, f.flatRank, f.flowDir, f.flowAccum]).toEqual(read);
    }
  }, HEAVY);
});

describe('where no easing may stand the course stays as it is (hardening round S7, Q400 (a))', () => {
  it('past the cap: on ground 20 m higher everywhere but under the course, every eased course would be cut too deep — the same array comes back, and in the easing alone the place is counted as left', () => {
    const t = townRiver('river', 13);
    const { course } = t.trace;
    const walled: Terrain = { ...t.before, heightCm: heightsOf(t.before) };
    const under = new Set(rasterise(rasterGeom(walled), course, true).cells);
    for (let c = 0; c < walled.heightCm.length; c += 1) if (!under.has(c)) walled.heightCm[c] += 2000;
    expect(planCarve(walled, course, CITY.carveMaxCm).firstExceed).toBe(-1);
    const sees = t.opts.sees ?? everywhere;
    expect(easedCourse(t.hyd.field, CITY, course, walled, t.cellCm, false, sees)).toBe(course);
    // On the ground as it is the same call eases it.
    expect(easedCourse(t.hyd.field, CITY, course, t.before, t.cellCm, false, sees)).not.toBe(course);
    const widths = widthsIn(t, course);
    const alone = easeBends(course, widths, sees, (c) => planCarve(walled, c, CITY.carveMaxCm).firstExceed < 0);
    expect(alone).toEqual({ course, widths, eased: 0, left: 1 });
    expect(alone.course).toBe(course);
  }, HEAVY);

  /** A river 24 m wide that turns by 120 degrees at the origin; it comes there on a wide loop from (`tip`, 0) m, inside the turn. */
  const wide: HydroParams = { ...CITY, riverBandCm: [2400, 2400] };
  const looped = (tip: number): XY[] => {
    const metres: [number, number][] = [[tip, 0], [500, 0]];
    for (let k = 1; k < 12; k += 1) metres.push([500 + 130 * Math.sin((k * Math.PI) / 12), 130 - 130 * Math.cos((k * Math.PI) / 12)]);
    metres.push([500, 260], [450, 260], [0, 0], [800, -462]);
    return metres.map(([x, y]) => ({ x: Math.round(x * 100), y: Math.round(y * 100) }));
  };
  const flat = terrainFrom(SMALL, () => 50);
  const { field } = cityHydrology(flat);
  const nearest = (course: readonly XY[], p: XY): number => Math.sqrt(Math.min(...course.slice(1).map((q, v) => pointSegDist2(p, course[v], q))));

  it('on the river itself: a turn drawn out would lie within the clearance of the river\'s own upper reach — the same array comes back, and the place is counted as left', () => {
    const course = looped(50);
    expect(firstSelfTouch(course, 2400)).toBeNull();
    expect(easedCourse(field, wide, course, flat, CITY.hydroCellCm, false, everywhere)).toBe(course);
    const widths = course.map(() => 2400);
    expect(easeBends(course, widths, everywhere, (c) => firstSelfTouch(c, 2400) === null)).toEqual({ course, widths, eased: 0, left: 1 });
    // The same turn, the upper reach beginning farther off: eased, through ground nearer than the clearance to (50, 0) m.
    const free = looped(250);
    const out = easedCourse(field, wide, free, flat, CITY.hydroCellCm, false, everywhere);
    expect(out).not.toBe(free);
    expect(nearest(out, { x: 5000, y: 0 })).toBeLessThan(2400);
  });

  it('out of the core: the turn is the river\'s one pass by the frame\'s centre — the same array comes back where the core ends short of the eased course', () => {
    const free = looped(250);
    const out = easedCourse(field, wide, free, flat, CITY.hydroCellCm, false, everywhere);
    const far = nearest(out, { x: 0, y: 0 });
    expect(far).toBeGreaterThan(500);
    expect(easedCourse(field, wide, free, flat, CITY.hydroCellCm, false, everywhere, far + 1)).toEqual(out);
    expect(easedCourse(field, wide, free, flat, CITY.hydroCellCm, false, everywhere, 200)).toBe(free);
  });

  it('off the map nothing is read: the same turn beyond the frame stays', () => {
    const free = looped(250);
    expect(easedCourse(field, wide, free, flat, CITY.hydroCellCm, false, (p) => p.x > 20_000)).toBe(free);
  });
});

describe('easeBends by hand (hardening round S7, Q400 (a))', () => {
  it('a turn of 107 degrees of a river 40 m wide: the bank then turns by less than 80 degrees; the widths follow the course; what lies outside the stretch and the two ends stay', () => {
    const course: XY[] = [];
    for (let x = -60_000; x < 0; x += 1000) course.push({ x, y: 0 });
    for (let y = 0; y <= 60_000; y += 1000) course.push({ x: 0 - Math.round(y * 0.3), y });
    const widths = course.map((_, v) => 4000 + v);
    const out = easeBends(course, widths, everywhere, everywhere);
    expect([out.eased, out.left]).toEqual([1, 0]);
    expect(bankPoints(course, widths, everywhere).length).toBeGreaterThan(0);
    expect(bankPoints(out.course, out.widths, everywhere, 0.17)).toEqual([]);
    expect(out.widths).toHaveLength(out.course.length);
    // A centimetre wider every 10 m, in the stretch as outside it.
    for (let v = 1; v < out.widths.length; v += 1) expect([0, 1]).toContain(out.widths[v] - out.widths[v - 1]);
    const [from, to, ...more] = stretches(course, out.course).flat();
    expect(more).toEqual([]);
    expect(out.course.slice(0, from + 1).every((p, v) => same(p, course[v]))).toBe(true);
    const tail = out.course.length - to;
    expect(out.course.slice(to)).toEqual(course.slice(course.length - tail));
    expect(out.widths.slice(to)).toEqual(widths.slice(widths.length - tail));
    expect(from).toBeGreaterThan(30);
    expect(tail).toBeGreaterThan(30);
    // Whole centimetres, and no zero with a sign: the turn the other way round too, whose first leg is drawn a hair below 0.
    const down = easeBends(course.map((p) => ({ x: p.x, y: 0 - p.y })), widths, everywhere, everywhere);
    expect(down.eased).toBe(1);
    for (const p of [...out.course, ...down.course]) expect([Number.isInteger(p.x), Number.isInteger(p.y), Object.is(p.x, -0), Object.is(p.y, -0)]).toEqual([true, true, false, false]);
  });
});
