// M0-e-02: rivers by descent (§4.2 S1 (3); §5.2 F-RIVER) on the small CITY fixtures — the bed descends monotonically
// to the outfall and no cell is carved past carveMaxCm, a course that would need more is re-routed and never trenched,
// knot offsets stay within half the control spacing, a self-touching course is re-traced with the offsets halved, the
// width law, F-RIVER's three M0 rungs each reached by a fixture and reported, tributaries, the basic estuary.
import { CONCERNS, dmath, streamFromKey } from '@plat/kernel';
import type { HydroGrid, Terrain, WaterBody } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { hydroGridOver, TOWN_ROOT } from '../../src/terrain/index.js';
import { carveJoint, JointBed } from '../../src/hydro/carve.js';
import {
  accumulate,
  carveCourse,
  cellAt,
  chaikin,
  d8,
  descentLine,
  edgePoint,
  fieldOf,
  firstSelfTouch,
  inletMasks,
  inletOf,
  knotVertices,
  KNOT_DEVIATION_CELLS,
  MeanderDraws,
  MEANDER_MIN_SHARE,
  MEANDER_SAME_SIDE,
  outwardCode,
  planCarve,
  pointSegDist2,
  priorityFlood,
  rasterGeom,
  rasterise,
  resolveFlats,
  riverSurface,
  rounded,
  runRivers,
  segSegDist2,
  surfaceCapCm,
  traceRiver,
  widthCm,
  type RiverReport,
  type RiverRequest,
  type RiverTrace,
  type XY,
} from '../../src/hydro/index.js';
import { basin, bowl, eastward, gully, RIDGE_Y_CM, SMALL, valley, valleyFallingEast, valleyWithCrater, valleyWithRidge, valleyWithGully, valleyWithSide, valleyWithSink } from './fixtures.js';
import { bedAlong, carveBars, CITY, cityHydrology, courseOf, deepestAlong, drainPath, frameOf, heightsOf, joinedCellOf, nonIncreasing, northInlet, reachOf, riverBp, siteContext, terrainFrom, traceOpts } from './support.js';

interface Run {
  terrain: Terrain;
  before: Int32Array;
  bodies: WaterBody[];
  report: RiverReport;
}

function run(h: (x: number, y: number) => number, river: RiverRequest | null, seed = 1, opts: Parameters<typeof runRivers>[4] = {}): Run {
  const terrain = terrainFrom(SMALL, h);
  const before = heightsOf(terrain);
  const r = runRivers(riverBp(SMALL, river), terrain, { bodies: [], bridges: [] }, siteContext(seed), opts);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return { terrain, before, bodies: r.value.water.bodies, report: r.value.report };
}

/**
 * The carve bars on a run, read on the final raster: the bed under every course never rises; no cell lowered past the
 * cap in total (two courses' carves summed); no cell raised; no course's reported deepest cut past the cap.
 */
function expectCarveBars(r: Run, carveMaxCm = CITY.carveMaxCm): void {
  carveBars(r.before, r.terrain, r.bodies, carveMaxCm, r.report.rivers);
}

/** The squared distance from the frame's centre (the origin) to a polyline: the test's own point–segment distance. */
function originDist2(course: readonly XY[]): number {
  let best = course.length === 1 ? course[0].x * course[0].x + course[0].y * course[0].y : Infinity;
  for (let v = 0; v + 1 < course.length; v += 1) {
    const a = course[v];
    const dx = course[v + 1].x - a.x;
    const dy = course[v + 1].y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.min(1, Math.max(0, -(a.x * dx + a.y * dy) / len2)) : 0;
    const px = a.x + t * dx;
    const py = a.y + t * dy;
    best = Math.min(best, px * px + py * py);
  }
  return best;
}

/**
 * The test's own Chaikin smoothing of a control polyline, rounded to whole centimetres: each segment (a, b) gives
 * ¾a + ¼b and ¼a + ¾b, the two ends kept, for THREE rounds (params.ts's CHAIKIN_ROUNDS, written here as a literal —
 * never read from src); a polyline of two points is left as it is; consecutive equal points after rounding dropped.
 */
function smoothed(points: readonly XY[]): XY[] {
  let cur: XY[] = points.map((p) => ({ x: p.x, y: p.y }));
  for (let r = 0; r < 3 && cur.length > 2; r += 1) {
    const next: XY[] = [cur[0]];
    for (let i = 0; i + 1 < cur.length; i += 1) {
      next.push({ x: 0.75 * cur[i].x + 0.25 * cur[i + 1].x, y: 0.75 * cur[i].y + 0.25 * cur[i + 1].y });
      next.push({ x: 0.25 * cur[i].x + 0.75 * cur[i + 1].x, y: 0.25 * cur[i].y + 0.75 * cur[i + 1].y });
    }
    next.push(cur[cur.length - 1]);
    cur = next;
  }
  const out: XY[] = [];
  for (const p of cur) {
    const q = { x: Math.round(p.x) + 0, y: Math.round(p.y) + 0 };
    const last = out[out.length - 1];
    if (last === undefined || last.x !== q.x || last.y !== q.y) out.push(q);
  }
  return out;
}

describe('rivers by descent: the bed and the carve (§4.2 S1 (3); the exit bar)', () => {
  it('a river from the north edge runs down the valley through the core to the south edge: bed monotone, carve ≤ carveMaxCm', () => {
    const r = run(valley, { inflowBearingCdeg: 0 });
    expect(r.bodies).toHaveLength(1);
    const b = r.bodies[0];
    expect(b.kind).toBe('river');
    expect(r.report.rivers[0]).toMatchObject({ fits: true, reachesCore: true, outfall: 'frame', corridor: true, attempt: 0 });
    expect(r.report.requested).toEqual([{ feature: 'river', delivered: 'full', tier: 0, entity: b.id }]);
    const reach = reachOf(frameOf(SMALL));
    const c = courseOf(b);
    expect(c[0]).toEqual({ x: 0, y: reach.y });
    expect(c[c.length - 1].y).toBe(-reach.y);
    expectCarveBars(r);
    expect(r.report.hydrology.d8Undefined).toBe(0);
  });

  it('the corridor drains along the course and off the frame; D8 stays defined and acyclic everywhere (accumulation once)', () => {
    const r = run(valley, { inflowBearingCdeg: 0 });
    const t = r.terrain;
    const field = { grid: t.hydro, flowDir: t.flowDir };
    const n = t.hydro.cols * t.hydro.rows;
    for (let c = 0; c < n; c += 1) expect(drainPath(field, c)).not.toBeNull();
    // The cells under the course, in order, each drain into the next; the last leaves the grid.
    const cells = rasterise(t.hydro, courseOf(r.bodies[0]), true).cells;
    const path = drainPath(field, cells[0]);
    expect(path).not.toBeNull();
    expect(path?.slice(0, cells.length - 1)).toEqual(cells.slice(0, cells.length - 1));
    // Accumulation along the course grows: every corridor cell takes the one before it.
    for (let k = 1; k < cells.length - 1; k += 1) expect(t.flowAccum[cells[k]]).toBeGreaterThan(t.flowAccum[cells[k - 1]]);
  });

  it('a sink in the course: F-RIVER carves it deeper (rung 1, reported with its depth), within carveMaxCm', () => {
    const r = run(valleyWithSink, { inflowBearingCdeg: 0 });
    const carves = r.report.ladderUses.filter((u) => u.cause === 'F-RIVER' && u.name === 'carve');
    expect(carves.length).toBeGreaterThan(0);
    expect(carves.every((u) => u.rung === 1 && u.tier === 2 && u.entity === 'water:river:0' && u.key === 'S1/water.river@town')).toBe(true);
    expect(Math.max(...carves.map((u) => u.value))).toBeGreaterThan(0);
    expect(r.report.rivers[0]).toMatchObject({ fits: true, reachesCore: true, outfall: 'frame', attempt: 0 });
    expect(r.report.rivers[0].maxCarveCm).toBeGreaterThan(0);
    // C-0173 (6)'s rule: delivered full at tier 2 after a carve or re-trace (tier 0 only with no rung used).
    expect(r.report.requested[0]).toEqual({ feature: 'river', delivered: 'full', tier: 2, entity: 'water:river:0' });
    expectCarveBars(r);
    // The sink is crossed, not filled: the bed through it lies below the sink's rim.
    expect(r.report.hydrology.depressions.length).toBeGreaterThan(0);
  });

  it('a course that would need more than carveMaxCm is re-routed, never trenched: the river goes round the crater', () => {
    // The hydrology's own D8 line from the north inlet runs into the 12 m crater: a bed along it would cut far past the cap.
    const terrain = terrainFrom(SMALL, valleyWithCrater);
    const hyd = cityHydrology(terrain);
    const g = hyd.field.grid;
    const reach = reachOf(frameOf(SMALL));
    const inlet = northInlet(g, reach);
    const inletCell = inlet.cell;
    const d8Line = drainPath(hyd.field, inletCell - g.cols) ?? [];
    const centres = d8Line.map((c) => ({ x: g.originX + ((c % g.cols) + 0.5) * g.cellCm, y: g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm }));
    expect(planCarve(terrain, centres, CITY.carveMaxCm).maxCarveCm).toBeGreaterThan(2 * CITY.carveMaxCm);
    // The river's surface leaves the crater's floor out (a bed through it would trench): its lowest cell is not admitted.
    const m = inletMasks(g, inletCell, undefined);
    const surface = riverSurface(hyd.field, m.outlet, m.edge, surfaceCapCm(CITY.carveMaxCm));
    const floor = cellAt(g, 0, 40_000);
    expect(surface.admitted[floor.j * g.cols + floor.i]).toBe(0);
    // The trace goes round it and fits; nothing it delivers is trenched.
    const tr = traceRiver(hyd.field, inlet, streamFromKey([9, 9, 9, 9]), traceOpts(terrain, CITY.riverBandCm[0]));
    expect([tr.ok, tr.end.kind]).toEqual([true, 'frame']);
    expect(tr.plan.maxCarveCm).toBeLessThanOrEqual(CITY.carveMaxCm);
    const r = run(valleyWithCrater, { inflowBearingCdeg: 0 });
    expect(r.report.rivers[0]).toMatchObject({ fits: true, outfall: 'frame', corridor: true });
    expectCarveBars(r);
    expect(r.report.rivers[0].maxCarveCm).toBeLessThanOrEqual(CITY.carveMaxCm);
  });

  it('carveCourse refuses a course needing more than the cap and writes nothing; within the cap it writes the bed', () => {
    // Ground falling 1 % southward with a 6 m ridge 40 m wide across the line: the monotone bed must cut ≈ 6 m.
    const terrain = terrainFrom(SMALL, (_x, y) => 50 + (Math.abs(y) < 2000 ? 6 : 0) + 0.01 * (y / 100));
    const before = heightsOf(terrain);
    const line: XY[] = [
      { x: 0, y: 50_000 },
      { x: 0, y: -50_000 },
    ];
    const refused = carveCourse(terrain, line, 400);
    expect(refused.ok).toBe(false);
    expect([...terrain.heightCm]).toEqual([...before]);
    const fits = carveCourse(terrain, line, 800);
    expect(fits.ok).toBe(true);
    expect(nonIncreasing(bedAlong(terrain, line))).toBe(true);
    expect(planCarve(terrain, line, 800).maxCarveCm).toBe(0);
  });
});

