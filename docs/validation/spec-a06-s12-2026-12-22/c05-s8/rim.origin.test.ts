// LINE 2 on S5d's rim (rim.test.ts's set-up: the small fixture, stage 3 asked for four times its land): a rim street has several steps, and
// read from the wrong end its long inner part goes, then the prune takes what is left outside.
import { describe, expect, it } from 'vitest';
import { flatFixture } from '../../../src/index.js';
import { wayLines } from '../../../src/growth/index.js';
import { fixtureGrown, grownRun, GROUND, polyLength, SMALL } from './support.js';

describe("S5d's rim: a street of several steps keeps the part on its main road", () => {
  it.each([
    [28, 'way:23', 3, [59_826, 9_609], 910.724, 7_749.8],
    [54, 'way:24', 2, [-55_600, 19_040], 1_532.006, 5_916.8],
  ] as const)('seed %i: %s', { timeout: 240_000 }, (seed, id, steps, cut, removed, kept) => {
    const bandsCm2 = fixtureGrown(seed, SMALL).run.capacity[2].check.landByBand.map((l) => l * 4);
    const g = grownRun(flatFixture(seed, SMALL), { demandOf: (k) => (k === 3 ? { bandsCm2 } : undefined) });
    const d = g.run.capacity[2];
    const t = d.rimPrune?.trimmed.find((q) => q.way === id);
    expect.soft(d.rimPrune?.refused).toEqual({});
    expect.soft([t?.cutAt.x, t?.cutAt.y]).toEqual(cut);
    expect.soft(t?.removedCm).toBeCloseTo(removed, 2);
    expect.soft(d.rimPrune?.pruned.some((q) => q.way === id)).toBe(false);
    const st = d.rim?.streets.find((s) => s.way.id === id);
    expect(st, `${id} stands`).toBeDefined();
    if (st === undefined) return;
    expect.soft([st.points.length - 1, st.provisional, st.ends]).toEqual([steps, false, 'dead']);
    expect.soft(polyLength(st.points)).toBeCloseTo(kept, 0);
    const line = wayLines(g.k, [id], GROUND)[0].runs[0].points;
    const key = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;
    expect.soft([line, line.slice().reverse()].map((l) => l.map(key).join(' '))).toContain(st.points.map(key).join(' '));
    // its T stands on it
    const from = st.way.from.kind === 'junction' ? g.k.resolve({ role: 'junction', entity: st.way.from.id, ordinal: 0 }, GROUND) : null;
    const v = from !== null && from.view === 'vertices' ? from.vertices[0] : -1;
    expect.soft(key({ x: g.k.plat(GROUND).vertices.x[v], y: g.k.plat(GROUND).vertices.y[v] })).toBe(key(st.points[0]));
  });
});
