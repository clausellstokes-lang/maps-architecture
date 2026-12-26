// M0-e-03's hardening round S9, its pins (choices C-1070; checks/M0-e-03-notes.md, 'Hardening round S9'):
// * LINE 1 (N-s6-6): the mend keeps a sharp corner where the edges of two waters cross; a fold is where the ring runs back over
//   its own way within 37 cm. Only a body that does not stand with its corners loses them, and then its water is named.
// * LINE 2 (N-s6-3): a body that ends at an earlier body's water, its course coming out on land beyond it, has its course ended
//   where it enters that water, and flows to that body.
// The waters by hand run along the axes, so where a course enters one is read off the drawing.
import type { LatticePoint, Ring } from '@plat/kernel';
import type { WaterBody } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { runRivers } from '../../src/hydro/index.js';
import { dropFolds, endedAtWater, mendedRings, mendStep } from '../../src/water/polygons.js';
import { insideRings, runS1, waterPolygons } from '../../src/water/index.js';
import { basin, gully, SMALL } from '../hydro/fixtures.js';
import { terrainFrom } from '../hydro/support.js';
import { areaM2, FRAME_800, held, pts, REACH_800, riverOn, runOn } from './s7.js';
import { ground, pt, siteContext, waterBody } from './support.js';

type Pair = [number, number];
type Height = (x: number, y: number) => number;
/** A bowl: 30 m at the centre, rising 5 % outward. */
const bowl: Height = (x, y) => 30 + 0.05 * (Math.hypot(x, y) / 100);

/** The river from `bearing` with tributaries at the angles given from it, traced on `height`, through S1; the rings of its bodies. */
function family(height: Height, bearing: number, offs: number[], seed: number, coarse: boolean, mouth: 'none' | 'estuary' = 'none') {
  const terrain = terrainFrom(SMALL, height);
  const ctx = siteContext(seed);
  const at = (d: number): { inflowBearingCdeg: number } => ({ inflowBearingCdeg: ((bearing + d + 360) % 360) * 100 });
  const w = runRivers({ size: SMALL, site: { river: { ...at(0), tributaries: offs.map(at), mouth } } }, terrain, { bodies: [], bridges: [] }, ctx, coarse ? { hydroCoarsen: true } : {});
  if (!w.ok) throw new Error(w.detail);
  const carved = (): number[][] => [terrain.heightCm, terrain.flowDir, terrain.flowAccum].map((a) => Array.from(a));
  const before = carved();
  const { plat, kernel } = ground(FRAME_800);
  const { out, failed } = held({ r: runS1({ terrain, water: w.value.water, kernel, mouth }, ctx), plat });
  expect(failed).toEqual([]);
  // the ground is as S1 (3) carved it
  expect(carved()).toEqual(before);
  const p = waterPolygons(w.value.water.bodies, REACH_800, { mouth });
  if (!p.ok) throw new Error(p.detail);
  const area = (id: string): number => Math.round(areaM2(p.value.reaches.filter((r) => r.body.id === id).flatMap((r) => r.parts.flatMap((q) => q.rings))));
  const why = (id: string): string[] => out.report.fallbacks.filter((f) => f.id === id).map((f) => f.why);
  return { bodies: w.value.water.bodies, out, area, why };
}
const T0 = 'water:tributary:0';
const T1 = 'water:tributary:1';
const T2 = 'water:tributary:2';

