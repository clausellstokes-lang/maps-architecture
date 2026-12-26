// A street that has crossed a way does not hook back over it (M0-c-05 S10; S9-1; C-0821). Where a step has crossed ways before
// its end, what moves the end off the step's own line — a near miss, its square foot, the square foot of a meeting — is read from
// the last crossing on, as if the step began there; a step that crosses nothing, or whose end nothing moves, is judged as before.
// Made areas: a step of 30 m going east from (0, 0), and the ways about it.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { FeatureIndex, legal, type Accepted, type Feature, type LegalityContext, type LegalityRules, type StepCandidate } from '../../../src/growth/legality.js';
import { growStreets, growthRules, streetLine } from '../../../src/growth/proposals.js';
import { GROUND, handCase, lay, lineAngleDeg, P, properCross, scripted, segDist, segs, tables } from './support.js';

type Pt = readonly [number, number];
type Cls = Feature['cls'];

const DEG = Math.PI / 180;
const walled = growthRules(tables, 'dense_core', 'CITY').legality;
/** The walled rules without the bias, a metre of clearance: what is read here is the end of the step. */
const RULES: LegalityRules = { ...walled, bias: false, clearanceCm: () => 100 };
const LEAST = walled.minRadiusCm('secondary');

/** A way through (x, 0), `deg` off the step's line, `up` cm to its left and `down` to its right. */
const across = (id: string, x: number, deg = 90, up = 20_000, down = up, cls: Cls = 'secondary'): Feature => {
  const u = { x: Math.cos(deg * DEG), y: Math.sin(deg * DEG) };
  return { a: P(Math.round(x + up * u.x), Math.round(up * u.y)), b: P(Math.round(x - down * u.x), Math.round(-down * u.y)), kind: 'way', way: id, cls };
};
/** A way that starts at (x, y) and goes off at `deg`: from the step's end its foot is that tip. */
const tip = (x: number, y: number, deg = 90, id = 'way:9'): Feature => ({ a: P(x, y), b: P(Math.round(x + 20_000 * Math.cos(deg * DEG)), Math.round(y + 20_000 * Math.sin(deg * DEG))), kind: 'way', way: id, cls: 'primary' });
const line = (a: Pt, b: Pt, id: string, cls: Cls = 'primary'): Feature => ({ a: P(a[0], a[1]), b: P(b[0], b[1]), kind: 'way', way: id, cls });

function judge(features: readonly Feature[], more: { rules?: Partial<LegalityRules>; step?: Partial<StepCandidate>; junctions?: LegalityContext['junctions'] } = {}): ReturnType<typeof legal> {
  const index = new FeatureIndex();
  for (const f of features) index.add(f);
  return legal({ street: 1, class: 'secondary', at: P(0, 0), heading: 0, stepCm: 3_000, turn: 0, steps: 3, ...more.step }, { index, junctions: more.junctions ?? [], rules: { ...RULES, ...more.rules } });
}

/** What the step does: how it ends and why, where, its heading in hundredths of a degree, the ways it crosses and where. */
function read(...args: Parameters<typeof judge>): unknown {
  const v = judge(...args);
  if (v.verdict === 'reject') return v.why;
  return [v.via === null ? v.ends : `${String(v.ends)} ${v.via}`, [v.to.x, v.to.y], Math.round((v.heading / DEG) * 100), ...v.crossings.map((c) => `${c.way} ${String(c.at.x)},${String(c.at.y)}`)];
}
/** The step on its own line to its end, the crossings kept. */
const straight = (...crossings: string[]): unknown => [null, [3_000, 0], 0, ...crossings];
const cdeg = (y: number, x: number): number => Math.round((Math.atan2(y, x) / DEG) * 100);

