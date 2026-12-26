// The later stages of a town whose walls a river stops (§4.4 S5a *Boundary* and *Trace*, S5b; Q339, J896, J897; M0-c-04 S14 on what
// M0-c-01 S18 leaves, `S3Slice.bankLater`). A later walled stage grows on the plaza's bank alone, behind its strip of quay, and its wall
// keeps off the bank and off the wall before it; it asks for fewer gates by the water, and none but the bridge's opens on the river; the
// last stage, which no wall holds, takes no ground between that wall and the river, but takes land at the bridge's far end. On made
// rivers whose numbers are known by hand; then the towns no river bounds, as they were.
import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { fieldT, flatFixture, FLAT_BLUEPRINT, gateCount, growthStart, HA_CM2, levelSet, mainRoadCount, mainRoadsStep, mainRoadStream, RIVER_BLUEPRINT, spawnPrimaries, traceStep, type BaseBlueprint, type DeckSegment, type GrowthStage, type GrowthState, type Site, type StageBoundary } from '../../../src/index.js';
import type { CourseInput } from '../../../src/enceinte/course.js';
import { capacityCheck, capacityStep } from '../../../src/growth/capacity.js';
import { growthStep, growthStreams } from '../../../src/growth/proposals.js';
import { quayCm, walledView, type Bank } from '../../../src/siting/bank.js';
import { handBuildRiver, runSite } from '../../backbone/support.js';
import { deriveToS5, roundBreaks } from './sitefix.js';
import { P, ringDist } from './support.js';

/** What `layCourse` was asked for a later wall. */
const asked: CourseInput[] = [];
afterEach(() => void asked.splice(0));
vi.mock('../../../src/enceinte/course.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/course.js')>();
  return {
    ...real,
    layCourse: (input: CourseInput) => {
      if (input.core.length > 1) asked.push(input);
      return real.layCourse(input);
    },
  };
});

/** The half side (cm) of a made river: it runs out of a frame of 900 ha at both ends. */
const HIGH = 152_000;

interface Made {
  seed?: number;
  /** The river's near bank (cm east of the centre) and its width. */
  x?: number;
  w?: number;
  between?: boolean;
  limit?: number;
  /** The far bank north of 300 m, where the river is narrower or wider there; and its decks. */
  north?: number;
  decks?: DeckSegment[];
  /** One wall about it all in place of two. */
  one?: boolean;
}

/** A town of 220 ha in two walls, the second 2.5 times the first, a river of 60 m 260 m east of its centre with one bridge due east. */
function town(o: Made = {}): GrowthState {
  const { seed = 5, x = 26_000, w = 6_000, between = true, limit = 20, north } = o;
  const decks = o.decks ?? [{ id: 'bridge:0', a: P(x, 0), b: P(x + w, 0) }];
  const ring = north === undefined ? [P(x, -HIGH), P(x + w, -HIGH), P(x + w, HIGH), P(x, HIGH)] : [P(x, -HIGH), P(x + w, -HIGH), P(x + w, 25_000), P(north, 30_000), P(north, HIGH), P(x, HIGH)];
  const site: Site = flatFixture(seed, { frameAreaHa: 900, walledHa: 220, rings: { ...(o.one === true ? { walls: 1 } : { walls: 2, growth: 2.5 }), riverLimitM: limit, between }, water: { faces: [ring], decks } });
  const run = runSite(site, { prepare: (k) => handBuildRiver(k, ring, decks) });
  return growthStart({ slice: run.slice, commit: run.commit, s4: run.s4, kernel: run.k, water: run.water });
}

/** Stage k's S5a and S5b, and its wall; a refusal throws. */
function stage(state: GrowthState, k: number): GrowthStage & { boundary: StageBoundary } {
  const m = mainRoadsStep(state, k, STREAMS.get(state) ?? STREAMS.set(state, mainRoadStream(state.slice)).get(state)!);
  if (!m.ok) throw new Error(`later-bank.test: stage ${String(k)}: ${m.code} ${m.detail}`);
  const t = traceStep(state, k);
  if (!t.ok) throw new Error(`later-bank.test: the wall of stage ${String(k)}: ${t.code} ${t.detail}`);
  return t.value as GrowthStage & { boundary: StageBoundary };
}
const STREAMS = new WeakMap<GrowthState, ReturnType<typeof mainRoadStream>>();