describe('LINE 1 (N-s6-6): a corner is no fold', () => {
  // two waters 40 m apart, and a part 10 m wide that crosses the land between them at an angle
  const shores = [pts([[-40_000, -2000], [40_000, -2000], [40_000, 0], [-40_000, 0]]), pts([[-40_000, 4000], [40_000, 4000], [40_000, 6000], [-40_000, 6000]])];
  const crossing = (deg: number): Ring => {
    const dx = Math.round(4000 / Math.tan((deg * Math.PI) / 180));
    const w = Math.round(1000 / Math.sin((deg * Math.PI) / 180));
    return pts([[0, 0], [w, 0], [w + dx, 4000], [dx, 4000]]);
  };

  it.each([[20], [25], [29], [31]])('by hand: a part that crosses the shores of two waters at %i° keeps every vertex', (deg) => {
    expect(mendStep([crossing(deg)], REACH_800, shores)).toEqual({ rings: [crossing(deg)], how: [], left: null });
  });

  it('by hand: the ring runs back over its own way within 37 cm, inclusive, as far as the shorter edge runs, on whichever side that is', () => {
    const back = (gap: number): Ring => pts([[-500, 0], [5000, 0], [1000, gap], [1000, 9000], [-500, 9000]]);
    const mirror = (r: Ring): Ring => r.map((q) => pt(-q.x, q.y)).reverse();
    for (const of of [(r: Ring): Ring => r, mirror]) {
      expect(dropFolds(of(back(37)), REACH_800)).toEqual(of(back(37)).filter((q) => Math.abs(q.x) !== 5000));
      expect(dropFolds(of(back(38)), REACH_800)).toEqual(of(back(38)));
    }
  });

  it('by hand: of the water a ring loses with its corners, what lay in a fold is not counted', () => {
    // from the far shore down to a tip on the near one and 40 m back, 30 cm off its way: 36 m²; the corner there is 1 817 m²
    const ring = pts([[-6000, 4000], [18_000, 0], [14_000, 697], [14_000, 4000], [5000, 4000]]);
    expect(mendStep([ring], REACH_800, shores)).toEqual({ rings: [ring.filter((q) => q.x !== 18_000)], how: ['a fold along the shore dropped'], left: null });
    expect(mendStep([ring], REACH_800, shores, true).how).toEqual(['a fold along the shore dropped', 'corners of 1817 m² in all from (-6000, 4000) cut off']);
  });

  /** A box 40 cm beside the sharp corner of a part that crosses at 20°. */
  const beside = [crossing(20), pts([[-1040, 0], [-40, 0], [-40, 3500], [-1040, 3500]])];
  const chain = { pts: pts([[11_500, 3500], [-500, 3000], [-500, -1000]]), half: [500, 500, 500] };
  const frame = [pts([[-80_000, -80_000], [80_000, -80_000], [80_000, 80_000], [-80_000, 80_000]])];
  it.each([['not clear (near-touch)', 'the whole body'], ['not clear (rings meet)', 'its parts']])('by hand, refused `%s`: where %s cannot stand with the corner it stands without, the corners\' water and the first of them named', (cause) => {
    expect(mendStep(beside, REACH_800, shores).left).toBe('rings meet');
    const m = mendedRings([{ rings: beside, cause }], chain, frame, REACH_800, shores);
    // the first of its two sharp corners, half of the part; a triangle loses no more
    const [, b, , d] = crossing(20);
    expect(m).toEqual({ rings: [[b, expect.anything(), d], beside[1]], how: ['a fold along the shore dropped', 'corners of 585 m² in all from (0, 0) cut off'], warnings: [] });
  });

  it.each([
    ['`basin`, river from 40°, three tributaries, coarse cells, seed 3: the third', basin, 40, [90, -90, 180], 3, true, T2, 17_529],
    ['a bowl, river from 200°, two tributaries, coarse cells, seed 2: the second', bowl, 200, [90, -90], 2, true, T1, 2046],
  ] as const)('%s keeps the corners where it crosses the others', (_n, height, bearing, offs, seed, coarse, id, m2) => {
    const r = family(height, bearing, [...offs], seed, coarse);
    expect(r.out.report.dropped).toEqual([]);
    expect(r.area(id)).toBe(m2);
    expect(r.why(id).join()).not.toContain('corners of');
  });

  it('`basin`, river from 80°, three tributaries, coarse cells, seed 1: the third ended in dry land for want of a corner the mend cut off; it stands (the pin of round S6, re-made)', () => {
    const r = family(basin, 80, [90, -90, 180], 1, true);
    expect(r.out.report.dropped).toEqual([]);
    expect(r.area(T2)).toBe(11_971);
  });

  it('a bowl, river from 120°, three tributaries, seed 1: the third does not stand with its corners; it stands as before, and what it lacks is named', () => {
    const r = family(bowl, 120, [90, -90, 180], 1, false);
    expect(r.out.report.dropped).toEqual([]);
    expect(r.area(T2)).toBe(18_223);
    expect(r.why(T2)[1]).toContain('corners of 82 m² in all from (-24163, -63395) cut off');
  });

  it('the same, coarse cells, seed 2: the whole body short of its corners goes before its parts, of which one of 2 995 m² would be left out', () => {
    const r = family(bowl, 120, [90, -90, 180], 2, true);
    expect(r.area(T2)).toBe(17_312);
    expect(r.why(T2)[1]).not.toContain('left out');
  });
});

/** The river along y = 0, its banks at y = 1 000 and −1 000. */
const river = riverOn([[-80_000, 0], [80_000, 0]], 2000);
const trib = (n: number, course: readonly Pair[], widths: number | readonly number[] = 600, extra: Partial<WaterBody> = { flowTo: 'water:river:0' }): WaterBody => waterBody(`water:tributary:${String(n)}`, 'tributary', course.map(([x, y]) => pt(x, y)), widths, extra);
/** The bodies as the polygons leave them, by their id. */
function made(bodies: readonly WaterBody[], slowOnly = false): (id: string) => { body: WaterBody; rings: LatticePoint[][] } {
  const p = waterPolygons(bodies, REACH_800, { slowOnly });
  if (!p.ok) throw new Error(p.detail);
  expect(p.value.dropped).toEqual([]);
  const reaches = p.value.reaches;
  return (id) => {
    const r = reaches.find((q) => q.body.id === id);
    if (r === undefined) throw new Error(id);
    return { body: r.body, rings: r.parts.flatMap((q) => q.rings) };
  };
}

