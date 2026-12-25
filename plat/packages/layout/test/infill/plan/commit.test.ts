// The commit rung (src/infill/plan/{groups,prove,write}.ts, the bar list of ladder.ts; §5.2 F-CUT; M0-b-03, hardening round S12,
// line 2): a plan the proof or the arena refuses leaves nothing, its lane is barred, the district is planned again whole; at the
// end, or where no lane can be named, today's form cuts it. Every case for a district alone and for one in a group of three.
// The kernel's functions are handed in, so a test can hand in one that spoils a record or refuses it.
import { err, LATTICE, recomputeLevelDigest, type LatticePoint } from '@plat/kernel';
import type { LiveEntry } from '@plat/model';
import { loadWorkLimits, type WorkLimitsTable } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { BentCutFabric } from '../../../src/index.js';
import { MOST_COMMITS, planInGroups, type Planned } from '../../../src/infill/plan/groups.js';
import { AS_THE_ARENA, planDistrict, type DistrictPlan, type PlanHow, type PlanInput } from '../../../src/infill/plan/ladder.js';
import type { PlanParts, SubdivisionRecord } from '../../../src/infill/plan/parts.js';
import { townStage, type AskedDistrict } from '../../../src/infill/plan/write.js';
import { fixture, GROUND, P, type Fixture, type FixtureWay } from '../fabric/support.js';
import { drawing, inputOf, lanePoints, PARTS, townOf } from './support.js';

const SIDE = 16_000;
const REAR: Partial<PlanInput> = { tables: { interior: drawing('rearPlots') } };
const TREE: PlanHow = { ...AS_THE_ARENA, byTree: true };

/** The left sides of the squares of a case: the one the case is about first. */
const ALONE: readonly number[] = [0];
const THREE: readonly number[] = [0, 30_000, -30_000];
/** Square districts between ring roads of their own, none near another: one group. `more` ways stand outside them. */
const squares = (lefts: readonly number[], seed: number, more: readonly FixtureWay[] = []): Fixture =>
  fixture(60_000, [
    ...lefts.map((x, i): FixtureWay => ({ id: `way:ring${String(i)}`, cls: 'secondary', widthCm: 600, points: [P(x, 0), P(x + SIDE, 0), P(x + SIDE, SIDE), P(x, SIDE)], closed: true })),
    ...more,
  ], lefts.map((x) => ({ seeds: [P(x + 5000, 5000)], prosperity: 0.3, density: 0.5 })), { seed });

/** Does a record belong to the first square? */
const ofFirst = (r: SubdivisionRecord): boolean => Math.min(...Array.from(r.x)) >= 0 && Math.max(...Array.from(r.x)) <= SIDE;

interface Run {
  readonly f: Fixture;
  readonly planned: Planned<AskedDistrict>[];
  readonly told: Record<string, number>;
  readonly live: LiveEntry[];
  readonly result: ReturnType<ReturnType<typeof townStage>['result']>;
}
/**
 * A fixture's districts, those of `only` or all, planned in groups and written by the stage of write.ts. Each is asked for with a
 * test's fault in its context, a kerb that cannot be read: neither the plan nor today's form may meet it.
 */