describe('a near miss behind a crossing', () => {
  it('the hook: a way’s foot that lies before a way crossed a few metres before the step’s end is no near miss, and the crossing stays', () => {
    expect.soft(read([across('way:3', 2_800), tip(2_650, 400)])).toEqual(straight('way:3 2800,0'));
    // the same foot without the way between is joined, as ever
    expect.soft(read([tip(2_650, 400)])).toEqual(['T nearMiss', [2_650, 400], cdeg(400, 2_650)]);
  });

  it('a foot ahead of the crossing, within the reach that is left, is joined in a T; the crossing stays, and the turn there is a step’s', () => {
    expect.soft(read([across('way:3', 1_000), tip(2_900, 500)])).toEqual(['T nearMiss', [2_900, 500], cdeg(500, 1_900), 'way:3 1000,0']);
    expect(Math.atan2(500, 1_900)).toBeLessThan(2_000 / LEAST);
  });

  it('the reach is that of what is left: a foot within 0.35 of the whole step alone is no near miss', () => {
    // 510 cm from the end: 0.35 of the step is 1 050 cm, of the 1 000 cm that are left 350, of 1 460 cm 511
    expect.soft(read([across('way:3', 2_000), tip(2_900, 500)])).toEqual(straight('way:3 2000,0'));
    expect.soft(read([across('way:3', 1_560), tip(2_900, 500)])).toEqual(straight('way:3 1560,0'));
    expect.soft(read([across('way:3', 1_540), tip(2_900, 500)])).toEqual(['T nearMiss', [2_900, 500], cdeg(500, 1_360), 'way:3 1540,0']);
  });

  it('the square foot is the foot of the crossing, not of the step’s start', () => {
    // a way through (3 300, 0) at 70 degrees: the foot of (1 000, 0) on it, 20 degrees off the step's line
    const b = across('way:9', 3_300, 70, 20_000, 20_000, 'primary');
    const d = 2_300 * Math.sin(70 * DEG);
    expect.soft(read([across('way:3', 1_000), b])).toEqual(['T nearMiss', [Math.round(1_000 + d * Math.cos(20 * DEG)), Math.round(-d * Math.sin(20 * DEG))], -2_000, 'way:3 1000,0']);
    // where that turn is more than what is left may make (700 cm ÷ 25 m: 16 degrees), the end's own foot stands
    const c = across('way:9', 3_100, 70, 20_000, 20_000, 'primary');
    const e = 100 * Math.cos(70 * DEG);
    const foot: Pt = [Math.round(3_100 - e * Math.cos(70 * DEG)), Math.round(-e * Math.sin(70 * DEG))];
    expect.soft(read([across('way:3', 2_300), c])).toEqual(['T nearMiss', foot, expect.closeTo(cdeg(foot[1], foot[0] - 2_300), -1), 'way:3 2300,0']);
  });

  it('the legal angle is asked of the leg, at the way that it joins and at the way that it has crossed', () => {
    // 14.7 degrees up from the crossing, 9.8 from the start: 27.3 and 32.2 off a way at 42 degrees; 30.3 at 45
    expect.soft(read([across('way:3', 1_000), tip(2_900, 500, 42)])).toEqual(straight('way:3 1000,0'));
    expect.soft(read([across('way:3', 1_000), tip(2_900, 500, 45)])).toEqual(['T nearMiss', [2_900, 500], cdeg(500, 1_900), 'way:3 1000,0']);
    // the crossed way at 40 degrees: crossed at 40, left at 25.3; at 45, left at 30.3
    expect.soft(read([across('way:3', 1_000, 40), tip(2_900, 500, 100)])).toEqual(straight('way:3 1000,0'));
    expect.soft(read([across('way:3', 1_000, 45), tip(2_900, 500, 100)])).toEqual(['T nearMiss', [2_900, 500], cdeg(500, 1_900), 'way:3 1000,0']);
  });

  it('what stands before the foot is asked of the leg alone', () => {
    const bar = (a: Pt, b: Pt): Feature => ({ a: P(a[0], a[1]), b: P(b[0], b[1]), kind: 'reservation' });
    // across the leg from (1 000, 0) to (2 900, 500), above the step's own line
    expect.soft(read([across('way:3', 1_000), tip(2_900, 500), bar([1_950, 100], [1_950, 400])])).toEqual(straight('way:3 1000,0'));
    // across the straight path from the start to the foot, which the street does not take
    expect.soft(read([across('way:3', 1_000), tip(2_900, 500), bar([580, 60], [580, 400])])).toEqual(['T nearMiss', [2_900, 500], cdeg(500, 1_900), 'way:3 1000,0']);
  });

  it('of two crossings the last one counts', () => {
    const two = [across('way:3', 500), across('way:4', 1_000)];
    expect.soft(read([...two, tip(2_900, 500)])).toEqual(['T nearMiss', [2_900, 500], cdeg(500, 1_900), 'way:3 500,0', 'way:4 1000,0']);
    // 0.35 of 2 500 cm holds the foot, 0.35 of 1 000 does not
    expect.soft(read([across('way:3', 500), across('way:4', 2_000), tip(2_900, 500)])).toEqual(straight('way:3 500,0', 'way:4 2000,0'));
    // a foot between the two is a hook over the second
    expect.soft(read([across('way:3', 500), across('way:4', 2_800), tip(2_650, 400)])).toEqual(straight('way:3 500,0', 'way:4 2800,0'));
  });

  it('a crossing at the step’s very end leaves nothing: no near miss, and the walk goes on', () => {
    expect.soft(read([line([3_000, 1_000], [2_999, -3_000], 'way:3', 'secondary'), tip(2_950, 100)])).toEqual(straight('way:3 3000,0'));
    expect.soft(read([across('way:3', 2_990), tip(3_004, 0)])).toEqual(straight('way:3 2990,0'));
  });

  it('one within twice the attraction distance of the crossing is none: the step ends on the way that it would have crossed', () => {
    // 45.7 cm from the crossing at 2 960; 54.4 from one at 2 951
    expect.soft(read([across('way:3', 2_960), tip(3_005, 8)])).toEqual(['T hit', [2_960, 0], 0]);
    expect.soft(read([across('way:3', 2_951), tip(3_005, 7)])).toEqual(['T nearMiss', [3_005, 7], cdeg(7, 54), 'way:3 2951,0']);
    // the crossing before it stays
    expect.soft(read([across('way:4', 1_000), across('way:3', 2_960), tip(3_005, 8)])).toEqual(['T hit', [2_960, 0], 0, 'way:4 1000,0']);
  });
});

