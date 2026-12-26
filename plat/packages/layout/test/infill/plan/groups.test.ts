// Districts side by side and the edge a block records (src/infill/plan/groups.ts, `settled` of ladder.ts; M0-b-03, hardening
// round S11, lines 2 and 3), on hand towns. A spine is laid where a case needs it by a hand rule in the place of the answer the
// ladder asks (refused.ts), and a plan is written to the arena by `insertChain`.
import { err, insertChain, ok, outgoing, recomputeLevelDigest, splitThrough, STAGES, type KernelResult, type LatticePoint } from '@plat/kernel';
import type { Id, Seam } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { vertexAt, type PartitionResult } from '../../../src/index.js';
import { groupsOf, outlineOf, planInGroups, type Planned, type PlanJob, type WrittenPlan } from '../../../src/infill/plan/groups.js';
import { AS_THE_ARENA, planDistrict, readEntry, type DistrictPlan, type PlanHow, type PlanInput } from '../../../src/infill/plan/ladder.js';
import { edgeReader, insidePart, partsOf } from '../../../src/infill/plan/edge.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import { readDistrict, type Town } from '../../../src/infill/plan/town.js';
import { todaysSpines, type SpineRule } from '../../../src/infill/plan/refused.js';
import { townStage, type AskedDistrict } from '../../../src/infill/plan/write.js';
import { ARENA, fixture, GROUND, P, runFixture, type Fixture, type FixtureWay } from '../fabric/support.js';
import { BANDS, drawing, exactEdge, firstPlans, inputOf, lanePoints, ringText } from './support.js';

/** Writes a plan's lanes with their rows and hands the widths, the seams' portals and the names on. */
function write(f: Fixture, plan: DistrictPlan, state: { seams: Seam[]; live: PlanInput['live'] }): KernelResult<unknown> {
  const { net } = plan.town;
  const S8 = STAGES.S8;
  const r = f.k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: S8 }, stage: S8, rederivesFrom: S8, workLimit: 100_000_000 }, (o): KernelResult<unknown> => {
    for (const l of plan.lanes) {
      const c = insertChain(o, l.on.cut.vertices.map((v) => PARTS.pointAt(net, v)), [{ role: 'way', entity: l.id }], 'mandatory');
      if (!c.ok) return c;
      for (const [e, end] of l.on.ends.entries()) {
        const at = PARTS.pointAt(net, end.vertex);
        const v = vertexAt(o.plat, GROUND, at) as number;
        const portal = l.portals[e];
        for (const row of [...(end.fresh ? [{ role: 'junction' as const, entity: l.junctions[e] }] : []), ...(portal === null ? [] : [{ role: 'portal' as const, entity: portal }])]) {
          const s = splitThrough(o, outgoing(o.plat, v)[0], at, row);
          if (!s.ok) return s;
        }
      }
    }
    return ok(null);
  });
  if (!r.ok) return err(r.code, r.detail);
  for (const l of plan.lanes) {
    f.widths.set(l.id, l.widthCm);
    l.on.ends.forEach((end, e) => {
      const id = l.portals[e];
      const seam = end.portal === null ? undefined : state.seams.find((s) => s.id === plan.town.seams[(end.portal as { seam: number }).seam].id);
      if (id !== null && seam !== undefined) seam.portals.push({ id, wayId: l.id, class: l.cls, widthCm: l.widthCm as never, at: { role: 'portal', entity: id }, bearing: 0 as never, from: 'baseLane', by: plan.town.district });
    });
  }
  state.live.push(...plan.minted);
  return r;
}

interface Job extends PlanJob {
  readonly i: number;
}
/** A fixture's districts planned in groups and written, handed over in the order `order` gives; each with its first plan. */
function inGroups(f: Fixture, how: Partial<PlanHow>, patch: Partial<PlanInput>, order: (jobs: Job[]) => Job[] = (jobs) => jobs, seams: readonly Seam[] = f.seams): WrittenPlan<Job>[] {
  return firstPlans(grouped(f, how, patch, order, seams));
}
function grouped(f: Fixture, how: Partial<PlanHow>, patch: Partial<PlanInput>, order: (jobs: Job[]) => Job[], seams: readonly Seam[], parts: PlanParts = PARTS): Planned<Job>[] {
  const state = { seams: seams.map((s) => ({ ...s, portals: [...s.portals] })), live: [...(f.input.live ?? [])] };
  const jobs = f.districts.map((d, i): Job => ({ district: d.district.id, lineage: d.lineage, i }));
  return planInGroups(order(jobs), {
    key: GROUND,
    plat: () => f.plat,
    read: (j) => readDistrict(f.plat, GROUND, j.district, f.widths, state.seams, PARTS),
    input: (j) => inputOf(f, j.i, { ...patch, live: state.live.slice() }),
    write: (items) => {
      for (const { plan } of items) {
        const r = write(f, plan, state);
        if (!r.ok) return r;
      }
      return ok(null);
    },
    today: () => err('E_INVARIANT', 'not asked for here'),
    lost: () => undefined,
  }, parts, { ...AS_THE_ARENA, ...how });
}