describe('the joint bed of a run’s courses (hardening round S3, N-s2c-1)', () => {
  it('JointBed: a joining chain arriving lower re-levels the receiving chain from the joined cell to its end; a chain that would cut a cell past the cap is not laid and changes nothing', () => {
    // One raster row read as cells: chain A = cells 0 … 9 falling 10 cm a cell from 1 000 cm; chain B = cells 20, 21 at
    // 900 and 880 cm, then A's cell 5 (950 cm) — the joined cell.
    const before = new Int32Array(30);
    for (let c = 0; c < 10; c += 1) before[c] = 1000 - 10 * c;
    before[20] = 900;
    before[21] = 880;
    before[25] = 400;
    const beds = new JointBed(before, 400);
    const a = Array.from({ length: 10 }, (_, c) => c);
    expect(beds.add(a)).toBe(true);
    expect(a.map((c) => beds.bedOf(c))).toEqual([...before.slice(0, 10)]);
    expect(beds.fits([20, 21, 5])).toBe(true);
    expect(a.map((c) => beds.bedOf(c))).toEqual([...before.slice(0, 10)]);
    expect(beds.add([20, 21, 5])).toBe(true);
    // B descends to the joined cell; A is re-levelled at B's arrival from there on; nothing upstream moves.
    expect([20, 21, 5].map((c) => beds.bedOf(c))).toEqual([900, 880, 880]);
    expect(a.map((c) => beds.bedOf(c))).toEqual([1000, 990, 980, 970, 960, 880, 880, 880, 880, 880]);
    // A chain from cell 25 (400 cm) joining A's cell 9 would cut it 510 cm below its height before any carve.
    expect(beds.add([25, 9])).toBe(false);
    expect([beds.has(25), beds.bedOf(9)]).toEqual([false, 880]);
    expect(new JointBed(before, 600).add([25, 9])).toBe(true);
    expect(before[9]).toBe(910);
  });

  it('carveJoint: two courses’ channels on one steep wall never cut a cell past carveMaxCm in total, the cap read on the raster before any carve; never on a centreline — two courses at different levels, the higher’s centreline inside the lower’s half-width: the lower course’s channel never lowers it; never raised', () => {
    // A trough whose walls rise 50 % either side of x = 0: two parallel courses one raster column apart, each 36 m wide
    // each side — the first lowers the wall at 28 m (64 m high) to the cap (60 m), the second's bed (52 m) lies past the
    // cap below it too.
    const terrain = terrainFrom(SMALL, (x) => 50 + 0.5 * (Math.abs(x) / 100));
    const before = heightsOf(terrain);
    const a: XY[] = [
      { x: 400, y: 40_000 },
      { x: 400, y: -40_000 },
    ];
    const b: XY[] = [
      { x: -400, y: 40_000 },
      { x: -400, y: -40_000 },
    ];
    const g = rasterGeom(terrain);
    const beds = new JointBed(before, CITY.carveMaxCm);
    expect(beds.add(rasterise(g, a, true).cells)).toBe(true);
    expect(beds.add(rasterise(g, b, true).cells)).toBe(true);
    const warnings = carveJoint(terrain, before, beds, [
      { course: a, halfWidthCm: [3600, 3600] },
      { course: b, halfWidthCm: [3600, 3600] },
    ], CITY.carveMaxCm);
    expect(warnings).toEqual([]);
    let deepest = 0;
    for (let c = 0; c < before.length; c += 1) {
      const cut = before[c] - terrain.heightCm[c];
      expect(cut).toBeGreaterThanOrEqual(0);
      if (cut > deepest) deepest = cut;
    }
    expect(deepest).toBe(CITY.carveMaxCm);
    // The centrelines keep their beds (a level line along each: no cut).
    for (const course of [a, b]) for (const c of rasterise(g, course, true).cells) expect(terrain.heightCm[c]).toBe(before[c]);
    // Never on a centreline, at different levels (hardening round S4, N-s3c-1): ground rising 20 % eastward, level from
    // north to south, two courses one raster column apart — the lower (west) course's bed 160 cm under the higher's,
    // its half-width (36 m) reaching across the higher course's centreline. The lower course's channel lowers the cells
    // between and beyond, but never the higher course's centreline cells: they keep their bed (their height before).
    const tilted = terrainFrom(SMALL, (x) => 50 + 0.2 * (x / 100));
    const tiltedBefore = heightsOf(tilted);
    const tg = rasterGeom(tilted);
    const lowCells = rasterise(tg, b, true).cells;
    const highCells = rasterise(tg, a, true).cells;
    expect(tiltedBefore[highCells[0]] - tiltedBefore[lowCells[0]]).toBe(160);
    const tiltedBeds = new JointBed(tiltedBefore, CITY.carveMaxCm);
    expect(tiltedBeds.add(lowCells)).toBe(true);
    expect(tiltedBeds.add(highCells)).toBe(true);
    expect(carveJoint(tilted, tiltedBefore, tiltedBeds, [
      { course: b, halfWidthCm: [3600, 3600] },
      { course: a, halfWidthCm: [3600, 3600] },
    ], CITY.carveMaxCm)).toEqual([]);
    for (const c of highCells) expect(tilted.heightCm[c]).toBe(tiltedBefore[c]);
    for (const c of lowCells) expect(tilted.heightCm[c]).toBe(tiltedBefore[c]);
    expect(nonIncreasing(bedAlong(tilted, a))).toBe(true);
    // The lower course's channel did reach the higher course's side: the cell east of the higher centreline (on the
    // lower course's half-width, 1 600 cm away) is lowered to the lower bed.
    const east = highCells[highCells.length >> 1] + 1;
    expect([tiltedBefore[east] - tilted.heightCm[east], tilted.heightCm[east]]).toEqual([320, tiltedBefore[lowCells[0]]]);
    // With one course, carveJoint is carveCourse exactly.
    const one = terrainFrom(SMALL, valley);
    const two = terrainFrom(SMALL, valley);
    const line: XY[] = [
      { x: 2000, y: 70_000 },
      { x: -3000, y: 0 },
      { x: 1000, y: -70_000 },
    ];
    const half = [800, 1200, 1500];
    expect(carveCourse(one, line, CITY.carveMaxCm, half).ok).toBe(true);
    const solo = new JointBed(heightsOf(two), CITY.carveMaxCm);
    expect(solo.add(rasterise(rasterGeom(two), line, true).cells)).toBe(true);
    carveJoint(two, heightsOf(two), solo, [{ course: line, halfWidthCm: half }], CITY.carveMaxCm);
    expect(Buffer.from(two.heightCm.buffer).equals(Buffer.from(one.heightCm.buffer))).toBe(true);
  });
});