/** The made town of the round, every stage laid (its stages are read, never written). */
let whole: GrowthState | undefined;
function wholeTown(): GrowthState {
  if (whole === undefined) {
    whole = town();
    stage(whole, 2);
    stage(whole, 3);
  }
  return whole;
}

type XY = { x: number; y: number };
/** Points every metre along a closed line. */
function along(ring: readonly XY[]): XY[] {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 100));
    return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }));
  });
}
const median = (v: number[]): number => v.sort((a, b) => a - b)[Math.floor(v.length / 2)];
const bankOfTown = (g: GrowthState): Bank => g.slice.bankLater as Bank;
/** The dry nodes of a selection where `where` holds, in hectares. */
function haOf(g: GrowthState, selected: Uint8Array, where: (i: number) => boolean): number {
  const l = g.slice.lattice;
  return (selected.reduce((n, v, i) => n + (v === 1 && l.water[i] === 0 && where(i) ? 1 : 0), 0) * l.cellAreaCm2) / HA_CM2;
}
/** T's road set after stage `s`: S3's roads and the ones it laid. */
const withRoads = (g: GrowthState, s: GrowthStage): { nodes: number[] }[] => [...g.slice.solvedRoutes, ...s.roads.map((r) => ({ nodes: [...r.nodes] }))];
/** Is a stage's land the asked land to a cell? */
function exactLand(g: GrowthState, b: StageBoundary): void {
  const cell = g.slice.lattice.cellAreaCm2;
  expect(Math.abs(Math.round(b.set.landCm2 / cell) - Math.round(b.askedCm2 / cell))).toBeLessThanOrEqual(1);
}