/** The part of a district's finished road edge, read from the arena, that holds a point. */
function finished(town: Town, q: LatticePoint): readonly LatticePoint[] | undefined {
  const read = edgeReader(PARTS, false);
  for (const face of town.net.faces.keys()) {
    const r = read(town, face);
    if (!r.ok) throw new Error(r.detail);
    const part = partsOf(r.value).find((x) => insidePart(x.rings, q));
    if (part !== undefined) return part.rings[0];
  }
  return undefined;
}
/** Every recorded edge of a town's plans against the arena as it stands: how many were held. */
function heldToMap(f: Fixture, planned: readonly WrittenPlan<Job>[]): number {
  let n = 0;
  for (const { job, plan } of planned) {
    const town = readDistrict(f.plat, GROUND, job.district, f.widths, [], PARTS);
    for (const b of plan.blockFaces) {
      for (const x of b.land.length > 0 ? b.land : b.seeds.map((seed) => ({ seed, kerb: b.kerb }))) {
        expect(ringText(finished(town, x.seed) ?? []), `${b.block} at ${ringText([x.seed])}`).toBe(ringText(x.kerb));
        n += 1;
      }
    }
  }
  return n;
}

const street = (id: Id, widthCm: number, ...points: (readonly [number, number])[]): FixtureWay => ({ id, cls: 'lane', widthCm, points: points.map(([x, y]) => P(x, y)) });
const seedAt = (x: number, y: number): Parameters<typeof fixture>[2][number] => ({ seeds: [P(x, y)], prosperity: 0.3, density: 0.5 });
const REAR = { tables: { interior: drawing('rearPlots') } };

// ---- line 2 -------------------------------------------------------------------------------------------------------------------------------------

