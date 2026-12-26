// The slice with its gates at new points (src/siting/slice.ts `withGatesAt`; §4.2 S3 (7), §4.4 S5a *Trace*; C-0602;
// M0-c-01): the wall's course slides a gate along its own route, and the slice every later stage reads names that point in
// the gate, its site and its destination, with the route's edge it stands on.
import type { LatticePoint } from '@plat/kernel';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { s3Slice, type Gate, type S3Slice } from '../../src/index.js';
import { GATE_OFF_ROUTE_CM, withGatesAt } from '../../src/siting/slice.js';
import { digestOf, P, SEEDS, sliceOf, smallSite } from './support.js';

const nodesOf = (s: S3Slice, g: Gate): LatticePoint[] => (s.routes.find((r) => r.ordinal === g.ordinal)?.nodes ?? []).map((i) => s.lattice.points[i]);

/** The point `cm` farther out along the gate's route (nearer the plaza where negative), by this test's own walk, and its edge. */
function along(s: S3Slice, g: Gate, cm: number): { at: LatticePoint; index: number } {
  const path = nodesOf(s, g);
  const step = cm < 0 ? -1 : 1;
  let index = g.routeIndex;
  let from: { x: number; y: number } = g.at;
  let left = Math.abs(cm);
  for (;;) {
    const to = path[step === 1 ? index + 1 : index];
    const d = Math.hypot(to.x - from.x, to.y - from.y);
    if (left < d) return { at: P(Math.round(from.x + ((to.x - from.x) * left) / d), Math.round(from.y + ((to.y - from.y) * left) / d)), index };
    left -= d;
    from = to;
    index += step;
  }
}

/** The slice `withGatesAt` gives; its refusal fails the test. */
function moved(s: S3Slice, points: readonly LatticePoint[]): S3Slice {
  const r = withGatesAt(s, points);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return r.value;
}

