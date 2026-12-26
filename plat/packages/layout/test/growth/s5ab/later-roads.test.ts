// Where a later stage's main roads leave (M0-c-04 hardening round S9, line 3; §4.4 S5b), on hand states: the small flat
// site (400 ha, 30 ha walled) as a stage begins, its lattice closed but for the places a case is about. A walled stage owes
// its gates: the floor between destinations is a preference, and only 100 m from another gate never yields. An unwalled
// stage takes nothing nearer than the floor and is short instead; its road may leave a standing road outside the edge and
// never enter the town. A re-draw stands four lattice steps from every candidate that was routed and failed, and is
// measured when it is taken. A place from which only a bridge leads to the frame is none. The search is replaced by itself
// with a switch, by which a case makes a course fail. An unwalled stage's road is first laid forked, out in the open (M0-c-04
// S10; later-fork.test.ts), and by a pick on closed ground, at the wall's foot, only where the stage has no place at all to fork at
// (M0-c-04 S20; wall-foot.test.ts): the cases here are about the road that leaves by its pick, so such places are switched off.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import { flatFixture, growthStart, mainRoadsStep, mainRoadStream, stageBoundary, traceStep, type GrowthStage, type GrowthState } from '../../../src/index.js';
import { gapOf, wayMeetings } from './checks.js';
import { baseRun, GROUND, insideRing, P, regimesWith, roleEdges } from './support.js';

/** The searches S5b made, by pick, what for and its target; `fail` makes one find nothing. */
interface Search {
  readonly pick: number;
  readonly what: string;
  readonly target: LatticePoint;
}
/** `forks` off: no place of a standing road has a price, so that the stage has none to part at. `steps` off: it has, and no way leads from them. */
const router = vi.hoisted((): { fail: (s: Search) => boolean; made: Search[]; forks: boolean; steps: boolean } => ({ fail: () => false, made: [], forks: true, steps: true }));
afterEach(() => {
  router.fail = () => false;
  router.made = [];
  router.forks = true;
  router.steps = true;
});
vi.mock('../../../src/siting/geom.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/geom.js')>();
  return { ...real, quot: (...a: Parameters<typeof real.quot>): number => (!router.forks && a[3] === 'cost per cm' ? Infinity : real.quot(...a)) };
});
vi.mock('../../../src/siting/wide.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/wide.js')>();
  return { ...real, stepsOf: (l: Parameters<typeof real.stepsOf>[0]): number => (router.steps ? real.stepsOf(l) : 0) };
});
vi.mock('../../../src/backbone/route.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/backbone/route.js')>();
  return {
    ...real,
    routeLadder: (...a: Parameters<typeof real.routeLadder>): ReturnType<typeof real.routeLadder> => {
      const at = /^s5b:\d+\/(\d+)\/(.*)$/.exec(a[3].route ?? '');
      if (at === null) return real.routeLadder(...a);
      const search = { pick: Number(at[1]), what: at[2], target: a[0].lattice.points[a[2][0]] };
      router.made.push(search);
      return router.fail(search) ? { ok: true, value: null, warnings: [] } : real.routeLadder(...a);
    },
  };
});

const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The site as stage k begins (2 or 3), its unwalled stage's roads one per `spacingM` of edge where that is given. */
function begins(k: 2 | 3, seed = 1, spacingM?: number): GrowthState {
  const site = flatFixture(seed, { frameAreaHa: 400, walledHa: 30 });
  const b = baseRun(spacingM === undefined ? site : { ...site, tables: regimesWith('ribbon', 'mainRoadSpacingM.CITY', spacingM) });
  const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
  if (k === 3) {
    expect(mainRoadsStep(state, 2, mainRoadStream(b.slice)).ok).toBe(true);
    expect(traceStep(state, 2).ok).toBe(true);
    router.made = [];
  }
  return state;
}

function step(state: GrowthState, k: 2 | 3): GrowthStage {
  const m = mainRoadsStep(state, k, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`later-roads.test: ${m.code} ${m.detail}`);
  return m.value;
}

type Edge = readonly [number, number];
type Contour = { at: LatticePoint; edge: Edge }[];

