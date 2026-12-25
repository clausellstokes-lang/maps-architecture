// check/M0-c-03-close-s7: the checker's own probes (run in a scratch mirror only; prints, asserts little).
import { describe, expect, it } from 'vitest';
import { appendFileSync } from 'node:fs';
const say = (line: string): void => appendFileSync('/home/user/maps-scratch/waves/check-M0-c-03/s7/logs/probe-out.txt', line + '\n');
import { tableView } from '@plat/tables';
import { arterialGraph, commitOuterRing, commitRoutes, type RoutePoint, type S4Route, type Lattice } from '../../src/index.js';
import { frameEnds, toEdge } from '../../src/backbone/stage.js';
import { kernelFor, P, smallSite, wayEdges, wayLine } from './support.js';

const out: Record<string, unknown> = {};
const inward = (n: number, order: number, course: readonly (readonly [number, number])[], gate: readonly [number, number]): S4Route => ({
  id: `gate:${String(n)}/in`, order, part: 'inward', class: 'primary',
  points: [{ at: P(0, 0), pin: 'attach', pinId: 'plaza:0', pinOrdinal: 0 }, ...course.map(([x, y]) => ({ at: P(x, y) })), { at: P(gate[0], gate[1]), pin: 'gate', pinId: `gate:${String(n)}` }],
  spans: [], from: { kind: 'plaza', id: 'plaza:0' }, to: { kind: 'gate', id: `gate:${String(n)}` },
});

