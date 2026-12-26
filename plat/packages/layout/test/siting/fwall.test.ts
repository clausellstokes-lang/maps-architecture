// F-WALL's gate rungs by fixture (§4.2 S3 (7), §5.2; C-0085, C-0603; M0-c-01): two routes leaving the stage at one point, or at
// most 100 m apart, re-draw the later pick from its ranked candidates (≤ 3 attempts), the first well apart from every other
// gate before the rest in rank order, then drop it and report. The reroute's sites are tilted ones, found again when the roads
// took their own radius (C-0603) and again when the towns drew their walls (Q293): of seeds 1 – 24 on this tilt five reroute a route and
// have no other rung, 8, 10, 11, 15 and 16.
import { dijkstraTree } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { angularGap, bearingCdeg, fieldT, flatFixture, GATE_REDRAWS, gateRoutes, pickCandidates, plazaTree, s3Slice, type GatePick, type GateRoute, type S3Slice, type Site } from '../../src/index.js';
import { bendsOf } from '../../src/siting/course.js';
import { EVEN, EVEN_GROUND, off, searched, smallSite, tablesWith, tilted, twelve, unlaid } from './support.js';

const SITE = smallSite(11, { tables: EVEN });
const PLAIN = s3Slice(SITE);

/** The pick-contour candidate farthest round from every node of `from` (seen from the nucleus). */
function farFrom(s: S3Slice, ...from: number[]): number {
  const pts = s.lattice.points;
  const bs = from.map((a) => bearingCdeg(pts[a].x, pts[a].y));
  let best = -1;
  let gap = -1;
  for (const c of pickCandidates(s.pickSet)) {
    const g = Math.min(...bs.map((b) => angularGap(bearingCdeg(pts[c].x, pts[c].y), b)));
    if (g > gap) {
      gap = g;
      best = c;
    }
  }
  return best;
}

/** The flat fixture at `seed` on a plane rising 20 % east and 5 % north. */
const onPlane = (seed: number): Site => tilted(flatFixture(seed, { tables: EVEN }), 0.2, 0.05);

/** The candidate of the pick contour nearest `degrees` from the nucleus, `skip` places on. */
function candidateAt(s: S3Slice, degrees: number, skip = 0): number {
  const pts = s.lattice.points;
  const off = (c: number): number => angularGap(bearingCdeg(pts[c].x, pts[c].y), (degrees * 100) % 36_000);
  return pickCandidates(s.pickSet).sort((a, b) => off(a) - off(b) || a - b)[skip];
}

function pick(ordinal: number, node: number, ranked: number[], s: S3Slice): GatePick {
  return { ordinal, node, at: s.lattice.points[node], ranked, forced: false };
}