/** The contour of the stage about to begin, from a town of the same seed taken one step farther. */
function contourOf(k: 2 | 3, seed = 1, spacingM?: number): { contour: Contour; stage: GrowthStage } {
  const stage = step(begins(k, seed, spacingM), k);
  const set = stage.boundary?.set;
  if (set === undefined) throw new Error('later-roads.test: no boundary');
  router.made = [];
  return { contour: set.contour.map((at, i) => ({ at, edge: set.contourEdges[i] })), stage };
}

/** Every graph edge with an end in `nodes`. */
function edgesAt(state: GrowthState, nodes: ReadonlySet<number>): number[] {
  const g = state.slice.lattice.graph;
  const out: number[] = [];
  for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (nodes.has(u) || nodes.has(g.targets[e])) out.push(e);
  return out;
}

/**
 * The contour shut but where `open` holds: no road passes its crossed edges, nor gets to the frame from an outside node that
 * has no open one.
 */
function closeAll(state: GrowthState, contour: Contour, open: (at: LatticePoint) => boolean): void {
  const kept = new Set(contour.filter((c) => open(c.at)).map((c) => c.edge[1]));
  const shut = new Set(contour.map((c) => c.edge[1]).filter((v) => !kept.has(v)));
  const { weights, offsets, targets } = state.slice.lattice.graph;
  for (const e of edgesAt(state, shut)) weights[e] = Infinity;
  for (const { at, edge } of contour) {
    if (open(at)) continue;
    for (const [u, v] of [edge, [edge[1], edge[0]]]) for (let e = offsets[u]; e < offsets[u + 1]; e += 1) if (targets[e] === v) weights[e] = Infinity;
  }
}

