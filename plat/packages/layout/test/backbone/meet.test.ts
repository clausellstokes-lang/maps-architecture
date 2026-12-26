// M0-c-03 S8 (choices row C-1000): streets that meet off the lattice share a junction (queue row Q301); a loop with a held point is cut round it (Q324);
// a road that must leave by a point of its own does not go round the town (Q347); a road cut at the map's edge is cut on dry ground (Q362). The reading
// of Q308 is pinned in graph.test.ts.
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import type { Cdeg } from '@plat/model';
import { tableView } from '@plat/tables';
import { baseArena, buildLattice, commitOuterRing, commitRoutes, createRegistry, registerBase, RIVER_BLUEPRINT, routeGraph, run, siteCosts, WAY_SPAN_NODES, type BaseBlueprint, type Lattice, type RoutePoint, type S3Slice, type S4Output, type S4Route } from '../../src/index.js';
import { joinMeetings, withoutCrossings } from '../../src/backbone/graph.js';
import { rimByGround, toEdge } from '../../src/backbone/stage.js';
import { segD2 } from '../../src/enceinte/plane.js';
import { kernelFor, key, LEVEL, P, segDist, segsMeet, smallSite, wayEdges, wayLine } from './support.js';

type Extra = Omit<RoutePoint, 'at'>;
const pt = (x: number, y: number, e: Extra = {}): RoutePoint => ({ at: P(x, y), ...e });
const route = (id: string, order: number, points: RoutePoint[], more: Partial<S4Route> = {}): S4Route => ({ id, order, part: 'outward', class: 'through', points, spans: [], from: { kind: 'gate', id: id.split('/')[0] }, to: { kind: 'bearing', bearingCdeg: 0 as Cdeg }, ...more });
const at = (r: S4Route): string[] => r.points.map((p) => key(p.at));
const gate = (id: string): Extra => ({ pin: 'gate', pinId: id });
/** A small generator of whole numbers below n, the same on every machine. */
const draws = (seed: number): ((n: number) => number) => {
  let s = seed;
  return (n) => {
    s = (Math.imul(s, 1_103_515_245) + 12_345) & 0x7fff_ffff;
    return (s >>> 8) % n;
  };
};
/** `routes` committed in a small arena: the result, the ways' edges read from it, and each vertex where they give three arms or more, with its arms in degrees. */
const commitOf = (...routes: S4Route[]) => {
  const { plat, k } = kernelFor(smallSite(1));
  commitOuterRing(smallSite(1), k);
  const r = commitRoutes(routes, k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
  const ways = wayEdges(plat);
  const arms = new Map<string, number[]>();
  for (const es of ways.values()) for (const [a, b] of es) for (const [u, v] of [[a, b], [b, a]] as const) arms.set(key(u), [...(arms.get(key(u)) ?? []), Math.atan2(v.y - u.y, v.x - u.x) * (180 / Math.PI)]);
  return { r, ways, crossings: new Map([...arms].filter(([, x]) => x.length > 2)) };
};

describe('two streets that meet off the lattice share a point (row Q301)', () => {
  const two = (p: RoutePoint[], q: RoutePoint[]): string[][] => joinMeetings([route('gate:0/out', 0, p), route('gate:1/out', 1, q)]).map(at);
  it('a crossing becomes a point of both, in whole cm; a route that meets no other is the one given', () => {
    expect(two([pt(0, 0), pt(10_000, 0)], [pt(5000, -5000), pt(5000, 4000)])).toEqual([['0,0', '5000,0', '10000,0'], ['5000,-5000', '5000,0', '5000,4000']]);
    expect(two([pt(0, 0), pt(10_000, 3333)], [pt(5000, -5000), pt(4000, 5000)])).toEqual([['0,0', '4355,1451', '10000,3333'], ['5000,-5000', '4355,1451', '4000,5000']]);
    // Two that cross twice.
    expect(two([pt(0, 0), pt(20_000, 0)], [pt(5000, -5000), pt(5000, 5000), pt(15_000, 5000), pt(15_000, -5000)])).toEqual([['0,0', '5000,0', '15000,0', '20000,0'], ['5000,-5000', '5000,0', '5000,5000', '15000,5000', '15000,0', '15000,-5000']]);
    // No street comes to a place twice: it crosses the other at (5000, 0) on its way there and on its way back.
    expect(two([pt(0, 0), pt(10_000, 0)], [pt(5000, -5000), pt(5000, 5000), pt(5001, -5000)])[1]).toEqual(['5000,-5000', '5000,0', '5000,5000', '5001,-5000']);
    const apart = [route('gate:0/out', 0, [pt(0, 0), pt(10_000, 0)]), route('gate:1/out', 1, [pt(0, 27), pt(10_000, 27)])];
    const out = joinMeetings(apart);
    expect(out[0]).toBe(apart[0]);
    expect(out[1]).toBe(apart[1]);
  });
  it('a crossing that the rounding brings within 26 cm of an end takes the place of that end, in both streets', () => {
    // (-22, -30) stands 26.04 cm off the first street, and the crossing, (-15, -55), 25.96 cm from it.
    const p = [pt(-5067, -1320), pt(4203, 1001)];
    expect(two(p, [pt(-22, -30), pt(1036, -3875)])).toEqual([['-5067,-1320', '-15,-55', '4203,1001'], ['-15,-55', '1036,-3875']]);
    expect(two([pt(-22, -30), pt(1036, -3875)], p)).toEqual([['-15,-55', '1036,-3875'], ['-5067,-1320', '-15,-55', '4203,1001']]);
    // A pin or a held point there stays, and nothing is laid in either.
    for (const e of [gate('gate:1'), { held: true }]) expect(two(p, [pt(-22, -30, e), pt(1036, -3875)])).toEqual([['-5067,-1320', '4203,1001'], ['-22,-30', '1036,-3875']]);
  });
  it('three streets, two of them with a common point: it gives way in both or in neither, in every order of the three', () => {
    const three = joinMeetings([route('gate:0/out', 0, [pt(3015, -3231), pt(-17, -9), pt(-3992, 4581)]), route('gate:1/out', 1, [pt(-901, -3592), pt(0, 0), pt(248, 3289)]), route('gate:2/out', 2, [pt(1892, -5031), pt(0, 0), pt(2476, 3898)])]).map(at);
    expect(three.map((p) => p.length)).toEqual([3, 3, 3]);
    expect(new Set(three.map((p) => p[1])).size).toBe(1);
    const rnd = draws(777);
    const off = (): number => rnd(51) - 25;
    for (let n = 0; n < 6000; n += 1) {
      const mids = [pt(0, 0), pt(0, 0), pt(off(), off())];
      const given = [[0, 1, 2], [0, 2, 1], [2, 0, 1]][n % 3].map((m, k) => route(`gate:${String(k)}/out`, k, [pt(rnd(8000) - 4000, -3000 - rnd(3000)), mids[m], pt(rnd(8000) - 4000, 3000 + rnd(3000))]));
      const out = joinMeetings(given);
      const what = JSON.stringify(given.map(at));
      for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
        if (at(out[i]).some((p) => at(out[j]).includes(p))) continue;
        const [a, b] = [out[i].points, out[j].points];
        for (let m = 0; m + 1 < a.length; m += 1) for (let h = 0; h + 1 < b.length; h += 1) expect(segD2(a[m].at, a[m + 1].at, b[h].at, b[h + 1].at), what).toBeGreaterThan(26 * 26);
      }
      joinMeetings(out).forEach((r, i) => expect(r, what).toBe(out[i]));
    }
  });
  it('a place that gave way is never laid again, by a crossing that falls there either: so the reading ends', () => {
    // (3, 0), where the second and the last cross, gives way to (2, -30), 30 cm off it; the last street passes 30 cm from that and keeps its own course.
    const out = joinMeetings([[pt(-4700, 50), pt(4800, -50)], [pt(-64, -3100), pt(70, 3100)], [pt(-3800, -6000), pt(0, -10)], [pt(2000, -4600), pt(2, -30)], [pt(-4500, -240), pt(4500, 240)]].map((p, i) => route(`gate:${String(i)}/out`, i, p))).map(at);
    expect(out).toEqual([['-4700,50', '-426,-23', '2,-30', '4800,-50'], ['-64,-3100', '2,-30', '70,3100'], ['-3800,-6000', '2,-30'], ['2000,-4600', '2,-30'], ['-4500,-240', '-426,-23', '4500,240']]);
  });
  it('a pin within 26 cm of the other street is a point of it; at 27 it is not', () => {
    const line = [pt(-2000, 0), pt(2000, 0)];
    expect(two(line, [pt(0, 26, gate('gate:1')), pt(0, 5000)])[0]).toEqual(['-2000,0', '0,26', '2000,0']);
    expect(two(line, [pt(0, 27, gate('gate:1')), pt(0, 5000)])[0]).toEqual(['-2000,0', '2000,0']);
    const [p] = joinMeetings([route('gate:0/out', 0, line), route('gate:1/out', 1, [pt(0, 13, gate('gate:1')), pt(0, 5000)])]);
    expect(p.points[1]).toEqual(pt(0, 13, gate('gate:1')));
    // The hold of a point stays with its own street.
    const [h] = joinMeetings([route('gate:0/out', 0, line), route('gate:1/out', 1, [pt(0, -5000), pt(0, 13, { held: true }), pt(3000, 5000)])]);
    expect(h.points[1]).toEqual(pt(0, 13));
  });
  it('of two ends within 26 cm of the common point the nearer gives it its place', () => {
    expect(two([pt(-20, -4), pt(10, 4), pt(3000, 500)], [pt(0, 0, gate('gate:1')), pt(0, -5000)])[0]).toEqual(['-20,-4', '0,0', '3000,500']);
    expect(two([pt(-10, -4), pt(20, 4), pt(3000, 500)], [pt(0, 0, gate('gate:1')), pt(0, -5000)])[0]).toEqual(['0,0', '20,4', '3000,500']);
  });
  it('a common point that one of its streets holds stays in all of them; the nearest end may not be laid, so the next is, and the street beside takes it', () => {
    const three = (e: Extra): string[][] => joinMeetings([[pt(-5000, 0), pt(0, 0)], [pt(-4000, -300), pt(0, 0, e)], [pt(-3000, 5000), pt(-10, 10), pt(3000, 5000)]].map((p, i) => route(`gate:${String(i)}/out`, i, p))).map(at);
    expect(three({})).toEqual([['-5000,0', '-10,10'], ['-4000,-300', '-10,10'], ['-3000,5000', '-10,10', '3000,5000']]);
    for (const e of [{ held: true }, gate('gate:1')]) expect(three(e)).toEqual([['-5000,0', '0,0'], ['-4000,-300', '0,0'], ['-3000,5000', '0,0', '3000,5000']]);
  });
  it("a point within 26 cm of the common one gives it its place, a held one to a pin alone; two pins stay (relief-3000 at the test size, 89)", () => {
    const by = (e: Extra, f: Extra): string[] => two([pt(2477, -21903), pt(1420, -23570, e), pt(-1283, -23404)], [pt(1425, -23562, f), pt(4131, -23687)])[0];
    expect(by({ held: true }, gate('gate:2'))).toEqual(['2477,-21903', '1425,-23562', '-1283,-23404']);
    expect(by(gate('gate:3'), gate('gate:2'))).toEqual(['2477,-21903', '1420,-23570', '-1283,-23404']);
  });
  it('two streets that leave a point together and run on over each other share the nearer end; the span of a deck is passed over', () => {
    expect(two([pt(0, 0), pt(10_000, 0)], [pt(0, 0), pt(5000, 20), pt(5000, 9000)])[0]).toEqual(['0,0', '5000,20', '10000,0']);
    expect(two([pt(0, 0), pt(10_000, 0)], [pt(0, 0), pt(5000, 20)])[0]).toEqual(['0,0', '5000,20', '10000,0']);
    expect(two([pt(0, 0), pt(10_000, 0)], [pt(0, 0), pt(5000, 200), pt(5000, 9000)])[0]).toEqual(['0,0', '10000,0']);
    const deck = route('gate:0/out', 0, [pt(0, 0, { pin: 'deck_end', pinId: 'bridge:0' }), pt(10_000, 0, { pin: 'deck_end', pinId: 'bridge:0', pinOrdinal: 1 }), pt(20_000, 0)], { spans: [{ at: 0, bridge: 'bridge:0' }] });
    const cross = joinMeetings([deck, route('gate:1/out', 1, [pt(5000, -5000), pt(5000, 5000), pt(15_000, 5000), pt(15_000, -5000)])]);
    expect(cross.map(at)).toEqual([['0,0', '10000,0', '15000,0', '20000,0'], ['5000,-5000', '5000,5000', '15000,5000', '15000,0', '15000,-5000']]);
    // A point laid before a span moves its place on.
    const late = joinMeetings([route('gate:0/out', 0, [pt(-20_000, 0), ...deck.points], { spans: [{ at: 1, bridge: 'bridge:0' }] }), route('gate:1/out', 1, [pt(-5000, -5000), pt(-5000, 5000)])]);
    expect(late[0].spans).toEqual([{ at: 2, bridge: 'bridge:0' }]);
  });
  it('committed: one junction of the kind X with four arms, both streets smoothed; at 20 degrees the arms are turned to 30', { timeout: 60_000 }, () => {
    const lay = (y: number): { kinds: string[]; least: number } => {
      const p = [pt(-30_000, 0, gate('gate:0')), pt(-20_000, 3000), pt(-10_000, 0), pt(20_000, 0, { pin: 'frame' })];
      const q = [pt(-5000, -y, gate('gate:1')), pt(15_000, y), pt(17_500, y + 6000), pt(17_500, y + 12_000, { pin: 'frame' })];
      const { r, crossings } = commitOf(route('gate:0/out', 0, p), route('gate:1/out', 1, q));
      if (!r.ok) throw new Error(r.detail);
      expect(r.value.report.unsmoothed).toBe(0);
      expect([...crossings.values()].map((x) => x.length)).toEqual([4]);
      const s = [...crossings.values()][0].slice().sort((a, b) => a - b);
      return { kinds: r.value.network.junctions.map((j) => j.kind).filter((x) => x !== 'gate' && x !== 'end'), least: Math.min(...s.map((x, i) => (i + 1 < s.length ? s[i + 1] : s[0] + 360) - x)) };
    };
    expect(lay(8000).kinds).toEqual(['X']);
    const flat = lay(3640);
    expect(flat.kinds).toEqual(['X']);
    // 30 degrees on the graph's points; the committed ones are in whole cm.
    expect(flat.least).toBeGreaterThanOrEqual(29.5);
  });
  it('committed in the second pass too: two gates share the run out of the plaza, which is promoted, and two roads out cross', { timeout: 60_000 }, () => {
    const attach: Extra = { pin: 'attach', pinId: 'plaza:0' };
    const street = (id: string, order: number, y: number): S4Route => route(`${id}/in`, order, [pt(0, 0, attach), pt(5000, 0), pt(10_000, 0), pt(15_000, y / 2), pt(20_000, y, gate(id))], { part: 'inward', class: 'primary', from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id } });
    const { r, crossings } = commitOf(
      street('gate:0', 0, 10_000),
      route('gate:0/out', 0, [pt(20_000, 10_000, gate('gate:0')), pt(30_000, 10_000), pt(50_000, -9000, { pin: 'frame' })]),
      street('gate:1', 1, -10_000),
      route('gate:1/out', 1, [pt(20_000, -10_000, gate('gate:1')), pt(30_000, -10_000), pt(50_000, 9000, { pin: 'frame' })]),
    );
    if (!r.ok) throw new Error(r.detail);
    // The shared run carries two flows: a street of the class `through`, so the parts are folded and joined a second time.
    const shared = r.value.graph.chains.filter((c) => c.routes.length === 2);
    expect(shared.map((c) => r.value.classes[c.index].class)).toEqual(['through']);
    expect(r.value.report.unsmoothed).toBe(0);
    expect(r.value.network.junctions.map((j) => j.kind).filter((x) => x === 'X')).toHaveLength(1);
    expect([...crossings.values()].filter((x) => x.length === 4)).toHaveLength(1);
  });
});