describe('the control knots (GEO-36)', () => {
  it('knot offsets stay within half the control spacing; the knots are recorded with ordinals in course order', () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const r = run(valley, { inflowBearingCdeg: 0 }, seed);
      const b = r.bodies[0];
      const controls = b.controls ?? [];
      expect(controls.map((k) => k.ordinal)).toEqual(controls.map((_, o) => o));
      expect(b.nextControl).toBe(controls.length);
      expect(controls.length).toBeGreaterThan(3);
      const c = courseOf(b);
      expect(controls[0].at).toEqual(c[0]);
      expect(controls[controls.length - 1].at).toEqual(c[c.length - 1]);
    }
    // The offsets themselves, on traces.
    const terrain = terrainFrom(SMALL, valley);
    const hyd = cityHydrology(terrain);
    const inlet = northInlet(hyd.field.grid, reachOf(frameOf(SMALL)));
    let offsets = 0;
    for (let seed = 1; seed <= 40; seed += 1) {
      const tr = traceRiver(hyd.field, inlet, streamFromKey([seed, 7, 7, 7]), traceOpts(terrain, CITY.riverBandCm[1]));
      for (const k of tr.knots) {
        expect(k.offsetCm).toBeLessThanOrEqual(CITY.controlSpacingCm / 2);
        const dx = k.at.x - k.base.x;
        const dy = k.at.y - k.base.y;
        expect(Math.hypot(dx, dy)).toBeCloseTo(k.offsetCm, 6);
        if (k.offsetCm > 0) offsets += 1;
      }
    }
    expect(offsets).toBeGreaterThan(40);
  });

  it('the course is the knots’ Chaikin smoothing, three rounds, rounded to the centimetre (§4.2 S1 (3); hardening round S1, note N-c1-5)', () => {
    // On traces — first tries and re-traces at halved offsets alike — and on the courses runRivers delivers.
    let retraced = 0;
    for (const h of [valley, valleyWithSink, valleyWithRidge, eastward]) {
      const terrain = terrainFrom(SMALL, h);
      const hyd = cityHydrology(terrain);
      const inlet = northInlet(hyd.field.grid, reachOf(frameOf(SMALL)));
      for (let seed = 1; seed <= 4; seed += 1) {
        const tr = traceRiver(hyd.field, inlet, streamFromKey([seed, 5, 5, 5]), traceOpts(terrain, CITY.riverBandCm[0]));
        expect(tr.knots.length).toBeGreaterThan(3);
        expect(tr.course).toEqual(smoothed(tr.knots.map((k) => k.at)));
        // Smoothed, not the control polyline itself: three rounds give about eight vertices per knot span.
        expect(tr.course.length).toBeGreaterThan(4 * tr.knots.length);
        if (tr.scale < 1) retraced += 1;
      }
    }
    expect(retraced).toBeGreaterThan(0);
    for (let seed = 1; seed <= 4; seed += 1) {
      const b = run(valley, { inflowBearingCdeg: 0 }, seed).bodies[0];
      expect(courseOf(b)).toEqual(smoothed((b.controls ?? []).map((k) => ({ x: k.at.x, y: k.at.y }))));
    }
  });

  it('knots sit mostly on alternating sides: a knot keeps the previous side with chance MEANDER_SAME_SIDE (C-0173 (4))', () => {
    // The rule on the draws, replayed on a twin stream: knot 1's side by u1 < ½; every later knot the previous knot's
    // side when u1 < MEANDER_SAME_SIDE, the other side otherwise; its share MEANDER_MIN_SHARE + (1 − MEANDER_MIN_SHARE) u2.
    const draws = new MeanderDraws(streamFromKey([5, 6, 7, 8]));
    const twin = streamFromKey([5, 6, 7, 8]);
    const K = 4000;
    let prev = 0;
    let changes = 0;
    for (let k = 1; k <= K; k += 1) {
      const u1 = twin.float01();
      const u2 = twin.float01();
      const side = prev === 0 ? (u1 < 0.5 ? 1 : -1) : u1 < MEANDER_SAME_SIDE ? prev : -prev;
      expect(draws.get(k)).toEqual({ side, share: MEANDER_MIN_SHARE + (1 - MEANDER_MIN_SHARE) * u2 });
      if (prev !== 0 && side !== prev) changes += 1;
      prev = side;
    }
    // "Mostly on alternating sides": the side changes at 1 − MEANDER_SAME_SIDE of the knots (± 3 %, ≈ 4.7 σ at K = 4 000).
    expect(Math.abs(changes / (K - 1) - (1 - MEANDER_SAME_SIDE))).toBeLessThan(0.03);
    // And on traced rivers: the recorded knots' offsets fall on alternating sides of their chords at that rate. The
    // streams are the stage's own (water.river on the town root, hashed keys): a raw xoshiro state of small words
    // (streamFromKey([seed, 3, 3, 3])) gives near-zero first draws, which would keep every trace's first knots on one side.
    const terrain = terrainFrom(SMALL, valley);
    const hyd = cityHydrology(terrain);
    const inlet = northInlet(hyd.field.grid, reachOf(frameOf(SMALL)));
    const concern = CONCERNS['water.river'];
    let pairs = 0;
    let flips = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const ctx = siteContext(seed);
      const tr = traceRiver(hyd.field, inlet, ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, 0)), traceOpts(terrain, CITY.riverBandCm[0]));
      let last = 0;
      for (let k = 1; k + 1 < tr.knots.length; k += 1) {
        const a = tr.knots[k - 1].base;
        const b = tr.knots[k].base;
        const o = tr.knots[k].at;
        const cross = (b.x - a.x) * (o.y - b.y) - (b.y - a.y) * (o.x - b.x);
        const side = cross > 0 ? 1 : cross < 0 ? -1 : 0;
        if (side !== 0 && last !== 0) {
          pairs += 1;
          if (side !== last) flips += 1;
        }
        if (side !== 0) last = side;
      }
    }
    expect(pairs).toBeGreaterThan(300);
    expect(flips / pairs).toBeGreaterThan(0.7);
  });

  it('knots follow the descent line’s bends: no line cell between two knots lies more than one cell off their chord (C-0175 (4))', () => {
    // An L-shaped trough on the hydrology grid: south from the north edge for 29 cells (not a multiple of the spacing's
    // cells), then east to the east edge. The chord rule alone would cut the corner by ≈ 3 cells.
    const terrain = terrainFrom(SMALL, () => 50);
    const grid = hydroGridOver(rasterGeom(terrain), CITY.hydroCellCm);
    const cols = grid.cols;
    const col = 20;
    const turnRow = grid.rows - 1 - 29;
    const path: number[] = [];
    for (let j = grid.rows - 1; j >= turnRow; j -= 1) path.push(j * cols + col);
    for (let i = col + 1; i < cols; i += 1) path.push(turnRow * cols + i);
    const heights = new Array<number>(cols * grid.rows).fill(20_000);
    path.forEach((c, k) => (heights[c] = 10_000 - 10 * k));
    const field = fieldOf(grid, heights);
    const reach = reachOf(frameOf(SMALL));
    const inlet = { cell: path[0], at: { x: Math.round(grid.originX + (col + 0.5) * grid.cellCm), y: reach.y } };
    const tr = traceRiver(field, inlet, streamFromKey([2, 2, 2, 2]), traceOpts(terrain, CITY.riverBandCm[0]));
    expect([tr.ok, tr.end.kind]).toEqual([true, 'frame']);
    const index = (p: XY): number => {
      const { i, j } = cellAt(grid, p.x, p.y);
      return path.indexOf(j * cols + i);
    };
    const centre = (c: number): XY => ({ x: grid.originX + ((c % cols) + 0.5) * grid.cellCm, y: grid.originY + (Math.floor(c / cols) + 0.5) * grid.cellCm });
    let spans = 0;
    for (let k = 1; k + 1 < tr.knots.length; k += 1) {
      const a = index(tr.knots[k - 1].base);
      const b = index(tr.knots[k].base);
      expect(a).toBeGreaterThanOrEqual(0);
      expect(b).toBeGreaterThan(a);
      for (let q = a + 1; q < b; q += 1) {
        expect(Math.sqrt(pointSegDist2(centre(path[q]), tr.knots[k - 1].base, tr.knots[k].base))).toBeLessThanOrEqual(KNOT_DEVIATION_CELLS * grid.cellCm + 1);
        spans += 1;
      }
    }
    expect(spans).toBeGreaterThan(40);
    // A knot's base sits at the corner itself or the cell before it.
    const corner = path.indexOf(turnRow * cols + col);
    expect(tr.knots.some((kn) => Math.abs(index(kn.base) - corner) <= 1)).toBe(true);
  });

  it('firstSelfTouch (bucketed) returns what the definition’s scan returns: the least j, then the least i', () => {
    const brute = (pts: readonly XY[], c: number): { i: number; j: number } | null => {
      const arcs = [0];
      for (let v = 1; v < pts.length; v += 1) arcs.push(arcs[v - 1] + Math.hypot(pts[v].x - pts[v - 1].x, pts[v].y - pts[v - 1].y));
      for (let j = 1; j + 1 < pts.length; j += 1) {
        for (let i = 0; i + 1 < j; i += 1) {
          if (arcs[j] - arcs[i + 1] <= 2 * c) break;
          const d = segSegDist2(pts[i], pts[i + 1], pts[j], pts[j + 1]);
          if (d < c * c) return { i, j };
        }
      }
      return null;
    };
    const s = streamFromKey([11, 12, 13, 14]);
    let touches = 0;
    for (let trial = 0; trial < 300; trial += 1) {
      // A random walk with turning steps of 5 – 60 m: it often folds back on itself.
      const pts: XY[] = [{ x: 0, y: 0 }];
      let th = s.float01() * 6.283;
      const n = 3 + Math.floor(s.float01() * 120);
      for (let v = 0; v < n; v += 1) {
        th += (s.float01() - 0.5) * 2.4;
        const len = 500 + s.float01() * 5500;
        const p = pts[pts.length - 1];
        pts.push({ x: Math.round(p.x + len * Math.cos(th)), y: Math.round(p.y + len * Math.sin(th)) });
      }
      const want = brute(pts, 1000);
      expect(firstSelfTouch(pts, 1000)).toEqual(want);
      if (want !== null) touches += 1;
    }
    expect(touches).toBeGreaterThan(50);
  });

  it('a self-touching course is re-traced with the offsets halved (F-RIVER rung 2), until it no longer touches', () => {
    // A hairpin trough on the hydrology grid — east along one row, six cells north, back west, then north to the north
    // edge (a river never leaves by its own edge) — its legs 150 m apart;
    // every knot pushed the full half spacing to the left of its chord, so the legs' knots close on each other and the
    // course crosses itself. The raster is level, so only the touch can fail; the clearance is the river band's
    // narrowest channel (the stage's, C-0173 (5)).
    const terrain = terrainFrom(SMALL, () => 50);
    const grid = hydroGridOver(rasterGeom(terrain), CITY.hydroCellCm);
    const cols = grid.cols;
    const r0 = 20;
    const turn = 44;
    const path: number[] = [];
    for (let i = 0; i <= turn; i += 1) path.push(r0 * cols + i);
    for (let j = r0 + 1; j <= r0 + 6; j += 1) path.push(j * cols + turn);
    for (let i = turn - 1; i >= 8; i -= 1) path.push((r0 + 6) * cols + i);
    for (let j = r0 + 7; j < grid.rows; j += 1) path.push(j * cols + 8);
    const heights = new Array<number>(cols * grid.rows).fill(20_000);
    path.forEach((c, k) => (heights[c] = 10_000 - 10 * k));
    const field = fieldOf(grid, heights);
    // The flood, flats, D8 and accumulation on the hand-built field (the descent follows its D8).
    priorityFlood(field);
    resolveFlats(field);
    d8(field);
    accumulate(field);
    class Left extends MeanderDraws {
      override get(): { side: number; share: number } {
        return { side: 1, share: 1 };
      }
    }
    const reach = reachOf(frameOf(SMALL));
    const startY = grid.originY + (r0 + 0.5) * grid.cellCm;
    const clearance = CITY.riverBandCm[0];
    const opts = traceOpts(terrain, clearance);
    const tr = traceRiver(field, { cell: path[0], at: { x: -reach.x, y: startY } }, new Left(streamFromKey([1, 1, 1, 1])), opts);
    const retraces = tr.events.filter((e) => e.rung === 'retrace');
    expect(retraces.length).toBeGreaterThan(0);
    expect(retraces.every((e) => e.cause === 'touch' && e.value === 0)).toBe(true);
    expect(tr.ok).toBe(true);
    expect(tr.scale).toBe(0.5 ** retraces.length);
    expect(firstSelfTouch(tr.course, clearance)).toBeNull();
    for (const k of tr.knots) expect(k.offsetCm).toBeLessThanOrEqual((CITY.controlSpacingCm / 2) * tr.scale + 1);
    // The control spacing halves with the offsets (C-0175 (4)): the re-traced knots stand at most the scaled spacing
    // plus a cell's diagonal apart along their chords (the next knot is the first line cell that far on).
    for (let k = 1; k + 1 < tr.knots.length; k += 1) {
      const a = tr.knots[k - 1].base;
      const b = tr.knots[k].base;
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeLessThanOrEqual(CITY.controlSpacingCm * tr.scale + 1.5 * grid.cellCm);
    }
    // The descent line is the trough itself: the course ends on the north edge.
    expect(tr.end).toEqual({ kind: 'frame', cell: path[path.length - 1] });
    expect(tr.course[tr.course.length - 1].y).toBe(reach.y);
  });
});