describe('a walled stage owes its gates (§4.4 S5b; the floor a preference, 100 m from another gate never)', () => {
  it('where every place left stands within 100 m of an older road\'s crossing the pick is unserved, twin, and the wall one gate short', { timeout: 120_000 }, () => {
    const { contour, stage } = contourOf(2);
    expect([stage.count.n, stage.crossings.length, stage.roads.length]).toEqual([4, 3, 1]);
    const x = stage.crossings[0].at;
    const state = begins(2);
    closeAll(state, contour, (p) => dist(p, x) <= 9_900);
    const st = step(state, 2);
    expect(st.picks.length).toBe(1);
    expect(st.picks[0].alternatives.length).toBeGreaterThan(2);
    expect([st.roads, st.short, router.made]).toEqual([[], 0, []]);
    expect(st.unserved).toEqual([{ stage: 2, pick: 0, why: 'twin' }]);
    const t = traceStep(state, 2);
    expect(t.ok && t.value.gates.filter((g) => g.kind === 'main').length).toBe(3);
  });

  it('a pick whose best places stand within 100 m of a crossing takes the first beyond, inside the floor, and none of them is a re-draw', { timeout: 120_000 }, () => {
    const { contour, stage } = contourOf(2);
    const x = stage.crossings[0];
    const state = begins(2);
    const open = contour.filter((c) => dist(c.at, x.at) <= 16_000);
    closeAll(state, contour, (p) => dist(p, x.at) <= 16_000);
    // Steep ground beyond 100 m: the score alone would take the places beside the road, one after the other.
    for (const c of open) if (dist(c.at, x.at) > 10_000) state.slice.lattice.slope[c.edge[0]] = 3;
    const st = step(state, 2);
    const near = (p: LatticePoint): boolean => dist(p, x.at) <= 10_000;
    expect(st.picks[0].alternatives.slice(0, 4).map((c) => near(c.at))).toEqual([true, true, true, true]);
    expect(st.unserved).toEqual([]);
    expect(st.roads.length).toBe(1);
    expect(dist(st.roads[0].pick.at, x.at)).toBeGreaterThan(10_000);
    // Inside the floor all the same: half the even spacing of four roads is 45 degrees.
    expect(gapOf(st.roads[0].pick.bearingCdeg, x.bearingCdeg)).toBeLessThan(4_500);
    expect(router.made.filter((s) => s.what === 'in').length).toBe(1);
    expect(st.redraws).toBe(1);
  });

  it('two picks where there is room for one: the second is twin to the gate this stage has laid', { timeout: 120_000 }, () => {
    const { contour, stage } = contourOf(2);
    // One standing road struck from the network, so that two gates are owed; the room 90 m about the stage's own pick
    const pick = stage.picks[0].at;
    // (not the one of the highest number, which the stage's own first road would then take).
    const state = begins(2);
    const last = Math.max(...state.ways.map((w) => Number(w.id.slice(4))));
    const strike = stage.crossings.filter((c) => c.way !== `way:${String(last)}`).reduce((m, c) => (dist(c.at, pick) > dist(m.at, pick) ? c : m)).way;
    state.ways = state.ways.filter((w) => w.id !== strike);
    closeAll(state, contour, (p) => dist(p, pick) <= 4_500);
    const st = step(state, 2);
    expect(st.crossings.length).toBe(2);
    expect(st.picks.length).toBe(2);
    expect(st.roads.map((r) => r.pick.ordinal)).toEqual([0]);
    expect(st.unserved).toEqual([{ stage: 2, pick: 1, why: 'twin' }]);
  });

  it('a road into the stage starts from a standing road inside the edge: one that runs 12 m outside it serves no gate', { timeout: 120_000 }, () => {
    // The one standing road follows the edge in the north; a road from there through the ring would cross the edge twice.
    const { stage } = contourOf(2);
    const state = begins(2);
    const c = state.slice.site.centre;
    const edge = stage.boundary?.set.outline ?? [];
    const beside = edge.filter((p) => p.y - c.y > 0.8 * dist(p, c)).map((p) => P(Math.round(p.x + ((p.x - c.x) * 1_200) / dist(p, c)), Math.round(p.y + ((p.y - c.y) * 1_200) / dist(p, c)))).sort((a, b) => a.x - b.x);
    expect(beside.length).toBeGreaterThan(5);
    const spec: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 as StageId }, stage: STAGES.S5 as StageId, rederivesFrom: STAGES.S5 as StageId, workLimit: 1_000_000 };
    const laid = state.kernel.tx(spec, (o) => state.kernel.geom.insertChain(o, beside, [{ role: 'way', entity: 'way:900' }], 'mandatory', {}));
    expect(laid.ok ? 'ok' : `${laid.code} ${laid.detail}`).toBe('ok');
    state.ways = [{ ...state.ways[0], id: 'way:900' }];
    const st = step(state, 2);
    expect([st.crossings, st.picks, st.unserved, st.short]).toEqual([[], [], [], st.count.n]);
  });

  it('no road of a walled stage starts outside it: with its ring shut there is no pick', { timeout: 120_000 }, () => {
    const { contour } = contourOf(2);
    const state = begins(2);
    for (const e of edgesAt(state, new Set(contour.map((c) => c.edge[0])))) state.slice.lattice.graph.weights[e] = Infinity;
    const st = step(state, 2);
    expect([st.picks, st.roads, st.short]).toEqual([[], [], 1]);
  });
});

