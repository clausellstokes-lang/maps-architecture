// M0-c-02 hardening round S16 (C-0700): the laws' repair in `layCourse` (§4.4 S5a *Trace* (2), (3)). LINE 1: along a shore a
// side that breaks a law takes the shore's own corners. LINE 2: a bank the edge comes back to stands for the edge in the
// band (here in the course; through the trace in banks.test.ts). LINE 3: a gate whose straight side the repair cuts is put
// again on the sides that are there. The inputs: nine edges of the trial that follow a river (`fixtures/shore-*.json`), four
// first walls with a side cut beside a gate (`fixtures/edge-*-wall1.json`), and squares made by hand.
import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { dmath } from '@plat/kernel';
import type { Course, CourseInput } from '../../src/enceinte/course.js';
import { along, apart, DEG, FOUR, gap, input, isCrossing, laid, nudged, outwardTurn, point, RING, ringOf, river, same, shoreEdge, SHORES, sidesOf, stored, type Pt, type Stored } from './courses.js';
import { depthOf, P, segDist } from './support.js';

vi.setConfig({ testTimeout: 120_000 });

/** A course's bytes but for `shores`, which came with this round. */
const bytes = ({ line, gates, crossings, held, counts }: Course): string =>
  createHash('sha256').update(JSON.stringify([line, gates, crossings, held, counts])).digest('hex').slice(0, 16);

/** The deepest place of a side that is no crossing in the input's water (cm). */
const deepest = (c: Course, waters: CourseInput['waters']): number =>
  Math.max(0, ...sidesOf(c.line).filter(([a, b]) => !isCrossing(c, a, b)).flatMap(([a, b]) => waters.map((w) => depthOf(a, b, w.ring))));

/** The least distance of a point of the line from a side it is no end of (cm). */
const nearest = (line: readonly Pt[]): number => Math.min(...line.flatMap((p) => sidesOf(line).filter(([a, b]) => a !== p && b !== p).map(([a, b]) => segDist(p, a, b))));

const shortest = (c: Course): number => Math.min(...sidesOf(c.line).map(([a, b]) => gap(a, b)));

describe('LINE 1: the course follows a curved shore by the shore\'s own corners', () => {
  // The points as the round's working form gave them; the middle nearest corner alone on a short stretch gives one less on the fourth.
  const POINTS: Record<(typeof SHORES)[number], number> = {
    'river-190-2': 104,
    'river-239-1': 64,
    'river-413-1': 60,
    'cure-relief-60-95-1': 101,
    'relief-60-44-1': 89,
    'relief-60c-17-2': 106,
    'relief-60c-44-1': 96,
    'relief-60-95-1': 101,
    'relief-60c-95-1': 108,
  };
  // The last is an edge with a knot: one laying of it takes ten times the others'.
  it.each(SHORES)('%s: an edge along a river has its course, no side over water, none shorter than a metre', (name) => {
    const i = shoreEdge(name);
    const c = laid(i);
    expect(c.line).toHaveLength(POINTS[name]);
    expect(shortest(c)).toBeGreaterThanOrEqual(100);
    expect(deepest(c, i.waters)).toBeLessThanOrEqual(3);
    expect(nearest(c.line)).toBeGreaterThan(26);
  }, 600_000);

  /** A round pond of 60 m radius with corners every 5 m, reaching 38 m inside the ring of 600 m. */
  const pond = ringOf(6000, 75).map((p) => P(p.x + 62200, p.y));
  const water: CourseInput['waters'] = [{ body: 'w', ring: pond }];

  it('a pond that reaches 38 m inside the edge: the wall goes round it, no two of its points close enough to touch', () => {
    const c = laid(input(RING, [], { waters: water }));
    expect(deepest(c, water)).toBeLessThanOrEqual(3);
    expect(nearest(c.line)).toBeGreaterThan(26);
    // Its corners are the pond's own.
    expect(c.line.filter((p) => pond.some((q) => same(p, q))).length).toBeGreaterThan(5);
  });

  it('an edge that keeps off the water, or on level ground without any: not a byte moves', () => {
    expect(bytes(laid(input(RING, FOUR)))).toBe('eba53460dfb4a9cd');
    // The pond 100 m outside the edge.
    expect(bytes(laid(input(RING, FOUR, { waters: [{ body: 'w', ring: pond.map((p) => P(p.x + 13800, p.y)) }] })))).toBe('eba53460dfb4a9cd');
  });
});

