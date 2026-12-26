// M0-c-03: commitRoutes' validation (C-0236 (12)): a chain whose smoothed course would cross what it may not (here
// the plaza's ring) falls back to its simplified course, and the committed way keeps clear of it. And the
// W_STRETCH_SHARED count's positive control: two routes 20 cm apart for 100 m, which the graph does not merge (their
// points differ) and the fold leaves (two kinds of part), commit as near-duplicates the count reports — so the CITY
// fixture's 0 (backbone.test.ts) is a measurement that can fail; the count is of shares between ways only (a street
// along the plaza's side is none). The hardening round S3's pins on synthetic routes: the T band's edges, a way whose
// first chain is not its highest, the junction kinds after a fallback to the lattice courses, and a spur cut before the
// graph (Q52 A). And c-03 S5's: the spur kept where its shortcut would cut the plaza (N-c3-1), a shortcut that crosses
// the part's own course, a smoothed course that crosses itself. And c-03 S6's (Q274): the guard of that cut's new join, a
// deck span after a cut spur, and the towns the kernel refused because a course passed itself within `attractCm`. And
// c-03 S7's: a town whose streets part 27 cm short of a gate.
import { describe, expect, it } from 'vitest';
import { err, STAGES, type Kernel, type KernelTx, type LatticePoint } from '@plat/kernel';
import type { Cdeg } from '@plat/model';
import { tableView } from '@plat/tables';
import { commitOuterRing, commitRoutes, type RoutePoint, type S4Route } from '../../src/index.js';
import { edgesWith, insideRing, kernelFor, key, P, runSite, segsMeet, selfContacts, smallSite, verticesWith, wayEdges, wayLine } from './support.js';

describe("commitRoutes' validation and fallback (C-0236 (12))", () => {
  it('a smoothed course that would cut into the plaza falls back; the way never meets the plaza ring', () => {
    const site = smallSite(1);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const pts: [number, number][] = [[0, 0], [2500, 0], [5000, 0], [7500, 0], [10000, 0], [10000, 2500], [10000, 5000], [10000, 7500], [10000, 10000]];
    const points: RoutePoint[] = pts.map((p, i) => ({ at: P(p[0], p[1]), ...(i === 0 ? { pin: 'attach' as const, pinId: 'plaza:9' } : i === pts.length - 1 ? { pin: 'gate' as const, pinId: 'gate:9' } : {}) }));
    const route: S4Route = { id: 'gate:9/in', order: 0, part: 'inward', class: 'primary', points, spans: [], from: { kind: 'plaza', id: 'plaza:9' }, to: { kind: 'gate', id: 'gate:9' } };
    // A square inside the corner where the smoothed curve would run (through (8 237, 825)).
    const square = [P(8000, 500), P(8600, 500), P(8600, 1100), P(8000, 1100)];
    const r = commitRoutes([route], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500, plaza: square });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.report.unsmoothed).toBe(1);
    const sides = square.map((p, i) => [p, square[(i + 1) % square.length]] as const);
    for (const e of edgesWith(plat, 'way')) for (const [a, b] of sides) expect(segsMeet(e.a, e.b, a, b)).toBe(false);
    // Without the square, the same route is smoothed (its corner cut).
    const site2 = smallSite(1);
    const k2 = kernelFor(site2);
    commitOuterRing(site2, k2.k);
    const r2 = commitRoutes([route], k2.k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    expect(r2.ok && r2.value.report.unsmoothed).toBe(0);
    if (r2.ok) expect(r2.value.spines[0].length).toBeGreaterThan(pts.length);
  });

  it('reports the W_STRETCH_SHARED count of a near-duplicate run (the positive control of the count the CITY fixture holds at 0)', () => {
    const site = smallSite(1);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const inward: S4Route = {
      id: 'a',
      order: 0,
      part: 'inward',
      class: 'primary',
      points: [{ at: P(0, 0), pin: 'attach', pinId: 'plaza:0' }, ...[2500, 5000, 7500, 10000, 12500, 15000, 17500].map((x) => ({ at: P(x, 0), held: true })), { at: P(20000, 0), pin: 'gate', pinId: 'gate:0' }],
      spans: [],
      from: { kind: 'plaza', id: 'plaza:0' },
      to: { kind: 'gate', id: 'gate:0' },
    };
    // 20 cm off the first route from x = 50 m to 150 m, joined at its two ends by diagonals. The points of both are held, so neither
    // gives way to the other's and the graph does not join them (c-03 S8).
    const outward: S4Route = {
      id: 'b',
      order: 1,
      part: 'outward',
      class: 'through',
      points: [{ at: P(2500, 6000), pin: 'gate', pinId: 'gate:1' }, ...[5000, 7500, 10000, 12500, 15000].map((x) => ({ at: P(x, 20), held: true })), { at: P(17500, 6000), pin: 'frame' }],
      spans: [],
      from: { kind: 'gate', id: 'gate:1' },
      to: { kind: 'bearing', bearingCdeg: 0 as Cdeg },
    };
    const r = commitRoutes([inward, outward], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const shared = edgesWith(plat, 'way').filter((e) => e.rows.filter((x) => x.role === 'way').length > 1).length;
    expect(shared).toBeGreaterThan(0);
    expect(r.value.report.stretchShared).toBeGreaterThan(0);
    // The report counts the way edges two or more ways share, read from the arena (c-03 S3).
    expect(r.value.report.stretchShared).toBe(shared);
  });

  it("counts only the shares between ways: a street laid along the plaza's side next to its attach point is no braid (smallSite 5; c-03 S3)", { timeout: 60_000 }, () => {
    const run = runSite(smallSite(5));
    // The precondition (the hardening note 2): an edge carries both a way row and the plaza's reserved row.
    const plazaShared = edgesWith(run.plat, 'way').filter((e) => e.rows.some((x) => x.role === 'reserved'));
    expect(plazaShared.length).toBeGreaterThan(0);
    // The kernel warns of that stretch, but no edge carries two ways' rows: no braid, the count 0.
    expect(edgesWith(run.plat, 'way').filter((e) => e.rows.filter((x) => x.role === 'way').length > 1)).toHaveLength(0);
    expect(run.s4.report.stretchShared).toBe(0);
  });
});