function run(f: Fixture, parts: PlanParts, only: readonly number[] = f.districts.map((_, i) => i)): Run {
  const told: Record<string, number> = {};
  const sc = { report: { warning: (code: string, n = 1) => void (told[code] = (told[code] ?? 0) + n) } };
  const live = [...(f.input.live ?? [])];
  const asked = only.map((i): AskedDistrict => ({ district: f.districts[i].district.id, lineage: f.districts[i].lineage, record: f.districts[i].district, ctx: { ...inputOf(f, i, REAR), faults: { kerbRead: () => err('E_OUT_OF_RANGE', 'a test\'s fault') } } }));
  const shared = { ways: new Map(f.ways.map((w) => [w.id, w])), widths: f.widths, live, seams: [...f.seams] };
  const stage = townStage({ k: f.k, key: GROUND, sc }, shared, parts);
  const planned = planInGroups(asked, stage, parts, TREE);
  const first = planned.find((x) => x.job.district === f.districts[0].district.id);
  if (first === undefined) return { f, planned, told, live, result: stage.result(planned[0]) };
  return { f, planned, told, live, result: stage.result(first) };
}
const root = (f: Fixture): string => String(recomputeLevelDigest(f.plat, 1));
const firstOf = (r: Run): Planned<AskedDistrict> => r.planned.find((x) => x.job.district === r.f.districts[0].district.id) as Planned<AskedDistrict>;
const chainText = (c: readonly LatticePoint[]): string => c.map((q) => `${String(q.x)},${String(q.y)}`).join(' ');
/** The first square planned with some lanes barred, on a fixture as built. */
const barring = (f: Fixture, chains: readonly (readonly LatticePoint[])[]): DistrictPlan => planDistrict(townOf(f), inputOf(f, 0, REAR), PARTS, TREE, undefined, chains);

/** The others of a group: written, each with its first plan. */
function othersWritten(r: Run): void {
  const others = r.planned.filter((x) => x !== firstOf(r));
  expect(others).toHaveLength(r.f.districts.length - 1);
  expect(new Set(r.planned.map((x) => x.group)), 'one group').toEqual(new Set([0]));
  for (const x of others) {
    expect([x.commit, x.today, x.refused]).toEqual([0, null, null]);
    expect(x.plan?.lanes.length).toBeGreaterThan(8);
    for (const l of x.plan?.lanes ?? []) expect(r.f.widths.get(l.id)).toBe(l.widthCm);
  }
}

/** A run whose first district stands on a plan made again once, without the lane `chain`: its plan, its map, what it handed on. */
function plannedAgain(r: Run, make: () => Fixture, chain: readonly LatticePoint[]): void {
  const x = firstOf(r);
  expect([x.commit, x.today, x.refused]).toEqual([1, null, null]);
  const want = barring(make(), [chain]);
  if (x.plan === null) throw new Error('no plan');
  expect(x.plan.lanes.map((l) => l.id)).toEqual(want.lanes.map((l) => l.id));
  expect(lanePoints(x.plan)).toEqual(lanePoints(want));
  expect(x.plan.report).toEqual(want.report);
  expect(x.plan.lanes.map((l) => chainText(l.chain))).not.toContain(chainText(chain));
  expect(x.plan.report.rungs.filter((u) => u.why === 'barred').length).toBeGreaterThan(0);
  othersWritten(r);
  // What the refused plan wrote is gone: the map is that of the second plan alone, and nothing of the first was handed on.
  const twin = make();
  const straight = run(twin, { ...PARTS, cutNet: barringCuts(chain) });
  expect(firstOf(straight).commit).toBe(0);
  expect(root(r.f)).toBe(root(twin));
  expect([...r.f.widths].sort()).toEqual([...twin.widths].sort());
  expect(r.live.map((e) => e.id).sort()).toEqual(straight.live.map((e) => e.id).sort());
  expect(r.told).toEqual(straight.told);
}
/** A cut of the net that refuses one chain: the arena of a plan that never had that lane, made without the bar list. */
const barringCuts = (chain: readonly LatticePoint[]): PlanParts['cutNet'] => (net, face, cut, rows) =>
  chainText(cut) === chainText(chain) ? { ok: false, code: 'E_NOT_TWO_CROSSINGS', detail: 'barred by the test' } : PARTS.cutNet(net, face, cut, rows);

/** The parts with the first record of the first square changed, once; `spoil` gives the lane it spoiled. */
function spoiling(spoil: (r: SubdivisionRecord, x: number[], y: number[]) => number): { parts: PlanParts; lane: () => number; records: () => number } {
  let lane = -1;
  let records = 0;
  const parts: PlanParts = {
    ...PARTS,
    recordOf: (net, rows) => {
      const r = PARTS.recordOf(net, rows);
      if (!ofFirst(r)) return r;
      records += 1;
      if (records > 1) return r;
      const [x, y] = [Array.from(r.x), Array.from(r.y)];
      lane = spoil(r, x, y);
      return { ...r, x, y };
    },
  };
  return { parts, lane: () => lane, records: () => records };
}

