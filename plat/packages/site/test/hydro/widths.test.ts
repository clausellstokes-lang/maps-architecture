// M0-e-02, hardening rounds S6 (queue row Q281) and S7 (Q400 (b)): a river never widens in one step, nor nearly doubles
// within 60 m. The width law (§4.2 S1 (3)) is read
// vertex by vertex, and where a larger arm of the ground's flow drains into the river's cell the accumulation takes that
// whole arm at once; `easeWidths` (../../src/hydro/strategy.ts) spreads the growth over the course upstream of it, each
// bank by an eighth of the course; `limitGrowth` then raises a profile that still grows over 1.5 times in 60 m on the map
// until none of it grows over 1.3 times. Pinned by hand, at random, on whole runs of `runRivers`, and as one bar over the item's
// ten small fixtures and the 3 000 m relief. The oracles are the tests' own: the law read again from the final terrain
// record, the easing and the estuary's factor written out here with their figures (a quarter, 400 m, 2.5), the raster
// carved again from the raster before; the limit is written out here too, vertex by vertex.
import type { Terrain, WaterBody } from '@plat/model';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { carveJoint, JointBed } from '../../src/hydro/carve.js';
import { arcLengths, rasterGeom, rasterise, runRivers, widthCm, widthProfile, type HydroField, type HydroParams, type RiverReport, type RiverRequest, type XY } from '../../src/hydro/index.js';
import { easeWidths, limitGrowth } from '../../src/hydro/strategy.js';
import { basin, eastward, gully, SMALL, valley, valleyFallingEast, valleyWithCrater, valleyWithGully, valleyWithRidge, valleyWithSide, valleyWithSink } from './fixtures.js';
import { CITY, courseOf, fieldFrom, frameOf, heightsOf, onMap, RELIEF_3000, riverBp, siteContext, terrainFrom, terrainOf, townRiver } from './support.js';

/** The 3 000 m relief's raster holds 1.6 × 10⁶ cells: a generous timeout for a contended machine. */
const HEAVY = 240_000;

/** The arc lengths of a course whose steps are `steps` (cm). */
function line(...steps: number[]): number[] {
  const out = [0];
  for (const s of steps) out.push(out[out.length - 1] + s);
  return out;
}

/** The test's own easing of a profile: from the end up, a quarter of the course on the full width, rounded. */
function eased(law: readonly number[], arcs: ArrayLike<number>): number[] {
  const out = [...law];
  for (let v = out.length - 2; v >= 0; v -= 1) out[v] = Math.max(out[v], Math.round(out[v + 1] - (arcs[v + 1] - arcs[v]) / 4));
  return out;
}

/** The width 60 m of course downstream of a vertex, even between two vertices, the last one's past the end. */
function widthAhead(w: readonly number[], arcs: ArrayLike<number>, v: number): number {
  const s = arcs[v] + 6000;
  let j = v;
  while (j + 1 < w.length && arcs[j + 1] <= s) j += 1;
  return j + 1 < w.length ? w[j] + ((w[j + 1] - w[j]) * (s - arcs[j])) / (arcs[j + 1] - arcs[j]) : w[j];
}

/** The test's own limit on a profile (S7): with a growth of over 1.5 times in 60 m on the map, all of it is raised from the end up to at most 1.3 times. */
function limited(w: readonly number[], arcs: ArrayLike<number>, on: (v: number) => boolean): number[] {
  const out = [...w];
  if (!w.some((x, v) => on(v) && widthAhead(w, arcs, v) > 1.5 * x)) return out;
  for (let v = out.length - 1; v >= 0; v -= 1) {
    const ahead = widthAhead(out, arcs, v);
    if (ahead > 1.3 * out[v]) out[v] = Math.ceil((ahead * 10) / 13);
  }
  return out;
}

interface Run {
  /** The run's own ground to draw: whether a point lies on the map. */
  sees: (p: XY) => boolean;
  terrain: Terrain;
  before: Int32Array;
  bodies: WaterBody[];
  report: RiverReport;
}

function run(size: { areaHa?: number }, terrain: Terrain, river: RiverRequest, seed: number, hydroCoarsen: boolean): Run {
  const before = heightsOf(terrain);
  const r = runRivers(riverBp(size, river), terrain, { bodies: [], bridges: [] }, siteContext(seed), { hydroCoarsen });
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return { sees: onMap(frameOf(size)), terrain, before, bodies: r.value.water.bodies, report: r.value.report };
}