// A three-arm junction at (0, 0): the through pair west–east, a branch θ from the east arm. The branch's first point
// lies 10 m out and its gate 20 m out, so an acute branch cannot be bent within primary's 40 m radius (it stays as
// laid) and the kind is read from the arms as committed.
function branchAt(thetaDeg: number): S4Route[] {
  const c = Math.cos((thetaDeg * Math.PI) / 180);
  const s = Math.sin((thetaDeg * Math.PI) / 180);
  const pt = (x: number, y: number, pin?: RoutePoint['pin'], pinId?: string): RoutePoint => ({ at: P(Math.round(x), Math.round(y)), ...(pin === undefined ? {} : { pin, pinId }) });
  const through: S4Route = { id: 'gate:a/in', order: 0, part: 'inward', class: 'primary', points: [pt(-20000, 0, 'attach', 'plaza:0'), pt(-10000, 0), pt(0, 0), pt(10000, 0), pt(20000, 0, 'gate', 'gate:a')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:a' } };
  const branch: S4Route = { id: 'gate:b/in', order: 1, part: 'inward', class: 'primary', points: [pt(-20000, 0, 'attach', 'plaza:0'), pt(-10000, 0), pt(0, 0), pt(1000 * c, 1000 * s), pt(2000 * c, 2000 * s, 'gate', 'gate:b')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:b' } };
  return [through, branch];
}

function kindAtOrigin(routes: readonly S4Route[], kernel?: (k: Kernel) => Kernel): string {
  const site = smallSite(1);
  const { k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const r = commitRoutes(routes, kernel === undefined ? k : kernel(k), { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
  expect(r.ok).toBe(true);
  if (!r.ok) return '';
  // The one three-arm junction is the origin's (every other chain end is an attach point or a gate).
  const kinds = r.value.network.junctions.map((j) => j.kind).filter((x) => x === 'T' || x === 'Y');
  expect(kinds).toHaveLength(1);
  return kinds[0];
}

describe("the T band's edges (C-0236 (11), C-0239; the hardening note 9)", () => {
  it('a branch 74° or 106° off the through line is a Y; 76° or 104° a T (the band 75°–105°, inclusive)', { timeout: 60_000 }, () => {
    expect([74, 76, 104, 106].map((t) => kindAtOrigin(branchAt(t)))).toEqual(['Y', 'T', 'T', 'Y']);
  });
});

describe('junction kinds after the fallback to the lattice courses (the hardening note 12; c-03 S3)', () => {
  // A branch 45° off the east arm, long enough to bend: the Y → T rule bends it perpendicular on the smoothed course.
  const routes = (): S4Route[] => {
    const pt = (x: number, y: number, pin?: RoutePoint['pin'], pinId?: string): RoutePoint => ({ at: P(x, y), ...(pin === undefined ? {} : { pin, pinId }) });
    return [
      { id: 'gate:a/in', order: 0, part: 'inward', class: 'primary', points: [pt(-20000, 0, 'attach', 'plaza:0'), pt(-10000, 0), pt(0, 0), pt(10000, 0), pt(20000, 0, 'gate', 'gate:a')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:a' } },
      { id: 'gate:b/in', order: 1, part: 'inward', class: 'primary', points: [pt(-20000, 0, 'attach', 'plaza:0'), pt(-10000, 0), pt(0, 0), pt(5000, 5000), pt(10000, 10000), pt(15000, 15000, 'gate', 'gate:b')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:b' } },
    ];
  };
  it('the smoothed batch committed: the bent branch makes a T', { timeout: 60_000 }, () => {
    expect(kindAtOrigin(routes())).toBe('T');
  });
  it("the smoothed batch refused and the lattice courses committed: the kind is the lattice arms' — a Y", { timeout: 60_000 }, () => {
    let calls = 0;
    const planted = (k: Kernel): Kernel => ({ ...k, tx: ((t: KernelTx, fn?: never) => (t.stage === STAGES.S4 && calls++ === 0 ? err('E_INVARIANT', 'planted: the smoothed batch refused') : k.tx(t, fn))) as Kernel['tx'] });
    expect(kindAtOrigin(routes(), planted)).toBe('Y');
    expect(calls).toBe(2);
  });
});

describe("a way's class and its knots where its first chain is not its highest (the hardening note 10; C-0236 (10))", () => {
  it('a primary run of two chains, then a through chain: the way is through, its one knot pair on the vertex the class changes at', { timeout: 60_000 }, () => {
    const pt = (x: number, y: number, pin?: RoutePoint['pin'], pinId?: string): RoutePoint => ({ at: P(x, y), ...(pin === undefined ? {} : { pin, pinId }) });
    // r1 runs A1 → X → J → G; r3 crosses it at X (a junction), r2 (a through part) joins it at J and shares J → G.
    const r1: S4Route = { id: 'gate:a/in', order: 0, part: 'inward', class: 'primary', points: [pt(0, 0, 'attach', 'plaza:0'), pt(2500, 0), pt(5000, 0), pt(7500, 0), pt(10000, 0), pt(12500, 0), pt(15000, 0, 'gate', 'gate:a')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:a' } };
    const r2: S4Route = { id: 'gate:b/in', order: 1, part: 'inward', class: 'through', points: [pt(10000, -10000, 'attach', 'plaza:0'), pt(10000, -5000), pt(10000, 0), pt(12500, 0), pt(15000, 0, 'gate', 'gate:a')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:a' } };
    const r3: S4Route = { id: 'gate:c/in', order: 2, part: 'inward', class: 'primary', points: [pt(5000, -10000, 'attach', 'plaza:0'), pt(5000, -5000), pt(5000, 0), pt(5000, 5000), pt(5000, 10000, 'gate', 'gate:c')], spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: 'gate:c' } };
    const site = smallSite(1);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const r = commitRoutes([r1, r2, r3], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const way = r.value.network.ways[0];
    expect(way.id).toBe('way:0');
    // Its chains in way order: two primary, then through (the precondition).
    const mine = r.value.chainWay.map((id, i) => ({ id, i })).filter((x) => x.id === 'way:0').map((x) => r.value.classes[x.i].class);
    expect(mine.slice().sort()).toEqual(['primary', 'primary', 'through']);
    expect(way.class).toBe('through');
    expect(typeof way.width).not.toBe('number');
    const band = (c: string): number => tableView().table('ways').pair(c, 'widthM.CITY')[0] * 100;
    expect(way.width).toEqual({ knotRole: 'width_knot', values: [band('primary'), widthOf(r.value, 'through')], interp: 'linear' });
    expect(verticesWith(plat, 'width_knot', 'way:0', 0)).toEqual([P(10000, 0)]);
    expect(verticesWith(plat, 'width_knot', 'way:0', 1)).toEqual([P(10000, 0)]);
  });
});

/** The width of the widest chain of a class in a commit. */
function widthOf(r: { classes: readonly { class: string; widthCm: number }[] }, c: string): number {
  return Math.max(...r.classes.filter((x) => x.class === c).map((x) => x.widthCm));
}

describe("a route part's spur is cut before the graph: the way stays one simple chain (Q52 A, R-35; c-03 S3)", () => {
  // The attach point (2 000, 0) on the plaza's south side; the part's first lattice node lies 9 m beyond it, and the
  // edge back west passes 23 cm below the attach point — §3.6's attraction would route it through the attach point and
  // the way would branch there (the class of the 4 x-06 seeds on the plaza end, x-06-notes 'Fix round 2').
  const plaza = [P(0, 0), P(4000, 0), P(4000, 4000), P(0, 4000)];
  const spur: S4Route = {
    id: 'gate:a/in',
    order: 0,
    part: 'inward',
    class: 'primary',
    points: [{ at: P(2000, 0), pin: 'attach', pinId: 'plaza:0' }, { at: P(2900, -25) }, { at: P(-2100, -15) }, { at: P(-2100, -10000) }, { at: P(-2100, -20000), pin: 'gate', pinId: 'gate:a' }],
    spans: [],
    from: { kind: 'plaza', id: 'plaza:0' },
    to: { kind: 'gate', id: 'gate:a' },
  };
  it('commits, the spur point gone, the way one open path from the attach point', { timeout: 60_000 }, () => {
    const site = smallSite(1);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const r = commitRoutes([spur], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500, plaza });
    expect(r.ok, r.ok ? '' : r.detail).toBe(true);
    if (!r.ok) return;
    expect(r.value.graph.routes[0].points.map((p) => p.at)).toEqual([P(2000, 0), P(-2100, -15), P(-2100, -10000), P(-2100, -20000)]);
    const line = wayLine(wayEdges(plat).get('way:0') ?? []);
    expect([line[0], line[line.length - 1]]).toContainEqual(P(2000, 0));
  });

  // The plaza's corner (0, −12) stands in the spur's sliver: the shortcut (2 000, 0) → (−2 100, −15) runs 5 cm inside it,
  // the course as given 7 cm outside (N-c3-1).
  it("keeps the spur point where the shortcut would cut the plaza's corner, and the way clears the plaza; with the corner off the shortcut the spur is cut", { timeout: 60_000 }, () => {
    const run = (ring: LatticePoint[]): { points: string[]; crossing: number } => {
      const site = smallSite(1);
      const { plat, k } = kernelFor(site);
      expect(commitOuterRing(site, k).ok).toBe(true);
      const r = commitRoutes([spur], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500, plaza: ring });
      expect(r.ok, r.ok ? '' : r.detail).toBe(true);
      if (!r.ok) return { points: [], crossing: -1 };
      expect(() => wayLine(wayEdges(plat).get('way:0') ?? [])).not.toThrow();
      // The way's edges meeting a side of the plaza, but the attach point's own edge at the attach point.
      const attach = spur.points[0].at;
      let crossing = 0;
      for (const e of edgesWith(plat, 'way', 'way:0')) {
        const other = key(e.a) === key(attach) ? e.b : key(e.b) === key(attach) ? e.a : null;
        ring.forEach((p, i) => {
          const q = ring[(i + 1) % ring.length];
          if (segsMeet(e.a, e.b, p, q) && !(other !== null && segsMeet(attach, attach, p, q) && !segsMeet(other, other, p, q) && !insideRing(ring, other))) crossing += 1;
        });
      }
      return { points: r.value.graph.routes[0].points.map((p) => key(p.at)), crossing };
    };
    const given = spur.points.map((p) => key(p.at));
    const corner = [P(0, -12), P(4000, 12), P(4000, 4000), P(0, 4000)];
    expect(segsMeet(P(2900, -25), P(-2100, -15), corner[0], corner[3])).toBe(false);
    expect(segsMeet(P(2000, 0), P(-2100, -15), corner[0], corner[3])).toBe(true);
    expect(run(corner)).toEqual({ points: given, crossing: 0 });
    // The same corner 12 cm further north: off the shortcut, the attach point still on the plaza's side.
    expect(run(plaza)).toEqual({ points: [given[0], ...given.slice(2)], crossing: 0 });
  });

  // The spur (−3 000, 0) between (0, 20) and (15 000, 0); the part comes back to a point 6 cm above the spur's long edge,
  // in the sliver its shortcut cuts off (c-03 S5).
  const poked = (b: Partial<RoutePoint> = {}): S4Route => ({
    ...spur,
    points: [{ at: P(0, 10000), pin: 'attach', pinId: 'plaza:0' }, { at: P(0, 20) }, { at: P(-3000, 0) }, { at: P(15000, 0) }, { at: P(15000, 5000), ...b }, { at: P(6000, 5000) }, { at: P(5000, 6) }, { at: P(4000, 5000) }, { at: P(4000, 10000), pin: 'gate', pinId: 'gate:a' }],
  });
  const graphOf = (r: S4Route, plaza?: LatticePoint[]): string[] => {
    const site = smallSite(1);
    const { k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const c = commitRoutes([r], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500, ...(plaza === undefined ? {} : { plaza }) });
    expect(c.ok, c.ok ? '' : c.detail).toBe(true);
    if (!c.ok) return [];
    expect(selfContacts(c.value.graph.routes[0].points.map((p) => p.at))).toEqual([]);
    for (const x of c.value.spines) expect(selfContacts(x)).toEqual([]);
    return c.value.graph.routes[0].points.map((p) => key(p.at));
  };
  it("a shortcut that crosses the part's own course is cut there; where the loop holds a held point the street runs through that one alone", { timeout: 60_000 }, () => {
    expect(selfContacts(poked().points.map((p) => p.at))).toEqual([]);
    expect(graphOf(poked())).toEqual(['0,10000', '0,20', '5000,6', '4000,5000', '4000,10000']);
    expect(graphOf(poked({ held: true }))).toEqual(['0,10000', '0,20', '15000,5000', '4000,5000', '4000,10000']);
  });
  it("the cut's new join keeps off the plaza too: across it the part stays as given, beside it the cut is made (c-03 S6; N-s5c-1)", { timeout: 60_000 }, () => {
    // At x = 2 400 – 2 600 the shortcut (0, 20) → (15 000, 0) runs at y 17, the new join (0, 20) → (5 000, 6) at 13.
    const plazaTo = (y: number): LatticePoint[] => [P(2400, 1), P(2600, 1), P(2600, y), P(2400, y)];
    expect(graphOf(poked(), plazaTo(15))).toEqual(poked().points.map((p) => key(p.at)));
    expect(graphOf(poked(), plazaTo(12))).toEqual(['0,10000', '0,20', '5000,6', '4000,5000', '4000,10000']);
  });
  it('a deck span after a cut spur stays on its deck (c-03 S6; N-s5c-2)', { timeout: 60_000 }, () => {
    const deck = (x: number, o: number): RoutePoint => ({ at: P(x, 0), pin: 'deck_end', pinId: 'bridge:0', pinOrdinal: o });
    const over: S4Route = { ...spur, points: [{ at: P(0, 10000), pin: 'attach', pinId: 'plaza:0' }, { at: P(0, 20) }, { at: P(-3000, 0) }, { at: P(15000, 0) }, deck(17500, 0), deck(20000, 1), { at: P(22500, 0) }, { at: P(25000, 0), pin: 'gate', pinId: 'gate:a' }], spans: [{ at: 4, bridge: 'bridge:0' }] };
    const site = smallSite(1);
    const { k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const r = commitRoutes([over], k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    expect(r.ok, r.ok ? '' : r.detail).toBe(true);
    if (!r.ok) return;
    const g = r.value.graph;
    expect(g.routes[0].points.map((p) => key(p.at))).toEqual(['0,10000', '0,20', '15000,0', '17500,0', '20000,0', '22500,0', '25000,0']);
    expect(g.routes[0].spans).toEqual([{ at: 3, bridge: 'bridge:0' }]);
    expect(g.chains.filter((c) => c.span !== null).map((c) => c.nodes.map((n) => key(g.nodes[n].at)))).toEqual([['17500,0', '20000,0']]);
  });
  it('a part given with its segment from the attach point across its own course is cut there too', { timeout: 60_000 }, () => {
    const across: S4Route = { ...spur, points: [{ at: P(0, 0), pin: 'attach', pinId: 'plaza:0' }, { at: P(5000, 0) }, { at: P(5000, 3000) }, { at: P(2500, 3000) }, { at: P(2500, -3000) }, { at: P(2500, -10000), pin: 'gate', pinId: 'gate:a' }] };
    expect(graphOf(across)).toEqual(['0,0', '2500,-3000', '2500,-10000']);
  });
});

describe('a junction merge whose cut would cross the plaza is not made (c-03 S5)', () => {
  it('commitRoutes hands the graph its obstacle sides', { timeout: 60_000 }, () => {
    // graph.test.ts's merge that makes a route cross itself: the cut's new join runs (0, 300) → (3 000, 600).
    const pt = (x: number, y: number, pin?: RoutePoint['pin'], pinId?: string): RoutePoint => ({ at: P(x, y), ...(pin === undefined ? {} : { pin, pinId }) });
    const part = (id: string, order: number, points: RoutePoint[]): S4Route => ({ id: `${id}/in`, order, part: 'inward', class: 'primary', points, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id } });
    const routes = [
      part('gate:r', 0, [pt(0, 300, 'attach', 'plaza:0'), pt(6000, 300), pt(6000, -2000), pt(4000, -2000), pt(3000, 0), pt(2000, -2000), pt(0, -4000, 'gate', 'gate:r')]),
      part('gate:c', 1, [pt(3000, 600, 'attach', 'plaza:0'), pt(3000, 3000), pt(5000, 6000, 'gate', 'gate:c')]),
      part('gate:d', 2, [pt(3000, 0), pt(3000, -3000), pt(3000, -6000, 'gate', 'gate:d')]),
    ];
    const merges = (plaza?: LatticePoint[]): number => {
      const site = smallSite(1);
      const { k } = kernelFor(site);
      expect(commitOuterRing(site, k).ok).toBe(true);
      const r = commitRoutes(routes, k, { tables: tableView(), rung: 'CITY', spacingCm: 2500, ...(plaza === undefined ? {} : { plaza }) });
      expect(r.ok, r.ok ? '' : r.detail).toBe(true);
      return r.ok ? r.value.report.merges.length : -1;
    };
    expect(merges()).toBe(1);
    expect(merges([P(1400, 400), P(1600, 400), P(1600, 500), P(1400, 500)])).toBe(0);
  });
});

describe('a smoothed course that crosses itself falls back alone (c-03 S5; C-0236 (12))', () => {
  it('the corner cut across a held point standing in it: that chain keeps its simplified course, the other its smoothed one, in one batch', { timeout: 60_000 }, () => {
    const part = (id: string, order: number, pts: readonly (readonly [number, number])[], held: number): S4Route => ({
      id: `${id}/in`,
      order,
      part: 'inward',
      class: 'primary',
      points: pts.map(([x, y], i): RoutePoint => ({ at: P(x, y), ...(i === 0 ? { pin: 'attach', pinId: 'plaza:0' } : i === pts.length - 1 ? { pin: 'gate', pinId: id } : i === held ? { held: true } : {}) })),
      spans: [],
      from: { kind: 'plaza', id: 'plaza:0' },
      to: { kind: 'gate', id },
    });
    // The part turns north at (10 000, 0) and comes back to the held point (9 300, 700) inside that corner, between it
    // and the curve corner cutting lays there.
    const a = part('gate:a', 0, [[0, 0], [2500, 0], [5000, 0], [7500, 0], [10000, 0], [10000, 2500], [10000, 5000], [10000, 7500], [10000, 10000], [5000, 10000], [5000, 5000], [9300, 700], [4000, 3000], [-3000, 3000], [-3000, 8000]], 11);
    const b = part('gate:b', 1, [[-10000, -10000], [-12500, -10000], [-15000, -10000], [-15000, -12500], [-15000, -15000]], -1);
    expect(selfContacts(a.points.map((p) => p.at))).toEqual([]);
    const site = smallSite(1);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    let batches = 0;
    const counted: Kernel = { ...k, tx: ((t: KernelTx, fn?: never) => {
      if (t.stage === STAGES.S4) batches += 1;
      return k.tx(t, fn);
    }) as Kernel['tx'] };
    const r = commitRoutes([a, b], counted, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    expect(r.ok, r.ok ? '' : r.detail).toBe(true);
    if (!r.ok) return;
    expect(batches).toBe(1);
    expect(r.value.report.unsmoothed).toBe(1);
    for (const x of r.value.spines) expect(selfContacts(x)).toEqual([]);
    expect(r.value.spines[1].length).toBeGreaterThan(b.points.length);
    for (const [id, edges] of wayEdges(plat)) expect(() => wayLine(edges), id).not.toThrow();
  });
});

describe('a town whose street would pass itself within attractCm is committed (c-03 S6; N-s5-1)', () => {
  // §3.6's insertion lays a segment through a vertex that near, so the way branched there and the whole town was refused,
  // on the lattice courses too: a held point keeps its place through every smoothing.
  const pt = (x: number, y: number, more: Partial<RoutePoint> = {}): RoutePoint => ({ at: P(x, y), ...more });
  const part = (id: string, order: number, points: RoutePoint[]): S4Route => ({ id: `${id}/in`, order, part: 'inward', class: 'primary', points, spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id } });
  const attach = { pin: 'attach', pinId: 'plaza:0' } as const;
  const commit = (routes: S4Route[]): { batches: number; r: ReturnType<typeof commitRoutes> } => {
    const site = smallSite(1);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    let batches = 0;
    const counted: Kernel = { ...k, tx: ((t: KernelTx, fn?: never) => {
      if (t.stage === STAGES.S4) batches += 1;
      return k.tx(t, fn);
    }) as Kernel['tx'] };
    const r = commitRoutes(routes, counted, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    // Every way is one open path between the two ends of its own courses: the kernel takes some streets that are folded
    // back on themselves, and what it lays then ends at the fold.
    if (r.ok) {
      const { spines, chainWay } = r.value;
      for (const [id, edges] of wayEdges(plat)) {
        const line = wayLine(edges);
        const ends = spines.filter((_c, i) => chainWay[i] === id).flatMap((c) => [key(c[0]), key(c[c.length - 1])]);
        expect([key(line[0]), key(line[line.length - 1])].sort(), id).toEqual(ends.filter((e) => ends.indexOf(e) === ends.lastIndexOf(e)).sort());
      }
    }
    return { batches, r };
  };

  it("where a fold's join passes a held point of the street, and where a merged junction's street does", { timeout: 60_000 }, () => {
    // graph.test.ts's two courses: the join 25.5 cm off (9 000, 4 036), the moved segment 9.6 cm off (1 000, 310).
    const a = part('gate:a', 0, [pt(0, 0, attach), pt(2500, 0), pt(5000, 0), pt(20000, 0), pt(22500, 0, { pin: 'gate', pinId: 'gate:a' })]);
    const b = part('gate:b', 1, [pt(0, 0, attach), pt(2500, 2000), pt(5000, 2000), pt(7500, 2000), pt(10000, 2000), pt(12000, 7000), pt(8000, 9000), pt(9000, 4036, { held: true }), pt(3000, 5000), pt(0, 15000, { pin: 'gate', pinId: 'gate:b' })]);
    const folded = commit([a, b]).r;
    expect(folded.ok, folded.ok ? '' : folded.detail).toBe(true);
    if (folded.ok) expect(folded.value.report.folds).toHaveLength(1);
    const r = part('gate:r', 0, [pt(0, 0, attach), pt(2000, 0), pt(4000, 0), pt(4000, 3500), pt(1000, 3500), pt(1000, 310, { held: true }), pt(200, 3500), pt(-2000, 6000, { pin: 'gate', pinId: 'gate:r' })]);
    const c = part('gate:c', 1, [pt(2000, 600, attach), pt(2000, 2000), pt(9000, 9000, { pin: 'gate', pinId: 'gate:c' })]);
    const d = part('gate:d', 2, [pt(2000, -6000, { pin: 'gate', pinId: 'gate:d' }), pt(2000, 0)]);
    const merged = commit([r, c, d]).r;
    expect(merged.ok, merged.ok ? '' : merged.detail).toBe(true);
    if (merged.ok) expect(merged.value.report.keptApart.map((x) => x.why)).toEqual(['crossing']);
    // Its own held point 35 cm from the junction it is moved to: the whole town was refused.
    const beside = part('gate:r', 0, [pt(0, 0, attach), pt(2000, 0), pt(4000, 0), pt(4000, 3500), pt(1000, 3500), pt(1972, 621, { held: true }), pt(200, 3500), pt(-2000, 6000, { pin: 'gate', pinId: 'gate:r' })]);
    const onto = commit([beside, c, d]);
    expect(onto.r.ok, onto.r.ok ? '' : onto.r.detail).toBe(true);
    if (onto.r.ok) expect([onto.batches, onto.r.value.report.merges.length]).toEqual([1, 1]);
  });

  it('where a street comes in with a held point within √2 · 26 cm of its own junction: the loop between them goes, and one that holds a held point stays', { timeout: 60_000 }, () => {
    // Outside the corner (10 000, 0), where a road ends: 35.4 cm off, and 38.2.
    const by = (x: number, y: number, from: RoutePoint[] = [pt(0, 0, attach)], top: Partial<RoutePoint> = {}): S4Route => part('gate:a', 0, [...from, pt(2500, 0), pt(5000, 0), pt(7500, 0), pt(10000, 0), pt(10000, 2500), pt(10000, 5000, top), pt(15000, 5000), pt(15000, 0), pt(x, y, { held: true }), pt(10000, -5000), pt(10000, -12000, { pin: 'gate', pinId: 'gate:a' })]);
    const road = part('gate:c', 1, [pt(5000, -12000, { pin: 'gate', pinId: 'gate:c' }), pt(5000, -5000), pt(7500, -2500), pt(10000, 0)]);
    const laid = (routes: S4Route[]): { batches: number; course: string[] } => {
      const { batches, r } = commit(routes);
      expect(r.ok, r.ok ? '' : r.detail).toBe(true);
      return { batches, course: r.ok ? r.value.graph.routes[0].points.map((p) => key(p.at)) : [] };
    };
    expect(laid([by(10025, -25), road])).toEqual({ batches: 1, course: ['0,0', '2500,0', '5000,0', '7500,0', '10000,0', '10025,-25', '10000,-5000', '10000,-12000'] });
    expect(laid([by(10027, -27), road])).toEqual({ batches: 1, course: by(10027, -27).points.map((p) => key(p.at)) });
    // No road ends there and the loop holds a held point: it stays, and the spur (−3 000, 0) before it is cut all the same.
    const kept = by(10025, -25, [pt(0, 20, attach), pt(-3000, 0)], { held: true });
    expect(laid([kept])).toEqual({ batches: 1, course: kept.points.filter((p) => p.at.x !== -3000).map((p) => key(p.at)) });
  });

  describe('a smoothed course within that reach of a point falls back alone, in one batch', () => {
    // The corner cut at (10 000, 0) runs 12.7 cm outside the held point (8 743, 1 257), and 29.7 cm outside (8 731, 1 269).
    const [near, off] = [pt(8743, 1257, { held: true }), pt(8731, 1269, { held: true })];
    const a = (h: RoutePoint): S4Route => part('gate:a', 0, [pt(0, 0, attach), pt(2500, 0), pt(5000, 0), pt(7500, 0), pt(10000, 0), pt(10000, 2500), pt(10000, 5000), pt(10000, 7500), pt(10000, 10000), pt(5000, 10000), pt(5000, 5000), h, pt(4000, 3000), pt(-3000, 3000), pt(-3000, 8000, { pin: 'gate', pinId: 'gate:a' })]);
    const run = (...routes: S4Route[]): { batches: number; unsmoothed: number } => {
      const { batches, r } = commit(routes);
      expect(r.ok, r.ok ? '' : r.detail).toBe(true);
      return { batches, unsmoothed: r.ok ? r.value.report.unsmoothed : -1 };
    };

    const b = part('gate:b', 1, [pt(-10000, -10000, attach), pt(-12500, -10000), pt(-15000, -10000), pt(-15000, -12500), pt(-15000, -15000, { pin: 'gate', pinId: 'gate:b' })]);

    it('of its own chain', { timeout: 60_000 }, () => {
      expect(run(a(near), b)).toEqual({ batches: 1, unsmoothed: 1 });
      expect(run(a(off), b)).toEqual({ batches: 1, unsmoothed: 0 });
    });

    it("folded back at its first corner, as a town's street was (relief-3000 at 900 ha, seed 6: all seven of its chains were laid unsmoothed)", { timeout: 60_000 }, () => {
      // Its smoothed course starts (-725, -4213) (-218, -4194) (-415, -4225): the third point stands 24 cm beside the first segment.
      const hook = part('gate:a', 0, [pt(-725, -4213, attach), pt(177, -4180), pt(-2432, -4676), pt(-4877, -4662), pt(-6293, -2439), pt(-7411, 284), pt(-8981, 2256), pt(-9868, 4325, { pin: 'gate', pinId: 'gate:a' })]);
      expect(run(hook, b)).toEqual({ batches: 1, unsmoothed: 1 });
    });

    it("folded back over its first point, as another town's was (seed 41): the kernel took it, and the street began at its hook's tip, 5.8 m from its place on the plaza", { timeout: 60_000 }, () => {
      // Where the road ends on it the street is bent, and its smoothed course starts (-3970, -616) (-4301, -142) (-4268, -191) (-3979, -605).
      const hook = part('gate:a', 0, [pt(-3970, -616, attach), pt(-4559, 227), pt(-4093, -1906), pt(-2669, -4325), pt(-1135, -6761), pt(-3389, -6696), pt(-6436, -6044, { pin: 'gate', pinId: 'gate:a' })]);
      const road = part('gate:c', 1, [pt(-804, -3845, { pin: 'gate', pinId: 'gate:c' }), pt(84, -4152), pt(2146, -4458), pt(5158, -4110), pt(-1135, -6761)]);
      expect(run(hook, road)).toEqual({ batches: 1, unsmoothed: 1 });
    });

    it('of the next chain of its street: a road ends on the street between the two, and those two fall back', { timeout: 60_000 }, () => {
      const c = part('gate:c', 1, [pt(20000, 15000, { pin: 'gate', pinId: 'gate:c' }), pt(15000, 12500), pt(10000, 10000)]);
      expect(run(a(near), c)).toEqual({ batches: 1, unsmoothed: 2 });
      expect(run(a(off), c)).toEqual({ batches: 1, unsmoothed: 0 });
    });

    it('of the next chain of its street, from a point of the one to a point of the other: as far as √2 · 26 cm', { timeout: 60_000 }, () => {
      // The smoothed corner has a point at (8 596, 1 092): these stand 29.7 and 38.2 cm from it, and as far from the course.
      const c = part('gate:c', 1, [pt(20000, 15000, { pin: 'gate', pinId: 'gate:c' }), pt(15000, 12500), pt(10000, 10000)]);
      const [in30, out38] = [pt(8575, 1113, { held: true }), pt(8569, 1119, { held: true })];
      expect(run(a(in30), c)).toEqual({ batches: 1, unsmoothed: 2 });
      expect(run(a(out38), c)).toEqual({ batches: 1, unsmoothed: 0 });
      // On one chain, and between two streets, that far is no meeting.
      expect(run(a(in30), b)).toEqual({ batches: 1, unsmoothed: 0 });
      // Nor between two ways of one street: it takes another street's stretch (y = 12 000) between the corner and the held point.
      const main = part('gate:m', 0, [pt(12500, 12000, attach), pt(10000, 12000), pt(7500, 12000), pt(5000, 12000), pt(2500, 12000), pt(-5000, 12000, { pin: 'gate', pinId: 'gate:m' })]);
      const twice = part('gate:t', 1, [pt(0, 0, attach), pt(2500, 0), pt(5000, 0), pt(7500, 0), pt(10000, 0), pt(10000, 2500), pt(10000, 5000), pt(10000, 7500), pt(10000, 10000), pt(7500, 10000), pt(5000, 10000), pt(2500, 10000), pt(2500, 5000), in30, pt(4000, 3000), pt(-3000, 3000), pt(-3000, 8000, { pin: 'gate', pinId: 'gate:t' })]);
      expect(run(main, twice)).toEqual({ batches: 1, unsmoothed: 0 });
      const other = part('gate:c', 1, [pt(5000, 5000, attach), pt(8575, 1113, { held: true }), pt(5000, 3000), pt(0, 4000, { pin: 'gate', pinId: 'gate:c' })]);
      const bend = part('gate:a', 0, [pt(0, 0, attach), pt(2500, 0), pt(5000, 0), pt(7500, 0), pt(10000, 0), pt(10000, 2500), pt(10000, 5000), pt(10000, 7500), pt(10000, 10000, { pin: 'gate', pinId: 'gate:a' })]);
      expect(run(bend, other)).toEqual({ batches: 1, unsmoothed: 0 });
    });

    it('of another street, though the boxes of the two stand apart', { timeout: 60_000 }, () => {
      const straight = part('gate:a', 0, [pt(0, 0, attach), pt(10000, 0), pt(20000, 0, { pin: 'gate', pinId: 'gate:a' })]);
      const below = (y: number): S4Route => part('gate:b', 1, [pt(4000, -9000, attach), pt(5000, y, { held: true }), pt(6000, -9000, { pin: 'gate', pinId: 'gate:b' })]);
      // Within 26 cm on the courses as they come the two share the point (c-03 S8).
      expect(run(straight, below(-26))).toEqual({ batches: 1, unsmoothed: 0 });
      expect(run(straight, below(-27))).toEqual({ batches: 1, unsmoothed: 0 });
      // Once smoothed only: the bow of this one, 20 cm high, stands 27 cm from the other's held point and is cut lower, to within 26; at 37 it stays clear.
      const bowed = part('gate:a', 0, [pt(0, 0, attach), pt(5000, 20), pt(10000, 0), pt(20000, 0, { pin: 'gate', pinId: 'gate:a' })]);
      expect(run(bowed, below(-7))).toEqual({ batches: 1, unsmoothed: 2 });
      expect(run(bowed, below(-17))).toEqual({ batches: 1, unsmoothed: 0 });
    });
  });
});

// Relief-3000 CITY 96 (Q318): a gate moved along its street to where the wall crosses it stands 27 cm from the node where two
// old streets part. The way between the two lands on one vertex, and on both courses the batch was refused ('insertChain … empty').
describe('streets that part less than 1 m from a gate part at the gate (c-03 S7; Q318)', () => {
  const inward = (n: number, order: number, course: readonly (readonly [number, number])[], gate: readonly [number, number]): S4Route => ({
    id: `gate:${String(n)}/in`,
    order,
    part: 'inward',
    class: 'primary',
    points: [{ at: P(0, 0), pin: 'attach', pinId: 'plaza:0', pinOrdinal: 0 }, ...course.map(([x, y]) => ({ at: P(x, y) })), { at: P(gate[0], gate[1]), pin: 'gate', pinId: `gate:${String(n)}` }],
    spans: [],
    from: { kind: 'plaza', id: 'plaza:0' },
    to: { kind: 'gate', id: `gate:${String(n)}` },
  });
  for (const first of [0, 1]) {
    it(`the part of gate:${String(first)} first: one merge into the gate, no chain under 1 m, the batch commits`, { timeout: 60_000 }, () => {
      const site = smallSite(1);
      const { plat, k } = kernelFor(site);
      expect(commitOuterRing(site, k).ok).toBe(true);
      // The fork on the town's side of gate:0.
      const short: [number, number][] = [[10_000, 0], [17_500, 0], [19_973, 0]];
      const routes = [inward(0, first, short, [20_000, 0]), inward(1, 1 - first, [...short, [19_000, 3000], [18_000, 6000]], [20_000, 9000])];
      const r = commitRoutes(routes, k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
      expect(r.ok, r.ok ? '' : r.detail).toBe(true);
      if (!r.ok) return;
      expect(r.value.report.merges).toEqual([{ kept: P(20_000, 0), merged: P(19_973, 0), distanceCm: 27 }]);
      for (const c of r.value.graph.chains) expect(c.lengthCm).toBeGreaterThanOrEqual(100);
      // Every way one open path; the way to gate:1 leaves from gate:0 where the one to gate:0 comes first.
      for (const [id, edges] of wayEdges(plat)) expect(() => wayLine(edges), id).not.toThrow();
      const at = r.value.network.junctions.filter((j) => j.kind === 'gate').map((j) => j.arms.length);
      expect(at.sort()).toEqual(first === 0 ? [1, 2] : [1, 1]);
      if (first === 0) expect(r.value.network.ways.map((w) => [w.from, w.to])).toContainEqual([{ kind: 'gate', id: 'gate:0' }, { kind: 'gate', id: 'gate:1' }]);
    });
  }
});