describe('an unwalled stage keeps the floor (§4.4 S5b)', () => {
  it('where every place left stands beside a road the rest is short: nothing nearer than the floor is picked', { timeout: 120_000 }, () => {
    const { contour, stage } = contourOf(3, 1, 250);
    const n = stage.count.n;
    const floor = 18_000 / n;
    const open = begins(3, 1, 250);
    const [a] = stage.crossings;
    // Only places nearer than the floor to a standing road (10 degrees nearer: a place's outside node may have two edges).
    const c = open.slice.site.centre;
    const bearing = (p: LatticePoint): number => (((Math.atan2(p.x - c.x, p.y - c.y) * 18_000) / Math.PI) + 36_000) % 36_000;
    closeAll(open, contour, (p) => gapOf(bearing(p), a.bearingCdeg) < floor - 1_000);
    const none = step(open, 3);
    expect(none.count.n).toBeGreaterThan(none.crossings.length);
    expect([none.picks, none.roads, none.unserved, none.short]).toEqual([[], [], [], n - none.crossings.length]);
  });

  it('with its ring shut its roads leave standing roads outside the edge and never enter the town', { timeout: 120_000 }, () => {
    const { contour } = contourOf(3, 1, 250);
    const state = begins(3, 1, 250);
    router.forks = false;
    for (const e of edgesAt(state, new Set(contour.map((c) => c.edge[0])))) state.slice.lattice.graph.weights[e] = Infinity;
    const st = step(state, 3);
    const b = st.boundary;
    if (b === null) throw new Error('later-roads.test: no boundary');
    expect(st.roads.length).toBeGreaterThan(1);
    const ways = roleEdges(state.kernel.plat(state.key), 'way');
    for (const r of st.roads) {
      expect([r.pick.outside, r.forked]).toEqual([true, false]);
      expect(r.pick.at).toEqual(state.slice.lattice.points[r.pick.edge[1]]);
      expect(r.points).toContainEqual(r.pick.at);
      expect(insideRing(b.set.outline, r.from.at)).toBe(false);
      expect(r.nodes.filter((u) => b.set.selected[u] === 1)).toEqual([]);
      expect(new Set(r.nodes).size).toBe(r.nodes.length);
      expect(wayMeetings(ways.get(r.way.id) ?? [], b.set.outline)).toEqual([]);
    }
    // Its bearing is read from where it leaves the town, its pick.
    for (const { way, pick, points } of st.roads) expect(way.to).toEqual({ kind: 'bearing', bearingCdeg: (Math.round((Math.atan2(points[points.length - 1].x - pick.at.x, points[points.length - 1].y - pick.at.y) * 18_000) / Math.PI) + 36_000) % 36_000 });
    // No such place is a pin of the outline: the boundary is the one picked on.
    expect(b.set.outline).toEqual(stageBoundary(b.source, 3, state.slice.site.land, { enclosure: state.enclosure, spanReachCm: 15_000 }).set.outline);
  });

  it('nor by such a place at all where the stage has places to fork at, whatever kept the fork from it: every try has failed, and none was searched (M0-c-04 S20)', { timeout: 120_000 }, () => {
    const { contour } = contourOf(3, 1, 250);
    const state = begins(3, 1, 250);
    for (const e of edgesAt(state, new Set(contour.map((c) => c.edge[0])))) state.slice.lattice.graph.weights[e] = Infinity;
    router.steps = false;
    const st = step(state, 3);
    expect(st.picks.length).toBeGreaterThan(1);
    expect(st.picks.every((p) => p.outside)).toBe(true);
    expect([st.roads, router.made]).toEqual([[], []]);
    expect(st.unserved).toEqual(st.picks.map((p) => ({ stage: 3, pick: p.ordinal, why: 'invalid', faults: ['way'] })));
  });

  // The rules' last word (N-3; C-0244 (6)): the first wall's line replaced by a ring 100 m inside the frame.
  it('a wall across every course: every destination unserved, the obstacle named, no road committed', { timeout: 120_000 }, () => {
    const state = begins(3, 1, 250);
    router.forks = false;
    const f = state.slice.lattice.frame;
    state.stages[0].wall = [P(f.minX + 10_000, f.minY + 10_000), P(f.maxX - 10_000, f.minY + 10_000), P(f.maxX - 10_000, f.maxY - 10_000), P(f.minX + 10_000, f.maxY - 10_000)];
    const ways = state.ways.length;
    const st = step(state, 3);
    expect(st.picks.length).toBeGreaterThan(1);
    expect([st.roads, state.ways.length]).toEqual([[], ways]);
    expect(st.unserved.map((u) => u.why)).toEqual(st.picks.map(() => 'invalid'));
    expect(st.unserved.some((u) => u.faults?.every((x) => x === 'obstacle'))).toBe(true);
  });

  it('a road that stays outside comes to its place by another way than it leaves: with one passage there it is unserved, not laid over itself', { timeout: 120_000 }, () => {
    const { contour, stage } = contourOf(3, 1, 350);
    const state = begins(3, 1, 350);
    router.forks = false;
    const { lattice } = state.slice;
    const { weights, offsets, targets } = lattice.graph;
    // The one place left, the stage's own pick, its ring shut; from its outside node a passage one node wide, four long.
    const [u, v] = stage.picks[0].edge;
    const d = [0, 1, 2, 3, 4, 5].find((q) => lattice.adjacency[6 * u + q] === v) ?? 0;
    const passage = [v];
    while (passage.length < 5) passage.push(lattice.adjacency[6 * passage[passage.length - 1] + d]);
    const kept = new Map<number, number>();
    for (let i = 0; i + 1 < passage.length; i += 1) for (const [a, b] of [[passage[i], passage[i + 1]], [passage[i + 1], passage[i]]]) for (let e = offsets[a]; e < offsets[a + 1]; e += 1) if (targets[e] === b) kept.set(e, weights[e]);
    closeAll(state, contour, () => false);
    for (const e of edgesAt(state, new Set(passage.slice(0, -1)))) weights[e] = Infinity;
    for (const [e, w] of kept) weights[e] = w;
    const st = step(state, 3);
    expect(st.picks.map((p) => [p.outside, p.edge])).toEqual([[true, [u, v]]]);
    expect(st.unserved).toEqual([{ stage: 3, pick: 0, why: 'inner' }]);
    expect(st.roads).toEqual([]);
  });

  it('a re-draw is measured against the picks still to be laid, as against the crossings and the roads laid', { timeout: 240_000 }, () => {
    const { contour, stage } = contourOf(3, 1, 200);
    const floor = 18_000 / stage.count.n;
    const [first, second] = stage.picks;
    const state = begins(3, 1, 200);
    router.forks = false;
    // Two rooms alone: a small one about the stage's first pick, and one about its second, narrower than the floor on either
    // side of it and a little steeper, so that the first pick falls into the small one and the second into the other.
    const { lattice, site } = state.slice;
    const bearing = (p: LatticePoint): number => (((Math.atan2(p.x - site.centre.x, p.y - site.centre.y) * 18_000) / Math.PI) + 36_000) % 36_000;
    const small = (p: LatticePoint): boolean => dist(p, first.at) < 3_000;
    const other = (p: LatticePoint): boolean => gapOf(bearing(p), second.bearingCdeg) < floor / 2 - 50;
    closeAll(state, contour, (p) => small(p) || other(p));
    for (const c of contour) if (other(c.at)) lattice.slope[c.edge[0]] = 0.5;
    // The first pick's own course fails. The other room is lawful for it but for the second pick, still to be laid.
    let own: LatticePoint | undefined;
    router.fail = (s) => s.pick === 0 && s.what === 'in' && (own ??= s.target) === s.target;
    const st = step(state, 3);
    expect(small(st.picks[0].at)).toBe(true);
    expect(st.picks.length).toBe(2);
    expect(other(st.picks[1].at)).toBe(true);
    const far = st.picks[0].alternatives.filter((c) => other(c.at) && st.crossings.every((x) => gapOf(x.bearingCdeg, c.bearingCdeg) >= floor));
    expect(far.length).toBeGreaterThan(0);
    expect(st.unserved).toEqual([{ stage: 3, pick: 0, why: 'inner' }]);
    expect(st.roads.map((r) => r.pick.ordinal)).toEqual([1]);
  });
});

