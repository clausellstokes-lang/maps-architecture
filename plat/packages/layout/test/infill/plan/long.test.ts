// Blocks no longer than `cut.stop.longM` (M0-b-03, hardening round S14, lines 1 and 2; queue row Q390), on hand faces under the test's own
// bands (support.ts: a floor of 12 m, a stop between 24 and 40 m). Rear plots are drawn, so that no back lane stands among the lanes.
// The stop test itself is pinned beside the planner's (../planner/tau.test.ts).
import { readFileSync } from 'node:fs';
import { err, type LatticePoint } from '@plat/kernel';
import { parseWorkLimits } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import type { CutGeometry, CutPlanned } from '../../../src/infill/planner.js';
import { planCut } from '../../../src/infill/planner.js';
import { AS_THE_ARENA, AT_THE_SWITCH, lengthwise, planDistrict, readEntry, type DistrictPlan, type PlanHow } from '../../../src/infill/plan/ladder.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import type { Fixture } from '../fabric/support.js';
import { CTX, ring, streamsFor } from '../planner/faces.js';
import { drawing, handFace, inputOf, longSide, onTheArena, planOf, rungsOf, townOf, type Corner } from './support.js';

const REAR = { tables: { interior: drawing('rearPlots') } };
const LONG_CM = 16_000;
/** The parts with every cut on the copy refused, so that a face goes through all its rungs. */
const REFUSING: PlanParts = { ...PARTS, cutNet: () => err('E_NOT_TWO_CROSSINGS', 'refused by the test') };
const strip = (w: number, h: number, seed = 7): Fixture => handFace([[[0, 0], [w, 0], [w, h], [0, h]]], [], [w / 2, h / 2], seed);
const stops = (p: DistrictPlan): string[] => p.report.stops.map((s) => s.outcome);
const chainOf = (p: DistrictPlan, lane = 0): LatticePoint[] => [...p.lanes[lane].chain];
const kindsOf = (p: DistrictPlan, lane = 0): boolean[] => p.lanes[lane].on.ends.map((e) => e.junction.arms.length > 1);

/** The plan with every switch off, held with its blocks to the ladder on the arena. */
function asTheArena(make: () => Fixture): DistrictPlan {
  const p = planOf(make(), {}, REAR);
  const a = onTheArena(make(), REAR);
  expect(p.report).toEqual(a.infill.report.districts[0]);
  expect(p.blockFaces.map((b) => [b.block, b.kerb, b.how, b.stop])).toEqual(a.infill.blockFaces.map((b) => [b.block, b.kerb, b.how, b.stop]));
  return p;
}