describe('probes', () => {
  it('LINE 3: a fork at several distances from gate:0 through commitRoutes, both orders', { timeout: 300_000 }, () => {
    const rows: unknown[] = [];
    for (const [fx, fy] of [[19_973, 0], [19_901, 0], [19_900, 0], [19_899, 0], [19_930, 71], [19_940, 80], [19_929, 72], [19_920, 80], [19_963, 0], [19_962, 0], [19_500, 0], [19_210, 0]] as const) {
      for (const first of [0, 1]) {
        const site = smallSite(1);
        const { plat, k } = kernelFor(site);
        commitOuterRing(site, k);
        const short: [number, number][] = [[10_000, 0], [17_500, 0], [fx, fy]];
        const routes = [inward(0, first, short, [20_000, 0]), inward(1, 1 - first, [...short, [19_000, 3000], [18_000, 6000]], [20_000, 9000])];
        let row: unknown;
        try {
          const r = commitRoutes(routes, k, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
          if (!r.ok) row = { fork: [fx, fy], first, ok: false, code: r.code, detail: r.detail.slice(0, 160) };
          else {
            let lines = 'ok';
            try { for (const [, edges] of wayEdges(plat)) wayLine(edges); } catch (e) { lines = String(e).slice(0, 80); }
            row = { fork: [fx, fy], first, ok: true, dist: Math.round(Math.hypot(20_000 - fx, fy) * 10) / 10, merges: r.value.report.merges.length, kept: r.value.report.keptApart.map((x) => [Math.round(x.distanceCm), x.why]), minChain: Math.round(Math.min(...r.value.graph.chains.map((c) => c.lengthCm))), ways: r.value.network.ways.length, lines, gateArms: r.value.network.junctions.filter((j) => j.kind === 'gate').map((j) => j.arms.length) };
          }
        } catch (e) { row = { fork: [fx, fy], first, threw: String((e as Error).stack ?? e).slice(0, 300) }; }
        rows.push(row);
      }
    }
    out.line3 = rows;
    say('PROBE line3 ' + JSON.stringify(rows));
  });

  it('LINE 3: the fork on the far side of the gate (an outward part and a later road), and a gate with a held fork', () => {
    const route = (id: string, order: number, pts: RoutePoint[], part: 'inward' | 'outward'): S4Route => ({ id, order, part, class: part === 'inward' ? 'primary' : 'through', points: pts, spans: [], from: { kind: 'gate', id: 'gate:0' }, to: { kind: 'gate', id: 'gate:0' } });
    // An outward road from gate:0 whose first node, 27 cm on, is held (its corridor), and a second road that joins there.
    const a = route('gate:0/out', 0, [{ at: P(0, 0), pin: 'gate', pinId: 'gate:0' }, { at: P(27, 0), held: true }, { at: P(3000, 0), held: true }, { at: P(9000, 0), pin: 'frame' }], 'outward');
    const b = route('gate:1/out', 1, [{ at: P(0, 9000), pin: 'gate', pinId: 'gate:1' }, { at: P(27, 3000) }, { at: P(27, 0) }, { at: P(3000, 0) }, { at: P(9000, 0), pin: 'frame' }], 'outward');
    const g = arterialGraph([a, b], 800);
    say('PROBE held-fork ' + JSON.stringify({ merges: g.merges, kept: g.keptApart, a: g.routes[0].points, b: g.routes[1].points.map((p) => [p.at.x, p.at.y, p.pin ?? '', p.held ?? false]) }));
    expect(g.routes.length).toBe(2);
  });

  it('LINE 1/4: frameEnds beyond the pins', () => {
    const F = [P(0, 0), P(10_000, 0), P(10_000, 10_000), P(0, 10_000)];
    const rows = {
      cornerOut: frameEnds(P(9000, 9000), P(10_009, 10_009), F, 2500),
      cornerIn63: frameEnds(P(9000, 9000), P(9937, 9937), F, 2500),
      cornerIn63y99: frameEnds(P(9000, 9000), P(9937, 9901), F, 2500),
      onCorner: frameEnds(P(9000, 9000), P(10_000, 10_000), F, 2500),
      farOutside: frameEnds(P(9000, 5000), P(15_000, 5000), F, 2500),
      backwards: frameEnds(P(9990, 5000), P(9000, 5000), F, 2500),
      alongOnLineNeighbour: frameEnds(P(9950, 2000), P(9950, 5000), F, 2500),
      twoStepsExactly: frameEnds(P(0, 5000), P(5000, 5000), F, 2500),
      twoStepsPlus1: frameEnds(P(0, 5000), P(4999, 5000), F, 2500),
      centre: frameEnds(P(4000, 5000), P(5000, 5000), F, 100),
      tieSides: frameEnds(P(5000, 5000), P(5000, 5000), F, 100),
    };
    say('PROBE frameEnds ' + JSON.stringify(rows));
  });

  it('LINE 4: toEdge beyond the pins', () => {
    const STEP = 2500;
    const cutOf = (points: { x: number; y: number }[], rims: (i: number) => boolean, keep: number): number => {
      const lattice = { points, rim: Uint8Array.from(points, (_p, i) => (rims(i) ? 1 : 0)), frame: { minX: 0, minY: 0, maxX: 100_000, maxY: 100_000 }, spacingCm: STEP } as unknown as Lattice;
      return toEdge(points.map((_p, i) => i), lattice, keep).length;
    };
    const line = (n: number, x: number): { x: number; y: number }[] => Array.from({ length: n }, (_v, i) => P(x, 30_000 + i * STEP));
    const rows = {
      empty: cutOf([], () => false, 4),
      shorterThanKeep: cutOf(line(2, 50_000), () => false, 4),
      rimInsideKeep: cutOf(line(10, 100_000), (i) => i === 1, 4),
      allBeside9: cutOf(line(9, 97_500), () => false, 4),
      allBeside8: cutOf(line(8, 97_500), () => false, 4),
      // a run beside the frame in the middle, the end inland again: not a run at the end
      besideMiddle: cutOf([...line(5, 50_000), ...line(20, 97_500), ...line(3, 50_000)], () => false, 4),
      // exactly two steps from the frame is beside, two steps and 1 cm is not
      twoSteps: cutOf([...line(5, 50_000), ...line(9, 95_000)], () => false, 4),
      twoStepsPlus: cutOf([...line(5, 50_000), ...line(9, 94_999)], () => false, 4),
    };
    say('PROBE toEdge ' + JSON.stringify(rows));
  });
});
