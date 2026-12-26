// M0-c-02 hardening round S18, LINE 1 (Q365, C-0900; §4.4 S5a *Trace* and *Water and the waterfront*): a wall crosses a river by the short
// way. No crossing of a course is longer than 1.5 times the river's width at it (our own choice of a number); up to it the wall keeps dry,
// off the bank. The made sites are squares beside a straight river that runs nearly along their east side; the stored walls are those
// of the towns the round's trial found with such a crossing (`fixtures/edge-*.json`, LONG in courses.ts). The spikes are in spike.test.ts.
import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { layCourse, type Course, type CourseInput } from '../../src/enceinte/course.js';
import { distToRing, segD2 } from '../../src/enceinte/plane.js';
import { riverWidth, SLANT_RATIO, squareCrossing } from '../../src/enceinte/water.js';
import { apart, DEG, gap, input, isCrossing, laid, LONG, made, nudged, over60, point, same, sidesOf, slant, square, stored, turnsOf, west, type Pt, type Stored, type Street } from './courses.js';
import { depthOf, P } from './support.js';

vi.setConfig({ testTimeout: 120_000 });

type Ring = LatticePoint[];
/** A straight river `wide` m wide through (400, 0), `deg` degrees off the square's east side, a corner of its banks every 25 m. */
function riverAt(wide: number, deg: number): Ring {
  const c = Math.sin(deg * DEG);
  const s = Math.cos(deg * DEG);
  const bank = (side: 1 | -1): Ring => Array.from({ length: 121 }, (_, i) => -1500 + 25 * i).map((t) => point(100 * (400 + t * c + side * (wide / 2) * s), 100 * (t * s - side * (wide / 2) * c)));
  return [...bank(1), ...bank(-1).reverse()];
}
/** The square with that river, a street through (400, 300) unless others are given, and one through the west side. */
const beside = (ring: Ring, more: Partial<CourseInput> = {}, streets: readonly Street[] = [slant(400, 300, 0)]): CourseInput =>
  made(400, 150, [...streets, west(400)], { waters: [{ body: 'w', ring }], ...more });

/** A course's bytes. */
const bytes = (c: Course): string => createHash('sha256').update(JSON.stringify([c.line, c.gates, c.crossings, c.shores, c.held, c.counts])).digest('hex').slice(0, 16);
const lengths = (c: Course): number[] => c.crossings.map((x) => gap(x.entry, x.exit) / 100);
/** The crossing near (400, 0), and its length in metres. */
const eastOf = (c: Course): Course['crossings'][number] => {
  const x = c.crossings.find((o) => o.entry.x > 0 && Math.abs(o.entry.y) < 20_000);
  if (x === undefined) throw new Error('slant.test: no crossing in the east');
  return x;
};
const eastLength = (c: Course): number => gap(eastOf(c).entry, eastOf(c).exit) / 100;
/** The crossings longer than 1.5 times the river there. */
const longOnes = (c: Course, i: CourseInput): number[] =>
  c.crossings.flatMap((x, k) => (gap(x.entry, x.exit) > 1.5 * Math.min(...i.waters.filter((w) => w.body === x.body).map((w) => riverWidth(w, x.entry, x.exit))) ? [k] : []));
/** The deepest a side that is no crossing lies in the water (cm). */
const deepest = (c: Course, i: CourseInput): number =>
  Math.max(0, ...sidesOf(c.line).filter(([a, b]) => !isCrossing(c, a, b)).flatMap(([a, b]) => i.waters.map((w) => depthOf(a, b, w.ring))));
/** The least distance (m) off the bank of a corner of the wall within 90 m of either end of the eastern crossing, its two ends aside. */
const room = (c: Course, ring: Ring): number => {
  const { entry, exit } = eastOf(c);
  return Math.min(...c.line.filter((p) => !same(p, entry) && !same(p, exit) && Math.min(gap(p, entry), gap(p, exit)) <= 9000).map((p) => distToRing(p, ring))) / 100;
};
const crosses = (c: Course, way: readonly Pt[]): number => sidesOf(c.line).filter(([a, b]) => way.some((p, i) => i > 0 && segD2(a, b, way[i - 1], p) === 0)).length;