/** The river of Q281: the 3 000 m relief of relief-bar.test.ts, from its highest edge (runs shared by the tests). */
const reliefRuns = new Map<string, Run>();
function relief(coarse: boolean, mouth: 'none' | 'estuary' = 'none'): Run {
  const key = `${String(coarse)}/${mouth}`;
  let r = reliefRuns.get(key);
  if (r === undefined) {
    r = run({}, terrainOf('CITY', RELIEF_3000, 3000), mouth === 'none' ? {} : { mouth }, 3000, coarse);
    reliefRuns.set(key, r);
  }
  return r;
}

/** A body's widths as recorded. */
function widthsOf(b: WaterBody): number[] {
  return [...(b.widthProfile ?? [])];
}

/** The hydrology cell of a point, clamped to the grid. */
function hydroCell(t: Terrain, p: XY): number {
  const g = t.hydro;
  const i = Math.min(g.cols - 1, Math.max(0, Math.floor((p.x - g.originX) / g.cellCm)));
  const j = Math.min(g.rows - 1, Math.max(0, Math.floor((p.y - g.originY) / g.cellCm)));
  return j * g.cols + i;
}

/**
 * The width law along body `k` of a run, the test's own reading of the final terrain record: at each vertex the largest
 * accumulation met so far on the course's cells — its corridor's, and for a tributary only those before the river's
 * first; every cell of the course where the body has no corridor — through `widthCm`.
 */
function lawOf(r: Run, k: number): number[] {
  const t = r.terrain;
  const course = courseOf(r.bodies[k]);
  const band = k === 0 ? CITY.riverBandCm : CITY.tributaryBandCm;
  let cells = rasterise(t.hydro, course, true).cells;
  if (k > 0) {
    const river = new Set(rasterise(t.hydro, courseOf(r.bodies[0]), true).cells);
    const at = cells.findIndex((c) => river.has(c));
    if (at >= 0) cells = cells.slice(0, at);
  }
  const own = r.report.rivers[k].corridor ? new Set(cells) : null;
  let acc = 1;
  return course.map((p) => {
    const c = hydroCell(t, p);
    if (own === null || own.has(c)) acc = Math.max(acc, t.flowAccum[c]);
    return widthCm(CITY, acc, t.hydro.cellCm, band);
  });
}

/** The widths body `k` of a run must have: its law eased, then limited on the map the run draws. */
function profileOf(r: Run, k: number): number[] {
  const course = courseOf(r.bodies[k]);
  const arcs = arcLengths(course);
  return limited(eased(lawOf(r, k), arcs), arcs, (v) => r.sees(course[v]));
}

/** The vertex whose width is the largest multiple of the one before it (the first of equals). */
function stepAt(w: readonly number[]): number {
  let at = 1;
  for (let v = 2; v < w.length; v += 1) if (w[v] * w[at - 1] > w[at] * w[v - 1]) at = v;
  return at;
}

/** The growths from a vertex to the next past a quarter of the course between them and half a centimetre. */
function jumps(w: readonly number[], arcs: ArrayLike<number>): number {
  let n = 0;
  for (let v = 1; v < w.length; v += 1) if (w[v] - w[v - 1] > (arcs[v] - arcs[v - 1]) / 4 + 0.5 + 1e-6) n += 1;
  return n;
}

/** Whether two places at most one half-width apart (the upstream one's) differ in half-width by more than 1.3 times. */
function shouldered(w: readonly number[], arcs: ArrayLike<number>): boolean {
  for (let a = 0; a < w.length; a += 1) {
    for (let b = a + 1; b < w.length && arcs[b] - arcs[a] <= w[a] / 2; b += 1) if (w[b] > 1.3 * w[a]) return true;
  }
  return false;
}