describe('the square foot of a meeting behind a crossing', () => {
  it('before the crossing it is not taken: the T stands on the step’s own line', () => {
    // a way through (2 800, 0) at 60 degrees: the foot of the start on it is (2 100, 1 212), before the way crossed at 2 600
    const b = across('way:9', 2_800, 120, 20_000, 20_000, 'primary');
    expect.soft(read([across('way:3', 2_600), b])).toEqual(['T hit', [2_800, 0], 0, 'way:3 2600,0']);
    expect.soft(read([b])).toEqual(['T hit', [2_100, 1_212], 3_000]);
  });

  it('ahead of it, it is taken, the turn read on the leg', () => {
    // a way at 65 degrees: 25 degrees of turn, 0.436; 2 000 cm ÷ 25 m allow 0.8, 1 000 cm 0.4
    const d = 1_800 * Math.sin(65 * DEG);
    const b = across('way:9', 2_800, 65, 20_000, 20_000, 'primary');
    expect.soft(read([across('way:3', 1_000), b])).toEqual(['T hit', [expect.closeTo(1_000 + d * Math.cos(25 * DEG), -0.5), expect.closeTo(-d * Math.sin(25 * DEG), -0.5)], -2_500, 'way:3 1000,0']);
    expect.soft(read([across('way:3', 2_000), b])).toEqual(['T hit', [2_800, 0], 0, 'way:3 2000,0']);
  });

  it('its reach is what is left of the step, not the whole of it', () => {
    // the square foot on the bent way lies 12 m from the way crossed at 2 000, where 10 m of the step are left
    const bent = [line([3_124, 440], [2_500, -84], 'way:9'), line([2_500, -84], [3_224, -69], 'way:9'), line([3_224, -69], [3_055, -697], 'way:9')];
    expect(read([line([2_000, 9_000], [2_000, -9_000], 'way:3', 'lane'), ...bent])).toEqual(['T hit', [2_600, 0], 0, 'way:3 2000,0']);
  });

  it('nor where the leg to it leaves the crossed way under the legal angle, or something stands before it', () => {
    const b = across('way:9', 2_800, 65, 20_000, 20_000, 'primary');
    // the crossed way at 130 degrees, 50 off the step's line and 25 off the leg
    expect.soft(read([across('way:3', 1_000, 130), b])).toEqual(['T hit', [2_800, 0], 0, 'way:3 1000,0']);
    expect.soft(read([across('way:3', 1_000), b, line([1_800, -300], [1_800, -500], 'way:6')])).toEqual(['T hit', [2_800, 0], 0, 'way:3 1000,0']);
  });

  it('of a step that runs to a junction the turn is read off the line it runs on, not off its heading', () => {
    // To (2 990, 250), 4.78 degrees up; a way crossed at 1 000, a way met at 2 500. Off the line the foot turns the step by 23
    // degrees; the 1 997 cm that are left allow 45.8 at a radius of 25 m, and 22.0 at 52 m: too little, though off the heading it is 18.2.
    const j = [{ id: 'junction:5', at: P(2_990, 250) }];
    const u = Math.atan2(250, 2_990) / DEG;
    const b = line([Math.round(2_500 + 9_000 * Math.cos((90 - 23 + u) * DEG)), Math.round(209 + 9_000 * Math.sin((90 - 23 + u) * DEG))], [Math.round(2_500 - 9_000 * Math.cos((90 - 23 + u) * DEG)), Math.round(209 - 9_000 * Math.sin((90 - 23 + u) * DEG))], 'way:9');
    const at = (cm: number): unknown => read([across('way:3', 1_000), b], { junctions: j, rules: { minRadiusCm: () => cm } });
    expect.soft(at(2_500)).toEqual(['T hit', [2_316, -349], -1_822, 'way:3 1000,84']);
    expect.soft(at(5_200)).toEqual(['T hit', [2_500, 209], 478, 'way:3 1000,84']);
  });
});

