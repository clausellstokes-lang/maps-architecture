// A ribbon: the last, unwalled stage of a town with a wall takes its land along the main roads that leave that wall, not in a
// collar round it (M0-c-04 hardening round S10, lines 3 and 4; §4.4 S5a *Boundary*, S5b, the stage regimes' `a`). On made ground —
// a lattice without jitter, the walled land a disc, one road or two along a row of the lattice, a river with a bridge — the shape
// and the place of the land; on whole flat towns how near it lies to the roads; and the count of its main roads, read off the
// edge before it whatever the ribbon's own outline is.
import { describe, expect, it } from 'vitest';
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import { buildLattice, flatFixture, growthStart, mainRoadsStep, mainRoadStream, runS5, traceStep, type FlatFixtureOptions, type GrowthState, type Lattice, type Site } from '../../../src/index.js';
import { HA_CM2, landOf, ribbonField, stageBoundary, withPins, type StageBoundary } from '../../../src/growth/boundary.js';
import { mainRoadCount } from '../../../src/growth/mainRoads.js';
import { drawRings } from '../../../src/fixtures/flat.js';
import { siteCosts } from '../../../src/siting/lattice.js';
import type { Field } from '../../../src/siting/types.js';
import { EVEN_GROUND, tablesWith } from '../../siting/support.js';
import { ribbonOf } from './checks.js';
import { area, baseRun, grow, GROUND, P, regimesWith, roleEdges, segDist } from './support.js';

const EVEN_ROWS = tablesWith({ ...EVEN_GROUND, 'lattice/route/jitterM': 0 });
/** The radius of a walled town of 220 ha (cm). */
const WALLED_CM = 83_700;

/** Made ground: the town a disc about the origin; a river of `wideCm` from `fromCm` east of it, bridged at `deckY`. */
interface Ground {
  readonly lattice: Lattice;
  readonly town: Uint8Array;
  readonly beyondCm: number;
}
function ground(river?: { readonly fromCm: number; readonly wideCm: number; readonly deckY: number }): Ground {
  let water: Site['water'] | undefined;
  if (river !== undefined) {
    const [x0, x1] = [river.fromCm, river.fromCm + river.wideCm];
    water = { faces: [[P(x0, -240_000), P(x1, -240_000), P(x1, 240_000), P(x0, 240_000)]], decks: [{ id: 'bridge:1', a: P(x0, river.deckY), b: P(x1, river.deckY) }] };
  }
  const site = flatFixture(1, { tables: EVEN_ROWS, ...(water === undefined ? {} : { water }) });
  const lattice = buildLattice(site, siteCosts(site, []));
  const town = Uint8Array.from(lattice.points, (p, i) => (Math.hypot(p.x, p.y) <= WALLED_CM && lattice.water[i] === 0 ? 1 : 0));
  return { lattice, town, beyondCm: river === undefined ? 0 : river.fromCm + river.wideCm };
}

function nodeAt(l: Lattice, x: number, y: number): number {
  let best = 0;
  l.points.forEach((p, i) => {
    if (Math.hypot(p.x - x, p.y - y) < Math.hypot(l.points[best].x - x, l.points[best].y - y)) best = i;
  });
  return best;
}

/** From `from`, `steps` steps in the lattice's directions in turn (0 east, 1 north-east, 2 north-west), or to the map's edge. */
function walk(l: Lattice, from: number, dirs: readonly number[], steps = Infinity): number[] {
  const out = [from];
  for (let i = 0; i < steps; i += 1) {
    const v = l.adjacency[6 * out[out.length - 1] + dirs[i % dirs.length]];
    if (v === -1) break;
    out.push(v);
  }
  return out;
}