describe('a loop that holds a held point is cut round it (row Q324)', () => {
  const HELD: Extra = { held: true };
  const cut = (points: RoutePoint[], free = true): string[] | null => withoutCrossings(points, () => true, [], new Set(points), () => free)?.map((p) => key(p.at)) ?? null;
  it('the points of the loop that may go do, and the held one stays', () => {
    const s = [pt(0, 0, { pin: 'attach' }), pt(2500, 0), pt(5000, 0), pt(2500, -43, HELD), pt(20_000, 2500, gate('gate:0'))];
    expect(cut(s)).toEqual(['0,0', '2500,0', '2500,-43', '20000,2500']);
    expect(cut(s, false)).toBeNull();
  });
  it('a street that turns back at the held point over the one before it, or the one after it, loses that one', () => {
    expect(cut([pt(-2500, -2500, { pin: 'attach' }), pt(0, 0), pt(30, 0, HELD), pt(-5000, 100, gate('gate:0'))])).toEqual(['-2500,-2500', '30,0', '-5000,100']);
    expect(cut([pt(-7500, 2500, { pin: 'attach' }), pt(-5000, 0), pt(30, 0, HELD), pt(0, 0), pt(0, 5000, gate('gate:0'))])).toEqual(['-7500,2500', '-5000,0', '30,0', '0,5000']);
    // The point it turns back over is the street's own end: no cut.
    expect(cut([pt(0, 0, { pin: 'attach' }), pt(30, 0, HELD), pt(-5000, 100, gate('gate:0'))])).toBeNull();
    // The one before it is held as well, or pinned, and the one after it is the end: no cut.
    for (const e of [HELD, gate('gate:1')]) expect(cut([pt(-2500, -2500, { pin: 'attach' }), pt(0, 0, e), pt(30, 0, HELD), pt(-5000, 100, gate('gate:0'))])).toBeNull();
    // Pinned or not (a road that ends on another street).
    expect(cut([pt(0, 0), pt(30, 0, HELD), pt(-5000, 100)])).toBeNull();
  });
});