const both = [['alone', ALONE], ['in a group of three', THREE]] as const;

describe('a plan refused is made again without its lane (line 2)', () => {
  it.each(both)('two new points of a lane drawn within the attraction: the proof names the lane by its edge, %s', { timeout: 300_000 }, (_, lefts) => {
    // The first record edge between two points of a lane's own, neither of them a landing; over seeds, for not every plan has one.
    const between = (r: SubdivisionRecord): number => {
      const nS = r.standing.length;
      const landed = new Set(r.outline.flatMap((q) => q.pieces.slice(1).map((e) => r.origin[2 * e])));
      const free = (v: number): boolean => v >= nS && r.split[v - nS] === 0 && !landed.has(v);
      return Array.from(r.rows).findIndex((lane, e) => lane >= 0 && free(r.origin[2 * e]) && free(r.origin[2 * e + 1]));
    };
    const spoil = (r: SubdivisionRecord, x: number[], y: number[]): number => {
      const e = between(r);
      const [a, b] = [r.origin[2 * e], r.origin[2 * e + 1]];
      // 25 cm along the axis the edge runs along most, on its own side: what the insertion would draw together, and no nearer than minEdge.
      if (Math.abs(x[b] - x[a]) >= Math.abs(y[b] - y[a])) [x[b], y[b]] = [x[a] + Math.sign(x[b] - x[a]) * LATTICE.minEdgeCm, y[a]];
      else [x[b], y[b]] = [x[a], y[a] + Math.sign(y[b] - y[a]) * LATTICE.minEdgeCm];
      return r.rows[e];
    };
    let seed = 1;
    const has = (s: number): boolean => between(PARTS.recordOf(barring(squares(ALONE, s), []).town.net, [])) >= 0;
    while (seed < 60 && !has(seed)) seed += 1;
    expect(LATTICE.minEdgeCm).toBeLessThan(LATTICE.attractCm);
    const make = (): Fixture => squares(lefts, seed);
    const plan = barring(make(), []);
    const s = spoiling(spoil);
    const refusals: string[] = [];
    const r = run(make(), {
      ...s.parts,
      proveSubdivision: (record) => {
        const p = PARTS.proveSubdivision(record);
        if (!p.ok) refusals.push(p.detail);
        return p;
      },
    });
    expect(refusals).toEqual([expect.stringMatching(/^subdivision attract: .* at the edge /)]);
    expect(s.records(), 'one record a plan').toBe(2);
    plannedAgain(r, make, plan.lanes[s.lane()].chain);
  });

  it.each(both)('a lane\'s end 24 cm from a way outside the district: refused at the commit, whose row names points alone, %s', { timeout: 300_000 }, (_, lefts) => {
    // A second way 27 cm outside the south street; the first lane that ends on that street ends 3 cm nearer to it.
    const beside: FixtureWay = { id: 'way:beside', cls: 'lane', widthCm: 100, points: [P(500, -27), P(SIDE - 500, -27)] };
    const make = (): Fixture => squares(lefts, 3, [beside]);
    const plan = barring(make(), []);
    let end = '';
    const s = spoiling((record, x, y) => {
      const v = Array.from(record.x).findIndex((_q, i) => i >= record.standing.length && y[i] === 0 && x[i] > 1000 && x[i] < SIDE - 1000);
      end = `${String(x[v])},0`;
      y[v] = -3;
      return plan.lanes.findIndex((l) => lanePoints({ ...plan, lanes: [l] })[0].split(' ').includes(end));
    });
    const proofs: boolean[] = [];
    const doors: boolean[] = [];
    const parts: PlanParts = {
      ...s.parts,
      proveSubdivision: (record) => {
        const p = PARTS.proveSubdivision(record);
        proofs.push(p.ok);
        return p;
      },
      loadSubdivision: (o, record) => {
        const l = PARTS.loadSubdivision(o, record);
        doors.push(l.ok);
        return l;
      },
    };
    const r = run(make(), parts);
    expect(end).not.toBe('');
    // The proof and the door pass it: the refusal is the commit's. In a group the batch is refused whole and each is written alone.
    expect([proofs.every((x) => x), doors.every((x) => x)]).toEqual([true, true]);
    expect(doors).toHaveLength(lefts.length === 1 ? 2 : 3 + 3 + 1);
    expect(s.records(), 'one record a plan, proved, loaded with the group and loaded alone').toBe(2);
    plannedAgain(r, make, plan.lanes[s.lane()].chain);
  });
});

