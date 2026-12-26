// A later wall on the older one's own line (M0-c-04 S16, LINES 1 to 3; §4.4 S5a *Trace*; Q339, J897), in the arena. On made towns
// at a river, whose two walls run along one bank: the land inside the later wall is what was asked, the shared stretch carries both
// walls' rows, one gate and one water gate serve both, the later strips end on the older ones. Then towns of the base's own families.
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { recomputeLevelDigest, rowKey, rowsOn, stageText, type LatticePoint, type Seed } from '@plat/kernel';
import { baseArena, createRegistry, flatFixture, growthStart, HA_CM2, registerBase, RIVER_BLUEPRINT, run, type BaseBlueprint, type GrowthState } from '../../../src/index.js';
import type { CourseInput } from '../../../src/enceinte/course.js';
import type { StripStop } from '../../../src/enceinte/types.js';
import { gatesOf, readNear } from '../../../src/growth/shared.js';
import { runSite } from '../../backbone/support.js';
import { closedRing } from './checks.js';
import { piecesBetween } from './pieces.js';
import { BANK, madeTown, secondStage } from './rivertown.js';
import { deriveToS5, RELIEF_60 } from './sitefix.js';
import { area, GROUND, insideRing, P, ringDist, roleEdges, verticesWith } from './support.js';

/** A water crossing more in the course of a wall that shares a line, on the stretch that falls out. */
let fallen: { entry: LatticePoint; exit: LatticePoint } | null = null;
/** What `layCourse` was asked, stage 1's calls among them. */
const asked: CourseInput[] = [];
afterEach(() => void asked.splice(0));
vi.mock('../../../src/enceinte/course.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/course.js')>();
  return {
    ...real,
    layCourse: (input: CourseInput) => {
      asked.push(input);
      const c = real.layCourse(input);
      return fallen !== null && input.core.length === 1 && input.apart?.length === 2 && !('why' in c) ? { ...c, crossings: [...c.crossings, { ...c.crossings[0], ...fallen }] } : c;
    },
  };
});

/** The stops `layStrips` was given for a second wall. */
const stops: StripStop[] = [];
vi.mock('../../../src/enceinte/strips.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/strips.js')>();
  return {
    ...real,
    layStrips: (...a: Parameters<typeof real.layStrips>) => {
      if (a[0].stage === 2) stops.splice(0, stops.length, ...(a[3]?.stops ?? []));
      return real.layStrips(...a);
    },
  };
});

/** A joined line put 80 m to the east, over the river, in place of the one given. */
let astray = false;
vi.mock('../../../src/growth/shared.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/growth/shared.js')>();
  const shareLine: typeof real.shareLine = (...a) => {
    const s = real.shareLine(...a);
    return astray && 'line' in s ? { ...s, line: s.line.map((q) => P(q.x + 8_000, q.y)) } : s;
  };
  return { ...real, shareLine };
});

type Edge = readonly [LatticePoint, LatticePoint];
const at = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;
const side = ([a, b]: Edge): string => [at(a), at(b)].sort().join(';');
const WALLS = ['enceinte:1', 'enceinte:2'] as const;
/** Each wall's edges, and the ones both have. */
function walls(g: GrowthState): { edges: Edge[][]; both: Edge[] } {
  const rows = roleEdges(g.kernel.plat(GROUND), 'wall');
  const edges = WALLS.map((w) => rows.get(w) ?? []);
  const one = new Set(edges[0].map(side));
  return { edges, both: edges[1].filter((e) => one.has(side(e))) };
}
const mainsAt = (g: GrowthState, k: number): LatticePoint[] => g.stages[k - 1].gates.filter((q) => q.kind === 'main').flatMap((q) => verticesWith(g.kernel.plat(GROUND), 'gate', q.id));
/** The interior, dry nodes where `where` holds, in cm². */
function landWhere(g: GrowthState, where: (p: LatticePoint, i: number) => boolean): number {
  const l = g.slice.lattice;
  return l.points.filter((p, i) => l.interior[i] === 1 && l.water[i] === 0 && where(p, i)).length * l.cellAreaCm2;
}
const D = 15_000;
const olderRing = (g: GrowthState): LatticePoint[] => closedRing(walls(g).edges[0] as [LatticePoint, LatticePoint][]) as LatticePoint[];
/** The faces of an owner on L1, by the area of each. */
function facesOf(g: GrowthState, owner: string): number[] {
  const v = g.kernel.view(GROUND, 1);
  return [...v.faces()].filter((f) => v.owner(f) === owner).map((f) => v.rings(f).reduce((s, r, i) => s + (i === 0 ? 1 : -1) * Math.abs(area(r)), 0));
}
const sum = (v: number[]): number => v.reduce((s, x) => s + x, 0);

