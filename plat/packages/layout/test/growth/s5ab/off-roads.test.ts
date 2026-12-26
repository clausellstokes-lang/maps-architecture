// A later wall's road that would run beside a standing main road takes other ground, where that is not too dear (M0-c-04 S17, LINE 1;
// §4.4 S5b; Q369). Side by side is within 130 m of standing main roads for more than 400 m in all, beyond the edge, 60 m about a point the
// two share left out. Such a road is laid once more, the ground within three lattice steps of a standing road three times as dear, and
// stands so where it is then clear of them at up to 1.5 times its plain way's cost; off the foot of the wall first. On a town by hand
// whose land is open along given strips; the measure itself on lines alone. The named towns: beside-towns-*.test.ts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MainRoad } from '../../../src/index.js';
import { sideRunOf } from '../../../src/growth/mainRoads.js';
import { costAlong } from '../../../src/siting/wide.js';
import { besideM, off, runM, segsOf, stoodBefore } from './beside.js';
import { gateTown, type GateTown, type Strip } from './hand-town.js';
import { P, ringDist } from './support.js';

/** The plain ways out as S4's router found them, by their nodes. */
const plain: number[][] = [];
afterEach(() => {
  plain.length = 0;
});
vi.mock('../../../src/backbone/route.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/backbone/route.js')>();
  return {
    ...real,
    routeLadder: (...a: Parameters<typeof real.routeLadder>): ReturnType<typeof real.routeLadder> => {
      const r = real.routeLadder(...a);
      if (a[3].route?.endsWith('/out') === true && r.ok && r.value !== null) plain.push([...r.value.nodes]);
      return r;
    },
  };
});

type P2 = readonly [number, number];
/** Every 100 m from `from` to `to` along the row `y` (cm). */
const row = (from: number, to: number, y: number): P2[] => Array.from({ length: Math.round((to - from) / 10_000) + 1 }, (_, i): P2 => [from + i * 10_000, y]);
/** The town's road leaves to the south-east, comes up beside the gate's way 140 m from it and runs due east to the frame, 30 m south of the gate. */
const LEAVES: readonly P2[] = [[18_500, -18_500], [20_500, -20_500]];
const EAST: readonly P2[] = [...LEAVES, [40_000, -40_000], [45_000, -3_000], ...row(50_000, 150_000, -3_000)];
const GATE: P2 = [31_300, 0];
/** The land due east of the gate, the road in it: 80 m wide, all of its nodes at the frame beside that road. */
const VALLEY: Strip = { line: [[29_000, 1_000], [150_000, 1_000]], halfCm: 4_000 };
/** Other ground: it parts from the valley 300 m from the gate and runs 300 m to the north of it. */
const other = (cost: number): Strip => ({ line: [[62_000, 0], [64_000, 30_000], [150_000, 30_000]], halfCm: 4_000, cost });
const town = (roads: Parameters<typeof gateTown>[0], strips: readonly Strip[] | null, gates: readonly P2[] = [GATE], junctions: readonly P2[] = []): GateTown => gateTown(roads, gates, strips, { walls: 2, junctions });

/** The one road of the stage, how long it runs beside the others, and its cost beyond the gate as a share of its plain way's. */
function laid(t: GateTown): { r: MainRoad; run: number; share: number; dear: number } {
  const st = t.step();
  expect([st.walled, st.unserved, st.roads.length]).toEqual([true, [], 1]);
  const [r] = st.roads;
  const l = t.state.slice.lattice;
  const others = stoodBefore(t.state, st, r);
  const out = r.nodes.slice(r.nodes.indexOf(r.pick.edge[1]));
  const own = costAlong(l, plain[plain.length - 1]);
  // And with the nodes within 75 m of a standing road three times as dear.
  let dear = 0;
  for (let i = 1; i < out.length; i += 1) dear += costAlong(l, [out[i - 1], out[i]]) * (besideM([l.points[out[i]], l.points[out[i]]].map((p, k) => ({ x: p.x + k, y: p.y })), others, [], 6_000) > 0 ? 3 : 1);
  return { r, run: runM(r, others), share: costAlong(l, out) / own, dear: dear / own };
}