/** The land of `ha` beside the town along `roads`, `a` the ratio, and its nodes. */
function ribbonLaid(g: Ground, roads: readonly (readonly number[])[], ha: number, a = 4): { b: StageBoundary; own: LatticePoint[]; hectares: number } {
  const T: Field = { lattice: g.lattice, T: new Float64Array(g.lattice.points.length), road: new Uint8Array(g.lattice.graph.targets.length), a: 1.3 };
  const field = ribbonField(T, g.town, roads.map((nodes) => ({ nodes })), a);
  expect([...field.T]).toEqual([...ribbonOf(g.lattice, g.town, roads.map((nodes) => ({ nodes })), a)]);
  expect(field.a).toBe(a);
  const b = stageBoundary(field, 2, { stagesHa: [landOf(T, g.town) / HA_CM2, ha] }, { enclosure: g.town, spanReachCm: 15_000 });
  const own = g.lattice.points.filter((_p, i) => b.set.selected[i] === 1 && g.town[i] !== 1 && g.lattice.water[i] === 0 && g.lattice.interior[i] === 1);
  return { b, own, hectares: (own.length * g.lattice.cellAreaCm2) / HA_CM2 };
}

/** The ribbon's length along its road, from the gate's last inside node, and its half width (cm), the road along the row through the origin. */
function shapeOf(g: Ground, road: readonly number[], own: readonly LatticePoint[]): { length: number; half: number } {
  const at = road.map((v) => g.lattice.points[v]);
  const gate = at.filter((_p, i) => g.town[road[i]] === 1).at(-1) ?? P(0, 0);
  return { length: Math.max(...own.map((p) => p.x)) - gate.x, half: Math.max(...own.map((p) => Math.abs(p.y - gate.y))) };
}

describe('the land along one gate road on even ground', () => {
  it('is a wedge along it, 4.6 to 5.2 times as long as half its width at a = 4, and nothing lies along the wall beyond it', { timeout: 60_000 }, () => {
    const g = ground();
    const road = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]);
    for (const ha of [5, 15, 30]) {
      const { b, own, hectares } = ribbonLaid(g, [road], ha);
      const { length, half } = shapeOf(g, road, own);
      expect(length / half, `${String(ha)} ha`).toBeGreaterThanOrEqual(4.6);
      expect(length / half, `${String(ha)} ha`).toBeLessThanOrEqual(5.2);
      expect(Math.abs(hectares - ha)).toBeLessThanOrEqual(g.lattice.cellAreaCm2 / HA_CM2 + 0.1);
      expect(Math.abs(b.landCm2 - b.askedCm2)).toBeLessThanOrEqual(5 * g.lattice.cellAreaCm2);
      expect([b.capped, b.set.rings]).toEqual([false, 1]);
    }
  });

  it('is half a hexagon round the gate at a = 1: no more than 1.3 times as long as half its width', { timeout: 60_000 }, () => {
    const g = ground();
    const road = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]);
    for (const ha of [5, 15, 30]) {
      const { length, half } = shapeOf(g, road, ribbonLaid(g, [road], ha, 1).own);
      expect(length / half).toBeGreaterThanOrEqual(1.1);
      expect(length / half).toBeLessThanOrEqual(1.3);
    }
  });

  it('two gate roads 200 m apart share one ribbon', { timeout: 60_000 }, () => {
    const g = ground();
    const [south, north] = [-9_500, 10_500].map((y) => walk(g.lattice, nodeAt(g.lattice, 0, y), [0]));
    const { b, own } = ribbonLaid(g, [south, north], 30);
    expect(b.set.rings).toBe(1);
    // Between the roads there is no gap for the first 400 m.
    const between = g.lattice.points.filter((p, i) => g.town[i] !== 1 && Math.abs(p.y) < 9_000 && p.x > 0 && p.x < WALLED_CM + 40_000);
    expect(between.length).toBeGreaterThan(50);
    for (const p of between) expect(own).toContain(p);
  });

  it('where no road leaves the town there is no land, and the stage folds', { timeout: 60_000 }, () => {
    const g = ground();
    const within = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0], 10);
    for (const roads of [[], [within]]) {
      const { b, own } = ribbonLaid(g, roads, 5);
      expect([own.length, b.addedCm2, b.capped, b.folded]).toEqual([0, 0, true, true]);
    }
  });

  it('a road that leaves twice has land at both places', { timeout: 60_000 }, () => {
    const g = ground();
    const road = walk(g.lattice, nodeAt(g.lattice, -200_000, 0), [0]);
    const { own } = ribbonLaid(g, [road], 20);
    expect(own.filter((p) => p.x > 0).length).toBeGreaterThan(own.length / 3);
    expect(own.filter((p) => p.x < 0).length).toBeGreaterThan(own.length / 3);
  });
});

