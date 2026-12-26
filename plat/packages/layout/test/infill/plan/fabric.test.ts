// S8 with its registered fabric (src/infill/plan/fabric.ts, src/infill/stage.ts; M0-b-03, hardening round S13, line 1), by hand through
// `runS8`: two districts with a seam and a third apart that holds two reservations, back lanes. All districts of the fabric go
// to it together, once; the output is that of the grouped run's own stage; a fabric without `partitionAll` is asked district by
// district; the commit rung leaves its lines in the report.
import { err, pointLocate, recomputeLevelDigest, STAGES, type KernelTx, type LatticePoint } from '@plat/kernel';
import { compareLineage, type Id } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { BASE_FABRICS, BENT_CUT, BentCutFabric, PlannedFabric, runS8, type FabricStrategy, type S8Input, type S8Output } from '../../../src/index.js';
import type { FabricFaults } from '../../../src/infill/bentCutFabric.js';
import { planInGroups } from '../../../src/infill/plan/groups.js';
import { AT_THE_SWITCH } from '../../../src/infill/plan/ladder.js';
import { PARTS, type SubdivisionRecord } from '../../../src/infill/plan/parts.js';
import { townStage, type AskedDistrict } from '../../../src/infill/plan/write.js';
import { fixture, GROUND, P, waySegments, type Fixture } from '../fabric/support.js';
import { BANDS, drawing, firstPlans, inputOf } from './support.js';

const TABLES = { interior: drawing('backLane') };
const X = 60_000;
const rect = (x: number, y: number, w: number, h: number): LatticePoint[] => [P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)];

/** Two districts either side of an arterial in one ring road, and one apart with two reserved yards in it. */
function town(fabricOfThird: string = BENT_CUT): Fixture {
  const f = fixture(120_000, [
    { id: 'way:ring', cls: 'secondary', widthCm: 600, points: rect(0, 0, 40_000, 20_000), closed: true },
    { id: 'way:art', cls: 'primary', widthCm: 1000, points: [P(20_000, 0), P(20_000, 20_000)] },
    { id: 'way:apart', cls: 'secondary', widthCm: 600, points: rect(X, 0, 24_000, 20_000), closed: true },
  ], [[10_000, 10_000], [30_000, 10_000], [X + 1000, 1000]].map(([x, y]) => ({ seeds: [P(x, y)], prosperity: 0.3, density: 0.5 })), {
    seed: 3,
    extraL1: (k, plat) => {
      const spec: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S3 }, stage: STAGES.S3, rederivesFrom: STAGES.S3, workLimit: 10_000_000 };
      for (const [i, y] of [6000, 13_000].entries()) {
        const owner = `reservation:r${String(i)}`;
        const r = k.tx(spec, (o) => {
          const c = k.geom.insertChain(o, rect(X + 9000, y, 4000, 2000).reverse(), [{ role: 'reserved', entity: owner }], 'mandatory', { closed: true });
          if (!c.ok) return err(c.code, c.detail);
          const at = pointLocate(plat, GROUND, 1, P(X + 10_000, y + 1000));
          return at.on === 'face' ? k.geom.setOwner(o, [at.face], owner) : err('E_INVARIANT', 'the yard');
        });
        if (!r.ok) throw new Error(r.detail);
      }
    },
  });
  const districts = f.input.districts.map((d, i) => ({ ...d, bands: BANDS, district: { ...d.district, fabric: i === 2 ? fabricOfThird : BENT_CUT } }));
  return { ...f, districts, input: { ...f.input, districts, tables: TABLES } };
}

