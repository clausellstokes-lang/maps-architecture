// M0-c-02 hardening round S20, LINE 5 (Q360; §4.8 *Wall strips*): the roads that share a stretch beside the wall are one corridor, so the strips
// have one edge along it and no rounding decides. Two are joined where they have the same half width and one side of their centrelines in common
// within the strips' reach, and so is every road a chain of such sides links.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Enceinte } from '@plat/model';
import { commitOuterRing, layStrips, type StripStop } from '../../src/index.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { joinedRoads } from '../../src/enceinte/strips.js';
import { gap, type Pt } from './courses.js';
import { GROUND, kernelFor, P, smallSite } from './support.js';
import { RELIEF_3000, throughS3 } from './towns20.js';

vi.setConfig({ testTimeout: 120_000 });

type WayStop = Extract<StripStop, { kind: 'way' }>;

describe('which roads make one corridor', () => {
  // The wall's west side runs along x 0; the strips reach 15 m, each road is 7 m to either side.
  const trace = [P(0, -50_000), P(80_000, -50_000), P(80_000, 50_000), P(0, 50_000)];
  const road = (...path: LatticePoint[]) => ({ path, halfWidthCm: 700 });
  // A and B share no side; C has one of A's and one of B's.
  const A = road(P(9000, -9000), P(-1000, -4000), P(-1000, -1000), P(-9000, -9000));
  const B = road(P(9000, 9000), P(-1000, 4000), P(-1000, 1000), P(-9000, 9000));
  const C = road(P(-9000, 500), P(-1000, 1000), P(-1000, 4000), P(-3000, 0), P(-1000, -4000), P(-1000, -1000), P(-9000, -500));
  const named = { A, B, C };
  const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
  it.each(orders)('a third that shares a side with each of two that share none: all three are one, in the order %s', (order) => {
    expect(joinedRoads([...order].map((n) => named[n as 'A']), trace, 1500)).toEqual([[0, 1, 2]]);
  });
  it.each(orders)('the third of another half width: three corridors, in the order %s', (order) => {
    expect(joinedRoads([...order].map((n) => (n === 'C' ? { ...C, halfWidthCm: 800 } : named[n as 'A'])), trace, 1500)).toEqual([[0], [1], [2]]);
  });
  it('two groups stay two, each by its first road', () => {
    const D = road(P(90_000, 0), P(81_000, 100), P(81_000, 3000), P(90_000, 3000));
    expect(joinedRoads([D, A, D, C], trace, 1500)).toEqual([[0, 2], [1, 3]]);
  });
  it('a side counts either way round, and only as near the wall as a strip and half the road reach', () => {
    const at = (x: number) => [road(P(x - 5000, -500), P(x, 0), P(x, 3000), P(x - 5000, 3500)), road(P(x - 9000, 4000), P(x, 3000), P(x, 0), P(x - 9000, -900))];
    expect(joinedRoads(at(-2200), trace, 1500)).toEqual([[0, 1]]);
    expect(joinedRoads(at(-2201), trace, 1500)).toEqual([[0], [1]]);
  });
  it('roads that cross, or meet in a point beside the wall, stay two', () => {
    expect(joinedRoads([road(P(-5000, 0), P(5000, 0)), road(P(-1000, -5000), P(-1000, 5000))], trace, 1500)).toEqual([[0], [1]]);
    expect(joinedRoads([road(P(-5000, 0), P(-1000, 0), P(5000, 0)), road(P(-5000, 900), P(-1000, 0), P(-1000, 5000))], trace, 1500)).toEqual([[0], [1]]);
  });
});

/** The straight sides over 60 m of strip lines that run neither at a strip's width from the wall nor beside a road (its half width), to a metre. */
function unexplained(lines: readonly (readonly Pt[])[], widths: { inner: number; outer: number }, trace: readonly Pt[], roads: readonly WayStop[]): string[] {
  const off = (p: Pt, path: readonly Pt[]): number => distToRing(p, [...path, ...path.slice(1, -1).reverse()]);
  return lines.flatMap((l) =>
    l.flatMap((b, i) => {
      if (i === 0 || gap(l[i - 1], b) < 6000) return [];
      const a = l[i - 1];
      const seen = [0.25, 0.5, 0.75].every((t) => {
        const p = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
        const d = distToRing(p, trace);
        return Math.min(Math.abs(d - widths.inner), Math.abs(d - widths.outer)) <= 100 || roads.some((r) => Math.abs(off(p, r.path) - r.halfWidthCm) <= 100);
      });
      return seen ? [] : [`${String(a.x)},${String(a.y)} ${String(Math.round(gap(a, b) / 100))} m`];
    }),
  );
}

it('relief-3000 CITY 9, first wall, its trace, stops and routes stored: two routes share a kilometre beside it, and no line is loose', () => {
  const d = JSON.parse(readFileSync(new URL('./fixtures/strips-relief-3000-9-wall1.json', import.meta.url), 'utf8')) as { trace: LatticePoint[]; stops: Omit<WayStop, 'kind'>[]; corridors: Omit<WayStop, 'kind'>[] };
  const site = smallSite(2, { frameAreaHa: 6400 });
  const { k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const stage = STAGES.S5 as StageId;
  const spec: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage }, stage, rederivesFrom: stage, workLimit: 10_000_000 };
  expect(k.tx(spec, (o) => k.geom.insertChain(o, d.trace, [{ role: 'wall', entity: 'enceinte:1' }], 'mandatory', { closed: true })).ok).toBe(true);
  const enceinte = { id: 'enceinte:1', trace: { role: 'wall', entity: 'enceinte:1' }, gates: [], stage: 1 } as unknown as Enceinte;
  const roads = d.corridors.map((c): WayStop => ({ kind: 'way', ...c }));
  const r = layStrips(enceinte, site.tables.table('walls').row('era.default'), k, { stops: d.stops.map((s): StripStop => ({ kind: 'way', ...s })), corridors: roads, frame: site.frameRing });
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  expect(r.value.loose.map((l) => Math.round(l.lengthCm / 100))).toEqual([]);
  expect(unexplained([...r.value.lines.inner, ...r.value.lines.outer], r.value.widthsCm, d.trace, roads)).toEqual([]);
  expect(r.value.faces).toEqual({ inner: 4, outer: 4 });
});

it.each([
  [9, 1049],
  [25, 24],
  [39, 1393],
] as const)('relief-3000 CITY %i through S3: its first wall has no loose line (%i m of it before)', (seed, _before) => {
  const { commit, refused } = throughS3(RELIEF_3000, seed);
  expect(refused).toBeNull();
  expect(commit?.strips.loose.filter((l) => l.lengthCm > 1500)).toEqual([]);
});
