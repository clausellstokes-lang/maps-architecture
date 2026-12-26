// Gates, routes and destinations (§4.2 S3 (5), (7), (13); §13.2 roads leaving = N; C-0032; M0-c-01): every gate lies
// on the level set and is the first point at which its route leaves the stage-1 selection, on a walled stage the rounded
// one (C-0602); two routes never share a gate; the routes end at the plaza's attach points; the gate count is the law's.
import { astar } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { angularGap, bearingCdeg, flatFixture, gatesOnBoundary, gateRoutes, levelSet, plazaTree, s3Slice, type S3Slice } from '../../src/index.js';
import { crossingAt } from '../../src/siting/rounded.js';
import { leastCourse } from '../../src/siting/wide.js';
import { off, priced, searched, SEEDS, sliceOf, smallSite, solvedField, twelve, unlaid, vertexIndex } from './support.js';

function check(s: S3Slice): void {
  const set = s.levelSet;
  const pts = s.lattice.points;
  // The exit bar: the gate count by the law (no rung ran on the fixture).
  expect(s.report.gateRungs).toEqual([]);
  expect(s.report.unserved).toEqual([]);
  expect(s.gates.length).toBe(s.n);
  expect(s.routes.length).toBe(s.n);
  const seen = new Set<string>();
  s.gates.forEach((g, k) => {
    const r = s.routes[k];
    expect(g.ordinal).toBe(r.ordinal);
    // On the level set: a vertex of the contour (and of the outline, which pins it) — lattice equality.
    expect(vertexIndex(set.contour, g.at)).toBeGreaterThanOrEqual(0);
    expect(vertexIndex(set.outline, g.at)).toBeGreaterThanOrEqual(0);
    // The first point out of the stage: every node before the gate edge is selected, the next node is not.
    const [u, v] = g.edge;
    expect(r.nodes[g.routeIndex]).toBe(u);
    expect(r.nodes[g.routeIndex + 1]).toBe(v);
    for (let i = 0; i <= g.routeIndex; i += 1) expect(set.selected[r.nodes[i]]).toBe(1);
    expect(set.selected[v]).toBe(0);
    // The line's crossing on that edge, snapped, and the contour's own vertex there.
    const line = set.rounded;
    expect(line).toBeDefined();
    if (line === undefined) return;
    const f = crossingAt(line, u, v);
    expect(Math.abs(g.at.x - (pts[u].x + f * (pts[v].x - pts[u].x)))).toBeLessThan(0.51);
    expect(Math.abs(g.at.y - (pts[u].y + f * (pts[v].y - pts[u].y)))).toBeLessThan(0.51);
    expect(set.contourEdges[vertexIndex(set.contour, g.at)]).toEqual([u, v]);
    // Two routes never share a gate.
    const key = `${String(g.at.x)},${String(g.at.y)}`;
    expect(seen.has(key)).toBe(false);
    seen.add(key);
  });
}

