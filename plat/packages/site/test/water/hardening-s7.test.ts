// M0-e-03's hardening round S7 (lane build/M0-e-03-fix-s7; queue rows Q248, Q249; mouths.test.ts holds its LINE 4,
// N-s5c-4): what it pins here —
//
// * LINE 1 (Q248's cause): two segments parallel up to rounding have no crossing. The offset lines of two parallel
//   stretches of a course are parallel only up to rounding; `segCross` read them as crossing at the first one's start,
//   however far apart they lay, and the fast ring was cut there: it was refused, or it lost water.
// * LINE 2 (Q248): a jog — three neighbouring vertices of a bank whose outer two stand under 60 cm apart — or a neck — a
//   strip of land under 60 cm between two limbs of a bend — no longer refuses a lawful river on the kernel's ring: the jog's
//   middle vertex goes, the neck is cut through, and the mend is reported.
// * LINE 3 (Q249): a water tip under 1° between a bank and the arena's edge is cut off square, 1 m deep, so the river's
//   face has a middle line (§3.8's contract for `spine`).
// * LINE 5: the vertices the kernel's clip leaves beside the arena's edge are moved onto it, so the clean does not drop
//   them with the water behind them.
//
// Each step has a pin on rings given by hand, which holds whatever engine makes the kernel's rings. The pins that go
// through the kernel's own engine (the jog slices, the omega courses, the grazing river taken slow) read what that engine
// leaves today: hardening round S6 (its LINE 6) re-recorded them after the kernel's one engine (C-0660).
import { readFileSync } from 'node:fs';
import { err, skeleton, type Kernel, type LatticePoint, type Ring } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { cleanRing, clearRing, isSimple, segCross } from '../../src/water/offset.js';
import { chainOf, dropJogs, edgeRings, fastRings, mendedRings, mendStep, provedOnEdge, provedRings, simplifyChain, squareTips, tipsCut } from '../../src/water/polygons.js';
import { waterPolygons, type Reach, type WaterReach } from '../../src/water/index.js';
import { pt, SMALL_ARENA } from './support.js';
import { areaM2, held, kernelRings, omega, pts, REACH_800, riverOn, runOn, sideEdges, through, turned, widthsOf } from './s7.js';

const fixture = (name: string): unknown => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
type Pair = [number, number];

/** The CITY frame's arena reach (the census towns' and the tip slices'). */
const CITY: Reach = { x: 400_000, y: 400_000 };

/** The polygons of one river: its rings, its `fallbacks` texts, its drop's reason. */
function polygonsOf(b: ReturnType<typeof riverOn>, reach: Reach, slowOnly = false): { rings: LatticePoint[][]; whys: string[]; dropped: string[] } {
  const p = waterPolygons([b], reach, { slowOnly });
  if (!p.ok) throw new Error(p.detail);
  return { rings: p.value.reaches.flatMap((r: WaterReach) => r.parts.flatMap((q) => q.rings)), whys: p.value.fallbacks.map((f) => f.why), dropped: p.value.dropped.map((d) => d.reason) };
}

/** The fast ring of a lone river, before the tips are cut. */
function fastOf(b: ReturnType<typeof riverOn>, reach: Reach): Ring[] | string {
  const chain = chainOf(b, reach, []);
  if (chain === null) throw new Error('no chain');
  return fastRings(b, simplifyChain(chain.pts, chain.half), chain, [b], reach, []);
}

/** The jog's mend and the neck's, as a body's second entry names them. */
const JOG = "mended on the kernel's rings: a jog of the bank dropped";
const NECK = "mended on the kernel's rings: a neck of land cut through";