describe('how wide a river is where a wall crosses it', () => {
  const strip = [P(0, 0), P(50_000, 0), P(50_000, 3000), P(0, 3000)];
  const island = [P(23_000, 1200), P(30_000, 1200), P(30_000, 1800), P(23_000, 1800)];
  it('is 30 m on a river of 30 m for a slant of 60 degrees, for a square crossing, and beside an island\'s tip: an island is no bank', () => {
    for (const [a, b] of [[P(20_000, 0), P(25_196, 3000)], [P(20_000, 0), P(20_000, 3000)], [P(22_500, 0), P(22_500, 3000)]]) {
      const w = { ring: strip, holes: [island] };
      expect(Math.abs(riverWidth(w, a, b) - 3000)).toBeLessThanOrEqual(5);
    }
  });
  it('is the least of three places, and infinite where no place of the chord lies in the water or no bank stands within its length', () => {
    // A river that narrows from 40 m to 20 along the crossing: 30 m at its middle, 26 at its last quarter.
    const funnel = [P(0, -2000), P(10_000, -1000), P(10_000, 1000), P(0, 2000)];
    const wide = riverWidth({ ring: funnel }, P(1000, -1900), P(9000, 1100));
    expect(wide).toBeLessThanOrEqual(2600);
    expect(wide).toBeGreaterThan(2550);
    expect(riverWidth({ ring: strip }, P(0, -500), P(1000, -500))).toBe(Infinity);
    expect(riverWidth({ ring: [P(-90_000, -90_000), P(90_000, -90_000), P(90_000, 90_000), P(-90_000, 90_000)] }, P(0, 0), P(1000, 0))).toBe(Infinity);
  });
});