describe('gates on the boundary (§4.2 S3 (7))', () => {
  for (const seed of SEEDS) {
    it(`seed ${String(seed)}: N gates, each on the level set where its route first leaves the stage, none shared`, () => {
      check(sliceOf(seed));
    });

    it(`seed ${String(seed)}: on T's own set, not rounded, a gate is the midpoint of its route's first edge out of {T ≤ t₁}`, () => {
      const s = sliceOf(seed);
      const field = solvedField(s);
      const pts = field.lattice.points;
      const set = levelSet(field, s.threshold.t);
      // A half away from zero (§3.2 (7)).
      const half = (a: number): number => Math.sign(a) * Math.round(Math.abs(a));
      let apart = 0;
      let beyond = 0;
      const mine = gatesOnBoundary(s.solvedRoutes, s.threshold.t, s.levelSet);
      gatesOnBoundary(s.solvedRoutes, s.threshold.t, set).forEach((g, k) => {
        expect(g).not.toBeNull();
        if (g === null) return;
        const [u, v] = g.edge;
        expect(s.field.T[u]).toBeLessThanOrEqual(s.threshold.t);
        expect(s.field.T[v]).toBeGreaterThan(s.threshold.t);
        expect(g.at).toEqual({ x: half((pts[u].x + pts[v].x) / 2), y: half((pts[u].y + pts[v].y) / 2) });
        expect(vertexIndex(set.contour, g.at)).toBeGreaterThanOrEqual(0);
        // The rounding takes the points at the roads away: the slice's gates stand farther in along the same routes, but for one
        // or another where the ground beside the road is as good.
        const own = mine[k]?.routeIndex ?? NaN;
        if (own < g.routeIndex) apart += 1;
        if (own > g.routeIndex) beyond += 1;
      });
      expect(apart).toBeGreaterThan(3 * beyond);
    });

    it(`seed ${String(seed)}: roads leaving the walled stage = N — each route leaves the selection once and never re-enters`, () => {
      const s = sliceOf(seed);
      let leaving = 0;
      for (const r of s.routes) {
        let out = 0;
        let back = 0;
        for (let k = 1; k < r.nodes.length; k += 1) {
          const a = s.levelSet.selected[r.nodes[k - 1]];
          const b = s.levelSet.selected[r.nodes[k]];
          if (a === 1 && b === 0) out += 1;
          if (a === 0 && b === 1) back += 1;
        }
        expect(out).toBe(1);
        expect(back).toBe(0);
        leaving += out;
      }
      expect(leaving).toBe(s.n);
    });
  }

  it('takes the first exit when a route leaves, re-enters and leaves again', () => {
    const s = sliceOf(1);
    // A gate whose inside node has another unselected neighbour: a second, later exit.
    const exits = s.gates.map((q) => [...s.lattice.adjacency.subarray(6 * q.edge[0], 6 * q.edge[0] + 6)].find((x) => x !== -1 && x !== q.edge[1] && s.levelSet.selected[x] === 0) ?? -1);
    const i = exits.findIndex((x) => x !== -1);
    expect(i).not.toBe(-1);
    const [g, r, w] = [s.gates[i], s.routes[i], exits[i]];
    const [u, v] = g.edge;
    const nodes = [...r.nodes.slice(0, g.routeIndex + 2), u, w, ...r.nodes.slice(g.routeIndex + 2)];
    const [again] = gatesOnBoundary([{ ...r, nodes }], s.threshold.t, s.levelSet);
    expect(again?.edge).toEqual([u, v]);
    expect(again?.at).toEqual(g.at);
    // Starting with the second exit first gives that exit instead.
    const swapped = [...r.nodes.slice(0, g.routeIndex + 1), w, u, v];
    expect(gatesOnBoundary([{ ...r, nodes: swapped }], s.threshold.t, s.levelSet)[0]?.edge).toEqual([u, w]);
  });

  it('a requested bearing routes the pick to the frame at that bearing (§4.2 S3 (4), (5))', () => {
    const site = smallSite(13);
    const s = s3Slice(site, { requestedN: 2, requestedBearingsCdeg: [4_500, 22_500] });
    expect(s.routes.map((r) => r.bearingCdeg)).toEqual([4_500, 22_500]);
    for (const r of s.routes) {
      const end = s.lattice.points[r.nodes[r.nodes.length - 1]];
      expect(s.lattice.rim[r.nodes[r.nodes.length - 1]]).toBe(1);
      // The rim node lies on the bearing's ray from the pick, within a spacing or two of it.
      const p = s.lattice.points[r.nodes[r.pickAt]];
      expect(angularGap(bearingCdeg(end.x - p.x, end.y - p.y), r.bearingCdeg)).toBeLessThan(300);
    }
    expect(s.gateSites.map((g) => g.bearingCdeg)).toEqual([4_500, 22_500]);
  });

  it("a requested bearing is measured from the pick: the route ends at the frame on the pick's ray, not the centre's", () => {
    const s = sliceOf(1);
    const L = s.lattice;
    const tree = plazaTree(L);
    const c = s.site.centre;
    // A node 1.5 km east and north of the nucleus, asked to leave due south: its ray meets the south side 1.5 km east
    // of the centre's.
    let v = -1;
    let best = Infinity;
    L.points.forEach((p, i) => {
      const d = (p.x - c.x - 150_000) * (p.x - c.x - 150_000) + (p.y - c.y - 150_000) * (p.y - c.y - 150_000);
      if (tree.dist[i] < Infinity && L.rim[i] === 0 && d < best) {
        best = d;
        v = i;
      }
    });
    const at = L.points[v];
    const solved = gateRoutes(tree, [{ ordinal: 0, node: v, at, ranked: [v], forced: false, requestedBearingCdeg: 18_000 }]);
    expect(solved.routes.length).toBe(1);
    const r = solved.routes[0];
    const end = L.points[r.nodes[r.nodes.length - 1]];
    expect(L.rim[r.nodes[r.nodes.length - 1]]).toBe(1);
    expect(Math.abs(end.x - at.x)).toBeLessThanOrEqual(2 * L.spacingCm);
    expect(end.y).toBeLessThan(at.y);
    expect(r.bearingCdeg).toBe(18_000);
  });

  it('gatesOnBoundary refuses a level set at another t, and gives null for a route that never leaves', () => {
    const s = sliceOf(1);
    expect(() => gatesOnBoundary(s.routes, s.threshold.t + 1, s.levelSet)).toThrow(RangeError);
    const inside = { ...s.routes[0], nodes: s.routes[0].nodes.slice(0, s.gates[0].routeIndex + 1) };
    expect(gatesOnBoundary([inside], s.threshold.t, s.levelSet)).toEqual([null]);
  });
});

