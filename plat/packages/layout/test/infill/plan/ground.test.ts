// What the ladder reads at the switch (M0-b-03, hardening round S13, lines 2 and 3), by hand: the corner rule's width on a district; the
// band's flag for a refused back lane; a child held to the class floor by its ground, not by its box alone; a block without a
// road edge; a piece of land the finished map no longer shows; the two cuts the copy refuses, by name.
import { err, ok, pointLocate, STAGES, type KernelTx, type LatticePoint } from '@plat/kernel';
import { defaultBandCuts, loadTable, type Table } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { laneFallsToAlley, runS8, type FabricStageContext } from '../../../src/index.js';
import { partsOf, ringPoints } from '../../../src/infill/plan/edge.js';
import { planInGroups } from '../../../src/infill/plan/groups.js';
import { circleOf, shortSide, underFloor } from '../../../src/infill/plan/judge.js';
import { AS_THE_ARENA, record, type DistrictPlan, type PlanHow, type PlannedBlockFaces, type Stopped } from '../../../src/infill/plan/ladder.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import type { SpineRule } from '../../../src/infill/plan/refused.js';
import { townStage, type AskedDistrict } from '../../../src/infill/plan/write.js';
import { fixture, GROUND, P, type Fixture, type FixtureDistrict, type FixtureWay } from '../fabric/support.js';
import { BANDS, drawing, inputOf, planOf } from './support.js';

const street = (id: string, widthCm: number, points: readonly (readonly [number, number])[], closed = false): FixtureWay => ({ id, cls: 'lane', widthCm, points: points.map(([x, y]) => P(x, y)), closed });
const at = (x: number, y: number, prosperity = 0.3): FixtureDistrict => ({ seeds: [P(x, y)], prosperity, density: 0.5 });
const REAR = { tables: { interior: drawing('rearPlots') } };
const areaOf = (r: readonly LatticePoint[]): number => Math.abs(r.reduce((s, q, i) => s + q.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * q.y, 0)) / 2;

describe('the corner rule on a district (line 2)', () => {
  it('a kept corner\'s chance to stay sharp takes 1.75 times the band\'s least frontage, once', { timeout: 300_000 }, () => {
    const f = fixture(60_000, [street('way:ring', 600, [[0, 0], [16_000, 0], [17_000, 18_000], [-2000, 13_000]], true)], [at(5000, 5000)], { seed: 3 });
    let corners = 0;
    planOf(f, { byTree: true }, {
      ...REAR,
      laid: (_lane, _face, _plan, cut) => {
        if (cut.fillet === null) return;
        const [A, K, B] = cut.legs;
        const [a, b] = [{ x: K.x - A.x, y: K.y - A.y }, { x: B.x - K.x, y: B.y - K.y }];
        const [la, lb] = [Math.hypot(a.x, a.y), Math.hypot(b.x, b.y)];
        const s = (1 - (a.x * b.x + a.y * b.y) / (la * lb)) / 2;
        expect(cut.fillet.pSharp).toBeCloseTo(s + (1 - s) * Math.min(1, (1.75 * BANDS.frontageM[0] * 100) / Math.min(la, lb)), 12);
        corners += 1;
      },
    });
    expect(corners).toBeGreaterThan(5);
  });
});