it('a group whose plans all hold is one batch, and so is a district alone', { timeout: 300_000 }, () => {
  for (const lefts of [ALONE, THREE]) {
    const f = squares(lefts, 3);
    const { version } = f.plat;
    const r = run(f, PARTS);
    othersWritten(r);
    expect([firstOf(r).commit, firstOf(r).today]).toEqual([0, null]);
    expect(f.plat.version).toBe(version + 1);
  }
});

/** The first square cut by today's form, beside others planned: the map, the widths, the live list, the warnings and its records. */
function asToday(r: Run, make: () => Fixture): void {
  othersWritten(r);
  const f = make();
  const others = f.districts.map((_, i) => i).slice(1);
  const twin = others.length === 0 ? { told: {} as Record<string, number>, live: [...(f.input.live ?? [])] } : run(f, PARTS, others);
  const sc = { report: { warning: (code: string, n = 1) => void (twin.told[code] = (twin.told[code] ?? 0) + n) } };
  const today = BentCutFabric.partition(f.districts[0].district, f.seams, { ...inputOf(f, 0, REAR), live: twin.live }, sc, f.k);
  if (!today.ok || !r.result.ok) throw new Error('today\'s form refused the square');
  expect(r.result.value).toEqual(today.value);
  expect(today.value.ways.length).toBeGreaterThan(8);
  expect(r.result.value.blockFaces.every((b) => !('land' in b))).toBe(true);
  expect(root(r.f)).toBe(root(f));
  // Entered once: by `partition` itself.
  expect([...r.f.widths].sort()).toEqual([...f.widths].sort());
  expect(r.live.map((e) => e.id).sort()).toEqual(twin.live.map((e) => e.id).sort());
  expect(new Set(r.live.map((e) => e.id)).size).toBe(r.live.length);
  expect(r.told).toEqual(twin.told);
}

describe('today\'s form at the end (line 2)', () => {
  it.each(both)('a proof that refuses every record by an edge of its first lane: eight plans made again, nine first lanes on nine chains, then today\'s form, %s', { timeout: 300_000 }, (_, lefts) => {
    const make = (): Fixture => squares(lefts, 3);
    const firsts: string[] = [];
    const r = run(make(), {
      ...PARTS,
      proveSubdivision: (record) => {
        if (!ofFirst(record)) return PARTS.proveSubdivision(record);
        expect(record.rowSets.length).toBeGreaterThan(8);
        const mine = Array.from(record.rows).flatMap((lane, e) => (lane === 0 ? [[2 * e, 2 * e + 1].map((h) => `(${String(record.x[record.origin[h]])}, ${String(record.y[record.origin[h]])})`)] : []));
        firsts.push(mine.map((q) => q.slice().sort().join()).sort().join(' '));
        return { ok: false, code: 'E_INVARIANT', detail: `subdivision meet: refused by the test at the edge ${mine[0].join('–')}` };
      },
    });
    const x = firstOf(r);
    expect(MOST_COMMITS).toBe(8);
    expect([x.commit, x.plan, x.refused]).toEqual([8, null, null]);
    expect(x.today).toMatchObject({ code: 'E_INVARIANT', lane: 0, detail: expect.stringContaining('refused by the test') as string });
    expect(firsts).toHaveLength(9);
    expect(new Set(firsts).size).toBe(9);
    asToday(r, make);
  });

  it.each(both)('a proof that refuses and names no edge: no plan is made again, today\'s form at once, %s', { timeout: 300_000 }, (_, lefts) => {
    const make = (): Fixture => squares(lefts, 3);
    let records = 0;
    const r = run(make(), {
      ...PARTS,
      proveSubdivision: (record) => {
        if (!ofFirst(record)) return PARTS.proveSubdivision(record);
        records += 1;
        return { ok: false, code: 'E_INVARIANT', detail: 'subdivision area: refused by the test' };
      },
    });
    const x = firstOf(r);
    expect([x.commit, x.plan, x.refused, records]).toEqual([0, null, null, 1]);
    expect(x.today).toEqual({ code: 'E_INVARIANT', detail: 'subdivision area: refused by the test', lane: -1 });
    asToday(r, make);
  });
});