describe('the re-draws', () => {
  it('each stands four lattice steps from every candidate routed before it, and the whole list is open: four neighbours fail for one reason', { timeout: 120_000 }, () => {
    const { stage } = contourOf(2);
    const state = begins(2);
    // Everything within 90 m of the first pick fails: the best sixteen stand there side by side.
    const p = stage.picks[0];
    expect(p.alternatives.filter((a) => dist(a.at, p.at) < 9_000).length).toBeGreaterThanOrEqual(4);
    router.fail = (s) => s.what === 'in' && dist(s.target, p.at) < 11_000;
    const st = step(state, 2);
    expect(st.unserved).toEqual([]);
    expect([st.roads.length, st.redraws]).toEqual([1, 1]);
    // A place is searched off the foot of the wall first and, where that finds nothing, once more over the whole ring (M0-c-04 S16).
    const tried = router.made.filter((s) => s.what === 'in').map((s) => s.target).filter((q, i, l) => i === 0 || q !== l[i - 1]);
    expect(tried.length).toBeGreaterThan(1);
    expect(tried.length).toBeLessThanOrEqual(1 + 3 + 3);
    // Read on the courses' inner ends, two steps inside the edge: a little nearer than the places themselves.
    for (let i = 1; i < tried.length; i += 1) for (const q of tried.slice(0, i)) expect(dist(tried[i], q)).toBeGreaterThan(8_000);
    expect(dist(st.roads[0].pick.at, p.at)).toBeGreaterThanOrEqual(10_000);
  });

  it('a pick that fails three re-draws outside the floor tries three inside it on a walled stage, all seven once more for a road to end on, and keeps its first reason', { timeout: 120_000 }, () => {
    const state = begins(2);
    // The pick's own place has no way in, off the foot of the wall or by it; every other no way out, and the second time none in.
    const seen: LatticePoint[] = [];
    router.fail = (s) => {
      if (s.what === 'in' && seen[seen.length - 1] !== s.target) seen.push(s.target);
      return s.what !== 'in' || seen.length === 1 || seen.length > 7;
    };
    const st = step(state, 2);
    expect(st.roads).toEqual([]);
    expect(st.unserved).toEqual([{ stage: 2, pick: 0, why: 'inner' }]);
    // The pick itself, then three and three; a place whose way in lies by the wall alone is searched twice. Then the same, in the same order (M0-c-04 S17).
    const places = router.made.filter((s) => s.what === 'in').map((s) => s.target).filter((q, i, l) => i === 0 || q !== l[i - 1]);
    expect(places.length).toBe(14);
    expect(new Set(places).size).toBe(7);
    expect(places.slice(7)).toEqual(places.slice(0, 7));
  });

  it('and with the ways in open the second time its road ends on a standing main road', { timeout: 120_000 }, () => {
    const state = begins(2);
    router.fail = (s) => s.what !== 'in';
    const st = step(state, 2);
    expect(st.unserved).toEqual([]);
    expect(st.roads.map((r) => [r.pick.ordinal, r.to === undefined])).toEqual([[0, false]]);
    expect(st.redraws).toBe(0);
  });
});

