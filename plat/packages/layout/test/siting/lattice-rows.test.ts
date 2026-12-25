// M0-c-01's lattice edges read by rows (§4.3; C-0552 (2)): `buildLattice` lists the sides of every water face and
// reservation by rows of height once, and an edge reads the sides of its own rows. The oracle is the reading of every
// side: the edge loop with `presentCost` below, whose tests on a ring are geom.ts's `segmentMeetsRing` behind the ring's
// box. Every weight and length, the passable nodes, the attach nodes that rest on them and `minCostPerCm` are equal, over
// the item's fixtures, over hand-laid shores and over rings drawn through the lattice's own nodes. The side tests are
// counted through the module lattice.ts reads them from, the sides visited by the reads of the rings' own vertices.
import type { LatticePoint } from '@plat/kernel';
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ segmentsMeet: 0 }));

vi.mock('../../src/siting/geom.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../src/siting/geom.js')>();
  return {
    ...orig,
    segmentsMeet: (...a: Parameters<typeof orig.segmentsMeet>) => {
      calls.segmentsMeet += 1;
      return orig.segmentsMeet(...a);
    },
  };
});

const { stageText } = await import('@plat/kernel');
const { terrainSampler } = await import('@plat/site');
const { baseArena, buildLattice, createRegistry, flatFixture, registerBase, RIVER_BLUEPRINT, run, s3Slice, siteCosts } = await import('../../src/index.js');
const { distToSegment, insideRing, quot, segmentMeetsRing } = await import('../../src/siting/geom.js');
const { boxOf, COS30 } = await import('../../src/siting/lattice.js');
const { EVEN, P, sliceOf, smallSite, unlaid } = await import('./support.js');
type Costs = import('../../src/index.js').Costs;
type Lattice = import('../../src/index.js').Lattice;
type Site = import('../../src/index.js').Site;
type WaterPlan = import('../../src/index.js').WaterPlan;
type S3Slice = import('../../src/index.js').S3Slice;
type PlannedReservation = Costs['reservations'][number];
type XY = import('../../src/siting/geom.js').XY;

// ---- the oracle: every side of every ring ---------------------------------------------------------------------------------

function boxMeets(box: readonly number[], a: XY, b: XY): boolean {
  return !(Math.max(a.x, b.x) < box[0] || Math.min(a.x, b.x) > box[2] || Math.max(a.y, b.y) < box[1] || Math.min(a.y, b.y) > box[3]);
}

function alongDeck(costs: Costs, a: XY, b: XY, spacingCm: number): boolean {
  for (const d of costs.water.decks) {
    if (distToSegment(a, d.a, d.b) > spacingCm || distToSegment(b, d.a, d.b) > spacingCm) continue;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const dx = d.b.x - d.a.x;
    const dy = d.b.y - d.a.y;
    const dot = Math.abs(ex * dx + ey * dy);
    if (dot >= COS30 * Math.sqrt(ex * ex + ey * ey) * Math.sqrt(dx * dx + dy * dy)) return true;
  }
  return false;
}

/** §4.3's edge cost, each ring read side by side behind its box. */
function presentCost(costs: Costs, a: XY, b: XY, ha: number, hb: number, spacingCm: number, boxes?: { water: number[][]; reserved: number[][] }): number {
  const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  const slope = quot(Math.abs(hb - ha), len, 'length', 'edge slope');
  let cost = len * (1 + costs.kSlope * slope * slope);
  for (let r = 0; r < costs.reservations.length; r += 1) {
    if (boxes !== undefined && !boxMeets(boxes.reserved[r], a, b)) continue;
    if (segmentMeetsRing(costs.reservations[r].ring, a, b)) return Infinity;
  }
  let wet = false;
  for (let w = 0; w < costs.water.faces.length && !wet; w += 1) {
    if (boxes !== undefined && !boxMeets(boxes.water[w], a, b)) continue;
    if (segmentMeetsRing(costs.water.faces[w], a, b)) wet = true;
  }
  if (wet) {
    if (!alongDeck(costs, a, b, spacingCm)) return Infinity;
    cost *= costs.deckPenalty;
  }
  return cost;
}