describe('LINE 2: a bank the edge comes back to stands for the edge in the band', () => {
  /** A square of 600 m beside a river 60 m wide, its bank at x = 300 m; for 200 m the edge runs in the river, 45 m from that bank. */
  const EDGE = [[29900, -30000], [29900, -11000], [34500, -10000], [34500, 10000], [29900, 11000], [29900, 30000], [-30000, 30000], [-30000, -30000]].map(([x, y]) => P(x, y));
  const RIVER = [[30000, -60000], [36000, -60000], [36000, 60000], [30000, 60000]].map(([x, y]) => P(x, y));

  it('the course returns the stretch, from where the edge meets the bank to where it leaves it, and lays the wall on that bank', () => {
    const c = laid(input(EDGE, [], { waters: [{ body: 'w', ring: RIVER }] }));
    expect(c.shores).toHaveLength(1);
    const [s] = c.shores;
    for (const p of s) expect(p.x).toBe(30000);
    expect(s[0].y).toBeLessThan(-10000);
    expect(s[s.length - 1].y).toBeGreaterThan(10000);
    expect(deepest(c, [{ body: 'w', ring: RIVER }])).toBeLessThanOrEqual(3);
    // On the bank, 45 m from the edge.
    const at = sidesOf(c.line).find(([a, b]) => a.x > 0 && a.y <= 0 && b.y > 0);
    expect(Math.min(at?.[0].x ?? 0, at?.[1].x ?? 0)).toBeGreaterThan(29900);
  });

  it('a crossing gives none: neither its chord nor an edge without water', () => {
    expect(laid(input(RING, [], { waters: [river(16000, 19000)] })).shores).toEqual([]);
    expect(laid(input(RING, [])).shores).toEqual([]);
  });
});

/** The line's gates that stand off the straight line between the wall's nearest points that are no gates by over 3 cm and are not told, or stand on it and are told as left. */
function bent(c: Course): number[] {
  const n = c.line.length;
  const gate = (p: Pt): boolean => c.gates.some((g) => same(g, p));
  return c.gates.flatMap((g, index) => {
    const i = c.line.findIndex((p) => same(p, g));
    let a = (i + n - 1) % n;
    while (gate(c.line[a])) a = (a + n - 1) % n;
    let b = (i + 1) % n;
    while (gate(c.line[b])) b = (b + 1) % n;
    const [p, q] = [c.line[a], c.line[b]];
    const off = Math.abs((q.x - p.x) * (g.y - p.y) - (q.y - p.y) * (g.x - p.x)) / gap(p, q);
    const left = c.held.some((h) => h.at === 'gate' && h.index === index && (h.why === 'missed' || h.why === 'far'));
    return i < 0 || off <= 3 === left ? [index] : [];
  });
}

/** The gates told as outward with their angles in degrees, to half a degree of those given, and nothing else told. */
function outward(c: Course, want: readonly (readonly [number, number])[]): void {
  expect(c.held.map((h) => [h.at, h.index, h.why])).toEqual(want.map(([index]) => ['gate', index, 'outward']));
  want.forEach(([, deg], i) => expect(Math.abs((c.held[i].turnCdeg as number) / 100 - deg), `gate ${String(want[i][0])}`).toBeLessThanOrEqual(0.5));
}

/** The corners of over 60 degrees within 100 m of a gate where the edge turns by less than 60 over arms of 70 m. */
function corners(c: Course, edge: readonly Pt[]): Pt[] {
  const turn = (a: Pt, b: Pt, d: Pt): number => {
    const cross = (b.x - a.x) * (d.y - b.y) - (b.y - a.y) * (d.x - b.x);
    const dot = (b.x - a.x) * (d.x - b.x) + (b.y - a.y) * (d.y - b.y);
    return Math.abs(dmath.atan2(cross, dot)) / DEG;
  };
  return c.line.filter((p, i) => {
    const n = c.line.length;
    if (turn(c.line[(i + n - 1) % n], p, c.line[(i + 1) % n]) <= 60 || !c.gates.some((g) => gap(g, p) <= 10000)) return false;
    // The edge with its place nearest p as a point of its own.
    const sides = sidesOf(edge);
    const far = sides.map(([a, b]) => segDist(p, a, b));
    const j = far.indexOf(Math.min(...far));
    const [a, b] = sides[j];
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / gap(a, b) ** 2));
    const at = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
    const with1 = [...edge.slice(0, j + 1), at, ...edge.slice(j + 1)];
    return turn(along(with1, j + 1, 7000, -1), at, along(with1, j + 1, 7000, 1)) < 60;
  });
}