describe('two walls on one bank share one line (LINE 1)', { timeout: 240_000 }, () => {
  it('the made town: one shared stretch of a kilometre with clear angles; nowhere else do the walls come nearer than 150 m but beside its two joints', () => {
    const g = madeTown();
    const s2 = secondStage(g);
    expect(s2.trace?.traced.report.course).toMatchObject({ laid: true, why: null });
    expect(s2.shared).toMatchObject({ why: null, waists: [] });
    expect(s2.shared?.stretches).toHaveLength(1);
    const [t] = s2.shared?.stretches ?? [];
    expect(t.lengthCm).toBeGreaterThan(100_000);
    expect(Math.min(...t.wedgesCdeg)).toBeGreaterThanOrEqual(4_500);
    const { both } = walls(g);
    const cm = both.reduce((s, [a, b]) => s + Math.hypot(a.x - b.x, a.y - b.y), 0);
    expect(Math.abs(cm - t.lengthCm)).toBeLessThan(100);
    // Off the stretch the later wall stands 150 m from the older one, but for the 300 m beyond each seat.
    const older = g.stages[0].wall ?? [];
    const near = (s2.wall ?? []).filter((p) => ringDist(p, older) > 50 && ringDist(p, older) < D && [t.from, t.to].every((w) => Math.hypot(w.x - p.x, w.y - p.y) > 30_000));
    expect(near).toEqual([]);
    // No water lies under either, and the river's quay stands.
    expect(Math.max(...(s2.wall ?? []).map((p) => p.x))).toBeLessThanOrEqual(BANK - 1_490);
  });

  it('the land inside the later wall is what was asked: the land between the walls\' line and the river is added elsewhere, once, and the gates are counted on the land inside', () => {
    for (const seed of [5, 1, 2]) {
      const g = madeTown({ seed });
      const held = g.enclosure;
      const s2 = secondStage(g);
      const wall = s2.wall ?? [];
      const { askedCm2, addedCm2, heldCm2 } = s2.shared?.land ?? { askedCm2: 0, addedCm2: 0, heldCm2: 0 };
      expect(askedCm2).toBe(220 * HA_CM2);
      // Without it the wall would hold this much less, 1.5 % or so.
      expect(addedCm2).toBeGreaterThan(2.5 * HA_CM2);
      expect(Math.abs(heldCm2 - landWhere(g, (p) => insideRing(wall, p)))).toBeLessThanOrEqual(2 * g.slice.lattice.cellAreaCm2);
      expect(Math.abs(heldCm2 / askedCm2 - 1)).toBeLessThan(0.009);
      const b = s2.boundary;
      expect(Math.abs(b.askedCm2 - askedCm2 - addedCm2)).toBeLessThan(1_000);
      expect(Math.abs(b.landCm2 - b.askedCm2)).toBeLessThanOrEqual(g.slice.lattice.cellAreaCm2);
      const near = readNear(b.set.outline, olderRing(g), D);
      const outside = landWhere(g, (p, i) => b.set.selected[i] === 1 && held[i] === 0 && near.between(p));
      expect(outside).toBeGreaterThan(2 * HA_CM2);
      expect(Math.abs(s2.count.measure - (b.landCm2 - outside))).toBeLessThan(0.5 * g.slice.lattice.cellAreaCm2);
    }
  });

  it('no place of a later road on the stretch nor within 60 m of its ends, and none of the stage\'s roads between it and the older wall', () => {
    // By the river, whose quay is closed ground as it is; and in dry towns of 60 ha, where the first wall stands to one side.
    const dry = (seed: number): GrowthState => {
      const r = runSite(flatFixture(seed, { frameAreaHa: 900, walledHa: 60, rings: { walls: 2, growth: 4 } }));
      return growthStart({ slice: r.slice, commit: r.commit, s4: r.s4, kernel: r.k, water: r.water });
    };
    for (const g of [...[5, 1, 2].map((seed) => madeTown({ seed })), ...[2, 3, 4, 8].map(dry)]) {
      const s2 = secondStage(g, false);
      expect(s2.boundary.set.contour.filter((p) => ringDist(p, g.stages[0].wall ?? []) < 14_000).length).toBeGreaterThan(15);
      const near = readNear(s2.boundary.set.outline, olderRing(g), D);
      expect(near.stretches).toHaveLength(1);
      expect(s2.picks.length).toBeGreaterThan(0);
      for (const p of s2.picks) expect(p.alternatives.filter((c) => near.on(c.at, 5_900))).toEqual([]);
      const { points } = g.slice.lattice;
      for (const r of s2.roads) expect(r.nodes.filter((v) => near.between(points[v]))).toEqual([]);
    }
  });

  it('what its course is asked: the crossings off the stretch, the plaza alone for a core, the river and the older wall in `apart`; where the walls stand 160 m apart, what it was asked before, and the same wall', () => {
    const g = madeTown();
    secondStage(g);
    const mine = asked.at(-1) as CourseInput;
    const older = g.stages[0].wall ?? [];
    expect([mine.streets.length, mine.core, mine.waters]).toEqual([6, [g.slice.plaza.ring], []]);
    expect(mine.apart?.map((x) => x.cm)).toEqual([1_500, 15_100]);
    expect(Math.max(...(mine.apart?.[1].ring ?? []).map((p) => ringDist(p, older)))).toBeLessThan(27);
    // Two dry towns whose second wall stands clear of the first: the digests are the base's, before this round.
    for (const [seed, digest] of [[2, 'e28b451230a5'], [4, 'cff6ace1605b']] as const) {
      asked.splice(0);
      const r = runSite(flatFixture(seed, { frameAreaHa: 1600, walledHa: 220, rings: { walls: 2, growth: 5 } }));
      const dry = growthStart({ slice: r.slice, commit: r.commit, s4: r.s4, kernel: r.k, water: r.water });
      const s2 = secondStage(dry);
      expect(Math.min(...(s2.wall ?? []).map((p) => ringDist(p, dry.stages[0].wall ?? [])))).toBeGreaterThan(16_000);
      expect('shared' in s2).toBe(false);
      expect(asked.at(-1)?.core).toEqual([dry.slice.plaza.ring, dry.stages[0].wall]);
      expect(createHash('sha256').update(JSON.stringify([s2.wall, s2.gates, s2.trace?.strips])).digest('hex').slice(0, 12)).toBe(digest);
    }
  });
});