describe('the clearance is asked of the path as it is laid', () => {
  // The leg to the crossing runs at 0 degrees, the leg from it at 14.7, the straight line from start to foot at 9.8.
  const bent = [across('way:3', 1_000), tip(2_900, 500)];
  const near = (...f: Feature[]): unknown => read([...bent, ...f], { step: { steps: 0 }, rules: { clearanceCm: () => 300 } });
  const joined = ['T nearMiss', [2_900, 500], cdeg(500, 1_900), 'way:3 1000,0'];
  const beside = (x: number, y: number, deg: number): Feature => line([x, y], [Math.round(x + 400 * Math.cos(deg * DEG)), Math.round(y + 400 * Math.sin(deg * DEG))], 'way:6');

  it('a way beside the one leg or the other refuses that end, though it runs across the straight line between their ends: the step keeps its own line', () => {
    // the first leg lies on the step's own line, so what stands beside it refuses that line too
    expect.soft(near(beside(300, -100, -25))).toBe('parallel');
    expect.soft(near(beside(1_700, 350, 42))).toEqual(straight('way:3 1000,0'));
    expect.soft(near(beside(300, -100, -35))).toEqual(joined);
    expect.soft(near(beside(1_700, 350, 46))).toEqual(joined);
    // a second way beside the own line behind the crossing: no line is left
    expect.soft(near(beside(1_700, 350, 42), beside(1_700, -200, 0))).toBe('parallel');
    expect.soft(near(beside(1_700, -200, 0))).toEqual(joined);
  });

  it('so does one beside the crossing alone, where the bent path leaves the box of its two ends', () => {
    // a lane going north-east, crossing at (1 000, 1 000), then square to a way 55 degrees to the right, below the crossing
    const s = { class: 'lane' as const, heading: 45 * DEG, stepCm: 2_800, steps: 0 };
    const w = { ...across('way:3', 0), cls: 'lane' as const, a: P(-19_000, 21_000), b: P(21_000, -19_000) };
    const t = -10 * DEG;
    const foot = { x: 1_000 + 800 * Math.cos(t), y: 1_000 + 800 * Math.sin(t) };
    const b = line([Math.round(foot.x - 9_000 * Math.sin(t)), Math.round(foot.y + 9_000 * Math.cos(t))], [Math.round(foot.x + 9_000 * Math.sin(t)), Math.round(foot.y - 9_000 * Math.cos(t))], 'way:9');
    const at = (extra: Feature[]): unknown => read([w, b, ...extra], { step: s, rules: { clearanceCm: () => 300 } });
    expect.soft(at([])).toEqual(['T nearMiss', [Math.round(foot.x), Math.round(foot.y)], -1_000, 'way:3 1000,1000']);
    // way:6 lies beside the bent path alone, way:7 beside the step's own line, which goes on north-east
    const [six, seven] = [line([700, 1_280], [980, 1_280], 'way:6'), line([1_500, 1_700], [1_700, 1_900], 'way:7')];
    expect.soft(at([six])).toEqual([null, [1_980, 1_980], 4_500, 'way:3 1000,1000']);
    expect.soft(at([seven])).toEqual(['T nearMiss', [Math.round(foot.x), Math.round(foot.y)], -1_000, 'way:3 1000,1000']);
    expect.soft(at([six, seven])).toBe('parallel');
  });

  it('each leg is asked on its own what the way that the street left lies between', () => {
    const seg = (x: number, y: number, deg: number, l: number, m: number): readonly [Pt, Pt] => [[Math.round(x - l * Math.cos(deg * DEG)), Math.round(y - l * Math.sin(deg * DEG))], [Math.round(x + m * Math.cos(deg * DEG)), Math.round(y + m * Math.sin(deg * DEG))]];
    // The step leaves the end of way:0, which comes up to it at 31 degrees, and bends from its right side to beyond its line;
    // way:6 lies across way:0 from the leg to the crossing (C-0260 (1)), and a leg at 59.5 degrees does not run beside it.
    const left = [line([-5_000, -3_004], [0, 0], 'way:0'), across('way:3', 300, 120, 20_000, 20_000, 'lane'), line(...seg(1_500, 0, 149.5, 9_000, 9_000), 'way:9')];
    const first = { step: { class: 'lane' as const, stepCm: 1_700, steps: 0 }, rules: { clearanceCm: () => 300 } };
    const to = ['T hit', [609, 524], 5_950, 'way:3 300,0'];
    expect.soft(read(left, first)).toEqual(to);
    expect.soft(read([...left, line([-1_500, 150], [-60, 150], 'way:6')], first)).toEqual(to);
    // on the leg's own side of way:0 it refuses the step
    expect.soft(read([...left, line([60, -150], [280, -150], 'way:6')], first)).toBe('parallel');

    // A later step: way:6, a street that left way:0 on its other side, stands 2 m off the leg from the crossing with way:0 between
    // the two (C-0263 (1)); the straight line from start to foot would run through way:6.
    const u = { x: Math.cos(50 * DEG), y: Math.sin(50 * DEG) };
    const off = (along: number, aside: number): readonly [number, number] => [1_500 + along * u.x - aside * u.y, along * u.y + aside * u.x];
    const bent2 = [across('way:3', 1_500, 90, 20_000, 20_000, 'lane'), line(...seg(...off(1_200, 0), 140, 3_000, 3_000), 'way:9')];
    const beside2: Feature = { ...line(...seg(...off(400, 200), 60, 0, 600), 'way:6', 'secondary'), street: 8, step: 0, origin: { way: 'way:0', side: -1 } };
    const later = { step: { class: 'lane' as const, origin: { way: 'way:0', side: 1 as const } }, rules: { clearanceCm: () => 300 } };
    const joinedAt = ['T nearMiss', [2_271, 919], 5_000, 'way:3 1500,0'];
    expect.soft(read([...bent2, line(...seg(...off(400, 100), 95, 80, 80), 'way:0')], later)).toEqual(joinedAt);
    expect.soft(read([...bent2, line(...seg(...off(400, 100), 95, 80, 80), 'way:0'), beside2], later)).toEqual(joinedAt);
    // without way:0 between the two, that end is refused: the step keeps its own line, or none where a way stands beside that too
    const along = line([2_000, -200], [2_800, -200], 'way:7');
    expect.soft(read([...bent2, beside2], later)).toEqual(straight('way:3 1500,0'));
    expect.soft(read([...bent2, along], later)).toEqual(joinedAt);
    expect.soft(read([...bent2, beside2, along], later)).toBe('parallel');
  });
});

/** Random areas about a step of 30 m on a random heading: ways it crosses, ways it ends on, all under the walled rules. */
const areas = fc.record({
  heading: fc.integer({ min: -180, max: 180 }).map((d) => d * DEG),
  cls: fc.constantFrom('secondary' as const, 'lane' as const),
  crossed: fc.array(fc.record({ x: fc.integer({ min: 100, max: 2_990 }), deg: fc.integer({ min: 32, max: 148 }) }), { minLength: 1, maxLength: 2 }),
  other: fc.array(fc.record({ x: fc.integer({ min: 1_000, max: 4_000 }), y: fc.integer({ min: -900, max: 900 }), deg: fc.integer({ min: 0, max: 179 }), l: fc.integer({ min: 0, max: 15_000 }), m: fc.integer({ min: 200, max: 15_000 }) }), { minLength: 1, maxLength: 3 }),
});