describe('F-RIVER and F-WORK: each M0 rung reached by a fixture and reported (§5.2; C-0085)', () => {
  it('the inlet rung (rung 3, an attempt): a course leaving the frame before the core moves the inlet along its edge', () => {
    const r = run(eastward, { inflowBearingCdeg: 0 });
    const inlets = r.report.ladderUses.filter((u) => u.name === 'inlet');
    expect(inlets.map((u) => [u.rung, u.tier, u.value, u.key])).toEqual([
      [3, 3, 1, 'S1/water.river@town/a=1'],
      [3, 3, 2, 'S1/water.river@town/a=2'],
    ]);
    expect(r.report.rivers[0].reachesCore).toBe(false);
    expect(r.report.requested[0]).toMatchObject({ feature: 'river', delivered: 'degraded', tier: 4, cause: 'F-RIVER' });
    // The attempts drew their own streams: attempt 1 and 2 on water.river.
    expectCarveBars(r);
  });

  it('the inlet rung moves the inlet: attempt a ≥ 1 is shifted along its edge by (u − ½) × the frame’s half side, clamped (C-0173 (2))', () => {
    // A plane rising northward on a grid about the frame's centre: the river descends from every cell of the north edge,
    // so the inlet stays where the bearing and the shift put it.
    const g = { cellCm: 2500, cols: 32, rows: 32, originX: -40_000, originY: -40_000 } as HydroGrid;
    const field = fieldOf(g, Array.from({ length: 32 * 32 }, (_, c) => 100_000 + 50 * Math.floor(c / 32)));
    const reach = { x: 40_000, y: 40_000 };
    const half = { x: 25_000, y: 25_000 };
    const at = (bearing: number, u: number | null, fh = half): XY => inletOf(field, reach, fh, bearing, u, -1, CITY.carveMaxCm).inlet.at;
    expect(at(0, null)).toEqual({ x: 0, y: 40_000 });
    for (const u of [0, 0.25, 0.5, 0.9, 1]) expect(at(0, u)).toEqual({ x: Math.round((u - 0.5) * half.x), y: 40_000 });
    // At 40° the ray meets the north edge 335 m east (read where no clamp applies: a frame as wide as the arena); the
    // point is kept beside the frame — clamped to its half side — before and after the shift.
    const px = at(4000, null, { x: 40_000, y: 40_000 }).x;
    expect(px).toBeGreaterThan(33_000);
    expect(at(4000, null)).toEqual({ x: 25_000, y: 40_000 });
    expect(at(4000, 0)).toEqual({ x: Math.round(px - 12_500), y: 40_000 });
    expect(at(4000, 1)).toEqual({ x: 25_000, y: 40_000 });
    // The inlet's cell is the north edge's cell under that point.
    const { inlet, edge } = inletOf(field, reach, half, 0, 0.9, -1, CITY.carveMaxCm);
    expect(edge).toBe(1);
    expect(inlet.cell).toBe(31 * 32 + cellAt(g, inlet.at.x, 0).i);
    // An oblique ray onto the east or west edge (hardening round S1, note N-c1-3): at 60° it meets the east edge at
    // y = reach · cot 60° (231 m north, inside the frame's half side: no clamp), at 240° the west edge at its mirror;
    // the plane descends from every cell of both edges, so the point stays where the ray put it, on that edge's cell.
    const cot60 = Math.cos(Math.PI / 3) / Math.sin(Math.PI / 3);
    const east = inletOf(field, reach, half, 6000, null, -1, CITY.carveMaxCm);
    expect(east).toEqual({ edge: 0, inlet: { at: { x: 40_000, y: Math.round(40_000 * cot60) }, cell: cellAt(g, 0, 40_000 * cot60).j * 32 + 31 } });
    const west = inletOf(field, reach, half, 24_000, null, -1, CITY.carveMaxCm);
    expect(west).toEqual({ edge: 2, inlet: { at: { x: -40_000, y: -Math.round(40_000 * cot60) }, cell: cellAt(g, 0, -40_000 * cot60).j * 32 } });
  });

  it('the inlet rung delivers: attempt 1 shifted west of the divide runs through the core — full at tier 3 (C-0173 (6))', () => {
    // Seed 3's attempt 1 draws u = 0.18…: its inlet moves 160 m west of attempt 0's, off the east-falling side.
    const ctx = siteContext(3);
    const u1 = ctx.stream(CONCERNS['water.river'], TOWN_ROOT, ctx.streamOpts(CONCERNS['water.river'], TOWN_ROOT, 1)).float01();
    expect(u1).toBeLessThan(0.2);
    const r = run(valleyFallingEast, { inflowBearingCdeg: 2363 }, 3);
    expect(r.report.rivers[0]).toMatchObject({ attempt: 1, fits: true, reachesCore: true, outfall: 'frame', corridor: true });
    expect(r.report.requested[0]).toEqual({ feature: 'river', delivered: 'full', tier: 3, entity: 'water:river:0' });
    expect(r.report.ladderUses.filter((u) => u.name === 'inlet').map((u) => u.value)).toEqual([1]);
    // The delivered river arrives at attempt 0's inlet shifted along the north edge by (u − ½) × 500 m.
    const reach = reachOf(frameOf(SMALL));
    const f = frameOf(SMALL);
    const plain = terrainFrom(SMALL, valleyFallingEast);
    const hyd = cityHydrology(plain);
    const x0 = inletOf(hyd.field, reach, { x: f.widthCm / 2, y: f.heightCm / 2 }, 2363, null, -1, CITY.carveMaxCm).inlet.at.x;
    expect(x0).toBeGreaterThan(30_000);
    const first = courseOf(r.bodies[0])[0];
    expect(first).toEqual({ x: Math.round(x0 + (u1 - 0.5) * 50_000), y: reach.y });
    expectCarveBars(r);
  });

  it('re-trace from the last good knot (rung 2): a carve failure past the second knot re-roots at the knot before the last knot ahead of it', () => {
    // The one-row ridge is invisible to the hydrology grid, so the first try is the plain valley's trace; the carve plan
    // on the ridged raster fails where that course crosses the ridge.
    const plain = terrainFrom(SMALL, valley);
    const ridged = terrainFrom(SMALL, valleyWithRidge);
    const grid = hydroGridOver(rasterGeom(plain), CITY.hydroCellCm);
    const h0 = cityHydrology(plain, grid);
    const h1 = cityHydrology(ridged, grid);
    expect(Buffer.from(h1.field.heightCm.buffer).equals(Buffer.from(h0.field.heightCm.buffer))).toBe(true);
    const inlet = northInlet(grid, reachOf(frameOf(SMALL)));
    const opts = (terrain: Terrain): Parameters<typeof traceRiver>[3] => traceOpts(terrain, CITY.riverBandCm[0]);
    const tr0 = traceRiver(h0.field, inlet, streamFromKey([4, 4, 4, 4]), opts(plain));
    expect(tr0.ok).toBe(true);
    const failAt = planCarve(ridged, tr0.course, CITY.carveMaxCm).firstExceed;
    expect(failAt).toBeGreaterThan(0);
    const near = knotVertices(tr0.course, tr0.knots);
    let lastBefore = 0;
    for (let k = 0; k < tr0.knots.length; k += 1) if (near[k] < failAt) lastBefore = k;
    const root = lastBefore - 1;
    expect(root).toBeGreaterThanOrEqual(2);
    const tr1 = traceRiver(h1.field, inlet, streamFromKey([4, 4, 4, 4]), opts(ridged));
    const retraces = tr1.events.filter((e) => e.rung === 'retrace');
    expect(retraces[0]).toMatchObject({ rung: 'retrace', cause: 'carve', value: root });
    // The line itself crosses the ridge (halving cannot cure it): the re-trace closes the failing cell.
    expect(retraces[0].closed?.length).toBe(1);
    // The knots kept before the root are the first try's, unchanged.
    expect(tr1.knots.slice(0, root + 1)).toEqual(tr0.knots.slice(0, root + 1));
    // The ridge spans the arena: no re-route avoids it — the trace fails on the carve and is never trenched.
    expect([tr1.ok, tr1.failure]).toEqual([false, 'carve']);
  });

  it('re-trace at its limit (rung 2): when no halving of the offsets cures the course, the descent line itself is re-traced from the inlet and delivered if it fits — a gully (hardening round S2, Q123)', () => {
    // Down the gully the descent line fits with no cut; every meandered course, at the full offsets and at ½, ¼, ⅛ of
    // them, climbs a wall past the cap. The three re-traces (C-0173 (5)'s cap) each fail on the carve, so the course is
    // re-traced once more from the inlet with no offset: the line itself — before this round the river was degraded.
    const terrain = terrainFrom(SMALL, gully);
    const hyd = cityHydrology(terrain);
    const inlet = northInlet(hyd.field.grid, reachOf(frameOf(SMALL)));
    for (const key of [1, 2, 3, 4, 5]) {
      const tr = traceRiver(hyd.field, inlet, streamFromKey([key, 4, 4, 4]), traceOpts(terrain, CITY.riverBandCm[0]));
      const retraces = tr.events.filter((e) => e.rung === 'retrace');
      expect(retraces.map((e) => [e.value, e.cause])).toEqual([
        [0, 'carve'],
        [0, 'carve'],
        [0, 'carve'],
        [0, 'carve'],
      ]);
      expect([tr.ok, tr.failure, tr.failAt, tr.cutAt, tr.scale, tr.end.kind]).toEqual([true, null, -1, -1, 0, 'frame']);
      // The knots are the inlet, the line's cells' centres down the axis (no offset) and the outlet on the south edge.
      expect(tr.knots[0].at).toEqual(inlet.at);
      for (const k of tr.knots.slice(1, -1)) {
        expect(k.at.x).toBe(1250);
        expect(k.offsetCm).toBe(0);
      }
      expect(tr.knots.map((k) => k.ordinal)).toEqual(tr.knots.map((_, o) => o));
      // One knot per cell of the line, which runs straight down the axis: each 25 m south of the one before.
      for (let q = 2; q < tr.knots.length - 1; q += 1) expect(tr.knots[q - 1].at.y - tr.knots[q].at.y).toBe(2500);
      expect(tr.knots[tr.knots.length - 1].at).toEqual({ x: 1250, y: -reachOf(frameOf(SMALL)).y });
      // The course is their Chaikin smoothing, three rounds (the test's own), its bed within the cap.
      expect(tr.course).toEqual(smoothed(tr.knots.map((k) => k.at)));
      expect(planCarve(terrain, tr.course, CITY.carveMaxCm).firstExceed).toBe(-1);
    }
    // Through the strategy: attempt 0 delivers the line, full (tier 2: a re-trace), down the gully through the core.
    for (const seed of [1, 2, 3]) {
      const r = run(gully, { inflowBearingCdeg: 0 }, seed);
      expect(r.report.rivers[0]).toMatchObject({ attempt: 0, fits: true, reachesCore: true, outfall: 'frame', corridor: true });
      expect(r.report.requested).toEqual([{ feature: 'river', delivered: 'full', tier: 2, entity: 'water:river:0' }]);
      expect(r.report.ladderUses.filter((u) => u.name === 'inlet')).toEqual([]);
      expect(r.report.ladderUses.filter((u) => u.name === 'retrace').map((u) => u.value)).toEqual([0, 0, 0, 0]);
      expectCarveBars(r);
    }
  });

  it('re-trace at its limit (rung 2): a descent line whose own course folds back within the clearance is never delivered — the last try stands, degraded (hardening round S3, note N-s2c-2)', () => {
    // A hand-built hydrology grid of 64 × 64 cells of `cellCm` centred on the frame: a trough from the west edge east
    // along row 20 to P (column 30), then a hairpin — P's east neighbour Q and north neighbour X lie 10 cm below it, a tie
    // the fixed order breaks to the east (E before N), and Q, on that flat, drains by its parent to X, which the flood
    // reached first — then north from X to the north edge. So the descent line steps P → Q → X: X one cell from P, two
    // steps on (a 45° hairpin; the steepest strictly lower step and the parent chain make no tighter fold). The raster
    // is high (70 m) except on the cells under the line's own course (50 m): every meandered course cuts past the cap
    // near the inlet, at the full offsets and at every halving of them, so three re-traces fail on the carve and the
    // line itself is re-traced. On cells one tributary clearance wide (3 m) its course folds back within the clearance:
    // the last try stands, degraded; on 4 m cells it does not, and the line is delivered.
    const hairpin = (cellCm: number): { tr: RiverTrace; lineCourse: XY[]; cells: number[] } => {
      const terrain = terrainFrom(SMALL, () => 70);
      const n = 64;
      const r0 = 20;
      const a = 30;
      const grid = { cellCm, cols: n, rows: n, originX: -32 * cellCm, originY: -32 * cellCm } as HydroGrid;
      const heights = new Array<number>(n * n).fill(20_000);
      for (let i = 0; i < a; i += 1) heights[r0 * n + i] = 10_000 - 10 * i;
      const hp = heights[r0 * n + a - 1] - 100;
      heights[r0 * n + a] = hp;
      heights[r0 * n + a + 1] = hp - 10;
      heights[(r0 + 1) * n + a] = hp - 10;
      for (let j = r0 + 2; j < n; j += 1) heights[j * n + a] = hp - 10 * (j - r0);
      const field = fieldOf(grid, heights);
      const reach = { x: 32 * cellCm, y: 32 * cellCm };
      const inlet = { cell: r0 * n, at: { x: -reach.x, y: grid.originY + (r0 + 0.5) * cellCm } };
      // The line on the surface walled at the inlet's edge alone (the line re-trace's), read with the exported helpers.
      const masks = inletMasks(grid, inlet.cell, undefined);
      const line = descentLine(field, riverSurface(field, masks.outlet, masks.edge, surfaceCapCm(CITY.carveMaxCm)), inlet.cell, undefined, []);
      expect(line.end.kind).toBe('frame');
      const centre = (c: number): XY => ({ x: grid.originX + ((c % n) + 0.5) * cellCm, y: grid.originY + (Math.floor(c / n) + 0.5) * cellCm });
      const last = line.cells[line.cells.length - 1];
      const lineCourse = rounded(chaikin([inlet.at, ...line.cells.slice(1).map(centre), edgePoint(grid, last, reach, outwardCode(grid, last % n, Math.floor(last / n)))], 3));
      for (const c of rasterise(rasterGeom(terrain), lineCourse, true).cells) terrain.heightCm[c] = 5000;
      expect(planCarve(terrain, lineCourse, CITY.carveMaxCm).firstExceed).toBe(-1);
      class Left extends MeanderDraws {
        override get(): { side: number; share: number } {
          return { side: 1, share: 1 };
        }
      }
      const tr = traceRiver(field, inlet, new Left(streamFromKey([1, 1, 1, 1])), { ...traceOpts(terrain, CITY.tributaryBandCm[0]), reach });
      const at = (i: number, j: number): number => j * n + i;
      expect(line.cells.slice(a - 1, a + 4)).toEqual([at(a - 1, r0), at(a, r0), at(a + 1, r0), at(a, r0 + 1), at(a, r0 + 2)]);
      return { tr, lineCourse, cells: line.cells };
    };
    const clearance = CITY.tributaryBandCm[0];
    // One clearance a cell: the line's course fits the cap but folds back within the clearance at the hairpin — only
    // the touch check refuses it.
    const tight = hairpin(clearance);
    expect(firstSelfTouch(tight.lineCourse, clearance)).not.toBeNull();
    expect(tight.tr.events.filter((e) => e.rung === 'retrace').map((e) => [e.value, e.cause, e.closed])).toEqual([
      [0, 'carve', undefined],
      [0, 'carve', undefined],
      [0, 'carve', undefined],
    ]);
    expect([tight.tr.ok, tight.tr.failure, tight.tr.scale]).toEqual([false, 'carve', 0.125]);
    expect(tight.tr.course).not.toEqual(tight.lineCourse);
    // A third wider: the same hairpin's course keeps clear of itself, and the line is delivered (the fourth re-trace).
    const wide = hairpin(400);
    expect(firstSelfTouch(wide.lineCourse, clearance)).toBeNull();
    expect(wide.tr.events.filter((e) => e.rung === 'retrace').map((e) => [e.value, e.cause])).toEqual([
      [0, 'carve'],
      [0, 'carve'],
      [0, 'carve'],
      [0, 'carve'],
    ]);
    expect([wide.tr.ok, wide.tr.scale, wide.tr.course]).toEqual([true, 0, wide.lineCourse]);
  });

  it('a degraded river reports reachesCore on the course it delivers, cut before its failure (C-0173 (6))', () => {
    const r = run(valleyWithRidge, { inflowBearingCdeg: 0 });
    const out = r.report.rivers[0];
    expect(out).toMatchObject({ fits: false, outfall: 'sink', corridor: false, reachesCore: false });
    expect(r.report.requested[0]).toMatchObject({ delivered: 'degraded', tier: 4, cause: 'F-RIVER' });
    // The delivered stub stops north of the ridge, outside the 250 m core; the whole trace ran on through the centre.
    const core = 0.25 * Math.min(frameOf(SMALL).widthCm, frameOf(SMALL).heightCm);
    const c = courseOf(r.bodies[0]);
    const nearest = Math.min(...c.map((p) => Math.hypot(p.x, p.y)));
    expect(nearest).toBeGreaterThan(core);
    expect(Math.min(...c.map((p) => p.y))).toBeGreaterThan(RIDGE_Y_CM - 400);
    expectCarveBars(r);
    // Which attempt is delivered (C-0175's pick; hardening round S1, note N-c1-4): none of the three fits, so the
    // delivered one is the attempt whose delivered course — cut before its failure, then back until its bed fits the
    // cap — passes nearest the frame's centre. Recomputed here from the three attempts' own traces.
    const terrain = terrainFrom(SMALL, valleyWithRidge);
    const field = cityHydrology(terrain).field;
    const f = frameOf(SMALL);
    const reach = reachOf(f);
    const ctx = siteContext(1);
    const concern = CONCERNS['water.river'];
    const cuts: XY[][] = [];
    const near2: number[] = [];
    for (let a = 0; a < 3; a += 1) {
      const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, a));
      const shift = a > 0 ? stream.float01() : null;
      const { inlet } = inletOf(field, reach, { x: f.widthCm / 2, y: f.heightCm / 2 }, 0, shift, -1, CITY.carveMaxCm);
      const tr = traceRiver(field, inlet, new MeanderDraws(stream), traceOpts(terrain, CITY.riverBandCm[0], CITY, reach));
      expect(tr.ok).toBe(false);
      let end = Math.max(2, Math.min(tr.course.length, tr.cutAt));
      while (end > 2 && planCarve(terrain, tr.course.slice(0, end), CITY.carveMaxCm).firstExceed >= 0) end -= 1;
      const cut = tr.course.slice(0, end);
      cuts.push(cut);
      near2.push(originDist2(cut));
    }
    // The three pass the centre at distinct distances (the order decides), and the nearest is the one delivered.
    const order = [0, 1, 2].sort((p, q) => near2[p] - near2[q]);
    expect(near2[order[1]] - near2[order[0]]).toBeGreaterThan(10_000);
    expect(near2[order[2]] - near2[order[1]]).toBeGreaterThan(10_000);
    expect(out.attempt).toBe(order[0]);
    expect(c).toEqual(cuts[order[0]]);
  });

  it('the degraded pick breaks a tie on the distance by the earlier attempt (C-0173 (6); hardening round S2, note N-s1c-2)', () => {
    // At 45° the ray meets the arena's corner; the point is clamped beside the frame (500 m east), and every attempt's
    // shift moves it east of that clamp and back onto it: the three attempts arrive at one inlet, each fits, none reaches
    // the core, and each passes the centre nearest at that inlet — one distance, so the tie-break alone picks: attempt 0.
    // (A pick of the later attempt on a tie delivers attempt 2, another course.)
    const f = frameOf(SMALL);
    const reach = reachOf(f);
    const concern = CONCERNS['water.river'];
    for (const h of [valleyFallingEast, eastward]) {
      const r = run(h, { inflowBearingCdeg: 4500 }, 3);
      expect(r.report.rivers[0]).toMatchObject({ attempt: 0, fits: true, reachesCore: false, outfall: 'frame' });
      expect(r.report.requested[0]).toMatchObject({ feature: 'river', delivered: 'degraded', tier: 4, cause: 'F-RIVER' });
      const terrain = terrainFrom(SMALL, h);
      const field = cityHydrology(terrain).field;
      const ctx = siteContext(3);
      const courses: XY[][] = [];
      for (let a = 0; a < 3; a += 1) {
        const stream = ctx.stream(concern, TOWN_ROOT, ctx.streamOpts(concern, TOWN_ROOT, a));
        const shift = a > 0 ? stream.float01() : null;
        const { inlet } = inletOf(field, reach, { x: f.widthCm / 2, y: f.heightCm / 2 }, 4500, shift, -1, CITY.carveMaxCm);
        expect(inlet.at).toEqual({ x: f.widthCm / 2, y: reach.y });
        const tr = traceRiver(field, inlet, new MeanderDraws(stream), traceOpts(terrain, CITY.riverBandCm[0], CITY, reach));
        expect(tr.ok).toBe(true);
        courses.push(tr.course);
      }
      // One distance for all three (the inlet itself: the corner of the frame's clamp), three different courses.
      const near2 = courses.map(originDist2);
      expect(near2).toEqual([0, 0, 0].map(() => (f.widthCm / 2) ** 2 + reach.y ** 2));
      expect(courses[2]).not.toEqual(courses[0]);
      expect(courseOf(r.bodies[0])).toEqual(courses[0]);
      expectCarveBars(r);
    }
  });

  it('with no bearing the inlet lies on the highest edge by mean height, ties E, N, W, S (§4.2 S1 (3); C-0173 (2))', () => {
    const g = { cellCm: 2500, cols: 32, rows: 32, originX: -40_000, originY: -40_000 } as HydroGrid;
    const edgeOf = (h: (i: number, j: number) => number): number => {
      const field = fieldOf(g, Array.from({ length: 32 * 32 }, (_, c) => h(c % 32, Math.floor(c / 32))));
      const { inlet, edge } = inletOf(field, { x: 40_000, y: 40_000 }, { x: 25_000, y: 25_000 }, undefined, null, -1, CITY.carveMaxCm);
      const i = inlet.cell % 32;
      const j = Math.floor(inlet.cell / 32);
      // The inlet's cell lies on that edge, and its point on the arena's edge there.
      expect([edge === 0 && i === 31, edge === 1 && j === 31, edge === 2 && i === 0, edge === 3 && j === 0].some(Boolean)).toBe(true);
      return edge;
    };
    expect(edgeOf((_i, j) => 100_000 + 40 * j)).toBe(1); // north highest
    expect(edgeOf((_i, j) => 100_000 - 40 * j)).toBe(3); // south highest
    expect(edgeOf((i) => 100_000 - 40 * i)).toBe(2); // west highest
    expect(edgeOf((i) => 100_000 + 40 * i)).toBe(0); // east highest
    expect(edgeOf(() => 100_000)).toBe(0); // all four tie: E
    expect(edgeOf((i, j) => 100_000 + 40 * Math.max(j, 31 - i))).toBe(1); // N and W tie: N
    expect(edgeOf((i, j) => 100_000 + 40 * Math.max(31 - i, 31 - j))).toBe(2); // W and S tie: W
    expect(edgeOf((i, j) => 100_000 + 40 * Math.max(i, 31 - j))).toBe(0); // E and S tie: E
    // On the edge, the cell of its middle half whose descent passes nearest the frame's centre (C-0175 (6)): on a plane
    // rising northward every descent runs straight south and equally long, so the two middle columns tie on the distance
    // and the length, and the first (column 15, centred 12.5 m west of the centre) is taken — not the middle half's first.
    const plane = fieldOf(g, Array.from({ length: 32 * 32 }, (_, c) => 100_000 + 40 * Math.floor(c / 32)));
    const north = inletOf(plane, { x: 40_000, y: 40_000 }, { x: 25_000, y: 25_000 }, undefined, null, -1, CITY.carveMaxCm);
    expect(north).toEqual({ inlet: { cell: 31 * 32 + 15, at: { x: -1250, y: 40_000 } }, edge: 1 });
    // `exclude` (a tributary's) skips the river's edge: the next highest.
    const field = fieldOf(g, Array.from({ length: 32 * 32 }, (_, c) => 100_000 + 40 * Math.floor(c / 32) + 10 * (c % 32)));
    expect(inletOf(field, { x: 40_000, y: 40_000 }, { x: 25_000, y: 25_000 }, undefined, null, -1, CITY.carveMaxCm).edge).toBe(1);
    expect(inletOf(field, { x: 40_000, y: 40_000 }, { x: 25_000, y: 25_000 }, undefined, null, 1, CITY.carveMaxCm).edge).toBe(0);
  });

  it('edgePoint: an east or west border cell keeps its centre’s row, a north or south one its centre’s column, on a non-square grid (hardening round S1, note N-c1-7)', () => {
    // 5 columns × 9 rows of 25 m about the centre; the arena's edge on the grid's outer sides.
    const g = { cellCm: 2500, cols: 5, rows: 9, originX: -6250, originY: -11_250 } as HydroGrid;
    const reach = { x: 6250, y: 11_250 };
    for (let j = 0; j < 9; j += 1) {
      const y = -11_250 + (j + 0.5) * 2500;
      expect(edgePoint(g, j * 5 + 4, reach, 0)).toEqual({ x: 6250, y }); // E
      expect(edgePoint(g, j * 5, reach, 4)).toEqual({ x: -6250, y }); // W
    }
    for (let i = 0; i < 5; i += 1) {
      const x = -6250 + (i + 0.5) * 2500;
      expect(edgePoint(g, 8 * 5 + i, reach, 2)).toEqual({ x, y: 11_250 }); // N
      expect(edgePoint(g, i, reach, 6)).toEqual({ x, y: -11_250 }); // S
    }
  });

  it('edgePoint clamps the cross coordinate to the reach where the grid overshoots the arena (hardening round S2, note N-s1c-3)', () => {
    // The covering grid can overshoot the arena by up to a cell: here 5 × 9 cells of 25 m reaching a whole cell past it
    // on every side, so the corner cells' centres lie half a cell (1 250 cm) beyond the reach on both axes. An east or west
    // corner cell's point is on the reach's corner, never past it; so is a north or south corner cell's.
    const g = { cellCm: 2500, cols: 5, rows: 9, originX: -6250, originY: -11_250 } as HydroGrid;
    const reach = { x: 3750, y: 8750 };
    const ne = 8 * 5 + 4;
    const nw = 8 * 5;
    const se = 4;
    const sw = 0;
    // The corner cells' own centres, beyond the reach (the case this clamp exists for).
    expect([g.originX + 4.5 * g.cellCm, g.originY + 8.5 * g.cellCm]).toEqual([reach.x + 1250, reach.y + 1250]);
    expect([g.originX + 0.5 * g.cellCm, g.originY + 0.5 * g.cellCm]).toEqual([-reach.x - 1250, -reach.y - 1250]);
    expect(edgePoint(g, ne, reach, 0)).toEqual({ x: 3750, y: 8750 }); // E at the NE corner: y clamped
    expect(edgePoint(g, se, reach, 0)).toEqual({ x: 3750, y: -8750 }); // E at the SE corner
    expect(edgePoint(g, nw, reach, 4)).toEqual({ x: -3750, y: 8750 }); // W at the NW corner
    expect(edgePoint(g, sw, reach, 4)).toEqual({ x: -3750, y: -8750 }); // W at the SW corner
    expect(edgePoint(g, ne, reach, 2)).toEqual({ x: 3750, y: 8750 }); // N at the NE corner: x clamped
    expect(edgePoint(g, nw, reach, 2)).toEqual({ x: -3750, y: 8750 }); // N at the NW corner
    expect(edgePoint(g, se, reach, 6)).toEqual({ x: 3750, y: -8750 }); // S at the SE corner
    expect(edgePoint(g, sw, reach, 6)).toEqual({ x: -3750, y: -8750 }); // S at the SW corner
    // An inner cell of the east edge keeps its centre's row: the clamp touches only what lies past the reach.
    expect(edgePoint(g, 4 * 5 + 4, reach, 0)).toEqual({ x: 3750, y: 0 });
    expect(edgePoint(g, 7 * 5 + 4, reach, 0)).toEqual({ x: 3750, y: 7500 });
  });

  it('F-WORK: a low hydro.cells limit coarsens the grid one step and reports work_cut with the count; D8 still 100 %', () => {
    const r = run(valley, { inflowBearingCdeg: 0 }, 1, { hydroCellsLimit: 100 });
    expect(r.report.workCut).toEqual({ counter: 'hydro.cells', count: 64 * 64, limit: 100, coarsened: true, fromCellCm: 2500, toCellCm: 3200 });
    expect(r.report.ladderUses.filter((u) => u.cause === 'F-WORK')).toEqual([
      { cause: 'F-WORK', code: 'work_cut', rung: 1, name: 'coarsen', tier: 4, entity: 'terrain:test', key: 'S1/water.river@town', value: 4096 },
    ]);
    expect(r.report.hydrology.cellCm).toBe(3200);
    expect(r.terrain.hydro.cellCm).toBe(3200);
    expect(r.report.hydrology.d8Undefined).toBe(0);
    expect(r.terrain.flowDir.length).toBe(r.terrain.hydro.cols * r.terrain.hydro.rows);
    expect(r.report.work['hydro.cells']).toBe(r.terrain.hydro.cols * r.terrain.hydro.rows);
    expectCarveBars(r);
    // Under the limit nothing is cut.
    const free = run(valley, { inflowBearingCdeg: 0 }, 1, { hydroCellsLimit: 4096 });
    expect(free.report.workCut).toBeNull();
    expect(free.report.hydrology.cellCm).toBe(2500);
  });
});

