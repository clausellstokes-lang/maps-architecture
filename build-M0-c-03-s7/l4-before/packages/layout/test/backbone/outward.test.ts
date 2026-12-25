// M0-c-03 (c-03 S7): where a through-road ends (§4.3 *Routes*: "gate ↔ frame edge at the gate's bearing"; *Result*). LINE 1:
// a road whose last lattice node stands less than 1 m short of the map's edge, or beyond it, ends ON the edge. LINE 2: a road
// S4 solves again, because its bridge cannot be reached at the class radius, keeps the end S3 gave it; where that end lies across
// the river it goes down along the river, over no bridge; and S4 hands on the lattice nodes of the outward courses it committed.
import { describe, expect, it } from 'vitest';
import { ok, STAGES, type KernelResult, type LatticePoint, type Seed } from '@plat/kernel';
import { approachUsable, baseArena, buildLattice, classGeometryCm, commitS3Slice, createRegistry, crossingsOf, flatFixture, registerBase, RIVER_BLUEPRINT, routeGraph, routesFromSlice, run, s3Slice, siteCosts, solve, WAY_SPAN_NODES, type PipelineStage, type RouteGraph, type S3Commit, type S3Slice, type S4Output } from '../../src/index.js';
import { frameEnd, rimByGround } from '../../src/backbone/stage.js';
import { edgesWith, handBuildRiver, kernelFor, key, LEVEL, P, riverRing, runSite, smallSite, T, wayEdges, wayLine, waysWith, type Run, type Site0 } from './support.js';

type XY = { readonly x: number; readonly y: number };

/** The frame's sides: x0, y0, x1, y1. */
function boxOf(ring: readonly XY[]): [number, number, number, number] {
  return [Math.min(...ring.map((p) => p.x)), Math.min(...ring.map((p) => p.y)), Math.max(...ring.map((p) => p.x)), Math.max(...ring.map((p) => p.y))];
}