it('property: behind a crossing no end lies before it, no leg turns by more than a step of its length, and the leg is legal at both ends, open and clear', () => {
  let moved = 0;
  fc.assert(
    fc.property(areas, ({ heading, cls, crossed, other }) => {
      const dir = { x: Math.cos(heading), y: Math.sin(heading) };
      const put = (x: number, y: number): { x: number; y: number } => P(Math.round(x * dir.x - y * dir.y), Math.round(x * dir.y + y * dir.x));
      const features: Feature[] = [];
      const add = (id: string, c: Cls, x: number, y: number, deg: number, l: number, m: number): void => {
        const [ux, uy] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
        features.push({ a: put(x + l * ux, y + l * uy), b: put(x - m * ux, y - m * uy), kind: 'way', way: id, cls: c });
      };
      crossed.forEach((q, i) => { add(`way:${String(3 + i)}`, 'lane', q.x, 0, q.deg, 15_000, 15_000); });
      other.forEach((q, i) => { add(`way:${String(7 + i)}`, 'primary', q.x, q.y, q.deg, q.l, q.m); });
      const v = judge(features, { step: { heading, class: cls, steps: 0 } });
      if (v.verdict === 'reject' || v.crossings.length === 0 || v.ends !== 'T') return;
      const k = v.crossings[v.crossings.length - 1].at;
      const u = { x: v.to.x - k.x, y: v.to.y - k.y };
      const ahead = u.x * dir.x + u.y * dir.y;
      const off = Math.abs(dir.x * v.to.y - dir.y * v.to.x);
      expect(ahead, 'behind the crossing').toBeGreaterThan(-1.5);
      if (off < 2) return;
      moved += 1;
      const left = 3_000 - Math.hypot(k.x, k.y);
      const len = Math.hypot(u.x, u.y);
      const slack = 2 / len;
      const met = features.filter((f) => f.way === v.meets && segDist(v.to, f.a, f.b) < 2);
      const square = met.some((f) => lineAngleDeg(u, { x: f.b.x - f.a.x, y: f.b.y - f.a.y }) > 90 - slack / DEG - 0.01);
      const end = { x: 3_000 * dir.x, y: 3_000 * dir.y };
      const turn = Math.atan2(Math.abs(dir.x * u.y - dir.y * u.x), ahead);
      expect((square && turn <= left / walled.minRadiusCm(cls) + slack) || Math.hypot(v.to.x - end.x, v.to.y - end.y) <= 0.35 * left + 2, 'the reach and the turn').toBe(true);
      expect(Math.abs(Math.atan2(Math.sin(v.heading - Math.atan2(u.y, u.x)), Math.cos(v.heading - Math.atan2(u.y, u.x)))), 'the heading').toBeLessThan(slack);
      for (const f of features) {
        const w = { x: f.b.x - f.a.x, y: f.b.y - f.a.y };
        const holds = segDist(k, f.a, f.b) < 1;
        if (holds || f.way === v.meets) expect(lineAngleDeg(u, w), 'the legal angle').toBeGreaterThan(30 - slack / DEG);
        if (!holds && f.way !== v.meets) expect(properCross(k, v.to, f.a, f.b), 'nothing before the foot').toBe(false);
        if (v.crossings.some((x) => x.way === f.way) || f.way === v.meets) continue;
        for (const [p, q] of [[P(0, 0), k], [k, v.to]] as const) {
          const gap = Math.min(segDist(p, f.a, f.b), segDist(q, f.a, f.b), segDist(f.a, p, q), segDist(f.b, p, q));
          if (lineAngleDeg({ x: q.x - p.x, y: q.y - p.y }, w) < 30 - 0.2) expect(gap, 'the clearance').toBeGreaterThan(97);
        }
      }
    }),
    { numRuns: 4_000 },
  );
  expect(moved).toBeGreaterThan(200);
});

