// The write of a plan and what is made of it (src/infill/plan/write.ts, prove.ts; M0-b-03, hardening round S12, lines 1 and 2), on hand
// districts: S8's output by the plan against the arena ladder's on the exact edge, what is handed on; the proof's two tests of
// the layout's own. bench/test/plan-first/ holds the same on towns and on stress faces, and the loader to the arena's own doors.
import { err, ok, recomputeLevelDigest } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { BentCutFabric, runS8, type FabricStrategy, type S8Output } from '../../../src/index.js';
import { districtBatch, type FabricStageContext } from '../../../src/infill/bentCutFabric.js';
import { AS_THE_ARENA, planDistrict, type DistrictPlan } from '../../../src/infill/plan/ladder.js';
import { PARTS, type SubdivisionRecord } from '../../../src/infill/plan/parts.js';
import { faceUnanswered, laneOf, provePlan, recordOfPlan } from '../../../src/infill/plan/prove.js';
import { readDistrict } from '../../../src/infill/plan/town.js';
import { handOn, loaderOf, resultOf } from '../../../src/infill/plan/write.js';
import { ARENA, fixture, GROUND, needleWedge, P, twoDistricts, type Fixture, type FixtureWay } from '../fabric/support.js';
import { BANDS, drawing, exactEdge, inputOf, planOf, townOf } from './support.js';

const LOAD = loaderOf(PARTS);

/** Each district planned as the arena's ladder cuts, proved, written and handed on at its turn. */
const planned: FabricStrategy = {
  ...BentCutFabric,
  partition: (d, seams, ctx, sc, k) => {
    const plan = planDistrict(readDistrict(k.plat(ctx.key), ctx.key, d.id, ctx.widths, seams, PARTS), ctx, PARTS, AS_THE_ARENA);
    const record = recordOfPlan(plan, PARTS);
    expect(provePlan(plan, record, PARTS)).toBeNull();
    const w = LOAD([{ plan, record, input: ctx }], { k, key: ctx.key, sc });
    if (!w.ok) return err(w.code, w.detail);
    const r = resultOf(plan, seams, ctx.epoch);
    handOn(r, ctx, sc);
    return ok(r);
  },
};

interface Side {
  readonly out: S8Output;
  readonly widths: [string, number][];
  readonly told: Record<string, number>;
  readonly root: string;
}
/** S8 on a fixture under the test's bands with the arena's ladder or the plan, and all it leaves. */
function s8(f: Fixture, plan: boolean, tables: { interior: ReturnType<typeof drawing> }): Side {
  const told: Record<string, number> = {};
  const report = { warning: (code: string, n = 1) => void (told[code] = (told[code] ?? 0) + n), invariant: () => undefined };
  const districts = f.input.districts.map((d) => ({ ...d, bands: BANDS }));
  const r = runS8({ ...f.input, districts, tables, ...(plan ? { fabrics: new Map([['bent-cut', planned]]) } : { ...ARENA, faults: { kerbRead: exactEdge } }) }, { report } as never);
  if (!r.ok) throw new Error(r.detail);
  return { out: r.value, widths: [...f.widths], told, root: String(recomputeLevelDigest(f.plat, 1)) };
}
/** The output without the list of a block's other land, which must be empty. */
function plain(out: S8Output): S8Output {
  const blockFaces = out.infill.blockFaces.map((b) => {
    const { land, ...rest } = b as typeof b & { land?: readonly unknown[] };
    expect(land ?? []).toEqual([]);
    return rest;
  });
  return { ...out, infill: { ...out.infill, blockFaces } };
}

