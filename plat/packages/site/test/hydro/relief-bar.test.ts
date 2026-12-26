// M0-e-02's exit bar, marked "here" (§13.1; §16 M0 (e); §2.3 *The hydrology grid*): "D8 defined on 100 % of land
// cells over frame and margin on 60 m and 3 000 m relief; the river's bed monotone to its outfall; carve ≤
// carveMaxCm". The design's measured receipt reproduced in order — the bucket-queue flood, the two-gradient flats, D8,
// accumulation — on the hydrology grid over frame and margin at each rung's cell (§12.4's ≈ 102 000 cells at CITY),
// with a river from the highest edge carved into the same terrains; then the same bars with R12-5's hydroCoarsen
// switch (the cell one step coarser, nothing else changed — every bar still holds at the coarser cell).
import { CONCERNS } from '@plat/kernel';
import type { Cdeg, Cm, Terrain, WaterBody } from '@plat/model';
import { rungProfile, type BaseRung } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { arenaReach, hydroGridOver, siteFrame, TOWN_ROOT } from '../../src/terrain/index.js';
import {
  accumulate,
  chaikin,
  d8,
  descentLine,
  edgePoint,
  hydroField,
  hydroParams,
  hydrology,
  inletMasks,
  inletOf,
  MeanderDraws,
  outwardCode,
  planCarve,
  priorityFlood,
  rasterGeom,
  rasterise,
  resolveFlats,
  riverSurface,
  rounded,
  runRivers,
  surfaceCapCm,
  traceRiver,
  type RiverReport,
  type RiverSurface,
  type XY,
} from '../../src/hydro/index.js';
import { bedAlong, carveBars, courseOf, D8_STEPS, drainPath, knotsOfLine, nonIncreasing, onMap, RELIEF_3000, RELIEF_60, siteContext, TABLES, terrainOf } from './support.js';

/** These fixtures build rasters of 0.4 – 1.6 × 10⁶ cells: a generous timeout for a contended machine. */
const HEAVY = 240_000;

function clone(t: Terrain): Terrain {
  return { ...t, heightCm: Int32Array.from(t.heightCm), hydro: { ...t.hydro } };
}

/**
 * The sink crossings of a descent line, by the test's own reading of the river's surface (hardening round S3, note
 * N-s2c-5): each maximal run of the line's cells inside one filled depression (admitted, level above height, one
 * level), in line order, valued by its level less the lowest height met in it — F-RIVER's carve rung on the line.
 */
function sinkCrossings(surface: RiverSurface, heightCm: Int32Array, cells: readonly number[]): number[] {
  const out: number[] = [];
  let level = -1;
  let low = 0;
  for (const c of cells) {
    const inside = surface.admitted[c] === 1 && surface.levelCm[c] > heightCm[c];
    if (inside && surface.levelCm[c] === level) {
      if (heightCm[c] < low) low = heightCm[c];
      continue;
    }
    if (level >= 0) out.push(level - low);
    level = inside ? surface.levelCm[c] : -1;
    low = heightCm[c];
  }
  if (level >= 0) out.push(level - low);
  return out;
}

/** How much of a line lies on the map (cm): its segments with both ends there. */
function seenOf(points: readonly XY[], sees: (p: XY) => boolean): number {
  return points.slice(1).reduce((sum, p, k) => (sees(p) && sees(points[k]) ? sum + Math.hypot(p.x - points[k].x, p.y - points[k].y) : sum), 0);
}

/** The index of the last re-trace use in a list of ladder uses (−1 when none). */
function lastRetrace(uses: readonly { name: string }[]): number {
  let at = -1;
  uses.forEach((u, k) => {
    if (u.name === 'retrace') at = k;
  });
  return at;
}