interface Edges {
  weights: number[];
  lengths: number[];
  passable: number[];
  attachNodes: number[][];
  minCostPerCm: number;
}

/** The edge loop of `buildLattice` over the points and the stored costs of `L`, with `presentCost`. */
function present(site: Site, L: Lattice): Edges {
  const { costs, points } = L;
  const sampler = terrainSampler(site.terrain, site.tables.table('terrain').num('settings', 'slopeQueryM') * 100);
  const heights = points.map((p) => sampler.heightAt(p));
  const boxes = { water: costs.water.faces.map(boxOf), reserved: costs.reservations.map((r) => boxOf(r.ring)) };
  const out: Edges = { weights: [], lengths: [], passable: points.map(() => 0), attachNodes: [], minCostPerCm: 0 };
  let minCostPerCm = Infinity;
  for (let i = 0; i < points.length; i += 1) {
    for (let d = 0; d < 6; d += 1) {
      const j = L.adjacency[6 * i + d];
      if (j === -1) continue;
      const a = points[i];
      const b = points[j];
      const w = presentCost(costs, a, b, heights[i], heights[j], L.spacingCm, boxes);
      const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
      out.weights.push(w);
      out.lengths.push(len);
      if (w < Infinity) {
        out.passable[i] = 1;
        const per = quot(w, len, 'length', 'cost per cm');
        if (per < minCostPerCm) minCostPerCm = per;
      }
    }
  }
  out.minCostPerCm = minCostPerCm < Infinity ? minCostPerCm : 0;
  // each attach point's node: the nearest passable one off the reservation, ties by index
  out.attachNodes = costs.reservations.map((r) =>
    r.attach.map((q) => {
      let best = -1;
      let bestD = Infinity;
      points.forEach((p, i) => {
        const at = (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y);
        if (at < bestD && out.passable[i] === 1 && !insideRing(r.ring, p, true)) {
          best = i;
          bestD = at;
        }
      });
      return best;
    }),
  );
  return out;
}

function edgesOf(L: Lattice): Edges {
  const passable = L.points.map((_, i) => (L.graph.weights.subarray(L.graph.offsets[i], L.graph.offsets[i + 1]).some((w) => w < Infinity) ? 1 : 0));
  return { weights: [...L.graph.weights], lengths: [...L.length], passable, attachNodes: L.attachNodes, minCostPerCm: L.minCostPerCm };
}

/** Builds the lattice and holds it against the oracle; the lattice, for what else a case reads off it. */
function same(site: Site, costs: Costs): Lattice {
  const L = buildLattice(site, costs);
  expect(edgesOf(L)).toEqual(present(site, L));
  return L;
}

/** The weight of the edge from node i to node j. */
function weight(L: Lattice, i: number, j: number): number {
  for (let e = L.graph.offsets[i]; e < L.graph.offsets[i + 1]; e += 1) if (L.graph.targets[e] === j) return L.graph.weights[e];
  throw new Error(`no edge ${String(i)} – ${String(j)}`);
}

// ---- the item's fixtures --------------------------------------------------------------------------------------------------

const RIVER_BAND = [P(-2000, -60_000), P(2000, -60_000), P(2000, 60_000), P(-2000, 60_000)];
const NORTH_BAND = [P(-60_000, 20_000), P(60_000, 20_000), P(60_000, 24_000), P(-60_000, 24_000)];