describe('a gate road that takes a bridge right behind its gate', () => {
  for (const wide of [20, 40, 80, 150, 250]) {
    it(`over a river of ${String(wide)} m the land follows it to the far bank, in one ring`, { timeout: 120_000 }, () => {
      for (const quay of [3_000, 0]) {
        const g = ground({ fromCm: WALLED_CM + quay, wideCm: wide * 100, deckY: 0 });
        const road = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]);
        const over = (ha: number): number => {
          const { b, own, hectares } = ribbonLaid(g, [road], ha);
          expect(b.set.rings).toBe(1);
          expect(Math.abs(b.landCm2 / HA_CM2 - landOf(b.field, g.town) / HA_CM2 - ha)).toBeLessThanOrEqual(ha > 100 ? 1.1 : 0.3);
          expect(Math.abs(hectares - ha)).toBeLessThanOrEqual(ha > 100 ? 1.1 : 0.3);
          return (own.filter((p) => p.x > g.beyondCm).length * g.lattice.cellAreaCm2) / HA_CM2;
        };
        const [six, twenty, great] = [6, 20, 120].map(over);
        if (quay === 0) for (const [far, ha] of [[six, 6], [twenty, 20], [great, 120]]) expect(far).toBeGreaterThanOrEqual(ha - 0.3);
        else {
          expect(six).toBeGreaterThanOrEqual(4.5);
          expect(twenty).toBeGreaterThanOrEqual(17);
          expect(great).toBeGreaterThanOrEqual(104);
        }
      }
    });
  }

  it('the same bridge with the road on this bank leaves the far bank empty', { timeout: 60_000 }, () => {
    const g = ground({ fromCm: WALLED_CM + 3_000, wideCm: 4_000, deckY: 0 });
    // West out of the town, away from the river.
    const west = walk(g.lattice, nodeAt(g.lattice, 0, 0), [3]);
    const { own } = ribbonLaid(g, [west], 120);
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((p) => p.x > g.beyondCm)).toEqual([]);
    // And one that comes out beside the bridge and goes up the quay without taking it.
    const gate = nodeAt(g.lattice, WALLED_CM + 1_200, 0);
    const quay = [...walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]).filter((v) => g.lattice.points[v].x < g.lattice.points[gate].x), ...walk(g.lattice, gate, [2, 1])];
    const beside = ribbonLaid(g, [quay], 20);
    expect(beside.own.length).toBeGreaterThan(0);
    expect(beside.own.filter((p) => p.x > g.beyondCm)).toEqual([]);
  });

  it('a road that runs 250 m along the quay to its bridge has most of its land over there, and the rest on the quay', { timeout: 60_000 }, () => {
    const g = ground({ fromCm: WALLED_CM + 3_000, wideCm: 4_000, deckY: 25_000 });
    const gate = nodeAt(g.lattice, WALLED_CM + 1_200, 0);
    const inside = walk(g.lattice, nodeAt(g.lattice, 0, 0), [0]).filter((v) => g.lattice.points[v].x < g.lattice.points[gate].x);
    const up = walk(g.lattice, gate, [1, 2]);
    const turn = up.findIndex((v) => g.lattice.points[v].y >= 24_000);
    const { own, hectares } = ribbonLaid(g, [[...inside, ...up.slice(0, turn), ...walk(g.lattice, up[turn], [0])]], 20);
    const far = own.filter((p) => p.x > g.beyondCm).length / own.length;
    expect(hectares * far).toBeGreaterThanOrEqual(13);
    expect(hectares * far).toBeLessThanOrEqual(16.5);
  });
});

/** The stages of a flat town through S5a and S5b. */
function town(seed: number, opts: FlatFixtureOptions = {}): GrowthState {
  return grow(flatFixture(seed, opts)).growth;
}

