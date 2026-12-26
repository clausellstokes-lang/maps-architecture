// The far bank of six more river towns (M0-c-04 S20, LINE 4): far-bank-towns.test.ts.
import { describe, expect, it } from 'vitest';
import { RIVER_BLUEPRINT } from '../../../src/index.js';
import { partsOf } from './bank-town.js';
import { hangsOn, through } from './far-bank-case.js';
import { lastEdge } from './towns.js';

describe('the far bank hangs on the town by its bridge, and has streets: river CITY', { timeout: 300_000 }, () => {
  for (const seed of [23, 31, 42, 84, 91, 413]) {
    it(String(seed), () => {
      hangsOn(through(RIVER_BLUEPRINT, seed));
    });
  }
  it('76, whose river bounds no wall: one part', () => {
    const g = through(RIVER_BLUEPRINT, 76);
    expect(g.slice.bankLater).toBeNull();
    expect(partsOf(g, lastEdge(g).set.selected)).toHaveLength(1);
  });
});