describe('the band\'s flag: may a refused back lane fall to an alley (line 3 (a))', () => {
  it('it is the row\'s of the quarter\'s own band, and changes at that band\'s cut', () => {
    const { cuts, bands } = defaultBandCuts();
    expect(cuts).toContain(0.674);
    expect([laneFallsToAlley(0.674 - 1e-9), laneFallsToAlley(0.674)]).toEqual([true, false]);
    // In the middle of each band, and a hair inside both of its ends.
    const ends = [0, ...cuts, 1];
    const wanted: Record<string, boolean> = { squalid: true, poor: true, modest: true, comfortable: true, prosperous: false, rich: false };
    bands.forEach((band, i) => {
      for (const p of [ends[i], (ends[i] + ends[i + 1]) / 2, ends[i + 1] - 1e-9]) expect(laneFallsToAlley(p), `${band} at ${String(p)}`).toBe(wanted[band]);
    });
    // Each band has a cell of its own: turned in one, it is turned there alone.
    const shipped = loadTable('interior');
    for (const turned of bands) {
      const cell: Table['cell'] = (row, name) => (row === turned && name === 'laneFallsToAlley' ? { ...shipped.cell(row, name), value: !wanted[turned] } : shipped.cell(row, name));
      const t = { ...shipped, id: 'interior', has: shipped.has.bind(shipped), cell } as Table;
      expect(bands.filter((_, i) => laneFallsToAlley((ends[i] + ends[i + 1]) / 2, t) !== wanted[bands[i]])).toEqual([turned]);
    }
  });

  it('through S8: a back lane too wide for its block becomes an alley below the cut, and rear plots at it', { timeout: 300_000 }, () => {
    const interiorAt = (prosperity: number): unknown => {
      const f = fixture(60_000, [street('way:ring', 300, [[0, 0], [6400, 0], [6400, 3000], [0, 3000]], true)], [at(1500, 1500, prosperity)]);
      const districts = f.input.districts.map((d) => ({ ...d, bands: { frontageM: [6, 10] as [number, number], depthM: [17, 17] as [number, number] } }));
      const r = runS8({ ...f.input, districts, tables: { interior: drawing('backLane') } }, {} as never);
      if (!r.ok) throw new Error(r.detail);
      const [report] = r.value.infill.report.districts;
      return [r.value.blocks.map((b) => b.interior), r.value.lanes.map((w) => w.class), report.rungs.filter((x) => x.rung === 'deep' && x.outcome === 'refused').map((x) => x.why)];
    };
    expect(interiorAt(0.674 - 1e-9)).toEqual([['through_alley'], ['alley'], []]);
    expect(interiorAt(0.674)).toEqual([['rear_plots'], [], ['width']]);
  });
});

describe('a child is held to the class floor by its ground (line 3 (b); Q291)', () => {
  const FLOOR = 1200;
  it('by its box\'s short side as before, and by its largest circle: 0.58 of the floor, which half a square on legs of the floor passes', () => {
    const half = [P(0, 0), P(FLOOR, 0), P(0, FLOOR)];
    expect(shortSide(half)).toBeCloseTo(FLOOR, 6);
    expect(circleOf([half]).thicknessCm / FLOOR).toBeCloseTo(2 - Math.SQRT2, 2);
    expect(underFloor([half], FLOOR, true)).toBe(false);
    // Too narrow by its box though its circle is far over the share.
    const strip = [P(0, 0), P(4000, 0), P(4000, FLOOR - 1), P(0, FLOOR - 1)];
    expect([underFloor([strip], FLOOR, true), underFloor([strip], FLOOR, false)]).toEqual([true, true]);
    // A bent sliver 5 m wide: its box is far over the floor.
    const hook = [P(0, 0), P(500, 0), P(500, 1500), P(2000, 1500), P(2000, 2000), P(0, 2000)];
    expect(shortSide(hook)).toBeGreaterThan(FLOOR);
    expect([underFloor([hook], FLOOR, true), underFloor([hook], FLOOR, false)]).toEqual([true, false]);
    // The land round a hole: strips of 4 m where the outer ring alone holds a circle of 24 m.
    const round = [[P(0, 0), P(2400, 0), P(2400, 2400), P(0, 2400)], [P(400, 400), P(400, 2000), P(2000, 2000), P(2000, 400)]];
    expect([underFloor(round, FLOOR, true), underFloor(round.slice(0, 1), FLOOR, true)]).toEqual([true, false]);
  });

  it('on a district: a cut that leaves a bent finger 6 m wide is refused as `floor` and taken out, and the next rung cuts; without `ground` it stands', { timeout: 300_000 }, () => {
    const f = fixture(60_000, [street('way:ring', 100, [[0, 0], [4500, 0], [4500, 6300], [6300, 6300], [6300, 6900], [3900, 6900], [3900, 4500], [0, 4500]], true)], [at(1000, 1000)], { seed: 5 });
    const [off, on] = [planOf(f, { byTree: true }, REAR), planOf(f, { byTree: true, ground: true }, REAR)];
    const face = on.report.rungs.find((r) => r.why === 'floor')?.face;
    const there = (p: DistrictPlan): unknown[] => p.report.rungs.filter((r) => r.face === face).map((r) => [r.rung, r.attempt, r.outcome, r.why]);
    expect(there(off)).toEqual([['pre', 0, 'refused', 'contact'], ['a', 0, 'cut', undefined]]);
    expect(there(on)).toEqual([['pre', 0, 'refused', 'contact'], ['a', 0, 'refused', 'floor'], ['a', 1, 'cut', undefined]]);
    /** The least circle of a plan's faces, and the least short side. */
    const least = (p: DistrictPlan): [number, number] => {
      const faces = [...p.town.net.faces.keys()].map((g) => ringPoints(p.town, PARTS, g));
      return [Math.min(...faces.map((x) => circleOf(x).thicknessCm)), Math.min(...faces.map((x) => shortSide(x[0])))];
    };
    expect(least(off)[0]).toBeLessThan(0.58 * FLOOR);
    expect(least(off)[1]).toBeGreaterThanOrEqual(FLOOR);
    expect(least(on)[0]).toBeGreaterThanOrEqual(0.58 * FLOOR);
    expect(on.lanes.length).toBeGreaterThan(0);
  });
});

