// What follows a refused spine (src/infill/plan/refused.ts; queue rows Q119 and Q270; M0-b-03, hardening round S11, line 7),
// each case one hand block. The bands are the test's own: a block is shallower than twice their floor, so it stops, and is
// deep, so it draws a spine. The band's flag is handed in both ways: its cell and the edge of its band are not here.
import { LATTICE, obb, type LatticePoint } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import type { KerbFace } from '../../../src/index.js';
import type { Candidate } from '../../../src/infill/ladder.js';
import { edgeReader, insidePart, partsOf, ringPoints } from '../../../src/infill/plan/edge.js';
import { circleOf, shortSide } from '../../../src/infill/plan/judge.js';
import type { DistrictPlan } from '../../../src/infill/plan/ladder.js';
import { PARTS } from '../../../src/infill/plan/parts.js';
import { besideWiderEnd, fallingSpines, offsetsPastHoles, todaysSpines, type SpineBlock, type SpineKind, type SpineRefusal, type SpineRule } from '../../../src/infill/plan/refused.js';
import { fixture, P, type FixtureWay } from '../fabric/support.js';
import { drawing, planOf } from './support.js';

type Point = readonly [number, number];
type Street = readonly [id: string, widthCm: number, ...points: Point[]];

/** One district round (1500, 1500) between streets, stopped as one block that draws a spine. */
function block(streets: readonly Street[], floorM: number, drawn: 'backLane' | 'throughAlley', spines: SpineRule, falls = true): DistrictPlan {
  const ways = streets.map(([id, widthCm, ...points]): FixtureWay => {
    const closed = points[0].join() === points[points.length - 1].join();
    return { id, cls: 'lane', widthCm, points: (closed ? points.slice(0, -1) : points).map(([x, y]) => P(x, y)), closed };
  });
  const f = fixture(60_000, ways, [{ seeds: [P(1500, 1500)], prosperity: 0.3, density: 0.5 }]);
  const p = planOf(f, { byTree: true, settled: true, spines }, { bands: { frontageM: [6, 10], depthM: [floorM, floorM] }, tables: { interior: drawing(drawn) }, laneFallsToAlley: falls });
  expect(p.report.blocks, 'one block').toBe(1);
  // Every half of a spine that stands holds the class floor (pin 5).
  if (p.lanes.length > 0) for (const f2 of p.town.net.faces.keys()) expect(shortSide(ringPoints(p.town, PARTS, f2)[0])).toBeGreaterThanOrEqual(floorM * 100);
  return p;
}
const ring = (...points: Point[]): Street => ['way:ring', 300, ...points, points[0]];
/** What became of the block: its interior, its lane by class and place, the first refusal. */
const told = (p: DistrictPlan): unknown => ({
  interior: p.blocks[0].interior,
  lanes: p.lanes.map((l) => `${l.cls} ${l.chain.map((q) => `${String(q.x)},${String(q.y)}`).filter((_, i, all) => i === 0 || i === all.length - 1).join(' ')}`),
  refused: p.report.rungs.filter((r) => r.rung === 'deep' && r.outcome === 'refused').map((r) => r.why),
});
const RECT: Point[] = [[0, 0], [6400, 0], [6400, 3000], [0, 3000]];

/** How far a point stands from a ring's nearest edge. */
const toRing = (r: readonly LatticePoint[], q: LatticePoint): number =>
  Math.min(...r.map((a, i) => {
    const b = r[(i + 1) % r.length];
    const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l2));
    return Math.hypot(a.x + t * (b.x - a.x) - q.x, a.y + t * (b.y - a.y) - q.y);
  }));
/** The farthest a corner of a half's finished edge stands from the edge its block stopped on (a straight spine's band has its corners on that edge). */
const grown = (p: DistrictPlan): number => Math.max(...p.blockFaces[0].land.flatMap((h) => h.kerb.map((q) => toRing(p.blockFaces[0].kerb, q))));
/** The bound of the stop edge against the finished one (N-52 (1)): 2 · √2 · attractCm. */
const BOUND = 2 * Math.SQRT2 * LATTICE.attractCm;

