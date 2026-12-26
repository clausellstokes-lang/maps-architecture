// Rung (c) from other places before a face is given up (M0-b-03, hardening round S14, line 3; queue rows Q390 and Q305): the sweep's feet
// on hand rings, and what the ladder does with them on hand faces under the test's own bands (support.ts), no back lane drawn.
import { err } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { SWEEP_SHARES, sweepFeet } from '../../../src/infill/ladder.js';
import { faceSides } from '../../../src/infill/sides.js';
import { AT_THE_SWITCH, planDistrict, readEntry, type DistrictPlan, type PlanHow } from '../../../src/infill/plan/ladder.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import { starFixture } from '../fabric/star.js';
import type { Fixture } from '../fabric/support.js';
import { ring } from '../planner/faces.js';
import { drawing, handFace, inputOf, lanePoints, planOf, rungsOf, townOf, type Corner } from './support.js';

const REAR = { tables: { interior: drawing('rearPlots') } };
const TODAY: Partial<PlanHow> = { ...AT_THE_SWITCH, sweep: false };
const how = (p: DistrictPlan): string[] => p.blockFaces.map((b) => b.how);
/** The lines of the sweep. */
const swept = (p: DistrictPlan): DistrictPlan['report']['rungs'] => p.report.rungs.filter((r) => r.place !== undefined);

describe('the sweep\'s feet', () => {
  /** 120 m on 60 m, 40 m deep, both legs 50 m. */
  const TRAPEZOID: Corner[] = [[0, 0], [12_000, 0], [9000, 4000], [3000, 4000]];
  const feet = (rings: Parameters<typeof faceSides>[0], minRunCm: number): [number, number, number, number, number, number][] =>
    [...sweepFeet(faceSides(rings, 1000, 0, 500), minRunCm)].map((f) => [f.place, ...[f.foot.x, f.foot.y, f.hit.x, f.hit.y].map(Math.round), f.hitRing] as [number, number, number, number, number, number]);

  it('the longest side first, equal ones in boundary order; one share on every side before the next share; clipped at the first side met', () => {
    expect(SWEEP_SHARES).toEqual([0.5, 0.375, 0.625, 0.25, 0.75]);
    const all = feet([ring(TRAPEZOID)], 1200);
    expect(all.map((f) => f[0])).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(all.slice(0, 8)).toEqual([
      [1, 6000, 0, 6000, 4000, 0], [2, 6000, 4000, 6000, 0, 0], [3, 10_500, 2000, 7833, 0, 0], [4, 1500, 2000, 4167, 0, 0],
      [5, 4500, 0, 4500, 4000, 0], [6, 6750, 4000, 6750, 0, 0], [7, 10_875, 1500, 8875, 0, 0], [8, 1875, 2500, 5208, 0, 0],
    ]);
    // The shares of the longest side, in turn.
    expect(all.filter((f) => f[0] % 4 === 1).map((f) => f[1])).toEqual([6000, 4500, 7500, 3000, 9000]);
  });

  it('a side as long as the floor is among them, a shorter one is not', () => {
    expect(feet([ring(TRAPEZOID)], 5000)).toHaveLength(20);
    expect(feet([ring(TRAPEZOID)], 5001).map((f) => [f[0], f[1]])).toEqual([[1, 6000], [2, 6000], [3, 4500], [4, 6750], [5, 7500], [6, 5250], [7, 3000], [8, 7500], [9, 9000], [10, 4500]]);
  });

  it('a hole gives no foot and stops one; a foot whose cut passes a corner too close is passed over and keeps its place', () => {
    // A hole of 10 m whose west side stands 10 cm east of the south side's foot at 0.625.
    const holed = feet([ring(TRAPEZOID), ring([[7510, 1000], [7510, 2000], [8510, 2000], [8510, 1000]])], 900);
    expect(holed.map((f) => f[0])).not.toContain(9);
    expect(Math.max(...holed.map((f) => f[0]))).toBe(20);
    expect(holed.some((f) => f[5] === 1)).toBe(true);
    for (const f of holed) expect(f[1] >= 7510 && f[1] <= 8510 && f[2] >= 1000 && f[2] <= 2000, `the foot of place ${String(f[0])}`).toBe(false);
  });
});