interface Ran {
  readonly out: S8Output;
  readonly told: Record<string, number>;
  /** The scope of each batch, as the runner's door was asked for it. */
  readonly doors: string[];
  readonly root: string;
}
/** S8 on a town through a batch door and a sink that both keep what they get. */
function s8(f: Fixture, patch: Partial<S8Input> = {}): Ran {
  const told: Record<string, number> = {};
  const doors: string[] = [];
  const batch = (spec: Pick<KernelTx, 'key' | 'level' | 'onFail' | 'batch' | 'workLimit'>, fn: Parameters<typeof f.k.tx>[1]): ReturnType<typeof f.k.tx> => {
    doors.push(spec.batch.kind === 'district' ? spec.batch.id : spec.batch.kind);
    return f.k.tx({ key: spec.key, level: spec.level, ops: [], expect: [], onFail: spec.onFail, batch: spec.batch, stage: STAGES.S8, rederivesFrom: STAGES.S8, workLimit: spec.workLimit }, fn);
  };
  const report = { warning: (code: string, n = 1) => void (told[code] = (told[code] ?? 0) + n), invariant: () => undefined };
  const r = runS8({ ...f.input, ...patch }, { report, batch } as never);
  if (!r.ok) throw new Error(r.detail);
  return { out: r.value, told, doors, root: String(recomputeLevelDigest(f.plat, 1)) };
}
const inLineage = (f: Fixture): Id[] => f.districts.slice().sort((a, b) => compareLineage(a.lineage, b.lineage)).map((d) => d.district.id);
const sumOf = (list: readonly Readonly<Record<string, number>>[]): Record<string, number> => {
  const sum: Record<string, number> = {};
  for (const x of list) for (const [code, n] of Object.entries(x)) sum[code] = (sum[code] ?? 0) + n;
  return sum;
};
/** A fabric whose calls are counted, with the districts each was made for. */
function counted(fabric: FabricStrategy, calls: string[][]): FabricStrategy {
  const { partitionAll } = fabric;
  return {
    ...fabric,
    partition: (d, ...rest) => (calls.push([d.id]), fabric.partition(d, ...rest)),
    ...(partitionAll === undefined ? {} : { partitionAll: (all, ...rest) => (calls.push(all.map((x) => x.district)), partitionAll(all, ...rest)) }),
  };
}

