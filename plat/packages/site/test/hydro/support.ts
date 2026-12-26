// M0-e-02's test support: small hydrology grids and fields, hand-built terrains over a frame (the raster written
// directly — test code, outside the package's one-door scan), the hand-built S1 context (C-0123's pattern: @plat/site's
// stages are tested under a hand-built StageContext, never through @plat/layout's runner), the river tests' shared
// trace inputs, and the readers and bars the tests use. The oracles stay the tests' own: `reachOf` states §3.2 (9)'s
// reach, `D8_STEPS` the D8 table `drainPath` follows — never the package's `arenaReach` or `D8_DX`/`D8_DY`.
import { CONCERNS, createRng, entityKey, seedKey, STAGES, streamFromKey, type Frame, type Hash128, type Stream } from '@plat/kernel';
import { mintTownRoot, type Cm, type CmArray, type HydroGrid, type PointCm, type StageContext, type Terrain, type WaterBody } from '@plat/model';
import { rungProfile, tableView, type BaseRung, type TableView } from '@plat/tables';
import { expect } from 'vitest';
import { baseTerrain, buildTerrain, flatTerrain, GROUND_KEY, hydroGridOver, siteFrame, terrainParams, TOWN_ROOT, type SiteEnv, type SiteRequest } from '../../src/terrain/index.js';
import {
  fieldOf,
  hydroParams,
  hydrology,
  inletOf,
  rasterGeom,
  rasterise,
  runRivers,
  traceRiver,
  type HydroField,
  type HydroParams,
  type HydrologyRun,
  type Inlet,
  type RiverBlueprint,
  type RiverReport,
  type RiverRequest,
  type RiverTrace,
  type TraceOptions,
  type XY,
} from '../../src/hydro/index.js';
import { waterPolygons } from '../../src/water/index.js';
import { SMALL } from './fixtures.js';

export const TABLES: TableView = tableView();

/** CITY's hydrology parameters (the river tests' rung). */
export const CITY: HydroParams = hydroParams(TABLES, 'CITY');

/** A hydrology grid of `cols × rows` cells of `cellCm` from (originX, originY). */
export function gridOf(cols: number, rows: number, cellCm = 2500, originX = 0, originY = 0): HydroGrid {
  return { cellCm: cellCm as HydroGrid['cellCm'], cols, rows, originX: originX as HydroGrid['originX'], originY: originY as HydroGrid['originY'] };
}

/** A field over grid `g` whose cell (column i, row j) holds `h(i, j)` cm. */
export function fieldOver(g: HydroGrid, h: (i: number, j: number) => number): HydroField {
  return fieldOf(g, Array.from({ length: g.cols * g.rows }, (_, c) => h(c % g.cols, Math.floor(c / g.cols))));
}

/** A field over a heights function of (column, row) on `gridOf(cols, rows, cellCm)`. */
export function fieldFrom(cols: number, rows: number, h: (i: number, j: number) => number, cellCm = 2500): HydroField {
  return fieldOver(gridOf(cols, rows, cellCm), h);
}

/** The test-side D8 table (E, NE, N, NW, W, SW, S, SE; +1 north): the oracle's own, never `D8_DX`/`D8_DY` from src. */
export const D8_STEPS: { readonly dx: readonly number[]; readonly dy: readonly number[] } = Object.freeze({
  dx: Object.freeze([1, 1, 0, -1, -1, -1, 0, 1]),
  dy: Object.freeze([0, 1, 1, 1, 0, -1, -1, -1]),
});

/** The town root's entity key for `seed`. */
export function townKey(seed: number): Hash128 {
  return entityKey(seedKey(seed), [0, 0], { layer: 'ground', part: 0 });
}

/** A hand-built S1 context over `seed` at `rung` (the terrain item's pattern), recording each stream request. */
export function siteContext(seed: number, rung: BaseRung = 'CITY', epoch = 0): StageContext<SiteEnv> & { requests: { concern: number; entity: number; attempt: number }[] } {
  const rng = createRng();
  const keys = new Map<number, Hash128>([[TOWN_ROOT, townKey(seed)]]);
  const requests: { concern: number; entity: number; attempt: number }[] = [];
  return {
    doc: undefined,
    plats: {},
    tables: TABLES,
    rung: rungProfile(rung),
    report: undefined,
    epoch,
    requests,
    stream(concern, entity, opts) {
      requests.push({ concern, entity, attempt: opts.attempt });
      const k = keys.get(entity);
      if (k === undefined) throw new Error(`no entity key for handle ${String(entity)}`);
      return rng.stream(k, STAGES.S1, concern, opts);
    },
    streamOpts(_concern, _entity, attempt = 0) {
      return { reroll: 0, attempt, epoch, salt: 0 };
    },
  };
}