describe('districts in groups (line 2)', () => {
  it('each goes into the first group that holds none it shares an outline vertex with: a shared corner is enough', () => {
    const set = (...v: number[]): ReadonlySet<number> => new Set(v);
    expect(groupsOf([set(1, 2, 3), set(3, 4, 5), set(5, 6, 7), set(1, 7, 8)])).toEqual([[0, 2], [1, 3]]);
    expect(groupsOf([set(1, 2), set(3, 4), set(2, 3)])).toEqual([[0, 1], [2]]);
    expect(groupsOf([])).toEqual([]);
  });

  /** Three districts round one crossing at (10 000, 8000): two below a street, one above it. */
  const three = (): Fixture =>
    fixture(60_000, [
      { id: 'way:ring', cls: 'secondary', widthCm: 600, points: [P(0, 0), P(20_000, 0), P(20_000, 16_000), P(0, 16_000)], closed: true },
      street('way:mid', 800, [0, 8000], [10_000, 8000], [20_000, 8300]),
      street('way:up', 700, [10_000, 0], [10_000, 8000]),
    ], [seedAt(5000, 4000), seedAt(15_000, 4000), seedAt(5000, 12_000)]);
  /** Four quarters round one crossing: those across a corner share that vertex alone. */
  const four = (): Fixture =>
    fixture(60_000, [
      { id: 'way:ring', cls: 'secondary', widthCm: 600, points: [P(0, 0), P(20_000, 0), P(20_000, 16_000), P(0, 16_000)], closed: true },
      street('way:mid', 800, [0, 8000], [20_000, 8000]),
      street('way:up', 700, [10_000, 0], [10_000, 16_000]),
    ], [seedAt(5000, 4000), seedAt(15_000, 4000), seedAt(5000, 12_000), seedAt(15_000, 12_000)]);

  it('three districts round one vertex make three groups; two that share a corner alone are never in one', { timeout: 300_000 }, () => {
    const f = three();
    const groups = inGroups(f, { byTree: true }, REAR).map((x) => x.group);
    expect([...groups].sort()).toEqual([0, 1, 2]);
    const g = four();
    const towns = g.districts.map((d) => readDistrict(g.plat, GROUND, d.district.id, g.widths, g.seams, PARTS));
    const [a, d] = [outlineOf(towns[0]), outlineOf(towns[3])];
    expect([...a].filter((v) => d.has(v))).toHaveLength(1);
    expect(inGroups(g, { byTree: true }, REAR).map((x) => x.group).sort()).toEqual([0, 1, 2, 3]);
  });

  it('the town is one and the same for the districts handed over in lineage order, turned round and shuffled', { timeout: 300_000 }, () => {
    const runs = [(j: Job[]) => j, (j: Job[]) => j.slice().reverse(), (j: Job[]) => [j[2], j[0], j[3], j[1]]].map((order) => {
      const f = four();
      const planned = inGroups(f, { byTree: true, settled: true }, REAR, order);
      expect(planned.every((x) => x.refused === null)).toBe(true);
      expect(planned.flatMap((x) => x.plan.lanes.flatMap((l) => l.portals)).filter((x) => x !== null).length).toBeGreaterThan(5);
      return { root: [0, 1].map((n) => String(recomputeLevelDigest(f.plat, n as 0 | 1))), lanes: planned.map((x) => lanePoints(x.plan)), blocks: planned.map((x) => x.plan.blockFaces) };
    });
    expect(runs[1]).toEqual(runs[0]);
    expect(runs[2]).toEqual(runs[0]);
  });

  /**
   * Two tall districts turned by a millimetre in the metre: the street between them bounds their smallest boxes, and a lane end
   * on it is rounded to a place beside its line.
   */
  const pair = (seed = 7): Fixture =>
    fixture(60_000, [
      { id: 'way:ring', cls: 'secondary', widthCm: 600, points: [P(0, 0), P(12_000, -14), P(12_047, 39_986), P(47, 40_000)], closed: true },
      street('way:mid', 800, [23, 20_000], [12_023, 19_986]),
    ], [seedAt(5000, 4000), seedAt(5000, 30_000)], { seed });

  it('L_ref and the work limits are those of the district as the stage began, though a neighbour\'s lane end stands proud of its outline since', { timeout: 300_000 }, () => {
    let bulged = 0;
    for (let seed = 1; seed <= 12; seed += 1) {
      const f = pair(seed);
      const read = (i: number): Town => readDistrict(f.plat, GROUND, f.districts[i].district.id, f.widths, f.seams, PARTS);
      const before = [0, 1].map((i) => readEntry(read(i), PARTS, inputOf(f, i)));
      const planned = inGroups(f, { byTree: true }, REAR);
      planned.forEach((x) => {
        expect(x.plan.report.lRefCm).toBe(before[x.job.i].lRefCm);
        expect(x.plan.report.limits).toEqual(before[x.job.i].limits);
      });
      // The later district as it stood at its group, with its neighbour's lane ends and none of its own.
      const [first, late] = [planned.find((x) => x.group === 0), planned.find((x) => x.group === 1)] as WrittenPlan<Job>[];
      const g = pair(seed);
      expect(write(g, first.plan, { seams: g.seams.map((s) => ({ ...s, portals: [] })), live: [] }).ok).toBe(true);
      const turn = readEntry(readDistrict(g.plat, GROUND, late.job.district, g.widths, [], PARTS), PARTS, inputOf(g, late.job.i));
      if (turn.lRefCm !== before[late.job.i].lRefCm) bulged += 1;
    }
    expect(bulged, 'towns where L_ref read at the group would be another').toBeGreaterThan(0);
  });

  it('a district planned again after a refusal keeps them too (round S12, line 2)', { timeout: 300_000 }, () => {
    let bulged = 0;
    for (let seed = 1; seed <= 12; seed += 1) {
      const f = pair(seed);
      const read = (i: number): Town => readDistrict(f.plat, GROUND, f.districts[i].district.id, f.widths, f.seams, PARTS);
      const before = [0, 1].map((i) => readEntry(read(i), PARTS, inputOf(f, i)));
      // The proof refuses the first record of each district by an edge of its first lane.
      const sources = new Set<number>();
      const once: PlanParts = {
        ...PARTS,
        proveSubdivision: (r) => {
          if (sources.has(r.sources[0])) return PARTS.proveSubdivision(r);
          sources.add(r.sources[0]);
          const e = Array.from(r.rows).indexOf(0);
          const [a, b] = [2 * e, 2 * e + 1].map((h) => `(${String(r.x[r.origin[h]])}, ${String(r.y[r.origin[h]])})`);
          return err('E_INVARIANT', `subdivision meet: refused by the test at the edge ${a}–${b}`);
        },
      };
      const planned = grouped(f, { byTree: true }, REAR, (j) => j, f.seams, once);
      expect(planned.map((x) => x.commit)).toEqual([1, 1]);
      for (const x of planned) {
        expect(x.plan?.report.lRefCm).toBe(before[x.job.i].lRefCm);
        expect(x.plan?.report.limits).toEqual(before[x.job.i].limits);
        if (readEntry(read(x.job.i), PARTS, inputOf(f, x.job.i)).lRefCm !== before[x.job.i].lRefCm) bulged += 1;
      }
    }
    expect(bulged, 'districts whose L_ref read later would be another').toBeGreaterThan(0);
  });

  it('at each district\'s turn, in lineage order, the pair is the arena ladder\'s: L_ref among its records, and the map', { timeout: 300_000 }, () => {
    let moved = 0;
    for (let seed = 1; seed <= 6; seed += 1) {
      const [a, b] = [pair(seed), pair(seed)];
      const districts = a.input.districts.map((d) => ({ ...d, bands: BANDS }));
      const arena = runFixture(a, { ...ARENA, faults: { kerbRead: exactEdge }, districts, ...REAR });
      const state = { seams: b.seams.map((s) => ({ ...s, portals: [...s.portals] })), live: [...(b.input.live ?? [])] };
      const read = (i: number): Town => readDistrict(b.plat, GROUND, b.districts[i].district.id, b.widths, state.seams, PARTS);
      const atEntry = b.districts.map((_, i) => readEntry(read(i), PARTS, inputOf(b, i)).lRefCm);
      const order = arena.infill.report.districts.map((r) => b.districts.findIndex((d) => d.district.id === r.district));
      const plans = order.map((i) => {
        const plan = planDistrict(read(i), inputOf(b, i, { ...REAR, live: state.live.slice() }), PARTS, AS_THE_ARENA);
        expect(write(b, plan, state).ok).toBe(true);
        return plan;
      });
      expect(plans.map((p) => p.report)).toEqual(arena.infill.report.districts);
      if (plans[1].report.lRefCm !== atEntry[order[1]]) moved += 1;
      expect(String(recomputeLevelDigest(b.plat, 1))).toBe(String(recomputeLevelDigest(a.plat, 1)));
    }
    expect(moved, 'towns where the first district moved the second\'s L_ref').toBeGreaterThan(0);
  });
});

