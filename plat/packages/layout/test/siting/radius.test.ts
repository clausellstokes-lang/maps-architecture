// A road leaves the town along its own radius (§4.2 S3 (4), (5); C-0603; M0-c-01): beyond a pick that asked for no bearing the
// route goes on in the direction from the nucleus through the pick, where at least 500 m of open ground lie ahead and a metre that
// way costs at most 2.5 times a metre of the cheapest way out, which on a square frame is due north, east, south or west.
import { astar } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { angularGap, bearingCdeg, flatFixture, gateRoutes, plazaTree, s3Slice, type GatePick, type GateRoute, type Lattice, type S3Slice } from '../../src/index.js';
import { RADIUS_DEARER, RADIUS_ROOM_CM, rerouteOutside, resolveOffDecks, rimAtBearing } from '../../src/siting/routes.js';
import { EVEN, off, P, priced, searched, smallSite, tilted, twelve, unlaid } from './support.js';

const S = s3Slice(smallSite(1, { tables: EVEN }));
const L = unlaid(S);
const TREE = plazaTree(L);

/** The node nearest the point `cm` from (0, 0) at `degrees`, and the pick there. */
function pickAt(degrees: number, cm: number, ordinal = 0): GatePick {
  const x = cm * Math.sin((degrees * Math.PI) / 180);
  const y = cm * Math.cos((degrees * Math.PI) / 180);
  let node = -1;
  let best = Infinity;
  L.points.forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < best && L.interior[i] === 1) {
      best = d;
      node = i;
    }
  });
  return { ordinal, node, at: L.points[node], ranked: [node], forced: false };
}
const seenFrom = (p: GatePick, c = P(0, 0)): number => bearingCdeg(p.at.x - c.x, p.at.y - c.y);
const RIM = L.points.map((_, i) => i).filter((i) => L.rim[i] === 1);
const far = (l: Lattice, u: number, v: number): number => Math.hypot(l.points[u].x - l.points[v].x, l.points[u].y - l.points[v].y);
const endOf = (r: GateRoute): number => r.nodes[r.nodes.length - 1];
/** The cheapest way from a node to any of `to` over the twelve steps (C-0604), by the kernel's search with no heuristic. */
function cheapest(l: Lattice, from: number, to: readonly number[]): { nodes: number[]; cost: number } {
  const out = astar(twelve(l), from, to);
  if (!out.ok) throw new Error(out.detail);
  return out.value;
}
/** What a route's part beyond its pick cost as it was searched. */
function beyond(l: Lattice, r: GateRoute): number {
  const part = r.nodes.slice(r.pickAt);
  return searched(l, part, part.slice(1, -1).filter((v) => r.middles.includes(v)));
}
/** The lattice with every edge whose two ends lie where `inside` says `times` as dear. */
function dearer(times: number, inside: (x: number, y: number) => boolean): Lattice {
  const held = L.points.map((p) => inside(p.x, p.y));
  return priced(L, (u, v) => (held[u] && held[v] ? times : 1));
}