describe('gate routes (§4.2 S3 (5))', () => {
  for (const seed of SEEDS) {
    it(`seed ${String(seed)}: each route starts at a plaza attach point (a plaza vertex) and its attach node`, () => {
      const s = sliceOf(seed);
      for (const r of s.routes) {
        expect(vertexIndex(s.plaza.ring, r.attach)).toBe(r.attachIndex);
        expect(r.nodes[0]).toBe(s.lattice.attachNodes[0][r.attachIndex]);
        // The attach node is the nearest passable node outside the plaza to its vertex: within one spacing.
        const p = s.lattice.points[r.nodes[0]];
        expect(Math.hypot(p.x - r.attach.x, p.y - r.attach.y)).toBeLessThan(s.lattice.spacingCm);
      }
    });

    it(`seed ${String(seed)}: the inward part is the least-cost way from the plaza to the pick, the outward the one to the rim on its own radius, both over twelve steps`, { timeout: 60_000 }, () => {
      const s = sliceOf(seed);
      const L = unlaid(s);
      const rim = L.points.map((_, i) => i).filter((i) => L.rim[i] === 1);
      for (const r of s.solvedRoutes) {
        const pick = s.picks.find((p) => p.ordinal === r.ordinal);
        expect(pick).toBeDefined();
        expect(r.nodes[r.pickAt]).toBe(pick?.node);
        // Inward: no way from any attach node costs less.
        const [inward, outward] = [r.nodes.slice(0, r.pickAt + 1), r.nodes.slice(r.pickAt)];
        const middles = (part: readonly number[]): number[] => part.slice(1, -1).filter((v) => r.middles.includes(v));
        const way = astar(twelve(L), L.attachNodes[0], [r.nodes[r.pickAt]]);
        expect(way.ok).toBe(true);
        if (way.ok) expect(searched(L, inward, middles(inward))).toBeCloseTo(way.value.cost, 3);
        // Outward: ends on the frame's rim, at the bearing of the pick seen from the nucleus (C-0603), at the least cost any
        // path from the pick to that rim node has; the cheapest way to the whole rim is no dearer.
        const end = r.nodes[r.nodes.length - 1];
        expect(s.lattice.rim[end]).toBe(1);
        const best = astar(twelve(L, off(new Set(inward.slice(0, -1)))), r.nodes[r.pickAt], [end]);
        const any = astar(twelve(L), r.nodes[r.pickAt], rim);
        expect(best.ok && any.ok).toBe(true);
        if (best.ok && any.ok) {
          expect(searched(L, outward, middles(outward))).toBeCloseTo(best.value.cost, 3);
          expect(any.value.cost).toBeLessThanOrEqual(best.value.cost);
        }
        // Its cost is the lattice's own along its short steps.
        expect(r.cost).toBeCloseTo(searched(L, r.nodes, []), 6);
        // The bearing is the direction from the pick to the rim node reached.
        const a = L.points[r.nodes[r.pickAt]];
        const b = L.points[end];
        expect(r.bearingCdeg).toBe(bearingCdeg(b.x - a.x, b.y - a.y));
        expect(angularGap(r.bearingCdeg, bearingCdeg(a.x - s.site.centre.x, a.y - s.site.centre.y))).toBeLessThanOrEqual(300);
        // Consecutive nodes are lattice neighbours over passable edges.
        for (let k = 1; k < r.nodes.length; k += 1) expect(s.lattice.adjacency.subarray(6 * r.nodes[k - 1], 6 * r.nodes[k - 1] + 6)).toContain(r.nodes[k]);
        // A simple path: S4 commits it as one way (C-0249).
        expect(new Set(r.nodes).size).toBe(r.nodes.length);
      }
    });
  }

  // C-0249 (the integration check g12's B-4): the outward A* stepping back onto the inward part (A → pick → A) left a
  // spur that S4 cannot commit as a way. The route is solved again with the inward nodes before the pick impassable.
  describe('a spur at the pick (C-0249)', () => {
    const site = smallSite(1);
    const s = s3Slice(site);
    const L = unlaid(s);
    const pathTo = (prev: Int32Array, v: number): number[] => {
      const out: number[] = [];
      for (let u = v; u !== -1; u = prev[u]) out.push(u);
      return out.reverse();
    };

    it('a pick whose least-cost way to its rim node doubles back is routed through the pick as a simple path', () => {
      const tree = plazaTree(L);
      // Picks a few spacings out from the plaza, each asking for the bearing back across the plaza: the least-cost
      // way there starts back along the pick's own way in.
      const found: number[] = [];
      for (let v = 0; v < L.points.length && found.length < 4; v += 1) {
        if (!(tree.dist[v] < Infinity) || L.rim[v] === 1) continue;
        const inward = pathTo(tree.prev, v);
        if (inward.length < 4 || inward.length > 6) continue;
        const p = L.points[v];
        const way = astar(twelve(L), L.attachNodes[0], [v]);
        const bearing = bearingCdeg(site.centre.x - p.x, site.centre.y - p.y);
        const pick = { ordinal: 0, node: v, at: p, ranked: [v], forced: false, requestedBearingCdeg: bearing };
        const solved = gateRoutes(tree, [pick]);
        if (solved.routes.length !== 1) continue;
        const r = solved.routes[0];
        const end = r.nodes[r.nodes.length - 1];
        // The fixture: the plain least-cost path from the pick to that rim node revisits the inward part.
        const own = r.nodes.slice(0, r.pickAt + 1);
        const plain = astar(twelve(L), v, [end]);
        if (!plain.ok || !way.ok || !plain.value.nodes.slice(1).some((u) => own.includes(u))) continue;
        found.push(v);
        // The route: the way in to the pick, then a path that never returns to it — every node once.
        expect(new Set(r.nodes).size).toBe(r.nodes.length);
        expect(r.nodes[r.pickAt]).toBe(v);
        expect(searched(L, own, own.slice(1, -1).filter((u) => r.middles.includes(u)))).toBeCloseTo(way.value.cost, 3);
        expect(L.rim[end]).toBe(1);
        expect(r.bearingCdeg).toBe(bearing);
        for (let k = 1; k < r.nodes.length; k += 1) expect(L.adjacency.subarray(6 * r.nodes[k - 1], 6 * r.nodes[k - 1] + 6)).toContain(r.nodes[k]);
        // Its outward part is the least-cost path to the rim node with the inward nodes before the pick impassable.
        const shut = twelve(L, off(new Set(own.slice(0, -1))));
        const held = astar(shut, v, [end]);
        const outward = r.nodes.slice(r.pickAt);
        expect(held.ok).toBe(true);
        if (held.ok) expect(searched(L, outward, outward.slice(1, -1).filter((u) => r.middles.includes(u)))).toBeCloseTo(held.value.cost, 3);
        // All three searches are charged.
        expect(solved.charged).toBe(r.charged);
        // route.nodes counts every node each search labels (C-0085), the way in's, the first one's beyond the pick and the re-solve's,
        // under the heuristic of the least cost per cm of any step × the straight distance to the node searched for.
        let labelled = 0;
        const perCm = Math.min(L.minCostPerCm, L.long?.minCostPerCm ?? Infinity);
        const h = (to: number) => (u: number): number => {
          labelled += 1;
          const [q, t] = [L.points[u], L.points[to]];
          return perCm * Math.sqrt((q.x - t.x) * (q.x - t.x) + (q.y - t.y) * (q.y - t.y));
        };
        astar(twelve(L), L.attachNodes[0], [v], h(v));
        astar(twelve(L), v, [end], h(end));
        astar(shut, v, [end], h(end));
        expect(r.charged).toBe(labelled);
      }
      expect(found.length).toBeGreaterThan(0);
    });

    it('a pick whose only way out is back along its tree path takes the unserved rung (detect and refuse)', () => {
      // A dead end: the pick keeps only its edge to its tree parent.
      const tree0 = plazaTree(L);
      const v = s.routes[0].nodes[s.routes[0].pickAt];
      const parent = tree0.prev[v];
      expect(parent).toBeGreaterThanOrEqual(0);
      const dead = priced(L, (u, w) => ((u === v && w !== parent) || (w === v && u !== parent) ? Infinity : 1));
      const tree = plazaTree(dead);
      expect(tree.prev[v]).toBe(parent);
      const pick = { ...s.picks[0], node: v, at: L.points[v] };
      const solved = gateRoutes(tree, [pick]);
      expect(solved.routes).toEqual([]);
      // Its count is that of the search beyond the pick, both its tries; the search for the way in is charged beside it.
      const [{ count }] = solved.unserved;
      expect(solved.unserved).toEqual([{ ordinal: pick.ordinal, code: 'unserved', count, limit: Infinity }]);
      expect(count).toBeGreaterThan(1);
      expect(solved.charged).toBeGreaterThan(count);
      // The same pick on the open lattice is served.
      expect(gateRoutes(plazaTree(L), [pick]).routes.length).toBe(1);
    });
  });

  it("charges route.nodes: the tree's settled nodes plus each A*'s labelled nodes, under the law's limit", () => {
    const s = sliceOf(1);
    const tree = plazaTree(unlaid(s));
    const solved = gateRoutes(tree, s.picks, { nodeLimit: s.report.routeNodesLimit });
    // Nothing of this town's is laid again: those searches would count too.
    expect(s.routes.map((r) => r.charged)).toEqual(s.solvedRoutes.map((r) => r.charged));
    expect(s.report.work['route.nodes']).toBe(tree.settled + solved.charged);
    expect(solved.charged).toBe(solved.routes.reduce((a, r) => a + r.charged, 0));
    expect(tree.settled).toBe(s.lattice.points.length - s.lattice.reservedNodes.length);
    // The law: 4 096 + 8 per lattice node (workLimits.json's route.nodes row).
    expect(s.report.routeNodesLimit).toBe(4096 + 8 * s.lattice.points.length);
  });

  it("F-WORK (C-0085): a route whose search reaches route.nodes' limit takes F-ROUTE's unserved rung, reported work_cut with the count", () => {
    // The first of the flat towns, four looked at, with no way out that steps back onto the way in: such a one is searched twice, and the
    // nodes of both searches count against the one limit (C-0249).
    const s = sliceOf(4);
    const L = unlaid(s);
    const tree = plazaTree(L);
    const solved = gateRoutes(tree, s.picks, { nodeLimit: 50 });
    expect(solved.routes).toEqual([]);
    expect(solved.unserved.length).toBe(s.picks.length);
    for (const u of solved.unserved) {
      expect(u.code).toBe('work_cut');
      expect(u.count).toBe(50);
      expect(u.limit).toBe(50);
    }
    // A limit one above the most nodes a FIRST search beyond the pick labels (to the whole rim, this test's own count) serves every
    // route; the search for the way in and the one along the radius refuse none (C-0603, C-0604).
    const { frame, points, rimInsetCm, rim } = L;
    const perCm = Math.min(L.minCostPerCm, L.long?.minCostPerCm ?? Infinity);
    const graph = twelve(L);
    const targets = points.map((_, i) => i).filter((i) => rim[i] === 1);
    const most = Math.max(
      ...s.picks.map((p) => {
        let labelled = 0;
        astar(graph, p.node, targets, (v) => {
          labelled += 1;
          const q = points[v];
          return perCm * Math.max(0, Math.min(q.x - frame.minX, frame.maxX - q.x, q.y - frame.minY, frame.maxY - q.y) - rimInsetCm);
        });
        return labelled;
      }),
    );
    for (const [i, p] of s.picks.entries()) {
      const inward = new Set(s.solvedRoutes[i].nodes.slice(0, s.solvedRoutes[i].pickAt));
      expect(leastCourse(L, [p.node], targets, () => 0)?.nodes.some((v) => inward.has(v))).toBe(false);
    }
    expect(gateRoutes(tree, s.picks, { nodeLimit: most + 1 }).unserved).toEqual([]);
    expect(gateRoutes(tree, s.picks, { nodeLimit: most }).unserved.length).toBeGreaterThan(0);
  });
});