describe('S8 hands a fabric that cuts districts together all of its own (line 1)', () => {
  it('the output is that of the grouped run over the same districts, in lineage order, and nothing of it is lost on the way', { timeout: 300_000 }, () => {
    expect(BASE_FABRICS.get(BENT_CUT)).toBe(PlannedFabric);
    const f = town();
    const [handed, widths] = [[...(f.input.live ?? [])], new Map(f.widths)];
    const ran = s8(f);
    const { lanes, blocks, infill } = ran.out;

    // The same districts through the grouped run's stage, on a map of its own.
    const g = town();
    const asked = g.districts.map((d, i): AskedDistrict => ({ district: d.district.id, lineage: d.lineage, record: d.district, ctx: inputOf(g, i, { tables: TABLES }) }));
    const shared = { ways: new Map(g.ways.map((w) => [w.id, w])), widths: g.widths, live: [...(g.input.live ?? [])], seams: g.seams.map((s) => ({ ...s, portals: [...s.portals] })) };
    const stage = townStage({ k: g.k, key: GROUND, sc: {} }, shared, PARTS);
    const planned = firstPlans(planInGroups(asked, stage, PARTS, AT_THE_SWITCH));
    const parts = planned.map((x) => {
      const r = stage.result(x);
      if (!r.ok) throw new Error(r.detail);
      return r.value;
    });
    expect(planned.map((x) => x.job.district)).toEqual(inLineage(f));
    expect(lanes).toEqual(parts.flatMap((x) => x.ways));
    expect(blocks).toEqual(parts.flatMap((x) => x.blocks));
    expect(infill.junctions).toEqual(parts.flatMap((x) => x.junctions));
    expect(infill.blockFaces).toEqual(parts.flatMap((x) => x.blockFaces));
    expect(infill.report).toEqual({ districts: parts.map((x) => x.report), refused: [] });
    expect(infill.seams).toEqual(shared.seams);
    expect(parts.map((x) => x.seams), 'each result has the seams as the whole town left them').toEqual(parts.map(() => infill.seams));
    expect(infill.live).toEqual(shared.live);
    expect(ran.root).toBe(String(recomputeLevelDigest(g.plat, 1)));

    // Something of each, and each once: read off the plans, not off the second run's records.
    const plans = planned.map((x) => x.plan);
    expect(plans.every((p) => p.lanes.length > 8)).toBe(true);
    const minted = plans.flatMap((p) => p.minted);
    expect(infill.live).toHaveLength(handed.length + minted.length);
    expect(new Set(infill.live.map((e) => e.id))).toEqual(new Set([...handed, ...minted].map((e) => e.id)));
    expect([...f.widths].sort()).toEqual([...widths, ...plans.flatMap((p) => p.lanes.map((l): [string, number] => [l.id, l.widthCm]))].sort());
    const warned = sumOf(infill.report.districts.map((d) => d.warnings));
    expect(Object.keys(warned).length).toBeGreaterThan(0);
    expect(ran.told).toEqual(warned);
    const portals = infill.seams.flatMap((s) => s.portals.map((q) => q.id));
    expect(portals.sort()).toEqual(plans.flatMap((p) => p.lanes.flatMap((l) => l.portals.filter((q) => q !== null))).sort());
    const [west, east] = f.districts.map((d) => d.district.id);
    expect(new Set(infill.seams.flatMap((s) => s.portals.map((q) => q.by))), 'both sides of the seam').toEqual(new Set([west, east]));
  });

  it('it is one and the same for the districts handed over in any order', { timeout: 300_000 }, () => {
    const runs = [[0, 1, 2], [2, 1, 0], [1, 2, 0]].map((order) => {
      const f = town();
      return s8(f, { districts: order.map((i) => f.input.districts[i]) });
    });
    expect(runs[1]).toEqual(runs[0]);
    expect(runs[2]).toEqual(runs[0]);
  });

  it('one call for them all, and one batch a group: the district with two holes in the batch of its group; the arena\'s ladder takes a batch a district', { timeout: 300_000 }, () => {
    const f = town();
    const calls: string[][] = [];
    const ran = s8(f, { fabrics: new Map([[BENT_CUT, counted(PlannedFabric, calls)]]) });
    expect(calls).toEqual([inLineage(f)]);
    const [west, east, apart] = f.districts.map((d) => d.district.id);
    // The two at the seam are in two groups; the third shares no vertex with either and goes into the first.
    const second = inLineage(f).filter((id) => id !== apart)[1];
    expect([west, east]).toContain(second);
    expect(ran.doors).toEqual(['stage', second]);
    const holed = ran.out.infill.report.districts.find((d) => d.district === apart);
    expect(holed?.rungs.filter((r) => r.outcome === 'slit').length, 'the holes are met').toBeGreaterThan(0);
    expect(Math.max(...(holed?.faces.map((x) => x.kernelCalls) ?? []))).toBe(1);

    const g = town();
    expect(s8(g, { fabrics: new Map([[BENT_CUT, BentCutFabric]]) }).doors).toEqual(inLineage(g));
  });

  it('a fabric without `partitionAll` beside it gets its own district at its turn, and the planned ones never see it; an unknown fabric is refused by name', { timeout: 300_000 }, () => {
    const f = town('other');
    const [west, east, apart] = f.districts.map((d) => d.district.id);
    const [planned, arena]: string[][][] = [[], []];
    // The arena's ladder under another name: it takes a district of its own name alone.
    const other: FabricStrategy = { ...BentCutFabric, partition: (d, ...rest) => BentCutFabric.partition({ ...d, fabric: BENT_CUT }, ...rest) };
    const ran = s8(f, { fabrics: new Map([[BENT_CUT, counted(PlannedFabric, planned)], ['other', counted(other, arena)]]) });
    expect(planned).toEqual([inLineage(f).filter((id) => id !== apart)]);
    expect(arena).toEqual([[apart]]);
    const { districts, refused } = ran.out.infill.report;
    expect(refused).toEqual([]);
    expect(districts.map((d) => d.district)).toEqual(inLineage(f));
    // Whose blocks list their land: the planned ones' alone.
    const withLand = new Set(ran.out.infill.blockFaces.filter((b) => b.land !== undefined).map((b) => ran.out.blocks.find((x) => x.id === b.block)?.district));
    expect(withLand).toEqual(new Set([west, east]));
    expect(new Set(ran.out.infill.live.map((e) => e.id)).size).toBe(ran.out.infill.live.length);
    expect(ran.told).toEqual(sumOf(districts.map((d) => d.warnings)));

    const g = town('nowhere');
    const lone = s8(g).out.infill.report;
    expect(lone.districts.map((d) => d.district)).toEqual(inLineage(g).filter((id) => id !== apart));
    expect(lone.refused).toEqual([{ district: apart, code: 'not_built', detail: 'no fabric registered for \'nowhere\'' }]);
  });

  it('`partition` is the same for one district: its result, its seams copied, the widths and the live list grown', { timeout: 300_000 }, () => {
    const f = town();
    const ctx = inputOf(f, 0, { tables: TABLES });
    const [live, seams] = [ctx.live.length, f.seams.map((s) => ({ ...s, portals: [...s.portals] }))];
    const r = PlannedFabric.partition(f.districts[0].district, seams, ctx, {}, f.k);
    if (!r.ok) throw new Error(r.detail);
    const v = r.value;
    expect(v.ways.length).toBeGreaterThan(8);
    expect(ctx.live).toHaveLength(live + v.minted.length);
    for (const w of v.ways) expect(ctx.widths.get(w.id)).toBe(w.width);
    expect(seams.flatMap((s) => s.portals), 'the seams handed in stand').toEqual([]);
    expect(v.seams.flatMap((s) => s.portals)).toEqual(v.portals);
    expect(v.portals.length).toBeGreaterThan(0);
  });
});

