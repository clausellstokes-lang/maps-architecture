// M0-e-02, hardening round S7 (queue row Q400 (c)): the last try after three failed re-traces no longer draws a whole
// river in steps of 45 degrees. `retracedLine` (../../src/hydro/trace.ts) draws the descent line with ordinary knots and
// goes to finer ones, at last to the cells' centres, only about the places that fail. Pinned on whole towns — the share of
// the drawn bank within 3 degrees of the eight directions, the tests' own measure (support.ts `eightWays`) —, on the lines
// that keep the old course, and on the stream the river shares with its tributaries. The oracle is the old rule written
// out here: the course through every cell's centre of the river's descent line.
import { CONCERNS, type Stream } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { chaikin, descentLine, edgePoint, firstSelfTouch, inletMasks, inletOf, MeanderDraws, outwardCode, planCarve, riverSurface, rounded, surfaceCapCm, traceRiver, type RiverTrace, type XY } from '../../src/hydro/index.js';
import { retracedLine } from '../../src/hydro/trace.js';
import { TOWN_ROOT } from '../../src/terrain/index.js';
import { CITY, cityHydrology, drawnRings, eightWays, frameOf, reachOf, RELIEF_3000, siteContext, terrainOf, townRiver, traceOpts, type TownKind, type TownRiver } from './support.js';

/** Whole towns at CITY: a generous timeout for a contended machine. */
const HEAVY = 240_000;
const TOWN = frameOf({ rung: 'CITY', aspect: 1 });

/** The cells' centres of a town's descent line from its inlet, on the surface walled at the inlet's edge alone, and the line's end on the arena's edge. */
function lineOf(t: TownRiver): { centres: XY[]; end: XY } {
  const g = t.hyd.field.grid;
  const masks = inletMasks(g, t.inlet.cell, undefined);
  const { cells } = descentLine(t.hyd.field, riverSurface(t.hyd.field, masks.outlet, masks.edge, surfaceCapCm(CITY.carveMaxCm)), t.inlet.cell, undefined, []);
  const last = cells[cells.length - 1];
  return {
    centres: cells.map((c) => ({ x: g.originX + ((c % g.cols) + 0.5) * g.cellCm, y: g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm })),
    end: edgePoint(g, last, t.opts.reach, outwardCode(g, last % g.cols, Math.floor(last / g.cols))),
  };
}

/** The old rule's knots and course: the inlet, every cell's centre of the line, its end. */
function throughCentres(t: TownRiver): { knots: XY[]; course: XY[] } {
  const { centres, end } = lineOf(t);
  const knots = [t.inlet.at, ...centres.slice(1).map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })), end];
  return { knots, course: rounded(chaikin(knots, 3)) };
}

/** A failed trace of a town's inlet, as the last try is handed it. */
function failed(t: TownRiver): RiverTrace {
  return { ...t.trace, ok: false, failure: 'carve', failAt: 1, cutAt: 1, events: [] };
}