describe('LINE 2 (N-s6-3): the course of a body that ends at an earlier body\'s water', () => {
  const controls = [{ ordinal: 0, at: pt(0, 30_000) }, { ordinal: 3, at: pt(0, 10_000) }, { ordinal: 4, at: pt(0, -1500) }];
  const over = trib(0, [[0, 30_000], [0, 11_000], [0, -1500]], [600, 600, 800], { controls, nextControl: 5, flowTo: 'water:river:0' });
  it('by hand: a course that crosses the river and comes out 5 m beyond ends a centimetre inside the near bank, its width there between its neighbours\', the knots beyond it gone, the next ordinal kept', () => {
    // 10 001 of the last segment's 12 500 cm
    expect(made([river, over])(T0).body).toEqual({ ...over, course: [pt(0, 30_000), pt(0, 11_000), pt(0, 999)], widthProfile: Int32Array.from([600, 600, 760]), controls: controls.slice(0, 2), nextControl: 5 });
  });

  it('by hand: on the kernel\'s rings alone the same body has water beyond the river too, and its course ends in it: it comes back as it was', () => {
    const m = made([river, over], true)(T0);
    expect(insideRings(m.rings, pt(0, -1400))).toBe(true);
    expect(m.body).toBe(over);
  });

  it('by hand: a mouth is no such end: a course that ends in the river\'s water, or with it at the arena\'s edge, comes back as it was; one that ends on the far bank\'s line is cut', () => {
    for (const course of [[[0, 30_000], [0, -900]], [[0, 30_000], [0, -999]], [[60_000, 30_000], [75_000, 500], [80_000, 500]]] as Pair[][]) {
      const t = trib(0, course, 600, {});
      expect(made([river, t])(T0).body).toBe(t);
    }
    expect(made([river, trib(0, [[0, 30_000], [0, -1000]])])(T0).body.course).toEqual([pt(0, 30_000), pt(0, 999)]);
  });

  it('by hand: water on both sides of an earlier body, the last of it beyond: the course is not ended there; one that comes out 7 m beyond the brook ends at the brook and flows to it, where the river was named', () => {
    const brook = trib(0, [[-60_000, 15_000], [60_000, 15_000], [60_000, 0]]);
    const t = trib(1, [[0, 40_000], [0, -500]], 600, {});
    const m = made([river, brook, t]);
    expect([20_000, 5000].map((y) => insideRings(m(T1).rings, pt(0, y)))).toEqual([true, true]);
    expect(m(T1).body).toBe(t);
    const beyond = trib(1, [[0, 40_000], [0, 14_000]], 600, { flowTo: 'water:river:0' });
    expect(made([river, brook, beyond])(T1).body).toMatchObject({ course: [pt(0, 40_000), pt(0, 15_299)], flowTo: T0 });
  });

  it('by hand: a metre of land before the earlier water, inclusive, is an end at it; more is none, and a body with no water along its course has none', () => {
    const box = (x: number, y: number, w: number, h: number): Ring => pts([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    const water = [{ body: river, parts: [{ rings: [box(-40_000, -1000, 80_000, 2000)], seeds: [] }] }];
    const t = trib(0, [[0, 30_000], [0, -3000]], 600, {});
    // the last point in the box stands a centimetre in and the first in the river one in: 98 cm of land are 100 along the course
    const end = (y: number): unknown => endedAtWater(t, [box(-300, y, 600, 29_000 - y)], water, REACH_800).course?.at(-1);
    expect([end(1000), end(1098), end(1099)]).toEqual([pt(0, 999), pt(0, 999), pt(0, -3000)]);
    expect(endedAtWater(t, [box(5000, 2000, 600, 5000)], water, REACH_800)).toBe(t);
    // the last 5 cm of the course, past its last whole metre, in water of its own: it ends there
    const past = trib(0, [[0, 30_000], [0, -3010]], 600, {});
    expect(endedAtWater(past, [box(-300, 1000, 600, 28_000), box(-300, -4000, 600, 995)], water, REACH_800)).toBe(past);
  });

  it('by hand: a later body joins the course that stands, not the stretch cut off', () => {
    const first = trib(0, [[0, 30_000], [0, -3000]]);
    const second = trib(1, [[30_000, -20_000], [800, -3000]], 600, { flowTo: T0 });
    const m = made([river, first, second]);
    expect(m(T0).body.course).toEqual([pt(0, 30_000), pt(0, 999)]);
    // the nearest course is the river's, north of its end; the lost end lay west of it
    expect([pt(800, -1500), pt(300, -3200)].map((q) => insideRings(m(T1).rings, q))).toEqual([true, false]);
    // and its record says so: it was traced to the first tributary, whose water ends on the other bank
    expect(m(T1).body.flowTo).toBe('water:river:0');
  });

  it('by hand: a mouth that crosses or ends on the line two earlier bodies share is no end on land', () => {
    const box = (x: number, y: number, w: number, h: number): Ring => pts([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    const at = (body: WaterBody, r: Ring) => ({ body, parts: [{ rings: [r], seeds: [] }] });
    const water = [at(river, box(-40_000, -1000, 40_000, 2000)), at(waterBody('water:estuary:0', 'estuary', [pt(0, 0), pt(40_000, 0)], [2000, 2000], {}), box(0, -1000, 40_000, 2000))];
    for (const course of [[[-5001, 30_000], [-5001, 0], [5000, 0]], [[-5050, 30_000], [-5050, 0], [5000, 0]], [[-5000, 30_000], [-5000, 0], [0, 0]]] as Pair[][]) {
      const t = trib(0, course, 600, {});
      expect(endedAtWater(t, [box(course[0][0] - 300, 1000, 600, 28_000)], water, REACH_800)).toBe(t);
    }
  });

  it('LINE 1, by hand: across a brook and into the river at 9°, the whole tributary short of its corners would keep 271 m²; its parts with them, 10 836 m², stand', () => {
    const brook = trib(0, [[-79_999, 12_322], [70_000, 2122], [70_000, 0]], 500);
    const m = made([river, brook, trib(1, [[-18_037, 12_222], [60_000, 2089], [60_000, 0]], 1700)]);
    expect(Math.round(areaM2(m(T1).rings))).toBe(10_836);
  });

  it('by hand, through S1: the output holds the body so ended, every hard row holding', () => {
    const { out, failed } = held(runOn([river, trib(0, [[0, 30_000], [0, -3000]])]));
    expect(failed).toEqual([]);
    expect(out.water.bodies[1]).toMatchObject({ id: T0, course: [pt(0, 30_000), pt(0, 999)], flowTo: 'water:river:0' });
  });

  it('a bowl, river from 240°, three tributaries, coarse cells, seed 2: the third ends at the second\'s water, 354 m of its course over land beyond gone, and no land drains to it from there', () => {
    const r = family(bowl, 240, [90, -90, 180], 2, true);
    const was = r.bodies[3].course ?? [];
    const now = r.out.water.bodies[3];
    const course = now.course ?? [];
    expect([r.bodies[3].flowTo, now.id, now.flowTo]).toEqual([undefined, T2, T1]);
    expect(course.slice(0, -1)).toEqual(was.slice(0, course.length - 1));
    expect(now.widthProfile).toHaveLength(course.length);
    expect(course.at(-1)).toEqual(pt(13_960, -67_075));
    // the point on its bank by its end that the land beyond drained to
    const ofIt = r.out.terrain.outfalls.filter((o) => o.water === T2).map((o) => [o.at.x, o.at.y]);
    expect(ofIt.length).toBeGreaterThan(0);
    expect(ofIt).not.toContainEqual([14_460, -67_081]);
  });

  it('`gully`, river from 0°, three tributaries, coarse cells, seed 1, an estuary: the third crosses the estuary and comes out 3 m beyond: it flows to the estuary, whose water it is, where the river was named', () => {
    const r = family(gully, 0, [90, -90, 180], 1, true, 'estuary');
    expect(r.bodies[3].flowTo).toBe('water:river:0');
    const now = r.out.water.bodies.find((b) => b.id === T2);
    expect(now?.flowTo).toBe('water:estuary:0');
    expect(now?.course?.at(-1)).toEqual(pt(7518, -77_962));
  });

  it('`basin`, river from 160°, three tributaries, coarse cells, seed 3: the dry bed beyond the third\'s end drains to the second, two bank points of it in place of one of the third', () => {
    const r = family(basin, 160, [90, -90, 180], 3, true);
    const at = r.out.terrain.outfalls.map((o) => [o.water, o.at.x, o.at.y]);
    expect(at).not.toContainEqual([T2, 70_645, -56_462]);
    for (const q of [[T1, 70_706, -66_754], [T1, 71_355, -61_830]]) expect(at).toContainEqual(q);
  });
});