describe('easeWidths by hand (hardening round S6, Q281)', () => {
  it('one step on even spacing: the widths above it fall away by a quarter of the course, an eighth on each bank; everything from the step down stays', () => {
    expect(easeWidths([1000, 1000, 1000, 1000, 1000, 2000, 2000], line(1000, 1000, 1000, 1000, 1000, 1000))).toEqual([1000, 1000, 1250, 1500, 1750, 2000, 2000]);
  });

  it('two steps, the lower one ending above the upper one’s own easing: both are eased, past the vertices between that need nothing', () => {
    expect(easeWidths([1000, 1000, 1600, 1600, 1600, 2000, 2000], line(1000, 1000, 1000, 1000, 1000, 1000))).toEqual([1100, 1350, 1600, 1600, 1750, 2000, 2000]);
    expect(easeWidths([1000, 1000, 1600, 1600, 1600, 2000], line(1000, 1000, 1000, 1000, 1000))).toEqual([1100, 1350, 1600, 1600, 1750, 2000]);
  });

  it('a lower step whose easing runs on above an upper one: the larger of the two holds at each vertex', () => {
    expect(easeWidths([1000, 1000, 1100, 1100, 2000], line(1000, 1000, 1000, 1000))).toEqual([1000, 1250, 1500, 1750, 2000]);
  });

  it('uneven spacing: each vertex reads the course to the next', () => {
    expect(easeWidths([1000, 1000, 1000, 2000], line(400, 1200, 2000))).toEqual([1100, 1200, 1500, 2000]);
  });

  it('a profile without a step is returned as it is, in a new array; the input is never written', () => {
    const flat = Object.freeze([1000, 1010, 1100, 1100]);
    const out = easeWidths(flat, line(1000, 1000, 1000));
    expect(out).toEqual([1000, 1010, 1100, 1100]);
    expect(out).not.toBe(flat);
    const stepped = Object.freeze([1000, 1000, 2000]);
    expect(easeWidths(stepped, line(1000, 1000))).toEqual([1500, 1750, 2000]);
    expect(stepped).toEqual([1000, 1000, 2000]);
  });

  it('one vertex and two', () => {
    expect(easeWidths([700], [0])).toEqual([700]);
    expect(easeWidths([700, 1700], [0, 1000])).toEqual([1450, 1700]);
  });

  it('each vertex is rounded to the centimetre, a half up, and the next one up reads the rounded width', () => {
    expect(easeWidths([1000, 2000], [0, 1002])).toEqual([1750, 2000]);
    expect(easeWidths([1000, 1000, 2000], [0, 2, 4])).toEqual([2000, 2000, 2000]);
  });
});

describe('easeWidths at random (hardening round S6, Q281)', () => {
  const profiles = fc.array(
    fc.record({
      growth: fc.oneof(fc.constant(0), fc.integer({ min: 0, max: 30 }), fc.integer({ min: 0, max: 3000 })),
      dx: fc.integer({ min: -1500, max: 1500 }),
      dy: fc.integer({ min: -1500, max: 1500 }),
    }),
    { minLength: 1, maxLength: 40 },
  );

  it('monotone profiles over random courses: never below the input nor falling downstream, the last width kept, each growth within a quarter of the course and half a centimetre — and the smallest such whole-centimetre profile', () => {
    let raised = 0;
    fc.assert(
      fc.property(profiles, (steps) => {
        const course: XY[] = [];
        const law: number[] = [];
        let x = 0;
        let y = 0;
        let w = 300;
        for (const s of steps) {
          x += s.dx;
          y += s.dy;
          w += s.growth;
          course.push({ x, y });
          law.push(w);
        }
        const arcs = arcLengths(course);
        const out = easeWidths(law, arcs);
        const n = law.length;
        expect(out).toHaveLength(n);
        expect(out[n - 1]).toBe(law[n - 1]);
        for (let v = 0; v < n; v += 1) {
          expect(Number.isInteger(out[v])).toBe(true);
          expect(out[v]).toBeGreaterThanOrEqual(law[v]);
          if (v + 1 < n) {
            const bound = (arcs[v + 1] - arcs[v]) / 4 + 0.5;
            expect(out[v + 1]).toBeGreaterThanOrEqual(out[v]);
            expect(out[v + 1] - out[v]).toBeLessThanOrEqual(bound + 1e-6);
            // The smallest: a raised width one centimetre lower would reach or break the bound to the next vertex.
            if (out[v] > law[v]) {
              raised += 1;
              expect(out[v + 1] - (out[v] - 1)).toBeGreaterThanOrEqual(bound - 1e-6);
            }
          }
          // Against the plain maximum over every width further down: the roundings add up, half a centimetre a vertex.
          let most = -Infinity;
          for (let k = v; k < n; k += 1) most = Math.max(most, law[k] - (arcs[k] - arcs[v]) / 4);
          expect(Math.abs(out[v] - most)).toBeLessThanOrEqual((n - 1 - v) / 2 + 1e-6);
        }
      }),
    );
    expect(raised).toBeGreaterThan(0);
  });
});