/** Every half's finished edge, read again on the plan's final copy, is the one its record has, seed by seed; and no part thicker than the attraction lacks a seed. */
function recordsHold(p: DistrictPlan): void {
  const read = edgeReader(PARTS, false);
  const { land, seeds, kerb } = p.blockFaces[0];
  expect(land.map((x) => [x.kind, x.seed])).toEqual(seeds.map((s) => ['half', s]));
  let parts = 0;
  for (const f of p.town.net.faces.keys()) {
    const r = read(p.town, f);
    if (!r.ok) throw new Error(r.detail);
    for (const part of partsOf(r.value)) {
      const circle = circleOf(part.rings);
      if (circle.thicknessCm < LATTICE.attractCm || !insidePart([kerb], circle.centre)) continue;
      parts += 1;
      const held = land.filter((x) => insidePart(part.rings, x.seed));
      expect(held).toHaveLength(1);
      expect(held[0].kerb).toEqual(part.rings[0]);
    }
  }
  expect(parts).toBe(seeds.length);
}

describe('rule 1: an alley\'s lines', () => {
  it('a wedge, its circle off its middle: the alley stands through the centre of its box, where today\'s line leaves a half too narrow', () => {
    const wedge = [ring([0, 0], [6000, 0], [6000, 1500], [0, 4600])];
    expect(told(block(wedge, 24, 'throughAlley', todaysSpines))).toEqual({ interior: 'court', lanes: [], refused: ['width'] });
    const p = block(wedge, 24, 'throughAlley', fallingSpines);
    expect(told(p)).toEqual({ interior: 'through_alley', lanes: ['alley 3000,0 3000,3050'], refused: [] });
    recordsHold(p);
  });

  it('a hook, the centre of its box outside it: today\'s line alone', () => {
    const hook = [P(150, 150), P(8850, 150), P(8850, 1550), P(2450, 1550), P(2450, 5050), P(150, 5050)];
    const b: SpineBlock = { rings: [hook], centre: { x: 1300, y: 1300 }, drawn: 'through_alley', halfWidthCm: () => 150, laneFallsToAlley: true };
    const box = obb(hook);
    expect(box.ok && insidePart([hook], box.value.centre)).toBe(false);
    expect(fallingSpines(b).next(null)).toEqual(todaysSpines(b).next(null));
    expect(fallingSpines(b).next(null)).toHaveLength(1);
    // A rectangle has both, the box's first; the direction is the short axis of each.
    const rect: SpineBlock = { ...b, rings: [[P(0, 0), P(6000, 0), P(6000, 3000), P(0, 3000)]], centre: { x: 1500, y: 1500 } };
    expect(fallingSpines(rect).next(null).map((l) => [l.origin, Math.abs(l.dir.y), l.as])).toEqual([[{ x: 3000, y: 1500 }, 1, 'through_alley'], [{ x: 1500, y: 1500 }, 1, 'through_alley']]);
  });
});