describe('the last try draws the river with ordinary knots where the ground lets it (hardening round S7, Q400 (c))', () => {
  for (const [kind, seed, was, now, knots] of [['relief-60', 13, 0.6, 1 / 3, 107], ['relief-3000', 8, 0.5, 0.4, 188]] as [TownKind, number, number, number, number][]) {
    it(`${kind} seed ${String(seed)}: three re-traces fail; of the drawn bank under ${now.toFixed(2)} runs within 3 degrees of the eight directions, where the course through every cell's centre had over ${was.toFixed(2)}`, () => {
      const t = townRiver(kind, seed);
      expect(t.trace.events.filter((e) => e.rung === 'retrace')).toHaveLength(4);
      expect([t.trace.ok, t.trace.scale, t.report.rivers[0].fits]).toEqual([true, 0, true]);
      const reach = reachOf(TOWN);
      expect(eightWays(drawnRings(t.body, reach), TOWN.widthCm / 2)).toBeLessThan(now);
      const old = throughCentres(t).course;
      expect(eightWays(drawnRings({ ...t.body, course: old as never, widthProfile: Int32Array.from(old, () => 2500) as never }, reach), TOWN.widthCm / 2)).toBeGreaterThan(was);
      // It keeps the bars every trace keeps, and most of its knots stand off the cells' centres.
      expect(firstSelfTouch(t.trace.course, t.opts.clearanceCm)).toBeNull();
      expect(planCarve(t.before, t.trace.course, CITY.carveMaxCm).firstExceed).toBe(-1);
      expect(t.trace.knots.map((k) => k.ordinal)).toEqual(t.trace.knots.map((_, k) => k));
      // The knots as drawn on 2026-12-26: on relief-3000 the course touches itself once on the way, and the count is another
      // where only one of the two stretches goes down for it.
      expect(t.trace.knots).toHaveLength(knots);
      expect(knots).toBeLessThan(0.67 * throughCentres(t).knots.length);
      expect(t.trace.course).toEqual(rounded(chaikin(t.trace.knots.map((k) => k.at), 3)));
    }, HEAVY);
  }

  it('a line with under 400 m of its length on the map keeps the course through every cell\'s centre, byte for byte; one with 400 m has ordinary knots', () => {
    const t = townRiver('relief-60', 13);
    const old = throughCentres(t);
    const { centres } = lineOf(t);
    // The line cut by a map of its own: the first centres whose length comes to 400 m, and one centre fewer.
    let n = 1;
    for (let sum = 0; sum < 40_000; n += 1) sum += Math.hypot(centres[n].x - centres[n - 1].x, centres[n].y - centres[n - 1].y);
    const first = (k: number) => (p: XY): boolean => centres.slice(0, k).some((c) => c.x === p.x && c.y === p.y);
    const short = traceRiver(t.hyd.field, t.inlet, new MeanderDraws(t.stream()), { ...t.opts, sees: first(n - 1) });
    expect([short.ok, short.scale]).toEqual([true, 0]);
    expect(short.course).toEqual(old.course);
    expect(short.knots.map((k) => k.at)).toEqual(old.knots);
    const long = traceRiver(t.hyd.field, t.inlet, new MeanderDraws(t.stream()), { ...t.opts, sees: first(n) });
    expect(long.course).toEqual(t.trace.course);
    expect(long.course).not.toEqual(old.course);
  }, HEAVY);

  it('the redrawings are bounded: relief-3000 seed 8 needs more than one, and with one allowed the course through every cell\'s centre stands, byte for byte', () => {
    const t = townRiver('relief-3000', 8);
    const old = throughCentres(t);
    const drawn = (): MeanderDraws => {
      const d = new MeanderDraws(t.stream());
      d.get(40);
      return d;
    };
    const one = retracedLine(t.hyd.field, t.inlet, drawn(), t.opts, failed(t), 1);
    expect([one.ok, one.scale]).toEqual([true, 0]);
    expect(one.course).toEqual(old.course);
    expect(one.knots.map((k) => k.at)).toEqual(old.knots);
    const free = retracedLine(t.hyd.field, t.inlet, drawn(), t.opts, failed(t));
    expect(free.ok).toBe(true);
    expect(free.course).not.toEqual(old.course);
  }, HEAVY);

  it('the last try draws no number: the stream a river shares with its tributaries stands where the re-traces left it — the 3 000 m relief of key 31, whose third re-trace is stuck early, so that the line\'s finest knots ask for more ordinals than were drawn', () => {
    const before = terrainOf('CITY', RELIEF_3000, 31);
    const { field } = cityHydrology(before);
    const reach = reachOf(TOWN);
    const { inlet } = inletOf(field, reach, { x: TOWN.widthCm / 2, y: TOWN.heightCm / 2 }, 27_000, null, -1, CITY.carveMaxCm);
    /** How many numbers the trace takes from its stream, and its course, with the map as given; `fresh`, with draws that go on drawing. */
    const drawn = (sees: (p: XY) => boolean, fresh = false): { n: number; course: XY[] } => {
      const ctx = siteContext(31);
      const own = ctx.stream(CONCERNS['water.river'], TOWN_ROOT, ctx.streamOpts(CONCERNS['water.river'], TOWN_ROOT, 0));
      let n = 0;
      const draws = new MeanderDraws({ float01: () => { n += 1; return own.float01(); } } as unknown as Stream);
      if (fresh) draws.again = () => draws;
      const trace = traceRiver(field, inlet, draws, { ...traceOpts(before, CITY.riverBandCm[0], CITY, reach), sees });
      expect([trace.ok, trace.scale]).toEqual([true, 0]);
      return { n, course: trace.course };
    };
    // A line off the map takes the cells' centres, which need no draw: what the re-traces alone draw.
    const alone = drawn(() => false);
    const loose = drawn(() => true);
    expect([alone.n, loose.n]).toEqual([90, 90]);
    expect(loose.course).not.toEqual(alone.course);
    expect(drawn(() => true, true).n).toBe(144);
  }, HEAVY);

  it('draws read again start over at the first ordinal past the last one drawn, and draw nothing', () => {
    let n = 0;
    const draws = new MeanderDraws({ float01: () => { n += 1; return (n * 0.37) % 1; } } as unknown as Stream);
    expect(draws.again().get(3).side).toBe(1);
    expect(n).toBe(0);
    const own = [1, 2, 3].map((k) => draws.get(k));
    expect([1, 2, 3, 4, 5, 6, 7].map((k) => draws.again().get(k))).toEqual([...own, ...own, own[0]]);
    expect(n).toBe(6);
  });
});
