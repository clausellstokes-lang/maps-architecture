R='/home/user/maps-architecture/plat/packages/layout/test/'
f=R+'districts/outline-towns.test.ts'; s=open(f).read()
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:80]); s=s.replace(x,y)
r("import type { WaterGate } from '../../src/enceinte/types.js';\n","")
r("import { insideRing, ringDist, roleEdges } from","import { insideRing, ringDist, roleEdges, verticesWith } from")
i=s.index("      const trace = state.stages"); j=s.index("      // S5's record keeps")
s=s[:i]+"""      const over = state.stages.filter((s) => s.wall !== null).at(-1)?.gates.filter((g) => g.kind === 'water') ?? [];
      expect(over).toHaveLength(gates);
      const edges = roleEdges(plat, 'wall_gate');
      const keys = (q: readonly LatticePoint[]): string[] => q.map((p) => `${String(p.x)},${String(p.y)}`).sort();
      for (const g of over) {
        const mine = edges.get(g.id) ?? [];
        expect(mine, g.id).toHaveLength(1);
        expect(keys(mine[0])).toEqual(keys(verticesWith(plat, 'gate_end', g.id)));
      }
"""+s[j:]
open(f,'w').write(s)

f=R+'growth/s5ab/later-roads.test.ts'; s=open(f).read()
r("const router: { fail: (s: Search) => boolean; made: Search[]; forks: boolean } = { fail: () => false, made: [], forks: true };","const router: { fail: (s: Search) => boolean; made: Search[]; forks: boolean; steps: boolean } = { fail: () => false, made: [], forks: true, steps: true };")
r("/** `forks` off: no place of a standing road has a price, so that the stage has none to part at. */","/** `forks` off: no place of a standing road has a price, so that the stage has none to part at. `steps` off: it has, and no way leads from them. */")
r("  router.forks = true;\n","  router.forks = true;\n  router.steps = true;\n")
r("vi.mock('../../../src/backbone/route.js'","""vi.mock('../../../src/siting/wide.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/siting/wide.js')>();
  return { ...real, stepsOf: (l: Parameters<typeof real.stepsOf>[0]): number => (router.steps ? real.stepsOf(l) : 0) };
});
vi.mock('../../../src/backbone/route.js'""")
r("  it('a road that stays outside comes to its place by another way than it leaves","""  it('nor by such a place at all where the stage has places to fork at, whatever kept the fork from it: every try has failed, and none was searched (M0-c-04 S20)', { timeout: 120_000 }, () => {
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

  it('a road that stays outside comes to its place by another way than it leaves""")