describe('what a place reaches is read without the bridges, for these roads take none', () => {
  it('a side of the town from which only a bridge leads to the frame has no place: short, not a pick that fails', { timeout: 120_000 }, () => {
    const { contour } = contourOf(3, 1, 250);
    const made = begins(3, 1, 250);
    const deckOf = made.rg.deckOf.slice();
    for (const e of edgesAt(made, new Set(contour.map((c) => c.edge[1])))) if (made.slice.lattice.graph.weights[e] < Infinity) deckOf[e] = 0;
    const deck = { id: 'deck:hand' } as (typeof made.rg.decks)[number];
    const state: GrowthState = { ...made, rg: { ...made.rg, deckOf, decks: [deck] } };
    const st = step(state, 3);
    expect(st.short).toBe(st.count.n - st.crossings.length);
    expect(st.short).toBeGreaterThan(0);
    expect([st.picks, st.unserved, st.roads]).toEqual([[], [], []]);
  });
});

describe('a later road leaves the map where it comes to it (c-03 S7: `frameEnds`)', () => {
  // Straight on along its last lattice edge, one nearly along the frame, the road ran 392 m (seed 43) and 602 m (47) beside the map's border.
  for (const seed of [43, 47]) it(`seed ${String(seed)}: its end is on the frame, and it runs at most 150 m within 60 m of it`, { timeout: 120_000 }, () => {
    const site = flatFixture(seed, { frameAreaHa: 400, walledHa: 30, rings: { walls: 2, growth: 1.6 } });
    const b = baseRun(site);
    const { roads } = step(growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k }), 2);
    const [xs, ys] = [site.frameRing.map((p) => p.x), site.frameRing.map((p) => p.y)];
    const toEdge = (p: LatticePoint): number => Math.min(p.x - Math.min(...xs), Math.max(...xs) - p.x, p.y - Math.min(...ys), Math.max(...ys) - p.y);
    expect(roads.length).toBeGreaterThan(0);
    for (const r of roads) {
      const back = r.points.slice().reverse();
      expect(toEdge(back[0])).toBe(0);
      let beside = 0;
      for (let i = 0; i + 1 < back.length && toEdge(back[i + 1]) <= 6000; i += 1) beside += dist(back[i], back[i + 1]);
      expect(beside).toBeLessThanOrEqual(15_000);
    }
  });
});