describe('a face that is narrow enough for a block and too long (line 1)', () => {
  it('300 m x 30 m between streets: two lanes, three blocks, none longer than 160 m, no residue', { timeout: 120_000 }, () => {
    const p = planOf(strip(30_000, 3000), AT_THE_SWITCH, REAR);
    expect(stops(p)).toEqual(['long', 'block', 'long', 'block', 'block']);
    for (const s of p.report.stops) expect(s.minorCm).toBeLessThan(s.tauCm);
    expect(p.lanes).toHaveLength(2);
    expect(p.blockFaces.map((b) => b.how)).toEqual(['stop', 'stop', 'stop']);
    for (const b of p.blockFaces) expect(longSide(b.kerb)).toBeLessThanOrEqual(LONG_CM);
    expect([p.report.residueAreaCm2, p.report.warnings]).toEqual([0, {}]);
    expect(stops(asTheArena(() => strip(30_000, 3000)))).toContain('long');
  });

  it('300 m x 11 m, thinner than the floor: no cut divides it, and it is an ordinary block that tells of nothing', { timeout: 120_000 }, () => {
    for (const p of [planOf(strip(30_000, 1100), AT_THE_SWITCH, REAR), asTheArena(() => strip(30_000, 1100))]) {
      expect(stops(p)).toEqual(['long']);
      expect(p.blockFaces).toMatchObject([{ how: 'stop', stop: { outcome: 'long' } }]);
      expect(p.blocks).toMatchObject([{ depthClass: 'standard', interior: 'plots' }]);
      expect(p.report.faces).toMatchObject([{ outcome: 'block', facesAfter: 1 }]);
      expect(p.report.rungs.length).toBeGreaterThan(4);
      for (const line of rungsOf(p)) expect(line).toMatch(/^[abc] refused width/);
      expect([p.report.residueAreaCm2, p.report.warnings, p.report.remnants, p.report.workCut]).toEqual([0, {}, [], []]);
      expect(p.report.builtAreaCm2).toBe(29_400 * 500);
    }
  });

  it('its interior is drawn as any block\'s: a court drawn for a deep one is no residue', { timeout: 120_000 }, () => {
    for (const how of [AT_THE_SWITCH, AS_THE_ARENA]) {
      const deep = Array.from({ length: 12 }, (_, i) => planOf(strip(30_000, 3400, i + 1), how, { tables: { interior: drawing('court') } }, 0, REFUSING)).filter((p) => p.report.stops[0].outcome === 'long');
      expect(deep.length).toBeGreaterThan(3);
      for (const p of deep) {
        expect(p.blockFaces).toMatchObject([{ how: 'stop' }]);
        expect(p.blocks).toMatchObject([{ depthClass: 'deep', interior: 'court' }]);
        expect([p.report.residueAreaCm2, rungsOf(p).filter((r) => /^(d|work|unresolved) /.test(r))]).toEqual([0, []]);
      }
    }
  });

  it('rung (c) has the midpoint\'s foot alone, whatever the area, and the ends of its slide are not squared', { timeout: 120_000 }, () => {
    // 600 m x 11.9 m: more land than the bound up to which any face has one foot, 2 x 40 m x 40 m.
    const f = (): Fixture => handFace([[[-30_000, 0], [30_000, 0], [30_000, 1190], [-30_000, 1190]]], [], [0, 600]);
    const off = asTheArena(f);
    expect(off.report.builtAreaCm2).toBeGreaterThan(2 * 4000 * 4000);
    for (const p of [off, planOf(f(), AT_THE_SWITCH, REAR)]) expect(p.report.rungs.filter((r) => r.rung === 'c' && r.place === undefined).map((r) => [r.slide, r.why])).toEqual([[0, 'width']]);
    // The midpoint's perpendicular passes a corner of the other side too close: no foot beside it is tried either.
    const south: Corner[] = [[0, 0], [30_000, 0]];
    const notched = handFace([south], [[[30_000, 0], [30_000, 2600], [16_200, 2600], [16_200, 1600], [15_010, 1600], [15_010, 2600], [0, 2600], [0, 0]]], [1000, 1000]);
    const caught = planOf(notched, {}, REAR, 0, REFUSING);
    expect([stops(caught), caught.report.rungs.filter((r) => r.rung === 'c'), caught.report.warnings]).toEqual([['long'], [], {}]);
    // It meets a side without a street at a slant: refused for its arrival, and not tried again with a square end.
    const slanted = handFace([south], [[[30_000, 0], [30_000, 1500], [16_500, 1500], [13_500, 2300], [0, 2300], [0, 0]]], [1000, 1000]);
    const oblique = planOf(slanted, {}, REAR, 0, REFUSING);
    expect(stops(oblique)).toEqual(['long']);
    expect(oblique.report.builtAreaCm2).toBeGreaterThan(2 * 4000 * 4000);
    expect(rungsOf(oblique).filter((r) => r.startsWith('c '))).toEqual(['c refused kerb-arrival']);
  });

  it('a work limit that halts the ladder on it leaves it an ordinary block, and the halt stays told', { timeout: 120_000 }, () => {
    const holds = (p: Pick<DistrictPlan, 'report' | 'blockFaces'>, limit: number): void => {
      expect(p.report.workCut).toEqual([{ counter: 'cut.candidates', count: limit + 1, limit }]);
      expect(p.blockFaces.map((b) => b.how)).toEqual(['stop']);
      expect(p.report.faces.map((x) => x.outcome)).toEqual(['block']);
      expect(p.report.rungs.filter((r) => ['d', 'work', 'unresolved'].includes(r.rung))).toEqual([]);
      expect([p.report.residueAreaCm2, p.report.warnings]).toEqual([0, {}]);
    };
    // Five tries before the sweep, ten in it: halted at the first, among the frames, at the mean normal, in the sweep.
    for (const [how, limits] of [[AS_THE_ARENA, [0, 1, 4]], [AT_THE_SWITCH, [0, 1, 4, 5, 14]]] as const) {
      for (const candidates of limits) {
        const f = strip(30_000, 1100);
        const [town, input] = [townOf(f), inputOf(f, 0, REAR)];
        const entry = readEntry(town, PARTS, input);
        holds(planDistrict(town, input, PARTS, how, { ...entry, limits: { ...entry.limits, candidates } }), candidates);
      }
    }
    const raw = JSON.parse(readFileSync(new URL('../../../../tables/data/workLimits.json', import.meta.url), 'utf8')) as { rows: Record<string, Record<string, { value: unknown }>> };
    raw.rows['cut.candidates'].floor.value = 4;
    raw.rows['cut.candidates'].perUnit.value = 0;
    const { infill } = onTheArena(strip(30_000, 1100), { tables: { ...REAR.tables, workLimits: parseWorkLimits(raw) } });
    holds({ report: infill.report.districts[0], blockFaces: infill.blockFaces as DistrictPlan['blockFaces'] }, 4);
  });
});

