// M0-x-04's water mask read by rows (C-0165 (5); C-0552 (1)): `waterMask` walks each L0 face a water body owns once,
// lists its edges by the rows of cells they span and decides a centre from its own row's edges. Its oracle is the
// definition, a `pointLocate` per centre (`maskByLocate`): equal arrays over the registered S1 on the base's reliefs,
// over hand-built water whose every vertex and most of whose sides pass through cell centres, and over star-shaped lakes
// drawn on the half-cell lattice, and over a hand state whose shore bends at a finer vertex. The kernel's `pointLocate` and `faceWalk` are counted through the module the layout
// reads them from: no centre is located, and a face is walked once for the whole grid.
import type { Kernel, LatticePoint, Plat } from '@plat/kernel';
import type { Terrain, WaterBody, WaterSet } from '@plat/model';
import type { TerrainParams, WaterReach } from '@plat/site';
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ pointLocate: 0, faceWalk: 0 }));

vi.mock('@plat/kernel', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@plat/kernel')>();
  return {
    ...orig,
    pointLocate: (...a: Parameters<typeof orig.pointLocate>) => {
      calls.pointLocate += 1;
      return orig.pointLocate(...a);
    },
    faceWalk: (...a: Parameters<typeof orig.faceWalk>) => {
      calls.faceWalk += 1;
      return orig.faceWalk(...a);
    },
  };
});

const { attachIndex, createKernel, createPlat, faceWalk, handleOf, isFaceLive, STAGES, stageText } = await import('@plat/kernel');
const { GROUND_KEY, LAND_CELL, outerRingBatch, reachOf, resourceGrid, terrainParams, WATER_CELL, waterFaces } = await import('@plat/site');
const { tableView } = await import('@plat/tables');
const { baseArena, createRegistry, registerBase, RIVER_BLUEPRINT, run, waterMask } = await import('../../../src/index.js');
const { maskByLocate } = await import('./support.js');
type BaseBlueprint = import('../../../src/index.js').BaseBlueprint;

/** The live L0 faces the bodies of `water` own. */
function ownedFaces(p: Plat, water: WaterSet): number {
  const owners = new Set(water.bodies.map((b) => handleOf(p, b.id)));
  let n = 0;
  for (let f = 0; f < p.slots.face[0].top; f += 1) if (isFaceLive(p, 0, f) && owners.has(p.faces[0].owner[f])) n += 1;
  return n;
}

/** The mask, with what the kernel was asked for it. */
function counted(k: Kernel, terrain: Terrain, params: TerrainParams, water: WaterSet): { mask: Uint8Array | undefined; located: number; walked: number } {
  calls.pointLocate = 0;
  calls.faceWalk = 0;
  const mask = waterMask(k, terrain, params, water);
  return { mask, located: calls.pointLocate, walked: calls.faceWalk };
}

// ---- hand-built water -----------------------------------------------------------------------------------------------------

const FRAME = { widthCm: 50_000, heightCm: 30_000, aspect: 5 / 3, marginShare: 0.5 } as Parameters<typeof reachOf>[0];
const REACH = reachOf(FRAME);
const CELL = 1000;
const COLS = 100;
const ROWS = 60;
/** The raster over the arena (±50 000 × ±30 000): `waterMask` reads its five grid fields; the centres lie at 500 mod 1 000. */
const TERRAIN = { cellCm: CELL, cols: COLS, rows: ROWS, originX: -50_000, originY: -30_000 } as unknown as Terrain;
const PARAMS = { baseGridCm: CELL } as TerrainParams;

type Pt = readonly [number, number];
const pts = (ring: readonly Pt[]): LatticePoint[] => ring.map(([x, y]) => ({ x, y }) as LatticePoint);