/** The shipped work limits with a fixed number of candidates a district. */
function candidates(floor: number): WorkLimitsTable {
  const shipped = loadWorkLimits();
  const law: WorkLimitsTable['law'] = (c) => (c === 'cut.candidates' ? { ...shipped.law(c), unit: 'fixed', perUnit: 0, floor } : shipped.law(c));
  return { ...shipped, table: shipped.table, laws: shipped.laws, has: (c: string) => shipped.has(c as never), law } as WorkLimitsTable;
}

describe('a record the door refuses', () => {
  it.each(both)('after the others of its batch: the batch is rolled back whole, no lane is named, today\'s form cuts it, %s', { timeout: 300_000 }, (_, lefts) => {
    const make = (): Fixture => squares(lefts, 3);
    const doors: string[] = [];
    const r = run(make(), {
      ...PARTS,
      loadSubdivision: (o, record) => {
        const first = ofFirst(record);
        doors.push(first ? 'refused' : 'loaded');
        return first ? err('E_KEPT', 'subdivision: refused by the test') : PARTS.loadSubdivision(o, record);
      },
    });
    expect(doors.filter((x) => x === 'refused')).toHaveLength(lefts.length === 1 ? 1 : 2);
    const x = firstOf(r);
    expect([x.commit, x.plan, x.today, x.refused]).toEqual([0, null, { code: 'E_KEPT', detail: 'subdivision: refused by the test', lane: -1 }, null]);
    asToday(r, make);
  });
});

describe('the bar list (ladder.ts)', () => {
  it('a try on a barred chain, laid either way round, is charged as a candidate and refused `barred`; the lane in its place takes its id', { timeout: 300_000 }, () => {
    for (const how of [TREE, AS_THE_ARENA]) {
      const f = squares(ALONE, 3);
      const plan = (chains: readonly (readonly LatticePoint[])[], limit?: number): DistrictPlan =>
        planDistrict(townOf(f), inputOf(f, 0, limit === undefined ? REAR : { tables: { ...REAR.tables, workLimits: candidates(limit) } }), PARTS, how, undefined, chains);
      const free = plan([]);
      const { chain, id } = free.lanes[0];
      const [a, b] = [plan([chain]), plan([chain.slice().reverse()])];
      expect(lanePoints(b)).toEqual(lanePoints(a));
      const root0 = free.report.rungs[0].face;
      const tries = (p: DistrictPlan): (string | undefined)[] => p.report.rungs.filter((r) => r.face === root0).map((r) => r.why ?? r.outcome);
      const before = tries(free).slice(0, -1);
      expect(tries(a)).toEqual([...before, 'barred', 'cut']);
      expect(a.lanes[0].id).toBe(id);
      expect(chainText(a.lanes[0].chain)).not.toBe(chainText(chain));
      // Charged like any other: under a limit of the candidates the first cut took there is that lane, and none once it is barred.
      let limit = 1;
      while (plan([], limit).lanes.length === 0) limit += 1;
      expect(plan([], limit).lanes[0].id).toBe(id);
      expect(plan([chain], limit).lanes).toEqual([]);
      expect(plan([chain], limit + 1).lanes[0].id).toBe(id);
      // Another chain bars nothing.
      expect(plan([chain.slice(0, -1)]).report).toEqual(free.report);
    }
  });
});