describe('a long face is cut across, and between two streets where it can be (line 2)', () => {
  /** 300 m x 30 m with a street on one long side alone, bare on the other three. */
  const oneStreet = (side: 'south' | 'north'): Fixture =>
    side === 'south'
      ? handFace([[[0, 0], [30_000, 0]]], [[[30_000, 0], [30_000, 3000], [0, 3000], [0, 0]]], [15_000, 1500])
      : handFace([[[30_000, 3000], [0, 3000]]], [[[0, 3000], [0, 0], [30_000, 0], [30_000, 3000]]], [15_000, 1500]);

  it('one direction decides, the face\'s own box\'s: under 45 degrees from its long side a cut runs along it, at 45 it does not', () => {
    const alongAt = (deg: number, turn: number): boolean => {
      const [a, m] = [deg + turn, turn].map((x) => (x * Math.PI) / 180);
      return lengthwise({ x: 10, y: 20 }, { x: 10 + 5000 * Math.cos(a), y: 20 + 5000 * Math.sin(a) }, { obb: { major: { x: Math.cos(m), y: Math.sin(m) } } } as never);
    };
    for (const turn of [0, 25, 160]) {
      for (const deg of [0, 30, 44, -44, 136, 180]) expect(alongAt(deg, turn), `${String(deg)} by ${String(turn)}`).toBe(true);
      for (const deg of [46, 90, -46, 134, 270]) expect(alongAt(deg, turn), `${String(deg)} by ${String(turn)}`).toBe(false);
    }
    for (const [x, y] of [[700, 700], [-700, 700], [700, -700]]) expect(lengthwise({ x: 0, y: 0 }, { x, y }, { obb: { major: { x: 1, y: 0 } } } as never)).toBe(false);
  });

  it('not the working axis: on a hillside that axis stands 40 degrees off the long side, and a cut across is still one across', () => {
    const slope = { meanSlope: 0.3, contour: { x: Math.cos((80 * Math.PI) / 180), y: Math.sin((80 * Math.PI) / 180) } };
    const r = planCut({ rings: [ring([[0, 0], [30_000, 0], [30_000, 2300], [0, 2300]])] }, { ...CTX, slope }, streamsFor(3));
    if (!r.ok || r.value.kind !== 'cut') throw new Error('no cut was planned');
    const { frame, cut } = r.value;
    expect(Math.abs(frame.major.x * frame.obb.major.x + frame.major.y * frame.obb.major.y)).toBeLessThan(Math.cos((30 * Math.PI) / 180));
    const [p, q] = [cut.points[0], cut.points[cut.points.length - 1]];
    expect(Math.abs(q.x - p.x), 'the square cross cut').toBeLessThan(1);
    expect(lengthwise(p, q, frame)).toBe(false);
    // One that leans toward the turned axis, 60 degrees off the long side, and one 30 degrees off it on the other side.
    const from = { x: 15_000, y: 0 };
    expect(lengthwise(from, { x: 15_500, y: 866 }, frame)).toBe(false);
    expect(lengthwise(from, { x: 15_866, y: -500 }, frame)).toBe(true);
  });

  it.each(['south', 'north'] as const)('a street on the %s side alone: every cut waits or is refused as lengthwise, and the first that waited stands, square across', { timeout: 120_000 }, (side) => {
    const p = planOf(oneStreet(side), AT_THE_SWITCH, REAR);
    const lines = rungsOf(p);
    const first = lines.findIndex((r) => !r.includes('refused'));
    expect(lines.slice(0, 5)).toEqual(['a refused waits', 'a refused waits', 'a refused waits', 'b refused waits', 'c refused waits']);
    // The short sides are the third and fourth run: a foot on one is a cut along the strip, two halves of 15 m, lawful by the floor.
    const swept = p.report.rungs.slice(5, first);
    expect(swept.map((r) => r.place)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(swept.slice(0, 8).map((r) => r.why)).toEqual(['waits', 'waits', 'lengthwise', 'lengthwise', 'waits', 'waits', 'lengthwise', 'lengthwise']);
    expect(swept.filter((r) => r.why === 'lengthwise').map((r) => (r.place ?? 0) % 4)).toEqual([3, 0, 3, 0, 3, 0, 3, 0, 3, 0]);
    // The first that waited is the plan of the unturned frame, which is cut at once without the rule; its line keeps its draw.
    expect(p.report.rungs[first]).toMatchObject({ rung: 'a', attempt: 0, outcome: 'cut', turnCdeg: 0, key: p.report.rungs[0].key });
    const at = planOf(oneStreet(side), { ...AT_THE_SWITCH, across: false }, REAR);
    expect(chainOf(p)).toEqual(chainOf(at));
    const xs = chainOf(p).map((c) => c.x);
    expect(Math.max(...xs) - Math.min(...xs)).toBe(0);
    for (const lane of p.lanes) expect(new Set(lane.chain.map((c) => c.x)).size).toBe(1);
    // What waits or is refused as lengthwise is no try.
    expect(p.report.work.candidates).toBe(at.report.work.candidates);
  });

  it('those that wait are tried in their order, each once, and with none that stands the face is a block', { timeout: 120_000 }, () => {
    const p = planOf(oneStreet('south'), AT_THE_SWITCH, REAR, 0, REFUSING);
    const told = p.report.rungs.map((r) => ({ rung: r.rung, attempt: r.attempt, place: r.place, why: r.why }));
    const waits = told.filter((r) => r.why === 'waits').map(({ why: _, ...r }) => r);
    expect(waits).toHaveLength(15);
    expect(told.filter((r) => r.why === 'E_NOT_TWO_CROSSINGS').map(({ why: _, ...r }) => r)).toEqual(waits);
    expect(p.report.work.candidates).toBe(15);
    expect(p.blockFaces.map((b) => b.how)).toEqual(['stop']);
  });

  it('a planned lane that waited is told of as any other', { timeout: 120_000 }, () => {
    const told: { readonly plan: CutPlanned; readonly cut: CutGeometry; readonly lane: string }[] = [];
    const p = planOf(oneStreet('south'), AT_THE_SWITCH, { ...REAR, laid: (lane, _, plan, cut) => void told.push({ lane, plan, cut }) });
    const cuts = p.report.rungs.filter((r) => r.outcome === 'cut');
    expect(told.map((x) => x.lane)).toEqual(p.lanes.filter((_, i) => cuts[i].rung === 'a').map((l) => l.id));
    expect([told[0].plan.attempt, Math.round(told[0].cut.points[0].x)]).toEqual([0, chainOf(p)[0].x]);
  });

  it('streets on the south, the east and the eastern half of the north: the cut on the bare half waits, and the next, between two streets, stands', { timeout: 120_000 }, () => {
    const f = (): Fixture => handFace([[[0, 0], [30_000, 0], [30_000, 3000], [15_000, 3000]]], [[[15_000, 3000], [0, 3000], [0, 0]]], [15_000, 1500]);
    const [off, on] = [planOf(f(), { ...AT_THE_SWITCH, across: false }, REAR), planOf(f(), AT_THE_SWITCH, REAR)];
    expect([chainOf(off)[0].x, kindsOf(off)]).toEqual([10_168, [true, false]]);
    expect([chainOf(on)[0].x, kindsOf(on)]).toEqual([16_104, [true, true]]);
    expect(rungsOf(on).slice(0, 2)).toEqual(['a refused waits', 'a cut']);
    expect(rungsOf(on).filter((r) => r.includes('waits'))).toHaveLength(1);
  });

  it('a face that is cut for its depth is none of it: 159 m x 120 m, the same plan with the rule and without', { timeout: 120_000 }, () => {
    for (let seed = 1; seed <= 5; seed += 1) {
      const f = (): Fixture => strip(15_900, 12_000, seed);
      const [on, off] = [planOf(f(), AT_THE_SWITCH, REAR), planOf(f(), { ...AT_THE_SWITCH, across: false }, REAR)];
      expect(stops(on)).not.toContain('long');
      expect(on.report).toEqual(off.report);
      // With edges without a street among them, whose ends would wait on a long face.
      const half = (): Fixture => handFace([[[0, 0], [15_900, 0]]], [[[15_900, 0], [15_900, 12_000], [0, 12_000], [0, 0]]], [5000, 5000], seed);
      const [withRule, without] = [planOf(half(), AT_THE_SWITCH, REAR), planOf(half(), { ...AT_THE_SWITCH, across: false }, REAR)];
      expect(rungsOf(withRule).filter((r) => /waits|lengthwise/.test(r))).toEqual([]);
      expect(withRule.report).toEqual(without.report);
    }
  });
});