describe("F-WALL's gate rungs (C-0085)", () => {
  it('the plain fixture reaches no gate rung', () => {
    expect(PLAIN.report.gateRungs).toEqual([]);
    expect(PLAIN.report.gatesDropped).toBe(0);
    expect(PLAIN.gates.length).toBe(PLAIN.n);
  });

  it('two routes at one point: the later pick is re-drawn from its next candidate, and both then stand as gates', () => {
    const a = PLAIN.picks[0].node;
    const c = farFrom(PLAIN, a);
    const s = s3Slice(SITE, { requestedN: 2, picks: [pick(0, a, [a], PLAIN), pick(1, a, [a, c], PLAIN)] });
    expect(s.report.gateRungs).toEqual([{ rung: 'redraw', ordinal: 1, with: 0, attempt: 1, from: a, to: c }]);
    expect(s.gates.length).toBe(2);
    expect(s.gates[0].at).not.toEqual(s.gates[1].at);
    expect(s.picks.map((p) => p.node)).toEqual([a, c]);
    expect(s.report.gatesDropped).toBe(0);
    // T and the boundary are those of the routes that stand (the re-drawn route among them).
    expect(Buffer.from(s.field.T.buffer).equals(Buffer.from(fieldT(unlaid(s), s.solvedRoutes, 1.3).T.buffer))).toBe(true);
  });

  it('with the distance of two gates set to 0, two routes at one point still coincide: the bound itself is inside the rule', () => {
    const site = smallSite(11, { tables: tablesWith({ ...EVEN_GROUND, 'walls/gateLaw/apartM': 0 }) });
    const plain = s3Slice(site);
    const a = plain.picks[0].node;
    const c = farFrom(plain, a);
    const s = s3Slice(site, { requestedN: 2, picks: [pick(0, a, [a], plain), pick(1, a, [a, c], plain)] });
    expect(s.report.gateRungs).toEqual([{ rung: 'redraw', ordinal: 1, with: 0, attempt: 1, from: a, to: c }]);
    expect(s.gates.length).toBe(2);
    expect(Math.hypot(s.gates[0].at.x - s.gates[1].at.x, s.gates[0].at.y - s.gates[1].at.y)).toBeGreaterThan(10_000);
  });

  it(`a pick whose ${String(GATE_REDRAWS)} re-draws all coincide is dropped and reported; main gates fall below N`, () => {
    expect(GATE_REDRAWS).toBe(3);
    const a = PLAIN.picks[0].node;
    const s = s3Slice(SITE, { requestedN: 2, picks: [pick(0, a, [a], PLAIN), pick(1, a, [a, a, a, a], PLAIN)] });
    expect(s.report.gateRungs).toEqual([
      { rung: 'redraw', ordinal: 1, with: 0, attempt: 1, from: a, to: a },
      { rung: 'redraw', ordinal: 1, with: 0, attempt: 2, from: a, to: a },
      { rung: 'redraw', ordinal: 1, with: 0, attempt: 3, from: a, to: a },
      { rung: 'drop', ordinal: 1, with: 0, attempt: 0, from: a, to: -1 },
    ]);
    expect(s.n).toBe(2);
    expect(s.gates.length).toBe(1);
    expect(s.routes.map((r) => r.ordinal)).toEqual([0]);
    expect(s.report.gatesDropped).toBe(1);
    expect(s.gateSites.map((g) => g.ordinal)).toEqual([0]);
  });

  it('a re-draw takes the first candidate well apart from the other gates, wherever it stands in the list', () => {
    // ranked [a, a, c, d]: c stands farthest from a, so attempt 1 takes it past the second place, which is a again.
    const a = PLAIN.picks[0].node;
    const c = farFrom(PLAIN, a);
    const d = farFrom(PLAIN, a, c);
    expect(new Set([a, c, d]).size).toBe(3);
    const s = s3Slice(SITE, { requestedN: 2, picks: [pick(0, a, [a], PLAIN), pick(1, a, [a, a, c, d], PLAIN)] });
    expect(s.report.gateRungs).toEqual([{ rung: 'redraw', ordinal: 1, with: 0, attempt: 1, from: a, to: c }]);
    expect(s.picks.map((p) => p.node)).toEqual([a, c]);
    expect(s.gates.length).toBe(2);
    expect(s.report.gatesDropped).toBe(0);
  });

  it('well apart is half the even spacing of the gates asked, 180 degrees ÷ n, from every gate that stands', () => {
    const a = candidateAt(PLAIN, 0);
    const [near, wide] = [candidateAt(PLAIN, 60), candidateAt(PLAIN, 170)];
    const to = (n: number, others: number[], ranked: number[]): number[] => {
      const picks = [pick(0, a, [a], PLAIN), ...others.map((o, i) => pick(i + 1, o, [o], PLAIN)), pick(others.length + 1, a, ranked, PLAIN)];
      return s3Slice(SITE, { requestedN: n, picks }).report.gateRungs.map((r) => r.to);
    };
    // 60 degrees: enough among four gates (45), too little among two (90).
    expect(to(4, [], [a, near, wide])).toEqual([near]);
    expect(to(2, [], [a, near, wide])).toEqual([wide]);
    // Beside a third gate, though far from the twin, is not well apart.
    expect(to(4, [candidateAt(PLAIN, 180)], [a, wide, near])).toEqual([near]);
  });

  it('every place is offered once: the far fourth first, then the second and the third in rank order, then the drop', () => {
    // Both picks ask for one bearing, so the later pick's far place (a node just beyond the plaza) leaves beside the first gate too.
    for (const seed of [1, 3, 8]) {
      const site = smallSite(seed, { tables: EVEN });
      const plain = s3Slice(site);
      const pts = plain.lattice.points;
      const a = plain.picks[0].node;
      const bearing = bearingCdeg(pts[a].x, pts[a].y);
      const off = (c: number): number => Math.hypot(pts[c].x - pts[a].x, pts[c].y - pts[a].y);
      const [b, c] = pickCandidates(plain.pickSet).filter((x) => x !== a).sort((x, y) => off(x) - off(y));
      const turn = (i: number): number => angularGap(bearingCdeg(pts[i].x, pts[i].y), bearing);
      const far = pts.map((_, i) => i).filter((i) => Math.hypot(pts[i].x, pts[i].y) > 6_000 && Math.hypot(pts[i].x, pts[i].y) < 12_000).sort((x, y) => turn(y) - turn(x))[0];
      const asked = (ordinal: number, ranked: number[]): GatePick => ({ ...pick(ordinal, a, ranked, plain), requestedBearingCdeg: bearing });
      const s = s3Slice(site, { requestedN: 2, picks: [asked(0, [a]), asked(1, [a, b, c, far])] });
      expect(s.report.gateRungs).toEqual([
        { rung: 'redraw', ordinal: 1, with: 0, attempt: 1, from: a, to: far },
        { rung: 'redraw', ordinal: 1, with: 0, attempt: 2, from: far, to: b },
        { rung: 'redraw', ordinal: 1, with: 0, attempt: 3, from: b, to: c },
        { rung: 'drop', ordinal: 1, with: 0, attempt: 0, from: c, to: -1 },
      ]);
      expect(s.gates.map((g) => g.ordinal)).toEqual([0]);
      expect(s.report.gatesDropped).toBe(1);
    }
  });

  it(`GATE_REDRAWS itself caps the re-draws: a pick ranking more coinciding candidates is dropped after ${String(GATE_REDRAWS)}`, () => {
    // ranked [a, a, a, a, a, a]: a fourth re-draw would pass the cap.
    const a = PLAIN.picks[0].node;
    const s = s3Slice(SITE, { requestedN: 2, picks: [pick(0, a, [a], PLAIN), pick(1, a, [a, a, a, a, a, a], PLAIN)] });
    expect(s.report.gateRungs.map((r) => [r.rung, r.attempt, r.to])).toEqual([
      ['redraw', 1, a],
      ['redraw', 2, a],
      ['redraw', 3, a],
      ['drop', 0, -1],
    ]);
    expect(s.picks.map((p) => p.node)).toEqual([a]);
    expect(s.report.gatesDropped).toBe(1);
  });

  it('a pick with fewer ranked candidates than the cap is dropped once they run out', () => {
    const a = PLAIN.picks[0].node;
    const s = s3Slice(SITE, { requestedN: 2, picks: [pick(0, a, [a], PLAIN), pick(1, a, [a, a], PLAIN)] });
    expect(s.report.gateRungs.map((r) => `${r.rung}:${String(r.attempt)}`)).toEqual(['redraw:1', 'drop:0']);
    expect(s.gates.length).toBe(1);
  });

  it('the earlier pick keeps its gate: only the later is re-drawn (the third coinciding with the first)', () => {
    const [p0, p1] = PLAIN.picks;
    const c = farFrom(PLAIN, p0.node, p1.node);
    const s = s3Slice(SITE, {
      requestedN: 3,
      picks: [pick(0, p0.node, [p0.node], PLAIN), pick(1, p1.node, [p1.node], PLAIN), pick(2, p0.node, [p0.node, c], PLAIN)],
    });
    expect(s.report.gateRungs).toEqual([{ rung: 'redraw', ordinal: 2, with: 0, attempt: 1, from: p0.node, to: c }]);
    expect(s.picks.map((p) => p.node)).toEqual([p0.node, p1.node, c]);
    expect(s.gates.length).toBe(3);
  });

  it('a route that re-enters the stage after its gate has its outward stretch re-solved outside: roads leaving = N (C-0201 (6))', () => {
    // A tilted site (20 % east, 5 % north) bends one route of seed 8 back into the stage beyond its gate.
    const s = s3Slice(onPlane(8));
    const re = s.report.gateRungs.filter((r) => r.rung === 'reroute');
    expect(re.map((r) => r.ordinal)).toEqual([5]);
    for (const r of re) {
      expect(r.to).not.toBe(-1);
      expect(r.attempt).toBeGreaterThanOrEqual(1);
      expect(r.attempt).toBeLessThanOrEqual(3);
    }
    expect(s.gates.length).toBe(s.n);
    let leaving = 0;
    s.routes.forEach((r, k) => {
      const g = s.gates[k];
      // Leaves once, at its gate, and never comes back.
      for (let i = 0; i <= g.routeIndex; i += 1) expect(s.levelSet.selected[r.nodes[i]]).toBe(1);
      for (let i = g.routeIndex + 1; i < r.nodes.length; i += 1) expect(s.levelSet.selected[r.nodes[i]]).toBe(0);
      expect(s.lattice.rim[r.nodes[r.nodes.length - 1]]).toBe(1);
      expect(s.levelSet.contour.some((q) => q.x === g.at.x && q.y === g.at.y)).toBe(true);
      leaving += 1;
    });
    expect(leaving).toBe(s.n);
    // route.nodes (C-0085): a rerouted route's charge carries its re-solve's labelled nodes, so with no re-draw, drop
    // or unserved route the report's count is the tree's settled nodes plus the routes' charges.
    expect(s.report.gateRungs.every((r) => r.rung === 'reroute')).toBe(true);
    expect(s.report.unserved).toEqual([]);
    expect(s.report.work['route.nodes']).toBe(plazaTree(unlaid(s)).settled + s.routes.reduce((a, r) => a + r.charged, 0));
    // T is the field of the routes that stand, as they were solved.
    expect(Buffer.from(s.field.T.buffer).equals(Buffer.from(fieldT(unlaid(s), s.solvedRoutes, 1.3).T.buffer))).toBe(true);
  });

  it('a rerouted outward stretch is least-cost outside the stage: its cost is the selection-blocked Dijkstra to its own end (N-c1c-3)', { timeout: 60_000 }, () => {
    // C-0201 (6), C-0603, C-0604: the reroute is heap A* over twelve steps from the node just outside the gate to the rim node the
    // route had, every selected node impassable; with an admissible heuristic its cost is that of a Dijkstra on that blocked graph.
    for (const seed of [8, 10, 11]) {
      const s = s3Slice(onPlane(seed));
      const L = unlaid(s);
      const sel = s.levelSet.selected;
      const blocked = twelve(L, off(new Set([...sel.keys()].filter((v) => sel[v] === 1))));
      const rerouted = new Set(s.report.gateRungs.filter((r) => r.rung === 'reroute' && r.to !== -1).map((r) => r.ordinal));
      expect(rerouted.size).toBeGreaterThan(0);
      for (const ordinal of rerouted) {
        const r = s.solvedRoutes.find((q) => q.ordinal === ordinal) as GateRoute;
        const from = r.nodes.findIndex((v) => sel[v] === 0);
        const way = r.nodes.slice(from);
        const cost = searched(L, way, way.slice(1, -1).filter((v) => r.middles.includes(v)));
        const tree = dijkstraTree(blocked, [r.nodes[from]]);
        const best = tree.dist[r.nodes[r.nodes.length - 1]];
        expect(best).toBeLessThan(Infinity);
        expect(Math.abs(cost - best)).toBeLessThanOrEqual(best * 1e-12);
        expect(L.rim[r.nodes[r.nodes.length - 1]]).toBe(1);
      }
    }
  });

  it("a reroute whose search reaches route.nodes' limit is reported `reroute` to −1 and the route kept: no throw (N-c1c-2)", () => {
    // One road whose pick stands east of the stage and asks for a bearing due west: solved, it leaves the stage, turns back
    // through it and goes on west. The way round the stage labels more nodes than that first search did (711), so a limit just over
    // the first search's count stops the reroute (F-WORK inside the reroute, C-0201 (6)); it stops the search of a calmer
    // course too, and the course as given stands (C-0603).
    const site = smallSite(1, { tables: EVEN });
    const plain = s3Slice(site);
    const lattice = unlaid(plain);
    const east = lattice.points.map((_, i) => i).sort((a, b) => Math.hypot(lattice.points[a].x - 45_000, lattice.points[a].y + 10_000) - Math.hypot(lattice.points[b].x - 45_000, lattice.points[b].y + 10_000))[0];
    const picks = [{ ...pick(0, east, [east], plain), requestedBearingCdeg: 27_000 }];
    const [first] = gateRoutes(plazaTree(lattice), picks).routes;
    const end = first.nodes[first.nodes.length - 1];
    const limit = 712;
    expect(gateRoutes(plazaTree(lattice), picks, { nodeLimit: limit }).routes.map((r) => r.nodes)).toEqual([first.nodes]);
    expect(gateRoutes(plazaTree(lattice), picks, { nodeLimit: limit - 1 }).unserved.map((u) => u.code)).toEqual(['work_cut']);
    const free = s3Slice(site, { requestedN: 1, picks });
    expect(free.report.gateRungs).toEqual([{ rung: 'reroute', ordinal: 0, with: -1, attempt: 1, from: end, to: end }]);
    expect(free.solvedRoutes[0].charged - first.charged).toBeGreaterThan(limit);
    const s = s3Slice(site, { requestedN: 1, picks, routeNodesLimit: limit });
    expect(s.report.gateRungs).toEqual([{ rung: 'reroute', ordinal: 0, with: -1, attempt: 1, from: end, to: -1 }]);
    expect(s.report.unserved).toEqual([]);
    // The route kept as solved (it still re-enters the stage after its gate), its gate placed.
    expect(s.solvedRoutes.map((r) => r.nodes)).toEqual([first.nodes]);
    // Only its way through the gate is another one (C-0604).
    expect(s.routes[0].nodes.filter((v, k) => v !== first.nodes[k]).length).toBeLessThanOrEqual(8);
    expect(s.routes[0].nodes).toHaveLength(first.nodes.length);
    expect(s.gates.length).toBe(1);
    expect(first.nodes.slice(s.gates[0].routeIndex + 1).some((v) => s.levelSet.selected[v] === 1)).toBe(true);
    // The states of the search that was cut are charged.
    expect(bendsOf(first.nodes.map((v) => lattice.points[v]), 4_000).turnBacks).toBeGreaterThan(0);
    expect(s.routes[0].charged).toBeGreaterThan(first.charged);
  });
});