describe('limitGrowth by hand and at random (hardening round S7, Q400 (b))', () => {
  const always = (): boolean => true;
  /** The largest growth over 60 m of course. */
  const growth = (w: readonly number[], arcs: ArrayLike<number>): number => Math.max(...w.map((x, v) => widthAhead(w, arcs, v) / x));

  it('a river of 20 m that nearly doubles in 80 m at the easing\'s slope is raised from its end up to 1.3 times in 60 m; one that grows from 60 to 75 m in 60 m comes back as the same array', () => {
    const arcs = line(...Array.from({ length: 12 }, () => 1000));
    const narrow = [2000, 2000, 2000, 2000, 2250, 2500, 2750, 3000, 3250, 3500, 3750, 4000, 4000];
    // From the end up: 60 m above 4 000 stands 4 000 / 1.3 = 3 077, above 3 750 2 885 and so on; the first two vertices
    // read the widths already raised (3 077 / 1.3 = 2 367), not the 3 000 and 2 750 of before.
    expect(limitGrowth(narrow, arcs, always)).toEqual([2367, 2367, 2500, 2693, 2885, 3077, 3077, 3077, 3250, 3500, 3750, 4000, 4000]);
    expect(narrow[0]).toBe(2000);
    const wide = [6000, 6250, 6500, 6750, 7000, 7250, 7500, 7500];
    expect(limitGrowth(wide, line(...Array.from({ length: 7 }, () => 1000)), always)).toBe(wide);
  });

  it('the bar is 1.5 times: a growth of exactly that stays, one a centimetre past it is brought down to 1.3', () => {
    expect(limitGrowth([3000, 4500], [0, 6000], always)).toEqual([3000, 4500]);
    expect(limitGrowth([3000, 4501], [0, 6000], always)).toEqual([3463, 4501]);
    // 60 m reach half way to a vertex 120 m on: 3 000 to 6 000 is 4 500 there; a course that ends sooner has its end's width.
    expect(limitGrowth([3000, 6000], [0, 12_000], always)).toEqual([3000, 6000]);
    expect(limitGrowth([3000, 4600], [0, 100], always)).toEqual([3539, 4600]);
  });

  it('the map decides only whether the limit acts: with the first vertex alone on it every vertex is raised, so no width falls where the river crosses the map\'s edge; with none on it the profile comes back as the same array', () => {
    const profile = [2500, 2750, 3000, 3250, 3500, 3750, 4000, 4000, 4000, 4000, 4000, 4000, 4000];
    const arcs = line(...Array.from({ length: 12 }, () => 1000));
    const out = limitGrowth(profile, arcs, (v) => v === 0);
    expect(out).toEqual([3077, 3077, 3077, 3250, 3500, 3750, 4000, 4000, 4000, 4000, 4000, 4000, 4000]);
    expect(limitGrowth(profile, arcs, always)).toEqual(out);
    expect(limitGrowth(profile, arcs, () => false)).toBe(profile);
    expect(limitGrowth(profile, arcs, (v) => v > 0)).toBe(profile);
  });

  it('random growing profiles: where the limit acts no growth over 60 m passes 1.3; else none on the map passes 1.5 and the array is the same; no width falls, none is lowered or passes the last, and the test\'s own limit agrees', () => {
    let acted = 0;
    let stood = 0;
    fc.assert(
      fc.property(fc.array(fc.record({ step: fc.integer({ min: 50, max: 4000 }), growth: fc.oneof(fc.constant(0), fc.integer({ min: 0, max: 900 })) }), { minLength: 1, maxLength: 60 }), fc.integer({ min: 1000, max: 6000 }), fc.nat(), fc.nat(), (steps, first, p, q) => {
        const arcs = line(...steps.map((s) => s.step));
        const w = [first];
        for (const s of steps) w.push(w[w.length - 1] + s.growth);
        const [a, b] = [p % w.length, q % w.length].sort((x, y) => x - y);
        const on = (v: number): boolean => v >= a && v <= b;
        const out = limitGrowth(w, arcs, on);
        expect(out).toEqual(limited(w, arcs, on));
        if (out === w) {
          stood += 1;
          for (let v = a; v <= b; v += 1) expect(widthAhead(w, arcs, v)).toBeLessThanOrEqual(1.5 * w[v] + 1e-6);
          return;
        }
        acted += 1;
        expect(growth(out, arcs)).toBeLessThanOrEqual(1.3 + 1e-9);
        expect(out[out.length - 1]).toBe(w[w.length - 1]);
        for (let v = 0; v < w.length; v += 1) {
          expect(Number.isInteger(out[v])).toBe(true);
          expect(out[v]).toBeGreaterThanOrEqual(w[v]);
          if (v > 0) expect(out[v]).toBeGreaterThanOrEqual(out[v - 1]);
        }
      }),
    );
    expect(acted).toBeGreaterThan(0);
    expect(stood).toBeGreaterThan(0);
  });

  it('the limit comes before the estuary\'s widening, whose factor lies on top of it: widths growing 30 m to 45 m over the first 60 m of the last 400 m stay and are widened as they are; 25 m to 50 m are raised first', () => {
    // A straight course along one row of cells; its law is the cells' own accumulation, read without a corridor.
    const cells = 48;
    const course: XY[] = Array.from({ length: 101 }, (_, v) => ({ x: 4000 + v * 1000, y: 1250 }));
    const arcs = arcLengths(course);
    const total = arcs[arcs.length - 1];
    for (const [from, to, at60] of [[3000, 4500, 3000], [2500, 5000, 3847]]) {
      const params: HydroParams = { ...CITY, riverBandCm: [from, to] };
      const field: HydroField = fieldFrom(cells, 1, () => 0);
      // The band's narrowest up to 60 m into the last 400 m, its widest from there on; vertex 66 is the first of the wide cell.
      field.flowAccum = Uint32Array.from({ length: cells }, (_, c) => (c * 2500 < course[66].x ? 1 : 4_000_000_000));
      const law = course.map((_, v) => (v < 66 ? from : to));
      expect(total - arcs[66]).toBe(34_000);
      const slope = eased(law, arcs);
      const plain = widthProfile(field, params, course, null, params.riverBandCm, CITY.hydroCellCm, false);
      expect(plain).toEqual(limited(slope, arcs, always));
      expect(plain[60]).toBe(at60);
      const mouth = widthProfile(field, params, course, null, params.riverBandCm, CITY.hydroCellCm, true);
      expect(mouth).toEqual(plain.map((w, v) => Math.round(w * (1 + 1.5 * Math.max(0, (arcs[v] - (total - 40_000)) / 40_000)))));
      // Lawful, and past what the river itself is held to.
      expect(widthAhead(mouth, arcs, 60) / mouth[60]).toBeGreaterThan(1.5);
    }
  });
});