describe('LINE 1: two segments parallel up to rounding have no crossing (Q248\'s cause)', () => {
  it('two segments 8 m apart, parallel but for the rounding of their coordinates, have none; the same two exactly parallel have none', () => {
    const len = Math.hypot(30_000, 7000);
    const n = { x: -7000 / len, y: 30_000 / len };
    let rounded = 0;
    for (const [h, k, x, y] of [[500, 1300, 251_000, -183_000], [501, 1303, -317_000, 90_500], [777, 1577, 123_457, -98_765], [1000 / 3, 1100, -251_000, 183_000]]) {
      const off = (g: number): { x: number; y: number }[] => [{ x: x + n.x * g, y: y + n.y * g }, { x: x + 30_000 + n.x * g, y: y + 7000 + n.y * g }];
      const [a, b] = off(h);
      const [c, d] = off(k);
      const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
      if (den !== 0) rounded += 1;
      expect(Math.abs(den)).toBeLessThan(1e-3);
      expect(segCross(a, b, c, d)).toBeNull();
    }
    // not vacuous: rounding left a determinant that is not 0
    expect(rounded).toBeGreaterThan(0);
    expect(segCross({ x: 0, y: 0 }, { x: 1000, y: 0 }, { x: 0, y: 300 }, { x: 1000, y: 300 })).toBeNull();
  });

  it('a true crossing at a very small angle is still found: two 20 cm segments 0.06° apart, their determinant 0.4', () => {
    const x = segCross({ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 0, y: -0.01 }, { x: 20, y: 0.01 });
    expect(x?.t).toBeCloseTo(0.5, 12);
    expect(x?.at.x).toBeCloseTo(10, 9);
    expect(x?.at.y).toBeCloseTo(0, 9);
  });

  it('a river back along itself in a slanted direction, 3 m of open land between its limbs: one fast ring without a hole and no fallback, its area the course\'s times the width', () => {
    // two limbs along (30 000, 7 000), 13 m apart between their middles; the river is 10 m wide
    const len = Math.hypot(30_000, 7000);
    const u = { x: 30_000 / len, y: 7000 / len };
    const course: Pair[] = [[-20_000, -9000], [0, 0], [30_000, 7000], [30_000 + 3000 * u.x - 650 * u.y, 7000 + 3000 * u.y + 650 * u.x], [30_000 - 1300 * u.y, 7000 + 1300 * u.x], [-1300 * u.y, 1300 * u.x], [-20_000, 12_000]];
    const p = polygonsOf(riverOn(course, 1000), REACH_800);
    expect(p.whys).toEqual([]);
    expect(p.rings).toHaveLength(1);
    let length = 0;
    for (let i = 1; i < course.length; i += 1) length += Math.hypot(course[i][0] - course[i - 1][0], course[i][1] - course[i - 1][1]);
    // the two round ends add a disc of 5 m radius, a bend a few square metres; the cut ring held under half of it
    expect(Math.abs(areaM2(p.rings) / ((length * 1000) / 10_000 + 78.5) - 1)).toBeLessThan(0.01);
  });

  const courses = fixture('s7-courses.json') as Record<string, { course: Pair[]; widths: Pair[] }>;

  it('relief-3000 `default` 980, one of the four towns refused at S1: its river\'s fast ring stands, no fallback', () => {
    const c = courses['relief-3000 default 980'];
    const p = polygonsOf(riverOn(c.course, Array.from(widthsOf(c.widths))), CITY);
    expect(p.whys).toEqual([]);
    expect(p.dropped).toEqual([]);
    expect(Math.round(areaM2(p.rings))).toBe(99_040);
  });

  it('relief-3000 `coarse` 947: the fast ring keeps the 13 000 m² of water that a false crossing cut away', () => {
    const c = courses['relief-3000 coarse 947'];
    const p = polygonsOf(riverOn(c.course, Array.from(widthsOf(c.widths))), CITY);
    expect(p.whys).toEqual([]);
    // 95 740 m² before; the course times its width is 110 239 m²
    expect(Math.round(areaM2(p.rings))).toBe(108_729);
  });

  it('a ring that folds back on itself, or runs twice along one line, is not simple; a course that runs twice along one stretch stands on the kernel\'s ring', () => {
    expect(isSimple(pts([[0, 0], [1000, 0], [500, 0], [500, 900]]))).toBe(false);
    expect(isSimple(pts([[0, 0], [1000, 0], [1000, 500], [1500, 500], [1500, 0], [700, 0], [700, -800], [0, -800]]))).toBe(false);
    const p = polygonsOf(riverOn([[0, 0], [30_000, 0], [30_000, 9000], [15_000, 9000], [15_000, 0], [45_000, 0]], 1000), REACH_800);
    expect(p.whys).toEqual(['hole outside']);
    expect(p.dropped).toEqual([]);
    expect(p.rings).toHaveLength(2);
  });
});