/** The parts with the readings of a road edge from the n-th on (from 1) answered by the test. */
function readingFrom(n: number, answer: ReturnType<PlanParts['exactRegionOfRecord']>): PlanParts {
  let reads = 0;
  return { ...PARTS, exactRegionOfRecord: (r) => ((reads += 1) >= n ? answer : PARTS.exactRegionOfRecord(r)) };
}
const UNREAD = err('E_OUT_OF_RANGE', 'refused by the test');

describe('a block whose road edge cannot be read (line 3 (b); Q286)', () => {
  it('has the ground of its face in the built area and in the residue, and a warning; without `ground` an area of 0 and none', () => {
    const f = fixture(60_000, [street('way:ring', 300, [[0, 0], [6400, 0], [6400, 3000], [0, 3000]], true)], [at(1500, 1500)]);
    const told = (how: Partial<PlanHow>): unknown => {
      const { report, blockFaces } = planOf(f, how, REAR, 0, readingFrom(1, UNREAD));
      expect(blockFaces.map((b) => [b.how, b.kerb, b.seeds])).toEqual([['unresolved', [], []]]);
      return [report.builtAreaCm2, report.residueAreaCm2, report.residueShare, report.warnings];
    };
    expect(told({ ground: true })).toEqual([6400 * 3000, 6400 * 3000, 1, { W_BLOCK_EDGE_UNREAD: 1 }]);
    expect(told({})).toEqual([0, 0, 0, {}]);
  });
});