describe('the eased widths of whole runs (hardening round S6, Q281; refines C-0173 (7))', () => {
  for (const [coarse, from, to, apart] of [[false, 2822, 5217, 515], [true, 2593, 5217, 388]] as const) {
    const cell = coarse ? 'hydroCoarsen' : 'default cells';

    it(`the river of the 3 000 m relief, ${cell}: the law steps from ${String(from)} to ${String(to)} cm between two vertices ${String(apart)} cm apart; its widths are the law eased, vertex for vertex, and the end's stays`, () => {
      const r = relief(coarse);
      const arcs = arcLengths(courseOf(r.bodies[0]));
      const law = lawOf(r, 0);
      const at = stepAt(law);
      expect([law[at - 1], law[at], Math.round(arcs[at] - arcs[at - 1])]).toEqual([from, to, apart]);
      const w = widthsOf(r.bodies[0]);
      expect(w).toEqual(profileOf(r, 0));
      expect(w.slice(at)).toEqual(law.slice(at));
    }, HEAVY);

    it(`the same river, ${cell}: the ground is carved to the eased widths, cell for cell`, () => {
      const r = relief(coarse);
      const course = courseOf(r.bodies[0]);
      const carved = (widths: readonly number[]): Int32Array => {
        const t: Terrain = { ...r.terrain, heightCm: Int32Array.from(r.before) };
        const beds = new JointBed(r.before, CITY.carveMaxCm);
        expect(beds.add(rasterise(rasterGeom(t), course, true).cells)).toBe(true);
        expect(carveJoint(t, r.before, beds, [{ course, halfWidthCm: widths.map((w) => w * 0.5) }], CITY.carveMaxCm)).toEqual([]);
        return t.heightCm;
      };
      const differing = (a: Int32Array): number => a.reduce((n, h, c) => (h === r.terrain.heightCm[c] ? n : n + 1), 0);
      expect(differing(carved(widthsOf(r.bodies[0])))).toBe(0);
      // The law's own widths carve another raster: the comparison can tell.
      expect(differing(carved(lawOf(r, 0)))).toBeGreaterThan(0);
    }, HEAVY);

    it(`the same river with an estuary, ${cell}: the step lies in the last 400 m, and every width is the eased one times the estuary's factor there`, () => {
      const plain = relief(coarse).bodies[0];
      const mouth = relief(coarse, 'estuary').bodies[0];
      expect(mouth.course).toEqual(plain.course);
      const arcs = arcLengths(courseOf(plain));
      const total = arcs[arcs.length - 1];
      const law = lawOf(relief(coarse), 0);
      const at = stepAt(law);
      expect(Math.round((total - arcs[at]) / 100)).toBe(coarse ? 242 : 231);
      expect(widthsOf(mouth)).toEqual(widthsOf(plain).map((w, v) => Math.round(w * (1 + 1.5 * Math.max(0, (arcs[v] - (total - 40_000)) / 40_000)))));
    }, HEAVY);
  }

  it('a whole town\'s river that grew by over 1.9 times within 60 m of its course (the plain river town of seed 39) grows by at most 1.3 times (hardening round S7, Q400 (b))', () => {
    const t = townRiver('river', 39);
    const r: Run = { sees: t.opts.sees ?? ((): boolean => true), terrain: t.after, before: heightsOf(t.before), bodies: [t.body], report: t.report };
    const arcs = arcLengths(courseOf(t.body));
    const most = (w: readonly number[]): number => Math.max(...w.map((x, v) => widthAhead(w, arcs, v) / x));
    expect(most(eased(lawOf(r, 0), arcs))).toBeGreaterThan(1.9);
    const w = widthsOf(t.body);
    expect(w).toEqual(profileOf(r, 0));
    expect(most(w)).toBeLessThanOrEqual(1.3 + 1e-9);
  }, HEAVY);

  it('a tributary by the same rule: basin, river 320°, tributary 50°, seed 1 — the law steps from 759 to 1 083 cm, the tributary joins, its widths are the law eased; so are the river’s', () => {
    const r = run(SMALL, terrainFrom(SMALL, basin), { inflowBearingCdeg: 32_000, tributaries: [{ inflowBearingCdeg: 5000 }] }, 1, false);
    expect(r.report.rivers.map((o) => [o.kind, o.fits, o.outfall])).toEqual([['river', true, 'frame'], ['tributary', true, 'join']]);
    const law = lawOf(r, 1);
    const at = stepAt(law);
    expect([law[at - 1], law[at]]).toEqual([759, 1083]);
    for (const k of [0, 1]) expect([k, widthsOf(r.bodies[k])]).toEqual([k, profileOf(r, k)]);
    expect(widthsOf(r.bodies[1])).not.toEqual(law);
  });

  it('no river and no tributary widens in one step: the ten small fixtures, each with a tributary at +90°, and the 3 000 m relief, both cells', () => {
    const fixtures = { valley, valleyWithSink, valleyWithCrater, valleyWithRidge, valleyFallingEast, eastward, valleyWithSide, gully, basin, valleyWithGully };
    const runs: [string, Run][] = [['relief-3000 default', relief(false)], ['relief-3000 coarse', relief(true)]];
    for (const [name, h] of Object.entries(fixtures)) {
      for (const coarse of [false, true]) {
        for (const bearing of [0, 9000, 18_000, 27_000]) {
          const river = { inflowBearingCdeg: bearing, tributaries: [{ inflowBearingCdeg: (bearing + 9000) % 36_000 }] };
          runs.push([`${name} ${String(bearing)} ${coarse ? 'coarse' : 'default'}`, run(SMALL, terrainFrom(SMALL, h), river, 1, coarse)]);
        }
      }
    }
    const before = { bodies: 0, jumping: 0, shouldered: 0, limited: 0 };
    for (const [name, r] of runs) {
      r.bodies.forEach((b, k) => {
        const arcs = arcLengths(courseOf(b));
        const law = lawOf(r, k);
        before.bodies += 1;
        if (jumps(law, arcs) > 0) before.jumping += 1;
        if (shouldered(law, arcs)) before.shouldered += 1;
        const w = widthsOf(b);
        expect([name, b.id, w]).toEqual([name, b.id, profileOf(r, k)]);
        if (w.some((x, v) => x !== eased(law, arcs)[v])) before.limited += 1;
        const course = courseOf(b);
        expect([name, b.id, w.some((x, v) => r.sees(course[v]) && widthAhead(w, arcs, v) > 1.5 * x)]).toEqual([name, b.id, false]);
        expect([name, b.id, jumps(w, arcs), shouldered(w, arcs)]).toEqual([name, b.id, 0, false]);
      });
    }
    // What the law alone gives on the same bodies: 24 of them widen in one step. The limit acts on four.
    expect(before).toEqual({ bodies: 162, jumping: 24, shouldered: 2, limited: 4 });
  }, HEAVY);
});
