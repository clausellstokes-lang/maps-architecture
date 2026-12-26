// Towns whose S5 was refused for the edge their second wall was handed, each derived whole through S1, S3, S4 and S5 at CITY
// (relief-60; about 10 – 25 s each): every walled stage's boundary holds the wall before it, and the wall stands on its course.
// * `coarse` 88, 178, 188, 196, 197 (Q122's S5 class; hardening round S5 of M0-c-04, C-0475 (2)): stage 2's boundary, over
//   stage 1's selection alone, let stage 1's wall stand outside it.
// * Those M0-c-02 S10 left refused, 'the trace touches itself after the union-simplify rung' on an edge that was not rounded
//   (checks/M0-c-02-notes.md N-92): `default` 1, 11, 12, 15, 23, 42, 44, 47, `coarse` 1 and 239 (178, 196, 197 among the
//   above too) — and river 239. Their edges are rounded since round S9 of M0-c-04.
// `coarse` 197 alone does not stand on its course: the course leaves a gate far from its road's place and the line turns by
// 88 degrees there, which the trace refuses; the wall is then traced on its edge. The `coarse` configuration is R12-5's
// switch (the RiverStrategy with `hydroCoarsen`).
import { describe, expect, it } from 'vitest';
import { RIVER_BLUEPRINT } from '../../../src/index.js';
import { crossing, deriveThroughS5, RELIEF_60, roundBreaks } from './sitefix.js';

const TOWNS = [
  ...[88, 178, 188, 196, 197, 1, 239].map((seed) => ({ name: 'relief-60', bp: RELIEF_60, config: 'coarse' as const, seed })),
  // On 11 and 44 the walls are let over the river: stopped at it, the two share its bank and the second falls back to its trace there (N-119).
  ...[1, 11, 12, 15, 23, 42, 44, 47].map((seed) => ({ name: 'relief-60', bp: seed === 11 || seed === 44 ? crossing(RELIEF_60) : RELIEF_60, config: 'default' as const, seed })),
  { name: 'river', bp: RIVER_BLUEPRINT, config: 'default' as const, seed: 239 },
];

describe('towns whose second wall was refused for its edge commit S5 (C-0475 (2); N-92)', () => {
  for (const { name, bp, config, seed } of TOWNS) {
    it(`${name} ${config} seed ${String(seed)}: S5 commits, every walled stage's boundary holding the wall before it, the wall on its course`, { timeout: 900_000 }, () => {
      const d = deriveThroughS5(bp, seed, config);
      expect(d.bugs).toEqual([]);
      expect(d.growth).toBeDefined();
      if (d.growth === undefined) return;
      expect(d.growth.stages.length).toBe(3);
      expect(d.growth.stages[1].walled).toBe(true);
      expect(roundBreaks(d.growth)).toEqual([]);
      const course = d.growth.stages[1].trace?.traced.report.course;
      if (config === 'coarse' && seed === 197) expect(course?.why).toMatch(/^E_INVARIANT laid: a gate's angle/);
      else expect(course).toMatchObject({ laid: true, why: null });
    });
  }
});
