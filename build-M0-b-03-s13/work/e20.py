exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
sub('packages/layout/test/fields/cuts.test.ts',[
("import { bandOf } from '@plat/tables';\nimport { cutPoints, fieldBands, holdBand, middleOf } from '../../src/index.js';","import { bandOf, loadTable } from '@plat/tables';\nimport { cutPoints, fieldBands, holdBand, middleOf } from '../../src/index.js';\nimport { districtValue, placeInOrder, quarterOrder } from '../../src/fields/cuts.js';"),
("import { CELLS } from './support.js';","import { all, CELLS, fieldTown, pass1 } from './support.js';"),
])
t=open(R+'packages/layout/test/fields/cuts.test.ts').read()
t+='''
describe('a quarter’s place in the order of its town’s quarters (M0-b-03, hardening round S13, line 5; J866)', () => {
  const H = 0.02;
  const quarters = (...list: [mean: number, land: number][]) => list.map(([mean, land], i) => ({ district: `d:${String(i + 1)}`, mean, land }));
  const placeOf = (order: ReturnType<typeof quarters>, h = H): number[] => order.map((q) => placeInOrder(q.mean, q.district, order, h));

  it('the share of the quarters’ land that is poorer, its own by half: three far apart, of land 1, 2 and 1, stand at 0.125, 0.5 and 0.875; their order in the list is nothing', () => {
    const p = placeOf(quarters([0.2, 1], [0.5, 2], [0.8, 1]));
    [0.125, 0.5, 0.875].forEach((want, i) => expect(p[i]).toBeCloseTo(want, 14));
    const turned = placeOf(quarters([0.8, 1], [0.2, 1], [0.5, 2]));
    [0.875, 0.125, 0.5].forEach((want, i) => expect(turned[i]).toBeCloseTo(want, 14));
    expect(placeOf(quarters([0.7, 9])), 'one quarter alone').toEqual([0.5]);
  });

  it('two of one mean stand at one place; a quarter without land gets a place and takes none; no land at all is a half', () => {
    const [a, b, c] = placeOf(quarters([0.4, 3], [0.4, 3], [0.9, 2]));
    expect(a).toBe(b);
    expect(a).toBeCloseTo((1.5 + 1.5) / 8, 14);
    expect(c).toBeCloseTo(7 / 8, 14);
    const bare = quarters([0.4, 3], [0.6, 0], [0.9, 1]);
    const p = placeOf(bare);
    expect(p[1]).toBeCloseTo(3 / 4, 14);
    expect([p[0], p[2]]).toEqual(placeOf([bare[0], bare[2]]));
    expect(placeOf(quarters([0.4, 0], [0.6, 0]))).toEqual([0.5, 0.5]);
  });

  it('within the hysteresis the land of one counts for the other by a linear ramp; without a hysteresis by a step, a half at equal means', () => {
    // 0.01 above: three quarters of the other's land.
    const [low, high] = placeOf(quarters([0.5, 4], [0.51, 4]));
    expect(high).toBeCloseTo((2 + 3) / 8, 12);
    expect(low).toBeCloseTo((2 + 1) / 8, 12);
    const at = (gap: number, h: number): number => placeInOrder(0.5 + gap, 'd:1', quarters([0.5, 1], [0.5, 1]), h) * 2 - 0.5;
    for (const [gap, share] of [[-0.03, 0], [-0.02, 0], [-0.01, 0.25], [0, 0.5], [0.005, 0.625], [0.02, 1], [0.03, 1]] as const) expect(at(gap, H), String(gap)).toBeCloseTo(share, 12);
    expect([at(-1e-9, 0), at(0, 0), at(1e-9, 0)]).toEqual([0, 0.5, 1]);
  });

  it('as a quarter’s mean goes from 0 to 1 past close neighbours its place never falls, and stays in [0, 1]', () => {
    const order = quarters([0.3, 2], [0.31, 5], [0.33, 1], [0.335, 7], [0.6, 3], [0.62, 0], [0.5, 4]);
    let last = -1;
    for (let i = 0; i <= 2000; i += 1) {
      const p = placeInOrder(i / 2000, 'd:7', order, H);
      expect(p).toBeGreaterThanOrEqual(last);
      expect(p).toBeLessThanOrEqual(1);
      last = p;
    }
    expect([placeInOrder(0, 'd:7', order, H), last]).toEqual([2 / 22, 20 / 22]);
  });

  it('a brushed quarter: its mean as it reads now against the others’ recorded ones, its own land by half whatever it was recorded at; the record is not changed', () => {
    const order = quarters([0.1, 2], [0.4, 3], [0.7, 5]);
    const before = structuredClone(order);
    expect(placeInOrder(0.9, 'd:1', order, H)).toBeCloseTo((1 + 3 + 5) / 10, 14);
    expect(placeInOrder(0.1, 'd:1', order, H)).toBeCloseTo(1 / 10, 14);
    expect(order).toEqual(before);
  });

  it('the record: every district with its mean and its land in cells, as the districts are handed in, one without a face left out; on the prosperity bands alone', () => {
    const field = { field: 'prosperity', faces: [['d:b', 3, 0.2], ['d:a', 5, 0.9], ['d:b', 1, 0.6], [null, 7, 0]].map(([owner, cells, value], i) => ({ key: [i, 0, 0, 0], owner, cells, value })) } as unknown as Parameters<typeof quarterOrder>[0];
    const order = quarterOrder(field, [{ id: 'd:b' }, { id: 'd:none' }, { id: 'd:a' }]);
    expect(order).toEqual([{ district: 'd:b', mean: expect.closeTo(0.3, 12) as number, land: 4 }, { district: 'd:a', mean: 0.9, land: 5 }]);

    const town = fieldTown(1);
    const r = pass1(town);
    const bands = r.prosperity.bands.order;
    expect(bands?.map((q) => q.district)).toEqual(town.districts.districts.map((d) => d.id));
    for (const q of bands ?? []) {
      expect(q.mean).toBe(districtValue(r.prosperity, q.district));
      expect(q.land).toBe(r.prosperity.faces.filter((f) => f.owner === q.district).reduce((n, f) => n + f.cells, 0));
    }
    expect((bands ?? []).reduce((n, q) => n + q.land, 0)).toBe(r.report.landCells);
    expect(all(r).map((f) => 'order' in f.bands)).toEqual(all(r).map((f) => f.field === 'prosperity'));
    expect(loadTable('bands').cell('settings', 'hysteresis').value).toBe(H);
  });
});
'''
open(R+'packages/layout/test/fields/cuts.test.ts','w').write(t)
T='packages/layout/test/pipeline/base/table.test.ts'
sub(T,[
("  BentCutFabric,\n",""),
("  FLAT_BLUEPRINT,\n  register,","  FLAT_BLUEPRINT,\n  PlannedFabric,\n  register,"),
("expect(reg.fabric.get('bent-cut')).toBe(BentCutFabric);","expect(reg.fabric.get('bent-cut')).toBe(PlannedFabric);"),
('''    fields: {
      prosperity: field([
        ['district:1', 2, 0.2],
        ['district:1', 2, 0.4],
        ['district:2', 1, 0.9],
        ['district:3', 0, 0.5],
      ]),
''','''    fields: {
      // the quarters as they were recorded: district:1's faces have been brushed since, from 0.95 to the values below
      prosperity: Object.assign(field([
        ['district:1', 2, 0.2],
        ['district:1', 2, 0.4],
        ['district:2', 1, 0.9],
        ['district:3', 0, 0.5],
      ]), { bands: { hysteresis: 0.02, order: [{ district: 'district:1', mean: 0.95, land: 4 }, { district: 'district:2', mean: 0.9, land: 1 }, { district: 'district:3', mean: 0.5, land: 0 }] } }),
'''),
("  it(\"each district: S6's lineage, the town root's S8 reroll, its pass-1 values, its growth stage's regime row and walled flag\", () => {","  it(\"each district: S6's lineage, the town root's S8 reroll, its place among the town's quarters and its pass-1 density, its growth stage's regime row and walled flag\", () => {"),
('''    expect(s8.districts[0].prosperity).toBeCloseTo(0.3, 12);
    expect(s8.districts[1].prosperity).toBeCloseTo(0.9, 12);
    expect(s8.districts[2].prosperity).toBeCloseTo(0.5, 12);
''','''    // its mean as it reads now (0.3, 0.9, 0.5) against the recorded others, its own land by half (M0-b-03 S13; J866)
    expect(s8.districts[0].prosperity).toBeCloseTo((4 * 0.5) / 5, 12);
    expect(s8.districts[1].prosperity).toBeCloseTo((1 * 0.5) / 5, 12);
    expect(s8.districts[2].prosperity).toBeCloseTo(0, 12);
    // read between the default cuts: no band set, no bands of the town's own handed on
    expect(s8.districts.map((d) => d.bands)).toEqual([undefined, undefined, undefined]);
'''),
('''    expect(() => baseS8Input(bad as never, {} as never, ctx as never)).toThrow(/district:2 no lineage/);
  });
''','''    expect(() => baseS8Input(bad as never, {} as never, ctx as never)).toThrow(/district:2 no lineage/);
  });

  it('prosperity bands without an order of the quarters are a programming error', () => {
    const bad = { ...input, fields: { ...input.fields, prosperity: { ...input.fields.prosperity, bands: { hysteresis: 0.02 } } } };
    expect(() => baseS8Input(bad as never, {} as never, ctx as never)).toThrow(/no order of the quarters/);
  });
'''),
])
open(R+'packages/layout/test/pipeline/base/quarters.test.ts','w').write('''// What S8 reads of a quarter's prosperity on a whole town (M0-b-03, hardening round S13, line 5; §4.5; J866): its place in the
// recorded order of the town's quarters, between the bands' default cuts, and not its mean. The place is worked out here from
// the record alone. S8's districts are read as its fabric is handed them.
import { rungProfile } from '@plat/tables';
import type { FieldBands } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { BASE_FABRICS, BENT_CUT, FLAT_BLUEPRINT, granularityBands, PlannedFabric, runBase, type FabricStrategy, type FieldsPass1 } from '../../../src/index.js';

/** The share of the recorded quarters' land that is poorer than one of them. */
function placeOf(id: string, { order = [], hysteresis: h }: FieldBands): number {
  const own = order.find((q) => q.district === id);
  if (own === undefined) throw new Error(`${id} is in no order`);
  const land = order.reduce((n, q) => n + q.land, 0);
  return order.reduce((n, q) => n + (q === own ? q.land / 2 : (q.land * Math.min(2 * h, Math.max(0, own.mean - q.mean + h))) / (2 * h)), 0) / land;
}

describe('a town\\'s quarters as S8 reads them', () => {
  it('on an integrated town each quarter is handed over at its place in the recorded order, with the bands of that place; the record stands in the model once', { timeout: 300_000 }, () => {
    const seen: { id: string; prosperity: number; bands: unknown }[] = [];
    const map = BASE_FABRICS as Map<string, FabricStrategy>;
    const watched: FabricStrategy = {
      ...PlannedFabric,
      partitionAll: (all, ...rest) => {
        seen.push(...all.map((x) => ({ id: x.district, prosperity: x.ctx.prosperity, bands: x.ctx.bands })));
        return (PlannedFabric.partitionAll as NonNullable<FabricStrategy['partitionAll']>)(all, ...rest);
      },
    };
    map.set(BENT_CUT, watched);
    let run: ReturnType<typeof runBase>;
    try {
      run = runBase({ ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 }, 1, { kind: 'all' });
    } finally {
      map.set(BENT_CUT, PlannedFabric);
    }
    const fields = run.model.data.get('fields') as FieldsPass1;
    const { bands } = fields.prosperity;
    expect((run.model.data.get('fieldBands') as FieldBands[])[0]).toBe(bands);
    expect(bands.order?.length).toBeGreaterThan(4);
    expect(new Set(seen.map((x) => x.id))).toEqual(new Set(bands.order?.map((q) => q.district)));
    const profile = rungProfile('CITY');
    let apart = 0;
    for (const x of seen) {
      const p = placeOf(x.id, bands);
      expect(x.prosperity, x.id).toBeCloseTo(p, 12);
      expect(x.bands, x.id).toEqual(granularityBands(x.prosperity, profile));
      const mean = bands.order?.find((q) => q.district === x.id)?.mean ?? 0;
      if (JSON.stringify(granularityBands(mean, profile)) !== JSON.stringify(x.bands)) apart += 1;
    }
    expect(apart, 'quarters whose mean would read another row').toBe(seen.length);
    // The town's quarters reach from the poor to the rich end, which their means do not.
    const places = seen.map((x) => x.prosperity);
    const means = (bands.order ?? []).map((q) => q.mean);
    expect(Math.max(...places) - Math.min(...places)).toBeGreaterThan(2 * (Math.max(...means) - Math.min(...means)));
  });
});
''')
sub('packages/testkit/test/ladders/chain.test.ts',[
("import type { S8Output } from '@plat/layout';\nimport { describe","import { BASE_FABRICS, BENT_CUT, granularityBands, PlannedFabric, type FabricStrategy, type FieldsPass1, type S8Output } from '@plat/layout';\nimport { rungProfile } from '@plat/tables';\nimport { describe"),
])
t=open(R+'packages/testkit/test/ladders/chain.test.ts').read()
t+='''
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
'''
open(R+'packages/testkit/test/ladders/chain.test.ts','w').write(t)
sub('packages/model/test/schema/schema.test.ts',[("'bands', 'middle', 'source', 'epoch'] },\n  enceinte","'bands', 'middle', 'source', 'epoch', 'order'] },\n  enceinte")])
sub('packages/model/test/schema/schema-order.json',[('      "source",\n      "epoch"\n    ],\n    "enceinte"','      "source",\n      "epoch",\n      "order"\n    ],\n    "enceinte"')])
sub('packages/model/test/digest/leaf.test.ts',[
("  it('the header: kind, id, lineage,","""  it('FieldBands with the order of the quarters: the leaf reads it, each of its fields, and is the same after JSON; without one the record still has a leaf (M0-b-03 S13)', () => {
    const bands = { field: 'prosperity', cuts: [0.2, 0.7], hysteresis: 0.02, bands: ['a', 'b', 'c'], middle: 'b', source: 'roster-shares', epoch: 0 };
    const order = [{ district: 'district:1', mean: 0.31, land: 40 }, { district: 'district:2', mean: 0.32, land: 7 }];
    const leaf = (record: object): string => hex(digestLeaf({ kind: 'fieldBands', id: 'fieldBands:prosperity', identity: { lineage: lineage('fieldBands:prosperity'), key: GROUND }, record: { ...record, lifecycle: LIFE } as never }, NO_GEOMETRY));
    const whole = { ...bands, order };
    expect(leaf(JSON.parse(JSON.stringify(whole)) as object)).toBe(leaf(whole));
    const others = [bands, { ...bands, order: [] }, { ...bands, order: order.slice().reverse() }, { ...bands, order: [order[0], { ...order[1], mean: 0.33 }] }, { ...bands, order: [order[0], { ...order[1], land: 8 }] }, { ...bands, order: [order[0], { ...order[1], district: 'district:3' }] }];
    expect(new Set([leaf(whole), ...others.map(leaf)]).size).toBe(1 + others.length);
  });

  it('the header: kind, id, lineage,"""),
])