/** The part of the last stage's land within 100 m of a standing main road. */
function besideRoads(state: GrowthState): number {
  const L = state.slice.lattice;
  const last = state.stages[state.stages.length - 1];
  const inner = state.stages[state.stages.length - 2].boundary?.set.selected ?? new Uint8Array(0);
  const edges = roleEdges(state.kernel.plat(state.key), 'way');
  const roads = state.ways.filter((w) => w.class === 'primary' || w.class === 'through').flatMap((w) => edges.get(w.id) ?? []);
  const own = L.points.filter((_p, i) => last.boundary?.set.selected[i] === 1 && inner[i] !== 1);
  return own.filter((p) => roads.some(([a, b]) => Math.min(a.x, b.x) - 10_000 <= p.x && p.x <= Math.max(a.x, b.x) + 10_000 && Math.min(a.y, b.y) - 10_000 <= p.y && p.y <= Math.max(a.y, b.y) + 10_000 && segDist(p, a, b) <= 10_000)).length / own.length;
}

describe('the last stage of flat towns', () => {
  for (const seed of [1, 7, 101]) {
    it(`CITY ${String(seed)}, its own walls and 30 ha outside: nine tenths of that land within 100 m of a main road`, { timeout: 120_000 }, () => {
      const site = flatFixture(seed);
      const rings = drawRings(site.townKey, site.rungProfile.stageRows);
      const state = town(seed, { rings: { ...rings, outside: 0.12 } });
      expect(state.stages.at(-1)?.boundary?.ribbon).toBe(true);
      expect(besideRoads(state)).toBeGreaterThanOrEqual(0.9);
    });
  }

  it('with one wall it is the second stage, along the gate roads as well, and its boundary says so with other pins too', { timeout: 120_000 }, () => {
    const state = town(2, { rings: { walls: 1, outside: 0.12 } });
    const [, b] = state.stages.map((s) => s.boundary);
    if (b === null) throw new Error('ribbon.test: no second stage');
    expect([state.stages.length, b.ribbon, withPins(b, []).ribbon]).toEqual([2, true, true]);
    expect(besideRoads(state)).toBeGreaterThanOrEqual(0.9);
    // Its field is its own: T stands as S4's roads and this stage's make it, at the first stage's ratio.
    expect([b.source.a, state.field.a]).toEqual([4, 1.3]);
    expect(b.source.T).not.toBe(state.field.T);
  });

  it('where no wall stands before it the stage grows over T, its count and its crossings read on its own edge', { timeout: 120_000 }, () => {
    const b = baseRun(flatFixture(2, { rings: { walls: 1, outside: 0.12 } }));
    const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    state.stages[0].wall = null;
    const T = state.field;
    const m = mainRoadsStep(state, 2, mainRoadStream(b.slice));
    if (!m.ok) throw new Error(m.detail);
    const own = m.value.boundary;
    if (own === null) throw new Error('ribbon.test: no boundary');
    expect(own.source).toBe(T);
    expect('ribbon' in own).toBe(false);
    const picked = stageBoundary(T, 2, b.site.land, { enclosure: b.slice.levelSet.selected, spanReachCm: 15_000 });
    expect(m.value.count).toEqual(mainRoadCount(b.site, 2, picked));
    expect(m.value.count.measure).toBeGreaterThan(mainRoadCount(b.site, 2, state.stages[0].boundary as StageBoundary).measure);
  });
});