describe('a piece of land the finished map no longer shows (line 3 (c))', () => {
  const V = P(8000, 0);
  /** Two fields either side of a street that ends at V, where a path goes on outwards; a hand rule lays the back lane of the east one from V. */
  const fields = (districts: readonly FixtureDistrict[]): Fixture =>
    fixture(60_000, [street('way:ring', 100, [[0, 0], [8000, 0], [16_000, 0], [16_000, 6000], [8000, 6000], [0, 6000]], true), street('way:between', 100, [[8000, 0], [8000, 6000]]), street('way:out', 100, [[8000, 0], [7000, -1000]])], districts);
  const fromV: SpineRule = (b) => ({
    next: (refused) => (refused === null && b.centre.x > 8000 ? [{ origin: { x: V.x + 1500, y: V.y + 1500 }, dir: { x: Math.SQRT1_2, y: Math.SQRT1_2 }, as: b.drawn }] : []),
    refused: 'rear_plots', lands: () => true,
  });
  const patch = { bands: { frontageM: [6, 10] as [number, number], depthM: [31, 31] as [number, number] }, tables: { interior: drawing('backLane') } };
  const HOW: Partial<PlanHow> = { spines: fromV, settled: true };
  /** The west field's own back lane is refused, which is warned of too. */
  const REFUSED = { W_DEEP_SPINE_REFUSED: 1 };
  /** An edge that holds no seed of the fields. */
  const ELSEWHERE = ok([[P(100, 100), P(200, 100), P(200, 200)]]);

  it('read again as the district\'s net is complete: one warning, one count, the record as it was; for an edge that holds no seed, an edge unread, a seed in no face', () => {
    const one = (parts: PlanParts, how: Partial<PlanHow> = HOW): DistrictPlan => planOf(fields([{ ...at(4000, 3000), seeds: [P(4000, 3000), P(12_000, 1000)] }]), how, patch, 0, parts);
    const before = one(PARTS, { ...HOW, settled: false });
    const reads = before.counts.edges;
    const good = one(PARTS);
    expect([good.counts.settled, good.report.warnings]).toEqual([{ read: 1, moved: 1, lost: 0 }, REFUSED]);
    // The last reading of the plan done, the copy's points stand elsewhere: no face holds a seed.
    let read = 0;
    const moved: PlanParts = {
      ...PARTS,
      exactRegionOfRecord: (r) => ((read += 1), PARTS.exactRegionOfRecord(r)),
      pointAt: (net, v) => (read < reads ? PARTS.pointAt(net, v) : P(net.x[v] + 40_000, net.y[v])),
    };
    for (const [why, parts] of [['no part holds it', readingFrom(reads + 1, ELSEWHERE)], ['unread', readingFrom(reads + 1, UNREAD)], ['in no face', moved]] as const) {
      const p = one(parts);
      expect([p.counts.settled, p.report.warnings], why).toEqual([{ read: 1, moved: 0, lost: 1 }, { ...REFUSED, W_BLOCK_SEED_LOST: 1 }]);
      const west = (x: DistrictPlan): unknown => x.blockFaces.find((b) => b.seeds.length === 1);
      expect(west(p), why).toEqual(west(before));
    }
  });

  it('read again at the stage\'s end: told to the sink then, once, and to the district\'s report; its record as it was', () => {
    const run = (end: 'as it is' | 'elsewhere' | 'unread' | 'no face') => {
      const f = fields([at(4000, 3000), at(12_000, 1000)]);
      const told: [string, number][] = [];
      const sc: FabricStageContext = { report: { warning: (code: string, n = 1) => void told.push([code, n]) } };
      const asked = f.districts.map((d, i): AskedDistrict => ({ district: d.district.id, lineage: d.lineage, record: d.district, ctx: inputOf(f, i, patch) }));
      const shared = { ways: new Map(f.ways.map((w) => [w.id, w])), widths: f.widths, live: [...(f.input.live ?? [])], seams: [] };
      let written = 0;
      const parts: PlanParts = {
        ...PARTS,
        exactRegionOfRecord: (r) => (written < 2 || end === 'as it is' || end === 'no face' ? PARTS.exactRegionOfRecord(r) : end === 'unread' ? UNREAD : ELSEWHERE),
        pointAt: (net, v) => (written < 2 || end !== 'no face' ? PARTS.pointAt(net, v) : P(net.x[v] + 40_000, net.y[v])),
      };
      const stage = townStage({ k: f.k, key: GROUND, sc }, shared, parts);
      const before = new Map<string, unknown>();
      const watched: typeof stage = {
        ...stage,
        write: (items) => {
          for (const x of items) before.set(x.job.district, [...x.plan.blockFaces]);
          written += items.length;
          return stage.write(items);
        },
      };
      const planned = planInGroups(asked, watched, parts, { ...AS_THE_ARENA, ...HOW });
      const west = planned.find((x) => x.job.district === f.districts[0].district.id);
      if (west === undefined || west.group !== 0) throw new Error('the case: the west field is written first');
      const results = planned.map((x) => stage.result(x));
      const r = results[planned.indexOf(west)];
      if (!r.ok) throw new Error(r.detail);
      return { told, lost: planned.map((x) => x.lost), report: r.value.report.warnings, list: r.value.warningList, faces: r.value.blockFaces, before: before.get(west.job.district), at: planned.indexOf(west) };
    };
    const good = run('as it is');
    expect([good.told, good.lost, good.report]).toEqual([[['W_DEEP_SPINE_REFUSED', 1]], [0, 0], REFUSED]);
    expect(good.faces).not.toEqual(good.before);
    for (const end of ['elsewhere', 'unread', 'no face'] as const) {
      const x = run(end);
      expect(x.told, end).toEqual([['W_DEEP_SPINE_REFUSED', 1], ['W_BLOCK_SEED_LOST', 1]]);
      expect(x.lost).toEqual(x.lost.map((_, i) => (i === x.at ? 1 : 0)));
      expect([x.report, x.list]).toEqual([{ ...REFUSED, W_BLOCK_SEED_LOST: 1 }, [['W_BLOCK_SEED_LOST', 1], ['W_DEEP_SPINE_REFUSED', 1]]]);
      expect(x.faces).toEqual(x.before);
    }
  });

  it('`record` says which it was: the same edge, a changed one, none that holds the seed', () => {
    const ring = [P(0, 0), P(100, 0), P(100, 100), P(0, 100)];
    const s = (): Stopped => ({ block: 0, land: -1, face: 0, recut: false, rings: [ring], seed: P(50, 50), corners: [] });
    const faces = (): PlannedBlockFaces[] => [{ block: 'block:b', seeds: [P(50, 50)], kerb: ring, how: 'stop', stop: null, land: [] }];
    const grown = [P(0, 0), P(200, 0), P(200, 200), P(0, 200)];
    const [a, b, c] = [faces(), faces(), faces()];
    expect([record(a, s(), [ring]), record(b, s(), [grown]), record(c, s(), [ring.map((q) => P(q.x + 500, q.y))])]).toEqual(['same', 'moved', 'lost']);
    expect([a, c]).toEqual([faces(), faces()]);
    expect([b[0].kerb, b[0].seeds]).toEqual([partsOf([grown])[0].rings[0], [P(100, 100)]]);
  });
});