/** The bars on one run: D8 on every cell, each draining off the grid; carve ≤ cap (the bed under the course: expectFrameRiver). */
function expectBars(before: Terrain, after: Terrain, report: RiverReport, rung: BaseRung): void {
  const g = after.hydro;
  const n = g.cols * g.rows;
  expect(report.hydrology.d8Undefined).toBe(0);
  expect(after.flowDir.length).toBe(n);
  let defined = 0;
  for (const k of after.flowDir) if (k <= 7) defined += 1;
  expect(defined / n).toBe(1);
  // Every cell's flow path reaches the frame edge (O1 (b)): the accumulation of the off-grid outlets sums to n.
  let out = 0;
  for (let c = 0; c < n; c += 1) {
    const k = after.flowDir[c];
    const i = (c % g.cols) + D8_STEPS.dx[k];
    const j = Math.floor(c / g.cols) + D8_STEPS.dy[k];
    if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) out += after.flowAccum[c];
  }
  expect(out).toBe(n);
  // The carve: no cell raised, no cell and no river's reported cut past the cap.
  carveBars(before.heightCm, after, [], hydroParams(TABLES, rung).carveMaxCm, report.rivers);
}

/**
 * A river that fits and leaves by the frame: its outcome, its last point on the arena's edge, its corridor's cells
 * draining one into the next along the course and off the grid by the last.
 */
function expectFrameRiver(terrain: Terrain, body: WaterBody, report: RiverReport): void {
  expect(report.rivers[0]).toMatchObject({ fits: true, outfall: 'frame', corridor: true });
  const course = courseOf(body);
  // The bed under the whole course never rises, from the inlet to the outfall.
  const bed = bedAlong(terrain, course);
  expect(bed.length).toBeGreaterThan(100);
  expect(nonIncreasing(bed)).toBe(true);
  const end = course[course.length - 1];
  const f = siteFrame({}, rungProfile('CITY'), TABLES);
  if (!f.ok) throw new Error(f.detail);
  const reach = arenaReach(f.value);
  expect(Math.abs(end.x) === reach.x || Math.abs(end.y) === reach.y).toBe(true);
  const cells = rasterise(terrain.hydro, course, true).cells;
  const path = drainPath({ grid: terrain.hydro, flowDir: terrain.flowDir }, cells[0]);
  expect(path).not.toBeNull();
  expect(path?.slice(0, cells.length - 1)).toEqual(cells.slice(0, cells.length - 1));
  // The drain path ends at a border cell whose D8 leaves the grid (the outfall `frame`).
  const last = path?.[path.length - 1] ?? -1;
  const g = terrain.hydro;
  const i = last % g.cols;
  const j = Math.floor(last / g.cols);
  expect(i === 0 || j === 0 || i === g.cols - 1 || j === g.rows - 1).toBe(true);
}

