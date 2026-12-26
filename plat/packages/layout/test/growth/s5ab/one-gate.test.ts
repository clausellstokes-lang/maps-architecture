// One gate for two walls where its road runs out between them (M0-c-04 S23, LINE 1; §4.4 S5a *Trace*; Q339, J897). Such a road leaves
// the older wall by a gate on the stretch the two are to share, runs on between them and crosses the later line so near beyond the
// stretch's end that no joint finds room before that crossing's gate. The refusal of the joined line names the end; that crossing is
// taken back and the course asked once more. On made rings; on dry made towns with such a road laid by hand; on river CITY 239.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { RIVER_BLUEPRINT, traceStep, type GrowthStage, type GrowthState } from '../../../src/index.js';
import { gatesOf, readNear, shareLine, type JointGround, type SharedLine, type ShutEnd } from '../../../src/growth/shared.js';
import { secondStage } from './rivertown.js';
import { deriveToS5 } from './sitefix.js';
import { GROUND, insideRing, P, ringDist, roleEdges, verticesWith } from './support.js';
import { dryTown, roadsBetween } from './two-walls.js';

/** Every asking of a second wall's course with a shared line, by its streets; `turn` puts another answer in the joined line's place. */
const seen = vi.hoisted((): { streets: number[]; turn: ((n: number, given: SharedLine, again: (g: Partial<JointGround>) => SharedLine) => SharedLine) | null } => ({ streets: [], turn: null }));
afterEach(() => {
  seen.streets = [];
  seen.turn = null;
});
vi.mock('../../../src/growth/shared.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/growth/shared.js')>();
  return {
    ...real,
    shareLine: (...a: Parameters<typeof real.shareLine>): SharedLine => {
      seen.streets.push(a[3].gates.length);
      const s = real.shareLine(...a);
      return seen.turn === null ? s : seen.turn(seen.streets.length, s, (g) => real.shareLine(a[0], a[1], a[2], { ...a[3], ...g }));
    },
  };
});

const D = 15_000;
const RAD = Math.PI / 180;
const polar = (r: number, deg: number): LatticePoint => P(Math.round(r * Math.cos(deg * RAD)), Math.round(r * Math.sin(deg * RAD)));
const ring = (r: (deg: number) => number): LatticePoint[] => Array.from({ length: 360 }, (_, i) => polar(r(i - 180), i - 180));

describe('the refusal names the end that has no joint', () => {
  // The older wall at 400 m, the later line at 440 m from -39 to 39 degrees and at 700 m elsewhere: one stretch.
  const older = ring(() => 40_000).filter((_, i) => i % 5 === 0);
  const line = ring((d) => (d >= -39 && d <= 39 ? 44_000 : 70_000));
  const gates = [polar(70_000, -60), polar(70_000, 170), polar(70_000, 50), polar(70_000, 100)];
  /** A ditch between the lines from a to b degrees. */
  const ditch = (a: number, b: number): LatticePoint[] => [...Array.from({ length: b - a + 1 }, (_, i) => polar(41_000, a + i)), ...Array.from({ length: b - a + 1 }, (_, i) => polar(43_000, b - i))];
  const shut = (waters: LatticePoint[][], own = gates, ways: LatticePoint[][] = []): readonly ShutEnd[] | undefined => {
    const s = shareLine(line, older, readNear(line, older, D), { nearCm: D, ways, waters, olderGates: [], gates: own });
    if (!('why' in s)) throw new Error('one-gate.test: a joint was found');
    expect(s.why).toMatch(/^no clear side between the two walls/);
    return s.shut;
  };

  it('the last end, the first, or both, each with the gate of the line\'s own that stands next beyond it', () => {
    const told = (e: readonly ShutEnd[] | undefined): unknown[] => (e ?? []).map((x) => [x.stretch, x.end, x.next]);
    expect(told(shut([ditch(5, 90)]))).toEqual([[0, 'to', 2]]);
    expect(told(shut([ditch(-90, -5)]))).toEqual([[0, 'from', 0]]);
    expect(told(shut([ditch(-90, 90)]))).toEqual([[0, 'from', 0], [0, 'to', 2]]);
    expect(told(shut([ditch(-90, 90)], []))).toEqual([[0, 'from', -1], [0, 'to', -1]]);
  });

  it('an end whose joint is found only back on the stretch itself has one, and is not named beside the other', () => {
    // A road bars the first metres beyond the last end, and a gate stands 150 m beyond it.
    const pen = [polar(56_000, 38), polar(53_000, 38), polar(53_000, 41), polar(56_000, 41)];
    const [a, b] = [polar(44_000, 39), polar(70_000, 40)];
    const t = 15_000 / Math.hypot(b.x - a.x, b.y - a.y);
    const gate = P(Math.round(a.x + t * (b.x - a.x)), Math.round(a.y + t * (b.y - a.y)));
    expect((shut([ditch(-90, -5)], [gate], [pen]) ?? []).map((e) => e.end)).toEqual(['from']);
  });

  it('and which places of the older wall its seats reach: the stretch and 250 m on, at both ends', () => {
    const [e] = shut([ditch(5, 90)]) ?? [];
    // 250 m are 35.8 degrees of the older wall; the stretch ends at 39 or 40.
    expect([0, 38, 70, -70, 80, -80, 180].map((d) => e.seats(polar(40_000, d)))).toEqual([true, true, true, true, false, false, false]);
  });

  it('a line refused for another reason names no end', () => {
    const none = shareLine(ring(() => 70_000), older, readNear(line, older, D), { nearCm: D, ways: [], waters: [], olderGates: [], gates });
    expect('why' in none ? [none.why, none.shut] : null).toEqual(['the line runs near the older wall nowhere long enough', undefined]);
  });
});