describe('the new joins round a held point keep clear (row Q324)', () => {
  const run = (points: RoutePoint[], no: readonly [string, string]): string[] | null => withoutCrossings(points, (a, b) => !(key(a.at) === no[0] && key(b.at) === no[1]), [], new Set(points), () => true)?.map((p) => key(p.at)) ?? null;
  it('round the held point both joins; past a neighbour that goes the one, and then the other neighbour is tried', () => {
    const s = [pt(0, 0, { pin: 'attach' }), pt(2500, 0), pt(5000, 0), pt(2500, -43, { held: true }), pt(20_000, 2500, gate('gate:0'))];
    expect(run(s, ['2500,0', '2500,-43'])).toBeNull();
    const back = [pt(-2500, -2500, { pin: 'attach' }), pt(0, 0), pt(30, 0, { held: true }), pt(-5000, 100, gate('gate:0'))];
    expect(run(back, ['-2500,-2500', '30,0'])).toBeNull();
    expect(run(back, ['5000,0', '30,0'])).toEqual(['-2500,-2500', '30,0', '-5000,100']);
  });
});

describe('such a street is committed (row Q324)', () => {
  const HELD: Extra = { held: true };
  const street = (points: RoutePoint[]): S4Route => route('gate:0/in', 0, points, { part: 'inward', class: 'primary', from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:0' } });
  const s = street([pt(0, 0, { pin: 'attach', pinId: 'plaza:0' }), pt(2500, 0), pt(5000, 0), pt(2500, -43, HELD), pt(20_000, 2500, gate('gate:0'))]);
  it('its held point on the way; with a road that ends on the point that would have to go it stays refused', { timeout: 60_000 }, () => {
    const one = commitOf(s);
    expect(one.r.ok ? '' : one.r.detail).toBe('');
    const on = wayLine(one.ways.get('way:0') ?? []).map(key);
    expect(on).toContain('2500,-43');
    expect(on).not.toContain('5000,0');
    const two = commitOf(s, route('gate:1/in', 1, [pt(5000, 20_000, gate('gate:1')), pt(5000, 10_000), pt(5000, 0)], { part: 'inward', class: 'primary' }));
    const why = '(way, way:0) branches: a linear role forms simple chains or rings (§3.10 role consistency)';
    expect(two.r.ok ? '' : two.r.detail).toBe(`S4: the spines' batch was refused (E_INVARIANT: ${why}); on the lattice courses too: ${why}`);
  });

  // A simple street on a 25 m lattice, one later inner point of it moved to stand 20 to 45 cm beside an earlier one (held in half of the towns), in half
  // of them a road that ends on that earlier point.
  const town = (seed: number): { street: RoutePoint[]; road: RoutePoint[] | null; late: number } | null => {
    let z = (seed * 7919 + 17) | 0;
    const r = (): number => {
      z = (z + 0x6d2b_79f5) | 0;
      let t = Math.imul(z ^ (z >>> 15), 1 | z);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
    };
    const n = 8 + Math.floor(r() * 9);
    const cells = [[0, 0]];
    for (let guard = 0; cells.length < n && guard < 400; guard += 1) {
      const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(r() * 4)];
      const [x, y] = cells[cells.length - 1];
      if (!cells.some(([u, v]) => u === x + dx && v === y + dy)) cells.push([x + dx, y + dy]);
    }
    if (cells.length < 8) return null;
    const pts = cells.map(([x, y]) => pt(x * 2500, y * 2500));
    const early = 1 + Math.floor(r() * (pts.length - 5));
    const late = early + 2 + Math.floor(r() * (pts.length - 3 - early));
    const held = r() < 0.5;
    const e = pts[early].at;
    const beside = (turn: number, d: number): LatticePoint => P(e.x + Math.round(d * Math.cos(turn * 2 * Math.PI)), e.y + Math.round(d * Math.sin(turn * 2 * Math.PI)));
    const turn = r();
    pts[late] = { at: beside(turn, 20 + 25 * r()), ...(held ? HELD : {}) };
    pts[0] = { ...pts[0], pin: 'attach', pinId: 'plaza:9' };
    pts[pts.length - 1] = { ...pts[pts.length - 1], ...gate('gate:0') };
    if (r() >= 0.5) return { street: pts, road: null, late };
    const from = r();
    return { street: pts, road: [{ at: beside(from, 60_000), ...gate('gate:1') }, { at: beside(from, 4000) }, { at: e }], late };
  };
  /** Refused seeds up to 1 200. On the base there are 90: all of these but 85, where road and street cross without a junction. */
  const REFUSED = [17, 85, 93, 123, 124, 212, 243, 259, 261, 280, 289, 299, 330, 383, 493, 504, 531, 618, 626, 630, 648, 719, 848, 850, 979, 982, 986, 992, 1084, 1098, 1141, 1186];
  /** The ones whose held point was the tip of a spur, which the spur cut takes as it did before (c-03 S3): the same ones on the base. */
  const SPURS = [47, 48, 99, 138, 185, 186, 196, 215, 230, 256, 273, 274, 287, 318, 355, 497, 515, 544, 553, 565, 592, 602, 661, 675, 727, 731, 776, 801, 822, 855, 878, 880, 903, 914, 951, 969, 987, 995, 1026, 1041, 1044, 1110, 1118, 1147, 1176, 1200];
  it('1 200 made streets: no other is refused than the ones named; every way is one open path between its ends, and the held point is on the street', { timeout: 120_000 }, () => {
    const refused: number[] = [];
    const spurs: number[] = [];
    let kept = 0;
    for (let seed = 1; seed <= 1200; seed += 1) {
      const t = town(seed);
      if (t === null) continue;
      const { r, ways } = commitOf(street(t.street), ...(t.road === null ? [] : [route('gate:1/in', 1, t.road, { part: 'inward', class: 'primary', to: { kind: 'junction', id: 'x' } })]));
      if (!r.ok) {
        refused.push(seed);
        // What is left: the road ends on the point that would have to go, or the street turns back over its own end, which is pinned.
        const p = t.street.map((x) => x.at);
        const overEnd = p.some((a, i) => i + 1 < p.length && [0, p.length - 1].some((e) => e !== i && e !== i + 1 && segDist(p[e], a, p[i + 1]) <= 26));
        expect(t.street[t.late].held, String(seed)).toBe(true);
        expect(t.road !== null || overEnd, String(seed)).toBe(true);
        continue;
      }
      const line = wayLine(ways.get('way:0') ?? []);
      const ends = [t.street[0], t.street[t.street.length - 1]].map((p) => key(p.at)).sort();
      expect([key(line[0]), key(line[line.length - 1])].sort(), String(seed)).toEqual(ends);
      for (const es of ways.values()) wayLine(es);
      const h = t.street[t.late];
      if (h.held !== true) continue;
      if (line.some((p) => key(p) === key(h.at))) {
        kept += 1;
        continue;
      }
      // Else a point of the street within the insertion's reach of it, where the road ends, or it went as a spur's tip.
      const roadEnds = new Set([...ways].filter(([id]) => id !== 'way:0').flatMap(([, es]) => { const l = wayLine(es); return [key(l[0]), key(l[l.length - 1])]; }));
      if (!line.some((p) => (p.x - h.at.x) ** 2 + (p.y - h.at.y) ** 2 <= 2 * 26 * 26 && roadEnds.has(key(p)))) spurs.push(seed);
    }
    expect(refused).toEqual(REFUSED);
    expect(spurs).toEqual(SPURS);
    expect(kept).toBeGreaterThan(300);
  });
});

describe("a road's end at the map's edge (rows Q347, Q362)", () => {
  it('rimByGround: a rim node the road would go round to reach comes after one at most twice the straight line away', () => {
    const lattice = buildLattice(smallSite(2, undefined, LEVEL), siteCosts(smallSite(2, undefined, LEVEL)));
    const rg = routeGraph(lattice);
    const { points, rim, frame, spacingCm } = lattice;
    const near = (x: number, y: number, ok: (i: number) => boolean): number => [...points.keys()].filter(ok).reduce((a, b) => (Math.hypot(points[b].x - x, points[b].y - y) < Math.hypot(points[a].x - x, points[a].y - y) ? b : a));
    // Water 100 m wide on the x axis, x from -200 m to the frame's east side; the road starts just south of it, at x = 600 m.
    const open = Uint8Array.from(points, (p) => (p.x > -20_000 && Math.abs(p.y) < 5000 ? 0 : 1));
    const from = near(60_000, -5000 - spacingCm, (i) => open[i] === 1);
    const end = near(frame.maxX, 5000, (i) => rim[i] === 1 && open[i] === 1 && points[i].y > 0);
    const got = points[rimByGround(rg, from, end, open)];
    expect(got.x).toBeGreaterThan(frame.maxX - 2 * spacingCm);
    expect(got.y).toBeLessThan(0);
    // The lost end alone dry, round the town: the wet node near by all the same.
    expect(points[rimByGround(rg, from, end, open, (i) => i === end)]).toEqual(got);
    // A water that begins farther east: the lost end is 1.82 times the straight line away, and is taken.
    const short = Uint8Array.from(points, (p) => (p.x > 50_000 && Math.abs(p.y) < 5000 ? 0 : 1));
    expect(rimByGround(rg, from, end, short)).toBe(end);
    // With the way open the node itself.
    expect(rimByGround(rg, from, end, new Uint8Array(points.length).fill(1))).toBe(end);
  });

  it('toEdge: cut at a rim node with water before the frame the road goes on to the next of its nodes beside the frame that is dry, at most eight on', () => {
    const cutOf = (wet: number, on: number, turn = 97_500, keep = WAY_SPAN_NODES): number => {
      const pts: LatticePoint[] = [...Array.from({ length: 21 }, (_v, i) => P(97_500 - (20 - i) * 2500, 30_000)), ...Array.from({ length: on }, (_v, i) => P(turn, 30_000 + (i + 1) * 2500))];
      const pool = [P(98_000, 25_000), P(99_500, 25_000), P(99_500, 30_000 + wet * 2500 - 1250), P(98_000, 30_000 + wet * 2500 - 1250)];
      const lattice = { points: pts, rim: Uint8Array.from(pts, (_p, i) => (i >= 20 ? 1 : 0)), frame: { minX: 0, minY: 0, maxX: 100_000, maxY: 100_000 }, spacingCm: 2500, costs: { water: { faces: [pool] } } } as unknown as Lattice;
      return toEdge(pts.map((_p, i) => i), lattice, keep).length;
    };
    expect(cutOf(0, 5)).toBe(21);
    expect(cutOf(1, 5)).toBe(22);
    expect(cutOf(5, 5)).toBe(26);
    // The road ends before it is dry: where today's cut stands.
    expect(cutOf(6, 5)).toBe(21);
    // Dry, but three steps from the frame.
    expect(cutOf(1, 5, 92_500)).toBe(21);
    // The eighth node on is taken, the ninth is not. (Water 2 m wide beside a run of more than eight nodes: the cut stands where that run begins, at the 20th.)
    expect(cutOf(7, 12)).toBe(28);
    expect(cutOf(8, 12)).toBe(20);
    // Straight on along its last edge it comes to the frame on dry ground, though its foot there is wet: no node more.
    const slant = [...Array.from({ length: 21 }, (_v, i) => P(97_500 - (20 - i) * 2500, 30_000 - (20 - i) * 2500)), P(97_500, 32_500), P(97_500, 35_000)];
    const low = { points: slant, rim: Uint8Array.from(slant, (_p, i) => (i >= 20 ? 1 : 0)), frame: { minX: 0, minY: -100_000, maxX: 100_000, maxY: 100_000 }, spacingCm: 2500, costs: { water: { faces: [[P(98_000, 25_000), P(99_500, 25_000), P(99_500, 30_400), P(98_000, 30_400)]] } } } as unknown as Lattice;
    expect(toEdge(slant.map((_p, i) => i), low, WAY_SPAN_NODES)).toHaveLength(21);
    // The gate's corridor stays whole.
    expect(cutOf(1, 5, 97_500, 24)).toBe(24);
  });

  const s4Of = (bp: BaseBlueprint, seed: number): { s4: S4Output; slice: S3Slice } => {
    const registry = createRegistry();
    registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    stages.forEach((s, i) => { if (!['ways', 's4'].includes(s.outputs[0]) && i > 2) stages[i] = { ...s, inputsOf: () => null }; });
    const { model } = run(registry, { ...bp, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    return { s4: model.data.get('s4' as never) as S4Output, slice: model.data.get('s3.slice' as never) as S3Slice };
  };
  const SMALL: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { rung: 'CITY', aspect: 1, areaHa: 30 }, walledHa: 6 };
  const TEST: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } };

  const HILL = { ...RIVER_BLUEPRINT, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: RIVER_BLUEPRINT.site.river }, terrain: 'base', size: TEST.size, walledHa: 30, rings: { walls: 2, growth: 1.6 } } as unknown as BaseBlueprint;
  // One street of the first gate passed the second within 26 cm, or (89) crossed the street of the second beside it (row Q301).
  it.each([[61, 'gate:0', 'gate:2'], [64, 'gate:2', 'gate:0'], [81, 'gate:0', 'gate:2'], [89, 'gate:1', 'gate:2']] as const)('relief-3000 at the test size %i: a street of %s runs through %s, and no street ends beside another', { timeout: 60_000 }, (seed, through, by) => {
    const { s4 } = s4Of(HILL, seed);
    const g = s4.graph;
    const gateAt = g.nodes.findIndex((n) => n.pin === 'gate' && n.pinId === by);
    const held = (id: string): boolean => g.routes.some((r) => r.id.startsWith(`${id}/`) && r.points.some((p) => key(p.at) === key(g.nodes[gateAt].at)));
    expect([held(through), held(by)]).toEqual([true, true]);
    g.chains.forEach((c) => {
      for (const v of [c.nodes[0], c.nodes[c.nodes.length - 1]]) {
        for (const o of g.chains) {
          const line = s4.spines[o.index];
          if (o.nodes[0] === v || o.nodes[o.nodes.length - 1] === v) continue;
          for (let i = 0; i + 1 < line.length; i += 1) expect(segDist(g.nodes[v].at, line[i], line[i + 1])).toBeGreaterThan(26);
        }
      }
      for (const o of g.chains) {
        if (o.index <= c.index || [c.nodes[0], c.nodes[c.nodes.length - 1]].some((v) => o.nodes[0] === v || o.nodes[o.nodes.length - 1] === v)) continue;
        const [p, q] = [s4.spines[c.index], s4.spines[o.index]];
        for (let i = 0; i + 1 < p.length; i += 1) for (let j = 0; j + 1 < q.length; j += 1) expect(segsMeet(p[i], p[i + 1], q[j], q[j + 1])).toBe(false);
      }
    });
  });
  it('small river 58: the road of gate 0 leaves by the west side and does not go round the town (1 161 m for 184)', { timeout: 60_000 }, () => {
    const { s4 } = s4Of(SMALL, 58);
    const r = s4.routes.find((x) => x.id === 'gate:0/out');
    const p = r?.points.map((x) => x.at) ?? [];
    let l = 0;
    for (let i = 0; i + 1 < p.length; i += 1) l += Math.hypot(p[i + 1].x - p[i].x, p[i + 1].y - p[i].y);
    expect(p[p.length - 1].x).toBe(-27_386);
    expect(l).toBeLessThan(2 * Math.hypot(p[p.length - 1].x - p[0].x, p[p.length - 1].y - p[0].y));
  });
  it.each([['river at the test size', TEST, 30, 'gate:2/out'], ['river CITY', RIVER_BLUEPRINT, 21, 'gate:4/out']] as const)('%s %s %i: the road of %s ends on the frame', { timeout: 60_000 }, (_n, bp, seed, id) => {
    const { s4, slice } = s4Of(bp, seed);
    const e = s4.routes.find((x) => x.id === id)?.points.at(-1)?.at ?? P(0, 0);
    const f = slice.lattice.frame;
    expect([e.x - f.minX, f.maxX - e.x, e.y - f.minY, f.maxY - e.y]).toContain(0);
  });
});