describe('§13.1 / §2.3: D8 on 100 % of the hydrology grid over frame and margin, 60 m and 3 000 m relief (the exit bar)', () => {
  for (const rung of ['CITY', 'TOWN', 'METROPOLIS'] as const) {
    it(`${rung}: the receipt in order — flood, flats, D8, accumulation — every cell with a defined D8 on both reliefs`, () => {
      const p = hydroParams(TABLES, rung);
      for (const [name, request, key] of [['60 m', RELIEF_60, 60], ['3 000 m', RELIEF_3000, 3000]] as const) {
        const terrain = terrainOf(rung, request, key);
        const grid = hydroGridOver(rasterGeom(terrain), p.hydroCellCm);
        const field = hydroField(terrain, grid);
        const flood = priorityFlood(field, p.lakeThresholdCm);
        const flats = resolveFlats(field);
        const dir = d8(field);
        accumulate(field);
        const n = grid.cols * grid.rows;
        expect([name, flood.cells, flats.unresolved, dir.undefinedCells]).toEqual([name, n, 0, 0]);
        for (let c = 0; c < n; c += 1) expect(field.flowDir[c] <= 7).toBe(true);
        if (rung === 'CITY') {
          // §12.4's S1 row: ≈ 102 000 hydrology cells at CITY (320² at 25 m over frame and margin).
          expect(n).toBeGreaterThan(95_000);
          expect(n).toBeLessThan(110_000);
          expect(grid.cellCm).toBe(2500);
        }
        // The relief really is 60 m or 3 000 m.
        let lo = Infinity;
        let hi = -Infinity;
        for (const v of terrain.heightCm) {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
        expect(hi - lo).toBeGreaterThan(name === '60 m' ? 2_000 : 290_000);
      }
    }, HEAVY);
  }

  for (const coarsen of [false, true]) {
    it(`CITY${coarsen ? ' with hydroCoarsen' : ''}: a river from the highest edge on both reliefs fits and leaves by the frame — D8 100 %, bed monotone to that outfall, carve ≤ carveMaxCm`, () => {
      const p = hydroParams(TABLES, 'CITY');
      for (const [request, key] of [[RELIEF_60, 60], [RELIEF_3000, 3000]] as const) {
        const before = terrainOf('CITY', request, key);
        const terrain = clone(before);
        const r = runRivers({ size: {}, site: { river: {} } }, terrain, { bodies: [], bridges: [] }, siteContext(key), { hydroCoarsen: coarsen });
        if (!r.ok) throw new Error(r.detail);
        expect(terrain.hydro.cellCm).toBe(coarsen ? p.hydroCoarseCellCm : p.hydroCellCm);
        expect(r.value.report.hydrology.cellCm).toBe(terrain.hydro.cellCm);
        expectBars(before, terrain, r.value.report, 'CITY');
        expect(r.value.water.bodies).toHaveLength(1);
        // The delivered outcome, asserted without conditions: the course fits, reaches the frame edge (its outfall) and
        // its corridor's D8 is set (C-0175 (1) – (6)).
        expectFrameRiver(terrain, r.value.water.bodies[0], r.value.report);
        // The core (F-RIVER's detection): on these two fixtures the river from the highest edge passes the frame's
        // centre at 2.3 km (60 m) and 2.8 km (3 000 m, the acropolis hill under the centre) — outside the 1.25 km core.
        // M0 declares the miss (C-0175 (8)): delivered `degraded` (tier 4, F-RIVER), its fallback F-RIVER's S3
        // centre-to-bank rung (M1) or the request's valley along the river bearing (S1 (1); the next test).
        expect(r.value.report.rivers[0].reachesCore).toBe(false);
        expect(r.value.report.requested[0]).toEqual({ feature: 'river', delivered: 'degraded', tier: 4, entity: 'water:river:0', cause: 'F-RIVER' });
      }
    }, HEAVY);
  }

  it('CITY: a river along a valley on its bearing (S1 (1)) reaches the core and leaves by the frame on the 60 m relief — full, every bar', () => {
    for (const coarsen of [false, true]) {
      const before = terrainOf('CITY', { relief: 'rolling', primitives: [{ kind: 'valley', at: { x: 0 as Cm, y: 0 as Cm }, bearingCdeg: 18000 as Cdeg, widthM: 800, depthM: 20 }] }, 60);
      const terrain = clone(before);
      const r = runRivers({ size: {}, site: { river: { inflowBearingCdeg: 18000 } } }, terrain, { bodies: [], bridges: [] }, siteContext(60), { hydroCoarsen: coarsen });
      if (!r.ok) throw new Error(r.detail);
      expectBars(before, terrain, r.value.report, 'CITY');
      const b = r.value.water.bodies[0];
      expectFrameRiver(terrain, b, r.value.report);
      // It arrives on the south edge and passes within the core (¼ of the frame's shorter side of the centre).
      const f = siteFrame({}, rungProfile('CITY'), TABLES);
      if (!f.ok) throw new Error(f.detail);
      const course = courseOf(b);
      expect(course[0].y).toBe(-arenaReach(f.value).y);
      expect(Math.min(...course.map((q) => Math.hypot(q.x, q.y)))).toBeLessThanOrEqual(0.25 * Math.min(f.value.widthCm, f.value.heightCm));
      expect(r.value.report.rivers[0].reachesCore).toBe(true);
      expect(r.value.report.requested[0]).toMatchObject({ feature: 'river', delivered: 'full' });
    }
  }, HEAVY);

  it('the switch changes only the cell size: the same request and seed give the same kinds of output on the coarser grid', () => {
    const before = terrainOf('TOWN', RELIEF_60, 61);
    const a = clone(before);
    const b = clone(before);
    const ra = runRivers({ size: {}, site: { river: { inflowBearingCdeg: 0 } } }, a, { bodies: [], bridges: [] }, siteContext(5, 'TOWN'));
    const rb = runRivers({ size: {}, site: { river: { inflowBearingCdeg: 0 } } }, b, { bodies: [], bridges: [] }, siteContext(5, 'TOWN'), { hydroCoarsen: true });
    if (!ra.ok || !rb.ok) throw new Error('refused');
    const p = hydroParams(TABLES, 'TOWN');
    expect([a.hydro.cellCm, b.hydro.cellCm]).toEqual([p.hydroCellCm, p.hydroCoarseCellCm]);
    // The grid covers the same extent from the same corner.
    expect([b.hydro.originX, b.hydro.originY]).toEqual([a.hydro.originX, a.hydro.originY]);
    expect(b.hydro.cols * p.hydroCoarseCellCm).toBeGreaterThanOrEqual(a.cols * a.cellCm);
    expect(rb.value.report.workCut).toBeNull();
    expect(rb.value.water.bodies.map((w) => [w.id, w.kind])).toEqual(ra.value.water.bodies.map((w) => [w.id, w.kind]));
    expect(rb.value.water.bodies[0].course?.[0]).toEqual(ra.value.water.bodies[0].course?.[0]);
    expectBars(before, a, ra.value.report, 'TOWN');
    expectBars(before, b, rb.value.report, 'TOWN');
  }, HEAVY);

  it('Q123: on the 3 000 m relief with the river fixture\'s bearing (from the west), where no halving of the meander fits, the descent line is delivered, with the cells\' centres for knots only where its ordinary ones fail (keys 2, 4, 8; hardening round S7, Q400 (c)); where every attempt\'s inlet lies in a hollow its surface cannot leave (keys 12, 14, 28) the river stays degraded — the measured cause (hardening round S2)', () => {
    const p = hydroParams(TABLES, 'CITY');
    const f = siteFrame({}, rungProfile('CITY'), TABLES);
    if (!f.ok) throw new Error(f.detail);
    const reach = arenaReach(f.value);
    const frameHalf = { x: f.value.widthCm / 2, y: f.value.heightCm / 2 };
    const request = { inflowBearingCdeg: 27_000, mouth: 'none' as const };
    const concern = CONCERNS['water.river'];
    // Rescued: before this round every attempt failed its carve after three re-traces (degraded); the descent line from
    // the inlet fits, so the delivered attempt ends on it — four re-traces, the last from the inlet — and every bar holds.
    for (const key of [2, 4, 8]) {
      const before = terrainOf('CITY', RELIEF_3000, key);
      const terrain = clone(before);
      const r = runRivers({ size: {}, site: { river: request } }, terrain, { bodies: [], bridges: [] }, siteContext(key));
      if (!r.ok) throw new Error(r.detail);
      expectBars(before, terrain, r.value.report, 'CITY');
      expectFrameRiver(terrain, r.value.water.bodies[0], r.value.report);
      const a = r.value.report.rivers[0].attempt;
      const own = r.value.report.ladderUses.filter((u) => u.name === 'retrace' && u.key === (a === 0 ? 'S1/water.river@town' : `S1/water.river@town/a=${String(a)}`));
      expect([key, own.length, own[own.length - 1]?.value]).toEqual([key, 4, 0]);
      // Its control knots are the inlet, knots of the river's descent line from it — on the surface walled at the inlet's
      // edge alone, as the first try's — and the outlet on the arena's edge. Before round S7 each was a cell's centre.
      const hyd = hydrology(before, hydroGridOver(rasterGeom(before), p.hydroCellCm), p.lakeThresholdCm);
      const g = hyd.field.grid;
      const ctx = siteContext(key);
      const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, a));
      const { inlet } = inletOf(hyd.field, reach, frameHalf, 27_000, a > 0 ? stream.float01() : null, -1, p.carveMaxCm);
      const masks = inletMasks(g, inlet.cell, undefined);
      const surface = riverSurface(hyd.field, masks.outlet, masks.edge, surfaceCapCm(p.carveMaxCm));
      const line = descentLine(hyd.field, surface, inlet.cell, undefined, []);
      expect(line.end.kind).toBe('frame');
      // F-RIVER's carve rung on the delivered line (hardening round S3, note N-s2c-5): the attempt's carve uses after its
      // last re-trace are the line's own sink crossings, in order, each with its depth.
      const uses = r.value.report.ladderUses.filter((u) => u.key === (a === 0 ? 'S1/water.river@town' : `S1/water.river@town/a=${String(a)}`));
      const after = uses.slice(lastRetrace(uses) + 1);
      const crossings = sinkCrossings(surface, hyd.field.heightCm, line.cells);
      expect(crossings.length).toBeGreaterThan(0);
      expect([key, after.map((u) => [u.name, u.rung, u.value])]).toEqual([key, crossings.map((v) => ['carve', 1, v])]);
      const last = line.cells[line.cells.length - 1];
      const centre = (c: number): XY => ({ x: g.originX + ((c % g.cols) + 0.5) * g.cellCm, y: g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm });
      const end = edgePoint(g, last, reach, outwardCode(g, last % g.cols, Math.floor(last / g.cols)));
      const controls = (r.value.water.bodies[0].controls ?? []).map((k) => ({ x: k.at.x, y: k.at.y }));
      const { ordered, onCentre } = knotsOfLine(controls, inlet.at, line.cells.map(centre), end, p.controlSpacingCm / 2);
      expect([key, ordered]).toEqual([key, true]);
      // Key 2's line crosses the arena's corner and never the map: it keeps every cell's centre. On the other two, under
      // half of the cells need their centres and a third of the cells and more have no knot.
      expect([key, seenOf(line.cells.map(centre), onMap(f.value)) >= 40_000]).toEqual([key, key !== 2]);
      if (key === 2) expect(controls).toEqual([inlet.at, ...line.cells.slice(1).map(centre), end]);
      else {
        expect(onCentre).toBeLessThan(0.5 * line.cells.length);
        expect(controls.length).toBeLessThan(0.67 * line.cells.length);
      }
      expect(r.value.report.requested[0]).toEqual({ feature: 'river', delivered: 'degraded', tier: 4, entity: 'water:river:0', cause: 'F-RIVER' });
    }
    // The residual (the fixture's): the acropolis hill's ground falls back towards the requested west edge, and at every
    // attempt's inlet the river's surface — flooded from the open edges, the inlet's walled — admits no neighbour: the
    // descent stalls at the inlet. Even on the surface at carveMaxCm itself (F-RIVER's carve rung at its limit) the
    // line stalls or its course cuts the raster past the cap. Never trenched: degraded, the S3 and lake rungs M1's.
    for (const key of [12, 14, 28]) {
      const before = terrainOf('CITY', RELIEF_3000, key);
      const terrain = clone(before);
      const r = runRivers({ size: {}, site: { river: request } }, terrain, { bodies: [], bridges: [] }, siteContext(key));
      if (!r.ok) throw new Error(r.detail);
      expectBars(before, terrain, r.value.report, 'CITY');
      expect(r.value.report.rivers[0]).toMatchObject({ fits: false, outfall: 'sink', corridor: false });
      expect(r.value.report.requested[0]).toEqual({ feature: 'river', delivered: 'degraded', tier: 4, entity: 'water:river:0', cause: 'F-RIVER' });
      const hyd = hydrology(before, hydroGridOver(rasterGeom(before), p.hydroCellCm), p.lakeThresholdCm);
      const g = hyd.field.grid;
      const ctx = siteContext(key);
      for (let att = 0; att < 3; att += 1) {
        const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, att));
        const { inlet, edge } = inletOf(hyd.field, reach, frameHalf, 27_000, att > 0 ? stream.float01() : null, -1, p.carveMaxCm);
        expect(edge).toBe(2);
        const masks = inletMasks(g, inlet.cell, undefined);
        const stalled = descentLine(hyd.field, riverSurface(hyd.field, masks.outlet, masks.edge, surfaceCapCm(p.carveMaxCm)), inlet.cell, undefined, []);
        expect([key, att, stalled.cells, stalled.end.kind]).toEqual([key, att, [inlet.cell], 'stuck']);
        const full = descentLine(hyd.field, riverSurface(hyd.field, masks.outlet, masks.edge, p.carveMaxCm), inlet.cell, undefined, []);
        if (full.end.kind === 'stuck') continue;
        const last = full.cells[full.cells.length - 1];
        const centre = (c: number): XY => ({ x: g.originX + ((c % g.cols) + 0.5) * g.cellCm, y: g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm });
        const end = edgePoint(g, last, reach, outwardCode(g, last % g.cols, Math.floor(last / g.cols)));
        const course = rounded(chaikin([inlet.at, ...full.cells.slice(1).map(centre), end], 3));
        expect([key, att, planCarve(before, course, p.carveMaxCm).firstExceed >= 0]).toEqual([key, att, true]);
      }
    }
  }, HEAVY);

  it('Q123: the line re-trace after a third re-trace that failed on a touch (key 19) or on a stuck descent (key 31) — the fourth re-trace, from the inlet, is delivered and its event records the third\'s cause, on these lines off the map through the cells\' centres, and with the whole arena seen through ordinary knots too (hardening round S7, Q400 (c)); its carve uses are the line\'s own sink crossings (hardening round S3, notes N-s2c-3 and N-s2c-5)', () => {
    const p = hydroParams(TABLES, 'CITY');
    const f = siteFrame({}, rungProfile('CITY'), TABLES);
    if (!f.ok) throw new Error(f.detail);
    const reach = arenaReach(f.value);
    const frameHalf = { x: f.value.widthCm / 2, y: f.value.heightCm / 2 };
    const concern = CONCERNS['water.river'];
    const cases: [number, [number, string][]][] = [
      [19, [[2, 'carve'], [2, 'carve'], [2, 'carve'], [0, 'touch']]],
      [31, [[3, 'carve'], [3, 'carve'], [2, 'carve'], [0, 'stuck']]],
    ];
    for (const [key, retraces] of cases) {
      const before = terrainOf('CITY', RELIEF_3000, key);
      const terrain = clone(before);
      const r = runRivers({ size: {}, site: { river: { inflowBearingCdeg: 27_000, mouth: 'none' } } }, terrain, { bodies: [], bridges: [] }, siteContext(key));
      if (!r.ok) throw new Error(r.detail);
      expectBars(before, terrain, r.value.report, 'CITY');
      const body = r.value.water.bodies[0];
      expectFrameRiver(terrain, body, r.value.report);
      expect(r.value.report.rivers[0].attempt).toBe(0);
      const uses = r.value.report.ladderUses.filter((u) => u.key === 'S1/water.river@town');
      expect(uses.filter((u) => u.name === 'retrace').map((u) => u.value)).toEqual(retraces.map(([v]) => v));
      // The delivered attempt's trace, re-run on its own stream: three re-traces fail, the third on the touch or the
      // stuck descent; the fourth — from the inlet (knot 0), the offsets at their limit (scale 0) — records that cause.
      const hyd = hydrology(before, hydroGridOver(rasterGeom(before), p.hydroCellCm), p.lakeThresholdCm);
      const ctx = siteContext(key);
      const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, 0));
      const { inlet } = inletOf(hyd.field, reach, frameHalf, 27_000, null, -1, p.carveMaxCm);
      const tr = traceRiver(hyd.field, inlet, new MeanderDraws(stream), { terrain: before, carveMaxCm: p.carveMaxCm, spacingCm: p.controlSpacingCm, clearanceCm: p.riverBandCm[0], reach, sees: onMap(f.value) });
      expect([key, tr.events.filter((e) => e.rung === 'retrace').map((e) => [e.value, e.cause])]).toEqual([key, retraces]);
      expect([tr.ok, tr.failure, tr.scale, tr.end.kind]).toEqual([true, null, 0, 'frame']);
      expect(tr.course).toEqual(courseOf(body));
      // Its knots are the inlet, the line's cells' centres and the outlet: the line from the inlet itself.
      const g = hyd.field.grid;
      const masks = inletMasks(g, inlet.cell, undefined);
      const surface = riverSurface(hyd.field, masks.outlet, masks.edge, surfaceCapCm(p.carveMaxCm));
      const line = descentLine(hyd.field, surface, inlet.cell, undefined, []);
      const centre = (c: number): XY => ({ x: g.originX + ((c % g.cols) + 0.5) * g.cellCm, y: g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm });
      const last = line.cells[line.cells.length - 1];
      const end = edgePoint(g, last, reach, outwardCode(g, last % g.cols, Math.floor(last / g.cols)));
      expect((body.controls ?? []).map((k) => ({ x: k.at.x, y: k.at.y }))).toEqual([inlet.at, ...line.cells.slice(1).map(centre), end]);
      expect(seenOf(line.cells.map(centre), onMap(f.value))).toBeLessThan(40_000);
      // Were the whole arena the map, the same re-trace of the same line, with the same events, has ordinary knots: each
      // laid from a centre of the line, in its order, its offset the distance between the two, within half the spacing.
      const again = siteContext(key);
      const wide = traceRiver(hyd.field, inlet, new MeanderDraws(again.stream(concern, TOWN_ROOT, again.streamOpts(concern, TOWN_ROOT, 0))), { terrain: before, carveMaxCm: p.carveMaxCm, spacingCm: p.controlSpacingCm, clearanceCm: p.riverBandCm[0], reach });
      expect([wide.ok, wide.scale, wide.end, wide.events]).toEqual([true, 0, tr.end, tr.events]);
      const knots = wide.knots.map((k) => k.at);
      const { ordered, onCentre } = knotsOfLine(knots, inlet.at, line.cells.map(centre), end, p.controlSpacingCm / 2);
      expect([key, ordered]).toEqual([key, true]);
      expect(onCentre).toBeLessThan(0.67 * line.cells.length);
      const at = wide.knots.slice(1, -1).map((k) => line.cells.findIndex((c) => centre(c).x === k.base.x && centre(c).y === k.base.y));
      expect(at.every((q, k) => q > (k === 0 ? 0 : at[k - 1]))).toBe(true);
      for (const k of wide.knots) expect(k.offsetCm).toBeCloseTo(Math.hypot(k.at.x - k.base.x, k.at.y - k.base.y), 6);
      expect(wide.course).toEqual(rounded(chaikin(knots, 3)));
      // F-RIVER's carve rung on the delivered line: the carve uses after its last re-trace are its own sink crossings.
      const after = uses.slice(lastRetrace(uses) + 1);
      const crossings = sinkCrossings(surface, hyd.field.heightCm, line.cells);
      expect(crossings.length).toBeGreaterThan(0);
      expect([key, after.map((u) => [u.name, u.rung, u.value])]).toEqual([key, crossings.map((v) => ['carve', 1, v])]);
    }
  }, HEAVY);
});