describe('a later walled stage grows on the same bank (LINE 1)', { timeout: 120_000 }, () => {
  it('a river of 60 m, town between the two walls: both edges on one bank, the second 30 m from it, the walls 150 m apart along the river', () => {
    const g = wholeTown();
    const [s1, s2] = g.stages;
    const b = s2.boundary as StageBoundary;
    expect(bankOfTown(g).between).toBe(true);
    for (const e of [g.slice.levelSet.outline, b.set.outline, s1.wall ?? [], s2.wall ?? []]) expect(Math.max(...e.map((p) => p.x))).toBeLessThan(26_000);
    expect(haOf(g, b.set.selected, (i) => bankOfTown(g).own[i] === 0)).toBe(0);
    const front = along(b.set.outline).map((p) => 26_000 - p.x).filter((cm) => cm < 6_000);
    expect(front.length).toBeGreaterThan(1_000);
    expect(Math.abs(median(front) - 3_000)).toBeLessThan(100);
    const byRiver = along(s2.wall ?? []).filter((p) => 26_000 - p.x < 6_000);
    expect(byRiver.length).toBeGreaterThan(1_000);
    expect(Math.min(...byRiver.map((p) => ringDist(p, s1.wall ?? [])))).toBeGreaterThanOrEqual(14_900);
    expect(Math.min(...byRiver.map((p) => 26_000 - p.x))).toBeGreaterThanOrEqual(1_500);
    expect(roundBreaks(g)).toEqual([]);
    expect(b.set.rings).toBe(1);
    exactLand(g, b);
    expect(s2.trace?.traced.report.course).toMatchObject({ laid: true, why: null });
  });

  it("the field is T's twin on the stage's own view: the same road set and 1/a, the quay its own, the held nodes open; T itself stays over every deck", () => {
    const g = town();
    const { slice } = g;
    const bank = bankOfTown(g);
    const [open, before] = [g.field, g.enclosure];
    const s2 = stage(g, 2);
    const b = s2.boundary;
    const view = walledView(slice.lattice, bank, quayCm(slice.site, 2, true), b.held);
    // Its roads are S3's, no other has been laid when stage 2 begins.
    expect(b.source.T).toEqual(fieldT(view, slice.solvedRoutes, slice.field.a).T);
    expect(b.source.road).toEqual(open.road);
    // The held nodes stand as far from the ground that is shut as they do from the bank; the others, less the quay.
    expect(b.source.lattice.water).toEqual(view.water);
    expect(b.source.lattice.room).toEqual(view.room?.map((r, i) => (b.held?.[i] === 1 && r > 0 ? bank.off[i] : r)));
    const far = slice.lattice.points.findIndex((p, i) => p.x > 40_000 && slice.lattice.interior[i] === 1);
    expect([b.source.T[far], open.T[far] < Infinity]).toEqual([Infinity, true]);
    // The set laid again over the same field is the same set (`withPins`).
    expect(levelSet(b.field, b.threshold.t, { round: { reachCm: b.roundReachCm as number, keep: b.held ?? null, first: false } }).selected).toEqual(b.set.selected);
    // T went on over every deck, with this stage's roads.
    expect(g.field.lattice).toBe(slice.lattice);
    expect(g.field.T).toEqual(fieldT(slice.lattice, withRoads(g, s2), slice.field.a).T);
    // The land the stage adds is counted from the selection before it.
    const cells = before.reduce((n, v, i) => n + (v === 1 && slice.lattice.water[i] === 0 ? 1 : 0), 0);
    expect(b.addedCm2).toBe(b.landCm2 - cells * slice.lattice.cellAreaCm2);
  });

  it('no town between: the first wall slid towards the bank, and the second edge passes between it and the water, metres clear of both', () => {
    for (const seed of [5, 1]) {
      const g = town({ seed, between: false });
      const wall = g.stages[0].wall ?? [];
      expect(Math.max(...wall.map((p) => p.x))).toBeGreaterThan(23_500);
      const m = mainRoadsStep(g, 2, mainRoadStream(g.slice));
      expect(m.ok).toBe(true);
      const edge = along(g.stages[1].boundary?.set.outline ?? []);
      expect(roundBreaks(g)).toEqual([]);
      expect(Math.min(...edge.map((p) => ringDist(p, wall)))).toBeGreaterThan(800);
      expect(Math.min(...edge.map((p) => 26_000 - p.x))).toBeGreaterThan(300);
    }
  });

  it("river CITY 91 in M0's own place, its plaza too near the river for town between: both walls stand (the second edge came to 1.9 m of the first wall, and the trace was refused)", () => {
    const g = deriveToS5(RIVER_BLUEPRINT, 91, 'default');
    expect(bankOfTown(g).between).toBe(false);
    const s2 = stage(g, 2);
    expect(s2.walled).toBe(true);
    expect(roundBreaks(g)).toEqual([]);
    expect(haOf(g, s2.boundary.set.selected, (i) => bankOfTown(g).own[i] === 0)).toBe(0);
  });

  it('stage 1 begins on the field its own level set was read from', () => {
    const g = town();
    expect(g.stages[0].boundary?.source).toBe(g.slice.field);
    expect(g.stages[0].boundary?.field).toBe(g.slice.levelSet.field);
    expect(g.stages[0].boundary?.field).not.toBe(g.slice.field);
  });

  it("the later wall's course keeps 15 m off the river and off the wall before it 150 m where town is to stand between; by no river nothing is asked", () => {
    // Where none is, the two share one line since S16; what the course is asked then, and where they cannot, stands in shared-towns.test.ts.
    const g = town();
    stage(g, 2);
    expect(asked.map((c) => c.apart)).toEqual([[{ ring: bankOfTown(g).rivers[0].ring, cm: 1_500 }, { ring: g.stages[0].wall, cm: 15_000 }]]);
    asked.splice(0);
    const dry = town({ limit: 100 });
    expect(dry.slice.bankLater).toBeNull();
    stage(dry, 2);
    expect(asked.map((c) => 'apart' in c)).toEqual([false]);
  });
});