describe("the lattice's edges by rows equal the reading of every side: the item's fixtures", () => {
  it('the flat fixture with its plaza (a reservation inside the frame)', () => {
    const s = s3Slice(flatFixture(1, { tables: EVEN }));
    const L = unlaid(s);
    expect(L.costs.reservations.length).toBeGreaterThan(0);
    expect(edgesOf(L)).toEqual(present(s.site, L));
  });

  it('the river band with its deck, at both penalties; the band wholly north of the nucleus', () => {
    const cases: [WaterPlan, number][] = [
      [{ faces: [RIVER_BAND], decks: [{ id: 'bridge:0', a: P(-2000, 1000), b: P(2000, 1000) }] }, 1],
      [{ faces: [RIVER_BAND], decks: [{ id: 'bridge:0', a: P(-2000, 1000), b: P(2000, 1000) }] }, 2.5],
      [{ faces: [NORTH_BAND], decks: [{ id: 'bridge:0', a: P(1000, 20_000), b: P(1000, 24_000) }] }, 1],
    ];
    for (const [water, deckPenalty] of cases) {
      const site = smallSite(9, { frameAreaHa: 100, water, tables: EVEN });
      const L = same(site, { ...siteCosts(site), deckPenalty });
      expect(L.graph.weights.some((w) => w === Infinity)).toBe(true);
    }
  });

  it('a tilted plane under the river band: the slope term on every dry edge', () => {
    const site = smallSite(2, { frameAreaHa: 25, water: { faces: [RIVER_BAND], decks: [] }, tables: EVEN });
    const t = site.terrain;
    for (let j = 0; j < t.rows; j += 1) for (let i = 0; i < t.cols; i += 1) t.heightCm[j * t.cols + i] = Math.round(0.05 * (t.originX + (i + 0.5) * t.cellCm));
    expect(same(site, siteCosts(site)).minCostPerCm).toBeGreaterThan(1);
  });
});

// ---- hand-laid shores -----------------------------------------------------------------------------------------------------

/** A 500 m square site; its lattice's nodes do not depend on its water. */
const small = (water: WaterPlan): Site => smallSite(9, { frameAreaHa: 25, water, tables: EVEN });
const DRY_SITE = small({ faces: [], decks: [] });
const DRY = buildLattice(DRY_SITE, siteCosts(DRY_SITE));
const NODES = DRY.points;
/** The node nearest (x, y). */
function nodeNear(x: number, y: number): number {
  let best = 0;
  NODES.forEach((p, i) => {
    if ((p.x - x) ** 2 + (p.y - y) ** 2 < (NODES[best].x - x) ** 2 + (NODES[best].y - y) ** 2) best = i;
  });
  return best;
}
const neighbours = (i: number): number[] => [...DRY.adjacency.subarray(6 * i, 6 * i + 6)].filter((j) => j !== -1);