describe('LINE 2: a jog of the bank (Q248)', () => {
  const slices = fixture('jog-slices.json') as Record<string, { course: Pair[]; widths: number[] }>;
  const rings = fixture('jog-rings.json') as Record<string, { refused: Pair[]; dropped: Pair }>;

  // re-recorded in round S6 on the kernel's one engine (C-0660): 980 keeps its jog; 411 had none left, and has one again at
  // 3 263 cm of width for 3 286
  it.each(['980', '411'])('the slice of town %s, on the kernel\'s ring only: the body stands on the refused ring less the jog\'s one vertex, the mend reported after the fast ring\'s cause', (town) => {
    const p = polygonsOf(riverOn(slices[town].course, slices[town].widths), REACH_800, true);
    expect(p.dropped).toEqual([]);
    expect(p.whys).toEqual(['slow only', JOG]);
    const { refused, dropped } = rings[town];
    expect(p.rings).toEqual([pts(refused.filter((q) => q[0] !== dropped[0] || q[1] !== dropped[1]))]);
  });

  it.each(['980', '411'])('by hand, town %s\'s refused ring as a literal: refused `near-touch` by the proofs, and by `mendStep` one vertex less and clear', (town) => {
    const { refused, dropped } = rings[town];
    const ring = pts(refused);
    expect(provedRings([ring], REACH_800, [])).toBe('not clear (near-touch)');
    const m = mendStep([ring], REACH_800, []);
    expect(m.left).toBeNull();
    expect(m.how).toEqual(['a jog of the bank dropped']);
    expect(m.rings).toEqual([ring.filter((q) => q.x !== dropped[0] || q.y !== dropped[1])]);
    expect(clearRing(m.rings[0])).toBe(true);
  });

  it('a vertex on the arena\'s edge is never the one dropped: a river that touches the edge at one vertex between two 50 cm apart stays refused', () => {
    const X = REACH_800.x;
    const ring = pts([[0, -9000], [X - 40, -9000], [X - 40, 0], [X, 25], [X - 40, 50], [X - 40, 9000], [0, 9000]]);
    const m = mendStep([ring], REACH_800, []);
    expect(m.rings).toEqual([ring]);
    expect(m.left).toBe('near-touch');
    // the same nub off the edge goes
    const inland = ring.map((q) => pt(q.x - 1000, q.y));
    expect(mendStep([inland], REACH_800, [])).toEqual({ rings: [inland.filter((_, i) => i !== 3)], how: ['a jog of the bank dropped'], left: null });
  });

  it('a jog is measured as `clearRing` measures: neighbours 59 cm apart lose the vertex between them, neighbours 61 cm apart keep it', () => {
    const nub = (gap: number): LatticePoint[] => pts([[0, -9000], [5000, -9000], [5000, 0], [5030, Math.floor(gap / 2)], [5000, gap], [5000, 9000], [0, 9000]]);
    expect(dropJogs(nub(59), () => false)).toHaveLength(6);
    expect(dropJogs(nub(61), () => false)).toEqual(nub(61));
    expect([clearRing(nub(59)), clearRing(nub(61))]).toEqual([false, true]);
  });
});