describe('S8\'s output made of the plan is the arena ladder\'s (line 1)', () => {
  const cases: [string, () => Fixture, Parameters<typeof drawing>[0]][] = [
    ['two districts with a seam, back lanes', () => twoDistricts(), 'backLane'],
    ['two districts with a seam, alleys', () => twoDistricts({ seed: 3 }), 'throughAlley'],
    ['the needle wedge, courts', () => needleWedge(), 'court'],
  ];
  it.each(cases)('%s: lanes, blocks with their seeds and stop records, junctions, seams, the report, the live list; the widths, the warnings, the map', { timeout: 300_000 }, (_, make, treatment) => {
    const tables = { interior: drawing(treatment) };
    const [a, b] = [s8(make(), false, tables), s8(make(), true, tables)];
    expect({ ...b, out: plain(b.out) }).toStrictEqual(a);
    // Something of each was there.
    const { infill, lanes, blocks } = b.out;
    expect(lanes.length).toBeGreaterThan(20);
    expect(blocks.length).toBeGreaterThan(20);
    expect(infill.blockFaces.filter((x) => x.stop !== null && x.seeds.length > 0).length).toBeGreaterThan(20);
    expect(infill.live.length).toBeGreaterThan(lanes.length + blocks.length);
    if (treatment !== 'court') {
      expect(infill.seams.flatMap((s) => s.portals).length).toBeGreaterThan(2);
      expect(infill.blockFaces.some((x) => x.seeds.length > 1)).toBe(true);
    }
  });

  it('a plan without a lane writes nothing: no batch, and its records all the same', () => {
    const f = fixture(60_000, [{ id: 'way:ring', cls: 'lane', widthCm: 300, points: [P(0, 0), P(3000, 0), P(3000, 2000), P(0, 2000)], closed: true }], [{ seeds: [P(1000, 1000)], prosperity: 0.3, density: 0.5 }]);
    const { version } = f.plat;
    const out = s8(f, true, { interior: drawing('rearPlots') }).out;
    expect([out.lanes.length, out.blocks.length, out.infill.report.districts.length]).toEqual([0, 1, 1]);
    expect(f.plat.version).toBe(version);
  });

  it('the batch is the one `partition` asks for, through the runner\'s door where the context has one: of a district its own, of several the stage\'s, the limits summed', { timeout: 300_000 }, () => {
    const square = (x: number, i: number): FixtureWay => ({ id: `way:ring${String(i)}`, cls: 'secondary', widthCm: 600, points: [P(x, 0), P(x + 16_000, 0), P(x + 16_000, 16_000), P(x, 16_000)], closed: true });
    const f = fixture(60_000, [square(0, 0), square(30_000, 1)], [0, 30_000].map((x) => ({ seeds: [P(x + 5000, 5000)], prosperity: 0.3, density: 0.5 })));
    const items = [0, 1].map((i) => {
      const input = inputOf(f, i, { tables: { interior: drawing('rearPlots') } });
      const plan = planDistrict(townOf(f, i), input, PARTS, AS_THE_ARENA);
      return { plan, record: recordOfPlan(plan, PARTS), input };
    });
    const want = items.map((x, i) => districtBatch(f.plat, f.districts[i].district, f.seams, x.input).spec);
    expect(want.every((w) => w.workLimit > 0)).toBe(true);
    const asked: unknown[] = [];
    const batch: NonNullable<FabricStageContext['batch']> = (spec) => {
      asked.push(spec);
      return err('E_INVARIANT', 'only asked');
    };
    const to = { k: f.k, key: GROUND, sc: { batch } };
    expect(LOAD([items[1]], to).ok).toBe(false);
    expect(LOAD(items, to).ok).toBe(false);
    const spec = { key: GROUND, level: 1, counter: 'cut.kernelCalls', counts: {}, onFail: 'reject' };
    expect(asked).toEqual([
      { ...spec, batch: want[1].batch, workLimit: want[1].workLimit },
      { ...spec, batch: { kind: 'stage', stage: want[0].stage }, workLimit: want[0].workLimit + want[1].workLimit },
    ]);
  });

  it('a seam the plan was not handed is not passed over', () => {
    const f = twoDistricts();
    const plan = planOf(f, {}, { tables: { interior: drawing('rearPlots') } });
    expect(resultOf(plan, f.seams, 0).portals.length).toBeGreaterThan(0);
    expect(() => resultOf(plan, [], 0)).toThrow('is none of those the plan was handed');
  });
});