/** The least distance from a gate to a point of the wall that is none (cm). */
const beside = (c: Course): number => Math.min(...c.line.filter((p) => !c.gates.some((g) => same(g, p))).flatMap((p) => c.gates.map((g) => gap(g, p))));

describe('LINE 3: a gate whose straight side the laws cut is put again on the sides that are there', () => {
  const WALLS: readonly [Stored, number, Course['held'], number][] = [
    ['relief-60-67-wall1', 73, [], 30],
    ['relief-60-156-wall1', 71, [{ at: 'water', index: 1, why: 'unslid' }], 60],
    ['relief-60-coarse-153-wall1', 70, [], 30],
  ];
  it.each(WALLS)('%s: every gate on its straight side, no sharp corner beside one, steady under a centimetre', (name, points, held, cm) => {
    const i = stored(name);
    const c = laid(i);
    expect(bent(c)).toEqual([]);
    expect(c.line).toHaveLength(points);
    expect(c.held).toEqual(held);
    expect(corners(c, i.edge)).toEqual([]);
    for (let q = 1; q <= 8; q += 1) expect(apart(c.line, laid({ ...i, edge: nudged(i.edge, q) }).line), `draw ${String(q)}`).toBeLessThanOrEqual(cm);
  }, 300_000);

  it('relief-60-233-wall1 has its course, its gate 5 told as outward; relief-60-coarse-242-wall1 has its gate 4 straight', () => {
    const c = laid(stored('relief-60-233-wall1'));
    expect(bent(c)).toEqual([]);
    expect(c.line).toHaveLength(81);
    outward(c, [[5, 41.4]]);
    const d = laid(stored('relief-60-coarse-242-wall1'));
    expect(bent(d)).toEqual([]);
    expect(d.line).toHaveLength(79);
    expect(d.held).toEqual([]);
  });

  /** A square of half width h (m), its corners arcs of radius r in twelve steps, from the south end of the north-east one. */
  const square = (h: number, r: number) =>
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([x, y], q) =>
      Array.from({ length: 13 }, (_, i) => {
        const a = ((q + i / 12) * Math.PI) / 2;
        return point(100 * (x * (h - r) + r * Math.cos(a)), 100 * (y * (h - r) + r * Math.sin(a)));
      }),
    );
  type Street = CourseInput['streets'][number];
  /** A straight street through the side at (h, y) (m), so many degrees from the east, from 150 m inside to `out` m outside. */
  const slant = (h: number, y: number, deg: number, out = 150): Street => {
    const at = (m: number) => point(100 * (h + m * Math.cos(deg * DEG)), 100 * (y + m * Math.sin(deg * DEG)));
    return { at: at(0), line: [at(-150), at(out)] };
  };
  const west = (h: number): Street => ({ at: P(-100 * h, 0), line: [P(-100 * (h - 150), 0), P(-100 * (h + 150), 0)] });
  const made = (h: number, r: number, streets: readonly Street[], more: Partial<CourseInput> = {}): CourseInput => input(square(h, r), [], { streets, ...more });

  /** Two gates on one side beside a crossing's bank; then sides cut between two gates; the first gates' turns, and how near a corner stands to a gate (cm). */
  const MADE: readonly [string, CourseInput, readonly (readonly [number, number])[], number][] = [
    ['TWO', made(430, 60, [slant(430, 390, -25), slant(430, 360, -20), west(430)], { crossingSlideCm: 0, waters: [{ body: 'w', ring: [P(34500, 0), P(34500, 120000), P(31500, 120000), P(31500, 0)] }] }), [[0, 40.1]], 1500],
    ['BETWEEN', made(470, 10, [slant(470, 455, 50), slant(470, 450, 20), west(470)], { crossingSlideCm: 0 }), [[0, 12.3], [1, 20.9]], 2000],
    ['THREE', made(430, 20, [slant(430, 410, 35, 20), slant(430, 385, -15), slant(430, 345, -35), west(430)], { crossingSlideCm: 0 }), [[0, 17.9], [1, 23.2]], 2000],
    ['SHORT', made(430, 60, [slant(430, 405, 5), slant(430, 380, 40), west(430)]), [[0, 36.2]], 2000],
  ];
  it.each(MADE)('%s: straight, the outward turns told with their angles, no corner beside a gate', (_name, i, turns, clear) => {
    const c = laid(i);
    expect(bent(c)).toEqual([]);
    outward(c, turns);
    for (const h of c.held) expect(h.turnCdeg).toBe(Math.round(100 * outwardTurn(c.line, c.gates[h.index])));
    expect(beside(c)).toBeGreaterThanOrEqual(clear);
  });

  it('AGAIN: a street that doubles back: the gate put again takes the cut nearest its old place', () => {
    const c = laid(made(430, 20, [{ at: P(43000, 41500), line: [P(28000, 36500), P(46000, 36500), P(46000, 41500), P(28000, 41500)] }, west(430)]));
    expect(bent(c)).toEqual([]);
    expect(c.held).toEqual([]);
    expect(gap(c.gates[0], { x: 36077, y: 41500 })).toBeLessThanOrEqual(5);
  });

  /** Four streets that cross one another in a corner, a pond south of them; `more` is what the first one's line runs on to. */
  const sentBack = (...more: readonly Pt[]): CourseInput => {
    const through = (y: number, ...line: readonly (readonly [number, number])[]): Street => ({ at: P(38100, y), line: line.map(([x, z]) => P(x, z)) });
    const first = through(35094, [25639, 43445], [50561, 26743]);
    return made(381, 40, [
      { ...first, line: [...first.line, ...more.map((p) => P(p.x, p.y))] },
      through(31257, [27367, 41735], [48833, 20779]),
      through(26517, [25875, 17825], [50325, 35208]),
      through(23875, [27195, 34174], [39554, 22501]),
      west(381),
    ], { crossingSlideCm: 0, waters: [{ body: 'w', ring: ringOf(5000, 60).map((p) => P(p.x + 40300, p.y + 4876)) }] });
  };
  // The first putting sets gate 0 72 m from its old place, on the straight side that the laws then cut; no side of the cut
  // line meets its street there any more. In the second case the street comes back 141 m south and meets one: over three bands
  // off. Asked for by the gate's coordinates: `bent` reads a placed gate beside one left at its old place as bent (N-122).
  it.each([
    ['no lawful cut on the sides that are there', 'missed', sentBack()],
    ['its nearest cut there over three bands off', 'far', sentBack({ x: 50561, y: 21000 }, { x: 30000, y: 21000 })],
  ] as const)('SENT BACK: a gate the first putting places, %s: it goes back to its old place, told as %s', (_name, why, i) => {
    const c = laid(i);
    expect(c.gates[0]).toEqual(i.streets[0].at);
    expect(c.line.filter((p) => same(p, i.streets[0].at))).toHaveLength(1);
    expect(c.held.map((h) => [h.at, h.index, h.why])).toEqual([['gate', 0, why]]);
    expect(nearest(c.line)).toBeGreaterThan(26);
  });

  it('the reasons stand in the ring\'s order, not the streets\'; a street that doubles back has its gate at the nearer cut', () => {
    // Two streets that begin 60 m outside the edge: the west one is met before the east one, whose place is the ring's end.
    const beyond = (x: number): Street => ({ at: P(x * 40000, 0), line: [P(x * 46000, 0), P(x * 60000, 0)] });
    const order = laid(made(400, 120, [beyond(1), beyond(-1)]));
    expect(order.held).toEqual([{ at: 'gate', index: 1, why: 'missed' }, { at: 'gate', index: 0, why: 'missed' }]);
    expect(bytes(order)).toBe('730684124d5e41d4');
    const hairpin = laid(made(400, 120, [{ at: P(40000, 8000), line: [P(25000, 3000), P(45000, 3000), P(45000, 8000), P(30000, 8000)] }, west(400)]));
    expect(hairpin.gates[0].y).toBe(8000);
    expect(bytes(hairpin)).toBe('7021e5d73463d589');
  });

  /** The walls as the round before gave them, by their bytes. */
  const BEFORE: readonly [Stored, string][] = [
    ['flat-1-wall1', '577780cc44f123a3'],
    ['relief-3000-7-wall1', '011185fc71a47065'],
    ['relief-3000-8-wall1', '12162016afaead1e'],
    ['relief-60-1-wall2', 'd74b93f5f0eb5f6a'],
    ['relief-60-5-wall2', '34d0ffa575d9aaa0'],
    ['relief-60-42-wall2', '9958cc44be6aebeb'],
    ['relief-60-156-wall2', 'f9888a2e852bc32d'],
    ['relief-60-coarse-197-wall1', '2fbf0700935cd329'],
    ['river-9-wall2', 'f9a74c43f6822f2e'],
  ];
  it.each(BEFORE)('%s: no side is cut beside a gate, and not a byte moves', (name, was) => {
    expect(bytes(laid(stored(name)))).toBe(was);
  });
});
