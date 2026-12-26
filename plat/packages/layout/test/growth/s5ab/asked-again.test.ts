// The edge a later wall is laid about where it shares the older wall's line (M0-c-04 S23, LINES 2 and 3; §4.4 S5a; Q339, J897). The land
// by the older wall lies outside the later one and is asked for once more, and where that is too much a third time by half; the edge
// that holds nearest to what was asked stands. Where neither form of the course holds on a larger edge, the first one is tried with
// sharing before the trace. What an edge holds is counted here from the lattice. Dry made towns, and towns of the base's own families.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { FLAT_BLUEPRINT, HA_CM2, RIVER_BLUEPRINT, type GrowthStage, type GrowthState, type StageBoundary } from '../../../src/index.js';
import type { CourseInput } from '../../../src/enceinte/course.js';
import { readNear, type NearReading, type SharedLine } from '../../../src/growth/shared.js';
import { closedRing } from './checks.js';
import { secondStage } from './rivertown.js';
import { deriveToS5, RELIEF_60 } from './sitefix.js';
import { GROUND, insideRing, ringDist, roleEdges, verticesWith } from './support.js';
import { dryTown } from './two-walls.js';

/** The second stage's edges in the order they were made; `holds` puts another land on the n-th, as a share of what was asked first. */
const made: StageBoundary[] = [];
let holds: (n: number) => number | null = () => null;
vi.mock('../../../src/growth/boundary.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/growth/boundary.js')>();
  return {
    ...real,
    stageBoundary: (...a: Parameters<typeof real.stageBoundary>): StageBoundary => {
      const b = real.stageBoundary(...a);
      if (a[1] !== 2) return b;
      const share = holds(made.length);
      made.push(share === null ? b : { ...b, landCm2: made[0].askedCm2 * share });
      return made[made.length - 1];
    },
  };
});
/** The course refused where a later wall asks for one of its own; the joined line refused at the askings named. */
const refuse: { two: boolean; joined: (n: number) => boolean; asked: number } = { two: false, joined: () => false, asked: 0 };
/** What the joined lines were asked with: the course's edge and streets, and the reading of the edge's near stretches. */
const joins: { course: CourseInput | null; near: NearReading[] } = { course: null, near: [] };
vi.mock('../../../src/enceinte/course.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/course.js')>();
  return {
    ...real,
    layCourse: (input: CourseInput) => {
      if (input.core.length === 1) joins.course = input;
      return refuse.two && input.core.length === 2 ? { why: 'no course of its own' } : real.layCourse(input);
    },
  };
});
vi.mock('../../../src/growth/shared.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/growth/shared.js')>();
  return {
    ...real,
    shareLine: (...a: Parameters<typeof real.shareLine>): SharedLine => {
      refuse.asked += 1;
      joins.near.push(a[2]);
      return refuse.joined(refuse.asked) ? { why: `not joined, asking ${String(refuse.asked)}` } : real.shareLine(...a);
    },
  };
});
afterEach(() => {
  made.splice(0);
  holds = () => null;
  Object.assign(refuse, { two: false, joined: () => false, asked: 0 });
  Object.assign(joins, { course: null, near: [] });
});

/** The interior, dry nodes where `where` holds, in cm². */
function landWhere(g: GrowthState, where: (i: number) => boolean): number {
  const l = g.slice.lattice;
  return l.points.filter((_p, i) => l.interior[i] === 1 && l.water[i] === 0 && where(i)).length * l.cellAreaCm2;
}
/** The first wall's line and its main gates, from the arena. */
function firstWall(g: GrowthState): { ring: LatticePoint[]; mains: LatticePoint[] } {
  const p = g.kernel.plat(GROUND);
  return { ring: closedRing(roleEdges(p, 'wall').get('enceinte:1') ?? []) as LatticePoint[], mains: g.stages[0].gates.filter((q) => q.kind === 'main').flatMap((q) => verticesWith(p, 'gate', q.id)) };
}
/** What each edge made holds inside the wall to be, by what was asked: its land less what lies between it and the first wall along a near stretch. */
function readings(g: GrowthState, held: Uint8Array): number[] {
  const { ring, mains } = firstWall(g);
  return made.map((b) => {
    const near = readNear(b.set.outline, ring, 15_000, mains);
    const outside = near.stretches.length === 0 ? 0 : landWhere(g, (i) => b.set.selected[i] === 1 && held[i] === 0 && near.between(g.slice.lattice.points[i]));
    return (b.landCm2 - outside) / made[0].askedCm2;
  });
}
/** The place among those made of the edge that stands: its selection's very array. */
const standing = (s: { boundary: StageBoundary | null }): number => made.findIndex((b) => b.set.selected === s.boundary?.set.selected);
const nearest = (r: readonly number[]): number => r.reduce((m, x, i) => (Math.abs(x - 1) < Math.abs(r[m] - 1) ? i : m), 0);
const askedHa = (): number[] => made.map((b) => b.askedCm2 / HA_CM2);