describe('the layout\'s own two tests beside the kernel\'s proof (line 2)', () => {
  const plan = (): DistrictPlan => planOf(twoDistricts(), {}, { tables: { interior: drawing('backLane') } });

  it('every face is answered for: one left out, one named twice, a block the plan does not have', () => {
    const p = plan();
    const said = (ended: DistrictPlan['ended'], cut = 0): string | null => faceUnanswered({ ...p, ended, counts: { ...p.counts, further: { ...p.counts.further, cut } } });
    expect(said(p.ended)).toBeNull();
    const [first] = p.ended;
    expect(said(p.ended.slice(1))).toBe(`the face ${String(first.face)} is no block and is not said to have no land of its own`);
    expect(said([...p.ended, first])).toBe(`the face ${String(first.face)} ended twice, and no further part was cut`);
    expect(said([...p.ended, first], 1), 'after a further part\'s cut').toBeNull();
    expect(said([{ ...first, block: -1 }, ...p.ended.slice(1)]), 'no land of its own').toBeNull();
    expect(said([{ ...first, block: p.blockFaces.length }, ...p.ended.slice(1)])).toContain('which the plan does not have');
    expect(said([...p.ended, { face: p.town.net.faces.length, block: 0 }])).toContain('is none of the');
    // In the proof it comes first and names no lane.
    expect(provePlan({ ...p, ended: p.ended.slice(1) }, recordOfPlan(p, PARTS), PARTS)).toMatchObject({ code: 'E_INVARIANT', lane: -1 });
  });

  it('the lane a refusal belongs to: by the row set of the edge named; for a piece of a standing edge, and for the commit\'s row, the lane that ends on a point named', () => {
    const p = plan();
    const r = recordOfPlan(p, PARTS);
    if (r === null) throw new Error('no lane');
    const text = (v: number): string => `(${String(r.x[v])}, ${String(r.y[v])})`;
    const edge = (e: number, swap = false): string => (swap ? [2 * e + 1, 2 * e] : [2 * e, 2 * e + 1]).map((h) => text(r.origin[h])).join('–');
    let own = 0;
    for (let e = 0; e < r.rows.length; e += 1) {
      if (r.rows[e] < 0) continue;
      own += 1;
      expect(laneOf(r, `subdivision meet: two edges meet off a shared vertex at the edge ${edge(e, e % 2 === 1)}`)).toBe(r.rows[e]);
    }
    expect(own).toBeGreaterThan(p.lanes.length);
    // The lanes' ends, as the plan has them: the last laid where several end.
    const at = (v: number): string => `(${String(p.town.net.x[v])}, ${String(p.town.net.y[v])})`;
    const ends = new Map(p.lanes.flatMap((l, i) => l.on.ends.map((end) => [at(end.vertex), i] as const)));
    let pieces = 0;
    for (const q of r.outline.filter((x) => x.pieces.length > 1)) {
      for (const e of q.pieces) {
        pieces += 1;
        const [a, b] = [ends.get(text(r.origin[2 * e])), ends.get(text(r.origin[2 * e + 1]))];
        expect(laneOf(r, `subdivision clearance: an edge is shorter than minEdge at the edge ${edge(e)}`)).toBe(a ?? b);
      }
    }
    expect(pieces).toBeGreaterThan(3);
    for (const [q, lane] of ends) {
      expect(laneOf(r, `clearance: the vertex ${q} stands within minEdge of the edge (900000, 1)–(900000, 2) (§3.10)`)).toBe(lane);
      expect(laneOf(r, `clearance: the edge (900000, 1)–(900000, 2) stands within minEdge of the vertex ${q} (§3.10)`)).toBe(lane);
    }
    // The commit's row reads ends alone, and a point no lane ends on names none.
    expect(laneOf(r, 'clearance: the vertex (900000, 0) stands within minEdge of the edge (900000, 1)–(900000, 2) (§3.10)')).toBe(-1);
    expect(laneOf(r, 'the batch exceeded its work limit')).toBe(-1);
  });

  it('of several lanes that end on one point the last laid, of several points the first; a lane that only passes a point does not end there', () => {
    // Three lanes: A–B, B–C–D (a corner at C), E–C.
    const [A, B, C, D, E] = [0, 1, 2, 3, 4];
    const r = { x: [0, 100, 200, 300, 200], y: [0, 0, 0, 100, -100], origin: [A, B, B, C, C, D, E, C], rows: [0, 1, 1, 2], rowSets: [[], [], []] } as unknown as SubdivisionRecord;
    expect(laneOf(r, 'clearance: the vertex (100, 0) stands within minEdge of the edge (0, 0)–(7, 7) (§3.10)')).toBe(1);
    expect(laneOf(r, 'clearance: the edge (0, 0)–(300, 100) stands within minEdge of the vertex (100, 0) (§3.10)')).toBe(0);
    expect(laneOf(r, 'clearance: the vertex (200, 0) stands within minEdge of the edge (0, 0)–(7, 7) (§3.10)'), 'E–C ends at the corner of the second').toBe(2);
    expect(laneOf({ ...r, rows: [0, 1, 1, 1] } as SubdivisionRecord, 'clearance: the vertex (200, 0) stands within minEdge of the edge (0, 0)–(7, 7) (§3.10)'), 'no lane ends there: the next point').toBe(0);
    expect(laneOf(r, 'subdivision meet: two edges meet at the edge (300, 100)–(200, 0)'), 'by the edge, not by an end').toBe(1);
  });
});
