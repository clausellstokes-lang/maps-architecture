// M0-c-03 (c-03 S7): where a through-road ends (§4.3 *Routes*: "gate ↔ frame edge at the gate's bearing"; *Result*). LINE 1:
// a road whose last lattice node stands less than 1 m short of the map's edge, or beyond it, ends ON the edge. LINE 2: a road
// S4 solves again, because its bridge cannot be reached at the class radius, keeps the end S3 gave it; where that end lies across
// the river it goes down along the river, over no bridge; and S4 hands on the lattice nodes of the outward courses it committed.
// LINE 4: a road that has come to the map's edge leaves the map there; it neither runs on along the border nor stops on a wet bank
// where dry ground leads to the edge. c-03 S12 (Q392): its way at the edge is at most 75 m long, and it goes out at a slant.
import { describe, expect, it } from 'vitest';
import { ok, STAGES, type KernelResult, type LatticePoint, type Seed } from '@plat/kernel';
import { approachUsable, baseArena, buildLattice, classGeometryCm, commitS3Slice, createRegistry, crossingsOf, flatFixture, registerBase, RIVER_BLUEPRINT, routeGraph, routesFromSlice, run, s3Slice, siteCosts, solve, WAY_SPAN_NODES, type PipelineStage, type BaseBlueprint, type Lattice, type RouteGraph, type S3Commit, type S3Slice, type S4Output } from '../../src/index.js';
import { segmentMeetsRing } from '../../src/siting/geom.js';
import { frameEnds, rimByGround, toEdge } from '../../src/backbone/stage.js';
import { edgesWith, handBuildRiver, kernelFor, key, LEVEL, P, riverRing, runSite, smallSite, T, wayEdges, wayLine, waysWith, type Run, type Site0 } from './support.js';

type XY = { readonly x: number; readonly y: number };

/** The frame's sides: x0, y0, x1, y1. */
function boxOf(ring: readonly XY[]): [number, number, number, number] {
  return [Math.min(...ring.map((p) => p.x)), Math.min(...ring.map((p) => p.y)), Math.max(...ring.map((p) => p.x)), Math.max(...ring.map((p) => p.y))];
}

/** The record `outward` has one row for each outward part S4 handed on, in their order, and none for a part it gave up. */
function rowsAreRoads(name: string, r: Pick<S4Output, 'outward' | 'routes'>): void {
  expect(r.outward.map((x) => `gate:${String(x.ordinal)}/out`), name).toEqual(r.routes.filter((q) => q.part === 'outward').map((q) => q.id));
}