describe("the lattice's edges by rows equal the reading of every side: hand-laid shores", () => {
  const wet = (...faces: LatticePoint[][]): Lattice => {
    const site = small({ faces, decks: [] });
    const L = same(site, siteCosts(site));
    expect(L.points).toEqual(NODES);
    return L;
  };

  it('a shore of two level sides nearer to each other than an edge is long, each longer than ten edges', () => {
    // no node lies between the sides: the edges across are seen by the two level sides alone
    const y = 4200;
    const L = wet([P(-20_000, y), P(20_000, y), P(20_000, y + 60), P(-20_000, y + 60)]);
    const across = NODES.flatMap((p, i) => neighbours(i).filter((j) => p.y < y && NODES[j].y > y + 60 && Math.max(Math.abs(p.x), Math.abs(NODES[j].x)) < 19_000).map((j) => [i, j] as const));
    expect(across.length).toBeGreaterThan(10);
    for (const [i, j] of across) expect([weight(L, i, j), weight(L, j, i)]).toEqual([Infinity, Infinity]);
  });

  it('a narrow arm just above a row line: the edges across it reach it in their upper row alone', () => {
    // the rows are one spacing high from the ring's lowest vertex; the arm starts 20 cm into the seventh
    const low = -12_000;
    const y = low + 6 * DRY.spacingCm + 20;
    const L = wet([P(-20_000, low), P(-19_000, low), P(-19_000, y), P(20_000, y), P(20_000, y + 60), P(-20_000, y + 60)]);
    const across = NODES.flatMap((p, i) => neighbours(i).filter((j) => p.y < y - 20 && NODES[j].y > y + 60 && Math.max(Math.abs(p.x), Math.abs(NODES[j].x)) < 18_000).map((j) => [i, j] as const));
    expect(across.length).toBeGreaterThan(10);
    for (const [i, j] of across) expect([weight(L, i, j), weight(L, j, i)]).toEqual([Infinity, Infinity]);
  });

  it('a spike narrower than an edge, upright and slanted, off a wide shore', () => {
    const body = [P(-20_000, -22_000), P(20_000, -22_000), P(20_000, -15_000), P(300, -15_000), P(200, 9000), P(100, -15_000), P(-3000, -15_000), P(-9000, 2000), P(-3200, -15_000), P(-20_000, -15_000)];
    const L = wet(body);
    expect(NODES.filter((p, i) => p.y > -14_000 && L.graph.weights.subarray(L.graph.offsets[i], L.graph.offsets[i + 1]).some((w) => w === Infinity)).length).toBeGreaterThan(20);
  });

  it('a shore vertex on a node, and a level side through one: every edge that ends there is wet', () => {
    const v = nodeNear(3000, 3000);
    const q = NODES[v];
    // the water lies between two of the node's edges, within three metres of it
    const byVertex = wet([q, P(q.x + 300, q.y + 40), P(q.x + 300, q.y + 80)]);
    const byLevelSide = wet([P(q.x - 300, q.y), P(q.x + 300, q.y), P(q.x + 300, q.y + 80), P(q.x - 300, q.y + 80)]);
    const underLevelSide = wet([P(q.x - 300, q.y - 80), P(q.x + 300, q.y - 80), P(q.x + 300, q.y), P(q.x - 300, q.y)]);
    expect(neighbours(v)).toHaveLength(6);
    for (const L of [byVertex, byLevelSide, underLevelSide]) for (const j of neighbours(v)) expect([weight(L, v, j), weight(L, j, v)]).toEqual([Infinity, Infinity]);
  });

  it('a shore vertex on an edge between its ends: the edge is wet, whichever side the water lies', () => {
    let found = 0;
    for (let i = 0; i < NODES.length && found < 6; i += 1) {
      for (const j of neighbours(i)) {
        const a = NODES[i];
        const b = NODES[j];
        if (Math.max(Math.abs(a.x), Math.abs(a.y)) > 20_000 || (a.x + b.x) % 2 !== 0 || (a.y + b.y) % 2 !== 0) continue;
        const m = P((a.x + b.x) / 2, (a.y + b.y) / 2);
        // a triangle half a metre across on one side of the edge, then on the other, its one vertex on the edge
        const [nx, ny] = [Math.sign(a.y - b.y) * 50, Math.sign(b.x - a.x) * 50];
        if (nx === 0 || ny === 0) continue;
        for (const s of [1, -1]) {
          const L = wet([m, P(m.x + s * nx, m.y + s * ny), P(m.x + s * nx, m.y + s * (ny + Math.sign(ny) * 30))]);
          expect([weight(L, i, j), weight(L, j, i)]).toEqual([Infinity, Infinity]);
        }
        found += 1;
        break;
      }
    }
    expect(found).toBe(6);
  });

  it('a reservation inside the frame beside water, its attach nodes with it', () => {
    const site = small({ faces: [[P(-20_000, -9000), P(20_000, -8000), P(20_000, -7000), P(-20_000, -8200)]], decks: [] });
    const ring = [P(-4000, -3000), P(5000, -3000), P(6500, 2000), P(0, 6000), P(-5000, 1500)];
    const plaza = { ...sliceOf(1).lattice.costs.reservations[0], ring, attach: ring.map((q) => P(Math.round(q.x * 1.2), Math.round(q.y * 1.2))) } as PlannedReservation;
    const L = same(site, siteCosts(site, [plaza]));
    expect(L.reservedNodes.length).toBeGreaterThan(5);
    expect(L.attachNodes[0]).toHaveLength(5);
  });

  it('rings drawn through nodes, edge midpoints and free points, crossing themselves or not', { timeout: 300_000 }, () => {
    const inner = NODES.map((_, i) => i).filter((i) => Math.max(Math.abs(NODES[i].x), Math.abs(NODES[i].y)) < 15_000);
    const point = fc.oneof(
      fc.integer({ min: 0, max: inner.length - 1 }).map((k) => NODES[inner[k]]),
      // level with a node
      fc.tuple(fc.integer({ min: 0, max: inner.length - 1 }), fc.integer({ min: -15_000, max: 15_000 })).map(([k, x]) => P(x, NODES[inner[k]].y)),
      fc.tuple(fc.integer({ min: -15_000, max: 15_000 }), fc.integer({ min: -15_000, max: 15_000 })).map(([x, y]) => P(x, y)),
    );
    fc.assert(
      fc.property(fc.array(point, { minLength: 3, maxLength: 9 }), fc.array(point, { minLength: 3, maxLength: 4 }), (face, second) => {
        const L = buildLattice(DRY_SITE, { ...siteCosts(DRY_SITE), water: { faces: [face, second], decks: [] } });
        expect(edgesOf(L)).toEqual(present(DRY_SITE, L));
      }),
      { numRuns: 60 },
    );
  });
});