/** The second wall laid. */
function traced(state: GrowthState): GrowthStage {
  const t = traceStep(state, 2);
  if (!t.ok) throw new Error(`one-gate.test: ${t.code} ${t.detail}`);
  return t.value;
}
const at = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;
const TWO = { trace: { role: 'wall', entity: 'enceinte:2' } } as const;

/** What a town with one gate for both walls keeps: that gate on the shared stretch and among both walls' gates, once; none of the later wall's on its roads. */
function oneFor(g: GrowthState, s2: GrowthStage, ways: readonly string[], gate: string): void {
  expect(s2.shared).toMatchObject({ why: null, oneGate: ways.map((way) => ({ way, gate })) });
  expect(s2.shared?.stretches).toHaveLength(1);
  expect(s2.gates.filter((q) => q.way !== null && ways.includes(q.way))).toEqual([]);
  const p = g.kernel.plat(GROUND);
  const [q] = verticesWith(p, 'gate', gate);
  const walls = roleEdges(p, 'wall');
  for (const w of ['enceinte:1', 'enceinte:2']) expect((walls.get(w) ?? []).flat().map(at)).toContain(at(q));
  expect(gatesOf(g.kernel, TWO, g.stages.flatMap((s) => s.gates)).filter((x) => x.id === gate)).toHaveLength(1);
  // Beyond the gate the road is outside the later wall: it meets that wall there and nowhere else.
  const roads = roleEdges(p, 'way');
  for (const way of ways) {
    const pts = (roads.get(way) ?? []).flat().filter((x) => at(x) !== at(q));
    expect(pts.length).toBeGreaterThan(8);
    for (const x of pts) if (ringDist(x, s2.wall ?? []) > 100) expect(insideRing(s2.wall ?? [], x) && !insideRing(g.stages[0].wall ?? [], x)).toBe(false);
  }
}