describe('a through-road that ends less than 1 m from the map edge is brought onto it (c-03 S7, LINE 1)', () => {
  // The frame 100 m square; the road comes from the west.
  const FRAME = [P(0, 0), P(10_000, 0), P(10_000, 10_000), P(0, 10_000)];

  it("frameEnd: the frame point takes the node's place under 1 m, stands beyond it from 1 m on; a node past the line goes to its foot; one on the line stays", () => {
    const from = P(8000, 5000);
    expect(frameEnd(from, P(9937, 5000), FRAME)).toEqual({ at: P(10_000, 5000), beyond: false });
    expect(frameEnd(from, P(9901, 5000), FRAME)).toEqual({ at: P(10_000, 5000), beyond: false });
    expect(frameEnd(from, P(9900, 5000), FRAME)).toEqual({ at: P(10_000, 5000), beyond: true });
    expect(frameEnd(from, P(10_000, 5000), FRAME)).toBeNull();
    expect(frameEnd(from, P(10_009, 5000), FRAME)).toEqual({ at: P(10_000, 5000), beyond: false });
    // Beyond the line and turned along it or back over it: the foot, never a point of another side.
    expect(frameEnd(P(10_009, 3000), P(10_009, 5000), FRAME)).toEqual({ at: P(10_000, 5000), beyond: false });
    expect(frameEnd(P(10_400, 3000), P(10_009, 5000), FRAME)).toEqual({ at: P(10_000, 5000), beyond: false });
    // Near the line in one axis and far along it in the other: a point of its own, as it always was.
    expect(frameEnd(P(8000, 4900), P(9937, 4910), FRAME)).toEqual({ at: P(10_000, 4910), beyond: false });
    expect(frameEnd(P(9900, 2000), P(9937, 5000), FRAME)).toEqual({ at: P(9999, 10_000), beyond: true });
    // The lower and the left sides alike.
    expect(frameEnd(P(2000, 5000), P(37, 5000), FRAME)).toEqual({ at: P(0, 5000), beyond: false });
    expect(frameEnd(P(5000, 2000), P(5000, -9), FRAME)).toEqual({ at: P(5000, 0), beyond: false });
  });

  /** The outward part of the gate whose road ends nearest the frame's east side, its last node put `short` cm inside that side and `north` cm north of the node before it; `faces` the water the parts are read against. */
  function eastRoad(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0): { points: S4Output['routes'][number]['points']; node: LatticePoint; before: LatticePoint; bearing: number; gate: XY; unserved: string[] } {
    const site = smallSite(1, undefined, LEVEL);
    const slice = s3Slice(site, { requestedBearingsCdeg: [9000] });
    const { k } = kernelFor(site);
    const c = commitS3Slice(slice, k);
    if (!c.ok) throw new Error('S3 refused');
    const s = c.value.slice;
    const x1 = boxOf(site.frameRing)[2];
    const gate = s.gates.reduce((a, b) => (s.lattice.points[(s.routes.find((q) => q.ordinal === a.ordinal)?.nodes ?? []).at(-1) ?? 0].x >= s.lattice.points[(s.routes.find((q) => q.ordinal === b.ordinal)?.nodes ?? []).at(-1) ?? 0].x ? a : b));
    const nodes = s.routes.find((q) => q.ordinal === gate.ordinal)?.nodes ?? [];
    const last = nodes[nodes.length - 1];
    const before = s.lattice.points[nodes[nodes.length - 2]];
    const node = P(x1 - short, before.y + north);
    const made: S3Slice = { ...s, lattice: { ...s.lattice, points: s.lattice.points.map((p, i) => (i === last ? node : p)), costs: { ...s.lattice.costs, water: { ...s.lattice.costs.water, faces: faces.map((f) => f.slice()) } } } };
    const r = routesFromSlice(made, c.value, routeGraph(made.lattice));
    const part = r.routes.find((q) => q.id === `gate:${String(gate.ordinal)}/out`);
    if (part === undefined) throw new Error('no outward part');
    return { points: part.points, node, before, bearing: part.to.kind === 'bearing' ? part.to.bearingCdeg : -1, gate: gate.at, unserved: r.unserved };
  }

  it('a made route: 63 cm inside and 9 cm beyond it ends on the line, with no point more; 2 m inside it gets the extra point; on the line it is unchanged', { timeout: 60_000 }, () => {
    const on = eastRoad(0);
    expect(on.points.at(-1)).toEqual({ at: on.node, pin: 'frame' });
    for (const short of [63, 99, -9]) {
      const r = eastRoad(short);
      expect(r.points.at(-1), String(short)).toEqual({ at: on.node, pin: 'frame' });
      expect(r.points.at(-2)?.at, String(short)).toEqual(r.before);
      expect(r.points, String(short)).toEqual(on.points);
      // Its bearing is that of the end it has.
      expect(r.bearing).toBe(on.bearing);
    }
    const far = eastRoad(200);
    expect(far.points).toHaveLength(on.points.length + 1);
    expect(far.points.slice(-2)).toEqual([{ at: far.node }, { at: on.node, pin: 'frame' }]);
  });

  it('across water it ends at its node, 63 cm short of the line as 2 m short of it (C-0250)', { timeout: 60_000 }, () => {
    const x1 = eastRoad(0).node.x;
    for (const short of [63, 200]) {
      const r = eastRoad(short, [riverRing(x1 - 40, x1 - 20, -90_000, 90_000)]);
      expect(r.unserved).toEqual([]);
      expect(r.points.at(-1), String(short)).toEqual({ at: r.node, pin: 'frame' });
      expect(r.points.at(-2)?.at, String(short)).toEqual(r.before);
    }
    // A pool of 2 cm on the straight line to the foot of a node beyond the line, on neither the road's last edge nor the step to the foot.
    const dry = eastRoad(-9, [], 2000);
    expect(dry.points.at(-1)).toEqual({ at: P(x1, dry.node.y), pin: 'frame' });
    const y = Math.round(dry.before.y + (2000 * (x1 - 10 - dry.before.x)) / (x1 - dry.before.x));
    const pool = eastRoad(-9, [[P(x1 - 10, y - 1), P(x1 - 9, y - 1), P(x1 - 10, y + 1)]], 2000);
    expect(pool.unserved).toEqual([]);
    expect(pool.points.at(-1)).toEqual({ at: dry.node, pin: 'frame' });
  });

  for (const seed of [1, 2, 3]) {
    it(`flat CITY ${String(seed)}: each road out reaches the map border`, { timeout: 120_000 }, () => {
      const r = runSite(flatFixture(seed));
      const border = new Set(edgesWith(r.plat, 'border').flatMap((e) => [key(e.a), key(e.b)]));
      const ways = wayEdges(r.plat);
      const ends = r.s4.network.ways.filter((w) => w.to.kind === 'bearing');
      expect(ends.length).toBeGreaterThanOrEqual(3);
      for (const w of ends) {
        const line = wayLine(ways.get(w.id) ?? []);
        expect([line[0], line[line.length - 1]].filter((p) => border.has(key(p))), w.id).toHaveLength(1);
      }
    });
  }
});