describe('the measure (`sideRunOf`)', () => {
  const beside = [[P(0, 0), P(100_000, 0)]] as const;
  const line = (m: number, y = 12_900): ReturnType<typeof P>[] => [P(0, y), P(m * 100, y), P(m * 100, 90_000)];
  it('more than 400 m within 130 m: 390 m are not, 410 m are, nor any length 131 m off', () => {
    expect(sideRunOf(line(385), 0, beside, [])).toBeNull();
    const run = sideRunOf(line(410), 0, beside, []);
    expect(run?.cm).toBeGreaterThan(40_900);
    expect(run?.cm).toBeLessThan(41_900);
    expect(run?.at.every((p) => p.y <= 13_000)).toBe(true);
    expect(sideRunOf(line(900, 13_100), 0, beside, [])).toBeNull();
  });
  it('two stretches count together, against one road or two; the 60 m about a shared point do not, nor what lies before the vertex asked', () => {
    const twice = [P(0, 10_000), P(21_000, 10_000), P(21_000, 60_000), P(60_000, 60_000), P(60_000, 10_000), P(81_000, 10_000)];
    expect(sideRunOf(twice, 0, beside, [])?.cm).toBeGreaterThan(42_000);
    expect(sideRunOf(twice, 0, [[P(0, 0), P(30_000, 0)], [P(50_000, 0), P(90_000, 0)]], [])?.cm).toBeGreaterThan(42_000);
    expect(sideRunOf(twice, 0, [beside[0]], [twice[0], twice[5]])).toBeNull();
    expect(sideRunOf(twice, 2, beside, [])).toBeNull();
    const out = [P(0, 0), P(0, 5_000), P(43_000, 5_000)];
    expect(sideRunOf(out, 0, beside, [])).not.toBeNull();
    expect(sideRunOf(out, 0, beside, [out[0]])?.cm).toBeUndefined();
  });
  it('short sides count for their own length', () => {
    const steps = Array.from({ length: 401 }, (_, i) => P(i * 98, 5_000));
    expect(sideRunOf(steps, 0, beside, [])).toBeNull();
    expect(sideRunOf([...steps, P(40_300, 5_000)], 0, beside, [])?.cm).toBeCloseTo(40_300, 6);
  });
});

describe('a later wall\'s road whose bearing leads it beside a standing one', () => {
  it('takes other ground at 1.4 times its plain way\'s cost: clear of that road within 400 m, to a node of the frame beside none; with the factor that way would cost over 1.5 times', { timeout: 60_000 }, () => {
    // The valley so narrow that the way to the other ground lies on the dear ground all along.
    const { r, run, share, dear } = laid(town([EAST], [{ line: [[29_000, -500], [150_000, -500]], halfCm: 2_700 }, other(1.25)]));
    expect(r.to).toBeUndefined();
    expect(r.points[r.points.length - 1].x).toBe(150_000);
    expect(r.points[r.points.length - 1].y).toBeGreaterThan(20_000);
    expect(run).toBeGreaterThan(200);
    expect(run).toBeLessThanOrEqual(400);
    expect(share).toBeGreaterThan(1.35);
    expect(share).toBeLessThanOrEqual(1.5);
    expect(dear).toBeGreaterThan(1.5);
  });

  it('leaves its gate the short way though a standing road passes 60 m from that: the ground within three steps of the gate\'s outside node is not dear', { timeout: 60_000 }, () => {
    const by: readonly P2[] = [...LEAVES, [34_000, -34_000], [33_000, -6_000], ...row(40_000, 150_000, -6_000)];
    // Two ways to the other ground: along the valley for 70 m, and one a third longer that leaves the gate to the north at once.
    const north: Strip = { line: [[32_800, 0], [33_500, 6_000], [40_500, 2_600]], halfCm: 2_000 };
    const out: Strip = { line: [[40_500, 500], [41_500, 2_600], [60_000, 20_000], [150_000, 20_000]], halfCm: 2_400 };
    const t = town([by], [{ line: [[29_000, -1_000], [150_000, -1_000]], halfCm: 2_000 }, north, out]);
    const { r } = laid(t);
    expect(r.to).toBeUndefined();
    const first = r.nodes.slice(r.nodes.indexOf(r.pick.edge[1])).map((v) => t.state.slice.lattice.points[v]).filter((p) => p.x < 38_500);
    expect(first.length).toBeGreaterThan(1);
    expect(Math.max(...first.map((p) => p.y))).toBeLessThan(2_500);
  });

  it('and not at 1.6 times: it ends on the standing road then', { timeout: 60_000 }, () => {
    const near = laid(town([EAST], [VALLEY, other(1.3)])).r;
    const t = town([EAST], [VALLEY, other(1.56)]);
    const own = laid(t);
    const l = t.state.slice.lattice;
    const share = costAlong(l, near.nodes.slice(near.nodes.indexOf(near.pick.edge[1]))) / costAlong(l, plain[plain.length - 1]);
    expect(share).toBeGreaterThan(1.55);
    expect(share).toBeLessThan(1.65);
    expect(own.r.to?.way).toBe('way:1');
  });

  it('with the valley alone open, as between two waters, there is none: it ends on the standing road', { timeout: 60_000 }, () => {
    expect(laid(town([EAST], [VALLEY])).r.to?.way).toBe('way:1');
  });

  it('on open ground too: three steps off the road is not 130 m, so that the dear ground alone frees no road from a straight one', { timeout: 60_000 }, () => {
    expect(laid(town([EAST], null)).r.to?.way).toBe('way:1');
  });

  // The standing road comes up to 120 m from the gate's bearing, runs beside it for so long and turns away again.
  const visit = (long: number): readonly P2[] => [...LEAVES, [40_000, -60_000], [70_000, -60_000], [70_000, -12_000], [70_000 + long, -12_000], [70_000 + long, -60_000], [70_000 + long, -150_000]];
  it('within 130 m for 390 m its plain way stands, to the point; for 410 m it is laid anew', { timeout: 60_000 }, () => {
    const far = laid(town([[...LEAVES, [40_000, -60_000], [70_000, -60_000], [70_000, -150_000]]], null)).r;
    const stands = laid(town([visit(28_300)], null));
    expect(stands.run).toBeGreaterThan(380);
    expect(stands.run).toBeLessThan(400);
    expect([stands.r.nodes, stands.r.points]).toEqual([far.nodes, far.points]);
    // Its way inside the edge ran beside that road for over 20 m more.
    const gate = stands.r.points.findIndex((p) => off(p, stands.r.pick.at) === 0);
    expect(besideM(stands.r.points.slice(0, gate + 1), segsOf(visit(28_300).map(([x, y]) => ({ x, y }))), [stands.r.points[0]])).toBeGreaterThan(20);
    const anew = town([visit(30_700)], null);
    const others = segsOf(visit(30_700).map(([x, y]) => ({ x, y })));
    const was = besideM(far.points.slice(gate), others, [far.points[0]]);
    expect(was).toBeGreaterThan(402);
    expect(was).toBeLessThan(420);
    expect(laid(anew).r.points).not.toEqual(far.points);
  });
});