describe('a road by hand from a gate on the stretch, out between the two walls', { timeout: 240_000 }, () => {
  it('at one end, either: its crossing of the later line is taken back, the walls are one line past the gate, and the course was asked twice', () => {
    for (const [seed, end] of [[4, 1], [4, -1], [29, 1], [3, -1]] as const) {
      seen.streets = [];
      const g = dryTown(seed);
      roadsBetween(g, [end]);
      const s2 = traced(g);
      oneFor(g, s2, ['way:90'], 'gate:90');
      expect(seen.streets).toEqual([s2.gates.length + 1, s2.gates.length]);
      expect(Math.min(...(s2.shared?.stretches[0].wedgesCdeg ?? [0]))).toBeGreaterThanOrEqual(4_500);
    }
  });

  it('at both ends: one gate for both walls and the two roads', () => {
    const g = dryTown(4);
    roadsBetween(g, [-1, 1]);
    const s2 = traced(g);
    oneFor(g, s2, ['way:90', 'way:91'], 'gate:90');
    expect(seen.streets).toEqual([7, 5]);
  });

  it('the two ends told one after the other: each its own asking, and no more than the two', () => {
    const g = dryTown(4);
    roadsBetween(g, [-1, 1]);
    // The first refusal names its first end alone.
    seen.turn = (n, s) => (n === 1 && 'why' in s ? { ...s, shut: s.shut?.slice(0, 1) } : s);
    oneFor(g, traced(g), ['way:90', 'way:91'], 'gate:90');
    expect(seen.streets).toEqual([7, 6, 5]);
    // Refused for ever, each time at an end of another stretch: the first asking and two more, then the two lines, the first asking's reason told.
    seen.streets = [];
    const h = dryTown(4);
    roadsBetween(h, [-1, 1]);
    let first: SharedLine | null = null;
    seen.turn = (n, s) => {
      if (n === 1) first = s;
      const { shut } = first as unknown as { shut: readonly ShutEnd[] };
      return { why: `refusal ${String(n)}`, shut: [{ ...shut[0], stretch: n, next: 0, seats: () => true }] };
    };
    // Every road of the town leaves by a gate of the first wall: there is always one more to take back.
    const s2 = traced(h);
    expect(seen.streets).toEqual([7, 6, 5]);
    expect(s2.shared).toMatchObject({ why: 'refusal 1', stretches: [] });
    expect('oneGate' in (s2.shared ?? {})).toBe(false);
    expect(s2.gates).toHaveLength(7);
  });

  it('an end is cured once: where it has no joint without that crossing either, the next one beyond it stays, and two lines stand', () => {
    const g = dryTown(4);
    roadsBetween(g, [1]);
    let end: ShutEnd | null = null;
    // At the second asking the town's first road stands next beyond it, and that one leaves by a gate of the first wall too.
    seen.turn = (n, s) => {
      if ('why' in s) end = s.shut?.[0] ?? null;
      return { why: 'no joint', shut: [{ ...(end as ShutEnd), ...(n === 1 ? {} : { next: 0 }), seats: () => true }] };
    };
    const s2 = traced(g);
    expect(seen.streets).toEqual([6, 5]);
    expect(s2.shared).toMatchObject({ why: 'no joint', stretches: [] });
    expect(s2.gates.map((q) => q.way)).toContain('way:90');
  });

  it('a road whose gate lies out of the reach of the seats is not taken back; and where one of two ends has none to take back, neither is', () => {
    for (const out of [[true, true], [true, false], [false, true]]) {
      seen.streets = [];
      const g = dryTown(4);
      roadsBetween(g, [-1, 1]);
      seen.turn = (_n, s) => ('why' in s && s.shut !== undefined ? { ...s, shut: s.shut.map((e, i) => (out[i] ? { ...e, seats: () => false } : e)) } : s);
      const s2 = traced(g);
      expect(seen.streets).toEqual([7]);
      expect(s2.shared).toMatchObject({ stretches: [], why: expect.stringMatching(/^no clear side/) });
    }
  });

  it('through no gate of the older wall, at one end or both: nothing is taken back, nothing asked again, two lines stand and the reason names the place', () => {
    for (const ends of [[1], [-1], [-1, 1]] as const) {
      seen.streets = [];
      const g = dryTown(4);
      roadsBetween(g, ends, false);
      const s2 = traced(g);
      expect(s2.shared).toMatchObject({ stretches: [], why: expect.stringMatching(/^no clear side between the two walls at an end of the stretch about \(-\d+, -\d+\)$/) });
      expect('oneGate' in (s2.shared ?? {})).toBe(false);
      expect(seen.streets).toHaveLength(1);
      expect(s2.trace?.traced.report.course).toMatchObject({ laid: true });
      for (let i = 0; i < ends.length; i += 1) expect(s2.gates.map((q) => q.way)).toContain(`way:${String(90 + i)}`);
      expect(gatesOf(g.kernel, TWO, g.stages[0].gates)).toEqual([]);
    }
  });

  it('a road whose crossing was taken back and that meets the later wall\'s own part off every gate is owed its gate again: two lines, and no second round', () => {
    const g = dryTown(4);
    roadsBetween(g, [1]);
    // The second asking's joint is found as if no road stood in its way.
    seen.turn = (n, s, again) => (n === 2 ? again({ ways: [], gates: [] }) : s);
    const s2 = traced(g);
    expect(seen.streets).toEqual([6, 5]);
    expect(s2.shared).toMatchObject({ stretches: [], why: expect.stringMatching(/^no clear side/) });
    expect(s2.gates.map((q) => q.way)).toContain('way:90');
  });
});

describe('towns of the base\'s own families', { timeout: 600_000 }, () => {
  it('river CITY 239: both walls cross the river 60 m apart, and `way:7` runs 270 m between them; one stretch of 306 m with the gate and the water crossing in it, the land within 3 %', () => {
    const g = deriveToS5({ ...RIVER_BLUEPRINT, rings: 'drawn' }, 239, 'default');
    const s2 = secondStage(g);
    const road = s2.shared?.oneGate?.[0];
    expect(road?.way).toBe('way:7');
    oneFor(g, s2, ['way:7'], road?.gate as string);
    const [t] = s2.shared?.stretches ?? [];
    expect(Math.abs(t.lengthCm - 30_600)).toBeLessThan(1_000);
    expect(Math.abs((s2.shared?.land.heldCm2 ?? 0) / (s2.shared?.land.askedCm2 ?? 1) - 1)).toBeLessThan(0.03);
    // The river passes under the stretch: a water gate of the older wall on an edge both walls have.
    const p = g.kernel.plat(GROUND);
    const side = (e: readonly LatticePoint[]): string => e.map(at).sort().join(';');
    const [one, two] = ['enceinte:1', 'enceinte:2'].map((w) => new Set((roleEdges(p, 'wall').get(w) ?? []).map(side)));
    const over = [...roleEdges(p, 'wall_gate')].filter(([, es]) => es.some((e) => one.has(side(e)) && two.has(side(e)))).map(([id]) => id);
    expect(over).toHaveLength(1);
    expect(g.stages[0].gates.find((q) => q.id === over[0])?.kind).toBe('water');
  });
});