/** The frame of a blueprint size at `rung`. */
export function frameOf(size: RiverBlueprint['size'], rung: BaseRung = 'CITY'): Frame {
  const f = siteFrame(size, rungProfile(rung), TABLES);
  if (!f.ok) throw new Error(f.detail);
  return f.value;
}

/**
 * A terrain over the frame of `size` at `rung` whose raster holds `heightM(x, y)` (metres, arena cm coordinates) at
 * each cell centre, rounded to the centimetre.
 */
export function terrainFrom(size: RiverBlueprint['size'], heightM: (x: number, y: number) => number, rung: BaseRung = 'CITY'): Terrain {
  const f = frameOf(size, rung);
  const made = flatTerrain({ id: 'terrain:test', key: GROUND_KEY, frame: f, params: terrainParams(TABLES, rung), epoch: 0 }, 0, 0);
  if (!made.ok) throw new Error(made.detail);
  const t = made.value;
  for (let j = 0; j < t.rows; j += 1) {
    const y = t.originY + (j + 0.5) * t.cellCm;
    for (let i = 0; i < t.cols; i += 1) {
      const x = t.originX + (i + 0.5) * t.cellCm;
      t.heightCm[j * t.cols + i] = Math.round(heightM(x, y) * 100);
    }
  }
  return t;
}

/** The 60 m relief fixture: S0's rolling class (amplitude 60 m). */
export const RELIEF_60: SiteRequest = { relief: 'rolling' };
/** The 3 000 m relief fixture: a hill-acropolis site, a 3 000 m hill under the town's centre on hilly ground. */
export const RELIEF_3000: SiteRequest = { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0 as Cm, y: 0 as Cm }, radiusM: 1200, heightM: 3000 }] };

/** The terrain S1 (1) builds for `request` over the default frame at `rung`, its draws from `key`. */
export function terrainOf(rung: BaseRung, request: SiteRequest, key: number): Terrain {
  const f = siteFrame({}, rungProfile(rung), TABLES);
  if (!f.ok) throw new Error(f.detail);
  const r = buildTerrain({ id: 'terrain:relief', key: GROUND_KEY, frame: f.value, params: terrainParams(TABLES, rung), epoch: 0 }, request, streamFromKey([key, 0, 0, 0]));
  if (!r.ok) throw new Error(r.detail);
  return r.value;
}

/** A copy of a terrain's raster (to compare before and after a carve). */
export function heightsOf(t: Terrain): Int32Array {
  return Int32Array.from(t.heightCm);
}

/** The arena's half-extent of a frame. */
export function reachOf(f: Frame): { x: number; y: number } {
  return { x: Math.ceil(f.widthCm * (0.5 + f.marginShare)), y: Math.ceil(f.heightCm * (0.5 + f.marginShare)) };
}

/** A water body's course as plain points. */
export function courseOf(b: WaterBody): XY[] {
  return (b.course ?? []).map((p) => ({ x: p.x, y: p.y }));
}

/** The hydrology of `terrain` at CITY's cell and lake threshold, on `grid` (default: CITY's grid over its raster). */
export function cityHydrology(terrain: Terrain, grid?: HydroGrid): HydrologyRun {
  return hydrology(terrain, grid ?? hydroGridOver(rasterGeom(terrain), CITY.hydroCellCm), CITY.lakeThresholdCm);
}

/** The inlet at the north edge's middle cell of `grid`, arriving on the arena's north edge above the centre. */
export function northInlet(grid: HydroGrid, reach: { x: number; y: number }): Inlet {
  return { cell: (grid.rows - 1) * grid.cols + (grid.cols >> 1), at: { x: 0, y: reach.y } };
}

/** A trace's options on `terrain` at the rung `params` (CITY), the self-touch clearance given, over SMALL's arena. */
export function traceOpts(terrain: Terrain, clearanceCm: number, params: HydroParams = CITY, reach = reachOf(frameOf(SMALL))): TraceOptions {
  return { terrain, carveMaxCm: params.carveMaxCm, spacingCm: params.controlSpacingCm, clearanceCm, reach };
}

/**
 * The carve bars (§4.2 S1 (3)): no raster cell raised and none lowered past `carveMaxCm` from `before`; the bed under
 * every body's course never rises; and no river's reported deepest cut (`rivers`) passes the cap.
 */