describe('a road leaves along its own radius (§4.2 S3 (4); C-0603)', () => {
  it('a pick at 30, 45 and 60 degrees ends within 3 degrees of its own bearing, by the least-cost way to that rim node', () => {
    for (const degrees of [30, 45, 60, 200, 285]) {
      const pick = pickAt(degrees, 40_000);
      const [r] = gateRoutes(TREE, [pick]).routes;
      expect(angularGap(r.bearingCdeg, seenFrom(pick))).toBeLessThanOrEqual(300);
      const end = endOf(r);
      expect(end).toBe(rimAtBearing(L, pick.at.x, pick.at.y, seenFrom(pick)));
      expect(r.bearingCdeg).toBe(bearingCdeg(L.points[end].x - pick.at.x, L.points[end].y - pick.at.y));
      // The cheapest way to the rim leaves by the nearest side instead.
      expect(angularGap(bearingCdeg(L.points[end].x - pick.at.x, L.points[end].y - pick.at.y) % 9_000, 0)).toBeGreaterThan(500);
      expect(beyond(L, r)).toBeCloseTo(cheapest(L, pick.node, [end]).cost, 3);
    }
  });

  it('two picks 20 degrees apart end 20 degrees apart', () => {
    const two = [pickAt(35, 40_000, 0), pickAt(55, 40_000, 1)];
    const [a, b] = gateRoutes(TREE, two).routes;
    const apart = angularGap(seenFrom(two[0]), seenFrom(two[1]));
    expect(Math.abs(angularGap(a.bearingCdeg, b.bearingCdeg) - apart)).toBeLessThanOrEqual(300);
    const fromNucleus = (r: GateRoute): number => bearingCdeg(L.points[endOf(r)].x, L.points[endOf(r)].y);
    expect(Math.abs(angularGap(fromNucleus(a), fromNucleus(b)) - apart)).toBeLessThanOrEqual(300);
  });

  it('a ridge across the radius: a metre at most 2.5 times as dear is climbed, a dearer one keeps the cheapest way out', () => {
    const pick = pickAt(45, 40_000);
    const { x, y } = pick.at;
    for (const [times, climbs] of [[2, true], [4, false]] as const) {
      const ridge = dearer(times, (px, py) => px > x + 3_000 && py > y + 3_000);
      const tree = plazaTree(ridge);
      const first = cheapest(ridge, pick.node, RIM);
      const firstEnd = first.nodes[first.nodes.length - 1];
      const ahead = rimAtBearing(ridge, x, y, seenFrom(pick));
      const radius = cheapest(ridge, pick.node, [ahead]).cost;
      // The premise, by a metre and by the whole: 2 lies over 1.5 a metre and over 2.5 as a whole, and stands all the same.
      const perMetre = radius / far(ridge, pick.node, ahead) / (first.cost / far(ridge, pick.node, firstEnd));
      expect(perMetre).toBeGreaterThan(climbs ? 1.6 : RADIUS_DEARER * 1.1);
      if (climbs) {
        expect(perMetre).toBeLessThan(RADIUS_DEARER * 0.95);
        expect(radius / first.cost).toBeGreaterThan(RADIUS_DEARER * 1.05);
      }
      const [r] = gateRoutes(tree, [pick]).routes;
      expect(endOf(r)).toBe(climbs ? ahead : firstEnd);
      expect(beyond(ridge, r)).toBeCloseTo(climbs ? radius : first.cost, 3);
      const end = ridge.points[endOf(r)];
      expect(r.bearingCdeg).toBe(bearingCdeg(end.x - x, end.y - y));
    }
  });

  it("under 500 m of open ground a direction means nothing: a pick 400 m from the frame's side leaves by that side", () => {
    const pick = pickAt(26, 66_000);
    expect(100_000 - pick.at.y).toBeLessThan(42_000);
    const [r] = gateRoutes(TREE, [pick]).routes;
    const first = cheapest(L, pick.node, RIM);
    expect(far(L, pick.node, first.nodes[first.nodes.length - 1])).toBeLessThan(RADIUS_ROOM_CM);
    expect(L.points[endOf(r)].y).toBeGreaterThan(97_000);
    expect(beyond(L, r)).toBeCloseTo(first.cost, 3);
    expect(angularGap(r.bearingCdeg, seenFrom(pick))).toBeGreaterThan(1_500);
    // At its own bearing on a pick farther in, the radius is taken.
    const farther = pickAt(26, 40_000);
    expect(angularGap(gateRoutes(TREE, [farther]).routes[0].bearingCdeg, seenFrom(farther))).toBeLessThanOrEqual(300);
  });

  it('the radius is seen from the nucleus the caller names, in the deck rule too', () => {
    const c = P(30_000, -20_000);
    const none = new Uint8Array(L.points.length);
    for (const degrees of [20, 130, 250]) {
      const pick = pickAt(degrees, 25_000);
      const own = seenFrom(pick, c);
      expect(angularGap(own, seenFrom(pick))).toBeGreaterThan(1_000);
      expect(angularGap(gateRoutes(TREE, [pick], { centre: c }).routes[0].bearingCdeg, own)).toBeLessThanOrEqual(300);
      expect(angularGap(resolveOffDecks(L, pick, none, Infinity, [], c).routes[0].bearingCdeg, own)).toBeLessThanOrEqual(300);
    }
  });

  it("a slice whose nucleus stands off the frame's centre sends its roads along that nucleus's radii", () => {
    const site = smallSite(3, { tables: EVEN });
    const centre = P(15_000, -12_000);
    const s = s3Slice({ ...site, centre }, { requestedN: 5 });
    expect(s.routes).toHaveLength(5);
    for (const r of s.routes) {
      const p = s.picks.find((q) => q.ordinal === r.ordinal) as GatePick;
      const end = s.lattice.points[endOf(r)];
      if (Math.hypot(end.x - p.at.x, end.y - p.at.y) < RADIUS_ROOM_CM) continue;
      expect(angularGap(r.bearingCdeg, bearingCdeg(p.at.x - centre.x, p.at.y - centre.y))).toBeLessThanOrEqual(300);
    }
  });

  it('a requested bearing is served as before: no radius', () => {
    const pick = { ...pickAt(45, 40_000), requestedBearingCdeg: 10_000 };
    const [r] = gateRoutes(TREE, [pick]).routes;
    expect(r.bearingCdeg).toBe(10_000);
    expect(endOf(r)).toBe(rimAtBearing(L, pick.at.x, pick.at.y, 10_000));
  });

  it('every search is charged; the one along the radius, cut at the limit, leaves the first course and refuses nothing', () => {
    const pick = pickAt(45, 40_000);
    const ridge = dearer(2, (x, y) => x > pick.at.x + 3_000 && y > pick.at.y + 3_000);
    const tree = plazaTree(ridge);
    // The nodes each search labels, by this test's own heuristics.
    let labels = 0;
    const graph = twelve(ridge);
    const perCm = Math.min(ridge.minCostPerCm, ridge.long?.minCostPerCm ?? Infinity);
    astar(graph, ridge.attachNodes[0], [pick.node], (v) => {
      labels += 1;
      return perCm * far(ridge, v, pick.node);
    });
    const { minX, maxX, minY, maxY } = L.frame;
    const toRim = (v: number): number => {
      labels += 1;
      const p = L.points[v];
      return perCm * Math.max(0, Math.min(p.x - minX, maxX - p.x, p.y - minY, maxY - p.y) - L.rimInsetCm);
    };
    astar(graph, pick.node, RIM, toRim);
    const first = labels;
    const whole = gateRoutes(tree, [pick]);
    const second = whole.charged - first;
    expect(whole.routes[0].charged).toBe(whole.charged);
    expect(second).toBeGreaterThan(first);
    const cut = gateRoutes(tree, [pick], { nodeLimit: second });
    expect(cut.unserved).toEqual([]);
    expect(cut.charged).toBe(first + second);
    expect(cut.routes[0].charged).toBe(cut.charged);
    const cheap = cheapest(ridge, pick.node, RIM);
    expect(endOf(cut.routes[0])).toBe(cheap.nodes[cheap.nodes.length - 1]);
    expect(endOf(whole.routes[0])).not.toBe(endOf(cut.routes[0]));
    expect(gateRoutes(tree, [pick], { nodeLimit: second + 1 }).routes[0].nodes).toEqual(whole.routes[0].nodes);
  });

  it('flat CITY 1 to 10: at most 12 of 70 outer courses within 5 degrees of one of the four axes (an even spread has 7.8)', { timeout: 300_000 }, () => {
    let courses = 0;
    let onAxis = 0;
    for (let seed = 1; seed <= 10; seed += 1) {
      const s = s3Slice(flatFixture(seed, { tables: EVEN, rings: { walls: 2, growth: 1.6 } }));
      for (const r of s.routes) {
        courses += 1;
        const a = r.bearingCdeg % 9_000;
        if (Math.min(a, 9_000 - a) <= 500) onAxis += 1;
      }
    }
    expect(courses).toBe(70);
    expect(onAxis).toBeLessThanOrEqual(12);
  });
});