describe('rules 2 and 3: the exchange, and the end', () => {
  it('a back lane refused because a half would be too narrow becomes an alley, by its width, its class and its record; without the flag, or refused on, the block keeps rear plots', () => {
    const p = block([ring(...RECT)], 17, 'backLane', fallingSpines);
    expect(told(p)).toEqual({ interior: 'through_alley', lanes: ['alley 3200,0 3200,3000'], refused: [] });
    expect(p.blocks[0].reach).toBe('open');
    expect(p.lanes[0].widthCm, 'an alley\'s width, not a lane\'s').toBeLessThanOrEqual(300);
    expect(p.report.warnings).toEqual({});
    recordsHold(p);
    const off = block([ring(...RECT)], 17, 'backLane', fallingSpines, false);
    expect(told(off)).toEqual({ interior: 'rear_plots', lanes: [], refused: ['width'] });
    expect(off.report.warnings).toEqual({ W_DEEP_SPINE_REFUSED: 1 });
    expect(told(block([ring(...RECT)], 17, 'backLane', todaysSpines))).toEqual({ interior: 'court', lanes: [], refused: ['width'] });
    // Too short for an alley as well: two lines tried, then rear plots.
    expect(told(block([ring([0, 0], [3300, 0], [3300, 3000], [0, 3000])], 17, 'backLane', fallingSpines))).toEqual({ interior: 'rear_plots', lanes: [], refused: ['width'] });
  });

  it('only `width` leads to the exchange, only after the last try, and once', () => {
    const b: SpineBlock = { rings: [[P(0, 0), P(6000, 0), P(6000, 3000), P(0, 3000)]], centre: { x: 1500, y: 1500 }, drawn: 'back_lane', halfWidthCm: () => 200, laneFallsToAlley: true };
    const refusal = (as: SpineKind, why: string, left = 0): SpineRefusal => ({ at: 0, line: { origin: b.centre, dir: { x: 1, y: 0 }, as }, why, left });
    for (const why of ['landing', 'floor', 'angle', 'contact', 'kerb-arrival', 'needle', 'part', 'work_cut']) expect(fallingSpines(b).next(refusal('back_lane', why)), why).toEqual([]);
    expect(fallingSpines(b).next(refusal('back_lane', 'width', 1)), 'a try is still to come').toEqual([]);
    const answer = fallingSpines(b);
    expect(answer.next(null).map((l) => l.as)).toEqual(['back_lane']);
    expect(answer.next(refusal('back_lane', 'width')).map((l) => l.as)).toEqual(['through_alley', 'through_alley']);
    expect(answer.next(refusal('through_alley', 'width'))).toEqual([]);
    expect(answer.next(refusal('back_lane', 'width')), 'once').toEqual([]);
    expect(fallingSpines({ ...b, laneFallsToAlley: false }).next(refusal('back_lane', 'width'))).toEqual([]);
    expect([answer.refused, todaysSpines(b).refused]).toEqual(['rear_plots', 'court']);
  });

  it('past a hole both answers try the two lines beside it, the nearer first', () => {
    const holed: SpineBlock = {
      rings: [[P(0, 0), P(9000, 0), P(9000, 6000), P(0, 6000)], [P(4000, 2900), P(4000, 3500), P(5000, 3500), P(5000, 2900)]],
      centre: { x: 2000, y: 3000 }, drawn: 'back_lane', halfWidthCm: () => 200, laneFallsToAlley: false,
    };
    const line = todaysSpines(holed).next(null)[0];
    const clear = 200 + 2 * LATTICE.attractCm;
    const offsets = [{ x: 2000, y: 2900 - clear }, { x: 2000, y: 3500 + clear }];
    expect(todaysSpines(holed).next({ at: 0, line, why: 'slit', left: 0 }).map((l) => l.origin)).toEqual(offsets);
    expect(todaysSpines(holed).next({ at: 1, line, why: 'slit', left: 0 }), 'beside the first line alone').toEqual([]);
    const answer = fallingSpines(holed);
    expect(answer.next({ at: 0, line: answer.next(null)[0], why: 'slit', left: 0 }).map((l) => [l.origin, l.as])).toEqual(offsets.map((o) => [o, 'back_lane']));
    expect(offsetsPastHoles(holed.rings, { origin: { x: 2000, y: 1000 }, dir: line.dir }, 100), 'a line clear of the hole has none beside it').toEqual([]);
  });
});