open(f,'w').write(s)
D=R+'growth/s5ab/'
open(D+'wall-foot.test.ts','w').write('''// No road of the last stage is led past the wall's foot (§4.4 S5b; M0-c-04 S20, LINE 5; Q368): a road that parts out in the open asks the
// 500 m from the frame of its own road alone, and goes to the nearest node of the frame that its way leads to and that stands beside
// no road, where the one at its pick's bearing is shut off. A pick at the wall's foot is no road's place where the stage has places to
// fork at: later-roads.test.ts. Whole towns: wall-foot-towns.test.ts.
import { describe, expect, it } from 'vitest';
import { mainRoadsStep, mainRoadStream, type GrowthStage, type GrowthState, type Lattice } from '../../../src/index.js';
import { nearestReached } from '../../../src/growth/mainRoads.js';
import type { StepFactor } from '../../../src/siting/wide.js';
import { EVERY_50_M, handRoads } from './hand-town.js';
import { ground, nodeAt } from './made.js';
import { segDist } from './support.js';

const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);

describe('the node of the frame a fork is led to (`nearestReached`)', () => {
  const { lattice: l } = ground();
  const rims = l.points.flatMap((_, i) => (l.rim[i] === 1 ? [i] : []));
  const free: StepFactor = () => 1;

  it('is the asked one where the steps lead there; by a river between, the nearest on the bank of the starts', () => {
    const start = nodeAt(l, 20_000, 0);
    const at = nodeAt(l, 250_000, 60_000);
    expect(l.rim[at]).toBe(1);
    expect(nearestReached(l, [start], free, rims, at)).toBe(at);
    // 100 m of river from 1 200 m east of the middle, all along the map.
    const wet = (v: number): boolean => l.points[v].x > 120_000 && l.points[v].x < 130_000;
    const dry: StepFactor = (_e, u, v) => (wet(u) || wet(v) ? Infinity : 1);
    const west = rims.filter((v) => l.points[v].x <= 120_000);
    const got = nearestReached(l, [start], dry, rims, at);
    expect(west).toContain(got);
    expect(dist(l.points[got], l.points[at])).toBe(Math.min(...west.map((v) => dist(l.points[v], l.points[at]))));
    // From either of two starts; from none, or to none, there is no such node.
    expect(nearestReached(l, [start, nodeAt(l, 200_000, 0)], dry, rims, at)).toBe(at);
    expect([nearestReached(l, [], free, rims, at), nearestReached(l, [start], free, [], at)]).toEqual([-1, -1]);
  });

  it('of two as near the lower one, in whatever order they are asked; an edge the lattice itself has shut is no step', () => {
    const at = nodeAt(l, 0, 0);
    const [a, b] = [l.adjacency[6 * at], l.adjacency[6 * at + 3]];
    expect(dist(l.points[a], l.points[at])).toBe(dist(l.points[b], l.points[at]));
    for (const ends of [[a, b], [b, a]]) expect(nearestReached(l, [nodeAt(l, 30_000, 10_000)], free, ends, at)).toBe(Math.min(a, b));
    const shut: Lattice = { ...l, graph: { ...l.graph, weights: l.graph.weights.map(() => Infinity) } };
    expect(nearestReached(shut, [nodeAt(l, 30_000, 10_000)], free, [a, b], at)).toBe(-1);
  });
});

/** The last stage of a hand town, all ground but that within 4 degrees of the bearings `at` steep in the picks' eyes. */
function step(state: GrowthState, ...at: readonly number[]): GrowthStage {
  const { slope, points } = state.slice.lattice;
  points.forEach((p, i) => {
    const deg = (Math.atan2(p.x, p.y) * 180) / Math.PI;
    if (at.every((b) => Math.abs(deg - b) > 4)) slope[i] = 9;
  });
  const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`wall-foot.test: ${m.code} ${m.detail}`);
  return m.value;
}

describe('a town with two main roads by hand', () => {
  it('the 500 m from the frame are asked road by road: one road to the east with places farther in, one to the north with none', { timeout: 60_000 }, () => {
    const { state } = handRoads([[...EVERY_50_M.map((x) => [x, 0] as const), [150_000, 0]], [...EVERY_50_M.filter((y) => y >= 105_000).map((y) => [0, y] as const), [0, 150_000]]], 1_900);
    const { roads, picks } = step(state, 25);
    expect(picks).toHaveLength(1);
    // It parts from the northern road, 450 m or less from the frame, and not from the eastern one far off.
    expect(roads.map((r) => [r.forked, r.from.way])).toEqual([[true, 'way:2']]);
    expect(150_000 - roads[0].from.at.y).toBeLessThanOrEqual(45_000);
    const other = handRoads([[...EVERY_50_M.map((x) => [x, 0] as const), [150_000, 0]], [...EVERY_50_M.filter((y) => y >= 105_000).map((y) => [0, y] as const), [0, 150_000]]], 1_900);
    // And the eastern one keeps to its places farther in, though a nearer one would be the cheaper.
    const east = step(other.state, 86).roads;
    expect(east.map((r) => [r.forked, r.from.way])).toEqual([[true, 'way:1']]);
    expect(150_000 - east[0].from.at.x).toBeGreaterThanOrEqual(50_000);
  });

  it('with the frame at its bearing shut off, the fork goes to the nearest node of the frame it comes to that stands beside no road', { timeout: 60_000 }, () => {
    // All ground north of 1 000 m is shut, as by a river; a road runs west to the frame 20 m south of that.
    const line = [[-60_000, 60_000], [-100_000, 98_000], [-120_000, 98_000], [-150_000, 98_000]] as const;
    const west = [...line.flatMap((p, i) => (i === 0 ? [p] : [0.25, 0.5, 0.75, 1].map((t) => [Math.round(line[i - 1][0] + t * (p[0] - line[i - 1][0])), Math.round(line[i - 1][1] + t * (p[1] - line[i - 1][1]))] as const)))];
    const { state, lines } = handRoads([west], 1_900);
    const { points, graph, rim, spacingCm } = state.slice.lattice;
    for (let u = 0; u < graph.n; u += 1) for (let e = graph.offsets[u]; e < graph.offsets[u + 1]; e += 1) if (points[u].y > 100_000 || points[graph.targets[e]].y > 100_000) graph.weights[e] = Infinity;
    const st = step(state, -8);
    expect(st.picks).toHaveLength(1);
    expect(st.roads.map((r) => r.forked)).toEqual([true]);
    const [road] = st.roads;
    const end = road.points[road.points.length - 1];
    const toLine = (p: { x: number; y: number }): number => Math.min(...lines[0].slice(1).map((q, i) => segDist(p, lines[0][i], q)));
    // Three steps of the lattice off that road, and no more than the next node or two beyond.
    expect(end.x).toBe(-150_000);
    expect(toLine(end)).toBeGreaterThanOrEqual(2 * spacingCm);
    expect(toLine(end)).toBeLessThanOrEqual(6 * spacingCm);
    // Nearer ones there are, beside the road.
    const at = { x: Math.tan((-8 * Math.PI) / 180) * 150_000, y: 150_000 };
    expect(points.filter((p, i) => rim[i] === 1 && p.y <= 100_000 && dist(p, at) < dist(end, at) - spacingCm).length).toBeGreaterThan(1);
  });
});
''')
open(D+'wall-foot-towns.test.ts','w').write('''// No road of the last stage comes back to the last wall away from its gates (§4.4 S5b; M0-c-04 S20, LINE 5; Q368): on seven towns
// of which a road passed 0 to 29 m from the wall at no gate and turned out again, none now comes nearer than 60 m to it farther than
// 80 m from every gate. Made towns: wall-foot.test.ts.
import { describe, expect, it } from 'vitest';
import { RIVER_BLUEPRINT, type BaseBlueprint } from '../../../src/index.js';
import { deriveThroughS5, RELIEF_60 } from './sitefix.js';
import { ringDist } from './support.js';
import { lastWall, stepped, wallGates } from './towns.js';

describe('the last roads and the foot of the last wall', () => {
  const TOWNS: readonly [string, BaseBlueprint, readonly number[]][] = [['relief-60', RELIEF_60, [6, 16]], ['river', RIVER_BLUEPRINT, [6, 21, 28, 39, 43]]];
  for (const [name, bp, seeds] of TOWNS) {
    for (const seed of seeds) {
      it(`${name} CITY ${String(seed)}`, { timeout: 300_000 }, () => {
        const { bugs, growth } = deriveThroughS5({ ...bp, rings: 'drawn' }, seed, 'default');
        if (growth === undefined) throw new Error(`wall-foot-towns.test: ${bugs.join('; ')}`);
        const wall = lastWall(growth);
        const gates = wallGates(growth);
        const last = growth.stages[growth.stages.length - 1];
        expect([bugs, last.walled, last.unserved]).toEqual([[], false, []]);
        expect(last.roads.length).toBeGreaterThanOrEqual(4);
        for (const r of last.roads) {
          const away = stepped(r.points, false, 500).filter((p) => gates.every((g) => Math.hypot(g.x - p.x, g.y - p.y) > 8_000));
          expect(Math.min(...away.map((p) => ringDist(p, wall))), r.way.id).toBeGreaterThanOrEqual(6_000);
        }
      });
    }
  }
});
''')