describe('LINE 2: a neck of land under 60 cm (Q248)', () => {
  it.each([
    [500, 46],
    [1200, 40],
    [2400, 52],
  ])('half-width %i cm, %i cm of land between the limbs: S1 commits the river cut through its neck — one hole of the loop\'s land, three land components — and reports the mend', (half, land) => {
    const { out, failed } = held(runOn([riverOn(through(omega(land, half)), 2 * half)]));
    expect(failed).toEqual([]);
    expect(out.report.dropped).toEqual([]);
    expect(out.report.retried).toBe(false);
    expect(out.report.fallbacks.map((f) => [f.id, f.why])).toEqual([['water:river:0', 'near-touch'], ['water:river:0', NECK]]);
    expect(out.land).toHaveLength(3);
    // the body's own course, widths and record stand
    const b = riverOn(through(omega(land, half)), 2 * half);
    expect(out.water.bodies[0].course).toEqual(b.course);
    expect(out.water.bodies[0].widthProfile).toEqual(b.widthProfile);
    const p = polygonsOf(b, REACH_800);
    expect(p.rings).toHaveLength(2);
    // the islet: a disc of the loop's radius less the half-width, within 2 % (24 chords, the mouth's corner)
    expect(Math.abs(-areaM2([p.rings[1]]) / ((Math.PI * (9000 - half) ** 2) / 10_000) - 1)).toBeLessThan(0.02);
  });

  it('70 cm of land is not cut: one ring without a hole, the fast ring\'s bytes, no fallback; on the kernel\'s ring the same shape, nothing mended', () => {
    const b = riverOn(through(omega(70, 1200)), 2400);
    const p = polygonsOf(b, REACH_800);
    expect(p.whys).toEqual([]);
    expect(p.rings).toHaveLength(1);
    expect(p.rings).toEqual(fastOf(b, REACH_800));
    const slow = polygonsOf(b, REACH_800, true);
    expect(slow.whys).toEqual(['slow only']);
    expect(slow.rings).toHaveLength(1);
  });

  it('two bends on one river, 40 cm of land in the first neck and 70 cm in the second: the first is cut, the second is left', () => {
    const p = polygonsOf(riverOn(through(omega(40, 1200, -30_000), omega(70, 1200, 30_000)), 2400), REACH_800);
    expect(p.whys).toEqual(['near-touch', NECK]);
    expect(p.rings).toHaveLength(2);
    // the one hole lies in the first bend
    expect(Math.max(...p.rings[1].map((q) => q.x))).toBeLessThan(0);
  });

  it('a mended river whose batch the kernel refuses is refused with the fast ring\'s cause alone: the mend\'s text never enters the stage\'s detail', () => {
    const planted = 'role consistency: (shore, water:river:0) branches (planted)';
    // as the kernel refuses a shore that branches: at the commit, the chain named in `refused` (the plant re-made in round S6,
    // whose stage reads the field and no text)
    const refuse = (k: Kernel): Kernel => ({ ...k, tx: ((spec: Parameters<Kernel['tx']>[0], fn?: Parameters<Kernel['tx']>[1]) => {
      let shore = false;
      const r = k.tx(spec, fn === undefined ? undefined : (o) => {
        const made = fn(o);
        shore = made.ok && o.plat.version === 1;
        return shore ? err('E_INVARIANT', planted) : made;
      });
      return shore ? { ok: false, code: 'E_INVARIANT', detail: planted, refused: { role: 'shore', entity: 'water:river:0', ordinal: 0 } } : r;
    }) as Kernel['tx'] });
    const { r } = runOn([riverOn(through(omega(40, 1200)), 2400)], { refuse });
    if (r.ok) throw new Error('committed');
    expect(r.code).toBe('E_INVARIANT');
    expect(r.detail).toContain("S1 water: the river's ring was refused on the kernel's polygons (the fast ring: near-touch); no further rung — ");
    expect(r.detail).toContain(planted);
    expect(r.detail).not.toContain('mended');
  });

  it('a ring refused for another cause never enters the rung: rings that meet keep today\'s text', () => {
    // a river 4 m wide round a 40 m square, then across the square's middle 50 cm wide: the two islets lie 50 cm apart. Made
    // in round S6: round S7's loop river reads `near-touch` since the kernel's one engine (C-0660). A ring that is not
    // simple keeps its text too, for a first body: hardening-s6.test.ts, LINE 5, by hand
    const course: Pair[] = [[-30_000, 0], [0, 0], [4000, 0], [4000, 4000], [0, 4000], [0, 0], [2000, 0], [2000, 4000]];
    const p = polygonsOf(riverOn(course, [400, 400, 400, 400, 400, 400, 50, 50]), REACH_800);
    expect(p.dropped).toEqual(['refused']);
    expect(p.whys).toEqual(["hole outside; the kernel's ring: not clear (rings meet)"]);
  });
});

describe('LINE 2: the causes the rung answers', () => {
  it('by hand: rings refused `rings meet` are not mended, though dropping a hole\'s jog would part them; the same jog on the outer ring, refused `near-touch`, is', () => {
    const { x: X, y: Y } = REACH_800;
    const frame = [pts([[-X, -Y], [X, -Y], [X, Y], [-X, Y]])];
    const simple = { pts: pts([[-X, 0], [X, 0]]), half: [500, 500] };
    const square = pts([[0, 0], [20_000, 0], [20_000, 20_000], [0, 20_000]]);
    // a hole 80 cm from the square's south side but for a nub of three vertices, 50 cm across, that stands 45 cm from it
    const hole = pts([[5000, 80], [5000, 9000], [9000, 9000], [9000, 80], [7050, 80], [7025, 45], [7000, 80]]);
    const meet = provedRings([square, hole], REACH_800, []);
    expect(meet).toBe('not clear (rings meet)');
    expect(mendStep([square, hole], REACH_800, []).left).toBeNull();
    expect(mendedRings([{ rings: [square, hole], cause: String(meet) }], simple, frame, REACH_800, [])).toBeNull();
    const nub = pts([[0, 0], [7000, 0], [7025, 35], [7050, 0], [20_000, 0], [20_000, 20_000], [0, 20_000]]);
    const near = provedRings([nub], REACH_800, []);
    expect(near).toBe('not clear (near-touch)');
    expect(mendedRings([{ rings: [nub], cause: String(near) }], simple, frame, REACH_800, [])).toEqual({ rings: [nub.filter((q) => q.y !== 35)], how: ['a jog of the bank dropped'], warnings: [] });
  });
});