describe('the order of the two preferences', () => {
  // By the foot of the wall for 140 m, then to the other ground: cheaper, though the foot costs three times its own beyond 80 m from the gate.
  const at = (deg: number, cm: number): P2 => [Math.round(cm * Math.cos((deg * Math.PI) / 180)), Math.round(cm * Math.sin((deg * Math.PI) / 180))];
  const foot: Strip = { line: [[31_300, 0], ...[0, 5, 10, 15, 20, 25].map((d) => at(d, 33_300)), [48_000, 20_000], [150_000, 20_000]], halfCm: 2_100 };
  const clear = (cost: number): Strip => ({ line: [[62_000, 0], [64_000, 20_000], [150_000, 20_000]], halfCm: 2_400, cost });
  const inFoot = (t: GateTown, r: MainRoad): number => r.nodes.map((v) => t.state.slice.lattice.points[v]).filter((p) => off(p, r.pick.at) >= 8_000 && ringDist(p, t.edge) < 4_500).length;

  it('other ground off the foot of the wall at 1.4 times goes before some along it at 1.2', { timeout: 60_000 }, () => {
    const t = town([EAST], [VALLEY, clear(1.4), foot]);
    const { r, share } = laid(t);
    expect([r.to, inFoot(t, r)]).toEqual([undefined, 0]);
    expect(share).toBeGreaterThan(1.3);
    expect(share).toBeLessThanOrEqual(1.5);
  });

  it('and where the valley\'s road admits none to end on it, the ground along the foot is taken', { timeout: 60_000 }, () => {
    // The standing road's one vertex in the valley is a junction already.
    const t = town([[...LEAVES, [40_000, -40_000], [45_000, -3_000], [150_000, -3_000]]], [VALLEY, foot], [GATE], [[0, 3]]);
    const { r, share } = laid(t);
    expect(r.to).toBeUndefined();
    expect(inFoot(t, r)).toBeGreaterThan(0);
    expect(share).toBeLessThan(1.35);
  });
});

describe('the roads of the same stage', () => {
  it('are standing ones: of two gates 110 m apart that share one valley the second\'s road ends on the first\'s', { timeout: 60_000 }, () => {
    const away: readonly P2[] = [...LEAVES, [40_000, -60_000], [70_000, -60_000], [70_000, -150_000]];
    const wide: Strip = { line: [[29_000, 4_000], [150_000, 4_000]], halfCm: 9_000 };
    const st = town([away], [wide], [GATE, [29_200, 11_300]]).step();
    expect(st.roads.length).toBe(2);
    expect([st.roads[0].to, st.roads[1].to?.way]).toEqual([undefined, st.roads[0].way.id]);
  });
});