describe('withGatesAt: a slice takes its gates\' new places (C-0602)', () => {
  it('each gate slid along its route: one point in the gate, the site and the destination, the edge it stands on, all else as it was', () => {
    const s = sliceOf(1);
    const before = digestOf(s);
    const slides = [3_800, -3_800, 2_000, -2_000, 6_000, 0, -200];
    const to = s.gates.map((g, i) => along(s, g, slides[i]));
    const m = moved(s, to.map((q) => q.at));
    expect(m.gates).toHaveLength(s.gates.length);
    let crossed = 0;
    s.gates.forEach((g, i) => {
      const { at, index } = to[i];
      const r = s.routes[i];
      // The bearing and the ordinal are the route's; the edge is the one the point stands on.
      expect(m.gates[i]).toEqual({ ordinal: g.ordinal, at, edge: [r.nodes[index], r.nodes[index + 1]], routeIndex: index, bearingCdeg: g.bearingCdeg });
      expect(m.gateSites[i]).toEqual({ ...s.gateSites[i], at });
      expect(m.destinations.filter((d) => d.id === `gate:${String(g.ordinal)}`)).toEqual([{ ...s.destinations.find((d) => d.id === `gate:${String(g.ordinal)}`), at }]);
      if (index !== g.routeIndex) crossed += 1;
    });
    expect(crossed).toBeGreaterThan(3);
    // The plaza's destinations, the selection, the outline, T, the threshold, the routes and the report stay.
    expect(m.destinations.filter((d) => d.kind !== 'gate')).toEqual(s.destinations.filter((d) => d.kind !== 'gate'));
    expect({ ...m, gates: s.gates, gateSites: s.gateSites, destinations: s.destinations }).toEqual(s);
    // The slice given is not written.
    expect(digestOf(s)).toBe(before);
  });

  it('the gates\' own points give a slice equal to the one given', () => {
    for (const s of [...SEEDS.map(sliceOf), s3Slice(smallSite(3))]) expect(moved(s, s.gates.map((g) => g.at))).toEqual(s);
  });

  it('gates that moved off a shore too: their own points give the same slice', () => {
    const dry = s3Slice(smallSite(3));
    const g = dry.gates[1];
    const [u, v] = g.edge.map((i) => dry.lattice.points[i]);
    const l = Math.hypot(v.x - u.x, v.y - u.y);
    const beside = (a: number, b: number): LatticePoint => P(Math.round(g.at.x + (a * (v.x - u.x) - b * (v.y - u.y)) / l), Math.round(g.at.y + (a * (v.y - u.y) + b * (v.x - u.x)) / l));
    const s = s3Slice(smallSite(3, { water: { faces: [[beside(-300, 20), beside(200, 20), beside(0, 200)]], decks: [] } }));
    expect(s.gates[1].at).not.toEqual(g.at);
    expect(moved(s, s.gates.map((q) => q.at))).toEqual(s);
  });

  it('on a node of the route the point stands on two edges: the lower index is taken', () => {
    const s = sliceOf(1);
    const points = s.gates.map((g) => nodesOf(s, g)[g.routeIndex + 1]);
    const m = moved(s, points);
    m.gates.forEach((g, i) => {
      expect(g.at).toEqual(points[i]);
      expect(g.routeIndex).toBe(s.gates[i].routeIndex);
      expect(g.edge).toEqual(s.gates[i].edge);
    });
  });

  it('beside the route the nearest edge is taken within 60 cm; farther off it refuses, by type and with no throw', () => {
    expect(GATE_OFF_ROUTE_CM).toBe(60);
    const s = sliceOf(7);
    const [g] = s.gates;
    const rest = s.gates.slice(1).map((q) => q.at);
    const [u, v] = [g.edge[0], g.edge[1]].map((i) => s.lattice.points[i]);
    const l = Math.hypot(v.x - u.x, v.y - u.y);
    const mid = { x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 };
    const off = (cm: number): LatticePoint => P(Math.round(mid.x - (cm * (v.y - u.y)) / l), Math.round(mid.y + (cm * (v.x - u.x)) / l));
    for (const cm of [59, -59]) expect(moved(s, [off(cm), ...rest]).gates[0]).toMatchObject({ at: off(cm), routeIndex: g.routeIndex, edge: g.edge });
    for (const cm of [62, -62, 5_000]) {
      const r = withGatesAt(s, [off(cm), ...rest]);
      expect(r).toEqual({ ok: false, code: 'E_INVARIANT', detail: 'withGatesAt: the new point of gate 0 stands more than 60 cm from its route' });
    }
    // Another gate's own point is on that gate's route, and not on this one's.
    expect(withGatesAt(s, [rest[0], ...rest]).ok).toBe(false);
  });

  it('a list of another length than the gates is refused', () => {
    const s = sliceOf(1);
    const points = s.gates.map((g) => g.at);
    expect(points).toHaveLength(6);
    for (const list of [points.slice(1), [...points, points[0]], []]) {
      expect(withGatesAt(s, list)).toEqual({ ok: false, code: 'E_INVARIANT', detail: `withGatesAt: ${String(list.length)} points for 6 gates` });
    }
  });

  it('small sites, each gate slid by up to 40 m either way: as many gates, each on its route at the point given', { timeout: 60_000 }, () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 2_000_000 }), fc.array(fc.integer({ min: -4_000, max: 4_000 }), { minLength: 8, maxLength: 8 }), (seed, slides) => {
        const s = s3Slice(smallSite(seed));
        const to = s.gates.map((g, i) => along(s, g, slides[i % 8]));
        const m = moved(s, to.map((q) => q.at));
        expect(m.gates.map((g) => [g.ordinal, g.at])).toEqual(s.gates.map((g, i) => [g.ordinal, to[i].at]));
        m.gates.forEach((g, i) => {
          // Within a centimetre of a node the snapped point may stand on either side of it.
          const node = nodesOf(s, g)[g.routeIndex + (to[i].index > g.routeIndex ? 1 : 0)];
          if (g.routeIndex !== to[i].index) expect(Math.hypot(node.x - g.at.x, node.y - g.at.y)).toBeLessThan(2);
          expect(m.gateSites[i].at).toEqual(g.at);
        });
        expect(m.levelSet).toBe(s.levelSet);
      }),
      { numRuns: 25 },
    );
  });
});