describe('the land by the older wall asked for once more, and once more by half (LINE 3)', { timeout: 240_000 }, () => {
  /** One town's second stage up to its roads: its readings, which edge stands, the lands asked. */
  function asked(g: GrowthState): { r: number[]; at: number; s: GrowthStage } {
    made.splice(0);
    const held = g.enclosure;
    const s = secondStage(g, false);
    const r = readings(g, held);
    expect(standing(s)).toBe(nearest(r));
    // The first for the stage's own land, the second for all it lost, the third for half of that.
    const [own, ...more] = askedHa();
    const lost = more.map((ha) => ha - own);
    const outside = made[0].landCm2 / HA_CM2 - r[0] * own;
    if (more.length > 0) expect(Math.abs(lost[0] - outside)).toBeLessThan(0.001);
    if (more.length > 1) expect(Math.abs(lost[1] - outside / 2)).toBeLessThan(0.001);
    expect((s.shared?.land.addedCm2 ?? 0) / HA_CM2).toBeCloseTo(askedHa()[standing(s)] - own, 6);
    return { r, at: standing(s), s };
  }

  it('the second comes clear of the older wall and holds 6 to 7 % too much: half serves, within 3 %', () => {
    for (const seed of [8, 13]) {
      const { r, at } = asked(dryTown(seed));
      expect(r).toHaveLength(3);
      expect(r[0]).toBeLessThan(0.95);
      expect(r[1]).toBeGreaterThan(1.06);
      expect(at).toBe(2);
      expect(Math.abs(r[2] - 1)).toBeLessThan(0.03);
    }
  });

  it('the second right within 3 %: no third is made, and the second stands', () => {
    for (const seed of [2, 3, 4]) {
      const { r, at } = asked(dryTown(seed));
      expect([r.length, at]).toEqual([2, 1]);
    }
  });

  it('nothing lost: one edge, asked once', () => {
    const { r, s } = asked(dryTown(5));
    expect([r, 'shared' in s]).toEqual([[r[0]], false]);
  });

  it('a town of 30 ha: the third stands as the nearest, though it misses by more than 3 %', () => {
    // 0.52, 1.48 and 1.11 of the land; before this round its wall held 0.52.
    const third = asked(dryTown(4, 30, 4, 400));
    expect([third.r.length, third.at]).toEqual([3, 2]);
    expect(Math.abs(third.r[2] - 1)).toBeGreaterThan(0.05);
  });

  it('the first stands where it is the nearest, and of two as near the earlier', () => {
    // No town of 30 ha has its first edge nearest (924 of them read): the larger ones' lands are set by hand here. In this town both come clear of the older wall.
    const by = (second: number, third: number): number => {
      holds = (n) => (n === 1 ? second : n === 2 ? third : null);
      return asked(dryTown(7)).at;
    };
    expect(by(1.09, 1.085)).toBe(0);
    expect(made).toHaveLength(3);
    expect(by(1.05, 1.05)).toBe(1);
    // A third is made from 3 % on, not under it.
    expect(by(1.031, 1.02)).toBe(2);
    expect(by(1.029, 1.02)).toBe(1);
    expect(made).toHaveLength(2);
  });

  it('flat CITY 8 by its third asking, within 3 %; river CITY 8 on its second with no third made, 1.031 of the land as laid', () => {
    const flat = secondStage(deriveToS5({ ...FLAT_BLUEPRINT, rings: 'drawn' }, 8, 'default'));
    expect([made.length, standing(flat)]).toEqual([3, 2]);
    const share = (s: GrowthStage): number => (s.shared?.land.heldCm2 ?? 0) / (s.shared?.land.askedCm2 ?? 1);
    expect(Math.abs(share(flat) - 1)).toBeLessThan(0.03);
    made.splice(0);
    const river = secondStage(deriveToS5({ ...RIVER_BLUEPRINT, rings: 'drawn' }, 8, 'default'));
    expect([made.length, standing(river)]).toEqual([2, 1]);
    expect(share(river)).toBeCloseTo(1.031, 2);
  });
});