describe("a later walled stage's gates by the river (LINE 2)", { timeout: 120_000 }, () => {
  it("the made town: seven gates for eight, one on the river's side and that one the bridge's; every road laid there ends on its own bank's frame", () => {
    const g = wholeTown();
    const [, s2] = g.stages;
    const { points } = g.slice.lattice;
    expect(gateCount((s2.boundary as StageBoundary).landCm2 / HA_CM2, g.slice.site.tables)).toBe(8);
    expect(s2.count).toMatchObject({ n: 7, rule: 'gateLaw' });
    const mains = s2.gates.filter((q) => q.kind === 'main');
    expect(mains).toHaveLength(7);
    const places = [...s2.crossings.map((c) => [c.way, c.at] as const), ...s2.roads.map((r) => [r.way.id, r.pick.at] as const)];
    const over = g.ways.filter((w) => w.bridge !== undefined).map((w) => w.id);
    expect(over).toHaveLength(1);
    expect(places.filter(([, p]) => 26_000 - p.x < 4_000).map(([way]) => way)).toEqual(over);
    expect(s2.roads).toHaveLength(3);
    for (const r of s2.roads) expect(Math.max(...r.nodes.map((v) => points[v].x))).toBeLessThan(26_000);
  });

  it('no candidate of any pick ends on the quay, on five seeds', () => {
    for (let seed = 1; seed <= 5; seed += 1) {
      const g = town({ seed });
      const s2 = stage(g, 2);
      const room = s2.boundary.set.field.lattice.room as Float64Array;
      expect(s2.boundary.set.contourEdges.filter(([, v]) => room[v] <= 0).length).toBeGreaterThan(40);
      // Asked without the masks of the roads, so that the river's side is left out by the rule alone.
      const picks = spawnPrimaries(s2.boundary, 12, [], mainRoadStream(g.slice));
      expect(picks).toHaveLength(12);
      for (const p of [...s2.picks, ...picks]) expect(p.alternatives.some((c) => room[c.edge[1]] <= 0)).toBe(false);
    }
  });

  it("the water is read on the stage's own contour: a first wall that stands off the river, a second that comes to it", () => {
    const g = town({ x: SECOND_ALONE, between: false });
    const s2 = stage(g, 2);
    expect(g.slice.report.river?.gates?.frontShare).toBe(0);
    expect(s2.count.n).toBe(7);
    // A second one that touches it over less than a tenth of its length asks for all.
    const h = town({ x: TOUCHES, between: false });
    const t2 = stage(h, 2);
    expect(t2.boundary.set.field.lattice.room).toBeDefined();
    expect(t2.count.n).toBe(8);
    expect(mainRoadCount(h.slice.site, 2, t2.boundary)).toEqual(t2.count);
  });
});

/** Rivers so far east (cm) that the second wall alone comes to them: with more than a tenth of its edge, and with less. */
const SECOND_ALONE = 68_000;
const TOUCHES = 96_000;