describe('how many main roads a ribbon gets (§4.4 S5b)', () => {
  it('is read off the edge before it: the same count and the same crossings at a = 4 and a = 1.3, whose outlines are not the same', { timeout: 240_000 }, () => {
    const at = [4, 1.3].map((a) => {
      const last = town(1, { tables: regimesWith('ribbon', 'a', a) }).stages.at(-1);
      const edge = last?.boundary?.set.outline ?? [];
      return { count: last?.count, crossings: last?.crossings, area: area(edge), length: edge.reduce((s, p, i) => s + Math.hypot(p.x - edge[(i + 1) % edge.length].x, p.y - edge[(i + 1) % edge.length].y), 0) };
    });
    expect(at[1].count).toEqual(at[0].count);
    expect(at[1].crossings).toEqual(at[0].crossings);
    expect(at[0].count?.n).toBe(13);
    // The ribbons' own outline is half as long again: it would ask for a third more roads.
    expect(at[0].length).toBeGreaterThan(1.3 * at[1].length);
  });

  for (const seed of [1, 2, 3, 4]) {
    it(`flat CITY ${String(seed)} with its side streets: the crossings are the last wall's main gates`, { timeout: 120_000 }, () => {
      const b = baseRun(flatFixture(seed));
      const r = runS5({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
      if (!r.ok) throw new Error(r.detail);
      const { stages, ways } = r.value.state;
      const [wall, last] = stages.slice(-2);
      expect(ways.filter((w) => w.class !== 'primary' && w.class !== 'through').length).toBeGreaterThan(20);
      expect(last.crossings.length).toBe(wall.gates.filter((g) => g.kind === 'main').length);
      expect(last.crossings.length).toBe(8);
      expect([12, 13]).toContain(last.count.n);
    });
  }

  it('a street and its road beyond the gate that meet on that edge itself are one crossing', { timeout: 60_000 }, () => {
    // Stage 1's edge taken as a square whose east side passes a road's vertex, where the road becomes another way.
    const b = baseRun(flatFixture(1, { frameAreaHa: 400, walledHa: 30, rings: { walls: 1, outside: 0.12 } }));
    const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const start = Math.max(...b.commit.traced.line.map((p) => p.x)) + 5_000;
    const spec: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 as StageId }, stage: STAGES.S5 as StageId, rederivesFrom: STAGES.S5 as StageId, workLimit: 1_000_000 };
    const y = 1_234;
    const meet = P(start + 3_000, y);
    const lines = { 'way:901': [P(start, y), meet], 'way:902': [meet, P(start + 6_000, y)] };
    const laid = b.k.tx(spec, (o) => {
      const r = b.k.geom.insertChain(o, lines['way:901'], [{ role: 'way', entity: 'way:901' }], 'mandatory', {});
      return r.ok ? b.k.geom.insertChain(o, lines['way:902'], [{ role: 'way', entity: 'way:902' }], 'mandatory', {}) : r;
    });
    expect(laid.ok ? 'ok' : laid.detail).toBe('ok');
    state.ways = [{ ...state.ways[0], id: 'way:901', class: 'primary' }, { ...state.ways[0], id: 'way:902', class: 'through' }];
    const first = state.stages[0].boundary as StageBoundary;
    const s = meet.x;
    state.stages[0].boundary = { ...first, set: { ...first.set, outline: [P(-s, -s), P(s, -s), P(s, s), P(-s, s)] } };
    const m = mainRoadsStep(state, 2, mainRoadStream(b.slice));
    if (!m.ok) throw new Error(m.detail);
    expect(m.value.crossings.map((x) => x.at)).toEqual([meet]);
    expect(m.value.count.measure).toBe(8 * s);
  });

  it('is one a spacing of the boundary handed in, and of the one before it alone where that boundary is a ribbon', () => {
    const site = flatFixture(1);
    const square = (cm: number): StageBoundary => ({ set: { outline: [P(0, 0), P(cm, 0), P(cm, cm), P(0, cm)] } }) as unknown as StageBoundary;
    const [own, before] = [square(90_000), square(45_000)];
    expect(mainRoadCount(site, 3, own, before)).toMatchObject({ n: 8, measure: 360_000 });
    expect(mainRoadCount(site, 3, { ...own, ribbon: true }, before)).toMatchObject({ n: 4, measure: 180_000 });
  });

  it('two walls: the trace of the second and S3\'s first field are not touched by the ribbon', { timeout: 120_000 }, () => {
    const b = baseRun(flatFixture(3));
    const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const stream = mainRoadStream(b.slice);
    for (const r of [mainRoadsStep(state, 2, stream), traceStep(state, 2)]) expect(r.ok).toBe(true);
    const T = state.field;
    const kept = [...T.T];
    expect(mainRoadsStep(state, 3, stream).ok).toBe(true);
    expect([...T.T]).toEqual(kept);
    expect(state.stages[1].boundary?.source).not.toBe(state.stages[2].boundary?.source);
  });
});