/** The arena corners' four sides and both directions of a ring: each a map of the plane onto itself that keeps the arena. */
const TURNS: [string, (q: Pair) => Pair][] = [
  ['the west side', ([x, y]) => [x, y]],
  ['mirrored in x, the east side', ([x, y]) => [-x, y]],
  ['mirrored in y, the west side from the other end', ([x, y]) => [x, -y]],
  ['turned, the south side', ([x, y]) => [y, x]],
  ['turned and mirrored in y, the north side', ([x, y]) => [y, -x]],
];

describe('LINE 3: a water tip under 1° against the arena\'s edge (Q249)', () => {
  const tips = fixture('tip-slices.json') as Record<string, { course: Pair[]; widths: number[] }>;
  const spine = (rings: readonly Ring[]): string => {
    const s = skeleton(rings, 'spine');
    if (!s.ok) return s.code;
    return s.value.kind === 'downgrade' ? JSON.stringify(s.value.cause) : s.value.kind;
  };

  it.each(['relief-60 default 708', 'relief-60 default 126'])('%s: the ring with its tip has no middle line (`sharpCorner`), the river\'s ring has one, and only the tip is gone', (id) => {
    const b = riverOn(tips[id].course, tips[id].widths);
    const fast = fastOf(b, CITY);
    if (typeof fast === 'string') throw new Error(fast);
    expect(spine(fast)).toContain('"refusal":"sharpCorner"');
    const p = polygonsOf(b, CITY);
    expect(p.whys).toEqual([]);
    expect(spine(p.rings)).toBe('skeleton');
    const lost = areaM2(fast) - areaM2(p.rings);
    expect(lost).toBeGreaterThan(30);
    expect(lost).toBeLessThan(50);
  });

  it.each(['relief-3000 default 251', 'relief-60 default 298'])('%s: a tip of 1.16° or 1.18° is lawful and keeps every byte', (id) => {
    const b = riverOn(tips[id].course, tips[id].widths);
    expect(polygonsOf(b, CITY).rings).toEqual(fastOf(b, CITY));
  });

  /** A river 10 m wide that enters the west side at 0.57° and runs beside it for 100 m before it turns away. */
  const X = REACH_800.x;
  const graze: Pair[] = [[-X, 0], [-X + 100, 10_000], [-X + 10_000, 20_000], [0, 30_000], [20_000, -10_000], [X, -12_000]];

  it.each(TURNS.flatMap(([name, turn]) => [[`${name}, at its inlet`, turn, false], [`${name}, at its outlet`, turn, true]] as [string, (q: Pair) => Pair, boolean][]))('a river that grazes the edge, %s: one cut, 1 m deep and square to the edge; S1 commits it, and the edge under the old tip carries no shore', (_name, turn, reversed) => {
    const course = graze.map(turn);
    const b = riverOn(reversed ? course.reverse() : course, 1000);
    const fast = fastOf(b, REACH_800);
    if (typeof fast === 'string') throw new Error(fast);
    const p = polygonsOf(b, REACH_800);
    expect(p.whys).toEqual([]);
    const ring = p.rings[0];
    const onEdge = (q: { x: number; y: number }): boolean => Math.abs(q.x) === REACH_800.x || Math.abs(q.y) === REACH_800.y;
    const inFast = new Set(fast[0].map((q) => `${String(q.x)},${String(q.y)}`));
    const fresh = ring.filter((q) => !inFast.has(`${String(q.x)},${String(q.y)}`));
    // the two new vertices: one on the edge, one 100 cm in, square to it; the tip's vertex gone
    expect(fresh).toHaveLength(2);
    const foot = fresh.filter(onEdge)[0];
    const inside = fresh.filter((q) => !onEdge(q))[0];
    expect(Math.abs(foot.x - inside.x) + Math.abs(foot.y - inside.y)).toBe(100);
    expect(foot.x === inside.x || foot.y === inside.y).toBe(true);
    // no vertex stands near the edge without lying on it
    for (const q of ring) if (!onEdge(q)) expect(Math.min(REACH_800.x - Math.abs(q.x), REACH_800.y - Math.abs(q.y))).toBeGreaterThanOrEqual(60);
    const run = runOn([b]);
    const { failed } = held(run);
    expect(failed).toEqual([]);
    // the tip: the fast ring's edge vertex the cut took away
    const kept = new Set(ring.map((q) => `${String(q.x)},${String(q.y)}`));
    const tip = fast[0].filter((q) => onEdge(q) && !kept.has(`${String(q.x)},${String(q.y)}`));
    expect(tip).toHaveLength(1);
    const mid = { x: (tip[0].x + foot.x) / 2, y: (tip[0].y + foot.y) / 2 };
    const under = sideEdges(run.plat, REACH_800).filter(({ a, b: c }) => Math.min(a[0], c[0]) <= mid.x && mid.x <= Math.max(a[0], c[0]) && Math.min(a[1], c[1]) <= mid.y && mid.y <= Math.max(a[1], c[1]));
    expect(under.map((e) => e.roles)).toEqual([['margin']]);
  });

  it('by hand: a bank with a vertex 99, 100 or 101 cm deep is cut at the same place within a lattice step, the vertex exactly at the depth gone with the tip', () => {
    const { REACH } = SMALL_ARENA;
    const E = -REACH.x;
    const ring = (d: number): LatticePoint[] => pts([[E, 20_000], [E, -20_000], [-30_000, -20_000], [-30_000, 0], [E + d, 10_000]]);
    // 100 cm deep at y = 10 000 exactly: that vertex is the cut's inner one, once
    expect(turned(squareTips(ring(100), REACH))).toEqual(pts([[E, -20_000], [-30_000, -20_000], [-30_000, 0], [E + 100, 10_000], [E, 10_000]]));
    // 99 cm: the depth is reached on the next side, 1 cm on; 101 cm: on the tip's own side, at 20 000 − 10 000 · 100/101
    const lengths = [99, 101].map((d) => {
      const cut = squareTips(ring(d), REACH);
      const foot = cut.filter((q) => q.x === E && q.y > 0);
      expect(foot).toHaveLength(1);
      expect(cut).toContainEqual(pt(E + 100, foot[0].y));
      return [cut.length, foot[0].y];
    });
    expect(lengths).toEqual([[5, 9999], [6, 10_099]]);
    // the ring the other way round is cut at the same place
    expect(turned(squareTips(ring(101).reverse(), REACH))).toEqual(turned(squareTips(ring(101), REACH).slice().reverse()));
  });

  it('by hand: a corner over 1° stays, the ring returned as it came; so does a tip whose stretch on the edge is too short for the cut', () => {
    const { REACH } = SMALL_ARENA;
    const E = -REACH.x;
    // 200 cm over 10 000: 1.15°
    const blunt = pts([[E, 20_000], [E, -20_000], [-30_000, -20_000], [-30_000, 0], [E + 200, 10_000]]);
    expect(squareTips(blunt, REACH)).toBe(blunt);
    // the bank is 1 m deep at y = 10 198, and the river leaves the edge at 10 120
    const short = pts([[E, 20_000], [E, 10_120], [E + 300, 9000], [-30_000, 9000], [-30_000, 10_000], [E + 101, 10_100]]);
    expect(squareTips(short, REACH)).toBe(short);
  });

  it('by hand: where the cut ring fails the proofs, the uncut rings stand — the cut\'s inner vertex would lie 59.5 cm from a side of the bank two vertices on', () => {
    const { REACH } = SMALL_ARENA;
    const E = -REACH.x;
    const step = pts([[E, 20_000], [E, -20_000], [-30_000, -20_000], [-30_000, 9000], [E + 145, 9975], [E + 125, 9998], [E + 60, 10_040]]);
    expect([isSimple(step), clearRing(step)]).toEqual([true, true]);
    const cut = squareTips(step, REACH);
    expect(cut).toContainEqual(pt(E + 100, 10_014));
    expect(clearRing(cut)).toBe(false);
    const rings = [step];
    expect(tipsCut(rings, REACH, [])).toBe(rings);
    // the same tip on a straight bank is cut
    const plain = pts([[E, 20_000], [E, -20_000], [-30_000, -20_000], [-30_000, 0], [E + 101, 10_000]]);
    expect(tipsCut([plain], REACH, [])).toEqual([squareTips(plain, REACH)]);
  });
});