describe('the width law (§4.2 S1 (3))', () => {
  it('w = w0 · acc^0.4 through dmath.pow, clamped to the class band', () => {
    const band = CITY.riverBandCm;
    for (const acc of [1, 2, 10, 100, 1000, 4567, 10_000, 31_623, 100_000, 1_000_000]) {
      const raw = CITY.w0Cm * dmath.pow(acc, 0.4);
      const want = Math.round(Math.min(band[1], Math.max(band[0], raw)));
      expect(widthCm(CITY, acc, CITY.hydroCellCm, band)).toBe(want);
    }
    expect(widthCm(CITY, 1, CITY.hydroCellCm, band)).toBe(band[0]);
    expect(widthCm(CITY, 1e7, CITY.hydroCellCm, band)).toBe(band[1]);
    // At the coarser cell, the accumulation is counted in the rung's cells: (32 / 25)² of them per coarse cell.
    expect(widthCm(CITY, 1000, 3200, band)).toBe(Math.round(Math.min(band[1], Math.max(band[0], CITY.w0Cm * dmath.pow(1000 * 1.6384, 0.4)))));
  });

  it("a river's width profile follows its corridor's accumulation, never narrows downstream, inside the band", () => {
    const r = run(valley, { inflowBearingCdeg: 0 });
    const b = r.bodies[0];
    const w = [...(b.widthProfile ?? [])];
    expect(w).toHaveLength((b.course ?? []).length);
    for (let k = 1; k < w.length; k += 1) expect(w[k]).toBeGreaterThanOrEqual(w[k - 1]);
    for (const v of w) {
      expect(v).toBeGreaterThanOrEqual(CITY.riverBandCm[0]);
      expect(v).toBeLessThanOrEqual(CITY.riverBandCm[1]);
    }
    // The outlet's width is the law at the last corridor cell's accumulation.
    const t = r.terrain;
    const cells = rasterise(t.hydro, courseOf(b), true).cells;
    const last = cells[cells.length - 1];
    expect(w[w.length - 1]).toBe(widthCm(CITY, t.flowAccum[last], CITY.hydroCellCm, CITY.riverBandCm));
  });

  it('the basic estuary widens the last 400 m of the course to 2.5 times its width (§4.2 S1 (3) Mouths)', () => {
    const plain = run(valley, { inflowBearingCdeg: 0 }).bodies[0];
    const mouth = run(valley, { inflowBearingCdeg: 0, mouth: 'estuary' }).bodies[0];
    expect(mouth.course).toEqual(plain.course);
    const a = [...(plain.widthProfile ?? [])];
    const b = [...(mouth.widthProfile ?? [])];
    expect(b[b.length - 1]).toBe(Math.round(a[a.length - 1] * 2.5));
    expect(b[0]).toBe(a[0]);
    let widened = 0;
    for (let k = 0; k < a.length; k += 1) {
      expect(b[k]).toBeGreaterThanOrEqual(a[k]);
      if (b[k] > a[k]) widened += 1;
    }
    expect(widened).toBeGreaterThan(0);
    expect(widened).toBeLessThan(a.length / 2);
  });
});