describe('the first edge, shared, before the trace (LINE 2)', { timeout: 600_000 }, () => {
  /** The stage stands on its first edge and nothing of the larger one is left. */
  function onFirst(g: GrowthState, s: GrowthStage & { boundary: StageBoundary }): void {
    expect(made.length).toBeGreaterThan(1);
    expect([s.boundary.set === made[0].set, s.boundary.askedCm2, g.enclosure === made[0].set.selected]).toEqual([true, made[0].askedCm2, true]);
    expect(s.shared).toMatchObject({ why: null, land: { addedCm2: 0, askedCm2: made[0].askedCm2 } });
    expect(s.shared?.stretches.length).toBeGreaterThan(0);
    expect(s.trace?.traced.report.course).toMatchObject({ laid: true, why: null });
    // The destinations picked on the larger edge are no vertices of this one, but their roads stand, each with its gate.
    const outline = new Set(s.boundary.set.outline.map((p) => `${String(p.x)},${String(p.y)}`));
    expect(s.picks.length).toBeGreaterThan(0);
    for (const p of s.picks) expect(outline.has(`${String(p.at.x)},${String(p.at.y)}`)).toBe(false);
    for (const r of s.roads) expect(s.gates.filter((q) => q.way === r.way.id)).toHaveLength(1);
    expect('first' in s).toBe(false);
    const inside = landWhere(g, (i) => insideRing(s.wall ?? [], g.slice.lattice.points[i]));
    expect(Math.abs((s.shared?.land.heldCm2 ?? 0) - inside)).toBeLessThanOrEqual(2 * g.slice.lattice.cellAreaCm2);
  }

  it('a made town whose larger edge gives neither: the first edge joined to the older wall; the count stays as it was asked', () => {
    const plain = secondStage(dryTown(3));
    expect(standing(plain)).toBe(1);
    made.splice(0);
    Object.assign(refuse, { two: true, joined: (n: number) => n === 1, asked: 0 });
    const g = dryTown(3);
    const s = secondStage(g);
    onFirst(g, s);
    expect(refuse.asked).toBe(2);
    // Its own crossings with the standing ways, on that edge, and its own near stretches.
    const edge = made[0].set.outline;
    expect(joins.course?.edge === edge).toBe(true);
    expect(joins.course?.streets.length).toBe(s.gates.length);
    for (const x of joins.course?.streets ?? []) expect(ringDist(x.at, edge)).toBeLessThan(1);
    const [larger, own] = [made[1].set.outline, edge].map((l) => readNear(l, firstWall(g).ring, 15_000, firstWall(g).mains).stretches.map((x) => x.olderCm));
    const read = joins.near[joins.near.length - 1].stretches.map((x) => x.olderCm);
    expect(Math.abs(read[0] - own[0])).toBeLessThan(100);
    expect(Math.abs(read[0] - larger[0])).toBeGreaterThan(1_000);
    expect(s.count).toEqual(plain.count);
    expect(s.roads.map((r) => r.points)).toEqual(plain.roads.map((r) => r.points));
  });

  it('where that is refused too the trace stands on the larger edge, as before, and both reasons are told', () => {
    Object.assign(refuse, { two: true, joined: () => true });
    const g = dryTown(3);
    const s = secondStage(g);
    expect(refuse.asked).toBe(2);
    expect(s.trace?.traced.report.course).toMatchObject({ laid: false, why: 'no course of its own' });
    expect(s.shared).toMatchObject({ stretches: [], why: 'not joined, asking 1; on the edge asked first: not joined, asking 2' });
    expect([standing(s), g.enclosure === made[1].set.selected, 'first' in s]).toEqual([1, true, false]);
    expect(s.shared?.land.addedCm2).toBeGreaterThan(0);
  });

  it('it is asked where nothing else holds, and never of an edge that is the first already', () => {
    // The two lines hold on the larger edge.
    refuse.joined = () => true;
    expect(standing(secondStage(dryTown(3)))).toBe(1);
    expect(refuse.asked).toBe(1);
    // At a river whose whole bank the two walls share, the larger edge left out: one edge, no form more.
    made.splice(0);
    Object.assign(refuse, { two: true, joined: () => true, asked: 0 });
    const s = secondStage(dryTown(5));
    expect([made.length, refuse.asked, s.trace?.traced.report.course]).toMatchObject([1, 0, { laid: false }]);
  });

  it('relief-60 CITY 1, on the trace before: a road of the stage only touches the line of its larger edge at its gate; on the first the walls share a stretch', () => {
    const g = deriveToS5({ ...RELIEF_60, rings: 'drawn' }, 1, 'default');
    const s = secondStage(g);
    onFirst(g, s);
    expect(s.count.n).toBe(7);
    expect(Math.abs((s.shared?.land.heldCm2 ?? 0) / (s.shared?.land.askedCm2 ?? 1) - 1)).toBeLessThan(0.03);
  });
});
