// M0-e-02, hardening round S6 (queue row Q281): a river never widens in one step. The width law (§4.2 S1 (3)) is read
// vertex by vertex, and where a larger arm of the ground's flow drains into the river's cell the accumulation takes that
// whole arm at once; `easeWidths` (../../src/hydro/strategy.ts) spreads the growth over the course upstream of it, each
// bank by an eighth of the course. Pinned by hand, at random, on whole runs of `runRivers`, and as one bar over the item's
// ten small fixtures and the 3 000 m relief. The oracles are the tests' own: the law read again from the final terrain
// record, the easing and the estuary's factor written out here with their figures (a quarter, 400 m, 2.5), the raster
// carved again from the raster before.
import type { Terrain, WaterBody } from '@plat/model';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { carveJoint, JointBed } from '../../src/hydro/carve.js';
import { arcLengths, rasterGeom, rasterise, runRivers, widthCm, type RiverReport, type RiverRequest, type XY } from '../../src/hydro/index.js';
import { easeWidths } from '../../src/hydro/strategy.js';
import { basin, eastward, gully, SMALL, valley, valleyFallingEast, valleyWithCrater, valleyWithGully, valleyWithRidge, valleyWithSide, valleyWithSink } from './fixtures.js';
import { CITY, courseOf, heightsOf, RELIEF_3000, riverBp, siteContext, terrainFrom, terrainOf } from './support.js';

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

interface Run {
  terrain: Terrain;
  before: Int32Array;
  bodies: WaterBody[];
  report: RiverReport;
}

function run(size: { areaHa?: number }, terrain: Terrain, river: RiverRequest, seed: number, hydroCoarsen: boolean): Run {
  const before = heightsOf(terrain);
  const r = runRivers(riverBp(size, river), terrain, { bodies: [], bridges: [] }, siteContext(seed), { hydroCoarsen });
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return { terrain, before, bodies: r.value.water.bodies, report: r.value.report };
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
      expect(w).toEqual(eased(law, arcs));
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

  it('a tributary by the same rule: basin, river 320°, tributary 50°, seed 1 — the law steps from 759 to 1 083 cm, the tributary joins, its widths are the law eased; so are the river’s', () => {
    const r = run(SMALL, terrainFrom(SMALL, basin), { inflowBearingCdeg: 32_000, tributaries: [{ inflowBearingCdeg: 5000 }] }, 1, false);
    expect(r.report.rivers.map((o) => [o.kind, o.fits, o.outfall])).toEqual([['river', true, 'frame'], ['tributary', true, 'join']]);
    const law = lawOf(r, 1);
    const at = stepAt(law);
    expect([law[at - 1], law[at]]).toEqual([759, 1083]);
    for (const k of [0, 1]) expect([k, widthsOf(r.bodies[k])]).toEqual([k, eased(lawOf(r, k), arcLengths(courseOf(r.bodies[k])))]);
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
    const before = { bodies: 0, jumping: 0, shouldered: 0 };
    for (const [name, r] of runs) {
      r.bodies.forEach((b, k) => {
        const arcs = arcLengths(courseOf(b));
        const law = lawOf(r, k);
        before.bodies += 1;
        if (jumps(law, arcs) > 0) before.jumping += 1;
        if (shouldered(law, arcs)) before.shouldered += 1;
        const w = widthsOf(b);
        expect([name, b.id, w]).toEqual([name, b.id, eased(law, arcs)]);
        expect([name, b.id, jumps(w, arcs), shouldered(w, arcs)]).toEqual([name, b.id, 0, false]);
      });
    }
    // What the law alone gives on the same bodies: 24 of the 160 small ones and both of the relief's widen in one step.
    expect(before).toEqual({ bodies: 162, jumping: 26, shouldered: 3 });
  }, HEAVY);
});