describe('destinations and gate sites (§4.2 S3 (13), C-0032)', () => {
  it('types the plaza attach points and each gate with its bearing', () => {
    const s = sliceOf(7);
    const attach = s.destinations.filter((d) => d.kind === 'plaza_attach');
    expect(attach.map((d) => d.at)).toEqual(s.plaza.ring);
    expect(attach.map((d) => d.id)).toEqual(s.plaza.ring.map((_, i) => `plaza:0/attach:${String(i)}`));
    const gates = s.destinations.filter((d) => d.kind === 'gate');
    expect(gates.length).toBe(s.n);
    gates.forEach((d, k) => {
      expect(d.at).toEqual(s.gates[k].at);
      expect(d.bearingCdeg).toBe(s.routes[k].bearingCdeg);
      expect(d.id).toBe(`gate:${String(s.gates[k].ordinal)}`);
    });
    expect(s.gateSites).toEqual(s.gates.map((g, k) => ({ ordinal: g.ordinal, at: g.at, bearingCdeg: s.routes[k].bearingCdeg, kind: 'main', forced: false })));
    for (const g of s.gateSites) {
      expect(g.bearingCdeg).toBeGreaterThanOrEqual(0);
      expect(g.bearingCdeg).toBeLessThan(36_000);
    }
  });

  it('is deterministic: the same seed gives the same slice, byte for byte', () => {
    const a = sliceOf(1);
    const b = s3Slice(flatFixture(1));
    expect(b.gates).toEqual(a.gates);
    expect(b.routes).toEqual(a.routes);
    expect(b.levelSet.outline).toEqual(a.levelSet.outline);
    expect(b.plaza).toEqual(a.plaza);
    expect(Buffer.from(b.field.T.buffer).equals(Buffer.from(a.field.T.buffer))).toBe(true);
    // Another seed draws another lattice, plaza and picks.
    expect(sliceOf(7).picks.map((p) => p.at)).not.toEqual(a.picks.map((p) => p.at));
  });
});
