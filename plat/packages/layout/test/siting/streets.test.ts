// A gate's street that S4 would give up at a bridge inside the walls is laid again (§4.2 S3 (7), §4.3; Q380; src/siting/streets.ts
// `servedStreets`; M0-c-01 S21 LINE 2): it comes to its deck straight for a road's radius, or takes another; the gate and the edge stay.
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { s3Slice, type Gate, type S3Slice } from '../../src/index.js';
import { meetsWaterOff, waterSides } from '../../src/backbone/commit.js';
import { approachUsable, crossingsOf, routeGraph, type Crossing } from '../../src/backbone/route.js';
import type { XY } from '../../src/siting/geom.js';
import { deck, made, straight, streetTo, town } from './riverside.js';
import { digestOf, P } from './support.js';

/** A `primary` street's least radius (cm). */
const RADIUS = made().tables.table('ways').num('primary', 'minRadiusM') * 100;
/** The nodes of a gate's street from the square to the gate, and its crossings of the water. */
function street(s: S3Slice, g: Gate): { nodes: number[]; over: Crossing[] } {
  const nodes = (s.routes.find((r) => r.ordinal === g.ordinal) as S3Slice['routes'][number]).nodes.slice(0, g.routeIndex + 1);
  return { nodes, over: crossingsOf(routeGraph(s.lattice), nodes) };
}

/**
 * How far (cm) the course's point one radius from a deck's end, its first corner there or beyond, lies outside the two circles of that
 * radius that touch the deck's line at the end.
 */
function outsideCircles(course: readonly XY[], end: XY, other: XY): number {
  let cm = 0;
  const at = course.findIndex((p, i) => (cm += Math.hypot(p.x - (i === 0 ? end : course[i - 1]).x, p.y - (i === 0 ? end : course[i - 1]).y)) >= RADIUS);
  const q = course[at === -1 ? course.length - 1 : at];
  const l = Math.hypot(end.x - other.x, end.y - other.y);
  const n = { x: (-(end.y - other.y) * RADIUS) / l, y: ((end.x - other.x) * RADIUS) / l };
  return Math.min(...[1, -1].map((side) => Math.hypot(q.x - end.x - side * n.x, q.y - end.y - side * n.y) - RADIUS));
}

/** S4's two laws of a deck, by the test's own reading: both approaches outside the circles, both stretches beside the deck dry. */
function laid(s: S3Slice, nodes: readonly number[], c: Crossing): boolean {
  const at = nodes.map((v) => s.lattice.points[v]);
  const shores = waterSides(s.lattice.costs.water.faces);
  const back = at.slice(0, c.before + 1).reverse();
  const ahead = at.slice(c.after);
  return (
    outsideCircles(back, c.entry, c.exit) > -1 && outsideCircles(ahead, c.exit, c.entry) > -1 && !meetsWaterOff(back[0], c.entry, shores, [c.entry]) && !meetsWaterOff(c.exit, ahead[0], shores, [c.exit])
  );
}

describe('a street S4 would give up is laid again (S21 LINE 2)', () => {
  it('river CITY 11: S4 reports no part unserved, eight gates, each with its main street to the square; every gate and the edge as without it', { timeout: 120_000 }, () => {
    const { s, s4 } = town('river', 11, true);
    expect(s4.report.unserved).toEqual([]);
    expect([s.n, s.gates.length, s.gates.filter((g) => !streetTo(s, s4, g.ordinal).joined)]).toEqual([8, 8, []]);
    const { s: alone } = town('river', 11);
    expect(createHash('sha256').update(JSON.stringify([alone.levelSet.outline, alone.gates.map((g) => g.at)])).digest('hex').slice(0, 16)).toBe('6f964f07fe2bde95');
    // Gate 4's street was given up at bridge 17: it comes to a deck as S4 asks now.
    const { nodes, over } = street(s, s.gates.find((g) => g.ordinal === 4) as Gate);
    expect(over.length).toBeGreaterThan(0);
    for (const c of over) expect(laid(s, nodes, c)).toBe(true);
  });

  it('made towns with a brook of 18 m and one deck askew to the streets: each comes to the deck outside both turning circles, and dry', { timeout: 120_000 }, () => {
    // Without the round S4 gives up the streets of gates 0 and 5 of the first, 0, 2 and 4 of the second, 0 and 2 of the third.
    for (const seed of [1, 2, 3]) {
      const s = s3Slice(made({ seed, w: 1_800, limit: 40, faces: [straight(16_000, 1_800)], decks: [deck(0, P(16_000, 0), P(17_800, 2_500))] }));
      expect(s.report.river?.rivers[0].role).toBe('crossed');
      const crossing = s.gates.filter((g) => street(s, g).over.length > 0);
      expect(crossing.length).toBeGreaterThan(1);
      for (const g of crossing) {
        const { nodes, over } = street(s, g);
        for (const c of over) expect([seed, g.ordinal, laid(s, nodes, c), approachUsable(routeGraph(s.lattice), nodes, c, RADIUS)]).toEqual([seed, g.ordinal, true, true]);
        const r = s.routes.find((q) => q.ordinal === g.ordinal) as S3Slice['routes'][number];
        // The route is whole: it begins at the attach point it names, no node twice, and its gate stands on the edge it names.
        expect([s.lattice.attachNodes[0][r.attachIndex], new Set(r.nodes).size]).toEqual([r.nodes[0], r.nodes.length]);
        expect([r.nodes[g.routeIndex], r.nodes[g.routeIndex + 1]]).toEqual(g.edge);
        expect(r.pickAt).toBeLessThanOrEqual(r.nodes.length - 1);
        expect(r.middles.every((v) => r.nodes.includes(v))).toBe(true);
      }
    }
  });

  it('the nodes before its gate are the street\'s own: the way laid again passes through none of them, so no route comes to a node twice', { timeout: 60_000 }, () => {
    const at = [0, 30_000, -30_000].map((y, i) => deck(i, P(44_000, y), P(45_800, y + 800)));
    const s = s3Slice(made({ seed: 2, w: 1_800, limit: 40, faces: [straight(44_000, 1_800)], decks: at }));
    const over = s.gates.filter((g) => street(s, g).over.length > 0);
    expect(over.length).toBeGreaterThan(0);
    for (const g of over) for (const c of street(s, g).over) expect(laid(s, street(s, g).nodes, c)).toBe(true);
    for (const r of s.routes) expect(new Set(r.nodes).size).toBe(r.nodes.length);
  });

  it('a street that S4 lays over another deck by itself stays as it is: the slice is the one without the round, but for the nodes the question read', { timeout: 60_000 }, () => {
    for (const [seed, x, dy, second, digest, nodes] of [[2, 18_000, 2_000, 11_000, 'becc6e49ee54d7f2', 84_353], [8, 14_000, 2_500, 8_000, 'd86043dd79c67b31', 90_402]] as const) {
      const s = s3Slice(made({ seed, w: 1_800, limit: 40, faces: [straight(x, 1_800)], decks: [deck(0, P(x, 0), P(x + 1_800, dy)), deck(1, P(x, second), P(x + 1_800, second))] }));
      const rg = routeGraph(s.lattice);
      const bad = s.gates.filter((g) => {
        const { nodes: way, over } = street(s, g);
        return over.some((c) => !approachUsable(rg, way, c, RADIUS));
      });
      expect(bad.length).toBeGreaterThan(0);
      expect(s.report.work['route.nodes']).toBeGreaterThan(nodes);
      expect(digestOf({ ...s, report: { ...s.report, work: { 'route.nodes': nodes } } })).toBe(digest);
    }
  });
});
