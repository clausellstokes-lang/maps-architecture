// M0-e-03's outfalls with the bodies' cells read by rows (§4.2 S1 (9); C-0229 (9); C-0552 (3)): each body's sides are
// listed once by the rows of the hydrology grid and a cell centre reads its own row's. The oracle is `present` below, the
// same function with `insideRings` over every side for every centre: equal lists over hand-built water whose vertices and
// sides pass through cell centres, over rings drawn on the half-cell lattice, and over the river fixtures. Which body a
// cell belongs to shows in the list only where a land cell drains into it, so each hand-built case is run with every
// cell in turn carrying the largest accumulation, all of them draining one way, for the four ways. The calls of
// `insideRings` are counted through the module outfalls.ts reads its geometry from.
import type { Cm, HydroGrid, Outfall, PointCm, Terrain } from '@plat/model';
import { tableView } from '@plat/tables';
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ insideRings: 0 }));

vi.mock('../../src/water/geometry.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../src/water/geometry.js')>();
  return {
    ...orig,
    insideRings: (...a: Parameters<typeof orig.insideRings>) => {
      calls.insideRings += 1;
      return orig.insideRings(...a);
    },
  };
});

const { cellIndexAt, rasterise } = await import('../../src/hydro/course.js');
const { D8_DX, D8_DY } = await import('../../src/hydro/field.js');
const { centreX, centreY } = await import('../../src/terrain/grid.js');
const { footOn, insideRings, lineOf, lp, nearestOnLine, quot, reachOf } = await import('../../src/water/geometry.js');
const { intoOf, outfalls, splitEstuary, waterParams, waterPolygons } = await import('../../src/water/index.js');
const { GENERATED_AT_0, riverFixture, waterBody } = await import('./support.js');
type WaterReach = import('../../src/water/index.js').WaterReach;
type OutfallOptions = import('../../src/water/index.js').OutfallOptions;
type Reach = OutfallOptions['reach'];
type XY = import('../../src/hydro/course.js').XY;

// ---- the oracle: every centre against every side ------------------------------------------------------------------------

interface Pick {
  cell: number;
  acc: number;
  at: XY;
}

function better(a: Pick | undefined, cell: number, acc: number): boolean {
  return a === undefined || acc > a.acc || (acc === a.acc && cell < a.cell);
}

/** A point rounded to the lattice (`lp`) as the model's `PointCm`, the records' point type. */
function pointCm(q: XY): PointCm {
  return lp(q) as PointCm;
}

/** The bank segments of a reach: its polygon's segments, less those lying on the arena's outer ring. */
function bankSegments(r: WaterReach, reach: Reach): [XY, XY][] {
  const out: [XY, XY][] = [];
  for (const part of r.parts) {
    for (const ring of part.rings) {
      const n = ring.length;
      for (let i = 0; i < n; i += 1) {
        const a = ring[i];
        const b = ring[i + 1 === n ? 0 : i + 1];
        const onSide = (a.x === b.x && Math.abs(a.x) === reach.x) || (a.y === b.y && Math.abs(a.y) === reach.y);
        if (!onSide) out.push([a, b]);
      }
    }
  }
  return out;
}