export function carveBars(before: Int32Array, after: Terrain, bodies: readonly WaterBody[], carveMaxCm: number, rivers: readonly { maxCarveCm: number }[] = []): void {
  let deepest = 0;
  for (let c = 0; c < before.length; c += 1) {
    const cut = before[c] - after.heightCm[c];
    expect(cut).toBeGreaterThanOrEqual(0);
    if (cut > deepest) deepest = cut;
  }
  expect(deepest).toBeLessThanOrEqual(carveMaxCm);
  for (const r of rivers) expect(r.maxCarveCm).toBeLessThanOrEqual(carveMaxCm);
  for (const b of bodies) {
    const bed = bedAlong(after, courseOf(b));
    expect(bed.length).toBeGreaterThan(1);
    expect(nonIncreasing(bed)).toBe(true);
  }
}

/** The raster heights under a course, in course order (the bed the carve laid: the loop-erased raster path). */
export function bedAlong(t: Terrain, course: readonly XY[]): number[] {
  const g = { cellCm: t.cellCm, cols: t.cols, rows: t.rows, originX: t.originX, originY: t.originY };
  return rasterise(g, course, true).cells.map((c) => t.heightCm[c]);
}

/**
 * The joined cell of a joining course (hardening round S3, N-s2c-1), the test's own reading: the raster cell, on the
 * loop-erased path of one of the `receivers`' courses, whose centre lies nearest the joining course's last point (the
 * first met on a tie, the receivers in order).
 */
export function joinedCellOf(t: Terrain, receivers: readonly WaterBody[], course: readonly XY[]): number {
  const g = { cellCm: t.cellCm, cols: t.cols, rows: t.rows, originX: t.originX, originY: t.originY };
  const end = course[course.length - 1];
  let best = -1;
  let bestD = Infinity;
  for (const b of receivers) {
    for (const c of rasterise(g, courseOf(b), true).cells) {
      const x = g.originX + ((c % g.cols) + 0.5) * g.cellCm - end.x;
      const y = g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm - end.y;
      if (x * x + y * y < bestD) {
        bestD = x * x + y * y;
        best = c;
      }
    }
  }
  return best;
}

/** The deepest cut along a course on the raster (`before` less the carved heights under its loop-erased path). */
export function deepestAlong(before: Int32Array, t: Terrain, course: readonly XY[]): number {
  const g = { cellCm: t.cellCm, cols: t.cols, rows: t.rows, originX: t.originX, originY: t.originY };
  let deepest = 0;
  for (const c of rasterise(g, course, true).cells) if (before[c] - t.heightCm[c] > deepest) deepest = before[c] - t.heightCm[c];
  return deepest;
}

/** Whether a sequence never rises. */
export function nonIncreasing(v: readonly number[]): boolean {
  for (let k = 1; k < v.length; k += 1) if (v[k] > v[k - 1]) return false;
  return true;
}

/** Follows D8 from cell c to where it leaves the grid; the path, or null on a cycle or a cell with no direction. */
export function drainPath(field: { grid: HydroGrid; flowDir: Uint8Array }, c: number): number[] | null {
  const g = field.grid;
  const path = [c];
  const seen = new Set<number>([c]);
  let cur = c;
  for (;;) {
    const k = field.flowDir[cur];
    if (k > 7) return null;
    const i = (cur % g.cols) + D8_STEPS.dx[k];
    const j = Math.floor(cur / g.cols) + D8_STEPS.dy[k];
    if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) return path;
    cur = j * g.cols + i;
    if (seen.has(cur)) return null;
    seen.add(cur);
    path.push(cur);
  }
}

/** A blueprint with a river request over `size`. */
export function riverBp(size: RiverBlueprint['size'], river: RiverBlueprint['site']['river']): RiverBlueprint {
  return { size, site: { river } };
}

/** A whole town's ground (hardening round S7, Q400): the river town, and the river on the two reliefs, `c` with R12-5's coarser cells. */
export type TownKind = 'river' | 'relief-60' | 'relief-60c' | 'relief-3000' | 'relief-3000c';
/** The town's river: from the west, no mouth (layout's RIVER_BLUEPRINT, restated: a test of @plat/site imports no layout). */
export const TOWN_RIVER: RiverRequest = { inflowBearingCdeg: 27_000, mouth: 'none' };

/** The S1 context of the town of `seed`: `siteContext` with the town root's minted key, by which the runner draws. */
export function townContext(seed: number): StageContext<SiteEnv> {
  const rng = createRng();
  const key = mintTownRoot(seedKey(seed)).entityKey as Hash128;
  return {
    ...siteContext(seed),
    stream(concern, entity, opts) {
      if (entity !== TOWN_ROOT) throw new Error(`no entity key for handle ${String(entity)}`);
      return rng.stream(key, STAGES.S1, concern, opts);
    },
  };
}