describe('LINE 5: the kernel\'s clip leaves its vertices beside the arena\'s edge', () => {
  /** A river 10 m wide that enters the west side at a slope of 0.0125. */
  const X = REACH_800.x;
  const entering: Pair[] = [[-X, -20_000], [-X + 500, 20_000], [-60_000, 40_000], [0, 40_000], [X, 30_000]];

  it('a river entering at a slope of 0.0125, on the kernel\'s ring only: the kept water is the clip\'s within 1 %, S1 commits it, and it holds the edge at its inlet', () => {
    const b = riverOn(entering, 1000);
    const clip = kernelRings(b, REACH_800);
    const p = polygonsOf(b, REACH_800, true);
    // 16 833 of 20 735 m² were kept when the clean dropped the tip; the clip is 20 854 m² since the kernel's one engine (C-0660;
    // re-recorded in round S6)
    expect(Math.round(areaM2(clip))).toBe(20_854);
    expect(Math.abs(areaM2(p.rings) / areaM2(clip) - 1)).toBeLessThan(0.01);
    const run = runOn([b]);
    const { out, failed } = held(run);
    // its fast ring is refused `near the edge`, so the stage takes the kernel's
    expect(out.report.fallbacks.map((f) => f.why)).toEqual(['near the edge']);
    expect(failed).toEqual([]);
    const inlet = sideEdges(run.plat, REACH_800).filter((e) => e.a[0] === -X && e.b[0] === -X && e.roles.includes('shore'));
    expect(inlet.length).toBeGreaterThan(0);
    for (const e of inlet) expect(e.roles).toEqual(['margin', 'shore']);
  });

  it.each(TURNS)('by hand, %s: a vertex 26 cm inside the edge and one 26 cm outside it are moved onto it, square to it; one 45 cm from it stays', (_name, turn) => {
    const E = -REACH_800.x;
    const made = [[E + 26, 0], [E - 26, -5000], [-60_000, -5000], [-60_000, 3000], [E + 45, 3000]] as Pair[];
    const want = [[E, 0], [E, -5000], [-60_000, -5000], [-60_000, 3000], [E + 45, 3000]] as Pair[];
    expect(edgeRings([pts(made.map(turn))], REACH_800)).toEqual([pts(want.map(turn))]);
  });

  it('by hand: two vertices moved onto one point are one; rings with no vertex near the edge come back as they were', () => {
    const E = -REACH_800.x;
    expect(edgeRings([pts([[E + 26, 0], [E, 0], [E, -5000], [-60_000, -5000], [-60_000, 0]])], REACH_800)).toEqual([pts([[E, 0], [E, -5000], [-60_000, -5000], [-60_000, 0]])]);
    const inland = [pts([[E + 38, 0], [E + 38, -5000], [-60_000, -5000]])];
    expect(edgeRings(inland, REACH_800)).toBe(inland);
  });

  it('a river that crosses the edge squarely, on the kernel\'s ring only, is the clean of the kernel\'s ring, byte for byte', () => {
    const b = riverOn([[-X, -20_000], [-20_000, -20_000], [20_000, 15_000], [X, 15_000]], 1500);
    expect(polygonsOf(b, REACH_800, true).rings).toEqual(provedRings(kernelRings(b, REACH_800), REACH_800, []));
  });

  it('the step never makes a refusal: a ring that folds back along the edge once its vertex is on it stands as the overlay left it (the shape of relief-3000 `default` 854)', () => {
    const E = -REACH_800.x;
    // the vertex 30 cm inside lies 10 cm back from the edge stretch's end: on the edge it would fold the ring
    const made = pts([[E, 1000], [E, -5000], [-60_000, -5000], [-60_000, 1000], [E + 30, 990]]);
    expect(provedRings(edgeRings([made], REACH_800), REACH_800, [])).toBe('not clear (not simple)');
    const p = provedOnEdge([made], REACH_800, []);
    if (!('rings' in p)) throw new Error('refused');
    expect(p.rings).toEqual([cleanRing(made, (q) => Math.abs(q.x) === REACH_800.x)]);
    expect(p.rings).toEqual(provedRings([made], REACH_800, []));
  });
});