// ---- what is read ---------------------------------------------------------------------------------------------------------

describe('what an edge reads', () => {
  it("an end on the ring answers by itself: no side is asked whether it meets the edge", () => {
    const v = nodeNear(3000, 3000);
    const q = NODES[v];
    // a shore half a metre across with one vertex on the node: the only edges its box meets end there
    const ring = [q, P(q.x + 50, q.y + 10), P(q.x + 50, q.y + 20)];
    const site = small({ faces: [ring], decks: [] });
    const box = boxOf(ring);
    let met = 0;
    NODES.forEach((p, i) => {
      for (const j of neighbours(i)) {
        if (!boxMeets(box, p, NODES[j])) continue;
        expect(i === v || j === v).toBe(true);
        met += 1;
      }
    });
    expect(met).toBe(12);
    calls.segmentsMeet = 0;
    const L = buildLattice(site, siteCosts(site));
    expect(calls.segmentsMeet).toBe(0);
    expect([...L.graph.weights].filter((w) => w === Infinity)).toHaveLength(12);
  });

  it('the river on rolling ground, seed 1, 900 ha: under a tenth of the vertex reads that every side takes', { timeout: 900_000 }, () => {
    const bp = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, site: { relief: 'rolling' as const, river: RIVER_BLUEPRINT.site.river ?? null } };
    const registry = createRegistry();
    registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    // the later stages stay registered (S3's commit reads their ranks) and do nothing
    stages.forEach((s, i) => {
      if (!['S1', 'S3'].includes(stageText(s.id))) stages[i] = { ...s, run: () => ({ ok: true, value: {}, warnings: [] }) } as never;
    });
    const { model } = run(registry, { ...bp, seed: 1 } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    const { lattice, site: rolling } = model.data.get('s3.slice') as S3Slice;
    const site = { ...rolling, tables: EVEN };
    expect(lattice.costs.water.faces.length).toBeGreaterThan(0);
    // The rings hand out their vertices through a count: a side skipped by its box (`insideRing`, `segmentsMeet`) is read too.
    let reads = 0;
    const counted = (ring: LatticePoint[]): LatticePoint[] =>
      new Proxy(ring, {
        get: (t, key): unknown => {
          if (typeof key === 'string' && /^\d+$/.test(key)) reads += 1;
          return Reflect.get(t, key);
        },
      });
    const { water, reservations } = lattice.costs;
    const L = buildLattice(site, { ...lattice.costs, water: { ...water, faces: water.faces.map(counted) }, reservations: reservations.map((q) => ({ ...q, ring: counted(q.ring) })) });
    const byRows = reads;
    reads = 0;
    const every = present(site, L);
    const bySides = reads;
    expect(edgesOf(L)).toEqual(every);
    expect(bySides).toBeGreaterThan(1_000_000);
    // what the rows leave is mostly the nodes' own water test, which reads every side (7.9 against 106 million)
    expect(byRows * 10).toBeLessThan(bySides);
  });
});