describe('rule 4: no landing beside the end of a wider street', () => {
  // A street 6.8 m wide ends 54 cm before the place the alley lands on the 3.2 m street that goes on: its round end stands in the edge the block stopped on.
  const corner = (e: number): Street[] => [['way:ring', 320, [e, 0], [6400, 0], [6400, 3000], [0, 3000], [0, 0]], ['way:wide', 680, [0, 0], [e, 0]]];
  /** One line, through the middle, and no test of its landing. */
  const middle: SpineRule = (b) => ({ next: (refused) => (refused === null ? [{ origin: { x: 3200, y: 1500 }, dir: { x: 0, y: 1 }, as: b.drawn }] : []), refused: 'court', lands: () => true });

  it('laid there, one half has no edge of that street and grows past the bound: its record holds the finished edge; refused as `landing`, the next line stands and the edges agree', () => {
    const laid = block(corner(3146), 17, 'throughAlley', middle);
    expect(told(laid)).toEqual({ interior: 'through_alley', lanes: ['alley 3200,0 3200,3000'], refused: [] });
    expect(grown(laid)).toBeGreaterThan(BOUND);
    recordsHold(laid);
    const p = block(corner(3146), 17, 'throughAlley', fallingSpines);
    expect(p.lanes.map((l) => [l.cls, l.chain[0].x === 3200])).toEqual([['alley', false]]);
    expect(grown(p)).toBeLessThanOrEqual(BOUND);
    recordsHold(p);
    // The same place with the end farther off than the two half-widths: the first line stands.
    expect(told(block(corner(2700), 17, 'throughAlley', fallingSpines))).toMatchObject({ lanes: ['alley 3200,0 3200,3000'] });
  });

  it('a back lane refused for its landing is not exchanged', () => {
    const p = block([['way:ring', 300, [0, 1554], [0, 0], [6400, 0], [6400, 3000], [0, 3000]], ['way:wide', 600, [0, 3000], [0, 1554]]], 14, 'backLane', fallingSpines);
    expect(told(p)).toEqual({ interior: 'rear_plots', lanes: [], refused: ['landing'] });
  });

  it('measured against both ends of every street wider than the one landed on, within its half-width and the spine\'s', () => {
    const face = (half: number, ...points: LatticePoint[]): KerbFace => ({ rings: [], spines: [{ points: [P(0, 0), P(9000, 0)], halfWidthCm: 200 }, { points, halfWidthCm: half }] });
    const cand = (x: number, on = 0): Candidate => ({ rung: 'deep', chain: [P(x, 0), P(x, 3000)], kerbPoints: [], slide: 0, ends: [{ kind: 'spine', index: on } as never, { kind: 'kerb', index: -1 } as never] });
    const wide = [P(2000, 0), P(2000, -900)];
    expect(besideWiderEnd(face(300, ...wide), cand(2430), 130)).toBe(true);
    expect(besideWiderEnd(face(300, ...wide), cand(2431), 130)).toBe(false);
    expect(besideWiderEnd(face(300, ...wide.slice().reverse()), cand(1570), 130), 'its other end').toBe(true);
    expect(besideWiderEnd(face(200, ...wide), cand(2100), 130), 'no wider').toBe(false);
    expect(besideWiderEnd(face(300, ...wide), cand(2100, 1), 130), 'the street landed on itself').toBe(false);
    expect(besideWiderEnd(face(300, P(2000, 0), P(3000, -900), P(1000, -900), P(2000, 0)), cand(2100), 130), 'a street without an end').toBe(false);
  });
});

describe('the arm: a half in more parts than one', () => {
  it('an alley past the tip of a notch cuts an arm off one half: it stands, every part has its seed, and the finished edges are recorded', () => {
    // A lane runs round a notch 4 m wide from the west; its tip's band and the alley's meet.
    const hooked = [ring([0, 0], [6000, 0], [6000, 4000], [0, 4000], [0, 2200], [2750, 2200], [2750, 1800], [0, 1800])];
    const p = block(hooked, 24, 'throughAlley', fallingSpines);
    expect(told(p)).toEqual({ interior: 'through_alley', lanes: ['alley 3000,0 3000,4000'], refused: [] });
    expect(p.blockFaces[0].seeds).toHaveLength(3);
    expect(grown(p)).toBeLessThanOrEqual(BOUND);
    recordsHold(p);
  });
});