describe('a crossing longer than 1.5 times the river is taken the short way', () => {
  it.each([
    ['30 m wide at 12 degrees', 30, 12, 44.0, [41_132, -1886, 38_868, 1886]],
    ['30 m wide at 8 degrees', 30, 8, 44.0, [41_261, -1802, 38_739, 1802]],
    ['60 m wide at 8 degrees', 60, 8, 89.0, [42_513, -3674, 37_487, 3674]],
  ] as const)('a river %s: turned about its middle, the wall 8 m off its banks inside and 15 outside', (_name, wide, deg, long, [ax, ay, bx, by]) => {
    const ring = riverAt(wide, deg);
    const i = beside(ring);
    const c = laid(i);
    const { entry, exit } = eastOf(c);
    expect(Math.abs(eastLength(c) - long)).toBeLessThanOrEqual(0.1);
    expect(gap(entry, { x: ax, y: ay })).toBeLessThanOrEqual(5);
    expect(gap(exit, { x: bx, y: by })).toBeLessThanOrEqual(5);
    expect(room(c, ring)).toBeGreaterThanOrEqual(7.5);
    expect(longOnes(c, i)).toEqual([]);
    expect(deepest(c, i)).toBeLessThanOrEqual(3);
    expect(c.held).toEqual([]);
    // The banks walked stand for the edge, one line each: 100 m of the edge, then the bank to the crossing.
    expect(c.shores).toHaveLength(2);
    for (const [k, end] of [entry, exit].entries()) {
      expect(gap(c.shores[k][c.shores[k].length - 1], end)).toBeLessThanOrEqual(5);
      expect(distToRing(c.shores[k][0], square(400, 150))).toBeLessThanOrEqual(100);
    }
    // Laid on the edge, then once about the line with the crossing squared (C-0047).
    expect(c.counts.layings.map((l) => [l.pass, l.unslid])).toEqual([[0, []], [1, []], [0, []], [1, []]]);
  });

  it('the river mirrored: the same length, the wall outside before the crossing and inside after it', () => {
    const ring = riverAt(30, -12);
    const c = laid(beside(ring));
    expect(Math.abs(eastLength(c) - 44)).toBeLessThanOrEqual(0.1);
    expect(room(c, ring)).toBeGreaterThanOrEqual(7.5);
  });

  it('square enough at 20 degrees: the wall is laid once and the slid crossing stays', () => {
    const c = laid(beside(riverAt(30, 20)));
    expect(Math.abs(eastLength(c) - 30.2)).toBeLessThanOrEqual(0.05);
    expect(c.counts.layings).toHaveLength(2);
    expect(c.shores).toEqual([]);
    expect(bytes(c)).toBe('147f43289edbd028');
  });

  it('a gate 90 m off keeps its place on its street: the wall leaves the edge after it', () => {
    const c = laid(beside(riverAt(30, 12), {}, [slant(400, 90, 0)]));
    expect(Math.abs(eastLength(c) - 44)).toBeLessThanOrEqual(0.1);
    expect(gap(c.gates[0], P(38_794, 9000))).toBeLessThanOrEqual(5);
    expect(c.held).toEqual([]);
  });

  it('a way along the bank is crossed nowhere', () => {
    const way = [P(33_000, -9000), P(38_400, 10_000), P(38_400, 16_000)];
    const i = beside(riverAt(30, 12));
    const c = laid({ ...i, ways: [...i.ways, way] });
    expect(Math.abs(eastLength(c) - 44)).toBeLessThanOrEqual(0.1);
    expect(crosses(c, way)).toBe(0);
  });

  it('a core 12 m inside the edge is neither cut nor come near: the chord is turned about another point of itself', () => {
    const core = [P(20_000, -20_000), P(38_800, -20_000), P(38_800, 20_000), P(20_000, 20_000)];
    const c = laid(beside(riverAt(30, 12), { core: [core] }));
    expect(Math.abs(eastLength(c) - 44)).toBeLessThanOrEqual(0.1);
    for (const [a, b] of sidesOf(c.line)) for (const [u, v] of sidesOf(core)) expect(segD2(a, b, u, v)).toBeGreaterThan(0);
  });

  it('a core with a tip beside the walk: the sides stand 2 m off it, not their ends alone', () => {
    const core = [P(20_000, -3500), P(38_700, 2500), P(20_000, 8500)];
    const c = laid(beside(riverAt(30, 12), { core: [core] }));
    expect(Math.abs(eastLength(c) - 44)).toBeLessThanOrEqual(0.1);
    for (const [a, b] of sidesOf(c.line)) for (const [u, v] of sidesOf(core)) expect(segD2(a, b, u, v)).toBeGreaterThanOrEqual(200 * 200);
  });

  /** Eight ways that begin 0.5 m off the banks, four a bank, and run from the river square to it. */
  const eightWays = (): Pt[][] => {
    const c = Math.sin(12 * DEG);
    const s = Math.cos(12 * DEG);
    return [-1, 1].flatMap((side) => [20, 35, 50, 65].map((t) => [15.5, 60].map((off) => point(100 * (400 - side * t * c + side * off * s), 100 * (-side * t * s - side * off * c)))));
  };
  it('where no short way holds the crossing stays, and is told', () => {
    const i = beside(riverAt(30, 12));
    const c = laid({ ...i, ways: [...i.ways, ...eightWays()] });
    expect(Math.abs(eastLength(c) - 68.1)).toBeLessThanOrEqual(0.1);
    expect(c.held).toEqual([{ at: 'water', index: c.crossings.indexOf(eastOf(c)), why: 'slant' }]);
    expect(longOnes(c, i)).toEqual(c.held.map((h) => h.index));
  });

  it('the frame\'s clearance: 20 m outside the side no short way holds, 45 m outside one does', () => {
    const frame = (off: number): CourseInput['frame'] => ({ ring: square(400 + off, 0.01).filter((_, i) => i % 13 === 0), clearanceCm: 1500 });
    const near = laid(beside(riverAt(30, 12), { frame: frame(20) }));
    expect(Math.abs(eastLength(near) - 82.7)).toBeLessThanOrEqual(0.1);
    expect(near.held.map((h) => [h.at, h.why])).toEqual([['water', 'slant']]);
    const far = laid(beside(riverAt(30, 12), { frame: frame(45) }));
    expect(Math.abs(eastLength(far) - 44)).toBeLessThanOrEqual(0.1);
    expect(far.held).toEqual([]);
  });

  it('a long crossing told by another word is told by this one too', () => {
    // Vertices every 20 cm all over the river there: every chord passes one, so no slide holds and no turn.
    const near: CourseInput['near'] = (b) => {
      const out: Pt[] = [];
      for (let x = Math.ceil(Math.max(b.minX, 38_000) / 20) * 20; x <= Math.min(b.maxX, 42_000); x += 20) for (let y = Math.ceil(Math.max(b.minY, -9000) / 20) * 20; y <= Math.min(b.maxY, 9000); y += 20) out.push({ x, y });
      return out;
    };
    const c = laid(beside(riverAt(30, 12), { near }));
    const index = c.crossings.indexOf(eastOf(c));
    expect(Math.abs(eastLength(c) - 144.3)).toBeLessThanOrEqual(0.1);
    expect(c.held).toEqual([{ at: 'water', index, why: 'unslid' }, { at: 'water', index, why: 'slant' }]);
  });

  it.each([
    ['outer', [41_800, -6000, 42_200, -3000]],
    ['inner', [38_000, 3000, 38_400, 6000]],
  ] as const)('a line of `apart` beside the %s bank: the walk keeps its 8 m from it, or there is no short way', (_name, [x0, y0, x1, y1]) => {
    const line = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
    const off = (c: Course): number => Math.sqrt(Math.min(...sidesOf(c.line).flatMap(([a, b]) => sidesOf(line).map(([u, v]) => segD2(a, b, u, v)))));
    const c = laid(beside(riverAt(30, 12), { apart: [{ ring: line, cm: 800 }] }));
    expect(Math.abs(eastLength(c) - 44)).toBeLessThanOrEqual(0.1);
    expect(off(c)).toBeGreaterThanOrEqual(800);
    expect(c.held).toEqual([]);
    const none = laid(beside(riverAt(30, 12), { apart: [{ ring: line, cm: 1500 }] }));
    expect(Math.abs(eastLength(none) - 68.1)).toBeLessThanOrEqual(0.1);
    expect(none.held.map((h) => h.why)).toEqual(['slant']);
  });

  it('the chord is asked again once its banks are settled: a spit beside it that the width there meets', () => {
    // A spit 25 cm wide at its root runs 14 m into the river from the east bank. The chord as turned passes its width by; moved
    // onto the two corners of the shore half a metre off, it is 41 m long where the river between the spit and the far bank is 16.
    const c = Math.sin(12 * DEG);
    const s = Math.cos(12 * DEG);
    const at = (t: number, off: number): LatticePoint => point(100 * (400 + t * c + off * s), 100 * (t * s - off * c));
    const steps = Array.from({ length: 121 }, (_, i) => -1500 + 25 * i);
    const bank = (off: number, more: readonly (readonly [number, LatticePoint])[]): Ring =>
      [...steps.map((t) => [t, at(t, off)] as const), ...more].sort((p, q) => p[0] - q[0]).map(([, p]) => p);
    const east = bank(15, [[-16.556, at(-16.556, 15)], [13.115, at(13.115, 15)], [13.24, at(9.179, 0.615)], [13.365, at(13.365, 15)]]);
    const i = beside([...east, ...bank(-15, [[16.569, at(16.569, -15)]]).reverse()]);
    const wall = laid(i);
    expect(longOnes(wall, i)).toEqual([]);
    expect(Math.abs(eastLength(wall) - 44)).toBeLessThanOrEqual(0.1);
    expect(wall.held).toEqual([]);
  });

  it('an edge that carries no wall is tried once with its long crossings squared', () => {
    // A river 50 m wide that winds by 35 m to either side each 500 m, 4 degrees off the side: with the crossing as found a side lies over water.
    const c = Math.sin(-4 * DEG);
    const s = Math.cos(-4 * DEG);
    const bank = (side: 1 | -1): Ring =>
      Array.from({ length: 121 }, (_, i) => -1500 + 25 * i).map((t) => {
        const off = 35 * Math.sin((2 * Math.PI * t) / 500 + 120 * DEG) + side * 25;
        return point(100 * (385 + t * c + off * s), 100 * (t * s - off * c));
      });
    const i = beside([...bank(1), ...bank(-1).reverse()], {}, [slant(400, 250, 0)]);
    const wall = laid(i);
    expect(Math.abs(Math.max(...lengths(wall)) - 72)).toBeLessThanOrEqual(0.1);
    expect(longOnes(wall, i)).toEqual([]);
    expect(deepest(wall, i)).toBeLessThanOrEqual(3);
    expect(wall.held).toEqual([]);
    // The first line's layings end with no pass 1: it gave none.
    const passes = wall.counts.layings.map((l) => l.pass);
    expect(passes.slice(-2)).toEqual([0, 1]);
    expect(passes.slice(0, -2).every((p) => p === 0)).toBe(true);
  });

  it('squareCrossing itself: the ring it gives runs through the chord, and what it is asked holds on every new side', () => {
    const ring = riverAt(30, 12);
    const water = { body: 'w', ring };
    // The square with the slanted crossing on it as a side of its own.
    const [entry, exit] = [P(40_000, -7215), P(40_000, 7215)];
    const line = square(400, 150).flatMap((p) => (same(p, P(40_000, 25_000)) ? [entry, exit, p] : [p]));
    const crossing = { body: 'w', entry, exit, chord: true, clear: true, course: [entry, exit] };
    const asked: (readonly [Pt, Pt])[] = [];
    const how = { edge: square(400, 150), bandCm: 4000, near: () => [], stops: [], framed: () => true };
    const s = squareCrossing(line, crossing, [water], { ...how, lawful: (a, b) => asked.push([a, b]) > 0 }, 0.5);
    if (s === null) throw new Error('slant.test: no short way');
    expect(gap(s.crossing.entry, s.crossing.exit)).toBeLessThanOrEqual(SLANT_RATIO * 3000);
    const k = s.ring.findIndex((p) => same(p, s.crossing.entry));
    expect(s.ring[k + 1]).toEqual(s.crossing.exit);
    const old = new Set(line.map((p) => `${String(p.x)},${String(p.y)}`));
    for (const [a, b] of sidesOf(s.ring)) {
      const fresh = [a, b].some((p) => !old.has(`${String(p.x)},${String(p.y)}`)) && [a, b].some((p) => s.walks.some((w) => w.corners.some((q) => same(p, q))));
      if (fresh) expect(asked.some(([p, q]) => (same(p, a) && same(q, b)) || (same(p, b) && same(q, a)))).toBe(true);
    }
    expect(squareCrossing(line, crossing, [water], { ...how, lawful: () => false }, 0.5)).toBeNull();
    // A line the crossing is no side of.
    expect(squareCrossing(square(400, 150), crossing, [water], { ...how, lawful: () => true }, 0.5)).toBeNull();
  });
});