describe('a face the ladder gave up is cut from another place', () => {
  // A street along the south side alone; at their seeds each has one face that ends a court after the three frames, the mean normal and
  // one foot, the foot refused for the reason named.
  const FACES: readonly { readonly why: string; readonly corners: readonly Corner[]; readonly seed: number; readonly place: number }[] = [
    { why: 'kerb-arrival', corners: [[0, 0], [5779, 0], [5264, 6965], [915, 6483], [180, 2000]], seed: 2, place: 2 },
    { why: 'contact', corners: [[0, 0], [8328, 0], [7110, 4219], [1727, 2989], [225, 2000]], seed: 3, place: 2 },
    { why: 'landing', corners: [[0, 0], [8558, 0], [7050, 5386], [558, 3486], [849, 2000]], seed: 4, place: 8 },
  ];

  it.each(FACES)('after $why: a court without the sweep, cut at place $place with it', { timeout: 120_000 }, ({ why, corners, seed, place }) => {
    const f = (): Fixture => handFace([corners.slice(0, 2)], [[...corners.slice(1), corners[0]]], [3000, 1500], seed);
    const [off, on] = [planOf(f(), TODAY, REAR), planOf(f(), AT_THE_SWITCH, REAR)];
    expect(how(off).filter((x) => x !== 'stop')).toEqual(['court']);
    const court = off.blockFaces.find((b) => b.how === 'court')?.stop?.face;
    expect(off.report.rungs.filter((r) => r.face === court && r.rung === 'c').map((r) => r.why)).toEqual([why]);
    expect(new Set(how(on))).toEqual(new Set(['stop']));
    expect([on.report.residueAreaCm2, on.report.warnings]).toEqual([0, {}]);
    const lines = swept(on);
    expect(new Set(lines.map((r) => r.face))).toEqual(new Set([court]));
    expect(lines.map((r) => [r.place, r.rung, r.slide])).toEqual(Array.from({ length: place }, (_, i) => [i + 1, 'c', undefined]));
    expect(lines.map((r) => r.outcome)).toEqual([...Array.from({ length: place - 1 }, () => 'refused'), 'cut']);
    // What was cut before the court is cut as it was, and the court's lines stand before the sweep's.
    const before = off.report.rungs.findIndex((r) => r.face === court && r.rung === 'd');
    expect(on.report.rungs.slice(0, before)).toEqual(off.report.rungs.slice(0, before));
  });

  it('an L of 90 m arms 11 m wide: a court still, twenty places refused, each named', { timeout: 120_000 }, () => {
    const p = planOf(handFace([[[0, 0], [9000, 0], [9000, 1100], [1100, 1100], [1100, 9000], [0, 9000]]], [], [550, 550]), AT_THE_SWITCH, REAR);
    expect(how(p)).toEqual(['court']);
    expect(swept(p).map((r) => [r.place, r.why])).toEqual(Array.from({ length: 20 }, (_, i) => [i + 1, 'width']));
    expect(rungsOf(p).at(-1)).toBe('d block');
    expect(p.report.residueAreaCm2).toBe(p.report.builtAreaCm2);
  });

  it('refused at every place, at one for its arrival alone: that cut once more, ending square', { timeout: 120_000 }, () => {
    // Star 95 has one court of 945 m² today.
    expect(how(planOf(starFixture(95), TODAY, REAR)).filter((x) => x === 'court')).toHaveLength(1);
    const p = planOf(starFixture(95), AT_THE_SWITCH, REAR);
    expect(new Set(how(p))).toEqual(new Set(['stop']));
    const last = swept(p).filter((r) => r.outcome === 'cut').at(-1);
    const lines = swept(p).filter((r) => r.face === last?.face);
    const places = lines.map((r) => r.place ?? 0);
    expect(last?.place).toBe(1);
    expect(places.slice(0, -1)).toEqual([...places.slice(0, -1)].sort((a, b) => a - b));
    expect(lines.filter((r) => r.place === 1).map((r) => r.why ?? r.outcome)).toEqual(['kerb-arrival', 'cut']);
    expect(lines).toHaveLength(new Set(places).size + 1);
  });

  it('a face over the bound of a court is swept as well, once its slide and its squared ends are through', { timeout: 120_000 }, () => {
    // 80 m x 60 m: more than 2 x 40 m x 40 m. The first cuts asked of the copy are refused: as many as the ladder asks before the sweep.
    const f = (): Fixture => handFace([[[0, 0], [8000, 0], [8000, 6000], [0, 6000]]], [], [4000, 3000]);
    let asked = 0;
    const refusing = (first: number): PlanParts => {
      asked = 0;
      return { ...PARTS, cutNet: (...args) => ((asked += 1) <= first ? err('E_NOT_TWO_CROSSINGS', 'refused by the test') : PARTS.cutNet(...args)) };
    };
    const off = planOf(f(), TODAY, REAR, 0, refusing(Infinity));
    expect(how(off)).toEqual(['unresolved']);
    const on = planOf(f(), AT_THE_SWITCH, REAR, 0, refusing(asked));
    const lines = on.report.rungs.filter((r) => r.face === off.report.faces[0].face);
    expect(lines.slice(0, -1)).toEqual(off.report.rungs.slice(0, -1));
    expect(lines.at(-1)).toMatchObject({ rung: 'c', outcome: 'cut', place: 1 });
    expect(Math.max(...lines.map((r) => r.slide ?? 0))).toBeGreaterThan(5);
    expect(on.report.warnings).toEqual({});
  });

  it('a work limit that halts in the sweep ends it, and the face is cut short as before', { timeout: 120_000 }, () => {
    const f = handFace([[[0, 0], [9000, 0], [9000, 1100], [1100, 1100], [1100, 9000], [0, 9000]]], [], [550, 550]);
    const [town, input] = [townOf(f), inputOf(f, 0, REAR)];
    const entry = readEntry(town, PARTS, input);
    // Six tries before the sweep: the pre-cut, three frames, the mean normal, the midpoint's foot.
    const p = planDistrict(town, input, PARTS, AT_THE_SWITCH, { ...entry, limits: { ...entry.limits, candidates: 10 } });
    expect(swept(p).map((r) => [r.place, r.why])).toEqual([[1, 'width'], [2, 'width'], [3, 'width'], [4, 'width'], [5, 'work_cut']]);
    expect([rungsOf(p).at(-1), how(p), p.report.faces[0].outcome]).toEqual(['work block cut.candidates', ['work'], 'work_cut']);
    expect(p.report.workCut).toEqual([{ counter: 'cut.candidates', count: 11, limit: 10 }]);
  });

  it('a face that is cut without it is cut as before: the holed stars that leave no court, the slide\'s cuts among them', { timeout: 300_000 }, () => {
    let slid = 0;
    let same = 0;
    for (const n of [...Array.from({ length: 80 }, (_, i) => i + 1), 141, 199, 257, 314]) {
      const off = planOf(starFixture(n), TODAY, REAR);
      if (how(off).some((x) => x !== 'stop') || off.report.stops.some((s) => s.outcome === 'long')) continue;
      const on = planOf(starFixture(n), AT_THE_SWITCH, REAR);
      expect(on.report, `star ${String(n)}`).toEqual(off.report);
      expect(lanePoints(on)).toEqual(lanePoints(off));
      same += 1;
      if (off.report.rungs.some((r) => r.outcome === 'cut' && (r.slide ?? 0) > 0)) slid += 1;
    }
    expect([same > 50, slid >= 5]).toEqual([true, true]);
  });
});