/** A town's river as S1 (3) delivers it, and what it was made from. */
export interface TownRiver {
  /** The ground before the river, and as `runRivers` leaves it. */
  before: Terrain;
  after: Terrain;
  body: WaterBody;
  report: RiverReport;
  /** The hydrology before the river (its field, as the traces read it) and the cell it runs on. */
  hyd: HydrologyRun;
  cellCm: number;
  /** The delivered attempt's inlet, its draws and its trace, made again by the test: the course before any easing. */
  inlet: Inlet;
  opts: TraceOptions;
  trace: RiverTrace;
  /** That attempt's stream from the trace's first draw on, a new one at every call. */
  stream(): Stream;
}

const townRivers = new Map<string, TownRiver>();
/** The river of a whole town (one run a town and file; read, never write). */
export function townRiver(kind: TownKind, seed: number): TownRiver {
  const name = `${kind} ${String(seed)}`;
  const had = townRivers.get(name);
  if (had !== undefined) return had;
  const size: RiverBlueprint['size'] = { rung: 'CITY', aspect: 1 };
  const relief: SiteRequest = kind === 'river' ? { relief: 'plain' } : kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000;
  const hydroCoarsen = kind.endsWith('c');
  const ctx = townContext(seed);
  const made = baseTerrain.terrain({ size, site: { ...relief, river: TOWN_RIVER } } as never, ctx, null as never);
  if (!made.ok) throw new Error(made.detail);
  const after = made.value;
  const before: Terrain = { ...after, heightCm: heightsOf(after), hydro: { ...after.hydro } };
  const r = runRivers({ size, site: { river: TOWN_RIVER } }, after, { bodies: [], bridges: [] }, ctx, { hydroCoarsen });
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  const cellCm = hydroCoarsen ? CITY.hydroCoarseCellCm : CITY.hydroCellCm;
  const hyd = cityHydrology(before, hydroGridOver(rasterGeom(before), cellCm));
  const f = frameOf(size);
  const reach = reachOf(f);
  const concern = CONCERNS['water.river'];
  const attempt = r.value.report.rivers[0].attempt;
  const stream = (): { shift: number | null; left: Stream } => {
    // A context of its own: a second ask for one stream goes on where the first stopped.
    const own = townContext(seed);
    const s = own.stream(concern, TOWN_ROOT, own.streamOpts(concern, TOWN_ROOT, attempt));
    return { shift: attempt > 0 ? s.float01() : null, left: s };
  };
  const s = stream();
  const { inlet } = inletOf(hyd.field, reach, { x: f.widthCm / 2, y: f.heightCm / 2 }, TOWN_RIVER.inflowBearingCdeg, s.shift, -1, CITY.carveMaxCm);
  const opts: TraceOptions = { ...traceOpts(before, CITY.riverBandCm[0], CITY, reach), sees: onMap(f) };
  const out: TownRiver = { before, after, body: r.value.water.bodies[0], report: r.value.report, hyd, cellCm, inlet, opts, trace: traceRiver(hyd.field, inlet, s.left, opts), stream: () => stream().left };
  townRivers.set(name, out);
  return out;
}

/** Whether a point lies inside the frame: on the map. */
export function onMap(f: Frame): (p: XY) => boolean {
  return (p) => Math.abs(p.x) <= f.widthCm / 2 && Math.abs(p.y) <= f.heightCm / 2;
}

/** A river's body over a course and its widths, as S1 (8) reads one. */
export function riverBody(course: readonly XY[], widths: readonly number[]): WaterBody {
  const id = 'water:river:0' as WaterBody['id'];
  return {
    id,
    kind: 'river',
    face: { owner: id, level: 0 },
    shore: { role: 'shore', entity: id },
    course: course.map((p) => ({ x: p.x as Cm, y: p.y as Cm }) as PointCm),
    widthProfile: Int32Array.from(widths) as CmArray,
    lifecycle: { bornEpoch: 0, bornReason: 'generated' } as unknown as WaterBody['lifecycle'],
  };
}

/** The outer rings of a river's water as S1 (8) draws it over the arena: its banks, and the arena's edge where it leaves. */
export function drawnRings(body: WaterBody, reach: { x: number; y: number }): XY[][] {
  const p = waterPolygons([body], reach);
  if (!p.ok) throw new Error(p.detail);
  return p.value.reaches.flatMap((r) => r.parts.map((part) => part.rings[0].map((q) => ({ x: q.x, y: q.y }))));
}