// A river 20 m wide south of a small town whose bridge no road may use: `through`'s radius is 100 km here, so S3's road over it
// is given up (F-ROUTE). S3's own ends stand on the south side of the map.
describe('a road S4 solves again keeps its own end at the frame (c-03 S7, LINE 2)', () => {
  const SITE: Site0 = { id: 'bridge:0', a: P(0, -58_000), b: P(0, -60_000) };
  const tight = waysWith('through', 'minRadiusM', 100_000, LEVEL);
  /** The town with the river from x0 to x1, a road asked to the south. */
  const town = (seed: number, x0: number, x1: number, tables = tight): Run => {
    const ring = riverRing(x0, x1, -60_000, -58_000);
    return runSite(smallSite(seed, { faces: [ring], decks: [SITE] }, tables), { prepare: (k) => handBuildRiver(k, ring, [SITE]), slice: { requestedBearingsCdeg: [18_000] } });
  };
  /** The gates whose road S3 laid over the bridge. */
  const over = (r: Run): { ordinal: number; nodes: number[]; own: number }[] => r.slice.gates.flatMap((g) => {
    const nodes = r.slice.routes.find((q) => q.ordinal === g.ordinal)?.nodes ?? [];
    const own = nodes[nodes.length - 1];
    const pts = r.slice.lattice.points;
    const crosses = nodes.some((n, i) => i > g.routeIndex && i + 1 < nodes.length && Math.abs(pts[n].x) < 5000 && pts[n].y > -59_000 !== pts[nodes[i + 1]].y > -59_000);
    return crosses ? [{ ordinal: g.ordinal, nodes, own }] : [];
  });
  const outOf = (r: Run, ordinal: number): S4Output['routes'][number] => {
    const q = r.s4.routes.find((x) => x.id === `gate:${String(ordinal)}/out`);
    if (q === undefined) throw new Error(`gate:${String(ordinal)} has no road`);
    return q;
  };

  it('own end on this bank, round the river: the new course ends there', { timeout: 60_000 }, () => {
    const r = town(2, -70_000, 70_000);
    const given = over(r);
    expect(given.length).toBeGreaterThan(0);
    for (const g of given) {
      const id = `gate:${String(g.ordinal)}/out`;
      expect(r.s4.report.rungs.filter((x) => x.route === id)).toEqual([{ route: id, rung: 'another_site', from: SITE.id, to: null, held: true }]);
      const row = r.s4.outward.find((x) => x.ordinal === g.ordinal);
      expect(row?.nodes.at(-1)).toBe(g.own);
      expect(outOf(r, g.ordinal).spans).toEqual([]);
      expect(r.slice.lattice.points[g.own].y).toBeLessThan(-95_000);
    }
  });

  it('own end across the river: it ends at the rim node nearest to it that the ground reaches, over no bridge, and the rung says so', { timeout: 60_000 }, () => {
    const r = town(2, -100_000, 100_000);
    const given = over(r);
    expect(given.length).toBeGreaterThan(0);
    const { points, rim, graph } = r.slice.lattice;
    for (const g of given) {
      const id = `gate:${String(g.ordinal)}/out`;
      expect(r.s4.report.rungs.filter((x) => x.route === id)).toEqual([
        { route: id, rung: 'another_site', from: SITE.id, to: null, held: false, why: 'no other site in the band' },
        { route: id, rung: 'extra_bridge', held: false, why: 'notBuilt(M1)' },
        { route: id, rung: 'another_site', from: SITE.id, to: null, held: true, target: 'bank' },
      ]);
      // The town's bank of the river, all of it outside the wall: the nearest of its rim nodes to the road's own end, read here by hand.
      let want = -1;
      let bd = Infinity;
      for (let i = 0; i < graph.n; i += 1) {
        const d = Math.hypot(points[i].x - points[g.own].x, points[i].y - points[g.own].y);
        if (rim[i] === 1 && points[i].y > -58_000 && d < bd) [want, bd] = [i, d];
      }
      expect(points[g.own].y).toBeLessThan(-60_000);
      const nodes = r.s4.outward.find((x) => x.ordinal === g.ordinal)?.nodes ?? [];
      expect(nodes.at(-1)).toBe(want);
      for (const n of nodes) expect(points[n].y).toBeGreaterThan(-58_000);
      expect(outOf(r, g.ordinal).spans).toEqual([]);
    }
    expect(r.s4.report.unserved).toEqual([]);
    for (const b of r.s4.bridges) expect(b.state).toBe('site');
  });

  it('a route kept as given is unchanged, and the record holds its own nodes for it, the last inside the edge first', { timeout: 60_000 }, () => {
    const r = town(2, -100_000, 100_000, LEVEL);
    expect(over(r).length).toBeGreaterThan(0);
    expect(r.s4.report.rungs).toEqual([]);
    expect(r.s4.outward.map((x) => x.ordinal)).toEqual(r.slice.gates.map((g) => g.ordinal).sort((a, b) => a - b));
    for (const g of r.slice.gates) {
      const nodes = r.slice.routes.find((q) => q.ordinal === g.ordinal)?.nodes ?? [];
      const row = r.s4.outward.find((x) => x.ordinal === g.ordinal);
      expect(row?.nodes).toEqual(nodes.slice(g.routeIndex));
      expect(r.slice.levelSet.selected[row?.nodes[0] ?? -1]).toBe(1);
      expect(r.slice.levelSet.selected[row?.nodes[1] ?? -1]).toBe(0);
    }
  });

  /**
   * The town of `faces` and `decks` with one road made here: from the end of the corridor of the gate nearest to the slanted
   * bridge, over that bridge, to the rim node on the south side nearest to `x`. No road can turn onto it at the class radius.
   */
  const madeOver = (seed: number, faces: readonly (readonly LatticePoint[])[], slant: Site0, others: readonly Site0[], x: number): { made: S3Slice; commit: S3Commit; rg: RouteGraph; ordinal: number; id: string } => {
    const site = smallSite(seed, { faces: faces.map((f) => f.slice()), decks: [slant, ...others] }, LEVEL);
    const { k } = kernelFor(site);
    const c = commitS3Slice(s3Slice(site), k);
    if (!c.ok) throw new Error('S3 refused');
    const s = c.value.slice;
    const { points, rim } = s.lattice;
    const rg = routeGraph(s.lattice);
    const far = (g: { at: XY }): number => Math.hypot(g.at.x - slant.a.x, g.at.y - slant.a.y);
    const g = s.gates.reduce((a, b) => (far(a) <= far(b) ? a : b));
    const nodes = s.routes.find((q) => q.ordinal === g.ordinal)?.nodes ?? [];
    const at = g.routeIndex + 1 + WAY_SPAN_NODES;
    const mask = Uint8Array.from(s.levelSet.selected, (v) => (v === 1 ? 0 : 1));
    for (const n of nodes.slice(g.routeIndex + 1, at)) mask[n] = 0;
    const south = points.reduce((b, p, i) => (rim[i] === 1 && p.y < -95_000 && (b === -1 || Math.abs(p.x - x) < Math.abs(points[b].x - x)) ? i : b), -1);
    const own = solve(rg, [nodes[at]], [south], { class: 'through', mask, excludedDecks: new Set(others.map((d) => d.id)) });
    if (!own.ok) throw new Error('the case has no road over the slanted bridge');
    expect(crossingsOf(rg, own.nodes).map((q) => q.deck.id)).toEqual([slant.id]);
    const made: S3Slice = { ...s, routes: s.routes.map((q) => (q.ordinal === g.ordinal ? { ...q, nodes: [...nodes.slice(0, at), ...own.nodes] } : q)) };
    return { made, commit: c.value, rg, ordinal: g.ordinal, id: `gate:${String(g.ordinal)}/out` };
  };

  it('to that rim node the course stays dry, though a bridge it could use would shorten it', { timeout: 60_000 }, () => {
    // An arm of the river, with a square bridge, stands between the road and the near end of the bank.
    const faces = [riverRing(-100_000, 100_000, -61_000, -57_000), riverRing(44_000, 46_000, -56_900, 0)];
    const slant: Site0 = { id: 'bridge:0', a: P(32_000, -57_000), b: P(28_000, -61_000) };
    const { made, commit, rg, ordinal, id } = madeOver(2, faces, slant, [{ id: 'bridge:1', a: P(44_000, -44_000), b: P(46_000, -44_000) }], 60_000);
    const r = routesFromSlice(made, commit, rg);
    expect(r.rungs.filter((x) => x.route === id).map((x) => [x.rung, x.held, x.target])).toEqual([['another_site', false, undefined], ['extra_bridge', false, undefined], ['another_site', true, 'bank']]);
    const nodes = r.outward.find((x) => x.ordinal === ordinal)?.nodes ?? [];
    const { points } = made.lattice;
    expect(crossingsOf(rg, [...nodes])).toEqual([]);
    expect(points[nodes.at(-1) ?? -1].x).toBeGreaterThan(95_000);
    // Over the arm's bridge, which such a road can turn onto, the way there is shorter.
    const at = nodes[1 + WAY_SPAN_NODES];
    const dryWay = solve(rg, [at], [nodes.at(-1) ?? -1], { class: 'through', excludedDecks: new Set(rg.decks.map((d) => d.id)) });
    const wetWay = solve(rg, [at], [nodes.at(-1) ?? -1], { class: 'through' });
    if (!dryWay.ok || !wetWay.ok) throw new Error('the case has no such way');
    expect(wetWay.cost).toBeLessThan(dryWay.cost);
    expect(crossingsOf(rg, wetWay.nodes).map((q) => [q.deck.id, approachUsable(rg, wetWay.nodes, q, classGeometryCm(T, 'through').minRadiusCm)])).toEqual([['bridge:1', true]]);
  });

  // Four rivers shut the town's land off from every side of the frame. S3's road (made here) crosses the south one by a slanted
  // bridge no road can turn onto at the class radius; the east one has a square bridge 200 m off, within the band.
  it('no ground way to the frame at all: any rim node is a target, as it was before, and the rung says so; the search cut at route.nodes stops the ladder', { timeout: 60_000 }, () => {
    const SLANT: Site0 = { id: 'bridge:0', a: P(48_000, -57_000), b: P(44_000, -61_000) };
    const SQUARE: Site0 = { id: 'bridge:1', a: P(58_000, -40_000), b: P(62_000, -40_000) };
    const faces = [riverRing(-100_000, 100_000, -61_000, -57_000), riverRing(-100_000, 100_000, 57_000, 61_000), riverRing(-62_000, -58_000, -56_900, 56_900), riverRing(58_000, 62_000, -56_900, 56_900)];
    const { made, commit, rg, ordinal, id } = madeOver(3, faces, SLANT, [SQUARE], 60_000);
    const { points, rim } = made.lattice;
    const r = routesFromSlice(made, commit, rg);
    expect(r.rungs.filter((x) => x.route === id)).toEqual([
      { route: id, rung: 'another_site', from: SLANT.id, to: null, held: false, why: 'no usable site in the band' },
      { route: id, rung: 'extra_bridge', held: false, why: 'notBuilt(M1)' },
      { route: id, rung: 'another_site', from: SLANT.id, to: SQUARE.id, held: true, target: 'rim' },
    ]);
    expect(r.unserved).not.toContain(id);
    const end = r.outward.find((x) => x.ordinal === ordinal)?.nodes.at(-1) ?? -1;
    expect(rim[end]).toBe(1);
    expect(points[end].x).toBeGreaterThan(95_000);
    // Cut at route.nodes: one work_cut and `unserved`, no second target tried (C-0085), and no row for the gate.
    const cut = routesFromSlice(made, commit, rg, { routeNodesLimit: 50 });
    expect(cut.rungs.filter((x) => x.route === id).map((x) => [x.rung, x.why])).toEqual([['work_cut', undefined], ['unserved', 'work_cut']]);
    expect(cut.unserved).toContain(id);
    expect(cut.outward.map((x) => x.ordinal)).not.toContain(ordinal);
    // With the square bridge gone no target is served: the ladder's own words, `unserved` once and last.
    const none = smallSite(3, { faces, decks: [SLANT] }, LEVEL);
    const bare: S3Slice = { ...made, lattice: { ...made.lattice, costs: { ...made.lattice.costs, water: { ...made.lattice.costs.water, decks: [SLANT] } }, graph: buildLattice(none, siteCosts(none)).graph } };
    expect(routesFromSlice(bare, commit, routeGraph(bare.lattice)).rungs.filter((x) => x.route === id)).toEqual([
      { route: id, rung: 'another_site', from: SLANT.id, to: null, held: false, why: 'no other site in the band' },
      { route: id, rung: 'extra_bridge', held: false, why: 'notBuilt(M1)' },
      { route: id, rung: 'unserved', held: true, why: 'approach' },
    ]);
  });

  it('rimByGround: the lower index on a tie, the start itself where it is the only one, -1 where the ground reaches none', () => {
    const site = smallSite(2, undefined, LEVEL);
    const lattice = buildLattice(site, siteCosts(site));
    const rg = routeGraph(lattice);
    const all = new Uint8Array(lattice.graph.n).fill(1);
    const rims = [...lattice.rim.keys()].filter((i) => lattice.rim[i] === 1);
    const inner = [...lattice.rim.keys()].find((i) => lattice.interior[i] === 1) ?? -1;
    expect(rimByGround(rg, inner, rims[7], all)).toBe(rims[7]);
    // Two rim nodes the same way off a point halfway between them (its own place in the points, read by no edge).
    const [a, b] = [rims[3], rims[4]];
    const mid = P(Math.round((lattice.points[a].x + lattice.points[b].x) / 2), Math.round((lattice.points[a].y + lattice.points[b].y) / 2));
    const twin = P(2 * mid.x - lattice.points[a].x, 2 * mid.y - lattice.points[a].y);
    const even = { ...rg, lattice: { ...lattice, points: lattice.points.map((p, i) => (i === inner ? mid : i === b ? twin : p)) } };
    for (const from of [a, b]) expect(rimByGround(even, from, inner, all)).toBe(Math.min(a, b));
    const only = new Uint8Array(lattice.graph.n);
    only[a] = 1;
    expect(rimByGround(rg, a, b, only)).toBe(a);
    only[a] = 0;
    only[inner] = 1;
    expect(rimByGround(rg, inner, b, only)).toBe(-1);
  });

  // River CITY 9: S3's road leaves by the south, over the river; its bridge is too tight. Before this round S4 sent it due west.
  it('river CITY 9: no outward course ends within 5 degrees of west; the one solved again goes down along the river', { timeout: 120_000 }, () => {
    const registry = createRegistry();
    registerBase(registry);
    const product = registry.products.get('base');
    if (product === undefined) throw new Error('no base product');
    const kept = product.stages.filter((x) => (x.id as number) <= STAGES.S5).map((x) => ((x.id as number) === STAGES.S5 ? (Object.freeze({ ...x, run: (): KernelResult<Record<string, unknown>> => ok({}) }) as PipelineStage) : x));
    product.stages.splice(0, product.stages.length, ...kept);
    const { model } = run(registry, { ...RIVER_BLUEPRINT, seed: 9 as Seed }, { kind: 'all' }, { arenas: () => [baseArena(RIVER_BLUEPRINT)] });
    const s4 = model.data.get('s4') as S4Output;
    const slice = model.data.get('s3.slice') as S3Slice;
    expect(s4.report.unserved).toEqual([]);
    const again = s4.report.rungs.filter((x) => x.held);
    expect(again.length).toBeGreaterThan(0);
    for (const x of again) expect(x.target).toBe('bank');
    for (const q of s4.routes.filter((x) => x.part === 'outward')) {
      const bearing = q.to.kind === 'bearing' ? q.to.bearingCdeg : -1;
      expect(Math.abs(bearing - 27_000), q.id).toBeGreaterThan(500);
      const row = s4.outward.find((x) => q.id === `gate:${String(x.ordinal)}/out`);
      const own = slice.routes.find((x) => x.ordinal === row?.ordinal)?.nodes ?? [];
      if (!again.some((x) => x.route === q.id)) expect(row?.nodes.at(-1), q.id).toBe(own.at(-1));
    }
  });
});