describe("the later wall is laid on the older one's edges, and its strips end on the older one's (LINE 2)", { timeout: 240_000 }, () => {
  it('every edge between the seats carries both walls\' rows, each wall is one closed run, and the shared points are the older wall\'s own', () => {
    const g = madeTown();
    const was = new Set(roleEdges(g.kernel.plat(GROUND), 'wall').get('enceinte:1')?.flat().map(at));
    const s2 = secondStage(g);
    const { both } = walls(g);
    expect(both.length).toBeGreaterThan(8);
    for (const entity of WALLS) {
      const r = g.kernel.resolve({ role: 'wall', entity }, GROUND);
      expect(r.view === 'edges' ? r.runs.length : 0).toBe(1);
    }
    const seats = (s2.shared?.stretches ?? []).flatMap((t) => [at(t.from), at(t.to)]);
    for (const p of both.flat()) expect(was.has(at(p)) || seats.includes(at(p))).toBe(true);
  });

  it('a joined line with a side over the river is none: the two lines of before stand, the report says why, and nothing is shared', () => {
    astray = true;
    const g = madeTown();
    const s2 = secondStage(g);
    astray = false;
    expect(s2.shared).toMatchObject({ stretches: [], why: 'a side of the joined line lies over a river that bounds the town' });
    expect(walls(g).both).toEqual([]);
    // Every crossing of the edge has a gate of this wall's own then, and it is asked for as it was.
    expect(s2.gates).toHaveLength(7);
    expect(asked.at(-1)?.core).toEqual([g.slice.plaza.ring, g.stages[0].wall]);
    expect(asked.at(-1)?.apart?.map((x) => x.cm)).toEqual([1_500, 2_300]);
  });

  it("the older wall's strips are what they were, but where the later wall's side cuts one: both parts keep the owner; the later strips end on them, and nothing of its line hangs loose at a joint", () => {
    const g = madeTown();
    const before = ['inner', 'outer'].map((s) => facesOf(g, `wall_strip:1-${s}`));
    const setback = new Set(roleEdges(g.kernel.plat(GROUND), 'setback').get('enceinte:1')?.flat().map(at));
    const s2 = secondStage(g);
    const after = ['inner', 'outer'].map((s) => facesOf(g, `wall_strip:1-${s}`));
    expect(after[0]).toHaveLength(before[0].length);
    expect(after[1]).toHaveLength(before[1].length + 2);
    before.forEach((v, i) => expect(Math.abs(sum(after[i]) / sum(v) - 1)).toBeLessThan(0.001));
    const [t] = s2.shared?.stretches ?? [];
    const older = olderRing(g);
    // The ring they end at: off the shared stretch the older line's own vertices as committed, not the ones it was planned with.
    const at1 = stops.filter((q) => q.kind === 'water' && q.gate === 'enceinte:1');
    expect(at1).toHaveLength(1);
    const was = roleEdges(g.kernel.plat(GROUND), 'setback').get('enceinte:1')?.flat() ?? [];
    const ring = (at1[0] as Extract<StripStop, { kind: 'water' }>).ring.filter((q) => [t.from, t.to].every((w) => Math.hypot(w.x - q.x, w.y - q.y) > 3_000) && q.x < 15_000);
    const off = ring.map((q) => Math.min(...was.map((w) => Math.hypot(w.x - q.x, w.y - q.y))));
    expect(off.filter((cm) => cm === 0).length).toBeGreaterThan(20);
    expect(off.filter((cm) => cm > 0 && cm < 100)).toEqual([]);
    // The later wall's setback line keeps out of the older wall's strip, and meets its line in vertices that were there or are both's now.
    const mine = roleEdges(g.kernel.plat(GROUND), 'setback').get('enceinte:2') ?? [];
    for (const p of mine.flat()) expect(ringDist(p, older)).toBeGreaterThan(1_450);
    const ends = mine.flat().filter((p) => ringDist(p, older) < 1_530);
    const both = new Set(roleEdges(g.kernel.plat(GROUND), 'setback').get('enceinte:1')?.flat().map(at));
    expect(new Set(ends.map(at)).size).toBeGreaterThanOrEqual(4);
    for (const p of ends) expect(setback.has(at(p)) || both.has(at(p))).toBe(true);
    const loose = s2.trace?.strips.loose.flatMap((r) => r.edges.flat()) ?? [];
    expect(loose.filter((p) => [t.from, t.to].some((w) => Math.hypot(w.x - p.x, w.y - p.y) < 8_000))).toEqual([]);
    expect(facesOf(g, 'wall_strip:2-inner').length).toBeGreaterThan(0);
    expect(facesOf(g, 'wall_strip:2-outer').length).toBeGreaterThan(0);
  });

  it('a stream of 12 m under the shared stretch: one `wall_gate` edge there with both walls\' rows, one water gate; the later wall has one of its own where it crosses the stream alone', () => {
    const g = madeTown({ stream: true });
    expect(g.stages[0].gates.filter((q) => q.kind === 'water')).toHaveLength(2);
    const s2 = secondStage(g);
    expect(s2.shared?.stretches).toHaveLength(1);
    expect(s2.trace?.traced.report.course).toMatchObject({ laid: true });
    const p = g.kernel.plat(GROUND);
    const gates = [...roleEdges(p, 'wall_gate')].flatMap(([id, es]) => es.map((e) => [id, e] as const));
    const { edges, both } = walls(g);
    const shared = gates.filter(([, e]) => both.some((b) => side(b) === side(e)));
    expect(shared).toHaveLength(1);
    expect(shared[0][1].every((q) => q.x > 20_000)).toBe(true);
    expect(g.stages[0].gates.map((q) => q.id)).toContain(shared[0][0]);
    const own = s2.gates.filter((q) => q.kind === 'water');
    expect(own).toHaveLength(1);
    const mine = new Set(edges[1].map(side));
    expect(gates.filter(([, e]) => mine.has(side(e))).map(([id]) => id).sort()).toEqual([shared[0][0], own[0].id].sort());
    // A crossing the course made on the stretch that is not laid goes with it.
    fallen = { entry: P(25_400, 20_000), exit: P(25_400, 21_200) };
    const again = secondStage(madeTown({ stream: true }));
    fallen = null;
    expect(again.shared).toMatchObject({ why: null });
    expect(again.gates).toEqual(s2.gates);
    // Every row of that edge, read from the arena.
    const h = Array.from({ length: p.slots.pair.top }, (_, i) => 2 * i).find((x) => {
      const [a, b] = [x, x ^ 1].map((y) => `${String(p.vertices.x[p.halfEdges.origin[y]])},${String(p.vertices.y[p.halfEdges.origin[y]])}`);
      return [a, b].sort().join(';') === side(shared[0][1]);
    }) as number;
    expect(rowsOn(p, 'edge', h as never).map((r) => rowKey(p, r)).map((r) => `${r.role} ${r.entity}`).filter((x) => x.startsWith('wall')).sort()).toEqual(['wall enceinte:1', 'wall enceinte:2', `wall_gate ${shared[0][0]}`].sort());
  });
});