/**
 * The stored walls: the lengths of their crossings before the round, and now (m); the wall's points; on how many lines it was laid, the edge
 * among them (C-0047): one more for a crossing whose chord turns about its middle, three where another point of it is asked; how far the
 * wall moves at most when its edge moves by a centimetre (cm).
 */
const WALLS: Record<(typeof LONG)[number], { readonly before: readonly number[]; readonly now: readonly number[]; readonly points: number; readonly laid: number; readonly steady: number }> = {
  'river-11-wall1': { before: [118, 18], now: [57.0, 18.2], points: 93, laid: 2, steady: 30 },
  'river-62-wall2': { before: [41, 30, 116, 40, 28, 36], now: [40.6, 29.7, 58.3, 40.3, 27.8, 36.2], points: 104, laid: 2, steady: 30 },
  'river-190-wall2': { before: [43, 207], now: [43.3, 62.1], points: 94, laid: 2, steady: 130 },
  'river-413-wall2': { before: [102, 35], now: [79.5, 34.6], points: 92, laid: 2, steady: 30 },
  'relief-60-17-wall2': { before: [52, 84], now: [52.4, 76.8], points: 87, laid: 2, steady: 160 },
  'relief-60-20-wall2': { before: [80, 20], now: [31.9, 20.3], points: 97, laid: 2, steady: 30 },
  'relief-60-23-wall1': { before: [190, 37], now: [52.0, 37.3], points: 50, laid: 4, steady: 30 },
  'relief-60-31-wall2': { before: [59, 24], now: [35.1, 23.6], points: 95, laid: 2, steady: 30 },
  'relief-60-38-wall1': { before: [43, 46], now: [43.2, 41.5], points: 63, laid: 4, steady: 1500 },
  'relief-60-coarse-9-wall2': { before: [22, 68], now: [22.4, 32.8], points: 95, laid: 4, steady: 30 },
  'relief-60-coarse-13-wall2': { before: [25, 78], now: [25.2, 37.9], points: 106, laid: 2, steady: 30 },
  'relief-60-coarse-17-wall2': { before: [78, 52], now: [77.0, 52.1], points: 96, laid: 2, steady: 30 },
  'relief-60-coarse-38-wall2': { before: [92, 29], now: [65.2, 28.6], points: 93, laid: 2, steady: 80 },
  'relief-60-coarse-88-wall2': { before: [40, 94, 316, 41], now: [39.5, 58.5, 59.0, 41.0], points: 106, laid: 5, steady: 30 },
};