describe('a step that crosses nothing, or that crosses and whose end nothing moves, is judged as before the round', () => {
  // Verdicts of the code before round S10 (483935329b), field by field, headings to the last bit, over areas drawn here, but for those
  // that round S11 moves (its base: bd838664): a foot that leaves the step's start flat, an end behind a crossing refused.
  type Next = () => number;
  const draws = (seed: number): Next => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
    };
  };
  const RIBBON = growthRules(tables, 'ribbon', 'CITY').legality;
  /** One area and its step: ways of the classes given, and now and then another line, a junction, a way left. */
  const drawn = (n: number, ways: readonly Cls[], change: Partial<LegalityRules>): [StepCandidate, LegalityContext] => {
    const u = draws(n * 7_919 + 13);
    const int = (a: number, b: number): number => a + Math.floor(u() * (b - a + 1));
    const pick = <T>(l: readonly T[]): T => l[int(0, l.length - 1)];
    const index = new FeatureIndex();
    const features = int(1, 5);
    for (let i = 0; i < features; i += 1) {
      const a = P(int(-5_000, 5_000), int(-5_000, 5_000));
      const kind = u() < 0.85 ? 'way' : pick(['band', 'shore', 'reservation', 'boundary'] as const);
      const more = kind !== 'way' ? {} : { way: `way:${String(3 + (i >> 1))}`, cls: pick(ways), ...(u() < 0.3 ? { street: 7 + i, step: 0, origin: { way: 'way:0', side: pick([1, -1] as const) } } : {}) };
      const m = P(a.x + int(-9_000, 9_000), a.y + int(-9_000, 9_000));
      index.add({ a, b: m, kind, ...more });
      if (u() < 0.4) index.add({ a: m, b: P(m.x + int(-9_000, 9_000), m.y + int(-9_000, 9_000)), kind, ...more });
    }
    const left = u() < 0.4;
    if (left) index.add({ a: P(-9_000, int(-4_000, 4_000)), b: P(0, 0), kind: 'way', way: 'way:0', cls: 'primary' });
    const junctions = u() < 0.5 ? [{ id: 'junction:5', at: P(int(-4_000, 4_000), int(-4_000, 4_000)) }] : [];
    const rules = { ...pick([walled, RIBBON]), ...(u() < 0.6 ? { bias: false } : {}), ...(u() < 0.6 ? { clearanceCm: () => 300 } : {}), ...change };
    return [
      { street: 1, class: pick(['secondary', 'lane'] as const), at: P(0, 0), heading: (u() - 0.5) * 6.28, stepCm: int(1_500, 4_000), turn: (u() - 0.5) * 0.15, steps: int(0, 3), ...(left ? { origin: { way: 'way:0', side: pick([1, -1] as const) } } : {}) },
      { index, junctions, rules },
    ];
  };
  /** FNV-1a over the verdicts as text, twice (two offsets), in hex; and how many were accepted, crossed something, ended in a T. */
  const digest = (count: number, ways: readonly Cls[], change: Partial<LegalityRules> = {}, but: readonly number[] = []): unknown[] => {
    let h = 0x811c9dc5;
    let g = 0x01234567;
    const said = [0, 0, 0];
    for (let n = 0; n < count; n += 1) {
      if (but.includes(n)) continue;
      const v = legal(...drawn(n, ways, change));
      if (v.verdict === 'accept') {
        said[0] += 1;
        if (v.crossings.length > 0) said[1] += 1;
        if (v.ends === 'T') said[2] += 1;
      }
      for (const c of JSON.stringify(v)) {
        h = Math.imul(h ^ c.charCodeAt(0), 0x01000193) >>> 0;
        g = Math.imul(g ^ c.charCodeAt(0), 0x01000193) >>> 0;
      }
    }
    return [h.toString(16), g.toString(16), ...said];
  };

  /** The areas of the third family whose verdict the round moves: each a foot taken behind a crossing, by the code before or by this one. */
  const MOVED = [
    86, 578, 806, 1_065, 1_178, 1_355, 1_797, 1_907, 2_129, 2_215, 2_307, 2_524, 3_039, 3_074, 3_179, 3_296, 3_503, 3_535, 3_591, 3_738, 3_746, 4_134,
    4_146, 4_273, 4_545, 4_770, 5_016, 5_020, 5_053, 5_196, 5_206, 5_284, 5_403, 5_675, 5_791, 5_795, 5_947, 6_068, 6_339, 6_396, 6_404, 6_686, 6_860,
    6_978, 7_168, 7_193, 7_326, 7_493, 7_505, 7_591, 7_609, 7_938, 8_181, 8_261, 8_263, 8_584, 8_874, 8_953, 9_003, 9_107, 9_150, 9_162, 9_215, 9_221,
    9_414, 9_463, 9_530, 9_569, 9_601, 9_701, 9_758, 9_793, 9_810, 10_079, 10_138, 10_255, 10_366, 10_381, 10_458, 10_759, 10_763, 10_876, 10_996, 11_031,
    11_075, 11_181, 11_322, 11_406, 11_639, 11_683, 12_289, 12_426, 12_775, 12_996, 13_268, 13_577, 13_610, 13_671, 13_760, 13_824, 13_880, 13_985,
    14_146, 14_191, 14_346, 14_349, 14_971, 15_099, 15_278, 15_378, 15_424, 15_443, 15_562, 15_762, 15_963, 16_132, 16_472, 16_509, 16_679, 17_030,
    17_223, 17_395, 17_445, 17_449, 17_483, 17_864, 17_901, 18_262, 18_309, 18_560, 18_608, 18_792, 18_793, 18_859, 19_301, 19_816, 19_854, 19_863,
  ];

  /** The areas of the first and of the third family that round S11 moves by a foot that leaves the step's start flat. */
  const FLAT = [
    9, 52, 236, 438, 521, 534, 589, 755, 819, 912, 1_100, 1_303, 1_764, 1_810, 2_007, 2_028, 2_033, 2_338, 2_363, 2_368, 2_524, 2_557, 2_740, 2_806,
    3_083, 3_093, 3_452, 3_485, 3_511, 3_717, 3_926, 3_970, 4_008, 4_010, 4_097, 4_110, 4_147, 4_300, 4_354, 4_396, 4_408, 4_496, 4_570, 4_867, 4_896,
    4_921, 4_935, 5_072, 5_117, 5_120, 5_313, 5_441, 5_505, 5_590, 5_603, 5_620, 5_739, 5_764, 5_788, 5_827, 5_927, 6_012, 6_027, 6_095, 6_115, 6_119,
    6_151, 6_220, 6_340, 6_363, 6_432, 6_551, 6_670, 6_680, 6_686, 6_772, 6_803, 6_905, 7_096, 7_193, 7_434, 7_444, 7_476, 7_556, 7_609, 7_713, 7_764,
    7_844, 7_847, 7_866, 8_112, 8_174, 8_379, 8_394, 8_646, 8_760, 8_795, 8_874, 8_878, 8_969, 9_076, 9_107, 9_112, 9_166, 9_446, 9_458, 9_483, 9_522,
    9_634, 9_671, 9_714, 9_834, 9_887, 9_902, 9_913, 9_959, 10_129, 10_259, 10_270, 10_417, 10_571, 10_626, 10_705, 11_075, 11_097, 11_148, 11_201,
    11_242, 11_337, 11_386, 11_470, 11_512, 11_602, 11_845, 11_894, 11_897, 12_021, 12_034, 12_189, 12_276, 12_286, 12_442, 12_641, 12_758, 13_167,
    13_235, 13_504, 13_518, 13_761, 13_815, 13_915, 13_958, 13_980, 13_999, 14_028, 14_047, 14_055, 14_098, 14_224, 14_664, 14_971, 15_111, 15_207,
    15_290, 15_305, 15_306, 15_574, 15_627, 15_812, 15_813, 15_991, 16_132, 16_136, 16_257, 16_262, 16_535, 16_577, 16_622, 16_640, 16_649, 16_677,
    16_693, 16_728, 16_756, 16_928, 16_948, 16_981, 17_002, 17_050, 17_364, 17_499, 17_503, 17_655, 17_677, 17_839, 17_854, 17_874, 18_313, 18_329,
    18_332, 18_353, 18_409, 18_484, 18_531, 18_618, 18_647, 18_719, 18_750, 18_816, 18_860, 18_991, 19_123, 19_174, 19_184, 19_313, 19_642, 19_774,
    19_913,
  ];
  const FLAT_CROSSED = [
    9, 236, 589, 755, 819, 912, 1_100, 1_303, 1_764, 2_028, 2_363, 2_368, 2_557, 3_083, 3_452, 3_485, 3_717, 3_926, 4_008, 4_010, 4_097, 4_110, 4_147,
    4_300, 4_354, 4_408, 4_496, 4_867, 4_921, 4_935, 5_072, 5_117, 5_313, 5_441, 5_505, 5_590, 5_620, 5_739, 5_764, 5_788, 5_827, 6_012, 6_095, 6_115,
    6_119, 6_151, 6_220, 6_340, 6_363, 6_432, 6_551, 6_680, 6_772, 6_905, 7_096, 7_444, 7_476, 7_556, 7_713, 7_844, 7_847, 7_866, 8_112, 8_174, 8_379,
    8_760, 8_795, 8_969, 9_076, 9_112, 9_166, 9_458, 9_522, 9_634, 9_834, 9_887, 9_902, 9_913, 9_959, 10_129, 10_259, 10_270, 10_417, 10_626, 10_705,
    11_097, 11_148, 11_201, 11_337, 11_386, 11_512, 11_602, 11_845, 12_021, 12_034, 12_189, 12_276, 12_641, 12_758, 13_167, 13_518, 13_815, 13_915,
    13_958, 13_980, 13_999, 14_047, 14_055, 14_098, 14_664, 15_111, 15_191, 15_290, 15_305, 15_306, 15_574, 15_627, 15_813, 16_262, 16_535, 16_577,
    16_622, 16_640, 16_649, 16_677, 16_728, 16_756, 16_948, 16_981, 17_050, 17_364, 17_499, 17_503, 17_655, 17_677, 17_854, 18_313, 18_329, 18_332,
    18_409, 18_484, 18_531, 18_647, 18_719, 18_816, 18_860, 18_991, 19_174, 19_184, 19_313, 19_642,
  ];
  /** Those of the third family where the clearance refuses an end moved behind a crossing. */
  const REFUSED = [4_115, 17_024];
  /** The least angle (degrees) to way:0, which ends on the step's start, of a line from there to a square foot on another way, or to the foot of the step's end. */
  const flattest = (n: number, ways: readonly Cls[]): number => {
    const [c, { index }] = drawn(n, ways, {});
    const left = index.features.filter((f) => f.way === 'way:0');
    const e = { x: c.stepCm * Math.cos(c.heading), y: c.stepCm * Math.sin(c.heading) };
    const feet = index.features.filter((f) => f.kind === 'way' && f.way !== 'way:0').flatMap((f) => [c.at, e].map((q) => {
      const w = { x: f.b.x - f.a.x, y: f.b.y - f.a.y };
      const t = Math.max(0, Math.min(1, ((q.x - f.a.x) * w.x + (q.y - f.a.y) * w.y) / (w.x * w.x + w.y * w.y)));
      return { x: f.a.x + t * w.x, y: f.a.y + t * w.y };
    }));
    return Math.min(90, ...left.flatMap((f) => feet.map((q) => lineAngleDeg(q, { x: f.b.x - f.a.x, y: f.b.y - f.a.y }))));
  };

  it('ways that the step may not cross (the crossing matrix: every one of them ranks above it)', () => {
    expect(digest(20_000, ['through', 'primary'], {}, FLAT)).toEqual(['bf196146', '23a685e4', 13_496, 0, 3_771]);
    for (const n of FLAT) expect(flattest(n, ['through', 'primary']), String(n)).toBeLessThan(30);
  });

  it('ways that it crosses, with no reach for a near miss and no turn for a square foot', () => {
    expect(digest(20_000, ['secondary', 'lane', 'cul_de_sac'], { snapShare: 0, minRadiusCm: () => 1e15 })).toEqual(['ce3e1a', 'b8ff7788', 13_590, 1_764, 1_223]);
  });

  it('under the shipped rules, but for the areas where a foot was or is taken behind a crossing', () => {
    const ways = ['secondary', 'lane', 'primary'] as const;
    expect(digest(20_000, ways, {}, [...MOVED, ...FLAT_CROSSED, ...REFUSED])).toEqual(['90b2c5d4', '3fba73be', 13_451, 935, 2_801]);
    for (const n of FLAT_CROSSED) expect(flattest(n, ways), String(n)).toBeLessThan(30);
    // without a clearance the end of these stands off the step's line behind the crossing, with it on that line
    const off = (n: number, change: Partial<LegalityRules>): unknown => {
      const [c, x] = drawn(n, ways, change);
      const v = legal(c, x);
      return v.verdict === 'accept' && [v.crossings.length, Math.abs(Math.cos(c.heading) * v.to.y - Math.sin(c.heading) * v.to.x) > 2];
    };
    expect(REFUSED.map((n) => [off(n, { clearanceCm: () => 1 }), off(n, {})])).toEqual([[[1, true], [1, false]], [[1, true], [1, false]]]);
  });
});