describe('one gate serves both walls where they are one (LINE 3)', { timeout: 240_000 }, () => {
  it("the bridge's gate is among the gates of both, the older wall's by name; the later wall lays six of its own for the seven it owes, no two within 60 m", () => {
    const g = madeTown();
    const s2 = secondStage(g);
    const gates = g.stages.flatMap((s) => s.gates);
    const [one, two] = WALLS.map((entity) => gatesOf(g.kernel, { trace: { role: 'wall', entity } }, gates));
    const both = one.filter((q) => two.includes(q));
    expect(one.map((q) => q.id)).toEqual(g.stages[0].gates.map((q) => q.id));
    expect(both).toHaveLength(1);
    expect(both[0].enceinte).toBe('enceinte:1');
    const over = g.ways.find((w) => w.bridge !== undefined)?.id;
    expect(both[0].way).toBe(over);
    // It counts among the crossings the stage's gates are owed against.
    expect([s2.count.n, s2.crossings.length, s2.crossings.some((x) => x.way === over), s2.roads.length]).toEqual([7, 4, true, 3]);
    expect([s2.gates.length, two.length]).toEqual([6, 7]);
    expect(s2.gates.map((q) => q.id)).toEqual([4, 5, 6, 7, 8, 9].map((i) => `gate:${String(i)}`));
    expect(g.nextGateOrdinal).toBe(10);
    const places = two.flatMap((q) => verticesWith(g.kernel.plat(GROUND), 'gate', q.id));
    expect(places).toHaveLength(7);
    places.forEach((p, i) => places.slice(i + 1).forEach((q) => expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(6_000)));
    // A later wall's own water gates are no main gates, and a wall that is not there has none.
    expect(gatesOf(g.kernel, { trace: { role: 'wall', entity: 'enceinte:9' } }, gates)).toEqual([]);
  });
});