describe('a road re-routed outside keeps its end (§4.2 S3 (7); C-0603)', () => {
  const rerouted = (s: S3Slice): { route: GateRoute; gate: number } => {
    const [rung] = s.report.gateRungs.filter((r) => r.rung === 'reroute');
    const i = s.gates.findIndex((g) => g.ordinal === rung.ordinal);
    return { route: s.solvedRoutes[i], gate: s.gates[i].routeIndex };
  };
  // The first of the flat towns, two looked at, where on this plane a road is re-routed and another rim node lies nearer than its own.
  const s = s3Slice(tilted(flatFixture(2, { tables: EVEN }), 0.2, 0.05));

  it('its one target is the rim node it had, by the least-cost way outside the stage', () => {
    const re = s.report.gateRungs.filter((r) => r.rung === 'reroute');
    expect(re.length).toBeGreaterThan(0);
    for (const r of re) expect(r.to).toBe(r.from);
    // The nearest of all rim nodes, outside the stage, is another one: the road does not turn to it.
    const { route } = rerouted(s);
    const k = s.solvedRoutes.findIndex((r) => r.ordinal === route.ordinal);
    const out = s.solvedRoutes[k].nodes.findIndex((v) => s.levelSet.selected[v] === 0);
    const l = unlaid(s);
    const sel = s.levelSet.selected;
    const rim = l.points.map((_, i) => i).filter((i) => l.rim[i] === 1);
    const nearest = astar(twelve(l, off(new Set([...sel.keys()].filter((v) => sel[v] === 1)))), route.nodes[out], rim);
    expect(nearest.ok && nearest.value.nodes[nearest.value.nodes.length - 1] !== endOf(route)).toBe(true);
  });

  it('where no way leads there it goes to the nearest of all rim nodes', () => {
    const { route } = rerouted(s);
    const l = unlaid(s);
    const gate = route.nodes.findIndex((v) => s.levelSet.selected[v] === 0) - 1;
    const end = endOf(route);
    const shut = priced(l, off(new Set([end])));
    const at = l.points[route.nodes[gate]];
    const open = rerouteOutside(l, route, gate, s.levelSet.selected, at);
    expect(open === null ? -1 : endOf(open.route)).toBe(end);
    const other = rerouteOutside(shut, route, gate, s.levelSet.selected, at);
    expect(other).not.toBeNull();
    if (other === null || open === null) return;
    expect(endOf(other.route)).not.toBe(end);
    expect(l.rim[endOf(other.route)]).toBe(1);
    // Both searches charged: the one that found no way, then the one to all the rim.
    expect(other.charged).toBeGreaterThan(open.charged);
    expect(other.route.charged).toBe(route.charged + other.charged);
    const e = l.points[endOf(other.route)];
    expect(other.route.bearingCdeg).toBe(bearingCdeg(e.x - at.x, e.y - at.y));
  });
});