describe('tributaries, by the same rule from secondary inlets', () => {
  it('a tributary from the east edge joins the river: flowTo, the tributary band, its corridor draining into the river', () => {
    const r = run(valleyWithSide, { inflowBearingCdeg: 0, tributaries: [{ inflowBearingCdeg: 9000 }] });
    expect(r.bodies.map((b) => [b.id, b.kind])).toEqual([
      ['water:river:0', 'river'],
      ['water:tributary:0', 'tributary'],
    ]);
    const trib = r.bodies[1];
    expect(trib.flowTo).toBe('water:river:0');
    expect(r.report.rivers[1]).toMatchObject({ kind: 'tributary', fits: true, outfall: 'join', corridor: true });
    for (const v of trib.widthProfile ?? []) {
      expect(v).toBeGreaterThanOrEqual(CITY.tributaryBandCm[0]);
      expect(v).toBeLessThanOrEqual(CITY.tributaryBandCm[1]);
    }
    expectCarveBars(r);
    // The tributary's corridor drains into the river's, which carries its flow to the frame.
    const t = r.terrain;
    const field = { grid: t.hydro, flowDir: t.flowDir };
    const tc = rasterise(t.hydro, courseOf(trib), true).cells;
    const mainCells = new Set(rasterise(t.hydro, courseOf(r.bodies[0]), true).cells);
    const path = drainPath(field, tc[0]);
    expect(path).not.toBeNull();
    expect(path?.some((c) => mainCells.has(c))).toBe(true);
    // It ends at the centre of the river's cell it joins (the confluence), not beside it (hardening round S2: the
    // course's end, shared by every try since this round, read from the joined cell).
    const g = t.hydro;
    const end = courseOf(trib)[courseOf(trib).length - 1];
    const ei = Math.floor((end.x - g.originX) / g.cellCm);
    const ej = Math.floor((end.y - g.originY) / g.cellCm);
    expect(end).toEqual({ x: g.originX + (ei + 0.5) * g.cellCm, y: g.originY + (ej + 0.5) * g.cellCm });
    expect(mainCells.has(ej * g.cols + ei)).toBe(true);
  });

  it('a tributary down a steep gully into the river: its meandered courses fail three re-traces, and its descent line, re-traced from its inlet, stops beside the river and joins it — flowTo, outfall join, the confluence on the river’s course (hardening round S3, note N-s2c-4); its knots are the line’s, no longer every cell’s centre (hardening round S7, Q400 (c))', () => {
    // valleyWithGully: the tributary's line runs down the gully's axis from the east edge into the river's corridor;
    // every meandered course climbs a wall past the cap. The line re-trace descends the tributary's own surface, whose
    // outlets include the river it joins: it ends beside the river (a confluence), never on through it to the frame.
    const cases: [number, boolean][] = [
      [1, false],
      [4, false],
      [5, false],
      [1, true],
      [3, true],
    ];
    for (const [seed, coarse] of cases) {
      const r = run(valleyWithGully, { inflowBearingCdeg: 0, tributaries: [{ inflowBearingCdeg: 9000 }] }, seed, { hydroCoarsen: coarse });
      const [river, trib] = r.bodies;
      expect(r.report.rivers[0]).toMatchObject({ kind: 'river', fits: true, outfall: 'frame' });
      expect(r.report.rivers[1]).toMatchObject({ kind: 'tributary', attempt: 0, fits: true, outfall: 'join' });
      expect(trib.flowTo).toBe(river.id);
      expect(r.report.requested[1]).toEqual({ feature: 'river.tributary.0', delivered: 'full', tier: 2, entity: 'water:tributary:0' });
      // Four re-traces on attempt 0, the last from the inlet (knot 0): the line's.
      const uses = r.report.ladderUses.filter((u) => u.entity === trib.id && u.name === 'retrace');
      expect([seed, coarse, uses.length, uses[3]?.value, uses.every((u) => u.key === 'S1/water.river@town')]).toEqual([seed, coarse, 4, 0, true]);
      // The line's knots, from the inlet to the confluence, westward, and in the gully (300 m and
      // more east of the river's axis) within half the control spacing of its own axis, at the cells' centres of the hydrology grid or off them. Before round S7 every cell's centre was one.
      const g = r.terrain.hydro;
      const controls = trib.controls ?? [];
      const off = controls.slice(1).filter((k) => (k.at.x - g.originX - g.cellCm / 2) % g.cellCm !== 0 || (k.at.y - g.originY - g.cellCm / 2) % g.cellCm !== 0);
      expect(off.length).toBeGreaterThan(0);
      expect(controls.length).toBeLessThan(rasterise(g, courseOf(trib), true).cells.length / 2);
      for (let k = 1; k < controls.length; k += 1) {
        expect(controls[k].at.x).toBeLessThan(controls[k - 1].at.x);
        if (controls[k].at.x > 30_000) expect(Math.abs(controls[k].at.y - 1250)).toBeLessThanOrEqual(CITY.controlSpacingCm / 2 + g.cellCm / 2);
      }
      expect(courseOf(trib)).toEqual(smoothed(controls.map((k) => ({ x: k.at.x, y: k.at.y }))));
      // The confluence: the course ends at the centre of a cell of the river's course on the hydrology grid.
      const course = courseOf(trib);
      const end = course[course.length - 1];
      expect(end).toEqual(controls[controls.length - 1].at);
      const ei = Math.floor((end.x - g.originX) / g.cellCm);
      const ej = Math.floor((end.y - g.originY) / g.cellCm);
      expect(new Set(rasterise(g, courseOf(river), true).cells).has(ej * g.cols + ei)).toBe(true);
      expectCarveBars(r);
      const tb = bedAlong(r.terrain, course);
      expect(tb[tb.length - 1]).toBeGreaterThanOrEqual(r.terrain.heightCm[joinedCellOf(r.terrain, [river], course)]);
    }
  });

  it('a joining tributary digs no pit in the river: both beds descend on the final raster, the tributary arrives at or above the river at the joined cell, the river carries the confluence on — valleyWithSide, river 90°, tributary 180° (hardening round S3, N-s2c-1)', () => {
    // The tributary's inlet lies on the river's outfall edge, on the valley floor at 2 808 cm, and it climbs 64 m to the
    // river's corridor (its own bed flat at 2 808 cm, within the cap); before the round its carve lowered one or two of
    // the river's bed cells to 2 808 cm and the river's bed rose behind them by 90 – 164 cm.
    for (const coarse of [false, true]) {
      for (const seed of [1, 2]) {
        const r = run(valleyWithSide, { inflowBearingCdeg: 9000, tributaries: [{ inflowBearingCdeg: 18000 }] }, seed, { hydroCoarsen: coarse });
        const [river, trib] = r.bodies;
        expect(r.report.rivers[0]).toMatchObject({ kind: 'river', fits: true, outfall: 'frame', corridor: true });
        expect(r.report.rivers[1]).toMatchObject({ kind: 'tributary', fits: true, outfall: 'join', corridor: !coarse });
        expect(trib.flowTo).toBe(river.id);
        expectCarveBars(r);
        const rb = bedAlong(r.terrain, courseOf(river));
        const tb = bedAlong(r.terrain, courseOf(trib));
        expect(nonIncreasing(rb)).toBe(true);
        expect(nonIncreasing(tb)).toBe(true);
        // A course descends TO its outfall: the tributary's last bed is at or above the river's bed at the joined cell.
        const joined = joinedCellOf(r.terrain, [river], courseOf(trib));
        expect(joined).toBeGreaterThanOrEqual(0);
        expect(tb[tb.length - 1]).toBeGreaterThanOrEqual(r.terrain.heightCm[joined]);
        // Here the tributary arrives lower than the river's own bed, so the river is re-levelled from the joined cell to
        // its outfall at the tributary's level (2 808 cm), and its reported deepest cut is the one on the raster.
        expect(tb[tb.length - 1]).toBe(2808);
        expect(rb[rb.length - 1]).toBeLessThanOrEqual(2808);
        expect(r.report.rivers[0].maxCarveCm).toBe(deepestAlong(r.before, r.terrain, courseOf(river)));
        expect(r.report.rivers[1].maxCarveCm).toBe(deepestAlong(r.before, r.terrain, courseOf(trib)));
      }
    }
  });

  it('no course’s channel lowers another course’s centreline: where a channel reaches the other course’s centreline cells, both beds still descend on the final raster and a joining tributary arrives at or above the receiving bed at the joined cell (hardening round S4, N-s3c-1)', () => {
    // The closing check's measured runs of S3 (fixture, river bearing, tributary bearing, seed, hydroCoarsen), each
    // with its outcome on the round's sources. Were a channel to lower the other course's centreline cells (the S3
    // pit's second mechanism), the bed would rise behind them on the first three — the tributary's by 13 and 96 cm,
    // the degraded river's by 102 cm — and on the last two the tributary would end 16 cm below the river's bed at the
    // joined cell.
    const cases: [string, (x: number, y: number) => number, number, number, number, boolean, [boolean, string][]][] = [
      ['valleyWithSide', valleyWithSide, 8000, 17000, 3, false, [[true, 'frame'], [true, 'join']]],
      ['gully', gully, 20000, 29000, 2, true, [[true, 'frame'], [true, 'join']]],
      ['valleyWithRidge', valleyWithRidge, 4000, 31000, 1, true, [[false, 'sink'], [false, 'sink']]],
      ['valleyFallingEast', valleyFallingEast, 20000, 11000, 1, true, [[true, 'frame'], [true, 'join']]],
      ['eastward', eastward, 20000, 11000, 3, true, [[true, 'frame'], [true, 'join']]],
    ];
    for (const [name, h, riverCdeg, tribCdeg, seed, coarse, outcomes] of cases) {
      const r = run(h, { inflowBearingCdeg: riverCdeg, tributaries: [{ inflowBearingCdeg: tribCdeg }] }, seed, { hydroCoarsen: coarse });
      expect([name, seed, coarse, r.report.rivers.map((o) => [o.fits, o.outfall])]).toEqual([name, seed, coarse, outcomes]);
      expectCarveBars(r);
      const [river, trib] = r.bodies;
      for (const b of r.bodies) expect([name, b.id, nonIncreasing(bedAlong(r.terrain, courseOf(b)))]).toEqual([name, b.id, true]);
      if (r.report.rivers[1].outfall === 'join') {
        const tb = bedAlong(r.terrain, courseOf(trib));
        const joined = joinedCellOf(r.terrain, [river], courseOf(trib));
        expect(joined).toBeGreaterThanOrEqual(0);
        expect([name, tb[tb.length - 1] >= r.terrain.heightCm[joined]]).toEqual([name, true]);
      }
    }
  });

  it('a tributary received by another tributary arrives at or above that tributary’s bed at the joined cell; both tributaries’ beds descend on the final raster — eastward, river 160°, tributaries 250° and 70° (hardening round S4, N-s3c-2)', () => {
    // Tributary 0 fits and leaves by the frame; tributary 1 fits and ends on tributary 0's corridor (outfall join): its
    // joined cell is on tributary 0's course, not the river's. Were it read from the river's chain, tributary 1 would
    // end below tributary 0's bed there (3 436 against 3 442 cm on seed 1, 3 408 against 3 440 with hydroCoarsen).
    // (Its flowTo — tributary 0 since round S5, N-s3c-4 — is read by the title after this one.)
    const cases: [number, boolean][] = [
      [1, false],
      [1, true],
      [2, false],
      [3, false],
    ];
    for (const [seed, coarse] of cases) {
      const r = run(eastward, { inflowBearingCdeg: 16000, tributaries: [{ inflowBearingCdeg: 25000 }, { inflowBearingCdeg: 7000 }] }, seed, { hydroCoarsen: coarse });
      expect([seed, coarse, r.report.rivers.map((o) => [o.kind, o.fits, o.outfall])]).toEqual([
        seed,
        coarse,
        [
          ['river', true, 'frame'],
          ['tributary', true, 'frame'],
          ['tributary', true, 'join'],
        ],
      ]);
      expectCarveBars(r);
      const [, t0, t1] = r.bodies;
      const b0 = bedAlong(r.terrain, courseOf(t0));
      const b1 = bedAlong(r.terrain, courseOf(t1));
      expect([seed, coarse, nonIncreasing(b0), nonIncreasing(b1)]).toEqual([seed, coarse, true, true]);
      const joined = joinedCellOf(r.terrain, [t0], courseOf(t1));
      expect(joined).toBeGreaterThanOrEqual(0);
      expect([seed, coarse, b1[b1.length - 1] >= r.terrain.heightCm[joined]]).toEqual([seed, coarse, true]);
      r.bodies.forEach((b, k) => {
        expect(r.report.rivers[k].maxCarveCm).toBe(deepestAlong(r.before, r.terrain, courseOf(b)));
      });
    }
  });

  it('a tributary received by another tributary flows to that tributary: its flowTo names the course whose corridor it ends on, never the river it does not meet; a tributary leaving by the frame carries none — eastward, river 160°, tributaries 250° and 70°, seeds 1 – 3, both cells (hardening round S5, N-s3c-4)', () => {
    // Before round S5 every joining tributary's flowTo was the river's id: here tributary 1 read 'water:river:0', a course
    // its end lies hundreds of metres from. The receiving course is the test's own reading: the cell nearest tributary
    // 1's end over both earlier courses' raster paths lies on tributary 0's path, not the river's.
    for (const seed of [1, 2, 3]) {
      for (const coarse of [false, true]) {
        const r = run(eastward, { inflowBearingCdeg: 16000, tributaries: [{ inflowBearingCdeg: 25000 }, { inflowBearingCdeg: 7000 }] }, seed, { hydroCoarsen: coarse });
        expect([seed, coarse, r.report.rivers.map((o) => [o.id, o.fits, o.outfall])]).toEqual([
          seed,
          coarse,
          [
            ['water:river:0', true, 'frame'],
            ['water:tributary:0', true, 'frame'],
            ['water:tributary:1', true, 'join'],
          ],
        ]);
        const [river, t0, t1] = r.bodies;
        expect([seed, coarse, river.flowTo, t0.flowTo, t1.flowTo]).toEqual([seed, coarse, undefined, undefined, 'water:tributary:0']);
        const g = rasterGeom(r.terrain);
        const joined = joinedCellOf(r.terrain, [river, t0], courseOf(t1));
        expect([seed, coarse, rasterise(g, courseOf(t0), true).cells.includes(joined), rasterise(g, courseOf(river), true).cells.includes(joined)]).toEqual([seed, coarse, true, false]);
      }
    }
  });

  it('a tributary received by the river flows to the river — alone, or the second of two both received by the river — valleyWithSide, river 90°, tributary 180°, seeds 1 – 2, both cells; river 80°, tributaries 170° and 350°, seed 1, both cells (hardening round S5, N-s3c-4)', () => {
    for (const coarse of [false, true]) {
      for (const seed of [1, 2]) {
        const r = run(valleyWithSide, { inflowBearingCdeg: 9000, tributaries: [{ inflowBearingCdeg: 18000 }] }, seed, { hydroCoarsen: coarse });
        expect([seed, coarse, r.report.rivers.map((o) => [o.id, o.fits, o.outfall])]).toEqual([
          seed,
          coarse,
          [
            ['water:river:0', true, 'frame'],
            ['water:tributary:0', true, 'join'],
          ],
        ]);
        expect([seed, coarse, r.bodies[0].flowTo, r.bodies[1].flowTo]).toEqual([seed, coarse, undefined, 'water:river:0']);
      }
      // Two tributaries, each ending on the river's corridor: the second flows to the river, never to the one before it.
      const r = run(valleyWithSide, { inflowBearingCdeg: 8000, tributaries: [{ inflowBearingCdeg: 17000 }, { inflowBearingCdeg: 35000 }] }, 1, { hydroCoarsen: coarse });
      expect([coarse, r.report.rivers.map((o) => [o.id, o.fits, o.outfall])]).toEqual([
        coarse,
        [
          ['water:river:0', true, 'frame'],
          ['water:tributary:0', true, 'join'],
          ['water:tributary:1', true, 'join'],
        ],
      ]);
      expect([coarse, r.bodies.map((b) => b.flowTo)]).toEqual([coarse, [undefined, 'water:river:0', 'water:river:0']]);
      const g = rasterGeom(r.terrain);
      const [river, t0, t1] = r.bodies;
      expect([coarse, rasterise(g, courseOf(river), true).cells.includes(joinedCellOf(r.terrain, [river, t0], courseOf(t1)))]).toEqual([coarse, true]);
    }
  });

  it('a joining tributary’s centreline cells inside the receiving channel keep the joint bed: never below it, never above the raster before any carve; their step above the receiving channel’s floor is at most the receiving course’s cut there, within the cap; both beds non-increasing — valleyFallingEast, river 80°, tributary 170°, seed 3, hydroCoarsen (hardening round S5, N-s3c-6)', () => {
    // Round S3's rule: no channel lowers a course's centreline. So where the tributary arrives inside the river's channel
    // its last cell keeps its own bed — here 724 cm, uncarved — 40 cm above the floor the river's channel lays there
    // (684 cm, the cut the river's channel would make at that cell). The step is the designed outcome at M0 (N-s3c-6,
    // the session's ruling J808): measured and pinned, never lowered.
    const r = run(valleyFallingEast, { inflowBearingCdeg: 8000, tributaries: [{ inflowBearingCdeg: 17000 }] }, 3, { hydroCoarsen: true });
    expect(r.report.rivers.map((o) => [o.kind, o.fits, o.outfall])).toEqual([
      ['river', true, 'frame'],
      ['tributary', true, 'join'],
    ]);
    expectCarveBars(r);
    const [river, trib] = r.bodies;
    const t = r.terrain;
    const h = t.heightCm;
    const g = rasterGeom(t);
    const cap = CITY.carveMaxCm;
    // The joint bed, the test's own reading: the running minimum of the raster before any carve along the river's path
    // and along the tributary's path followed by its joined cell, repeated until nothing changes.
    const rc = rasterise(g, courseOf(river), true);
    const tc = rasterise(g, courseOf(trib), true).cells;
    const joined = joinedCellOf(t, [river], courseOf(trib));
    const chains = [rc.cells, tc[tc.length - 1] === joined ? tc : [...tc, joined]];
    const bed = new Map<number, number>();
    for (let changed = true; changed; ) {
      changed = false;
      for (const ch of chains) {
        let low = Infinity;
        for (const c of ch) {
          low = Math.min(low, bed.get(c) ?? r.before[c]);
          if (bed.get(c) !== low) {
            if (bed.has(c)) changed = true;
            bed.set(c, low);
          }
        }
      }
    }
    // The river's channel floor at a cell (carveJoint's rule, the test's own reading): over the river's segments whose
    // half-width covers the cell's centre, the least of max(the bed at the segment's upstream vertex, the raster before
    // any carve less the cap); null where no segment covers it.
    const course = courseOf(river);
    const w = river.widthProfile ?? new Int32Array(0);
    const floorAt = (c: number): number | null => {
      const p = { x: g.originX + ((c % g.cols) + 0.5) * g.cellCm, y: g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm };
      let best: number | null = null;
      for (let v = 0; v + 1 < course.length; v += 1) {
        const half = Math.max(w[v], w[v + 1]) * 0.5;
        if (pointSegDist2(p, course[v], course[v + 1]) > half * half) continue;
        const level = Math.max(h[rc.cells[rc.at[v]]], r.before[c] - cap);
        if (best === null || level < best) best = level;
      }
      return best;
    };
    const onRiver = new Set(rc.cells);
    const inside: [number, number, number, number, number][] = [];
    for (const c of tc) {
      if (onRiver.has(c)) continue;
      const floor = floorAt(c);
      if (floor === null) continue;
      // never below the joint bed, never above the raster before any carve
      expect([c, h[c]]).toEqual([c, bed.get(c)]);
      expect(h[c]).toBeLessThanOrEqual(r.before[c]);
      // the step above the receiving channel's floor is at most that channel's cut there (h ≤ the raster before), ≤ the cap
      const step = h[c] - floor;
      const cut = r.before[c] - floor;
      expect(step).toBeLessThanOrEqual(cut);
      expect(cut).toBeLessThanOrEqual(cap);
      inside.push([tc.length - 1 - tc.indexOf(c), h[c], floor, step, cut]);
    }
    // The case the note names: the tributary's last cell, 40 cm above the river's channel floor there.
    expect(inside).toEqual([[0, 724, 684, 40, 40]]);
    expect(nonIncreasing(bedAlong(t, courseOf(river)))).toBe(true);
    expect(nonIncreasing(bedAlong(t, courseOf(trib)))).toBe(true);
  });

  it('the reported deepest cut is read on the joint bed: where the re-level below a confluence is a course’s deepest cut, its maxCarveCm is that cut on the raster, deeper than its own planCarve cut — valley, river 80° / tributary 170° and river 200° / tributary 290°, seed 1 (hardening round S4, N-s3c-3)', () => {
    // The river from 80° lies level along the valley's floor (its own cut 0); the tributary from 170° arrives 262 cm
    // lower, so the river is re-levelled below the confluence and reports 262 cm. From 200° / 290° it is the tributary
    // that is re-levelled by the river's arrival (240 cm; its own cut 0).
    const cases: [number, number, number][] = [
      [8000, 17000, 0],
      [20000, 29000, 1],
    ];
    for (const [riverCdeg, tribCdeg, k] of cases) {
      const r = run(valley, { inflowBearingCdeg: riverCdeg, tributaries: [{ inflowBearingCdeg: tribCdeg }] });
      expect(r.report.rivers.map((o) => [o.kind, o.fits, o.outfall])).toEqual([
        ['river', true, 'frame'],
        ['tributary', true, 'join'],
      ]);
      expectCarveBars(r);
      const course = courseOf(r.bodies[k]);
      const own = planCarve(terrainFrom(SMALL, valley), course, CITY.carveMaxCm).maxCarveCm;
      const reported = r.report.rivers[k].maxCarveCm;
      expect([riverCdeg, reported]).toEqual([riverCdeg, deepestAlong(r.before, r.terrain, course)]);
      expect(reported).toBeGreaterThan(own);
      expect([riverCdeg, own, reported]).toEqual(k === 0 ? [8000, 0, 262] : [20000, 0, 240]);
    }
  });

  it('two courses never cut one cell past carveMaxCm in total, the cap read on the raster before any carve; a tributary whose join would need more is not trenched — it takes F-RIVER’s ladder to a degraded course (hardening round S3, N-s2c-1)', () => {
    // The basin, river from 240°, tributaries from 330° and 150°, seed 2: before the round both tributaries joined and
    // the summed cut of two courses reached 440 cm on one cell (each course's own cut ≤ 400). Joining needs the river
    // re-levelled below its climb out of the basin by more than the cap — so neither joins: each is delivered degraded,
    // cut back clear of the river, and every cell's total cut stays within the cap.
    const r = run(basin, { inflowBearingCdeg: 24000, tributaries: [{ inflowBearingCdeg: 33000 }, { inflowBearingCdeg: 15000 }] }, 2);
    expectCarveBars(r);
    expect(r.report.rivers.map((o) => [o.kind, o.fits, o.outfall, o.corridor])).toEqual([
      ['river', true, 'frame', true],
      ['tributary', false, 'sink', false],
      ['tributary', false, 'sink', false],
    ]);
    expect(r.report.requested.filter((q) => q.feature.startsWith('river.tributary'))).toEqual([
      { feature: 'river.tributary.0', delivered: 'degraded', tier: 4, entity: 'water:tributary:0', cause: 'F-RIVER' },
      { feature: 'river.tributary.1', delivered: 'degraded', tier: 4, entity: 'water:tributary:1', cause: 'F-RIVER' },
    ]);
    // The inlet rung was tried for each before the degraded course (attempts 1 and 2).
    for (const id of ['water:tributary:0', 'water:tributary:1']) {
      expect(r.report.ladderUses.filter((u) => u.entity === id && u.name === 'inlet').map((u) => u.value)).toEqual([1, 2]);
    }
    for (const b of r.bodies.slice(1)) expect(b.flowTo).toBeUndefined();
    r.bodies.forEach((b, k) => {
      expect(r.report.rivers[k].maxCarveCm).toBe(deepestAlong(r.before, r.terrain, courseOf(b)));
    });
  });

  it('a request for river islands or a delta at M0 is reported, never silent (M1, §4b)', () => {
    const r = run(valley, { inflowBearingCdeg: 0, islands: 2, mouth: 'delta' });
    expect(r.report.requested.slice(1)).toEqual([
      { feature: 'river.mouth.delta', delivered: 'degraded', tier: 4, entity: 'water:river:0', cause: 'M1: distributaries (§4b); the estuary widening built' },
      { feature: 'river.islands', delivered: 'omitted', tier: 6, entity: 'water:river:0', cause: 'M1: river islands (§4b)' },
    ]);
  });
});
