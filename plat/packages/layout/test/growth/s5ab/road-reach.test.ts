// A town's roads each end at the reach their own weight gives them (M0-c-04 S15 LINE 2, the wiring in `outsideWall`): the closing
// check's mutant M2c (one reach for all, `suburbReach(1, reach)`) lived on every town pin, for 1 200 m holds them all.
import { expect, it } from 'vitest';
import { FLAT_BLUEPRINT } from '../../../src/index.js';
import { suburbReach } from '../../../src/growth/boundary.js';
import { shared, throughS5 } from './towns.js';

it('flat CITY 3: a road with a weight has the reach of that weight, 1 200 m the first and less each next; a bare one has none', { timeout: 240_000 }, () => {
  const out = shared(throughS5({ ...FLAT_BLUEPRINT, rings: 'drawn' }, 3, {}));
  const weighed = out.roads.filter((r) => r.weight > 0);
  expect(weighed.length).toBeGreaterThanOrEqual(2);
  for (const r of out.roads) expect(r.reachCm, `place ${String(r.place)}`).toBe(r.weight > 0 ? suburbReach(r.weight, [60_000, 120_000]) : 0);
  expect(weighed[0].reachCm).toBe(120_000);
  for (let i = 1; i < weighed.length; i += 1) expect(weighed[i].reachCm).toBeLessThan(weighed[i - 1].reachCm);
  expect(weighed[weighed.length - 1].reachCm).toBeGreaterThan(60_000);
  for (const r of weighed) expect(r.farthestCm).toBeLessThanOrEqual(r.reachCm);
});