/** A ring's points every `stepCm`, with the point `armCm` before and after each along it. */
function* ringReads(ring: readonly XY[], stepCm: number, armCm: number): Generator<{ a: XY; p: XY; b: XY }> {
  const closed = [...ring, ring[0]];
  const arcs = [0];
  for (let i = 1; i < closed.length; i += 1) arcs.push(arcs[i - 1] + Math.hypot(closed[i].x - closed[i - 1].x, closed[i].y - closed[i - 1].y));
  const total = arcs[arcs.length - 1];
  const at = (s: number): XY => {
    const u = ((s % total) + total) % total;
    let lo = 0;
    let hi = arcs.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (arcs[m] <= u) lo = m;
      else hi = m;
    }
    const t = arcs[hi] > arcs[lo] ? (u - arcs[lo]) / (arcs[hi] - arcs[lo]) : 0;
    return { x: closed[lo].x + (closed[hi].x - closed[lo].x) * t, y: closed[lo].y + (closed[hi].y - closed[lo].y) * t };
  };
  for (let s = 0; s < total; s += stepCm) yield { a: at(s - armCm), p: at(s), b: at(s + armCm) };
}

/** How far a turn at p from a to b goes, in degrees (0 straight on, 180 back). */
export function turnDeg(a: XY, p: XY, b: XY): number {
  const ux = p.x - a.x;
  const uy = p.y - a.y;
  const wx = b.x - p.x;
  const wy = b.y - p.y;
  return Math.abs((Math.atan2(ux * wy - uy * wx, ux * wx + uy * wy) * 180) / Math.PI);
}

/**
 * The places where a drawn bank bends to a point (Q400 (a), the test's own reading, on the water itself): turns of over 90
 * degrees over arms of 30 m, read every 4 m, `insideCm` or more inside the map; of turns within 30 m the sharpest.
 */
export function bankCorners(rings: readonly (readonly XY[])[], half: number, insideCm = 6000): { x: number; y: number; deg: number }[] {
  const hits: { x: number; y: number; deg: number }[] = [];
  for (const ring of rings) {
    for (const { a, p, b } of ringReads(ring, 400, 3000)) {
      if (Math.max(Math.abs(p.x), Math.abs(p.y)) > half - insideCm) continue;
      const deg = turnDeg(a, p, b);
      if (deg > 90) hits.push({ x: p.x, y: p.y, deg });
    }
  }
  hits.sort((p, q) => q.deg - p.deg);
  const out: typeof hits = [];
  for (const h of hits) if (!out.some((o) => Math.hypot(o.x - h.x, o.y - h.y) < 3000)) out.push(h);
  return out;
}

/** The share of a drawn bank, 60 m or more inside the map, that runs within 3 degrees of one of the eight directions (Q400 (c)). */
export function eightWays(rings: readonly (readonly XY[])[], half: number): number {
  let all = 0;
  let straight = 0;
  for (const ring of rings) {
    for (const { p, b } of ringReads(ring, 400, 400)) {
      if (Math.max(Math.abs(p.x), Math.abs(p.y)) > half - 6000) continue;
      const off = ((((Math.atan2(b.y - p.y, b.x - p.x) * 180) / Math.PI) % 45) + 45) % 45;
      all += 1;
      if (Math.min(off, 45 - off) <= 3) straight += 1;
    }
  }
  return straight / all;
}

/**
 * Whether a course's control points are knots of the line through `centres` (Q400 (c)): the first the inlet and the last the
 * line's end, each other one within `boundCm` (half the control spacing, GEO-36) of a cell's centre of the line, in the
 * line's order, no centre twice. Also how many of them stand on their centre itself.
 */
export function knotsOfLine(controls: readonly XY[], inlet: XY, centres: readonly XY[], end: XY, boundCm: number): { ordered: boolean; onCentre: number } {
  const same = (a: XY, b: XY): boolean => a.x === b.x && a.y === b.y;
  let q = 0;
  let onCentre = 0;
  let ordered = same(controls[0], inlet) && same(controls[controls.length - 1], end);
  for (const k of controls.slice(1, -1)) {
    q += 1;
    while (q < centres.length && Math.hypot(centres[q].x - k.x, centres[q].y - k.y) > boundCm) q += 1;
    if (q >= centres.length) ordered = false;
    if (centres.some((c) => same(c, k))) onCentre += 1;
  }
  return { ordered, onCentre };
}
