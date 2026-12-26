// What S8 reads of a quarter's prosperity on a whole town (M0-b-03, hardening round S13, line 5; §4.5; J866): its place in the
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

describe('a town\'s quarters as S8 reads them', () => {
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