describe('the two cuts the copy refuses and the arena would make, by name (line 3 (d); Q284, Q311)', () => {
  /** A cut of a triangle or square of its own, refused by the kernel's net: beside another way's edge, and across the tip of an acute corner. */
  const refusal = (ring: readonly (readonly [number, number])[], seed: LatticePoint, cut: readonly LatticePoint[], beside?: FixtureWay): ReturnType<PlanParts['cutNet']> => {
    const spec: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 }, stage: STAGES.S5, rederivesFrom: STAGES.S5, workLimit: 1_000_000 };
    const f = fixture(60_000, [street('way:ring', 100, ring, true)], [{ seeds: [seed], prosperity: 0.3, density: 0.5 }], beside === undefined ? {} : { extraL1: (k) => {
      const r = k.tx(spec, (o) => k.geom.insertChain(o, beside.points, [{ role: 'way', entity: beside.id }], 'mandatory'));
      if (!r.ok) throw new Error(r.detail);
    } });
    const face = pointLocate(f.plat, GROUND, 1, seed);
    if (face.on !== 'face') throw new Error('no face there');
    return PARTS.cutNet(PARTS.readNet(f.plat, 1, [face.face]), 0, cut, [{ role: 'way', entity: 'way:cut' }]);
  };
  it.each([
    ['off-rings', () => refusal([[1000, 500], [3000, 500], [3000, 2000], [1000, 2000]], P(2000, 1000), [P(984, 1100), P(3000, 1100)], street('way:beside', 100, [[970, 900], [970, 1400]]))],
    ['across-tip', () => refusal([[1924, 831], [2027, 1119], [1913, 892]], P(1950, 930), [P(1971, 1008), P(1978, 981)])],
  ] as const)('%s', (name, make) => {
    const refused = make();
    expect(refused).toMatchObject({ ok: false, code: 'E_NOT_TWO_CROSSINGS' });
    let cuts = 0;
    const f = fixture(60_000, [street('way:ring', 600, [[0, 0], [16_000, 0], [16_000, 16_000], [0, 16_000]], true)], [at(5000, 5000)], { seed: 3 });
    const other = err('E_NOT_TWO_CROSSINGS', 'refused by the test');
    const p = planOf(f, { byTree: true }, REAR, 0, { ...PARTS, cutNet: (...args) => ((cuts += 1) === 1 ? refused : cuts === 2 ? other : PARTS.cutNet(...args)) });
    expect(p.report.rungs.filter((r) => r.outcome === 'refused').slice(0, 2).map((r) => r.why)).toEqual([name, 'E_NOT_TWO_CROSSINGS']);
  });
});