/** A body from its rings (the outer one counter-clockwise, then its holes) and a point well inside it. */
function lake(id: string, rings: readonly (readonly Pt[])[], seed: Pt): WaterReach {
  const body = { id, kind: 'lake', face: { owner: id, level: 0 }, shore: { role: 'shore', entity: id }, lifecycle: { existence: 'generated', flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: 0, seq: 0 } } } as unknown as WaterBody;
  return { body, parts: [{ rings: rings.map(pts), seeds: pts([seed]) }] };
}

/** The arena with the bodies in its L0, or null where the kernel refuses a ring. */
function laid(reaches: readonly WaterReach[]): { k: Kernel; water: WaterSet } | null {
  const plat = createPlat(GROUND_KEY, FRAME, { vertices: 4096, edgePairs: 4096, roleRows: 8192 });
  attachIndex(plat, { gridCellCm: [10_000, 5_000, 2_500, 1_200, 600] });
  const k = createKernel(new Map([[GROUND_KEY, plat]]));
  const opts = { key: GROUND_KEY, stage: STAGES.S1, workLimit: 1e9 };
  const ring = outerRingBatch(k, 'terrain:ground', REACH, opts);
  if (!ring.ok) throw new Error(ring.detail);
  const r = waterFaces(reaches, k, { ...opts, sites: [], bridgeIds: [] });
  return r.ok ? { k, water: { bodies: reaches.map((x) => x.body), bridges: [] } } : null;
}

/** The cell of the centre (x, y). */
const cellAt = (x: number, y: number): number => ((y + 30_000 - CELL / 2) / CELL) * COLS + (x + 50_000 - CELL / 2) / CELL;

/** A lake with every kind of side: level, upright, slanted; its island a diamond; every vertex a cell centre. */
const LAKE = lake(
  'water:lake:0',
  [
    [[-20_500, -10_500], [-9500, -10_500], [-9500, 500], [-14_500, 10_500], [-20_500, 4500]],
    [[-15_500, -7500], [-18_500, -4500], [-15_500, -1500], [-12_500, -4500]],
  ],
  [-19_500, -9500],
);
/** A second body along the whole of the lake's east side. */
const BESIDE = lake('water:lake:1', [[[-9500, -10_500], [5500, -10_500], [5500, 500], [-9500, 500]]], [0, -5000]);
/** A body between two rows of centres, and one between two columns, with rows of its own. */
const BETWEEN_ROWS = lake('water:pond:0', [[[20_100, 9600], [23_900, 9600], [23_900, 10_400], [20_100, 10_400]]], [22_000, 10_000]);
const BETWEEN_COLUMNS = lake('water:pond:1', [[[30_600, 5400], [31_400, 5400], [31_400, 8600], [30_600, 8600]]], [31_000, 7000]);