describe('the quay is no land of the last stage (LINE 3)', { timeout: 120_000 }, () => {
  /** The own, dry nodes outside the selection of the last wall (stage `last`'s) that stand nearer both the river and that wall than 60 m. */
  function strip(g: GrowthState, last = 2): Set<number> {
    const { points, water } = g.slice.lattice;
    const { own } = bankOfTown(g);
    const wall = g.stages[last - 1].wall ?? [];
    const held = g.stages[last - 1].boundary?.set.selected ?? new Uint8Array(0);
    return new Set(points.flatMap((p, i) => (water[i] === 0 && own[i] === 1 && held[i] === 0 && 26_000 - p.x < 6_000 && ringDist(p, wall) < 6_000 ? [i] : [])));
  }

  it('the made town: no node of the stage between the wall and the river, town at the far end of the bridge, the land exact, what the wall holds still land', () => {
    const g = wholeTown();
    const b = g.stages[2].boundary as StageBoundary;
    const quay = strip(g);
    expect(quay.size).toBeGreaterThan(40);
    expect([...quay].filter((i) => b.set.selected[i] === 1)).toEqual([]);
    expect(haOf(g, b.set.selected, (i) => bankOfTown(g).own[i] === 0)).toBeGreaterThanOrEqual(0.5);
    exactLand(g, b);
    expect(b.threshold.landCm2).toBe(b.set.landCm2);
    const { lattice } = b.set.field;
    const { water } = g.slice.lattice;
    lattice.points.forEach((_, i) => {
      expect([lattice.water[i], lattice.room?.[i]]).toEqual(quay.has(i) ? [1, 0] : [water[i], Infinity]);
    });
    // The ground the wall encloses beside the river, up to 60 m from it.
    const held = g.stages[1].boundary?.set.selected ?? new Uint8Array(0);
    const beside = haOf(g, held, (i) => bankOfTown(g).off[i] < 6_000);
    expect(beside).toBeGreaterThan(3);
    expect(haOf(g, b.set.selected, (i) => held[i] === 1)).toBe(haOf(g, held, () => true));
    expect(b.enclosureCm2 / HA_CM2).toBeCloseTo(haOf(g, held, () => true), 6);
    // Farther along, where no wall stands behind it, the bank is land as any.
    const free = g.slice.lattice.points.findIndex((p, i) => 26_000 - p.x < 2_500 && p.x < 26_000 && Math.abs(p.y) > 120_000 && water[i] === 0);
    expect([lattice.water[free], lattice.room?.[free]]).toEqual([0, Infinity]);
    // T as it stood when the stage began, over every deck.
    expect(b.source.T).toEqual(fieldT(g.slice.lattice, withRoads(g, g.stages[1]), g.slice.field.a).T);
    expect('longBridges' in g.stages[2]).toBe(false);
  });

  it('a town with one wall: its last stage, the second, keeps off that wall\'s quay the same way', () => {
    const g = town({ one: true });
    const s2 = stage(g, 2);
    const quay = strip(g, 1);
    expect([s2.walled, quay.size > 40]).toEqual([false, true]);
    s2.boundary.set.field.lattice.points.forEach((_, i) => expect(s2.boundary.set.field.lattice.room?.[i]).toBe(quay.has(i) ? 0 : Infinity));
    expect([...quay].filter((i) => s2.boundary.set.selected[i] === 1)).toEqual([]);
    expect(haOf(g, s2.boundary.set.selected, (i) => bankOfTown(g).own[i] === 0)).toBeGreaterThan(0.5);
    exactLand(g, s2.boundary);
  });

  it('a pocket between the wall and a suburb beyond the river, with the quay and the water in it, is not filled; one of plain ground is', () => {
    const g = wholeTown();
    const b = g.stages[2].boundary as StageBoundary;
    const { lattice } = b.set.field;
    // The far bank all taken along the wall: every node beyond the river within 1 200 m, and the ground about the wall.
    const T = Float64Array.from(b.field.T, (t, i) => (lattice.water[i] === 0 && Math.hypot(lattice.points[i].x, lattice.points[i].y) < 140_000 ? 0 : t));
    const pit = lattice.points.findIndex((p, i) => Math.hypot(p.x + 100_000, p.y) < 2_000 && lattice.interior[i] === 1);
    T[pit] = Infinity;
    // At 100 m the stage takes the river wherever both its banks are its own: above and below the wall, so that the quay is shut in.
    const set = levelSet({ ...b.field, T }, 10_000, { spanReachCm: 15_000 });
    const quay = strip(g);
    const spanned = (north: boolean): boolean => set.selected.some((v, i) => v === 1 && bankOfTown(g).wet[i] === 1 && lattice.points[i].y > 0 === north);
    expect([spanned(true), spanned(false)]).toEqual([true, true]);
    expect([...quay].filter((i) => set.selected[i] === 1)).toEqual([]);
    expect(set.selected[pit]).toBe(1);
  });

  it('a bridge of 310 m gives the far bank no land, and the stage names its road and its length; one of 290 m does', () => {
    for (const [w, long] of [[31_000, true], [29_000, false]] as const) {
      const g = town({ w });
      expect(g.ways.filter((q) => q.bridge !== undefined)).toHaveLength(1);
      stage(g, 2);
      const s3 = stage(g, 3);
      const over = g.ways.find((q) => q.bridge !== undefined);
      const far = haOf(g, s3.boundary.set.selected, (i) => bankOfTown(g).own[i] === 0);
      if (long) expect(far).toBe(0);
      else expect(far).toBeGreaterThan(0.5);
      expect(s3.longBridges).toEqual(long ? [{ way: over?.id, bridge: 'bridge:0', widthM: 310 }] : undefined);
      // Its land goes elsewhere.
      exactLand(g, s3.boundary);
      expect(s3.boundary.addedCm2).toBeGreaterThan(29 * HA_CM2);
    }
  });

  it('beyond a long bridge the far bank is land where another standing bridge of 300 m or less leads there, but not where one no road takes does', () => {
    const decks = [{ id: 'bridge:0', a: P(26_000, 0), b: P(57_000, 0) }, { id: 'bridge:1', a: P(26_000, 60_000), b: P(55_000, 60_000) }];
    const far = (standing: boolean): [number, GrowthStage] => {
      const g = town({ w: 31_000, north: 55_000, decks });
      stage(g, 2);
      const over = g.ways.filter((q) => q.bridge !== undefined);
      expect(over.map((q) => q.bridge)).toEqual(['bridge:0']);
      if (standing) g.ways.push({ ...over[0], id: 'way:900', bridge: 'bridge:1' });
      const s3 = stage(g, 3);
      return [haOf(g, s3.boundary.set.selected, (i) => bankOfTown(g).own[i] === 0), s3];
    };
    const [none, shut] = far(false);
    expect(none).toBe(0);
    expect(shut.longBridges).toHaveLength(1);
    const [some, open] = far(true);
    expect(some).toBeGreaterThan(0.5);
    expect(open.longBridges).toBeUndefined();
  });

  it('a river of 25 m: the far bank across from the wall is no quay, it stays open ground and the stage stands on it', () => {
    const g = town({ w: 2_500 });
    stage(g, 2);
    const s3 = stage(g, 3);
    const bank = bankOfTown(g);
    const { points, water } = g.slice.lattice;
    const { lattice } = s3.boundary.set.field;
    const wall = g.stages[1].wall ?? [];
    // The dry nodes beyond the river that stand nearer both the river and the last wall than 60 m: by a river so narrow there are some (21).
    const across = points.flatMap((p, i) => (water[i] === 0 && bank.own[i] === 0 && bank.off[i] < 6_000 && ringDist(p, wall) < 6_000 ? [i] : []));
    expect(across.length).toBeGreaterThanOrEqual(8);
    for (const i of across) expect([lattice.water[i], lattice.room?.[i]]).toEqual([0, Infinity]);
    expect(across.some((i) => s3.boundary.set.selected[i] === 1)).toBe(true);
    // The quay is the plaza's bank alone, and closed as by the river of 60 m.
    const quay = strip(g);
    expect(quay.size).toBeGreaterThan(40);
    for (const i of quay) expect([bank.own[i], lattice.water[i], lattice.room?.[i]]).toEqual([1, 1, 0]);
    expect([...quay].filter((i) => s3.boundary.set.selected[i] === 1)).toEqual([]);
    expect(haOf(g, s3.boundary.set.selected, (i) => bank.own[i] === 0)).toBeGreaterThanOrEqual(0.5);
    exactLand(g, s3.boundary);
  });

  it("the quay's nodes and the bounding river's are rim of the stage's lattice, each kind for itself, and no other node is more", () => {
    const g = wholeTown();
    const { lattice } = (g.stages[2].boundary as StageBoundary).set.field;
    const [quay, bank, frame] = [strip(g), bankOfTown(g), g.slice.lattice.rim];
    expect([...quay].every((i) => bank.wet[i] === 0 && frame[i] === 0)).toBe(true);
    expect(bank.wet.some((v, i) => v === 1 && frame[i] === 0)).toBe(true);
    lattice.points.forEach((_, i) => expect(lattice.rim[i]).toBe(quay.has(i) || bank.wet[i] === 1 ? 1 : frame[i]));
  });

  it("S5d's top-up grows on the stage's own lattice: no quay by it either", () => {
    const g = town();
    stage(g, 2);
    const s3 = stage(g, 3);
    const [quay, landCm2] = [strip(g), s3.boundary.landCm2];
    const streams = growthStreams(g.slice);
    const s5c = growthStep(g, 3, streams);
    expect(s5c.ok).toBe(true);
    const bands = capacityCheck({ state: g, k: 3 }).demandByBand.length;
    const c = capacityStep(g, 3, streams, { demand: { bandsCm2: Array.from({ length: bands }, () => 60 * HA_CM2) } });
    if (!c.ok) throw new Error(`later-bank.test: S5d: ${c.code} ${c.detail}`);
    expect(c.value.topUp).toBe('grown');
    const grown = c.value.boundary as StageBoundary;
    expect(grown.landCm2).toBeGreaterThan(landCm2);
    expect([...quay].filter((i) => grown.set.selected[i] === 1)).toEqual([]);
  });
});

