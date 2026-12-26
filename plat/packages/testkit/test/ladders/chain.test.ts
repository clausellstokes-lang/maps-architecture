// M0-x-05: the base chain the rung fixtures run on (C-0077, C-0269) — M0-x-04's registrations and M0-x-02's runner, the
// product cut after a stage (the later stages registered, run as no-ops, so S3's trace keeps S5's rank), and each
// replaced adapter composing its stage's own Stage object from base.ts's exported pieces. With no option the
// replacements reproduce the registered adapters exactly: the same model digest at every stage end, the same report.
import { BASE_FABRICS, BENT_CUT, granularityBands, PlannedFabric, type FabricStrategy, type FieldsPass1, type S8Output } from '@plat/layout';
import { rungProfile } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { ladderChain, ladderSmallFlat, ladderSmallRiver, type ChainSpec } from '@plat/testkit';
import { BUGS_LEAF, readRun } from '../../src/ladders/readers.js';

const roots = (r: ReturnType<typeof ladderChain>): string[] => [...r.model.stageRoots].map(([k, v]) => `${k}:${v.join(',')}`);

function same(spec: ChainSpec): void {
  const a = ladderChain(spec);
  const b = ladderChain({ ...spec, replaceAll: true });
  expect(a.report.bugs).toEqual([]);
  expect(roots(b)).toEqual(roots(a));
  expect([...b.model.root]).toEqual([...a.model.root]);
  expect(JSON.stringify(b.report)).toBe(JSON.stringify(a.report));
  expect([...b.model.data.keys()].sort()).toEqual([...a.model.data.keys()].sort());
}

describe('the replaced adapters reproduce the registered ones (no option)', () => {
  it('the small flat town (60 ha walled, seed 1) through S8: S3, S4, S5, S6 with the fields, S8 replaced — the same digests and report', { timeout: 600_000 }, () => {
    same({ blueprint: ladderSmallFlat('flat', 60), seed: 1, until: 'S8' });
  });

  it('the small river town (seed 2) through S4: S3 and S4 replaced over S1’s river and crossing sites — the same digests and report', { timeout: 600_000 }, () => {
    same({ blueprint: ladderSmallRiver(), seed: 2, until: 'S4' });
  });
});

describe('the cut and the overrides', () => {
  it('cut after S3: every base stage stays in the order, S4 – S8 write nothing, their stage-end digests S3’s', { timeout: 300_000 }, () => {
    const r = ladderChain({ blueprint: ladderSmallFlat('flat', 60), seed: 1, until: 'S3' });
    expect(r.model.order).toEqual(['S1', 'S3', 'S4', 'S5', 'S6', 'S8']);
    expect(r.model.data.has('s3.slice')).toBe(true);
    for (const k of ['s4', 's5', 's6', 'fields', 'infill']) expect(r.model.data.has(k), k).toBe(false);
    const s3 = r.model.stageRoots.get('S3');
    for (const st of ['S4', 'S5', 'S6', 'S8']) expect(r.model.stageRoots.get(st), st).toEqual(s3);
    expect(r.report.bugs).toEqual([]);
  });

  it('a stage name outside the base order is refused', () => {
    expect(() => ladderChain({ blueprint: ladderSmallFlat(), seed: 1, until: 'S7' as never })).toThrow(/no stage of the base order/);
  });

  it('S8’s district filter keeps the named district alone', { timeout: 300_000 }, () => {
    const town = { blueprint: ladderSmallFlat(), seed: 2 };
    const idsOf = (r: ReturnType<typeof ladderChain>): string[] => (r.model.data.get('districts') as { readonly id: string }[]).map((d) => d.id);
    // The name is the run's own, never a stored id (the stages before S8 move the districts): the last S6 leaves.
    const ids = idsOf(ladderChain({ ...town, until: 'S6' }));
    expect(ids.length).toBeGreaterThan(1);
    const named = ids[ids.length - 1];
    const r = ladderChain({ ...town, until: 'S8', override: { S8: { districts: [named] } } });
    const infill = r.model.data.get('infill') as S8Output['infill'];
    expect(infill.report.districts.map((d) => d.district)).toEqual([named]);
    // The filter is S8's alone: the model still holds every district.
    expect(idsOf(r)).toEqual(ids);
  });
});

describe('a chain run’s bugs (hardening round S1, notes row 2)', () => {
  it('readRun counts the report’s bugs entries under the reserved leaf beside the records’ leaves; none, no leaf', () => {
    const model = { data: new Map<string, unknown>() } as never;
    expect(readRun({ model, report: { bugs: [] } as never })).toEqual({});
    expect(readRun({ model, report: { bugs: [{}, {}] } as never })).toEqual({ [BUGS_LEAF]: 2 });
    expect(BUGS_LEAF).toBe('bugs');
  });
});

describe('the quarters of a chain through S8 (M0-b-03, hardening round S13, line 5; J866)', () => {
  it('the chain’s own S6 step records the order of the town’s quarters, and S8 is handed each at its place in it, with the bands of that place and not of its mean', { timeout: 300_000 }, () => {
    const seen: { id: string; prosperity: number; bands: unknown }[] = [];
    const map = BASE_FABRICS as Map<string, FabricStrategy>;
    map.set(BENT_CUT, {
      ...PlannedFabric,
      partitionAll: (all, ...rest) => {
        seen.push(...all.map((x) => ({ id: x.district, prosperity: x.ctx.prosperity, bands: x.ctx.bands })));
        return (PlannedFabric.partitionAll as NonNullable<FabricStrategy['partitionAll']>)(all, ...rest);
      },
    });
    let run: ReturnType<typeof ladderChain>;
    try {
      run = ladderChain({ blueprint: ladderSmallFlat('flat', 60), seed: 1, until: 'S8', replaceAll: true });
    } finally {
      map.set(BENT_CUT, PlannedFabric);
    }
    expect(run.report.bugs).toEqual([]);
    const { order = [], hysteresis: h } = (run.model.data.get('fields') as FieldsPass1).prosperity.bands;
    expect(seen).toHaveLength(order.length);
    expect(order.length).toBeGreaterThan(1);
    const land = order.reduce((n, q) => n + q.land, 0);
    const profile = rungProfile('CITY');
    for (const x of seen) {
      const own = order.find((q) => q.district === x.id);
      if (own === undefined) throw new Error(`${x.id} is in no order`);
      const p = order.reduce((n, q) => n + (q === own ? q.land / 2 : (q.land * Math.min(2 * h, Math.max(0, own.mean - q.mean + h))) / (2 * h)), 0) / land;
      expect(x.prosperity).toBeCloseTo(p, 12);
      expect(x.bands).toEqual(granularityBands(x.prosperity, profile));
    }
    expect(seen.some((x) => JSON.stringify(x.bands) !== JSON.stringify(granularityBands(order.find((q) => q.district === x.id)?.mean ?? 0, profile)))).toBe(true);
  });
});