describe('the water mask by rows, on hand-built water', () => {
  const at = laid([LAKE, BESIDE, BETWEEN_ROWS, BETWEEN_COLUMNS]);
  if (at === null) throw new Error('the hand-built water was refused');
  const { k, water } = at;
  const oracle = maskByLocate(k, TERRAIN, PARAMS, water);
  const got = counted(k, TERRAIN, PARAMS, water);

  it('equals the mask a pointLocate per centre gives', () => {
    expect(got.mask).toEqual(oracle);
    expect(got.mask?.filter((v) => v === WATER_CELL).length).toBeGreaterThan(200);
  });

  it('reads each special place as the shore rule says: strictly inside a face is water, on its edges and vertices land', () => {
    const cases: [string, number, number, number][] = [
      ['inside the lake', -19_500, -9500, WATER_CELL],
      ['on a level side', -15_500, -10_500, LAND_CELL],
      ['on an upright side', -20_500, -500, LAND_CELL],
      ['on a slanted side', -10_500, 2500, LAND_CELL],
      ['on the other slanted side', -17_500, 7500, LAND_CELL],
      ['on the lowest corner', -20_500, -10_500, LAND_CELL],
      ['on the top vertex', -14_500, 10_500, LAND_CELL],
      ['level with the top vertex, right of it', -13_500, 10_500, LAND_CELL],
      ['level with the top vertex, left of it', -15_500, 10_500, LAND_CELL],
      ['level with the west vertex, right of it', -19_500, 4500, WATER_CELL],
      ['level with the west vertex, left of it', -21_500, 4500, LAND_CELL],
      ['level with the east vertex, left of it', -10_500, 500, WATER_CELL],
      ['on the island', -15_500, -4500, LAND_CELL],
      ["on the island's shore", -14_500, -6500, LAND_CELL],
      ["on the island's top vertex", -15_500, -1500, LAND_CELL],
      ["level with the island's top vertex, right of it", -14_500, -1500, WATER_CELL],
      ["level with the island's west vertex, left of it", -19_500, -4500, WATER_CELL],
      ["level with the island's east vertex, right of it", -11_500, -4500, WATER_CELL],
      ['on the edge the two bodies share', -9500, -4500, LAND_CELL],
      ['one cell east of it', -8500, -4500, WATER_CELL],
      ['one cell west of it', -10_500, -4500, WATER_CELL],
      ["on the second body's level top side", 500, 500, LAND_CELL],
      ['beside the body between two columns', 30_500, 6500, LAND_CELL],
      ['above the body between two rows', 21_500, 10_500, LAND_CELL],
    ];
    for (const [what, x, y, v] of cases) expect([what, got.mask?.[cellAt(x, y)]]).toEqual([what, v]);
  });

  it('locates no point and walks each water face once for the whole grid', () => {
    expect(ownedFaces(k.plat(GROUND_KEY), water)).toBe(4);
    expect([got.located, got.walked]).toEqual([0, 4]);
  });

  it('a set whose bodies hold no centre is all land; no body at all gives undefined', () => {
    const dry = laid([BETWEEN_ROWS, BETWEEN_COLUMNS]);
    if (dry === null) throw new Error('refused');
    expect(waterMask(dry.k, TERRAIN, PARAMS, dry.water)).toEqual(new Uint8Array(COLS * ROWS).fill(LAND_CELL));
    expect(waterMask(k, TERRAIN, PARAMS, { bodies: [], bridges: [] })).toBeUndefined();
  });

  it('a side of a water face runs straight between its level-0 vertices: a finer vertex on it, off that line, moves no cell', () => {
    // a square lake; a level-1 way ends on its lower side, and that end is moved by hand 30 m out of the side's line
    const at = laid([lake('water:lake:0', [[[-10_500, -5500], [10_500, -5500], [10_500, 9500], [-10_500, 9500]]], [0, 0])]);
    if (at === null) throw new Error('refused');
    const p = at.k.plat(GROUND_KEY);
    const before = waterMask(at.k, TERRAIN, PARAMS, at.water);
    const end = { x: 0, y: -5500 };
    const r = at.k.tx({ key: GROUND_KEY, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 }, stage: STAGES.S4, rederivesFrom: STAGES.S4, workLimit: 1e9 }, (o) => at.k.geom.insertChain(o, pts([[0, -14_500], [end.x, end.y]]), [{ role: 'way', entity: 'way:0' }], 'mandatory'));
    expect(r.ok).toBe(true);
    const owner = handleOf(p, 'water:lake:0');
    const face = Array.from({ length: p.slots.face[0].top }, (_, f) => f).find((f) => isFaceLive(p, 0, f) && p.faces[0].owner[f] === owner);
    if (face === undefined) throw new Error('no lake face');
    const v = faceWalk(p, 0, face as never).flat().map((h) => p.halfEdges.origin[h]).find((u) => p.vertices.x[u] === end.x && p.vertices.y[u] === end.y);
    if (v === undefined) throw new Error('the way does not end on the side');
    expect(p.vertices.level[v]).toBe(1);
    p.vertices.y[v] = -8500;
    const mask = waterMask(at.k, TERRAIN, PARAMS, at.water);
    expect(mask).toEqual(maskByLocate(at.k, TERRAIN, PARAMS, at.water));
    expect(mask).toEqual(before);
    // the centre between the side and the moved vertex, which a ring through that vertex would hold
    expect(mask?.[cellAt(-500, -6500)]).toBe(LAND_CELL);
  });

  it('equals it on star-shaped lakes with an island, every vertex on the half-cell lattice', { timeout: 300_000 }, () => {
    const DIRS: Pt[] = [[2, 0], [2, 1], [1, 1], [1, 2], [0, 2], [-1, 2], [-1, 1], [-2, 1], [-2, 0], [-2, -1], [-1, -1], [-1, -2], [0, -2], [1, -2], [1, -1], [2, -1]];
    let laidOut = 0;
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 8, max: 24 }), { minLength: 16, maxLength: 16 }), fc.array(fc.integer({ min: 1, max: 4 }), { minLength: 16, maxLength: 16 }), fc.integer({ min: 0, max: 1 }), (outer, inner, half) => {
        const c = 500 * half;
        const star = (r: readonly number[]): Pt[] => DIRS.map(([dx, dy], i) => [c + 500 * r[i] * dx, c + 500 * r[i] * dy] as const);
        // the seed lies on the ray of direction (2, 0), between the island and the shore
        const one = laid([lake('water:lake:0', [star(outer), star(inner).reverse()], [c + 1000 * inner[0] + 1500, c])]);
        if (one === null) return;
        laidOut += 1;
        expect(waterMask(one.k, TERRAIN, PARAMS, one.water)).toEqual(maskByLocate(one.k, TERRAIN, PARAMS, one.water));
      }),
      { numRuns: 40 },
    );
    expect(laidOut).toBeGreaterThan(20);
  });
});