describe('laid by S5c’s own batch', () => {
  /** The street way:20 from (0, 0) going north, its first step of 32.5 m, beside the ways given: how it ends, its line, its junctions. */
  const grown = (lines: readonly (readonly [string, Cls, readonly Pt[]])[]): { ends: unknown[]; line: Pt[]; to: Pt | null; junctions: string[] } => {
    const { k, area } = handCase('dense_core', { seeds: [0] });
    const features: Feature[] = area.features.slice();
    for (const [id, cls, l] of lines) {
      const pts = l.map(([x, y]) => P(x, y));
      lay(k, pts, 'way', id);
      // the points asked for, as S5c keeps a street of its own, not the points laid
      for (const [a, b] of segs(pts)) features.push({ a, b, kind: 'way', way: id, cls });
    }
    const still = scripted([0], [0.5]);
    const rules = { ...area.rules, legality: { ...area.rules.legality, bias: false, clearanceCm: () => 100 } };
    const r = growStreets(k, { ...area, rules, features, maxSegments: 1, firstWay: 20, firstJunction: 0 }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
    if (!r.ok) throw new Error(r.code);
    const s = r.value.streets[0];
    const on = (id: string): Pt | null => {
      const q = k.resolve({ role: 'junction', entity: id, ordinal: 0 }, GROUND);
      const { x, y } = k.plat(GROUND).vertices;
      return q.view === 'vertices' && q.vertices.length === 1 ? [x[q.vertices[0]], y[q.vertices[0]]] : null;
    };
    return {
      ends: [s.ends, s.endVia, s.meets],
      line: streetLine(k, GROUND, s.way)?.points.map((q): Pt => [q.x, q.y]) ?? [],
      to: s.way.to.kind === 'junction' ? on(s.way.to.id) : null,
      junctions: r.value.junctions.map((j) => `${j.kind} [${j.arms.join(' ')}] ${String(on(j.id))}`),
    };
  };

  it('the hook of S9-1: the street goes on over the way that it crosses, and does not come back', () => {
    const g = grown([['way:3', 'secondary', [[-9_000, 3_000], [9_000, 3_000]]], ['way:4', 'primary', [[400, 2_850], [9_000, 2_850]]]]);
    expect(g).toEqual({ ends: ['dead', undefined, null], line: [[0, 0], [0, 3_000], [0, 3_250]], to: [0, 3_250], junctions: ['T [way:0 way:20] 0,0', 'X [way:20 way:3] 0,3000', 'end [way:20] 0,3250'] });
  });

  // the first of the two is laid the wrong way round without it, the second stands for the rule
  it('a foot within twice the attraction distance of the crossing, which the insertion may lay before it: the street ends on the way it would have crossed, and its `to` is the last vertex of its line', () => {
    // crossed at 440, joined at (1, 467): the insertion lays that T at 415, since way:7 stands before way:5 there in the arena
    const one = grown([['way:5', 'secondary', [[-3_101, 665], [5_233, 60]]], ['way:7', 'primary', [[-195, 476], [9_296, 60]]]]);
    expect.soft(one).toEqual({ ends: ['T', 'hit', 'way:5'], line: [[0, 0], [0, 440]], to: [0, 440], junctions: ['T [way:0 way:20] 0,0', 'T [way:20 way:5] 0,440'] });
    const two = grown([['way:5', 'secondary', [[-1_624, 967], [11_810, 1_121]]], ['way:7', 'primary', [[-6_681, 599], [8_838, 1_568]]]]);
    expect.soft(two).toEqual({ ends: ['T', 'hit', 'way:5'], line: [[0, 0], [0, 986]], to: [0, 986], junctions: ['T [way:0 way:20] 0,0', 'T [way:20 way:5] 0,986'] });
    // 60 cm ahead of the crossing the foot is joined
    const far = grown([['way:5', 'secondary', [[-3_101, 665], [5_233, 60]]], ['way:7', 'primary', [[-195, 512], [9_296, 96]]]]);
    expect.soft(far).toEqual({ ends: ['T', 'hit', 'way:7'], line: [[0, 0], [0, 440], [3, 503]], to: [3, 503], junctions: ['T [way:0 way:20] 0,0', 'X [way:20 way:5] 0,440', 'T [way:20 way:7] 3,503'] });
  });
});