describe('the commit rung through the stage (line 1)', () => {
  const ofThird = (r: SubdivisionRecord): boolean => Math.min(...Array.from(r.x)) >= X;
  /** A record's edge of its first lane, as a refusal of the proof names one. */
  const edgeOfFirst = (r: SubdivisionRecord): string => {
    const e = Array.from(r.rows).indexOf(0);
    return [2 * e, 2 * e + 1].map((h) => `(${String(r.x[r.origin[h]])}, ${String(r.y[r.origin[h]])})`).join('–');
  };
  const refusing = (times: number, edge: boolean): { readonly faults: FabricFaults; readonly said: string[] } => {
    const said: string[] = [];
    return {
      said,
      faults: {
        prove: (record, real) => {
          if (!ofThird(record) || said.length >= times) return real(record);
          said.push(`subdivision meet: refused by the test${edge ? ` at the edge ${edgeOfFirst(record)}` : ''}`);
          return err('E_INVARIANT', said[said.length - 1]);
        },
      },
    };
  };
  const linesOf = (ran: Ran, id: Id) => ran.out.infill.report.districts.find((d) => d.district === id)?.rungs.filter((r) => r.rung === 'commit');

  it('the proof refused once at the first lane: one line, the barred chain on no lane, the district whole, the others as they were', { timeout: 300_000 }, () => {
    const free = town();
    const plain = s8(free);
    const f = town();
    const third = f.districts[2].district.id;
    const { faults, said } = refusing(1, true);
    const ran = s8(f, { faults });
    expect(linesOf(ran, third)).toEqual([{ face: '', rung: 'commit', attempt: 1, outcome: 'cut', why: `E_INVARIANT ${said[0]}` }]);
    const { districts, refused } = ran.out.infill.report;
    expect(refused).toEqual([]);
    // The edge the proof named is on no lane now, and was on one.
    const [, a, b] = / at the edge \((.*)\)–\((.*)\)$/.exec(said[0]) as RegExpExecArray;
    const has = (x: Fixture, r: Ran): boolean => r.out.lanes.some((l) => waySegments(x.plat, l.id).some((s) => [s, [s[1], s[0]]].some(([p, q]) => `${String(p.x)}, ${String(p.y)}` === a && `${String(q.x)}, ${String(q.y)}` === b)));
    expect([has(free, plain), has(f, ran)]).toEqual([true, false]);
    // Cut to the end, by a plan: every block lists its land, every lane has its line beside the commit's.
    const report = districts.find((d) => d.district === third);
    expect(report?.lanes).toBeGreaterThan(8);
    expect(report?.rungs.filter((r) => r.rung !== 'commit' && (r.outcome === 'cut' || r.outcome === 'slit'))).toHaveLength(report?.lanes ?? -1);
    expect(ran.out.infill.blockFaces.every((x) => x.land !== undefined)).toBe(true);
    for (const id of inLineage(f).filter((x) => x !== third)) {
      expect(linesOf(ran, id)).toEqual([]);
      expect(districts.find((d) => d.district === id)).toEqual(plain.out.infill.report.districts.find((d) => d.district === id));
    }
  });

  it('refused again and again: a line for each, in order, the last for the arena\'s ladder, which is handed no fault', { timeout: 300_000 }, () => {
    const f = town();
    const third = f.districts[2].district.id;
    const { faults, said } = refusing(Infinity, true);
    const ran = s8(f, { faults: { ...faults, takeOutFails: true, kerbRead: () => err('E_OUT_OF_RANGE', 'a test\'s fault') } });
    expect(linesOf(ran, third)).toEqual(said.map((why, i) => ({ face: '', rung: 'commit', attempt: i + 1, outcome: i < 8 ? 'cut' : 'none', why: `E_INVARIANT ${why}` })));
    expect(said).toHaveLength(9);
    expect(ran.out.infill.report.refused).toEqual([]);
    const blocks = new Set(ran.out.blocks.filter((b) => b.district === third).map((b) => b.id));
    expect(blocks.size).toBeGreaterThan(8);
    expect(ran.out.infill.blockFaces.filter((b) => b.land === undefined).map((b) => b.block).sort()).toEqual([...blocks].sort());

    const g = town();
    const none = refusing(1, false);
    expect(linesOf(s8(g, { faults: none.faults }), g.districts[2].district.id)).toEqual([{ face: '', rung: 'commit', attempt: 1, outcome: 'none', why: `E_INVARIANT ${none.said[0]}` }]);
  });
});