// ---- the registered S1 ----------------------------------------------------------------------------------------------------

const SIZE = { ...RIVER_BLUEPRINT.size, areaHa: 900 };
const river = RIVER_BLUEPRINT.site.river ?? {};
const S1_RUNS: [string, BaseBlueprint, number][] = [
  ['the river on plain ground', { ...RIVER_BLUEPRINT, size: SIZE, walledHa: 30 }, 1],
  ['the river with an estuary', { ...RIVER_BLUEPRINT, size: SIZE, walledHa: 30, site: { relief: 'plain', river: { ...river, mouth: 'estuary' } } }, 2],
  ['the river on rolling ground', { ...RIVER_BLUEPRINT, size: SIZE, walledHa: 30, site: { relief: 'rolling', river } }, 1],
  ['the river and a tributary on hilly ground', { ...RIVER_BLUEPRINT, size: SIZE, walledHa: 30, site: { relief: 'hilly', river: { ...river, tributaries: [{ inflowBearingCdeg: 0 }] } as never } }, 3],
];

describe("the water mask by rows, on the registered S1's water", () => {
  for (const [name, bp, seed] of S1_RUNS) {
    it(`${name}, seed ${String(seed)}: the same array, no point located, one walk a face`, { timeout: 900_000 }, () => {
      const registry = createRegistry();
      registerBase(registry);
      const stages = registry.products.get('base')?.stages ?? [];
      stages.splice(stages.findIndex((s) => stageText(s.id) === 'S1') + 1);
      const { model, report } = run(registry, { ...bp, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
      expect(report.bugs).toEqual([]);
      const terrain = model.data.get('terrain') as Terrain;
      const water = model.data.get('water') as WaterSet;
      const params = terrainParams(tableView(), 'CITY');
      expect(water.bodies.length).toBeGreaterThan(0);
      const got = counted(model.kernel, terrain, params, water);
      expect(got.mask).toEqual(maskByLocate(model.kernel, terrain, params, water));
      expect(got.mask?.length).toBe(resourceGrid(terrain, params).cols * resourceGrid(terrain, params).rows);
      expect(got.mask?.includes(WATER_CELL)).toBe(true);
      expect([got.located, got.walked]).toEqual([0, ownedFaces(model.kernel.plat(GROUND_KEY), water)]);
    });
  }
});