describe('the stored walls with a long crossing', () => {
  it.each(LONG)('%s: every crossing short, dry between them, nothing told, no corner over 60 degrees', (name) => {
    const i = stored(name);
    const c = laid(i);
    const { now, before, points, laid: times } = WALLS[name];
    lengths(c).forEach((l, k) => {
      expect(Math.abs(l - now[k]), `crossing ${String(k)}`).toBeLessThanOrEqual(0.5);
    });
    expect(c.crossings).toHaveLength(before.length);
    expect(longOnes(c, i)).toEqual([]);
    expect(deepest(c, i)).toBeLessThanOrEqual(3);
    expect(c.held).toEqual([]);
    // Two corners of river 62's second wall are its edge's own, away from the crossing.
    expect(over60(c.line).map(Math.round)).toEqual(name === 'river-62-wall2' ? [-76, -64] : []);
    expect(c.line).toHaveLength(points);
    expect(c.counts.layings.filter((l) => l.pass === 0 && l.unslid.length === 0)).toHaveLength(times);
  });

  it('relief-60 38: about the middle its gate 2 would be left at its old place; another point of the chord wins, and every gate has its place', () => {
    const c = laid(stored('relief-60-38-wall1'));
    expect(turnsOf(c.line)[c.line.findIndex((p) => same(p, c.gates[2]))]).toBeLessThan(1);
  });

  it.each(LONG)('%s: steady when every point of the edge but the streets\' places moves by a centimetre', (name) => {
    const i = stored(name);
    const still = i.streets.map((s) => s.at);
    const c = laid(i);
    for (let q = 1; q <= 8; q += 1) expect(apart(c.line, laid({ ...i, edge: nudged(i.edge, q, still) }).line), `draw ${String(q)}`).toBeLessThanOrEqual(WALLS[name].steady);
  }, 600_000);
});