describe('a through-road that ends less than 1 m from the map edge is brought onto it (c-03 S7, LINE 1)', () => {
  // The frame 100 m square; the road comes from the west.
  const FRAME = [P(0, 0), P(10_000, 0), P(10_000, 10_000), P(0, 10_000)];

  it("frameEnds: the frame point takes the node's place under 1 m, stands beyond it from 1 m on; a node past the line goes to its foot; one on the line stays", () => {
    const ends = (prev: LatticePoint, last: LatticePoint): ReturnType<typeof frameEnds> => frameEnds(prev, last, FRAME, 2500);
    const from = P(8000, 5000);
    expect(ends(from, P(9937, 5000))).toEqual([{ at: P(10_000, 5000), beyond: false }]);
    expect(ends(from, P(9901, 5000))).toEqual([{ at: P(10_000, 5000), beyond: false }]);
    expect(ends(from, P(9900, 5000))).toEqual([{ at: P(10_000, 5000), beyond: true }]);
    expect(ends(from, P(10_000, 5000))).toEqual([]);
    expect(ends(from, P(10_009, 5000))).toEqual([{ at: P(10_000, 5000), beyond: false }]);
    // Beyond the line and turned along it or back over it: the foot, never a point of another side.
    expect(ends(P(10_009, 3000), P(10_009, 5000))).toEqual([{ at: P(10_000, 5000), beyond: false }]);
    expect(ends(P(10_400, 3000), P(10_009, 5000))).toEqual([{ at: P(10_000, 5000), beyond: false }]);
    expect(ends(P(8000, 4900), P(9937, 4910))).toEqual([{ at: P(10_000, 4910), beyond: false }]);
    // The lower and the left sides alike.
    expect(ends(P(2000, 5000), P(37, 5000))).toEqual([{ at: P(0, 5000), beyond: false }]);
    expect(ends(P(5000, 2000), P(5000, -9))).toEqual([{ at: P(5000, 0), beyond: false }]);
  });

  /**
   * S4's routes with the gate whose road ends nearest the frame's east side, that road's last node put `short` cm inside that side and `north` cm north of the node before it; `faces` the water the parts are read against.
   * `row`: the node before is put so many cm inside that side.
   */
  function eastTown(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0, row?: number): { r: ReturnType<typeof routesFromSlice>; node: LatticePoint; before: LatticePoint; gate: S3Slice['gates'][number] } {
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
    const own = s.lattice.points[nodes[nodes.length - 2]];
    const before = row === undefined ? own : P(x1 - row, own.y);
    const node = P(x1 - short, before.y + north);
    const made: S3Slice = { ...s, lattice: { ...s.lattice, points: s.lattice.points.map((p, i) => (i === last ? node : i === nodes[nodes.length - 2] ? before : p)), costs: { ...s.lattice.costs, water: { ...s.lattice.costs.water, faces: faces.map((f) => f.slice()) } } } };
    return { r: routesFromSlice(made, c.value, routeGraph(made.lattice)), node, before, gate };
  }

  /** The outward part of that gate. */
  function eastRoad(short: number, faces: readonly (readonly LatticePoint[])[] = [], north = 0, row?: number): { points: S4Output['routes'][number]['points']; node: LatticePoint; before: LatticePoint; bearing: number; gate: XY; unserved: string[] } {
    const { r, node, before, gate } = eastTown(short, faces, north, row);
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

  it('straight on across water, dry to the nearest side: it ends at that side (LINE 4)', { timeout: 60_000 }, () => {
    const dry = eastRoad(200, [], 2000);
    const x1 = dry.node.x + 200;
    expect(dry.points.at(-2)).toEqual({ at: dry.node });
    // A pool of 10 cm on the way straight on, off the way to the side.
    const on = dry.points[dry.points.length - 1].at;
    const y = Math.round((dry.node.y + on.y) / 2);
    expect(on.y - dry.node.y).toBeGreaterThan(40);
    const wet = eastRoad(200, [[P(x1 - 105, y - 5), P(x1 - 95, y - 5), P(x1 - 95, y + 5), P(x1 - 105, y + 5)]], 2000);
    expect(wet.unserved).toEqual([]);
    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: P(x1, dry.node.y), pin: 'frame' }]);
  });

  it('dry straight on, across water to the nearest side: it ends at the point straight on, as with no water (LINE 4)', { timeout: 60_000 }, () => {
    const dry = eastRoad(200, [], 2000);
    const x1 = dry.node.x + 200;
    const on = dry.points[dry.points.length - 1].at;
    // A pool of 10 cm half way to the foot, more than 10 cm below the way straight on.
    const pool = [P(x1 - 105, dry.node.y - 5), P(x1 - 95, dry.node.y - 5), P(x1 - 95, dry.node.y + 5), P(x1 - 105, dry.node.y + 5)];
    expect(segmentMeetsRing(pool, dry.node, P(x1, dry.node.y))).toBe(true);
    expect(segmentMeetsRing(pool, dry.node, on)).toBe(false);
    const wet = eastRoad(200, [pool], 2000);
    expect(wet.unserved).toEqual([]);
    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: on, pin: 'frame' }]);
    expect(wet.points).toEqual(dry.points);
  });

  it('50 m inside, on an edge at 27 degrees to that side: at 30 degrees to it; across water on that way alone, the foot (c-03 S12)', { timeout: 60_000 }, () => {
    const dry = eastRoad(5000, [], 2200, 6100);
    const x1 = dry.node.x + 5000;
    expect(dry.points.slice(-3)).toEqual([{ at: dry.before }, { at: dry.node }, { at: P(x1, dry.node.y + 8500), pin: 'frame' }]);
    // A pool of 10 cm half way to that place, then one there and one half way to the foot.
    const pool = (y: number): LatticePoint[] => [P(x1 - 2505, y - 5), P(x1 - 2495, y - 5), P(x1 - 2495, y + 5), P(x1 - 2505, y + 5)];
    const wet = eastRoad(5000, [pool(dry.node.y + 4250)], 2200, 6100);
    expect(wet.unserved).toEqual([]);
    expect(wet.points.slice(-2)).toEqual([{ at: dry.node }, { at: P(x1, dry.node.y), pin: 'frame' }]);
    expect(eastRoad(5000, [pool(dry.node.y)], 2200, 6100).points).toEqual(dry.points);
    expect(eastRoad(5000, [pool(dry.node.y + 4250), pool(dry.node.y)], 2200, 6100).points.at(-1)).toEqual({ at: dry.node, pin: 'frame' });
  });

  it('a road out given up for water has no row in the record `outward`; the other gates keep theirs', { timeout: 60_000 }, () => {
    const dry = eastTown(200);
    const id = `gate:${String(dry.gate.ordinal)}/out`;
    rowsAreRoads('dry', dry.r);
    expect(dry.r.unserved).toEqual([]);
    expect(dry.r.outward.map((x) => x.ordinal)).toContain(dry.gate.ordinal);
    expect(dry.r.outward.length).toBeGreaterThan(1);
    // A pool of 10 cm on the middle of the road's own last edge.
    const [x, y] = [Math.round((dry.before.x + dry.node.x) / 2), dry.node.y];
    const wet = eastTown(200, [[P(x - 5, y - 5), P(x + 5, y - 5), P(x + 5, y + 5), P(x - 5, y + 5)]]).r;
    expect(wet.rungs).toEqual([...dry.r.rungs, { route: id, rung: 'unserved', held: true, why: 'water' }]);
    expect(wet.unserved).toEqual([id]);
    expect(wet.routes).toEqual(dry.r.routes.filter((q) => q.id !== id));
    expect(wet.outward).toEqual(dry.r.outward.filter((q) => q.ordinal !== dry.gate.ordinal));
    rowsAreRoads('wet', wet);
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
      // At its own node, or at the rim node beside it where the course comes to the edge first (LINE 4).
      const { points, rim } = r.slice.lattice;
      const end = row?.nodes.at(-1) ?? -1;
      expect(rim[end]).toBe(1);
      expect(Math.hypot(points[end].x - points[g.own].x, points[end].y - points[g.own].y)).toBeLessThan(5000);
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

  it('water before the frame at that rim node: the nearest one with dry ground there, and the road ends on the edge (LINE 4)', { timeout: 60_000 }, () => {
    const r = town(2, -100_000, 100_000);
    const { lattice } = r.slice;
    const rg = routeGraph(lattice);
    const [x0, y0, x1, y1] = boxOf(r.site.frameRing);
    for (const g of over(r)) {
      const course = r.s4.outward.find((x) => x.ordinal === g.ordinal)?.nodes ?? [];
      const n = course[course.length - 1];
      const at = lattice.points[n];
      // A pool of 10 cm half way from the node to the nearest side.
      const side = at.x - x0 < x1 - at.x ? x0 : x1;
      expect(Math.abs(side - at.x)).toBeLessThan(Math.min(at.y - y0, y1 - at.y));
      const x = Math.round((at.x + side) / 2);
      const pool = [P(x - 5, at.y - 5), P(x + 5, at.y - 5), P(x + 5, at.y + 5), P(x - 5, at.y + 5)];
      const made: S3Slice = { ...r.slice, lattice: { ...lattice, costs: { ...lattice.costs, water: { ...lattice.costs.water, faces: [...lattice.costs.water.faces, pool] } } } };
      const out = routesFromSlice(made, r.commit, rg);
      const id = `gate:${String(g.ordinal)}/out`;
      expect(out.rungs.filter((q) => q.route === id && q.held).map((q) => q.target)).toEqual(['bank']);
      const row = out.outward.find((q) => q.ordinal === g.ordinal)?.nodes ?? [];
      expect(row.at(-1)).not.toBe(n);
      expect(lattice.rim[row.at(-1) ?? -1]).toBe(1);
      expect([x0, x1]).toContain(out.routes.find((q) => q.id === id)?.points.at(-1)?.at.x);
    }
  });

  it('a route kept as given is unchanged, and the record holds its own nodes for it, the last inside the edge first', { timeout: 60_000 }, () => {
    const r = town(2, -100_000, 100_000, LEVEL);
    expect(over(r).length).toBeGreaterThan(0);
    expect(r.s4.report.rungs).toEqual([]);
    expect(r.s4.outward.map((x) => x.ordinal)).toEqual(r.slice.gates.map((g) => g.ordinal).sort((a, b) => a - b));
    rowsAreRoads('kept as given', r.s4);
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
    rowsAreRoads('river 9', s4);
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

describe('a road that has come to the map edge leaves the map there (c-03 S7, LINE 4)', () => {
  const FRAME = [P(0, 0), P(10_000, 0), P(10_000, 10_000), P(0, 10_000)];
  const STEP = 2500;

  it('frameEnds: straight on where that is at most two lattice steps away, then the foot on the nearest side; an edge nearly along the frame gives the foot alone', () => {
    // The ray of this last edge meets the north side 50.004 m on: over two steps of 25 m, under two of 26 m.
    expect(frameEnds(P(9900, 2000), P(9937, 5000), FRAME, STEP)).toEqual([{ at: P(10_000, 5000), beyond: false }]);
    expect(frameEnds(P(9900, 2000), P(9937, 5000), FRAME, 2600)).toEqual([{ at: P(9999, 10_000), beyond: true }, { at: P(10_000, 5000), beyond: false }]);
    // A slant edge 40 m from the frame, 44.7 m along its ray.
    expect(frameEnds(P(5000, 5000), P(6000, 5500), FRAME, STEP)).toEqual([{ at: P(10_000, 7500), beyond: true }, { at: P(10_000, 5500), beyond: true }]);
    // Each of the four sides may be the nearest, one step away.
    expect(frameEnds(P(2000, 5000), P(2000, 5001), FRAME, 2000)).toEqual([{ at: P(0, 5001), beyond: true }]);
    expect(frameEnds(P(5000, 2000), P(5001, 2000), FRAME, 2000)).toEqual([{ at: P(5001, 0), beyond: true }]);
    expect(frameEnds(P(5000, 8000), P(5001, 8000), FRAME, 2000)).toEqual([{ at: P(5001, 10_000), beyond: true }]);
    // No direction to go straight on in: the foot.
    expect(frameEnds(P(9000, 5000), P(9000, 5000), FRAME, STEP)).toEqual([{ at: P(10_000, 5000), beyond: true }]);
  });

  /** The sides of a made lattice in turn: a point as it is (the east side), and as it lies for the west, the north and the south side. */
  const TURNS: readonly ((p: XY) => LatticePoint)[] = [(p) => P(p.x, p.y), (p) => P(100_000 - p.x, p.y), (p) => P(p.y, p.x), (p) => P(p.y, 100_000 - p.x)];
  /**
   * What `toEdge` leaves of a course on a made lattice (frame 1 000 m square, step 25 m), its rim nodes by their indices, `faces` the water: how many nodes, the same on each of
   * the four sides, and what is left is left as it is by a second cut.
   */
  const cutOf = (points: readonly XY[], rims: (i: number) => boolean, keep = WAY_SPAN_NODES, faces: readonly (readonly XY[])[] = []): number => {
    const nodes = points.map((_p, i) => i);
    const lengths = TURNS.map((turn) => {
      const lattice = { points: points.map(turn), rim: Uint8Array.from(points, (_p, i) => (rims(i) ? 1 : 0)), frame: { minX: 0, minY: 0, maxX: 100_000, maxY: 100_000 }, spacingCm: STEP, costs: { water: { faces: faces.map((f) => f.map(turn)) } } } as unknown as Lattice;
      const left = toEdge(nodes, lattice, keep);
      expect(left).toEqual(nodes.slice(0, left.length));
      expect(toEdge(left, lattice, keep)).toEqual(left);
      return left.length;
    });
    expect(new Set(lengths).size).toBe(1);
    return lengths[0];
  };
  /** Twenty nodes straight in to the east side, then one `x` along (the 21st, index 20) and `on` nodes north from there. */
  const turning = (x: number, on: number): LatticePoint[] => [...Array.from({ length: 21 }, (_v, i) => P(x - (20 - i) * STEP, 10_000)), ...Array.from({ length: on }, (_v, i) => P(x, 10_000 + (i + 1) * STEP))];

  it('toEdge: a course ends at its first rim node, or, where its way there from its first node at the edge is longer than 75 m, at that node (c-03 S12)', () => {
    // It touches the rim (node 20), two steps after it came to the edge (node 18), and goes on for five nodes, for thirty.
    for (const on of [5, 30]) expect(cutOf(turning(100_000, on), (i) => i >= 20)).toBe(21);
    // One row inside the rim, 50 m from the frame, the rim at the last node alone: a way of 50 and of 75 m is as it is, of 125 m or more it is cut where it comes to the edge.
    for (const on of [2, 3]) expect(cutOf(turning(95_000, on), (i) => i === 20 + on), String(on)).toBe(21 + on);
    for (const on of [5, 8, 9, 30]) expect(cutOf(turning(95_000, on), (i) => i === 20 + on), String(on)).toBe(21);
    // 75 m to the centimetre, and one more.
    const last = (y: number): LatticePoint[] => [...turning(95_000, 2), P(95_000, y)];
    expect(cutOf(last(17_500), (i) => i === 23)).toBe(24);
    expect(cutOf(last(17_501), (i) => i === 23)).toBe(21);
    // The same with no rim node at all: the way to its end counts.
    expect(cutOf(last(17_500), () => false)).toBe(24);
    expect(cutOf(last(17_501), () => false)).toBe(21);
    // The edge begins 60 m from the frame.
    expect(cutOf(turning(94_000, 9), (i) => i === 29)).toBe(21);
    expect(cutOf(turning(93_999, 9), (i) => i === 29)).toBe(30);
    // A rim node is at the edge wherever it stands.
    expect(cutOf([P(80_000, 30_000), P(93_000, 30_000), P(93_000, 32_500)], (i) => i === 1, 1)).toBe(2);
    // Straight out from 60 m, and at 30 degrees to the side: as they are.
    expect(cutOf([P(80_000, 30_000), P(94_000, 30_000), P(96_500, 30_000), P(97_100, 30_000)], (i) => i === 3, 1)).toBe(4);
    expect(cutOf([P(80_000, 30_000), P(94_001, 30_000), P(95_251, 32_165), P(96_501, 34_330), P(97_501, 36_062)], (i) => i === 4, 1)).toBe(5);
  });

  it('toEdge: the way counts from the first node at the edge that comes after one farther in (c-03 S12)', () => {
    const goesIn = [P(92_500, 40_000), P(90_000, 42_500), P(92_500, 45_000)];
    // It touches the 60 m, goes in again and comes back, once within 75 m and once not.
    expect(cutOf([P(90_000, 30_000), P(95_000, 30_000), P(92_500, 31_000), P(95_000, 32_000), P(97_500, 32_000)], (i) => i === 4, 1)).toBe(2);
    expect(cutOf([P(92_500, 30_000), P(94_000, 30_000), P(93_500, 31_000), P(95_000, 32_000), P(97_500, 32_000)], (i) => i === 4, 1)).toBe(5);
    // It begins at the edge, on the rim or not, goes in and comes out: straight, or along the frame.
    for (const from of [P(95_000, 38_000), P(97_500, 38_000)]) {
      const rims = (at: number) => (i: number): boolean => i === at || (i === 0 && from.x === 97_500);
      expect(cutOf([from, ...goesIn, P(95_000, 45_000), P(97_500, 45_000)], rims(5), 1)).toBe(6);
      expect(cutOf([from, ...goesIn, P(95_000, 45_000), P(95_000, 47_500), P(95_000, 50_000), P(95_000, 52_500), P(97_500, 52_500)], rims(8), 1)).toBe(5);
      expect(cutOf([from, ...goesIn], rims(0), 1)).toBe(4);
    }
    // It never leaves the edge: the nodes the gate holds; of 75 m or less the course as it is, or up to its rim node.
    for (const keep of [1, 4, 7]) {
      expect(cutOf(turning(95_000, 30).slice(20), (i) => i === 30, keep)).toBe(keep);
      expect(cutOf(turning(95_000, 30).slice(20), () => false, keep)).toBe(keep);
      expect(cutOf(turning(97_500, 30).slice(20), () => true, keep)).toBe(keep);
    }
    expect(cutOf(turning(95_000, 3).slice(20), () => false, 1)).toBe(4);
    expect(cutOf(turning(95_000, 3).slice(20), (i) => i === 2, 1)).toBe(3);
    // What the gate holds stays where the road comes to the edge sooner, too.
    for (const keep of [1, 4, 7]) expect(cutOf(turning(95_000, 30).slice(18), (i) => i === 32, keep)).toBe(Math.max(3, keep));
  });

  it('toEdge: with water before the frame at the cut the road goes on to the first of all its next nodes at the edge with a dry way, else to its first rim node, else it is cut there (c-03 S12)', () => {
    // A ditch along the row, from below the cut to half a step below the node `dry` steps after it.
    const ditch = (dry: number): XY[] => [P(95_500, 5000), P(96_000, 5000), P(96_000, 10_000 + dry * STEP - 1250), P(95_500, 10_000 + dry * STEP - 1250)];
    const row = turning(95_000, 30);
    for (const dry of [0, 1, 2, 9, 10, 25]) expect(cutOf(row, (i) => i === 50, 4, [ditch(dry)]), String(dry)).toBe(21 + dry);
    // Water before all of them: the first rim node, or, where the road has none, the cut.
    expect(cutOf(row, (i) => i === 46 || i === 50, 4, [ditch(40)])).toBe(47);
    expect(cutOf(row, () => false, 4, [ditch(40)])).toBe(21);
    // A dry node farther in than the edge is passed over.
    const bulge = row.map((p, i) => (i === 22 || i === 23 ? P(93_000, p.y) : p));
    const gap = [[P(95_500, 5000), P(96_000, 5000), P(96_000, 14_000), P(95_500, 14_000)], [P(95_500, 16_500), P(96_000, 16_500), P(96_000, 26_000), P(95_500, 26_000)]];
    expect(cutOf(row, (i) => i === 50, 4, gap)).toBe(23);
    expect(cutOf(bulge, (i) => i === 50, 4, gap)).toBe(28);
    // At a rim node with water before the frame too, and past the ninth node on.
    expect(cutOf(turning(97_500, 12), (i) => i >= 20, 4, [[P(98_000, 5000), P(98_500, 5000), P(98_500, 36_000), P(98_000, 36_000)]])).toBe(32);
    // The gate's nodes stay whatever lies before them.
    for (const keep of [1, 4, 7]) expect(cutOf(row.slice(20), (i) => i === 30, keep, [ditch(2)])).toBe(Math.max(3, keep));
  });

  it('frameEnds: from a road cut more than a step and a half before the frame it goes on straight, or at some 30 degrees to the side, no farther than the corner; nearer than that all is as it was (c-03 S12)', () => {
    const BIG = [P(0, 0), P(100_000, 0), P(100_000, 100_000), P(0, 100_000)];
    const BACK: readonly ((q: XY) => XY)[] = [(q) => q, (q) => ({ x: 100_000 - q.x, y: q.y }), (q) => ({ x: q.y, y: q.x }), (q) => ({ x: 100_000 - q.y, y: q.x })];
    /** The places from a node `inset` cm inside the east side at height y, for a road that heads up along it and `degrees` towards it (away from it below 0, down it past 90); the same on the other three sides. */
    const ends = (inset: number, degrees: number, y = 50_000): string[] => {
      const a = (degrees * Math.PI) / 180;
      const last = { x: 100_000 - inset, y };
      const prev = { x: last.x - Math.round(100_000 * Math.sin(a)), y: last.y - Math.round(100_000 * Math.cos(a)) };
      const all = TURNS.map((turn, i) => frameEnds(turn(prev), turn(last), BIG, STEP).map((e) => key(BACK[i](e.at))));
      for (const places of all) expect(places).toEqual(all[0]);
      return all[0];
    };
    // 50 m from the side. At 31 degrees to it straight on; at 29 it is turned to 85 m along; the foot after either.
    expect(ends(5000, 31)).toEqual(['100000,58321', '100000,50000']);
    expect(ends(5000, 29)).toEqual(['100000,58500', '100000,50000']);
    expect(ends(5000, 151)).toEqual(['100000,41500', '100000,50000']);
    expect(ends(5000, 0)).toEqual(['100000,58500', '100000,50000']);
    expect(ends(5000, -20)).toEqual(['100000,58500', '100000,50000']);
    // Square to the side, towards it or away from it, and with no direction: the foot alone.
    expect(ends(5000, 90)).toEqual(['100000,50000']);
    expect(ends(5000, -90)).toEqual(['100000,50000']);
    expect(frameEnds(P(95_000, 50_000), P(95_000, 50_000), BIG, STEP)).toEqual([{ at: P(100_000, 50_000), beyond: true }]);
    // The corner stands 70 m on.
    expect(ends(5000, 20, 93_000)).toEqual(['100000,100000', '100000,93000']);
    // Straight on lies on the other side, 91 m on, under twice 50 m: that is no way out of this one. Within two steps it is, as it was.
    expect(ends(5000, 10, 91_000)).toEqual(['100000,99500', '100000,91000']);
    expect(ends(4900, 2, 95_050)).toEqual(['95273,100000', '100000,95050']);
    // A step and a half: straight on where that is within two steps, else the foot; one centimetre more, and it is turned.
    expect(ends(3750, 50)).toEqual(['100000,53147', '100000,50000']);
    for (const a of [31, 29, 0]) expect(ends(3750, a)).toEqual(['100000,50000']);
    expect(ends(3751, 29)).toEqual(['100000,56377', '100000,50000']);
  });

  it('rimByGround: a node with dry ground before the frame goes before a nearer one without; of equals the nearest, then the lower index', () => {
    const site = smallSite(2, undefined, LEVEL);
    const lattice = buildLattice(site, siteCosts(site));
    const rg = routeGraph(lattice);
    const all = new Uint8Array(lattice.graph.n).fill(1);
    const inner = [...lattice.rim.keys()].find((i) => lattice.interior[i] === 1) ?? -1;
    const away = (i: number, end: number): number => Math.hypot(lattice.points[i].x - lattice.points[end].x, lattice.points[i].y - lattice.points[end].y);
    const rims = [...lattice.rim.keys()].filter((i) => lattice.rim[i] === 1);
    const end = rims[7];
    const near = rims.slice().sort((a, b) => away(a, end) - away(b, end));
    // The rim nodes of `wet` have water before the frame.
    const best = (wet: readonly number[]): number => rimByGround(rg, inner, end, all, (n) => !wet.includes(n));
    expect(near[0]).toBe(end);
    expect(best([])).toBe(end);
    expect(best([end])).toBe(near[1]);
    expect(best(near.slice(0, 5))).toBe(near[5]);
    // The far one is found first or last by the search: from either side of it the same.
    for (const from of [near[0], near[5], near[near.length - 1]]) expect(rimByGround(rg, from, end, all, (n) => n === near[near.length - 1])).toBe(near[near.length - 1]);
    expect(best(rims)).toBe(end);
  });

  it('a cut that would fall in the middle of a bridge moves on to its far bank', { timeout: 60_000 }, () => {
    // A river 65 m wide along the east side, the land beyond it 48 m, a ditch 3 m wide down that land 17 m from the frame. The bridge stands where a node lies on it within 60 m of the frame: there
    // the road comes to the edge, and on the far bank it runs on along the frame, no rim node on its way and the ditch before every one (c-03 S12).
    const [X0, X1] = [88_700, 95_200];
    const plain = buildLattice(smallSite(1, undefined, LEVEL), siteCosts(smallSite(1, undefined, LEVEL)));
    const over = [...plain.points.keys()].filter((i) => plain.points[i].x >= 94_000 && plain.points[i].x < X1 - 600 && plain.points[i].y > 0);
    const y = plain.points[over.reduce((a, b) => (plain.points[b].y < plain.points[a].y ? b : a))].y;
    const deck: Site0 = { id: 'bridge:0', a: P(X0, y), b: P(X1, y) };
    const site = smallSite(1, { faces: [riverRing(X0, X1, -100_000, 100_000), riverRing(98_000, 98_300, -100_000, 100_000)], decks: [deck] }, waysWith('through', 'minRadiusM', 1, LEVEL));
    const { k } = kernelFor(site);
    const c = commitS3Slice(s3Slice(site, { requestedBearingsCdeg: [9000] }), k);
    if (!c.ok) throw new Error('S3 refused');
    const s = c.value.slice;
    const { points, rim } = s.lattice;
    const rg = routeGraph(s.lattice);
    const g = s.gates.reduce((a, b) => (a.at.x >= b.at.x ? a : b));
    const nodes = s.routes.find((q) => q.ordinal === g.ordinal)?.nodes ?? [];
    const at = g.routeIndex + 1 + WAY_SPAN_NODES;
    const mask = Uint8Array.from(s.levelSet.selected, (v, i) => (v === 1 || rim[i] === 1 ? 0 : 1));
    for (const n of nodes.slice(g.routeIndex + 1, at)) mask[n] = 0;
    // Over the bridge and south along the far bank to the node nearest to 100 m on.
    const bank = [...points.keys()].filter((i) => mask[i] === 1 && points[i].x > X1 && points[i].x < 98_000);
    const to = bank.reduce((a, b) => (Math.abs(points[b].y - y + 10_000) < Math.abs(points[a].y - y + 10_000) ? b : a));
    const own = solve(rg, [nodes[at]], [to], { class: 'through', mask });
    if (!own.ok) throw new Error('the case has no road over the bridge');
    const [span] = crossingsOf(rg, own.nodes);
    const made: S3Slice = { ...s, routes: s.routes.map((q) => (q.ordinal === g.ordinal ? { ...q, nodes: [...nodes.slice(0, at), ...own.nodes] } : q)) };
    // `toEdge` itself leaves it on the bridge, between its two banks.
    const cut = toEdge([...nodes.slice(g.routeIndex + 1, at), ...own.nodes], s.lattice, WAY_SPAN_NODES);
    const left = own.nodes.indexOf(cut[cut.length - 1]);
    expect(left).toBeGreaterThan(span.before);
    expect(left).toBeLessThan(span.after);
    const r = routesFromSlice(made, c.value, rg);
    const id = `gate:${String(g.ordinal)}/out`;
    expect(r.unserved).toEqual([]);
    expect(r.outward.find((x) => x.ordinal === g.ordinal)?.nodes.at(-1)).toBe(own.nodes[span.after]);
    const part = r.routes.find((q) => q.id === id);
    expect(part?.spans.map((x) => x.bridge)).toEqual([deck.id]);
    // The ditch lies before it: it ends at its node.
    expect(part?.points.at(-1)).toEqual({ at: points[own.nodes[span.after]], pin: 'frame' });
  });

  /** A town through S1, S3 and S4 alone. */
  const town = (bp: BaseBlueprint, seed: number): { s4: S4Output; slice: S3Slice } => {
    const registry = createRegistry();
    registerBase(registry);
    const product = registry.products.get('base');
    if (product === undefined) throw new Error('no base product');
    const kept = product.stages.filter((x) => (x.id as number) <= STAGES.S5).map((x) => ((x.id as number) === STAGES.S5 ? (Object.freeze({ ...x, run: (): KernelResult<Record<string, unknown>> => ok({}) }) as PipelineStage) : x));
    product.stages.splice(0, product.stages.length, ...kept);
    const { model } = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    return { s4: model.data.get('s4') as S4Output, slice: model.data.get('s3.slice') as S3Slice };
  };
  const RELIEF_60: BaseBlueprint = { ...RIVER_BLUEPRINT, site: { relief: 'rolling', river: RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base' };

  /**
   * Every road out ends on the frame's line, or at a node from which every way to it is water; its last piece is at most 60 m long, or, from a node more than a step and a half
   * inside (c-03 S12), at most twice as long as the frame is far there: 121 m; the record's course is the road's. The courses cut short of S3's.
   */
  const readEnds = (name: string, s4: S4Output, slice: S3Slice): number => {
    const [x0, y0, x1, y1] = boxOf(slice.site.frameRing);
    const inset = (p: XY): number => Math.min(p.x - x0, x1 - p.x, p.y - y0, y1 - p.y);
    rowsAreRoads(name, s4);
    let cut = 0;
    const roads = s4.routes.filter((q) => q.part === 'outward');
    expect(roads.length, name).toBeGreaterThan(0);
    for (const q of roads) {
      const id = `${name} ${q.id}`;
      const [before, end] = q.points.slice(-2).map((p) => p.at);
      if (inset(end) !== 0) {
        const places = frameEnds(before, end, slice.site.frameRing, slice.lattice.spacingCm);
        expect(places.length, id).toBeGreaterThan(0);
        for (const e of places) expect(slice.lattice.costs.water.faces.some((f) => segmentMeetsRing(f, end, e.at)), `${id} at ${key(e.at)}`).toBe(true);
      }
      expect(Math.hypot(end.x - before.x, end.y - before.y), id).toBeLessThanOrEqual(inset(before) > 3750 ? Math.min(12_100, 2 * inset(before) + 100) : 6000);
      const row = s4.outward.find((x) => q.id === `gate:${String(x.ordinal)}/out`);
      const node = slice.lattice.points[row?.nodes.at(-1) ?? -1];
      // The course's last node is the road's end, moved under 1 m, or the point before the extra one.
      expect(Math.min(Math.hypot(end.x - node.x, end.y - node.y) - 142, Math.hypot(before.x - node.x, before.y - node.y)), id).toBeLessThanOrEqual(0);
      const own = slice.routes.find((x) => x.ordinal === row?.ordinal)?.nodes ?? [];
      if (own.includes(row?.nodes.at(-1) ?? -1) && row?.nodes.at(-1) !== own.at(-1)) cut += 1;
    }
    return cut;
  };

  it('flat CITY 61: no last piece of a road out is longer than 121 m (4 097 m on the way of gate:1 before c-03 S7)', { timeout: 120_000 }, () => {
    const r = runSite(flatFixture(61));
    readEnds('flat 61', r.s4, r.slice);
  });

  // The road of gate:5 comes to the edge dry straight on (26.2 m), with water before the nearest side.
  it('river CITY 10: every road out ends on the map border, one of them straight on where the nearest side is across water', { timeout: 120_000 }, () => {
    const { s4, slice } = town(RIVER_BLUEPRINT, 10);
    readEnds('river 10', s4, slice);
    const [x0, y0, x1, y1] = boxOf(slice.site.frameRing);
    let live = 0;
    for (const q of s4.routes.filter((x) => x.part === 'outward')) {
      const [prev, node, end] = q.points.slice(-3).map((p) => p.at);
      expect(Math.min(end.x - x0, x1 - end.x, end.y - y0, y1 - end.y), q.id).toBe(0);
      const places = frameEnds(prev, node, slice.site.frameRing, slice.lattice.spacingCm);
      const wet = places.map((e) => slice.lattice.costs.water.faces.some((f) => segmentMeetsRing(f, node, e.at)));
      if (places.length === 2 && key(places[0].at) === key(end) && !wet[0] && wet[1]) live += 1;
    }
    expect(live).toBeGreaterThan(0);
  });

  for (const [name, of] of [
    ['flat', (seed: number): { s4: S4Output; slice: S3Slice } => runSite(flatFixture(seed))],
    ['river', (seed: number): { s4: S4Output; slice: S3Slice } => town(RIVER_BLUEPRINT, seed)],
    ['relief-60', (seed: number): { s4: S4Output; slice: S3Slice } => town(RELIEF_60, seed)],
  ] as const) {
    it(`${name} CITY 1 to 5: every road out ends on the map border, or where every way to it is water; some course is cut at the edge`, { timeout: 600_000 }, () => {
      let cut = 0;
      for (const seed of [1, 2, 3, 4, 5]) {
        const r = of(seed);
        cut += readEnds(`${name} ${String(seed)}`, r.s4, r.slice);
      }
      expect(cut).toBeGreaterThan(0);
    });
  }
});
