// The far bank of whole river towns (M0-c-04 S20, LINES 1, 2 and 4; Q314, Q367, J897 (1)). Made rivers: far-bank.test.ts; six more
// towns: far-bank-more.test.ts.
import { describe, expect, it } from 'vitest';
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT } from '../../../src/index.js';
import { ribbonField, roadOrder, roadWeights, stageBoundary, suburbReach } from '../../../src/growth/boundary.js';
import { weightStream } from '../../../src/growth/mainRoads.js';
import { bankOfTown, haOf } from './bank-town.js';
import { hangsOn, lastDigest, through, walledDigest } from './far-bank-case.js';
import { RELIEF_60 } from './sitefix.js';
import { lastEdge, shared } from './towns.js';

const T = { timeout: 300_000 };

describe('the far bank hangs on the town by its bridge, and has streets', T, () => {
  it('relief-60 CITY 11 (19.5 ha stood 67 m apart, and nobody built on them)', () => {
    const g = through(RELIEF_60, 11);
    hangsOn(g);
    expect(walledDigest(g)).toBe('99e538128343');
  });
  it('river CITY 190 (32.8 ha, 62 m apart)', () => {
    hangsOn(through(RIVER_BLUEPRINT, 190));
  });
  it('river CITY 207 (18.2 ha, 61 m apart)', () => {
    const g = through(RIVER_BLUEPRINT, 207);
    hangsOn(g);
    expect(walledDigest(g)).toBe('cf2a030eb513');
  });
});

describe('what the round leaves as it was, by the digests of the tree before it', T, () => {
  it('no wall and no gate moves: flat CITY 5, and the three towns by a river here', () => {
    const g = through(FLAT_BLUEPRINT, 5);
    // No river: the last stage too, to the last vertex of its roads.
    expect([walledDigest(g), lastDigest(g)]).toEqual(['77422215eccb', 'cbf37e2d7432']);
  });
  it('relief-60 CITY 12, whose far bank hung on the town already and whose bridge\'s road stood second or first: the last stage as it was', () => {
    const g = through(RELIEF_60, 12);
    expect(bankOfTown(g)).not.toBeNull();
    expect([walledDigest(g), lastDigest(g)]).toEqual(['c366bc6117ff', 'd5f2e4b761e7']);
  });
});

describe('the bridge\'s road among the first two', T, () => {
  it('river CITY 31: drawn fourth, it stands second, and the far bank has 20 ha and more; by the drawn order, under 10', () => {
    const g = through(RIVER_BLUEPRINT, 31);
    expect(walledDigest(g)).toBe('8f1677b4fd27');
    const b = lastEdge(g);
    const { roads, fall } = shared(g);
    const order = roads.map((r) => r.place);
    const { site } = g.slice;
    const numbers = (() => {
      const s = weightStream(g.slice);
      return Array.from({ length: 65 }, () => s.float01()).slice(1);
    })();
    const drawnOrder = roadOrder([...order].sort((x, y) => x - y), g.outward.length, numbers);
    expect(drawnOrder.indexOf(0)).toBe(3);
    expect(order).toEqual([drawnOrder[0], drawnOrder[3], drawnOrder[2], drawnOrder[1], ...drawnOrder.slice(4)]);
    const far = (selected: Uint8Array): number => haOf(g, selected, (i) => bankOfTown(g).own[i] === 0);
    expect(far(b.set.selected)).toBeGreaterThan(20);
    // The same land shared by the drawn order, with neither rows nor clusters.
    const k = g.stages.length;
    const before = g.stages[k - 2].boundary?.set.selected ?? new Uint8Array(0);
    const courses = [...g.outward, ...g.stages.slice(0, -1).flatMap((s) => s.roads)];
    const cells = site.tables.table('walls');
    const [lo, hi] = cells.pair('gateLaw', 'suburbReachM');
    const byRank = roadWeights(drawnOrder.length, fall, b.askedCm2 - b.enclosureCm2, cells.num('gateLaw', 'outsideLeastHa') * 100_000_000);
    const weights = courses.map((_, i) => byRank[drawnOrder.indexOf(i)] ?? 0);
    const reaches = weights.map((w) => (w > 0 ? suburbReach(w, [lo * 100, hi * 100]) : 0));
    const plain = stageBoundary(ribbonField(b.source, before, courses, b.source.a, weights, reaches), k, site.land, { enclosure: before, spanReachCm: 15_000 });
    expect(far(plain.set.selected)).toBeLessThan(10);
  });
});