describe("towns of the base's own families", { timeout: 600_000 }, () => {
  /** Seven hectares 150 m wide or more, a gate in and a gate out, for every piece of land between the two walls (J897 (2), (3)). */
  function whole(g: GrowthState): void {
    const pieces = piecesBetween(g.stages[0].wall ?? [], g.stages[1].wall ?? [], mainsAt(g, 1), mainsAt(g, 2));
    expect(pieces.length).toBeGreaterThan(0);
    for (const p of pieces) {
      expect(p.wideHa).toBeGreaterThanOrEqual(7);
      expect(p.into).toBeGreaterThanOrEqual(1);
      expect(p.out).toBeGreaterThanOrEqual(1);
    }
  }

  it("river CITY 62, whose river turns away from the first wall twice: the two pockets of 2 ha no gate opened on are gone, the walls one line past them", () => {
    const g = deriveToS5({ ...RIVER_BLUEPRINT, rings: 'drawn' }, 62, 'default');
    const s2 = secondStage(g);
    expect(s2.shared?.why).toBeNull();
    expect(s2.shared?.stretches).toHaveLength(1);
    expect(s2.shared?.stretches[0].lengthCm).toBeGreaterThan(200_000);
    whole(g);
  });

  it('river CITY 8: a road that crosses the edge where the walls would be one, but the line where it has left the older wall again, has a gate of the later wall\'s own', () => {
    const g = deriveToS5({ ...RIVER_BLUEPRINT, rings: 'drawn' }, 8, 'default');
    const s2 = secondStage(g);
    expect(s2.shared).toMatchObject({ why: null });
    expect(s2.shared?.stretches).toHaveLength(1);
    whole(g);
  });

  it('a town of 30 ha whose larger edge would hold far more than was asked keeps its first one, the land by the older wall outside the later', () => {
    const g = deriveToS5({ ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 400 }, walledHa: 30, rings: 'drawn' }, 3, 'default');
    const s2 = secondStage(g);
    expect(s2.shared?.stretches.length).toBeGreaterThan(0);
    expect(s2.shared?.land.addedCm2).toBe(0);
    expect(s2.boundary.askedCm2).toBe(30 * HA_CM2);
    expect(s2.count.measure).toBeLessThan(s2.boundary.landCm2 - 5 * HA_CM2);
  });

  it('relief-60 `coarse` 20, a limit of 15 m and its own drawn growth of 4.51, no town between: it shares 466 m within 30', () => {
    const g = deriveToS5({ ...RELIEF_60, rings: { walls: 2, growth: 4.51, riverLimitM: 15, between: false } }, 20, 'coarse');
    const s2 = secondStage(g);
    expect(s2.shared).toMatchObject({ why: null });
    expect(s2.shared?.stretches).toHaveLength(1);
    expect(Math.abs((s2.shared?.stretches[0].lengthCm ?? 0) - 46_600)).toBeLessThan(3_000);
    whole(g);
  });

  it('through S8: a town whose walls share a line has its quarters and houses, and no stage reports a fault', () => {
    const registry = createRegistry();
    registerBase(registry);
    const bp: BaseBlueprint = { ...RIVER_BLUEPRINT, rings: 'drawn' };
    const out = run(registry, { ...bp, seed: 62 as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    expect(out.report.bugs.map((b) => `${stageText(b.stage as never)} ${b.cls}`)).toEqual([]);
    const g = out.model.data.get('s5.growth') as GrowthState;
    expect(g.stages[1].shared?.stretches).toHaveLength(1);
    // The arena's own digests, recomputed from its slots.
    for (const level of [0, 1, 2] as const) expect(recomputeLevelDigest(g.kernel.plat(GROUND), level)).toBeDefined();
    const { both } = walls(g);
    expect(both.length).toBeGreaterThan(8);
  });
});