/** `outfalls` with each cell centre read by `insideRings` against every side of each body, in body order. */
function present(terrain: Terrain, bodies: readonly WaterReach[], opts: OutfallOptions): Outfall[] {
  const g = terrain.hydro;
  const n = g.cols * g.rows;
  if (terrain.flowDir.length !== n || terrain.flowAccum.length !== n) throw new RangeError('outfalls: the terrain carries no hydrology for its grid');
  if (!(opts.stretchCm >= 1)) throw new RangeError(`outfalls: a stretch of ${String(opts.stretchCm)} cm`);
  // the body of each cell (−1: land): by centre inside a polygon, then by the course's cells, in body order
  const bodyOf: number[] = Array.from({ length: n }, () => -1);
  for (let ri = 0; ri < bodies.length; ri += 1) {
    const rings = bodies[ri].parts.flatMap((p) => p.rings);
    for (let j = 0; j < g.rows; j += 1) {
      const y = centreY(g, j);
      for (let i = 0; i < g.cols; i += 1) {
        const c = j * g.cols + i;
        if (bodyOf[c] >= 0) continue;
        if (insideRings(rings, { x: centreX(g, i), y })) bodyOf[c] = ri;
      }
    }
  }
  for (let ri = 0; ri < bodies.length; ri += 1) {
    const course = bodies[ri].body.course ?? [];
    if (course.length === 0) continue;
    for (const c of rasterise(g, course, false).cells) if (bodyOf[c] < 0) bodyOf[c] = ri;
  }
  const banks = bodies.map((r) => bankSegments(r, opts.reach));
  const lines = bodies.map((r) => lineOf(r.body.course ?? []));
  const bankPicks = bodies.map(() => new Map<string, Pick>());
  const framePicks = [new Map<number, Pick>(), new Map<number, Pick>(), new Map<number, Pick>(), new Map<number, Pick>()];
  for (let c = 0, i = 0, j = 0; c < n; c += 1, i = i + 1 === g.cols ? 0 : i + 1, j = i === 0 ? j + 1 : j) {
    if (bodyOf[c] >= 0) continue;
    const k = terrain.flowDir[c];
    if (k > 7) continue;
    const ti = i + D8_DX[k];
    const tj = j + D8_DY[k];
    const centre = { x: centreX(g, i), y: centreY(g, j) };
    const acc = terrain.flowAccum[c];
    if (ti < 0 || tj < 0 || ti >= g.cols || tj >= g.rows) {
      // off the frame edge: E, N, W, S
      const side = ti >= g.cols ? 0 : tj >= g.rows ? 1 : ti < 0 ? 2 : 3;
      const along = side === 0 || side === 2 ? centre.y : centre.x;
      const half = side === 0 || side === 2 ? opts.reach.y : opts.reach.x;
      const pos = Math.min(2 * half, Math.max(0, along + half));
      const stretch = Math.min(Math.floor(quot(pos, opts.stretchCm)), Math.floor(quot(2 * half - 1, opts.stretchCm)));
      const m = framePicks[side];
      if (!better(m.get(stretch), c, acc)) continue;
      const clamp = (v: number, h: number): number => Math.min(h, Math.max(-h, v));
      const at = side === 0 ? { x: opts.reach.x, y: clamp(centre.y, opts.reach.y) } : side === 1 ? { x: clamp(centre.x, opts.reach.x), y: opts.reach.y } : side === 2 ? { x: -opts.reach.x, y: clamp(centre.y, opts.reach.y) } : { x: clamp(centre.x, opts.reach.x), y: -opts.reach.y };
      m.set(stretch, { cell: c, acc, at });
      continue;
    }
    const ri = bodyOf[tj * g.cols + ti];
    if (ri < 0) continue;
    // the bank point: the nearest point of the body's bank to the cell's centre
    let best: XY | null = null;
    let bestD = Infinity;
    for (const [a, b] of banks[ri]) {
      const f = footOn(centre, a, b);
      const dx = f.x - centre.x;
      const dy = f.y - centre.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    if (best === null) continue;
    const at = pointCm(best);
    const near = nearestOnLine(lines[ri], at);
    const side = near.side >= 0 ? 0 : 1;
    const key = `${String(side)}:${String(Math.floor(quot(near.arc, opts.stretchCm)))}`;
    const m = bankPicks[ri];
    if (!better(m.get(key), c, acc)) continue;
    m.set(key, { cell: c, acc, at });
  }
  const out: Outfall[] = [];
  for (let ri = 0; ri < bodies.length; ri += 1) {
    const body = bodies[ri].body;
    const keys = [...bankPicks[ri].keys()].sort((a, b) => {
      const [sa, ka] = a.split(':').map(Number);
      const [sb, kb] = b.split(':').map(Number);
      return sa - sb || ka - kb;
    });
    for (const key of keys) {
      const pk = bankPicks[ri].get(key) as Pick;
      const at = pointCm(pk.at);
      out.push({ into: intoOf(body.kind), water: body.id, at, cell: cellIndexAt(g, at.x, at.y) });
    }
  }
  for (const m of framePicks) {
    const keys = [...m.keys()].sort((a, b) => a - b);
    for (const key of keys) {
      const pk = m.get(key) as Pick;
      const at = pointCm(pk.at);
      out.push({ into: 'frame', water: null, at, cell: cellIndexAt(g, at.x, at.y) });
    }
  }
  return out;
}

// ---- hand-built water ---------------------------------------------------------------------------------------------------

const CELL = 1000;
const COLS = 14;
const ROWS = 12;
/** Cells of 10 m from (−7 000, −6 000): the centres lie at 500 mod 1 000. */
const GRID: HydroGrid = { cellCm: CELL as Cm, cols: COLS, rows: ROWS, originX: -7000 as Cm, originY: -6000 as Cm };
const REACH: Reach = { x: 7000, y: 6000 };
const OPTS: OutfallOptions = { reach: REACH, stretchCm: 1 };
const N = COLS * ROWS;

type Pt = readonly [number, number];
/** A body of the rings given (the even-odd rule reads them together), with no course: its cells are its polygon's alone. */
function reachFrom(id: string, ...rings: Pt[][]): WaterReach {
  return { body: { ...waterBody(id, 'lake', [], 0) }, parts: [{ rings: rings.map((r) => r.map(([x, y]) => ({ x: x as Cm, y: y as Cm }))), seeds: [] }] };
}

/** A terrain over the grid, every cell draining by the D8 code `dir`, the accumulation 1 but `peak`'s 2. */
function terrainOf(dir: number, peak: number): Terrain {
  const flowAccum = new Uint32Array(N).fill(1);
  flowAccum[peak] = 2;
  return {
    id: 'terrain:test', key: { layer: 'ground', part: 0 }, cellCm: 800 as Cm, cols: 1, rows: 1, originX: 0 as Cm, originY: 0 as Cm, datumCm: 0 as Cm,
    heightCm: new Int32Array(1), reliefLimitCm: 1_000_000 as Cm, hydro: GRID, flowDir: new Uint8Array(N).fill(dir), flatRank: new Uint32Array(N), flowAccum,
    outfalls: [], seaLevelCm: 0 as Cm, wind: { bearingCdeg: 0, strength: 0 }, features: [], lifecycle: GENERATED_AT_0,
  };
}

/** Holds `outfalls` against the oracle with every cell in turn the peak, for the four ways; the water's outfalls seen. */
function same(bodies: readonly WaterReach[]): number {
  let seen = 0;
  for (const dir of [0, 2, 4, 6]) {
    for (let c = 0; c < N; c += 1) {
      const t = terrainOf(dir, c);
      const got = outfalls(t, bodies, OPTS);
      expect(got).toEqual(present(t, bodies, OPTS));
      seen += got.filter((o) => o.water !== null).length;
    }
  }
  return seen;
}

/** The body the land cell west of the cell centred at (x, y) drains into, every cell draining east (null: none). */
function receiverOf(bodies: readonly WaterReach[], x: number, y: number): string | null {
  const c = ((y + 6000 - 500) / CELL) * COLS + (x + 7000 - 500) / CELL;
  return outfalls(terrainOf(0, c - 1), bodies, OPTS).find((o) => o.water !== null)?.water ?? null;
}

const SQUARE: Pt[] = [[-3500, -3500], [2500, -3500], [2500, 2500], [-3500, 2500]];
const ISLAND: Pt[] = [[-1500, -1500], [-1500, 500], [500, 500], [500, -1500]];
const DIAMOND: Pt[] = [[-500, -4500], [3500, -500], [-500, 3500], [-4500, -500]];
const HOLE_DIAMOND: Pt[] = [[-500, -2500], [-2500, -500], [-500, 1500], [1500, -500]];

describe("a body's cells by rows give the outfalls the reading of every side gives: hand-built water", () => {
  it('a square whose four sides pass through centres: a centre on a side is land', () => {
    expect(same([reachFrom('water:lake:0', SQUARE)])).toBeGreaterThan(100);
  });

  it('a square with a square hole, a diamond with a diamond hole: every vertex on a centre, centres level with each', () => {
    expect(same([reachFrom('water:lake:0', SQUARE, ISLAND)])).toBeGreaterThan(100);
    expect(same([reachFrom('water:lake:0', DIAMOND, HOLE_DIAMOND)])).toBeGreaterThan(100);
  });

  it('two bodies one over the other: the first in body order holds the cells both cover', () => {
    const small: Pt[] = [[-3700, -900], [900, -900], [900, 900], [-3700, 900]];
    const a = reachFrom('water:lake:0', DIAMOND);
    const b = reachFrom('water:lake:1', small);
    expect(same([a, b])).toBeGreaterThan(100);
    expect(same([b, a])).toBeGreaterThan(100);
    const inner = reachFrom('water:lake:1', [[-1700, -1700], [1700, -1700], [1700, 1700], [-1700, 1700]]);
    const outer = reachFrom('water:lake:0', [[-2700, -2700], [2700, -2700], [2700, 2700], [-2700, 2700]]);
    const under = reachFrom('water:lake:2', [[-2700, -2700], [2700, -2700], [2700, 2700], [-2700, 2700]]);
    expect(same([outer, inner])).toBeGreaterThan(100);
    // two bodies of one polygon: the land beside them drains into the first alone
    expect(receiverOf([outer, under], -2500, 500)).toBe('water:lake:0');
    expect(receiverOf([under, outer], -2500, 500)).toBe('water:lake:2');
  });

  it('a body no centre lies in, one off the grid, one of two parts, and none at all', () => {
    const sliver: Pt[] = [[-3400, 600], [3400, 600], [3400, 1400], [-3400, 1400]];
    const off: Pt[] = [[-9500, 5500], [-7500, 5500], [-7500, 9500], [-9500, 9500]];
    const across: Pt[] = [[-9500, -8500], [-4500, -8500], [-4500, 8500], [-9500, 8500]];
    expect(same([reachFrom('water:lake:0', sliver)])).toBe(0);
    expect(same([reachFrom('water:lake:0', off)])).toBe(0);
    expect(same([])).toBe(0);
    const two = reachFrom('water:lake:0', across);
    two.parts.push(reachFrom('water:lake:0', SQUARE).parts[0]);
    expect(same([two])).toBeGreaterThan(100);
  });

  it('rings drawn on the half-cell lattice, crossing themselves or not', { timeout: 300_000 }, () => {
    const pt = fc.tuple(fc.integer({ min: -14, max: 14 }), fc.integer({ min: -12, max: 12 })).map(([x, y]) => [500 * x, 500 * y] as const);
    fc.assert(
      fc.property(fc.array(pt, { minLength: 3, maxLength: 7 }), fc.array(pt, { minLength: 3, maxLength: 5 }), fc.array(pt, { minLength: 3, maxLength: 4 }), fc.integer({ min: 0, max: N - 1 }), (a, hole, b, peak) => {
        const bodies = [reachFrom('water:lake:0', a, hole), reachFrom('water:lake:1', b)];
        for (const dir of [0, 2, 4, 6]) {
          const t = terrainOf(dir, peak);
          expect(outfalls(t, bodies, OPTS)).toEqual(present(t, bodies, OPTS));
        }
      }),
      { numRuns: 2000 },
    );
  });
});

describe("the river fixtures' outfalls", () => {
  for (const [seed, relief, river] of [
    [1, 'rolling', {}],
    [2, 'rolling', { tributaries: [{}], mouth: 'estuary' }],
    [5, 'hilly', { tributaries: [{}] }],
  ] as const) {
    it(`seed ${String(seed)}, ${relief}: the same list, no centre read against every side`, { timeout: 120_000 }, () => {
      const fx = riverFixture(seed, { relief }, river as never, { areaHa: 400 });
      const reach = reachOf(fx.frame);
      const polys = waterPolygons(splitEstuary(fx.water.bodies, reach, 'mouth' in river ? river.mouth : undefined), reach);
      if (!polys.ok) throw new Error(polys.detail);
      const opts = { reach, stretchCm: waterParams(tableView()).outfallStretchCm };
      const want = present(fx.terrain, polys.value.reaches, opts);
      calls.insideRings = 0;
      const got = outfalls(fx.terrain, polys.value.reaches, opts);
      expect(calls.insideRings).toBe(0);
      expect(got).toEqual(want);
      expect(got.some((o) => o.water !== null)).toBe(true);
    });
  }
});