/** What stage k laid, as one digest: its edge, its selection, its count, its roads, its gates and its wall. */
function digestOfStage(s: GrowthStage): string {
  const b = s.boundary;
  return createHash('sha256').update(JSON.stringify([s.k, s.count, s.crossings, s.picks.map((p) => [p.at, p.edge]), s.roads.map((r) => [r.way.id, r.points]), s.unserved, s.gates, s.wall, b === null ? null : [b.threshold, b.set.outline, [...b.set.selected].join('')]])).digest('hex').slice(0, 16);
}

describe('no river bounds the later walls: every stage as recorded', { timeout: 300_000 }, () => {
  // Recorded before S14, which left them as they were. The four towns with two walls anew by S16: a later road keeps off the foot of a wall.
  /** A digest a later stage, in their order: the last is the unwalled one's. */
  const RECORDED: readonly [string, BaseBlueprint, number, string[]][] = [
    ['flat', FLAT_BLUEPRINT, 1, ['626138cf016affdb', '704eccbb16ee1865']],
    ['flat', FLAT_BLUEPRINT, 2, ['1ec289efaecae2e5']],
    ['flat', FLAT_BLUEPRINT, 3, ['4fe53bb74a26a26a', '17631b482853aa23']],
    ['river', RIVER_BLUEPRINT, 1, ['ba25db8135f7fe73', '08fbc34845b37d64']],
    ['river', RIVER_BLUEPRINT, 2, ['879b9eee0134232c']],
    ['river', RIVER_BLUEPRINT, 3, ['dd22f26d8bfc81f9', 'f21bc145d3b723fc']],
    ['river', RIVER_BLUEPRINT, 4, ['01b528f0823b21d3']],
    ['river', RIVER_BLUEPRINT, 5, ['d3ec4989513768f2']],
  ];
  for (const [name, bp, seed, digests] of RECORDED) {
    it(`${name} CITY ${String(seed)}`, () => {
      const g = deriveToS5(bp, seed, 'default');
      expect(g.slice.bankLater).toBeNull();
      const got = digests.map((_, i) => {
        const T = g.field;
        const s = stage(g, i + 2);
        // T itself, the very object, and not a copy of it.
        expect(s.boundary.source).toBe(T);
        return digestOfStage(s);
      });
      expect(got).toEqual(digests);
    });
  }
});