// ---- line 3 --------------------------------------------------------------------------------------------------------------------------------------

describe('the edge a block records is the finished net\'s (line 3)', () => {
  const V: LatticePoint = P(8000, 0);
  /**
   * Two fields either side of a street 1 m wide that ends on the road south of them at V, where a path goes on outwards; the
   * west one stops first. A hand rule lays the back lane of the east one from V, 45° up: its round end is wider than both streets.
   */
  const fields = (districts: Parameters<typeof fixture>[2]): Fixture =>
    fixture(60_000, [
      { id: 'way:ring', cls: 'lane', widthCm: 100, points: [P(0, 0), V, P(16_000, 0), P(16_000, 6000), P(8000, 6000), P(0, 6000)], closed: true },
      street('way:between', 100, [8000, 0], [8000, 6000]),
      street('way:out', 100, [8000, 0], [7000, -1000]),
    ], districts);
  const fromV: SpineRule = (b) => ({
    next: (refused) => (refused === null && b.centre.x > 8000 ? [{ origin: { x: V.x + 1500, y: V.y + 1500 }, dir: { x: Math.SQRT1_2, y: Math.SQRT1_2 }, as: b.drawn }] : []),
    refused: 'rear_plots', lands: () => true,
  });
  const patch: Partial<PlanInput> = { bands: { frontageM: [6, 10], depthM: [31, 31] }, tables: { interior: drawing('backLane') } };
  const west = P(4000, 3000);
  const westOf = (plan: DistrictPlan) => plan.blockFaces.find((b) => insidePart([b.kerb], west));

  it('a street that ends at a stopped block\'s corner later in the same district: read again when the net is complete, no draw and no cut more', () => {
    const plan = (settled: boolean): [Fixture, DistrictPlan] => {
      const f = fields([{ seeds: [west, P(12_000, 1000)], prosperity: 0.3, density: 0.5 }]);
      const town = readDistrict(f.plat, GROUND, f.districts[0].district.id, f.widths, [], PARTS);
      return [f, planDistrict(town, inputOf(f, 0, patch), PARTS, { ...AS_THE_ARENA, spines: fromV, settled })];
    };
    const [, off] = plan(false);
    const [f, on] = plan(true);
    expect(on.lanes.map((l) => ringText([l.chain[0], l.chain[l.chain.length - 1]]))).toEqual(['8000,0 14000,6000']);
    expect(on.report).toEqual(off.report);
    expect(on.counts.settled).toMatchObject({ moved: 1 });
    expect(westOf(on)?.block).toBe(westOf(off)?.block);
    expect(westOf(on)?.kerb).not.toEqual(westOf(off)?.kerb);
    expect(westOf(off)?.kerb.length, 'a plain corner before').toBe(4);
    const written = write(f, on, { seams: [], live: [] });
    expect(written.ok).toBe(true);
    expect(heldToMap(f, [{ job: { district: f.districts[0].district.id, lineage: f.districts[0].lineage, i: 0 }, group: 0, plan: on, commit: 0, refusals: [], lost: 0, today: null, refused: null }])).toBe(3);
  });

  it('the same from a later group\'s lane: read again on the finished map at the stage\'s end', () => {
    const run = (settled: boolean): [Fixture, WrittenPlan<Job>[]] => {
      const f = fields([seedAt(4000, 3000), seedAt(12_000, 1000)]);
      return [f, inGroups(f, { spines: fromV, settled }, patch, (j) => j, [])];
    };
    const [, off] = run(false);
    const [f, on] = run(true);
    // The west field's group is written before the east one's.
    const at = on.findIndex((x) => x.job.i === 0);
    expect(on[at].group, 'the case: the west field is planned first').toBe(0);
    expect(on.map((x) => x.plan.lanes.length)).toEqual(on.map((x) => (x.job.i === 0 ? 0 : 1)));
    expect(westOf(on[at].plan)?.kerb).not.toEqual(westOf(off[at].plan)?.kerb);
    expect(on[at].plan.counts.settled, 'not in its own district').toEqual({ read: 0, moved: 0, lost: 0 });
    expect(heldToMap(f, on)).toBe(3);
  });

  it('S8\'s result of a district has its faces as the stage\'s end left them, not as they were written (write.ts; round S12, line 1)', () => {
    const f = fields([seedAt(4000, 3000), seedAt(12_000, 1000)]);
    const asked = f.districts.map((d, i): AskedDistrict => ({ district: d.district.id, lineage: d.lineage, record: d.district, ctx: inputOf(f, i, patch) }));
    const written: PartitionResult['blockFaces'] = [];
    const stage = townStage({ k: f.k, key: GROUND, sc: {} }, { ways: new Map(f.ways.map((w) => [w.id, w])), widths: f.widths, live: [...(f.input.live ?? [])], seams: [] }, PARTS, {});
    const watched = { ...stage, write: (items: Parameters<typeof stage.write>[0]) => (written.push(...items.flatMap((x) => x.plan.blockFaces)), stage.write(items)) };
    const planned = firstPlans(planInGroups(asked, watched, PARTS, { ...AS_THE_ARENA, spines: fromV, settled: true }));
    const result = planned.flatMap((x) => {
      const r = stage.result(x);
      return r.ok ? r.value.blockFaces : [];
    });
    expect(result).toEqual(planned.flatMap((x) => x.plan.blockFaces));
    expect(result.map((b) => b.block).sort()).toEqual(written.map((b) => b.block).sort());
    expect(result.filter((b) => !written.includes(b)), 'the west field\'s, read again').toHaveLength(1);
  });

  it('a district no later lane reaches is not read again', () => {
    const f = fields([seedAt(4000, 3000), seedAt(12_000, 1000)]);
    let reads = 0;
    const counted = { ...PARTS, readNet: (...args: Parameters<typeof PARTS.readNet>) => ((reads += 1), PARTS.readNet(...args)) };
    const jobs = f.districts.map((d, i): Job => ({ district: d.district.id, lineage: d.lineage, i }));
    planInGroups(jobs, {
      key: GROUND, plat: () => f.plat, read: (j) => readDistrict(f.plat, GROUND, j.district, f.widths, [], counted),
      input: (j) => inputOf(f, j.i, { ...patch, tables: { interior: drawing('rearPlots') } }), write: () => ok(null), today: () => err('E_INVARIANT', 'not asked for here'), lost: () => undefined,
    }, PARTS, { ...AS_THE_ARENA, settled: true, spines: todaysSpines });
    expect(reads, 'each once at the start, the second group again').toBe(3);
  });
});
