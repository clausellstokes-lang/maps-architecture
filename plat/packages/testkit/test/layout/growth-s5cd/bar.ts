// The item's here-bar on the flat fixture (§16 M0 (c); §13.5; C-0094, C-0122, C-0254 (13)): the street network after S5
// measured by M0-k-05's METRICS — the junction row (per seed: p5 ≥ 30°, organic 4-way share 0–15 %; the median 85–95°
// over the chunk's junctions pooled, one doc of the seeds side by side), no turn cliff at 10 m resampling, the growth-
// drift row where grown streets hold 600 m windows — and the pipeline's lack of a restart path (each sub-step of S5 once
// per stage, at most one top-up). The bar's 1 000 seeds are M0-c-06's integrated run (its exit bar re-judges the three
// clauses); here the PR-size chunks of bar-1 … bar-4.
import { expect } from 'vitest';
import { quantile7, turnCliff, type MetricDoc } from '../../../src/metrics/index.js';
import { fixtureRun, measured, metricDoc, vertexOf } from './support.js';

/** One seed's bar readings. */
export interface BarRow {
  readonly seed: number;
  readonly p5: number;
  readonly median: number;
  readonly share4: number;
  readonly cliff: boolean;
  readonly drift: readonly number[];
  readonly grown: number;
  readonly doc: MetricDoc;
}

/** The bar on one seed (asserted), its readings returned. */
export function barSeed(seed: number): BarRow {
  const r = fixtureRun(seed);
  // No restart path: each sub-step once per stage, at most one top-up per stage.
  // every stage of the town: three with two walls, two with one (Q293)
  const stages = r.run.state.slice.site.land.stagesHa.map((_, i) => i + 1);
  expect(r.run.growth.map((g) => g.k)).toEqual(stages);
  expect(r.run.prune.map((g) => g.k)).toEqual(stages);
  expect(r.run.capacity.map((g) => g.k)).toEqual(stages);
  for (const d of r.run.capacity) expect(d.rungs.filter((x) => x.rung === 'top_up').length).toBeLessThanOrEqual(1);
  for (const g of r.run.growth) expect(g.batchRefused).toBeUndefined();
  for (const p of r.run.prune) expect(Object.keys(p.refused).filter((k) => k.startsWith('batch:'))).toEqual([]);
  const doc = metricDoc(r);
  const grown = doc.ways.filter((w) => w.grown === true).length;
  expect(grown).toBeGreaterThan(0);
  // Every street S5c grew is one line from the vertex of its `from` junction to the vertex of its `to`, and both junctions
  // name it: no end is left unmarked (Q276), no line reads from its far end (Q277).
  const lines = new Map(doc.ways.map((w) => [w.id, w.line]));
  const arms = new Map(r.run.state.junctions.map((j) => [j.id, j.arms]));
  for (const g of [...r.run.growth, ...r.run.capacity.flatMap((d) => (d.rim === null ? [] : [d.rim]))]) {
    expect(g.intermediates).toEqual({});
    for (const { way } of g.streets) {
      const line = lines.get(way.id) ?? [];
      expect([line[0], line[line.length - 1]], way.id).toEqual([vertexOf(r.k, way.from), vertexOf(r.k, way.to)]);
      for (const end of [way.from, way.to]) expect(end.kind === 'junction' ? arms.get(end.id) : [], way.id).toContain(way.id);
    }
  }
  const angles = measured('junction.angles', doc, 'all/p5') as number;
  const median = measured('junction.angles', doc, 'all/median') as number;
  const share4 = measured('junction.share4', doc) as number;
  expect(angles).toBeGreaterThanOrEqual(30);
  expect(median).toBeGreaterThan(80);
  expect(median).toBeLessThan(100);
  expect(share4).toBeGreaterThanOrEqual(0);
  expect(share4).toBeLessThanOrEqual(0.15);
  const steps = measured('street.turnStep10m', doc) as readonly number[];
  const cliff = turnCliff(steps).cliff;
  expect(cliff).toBe(false);
  const drift = (measured('growth.drift600m', doc) as readonly number[] | null) ?? [];
  return { seed, p5: angles, median, share4, cliff, drift, grown, doc };
}

/** The chunk's seeds side by side in one doc (each shifted 100 km east of the last): the junction row pooled. */
export function pooledJunctions(rows: readonly BarRow[]): { p5: number; median: number; share4: number } {
  const ways = rows.flatMap((r, i) => r.doc.ways.map((w) => ({ ...w, id: `${String(r.seed)}/${w.id}`, line: w.line.map((q) => ({ x: q.x + i * 10_000_000, y: q.y })) })));
  const doc: MetricDoc = { ways };
  const p5 = measured('junction.angles', doc, 'all/p5') as number;
  const median = measured('junction.angles', doc, 'all/median') as number;
  const share4 = measured('junction.share4', doc) as number;
  expect(p5).toBeGreaterThanOrEqual(30);
  expect(median).toBeGreaterThanOrEqual(85);
  expect(median).toBeLessThanOrEqual(95);
  expect(share4).toBeLessThanOrEqual(0.15);
  return { p5, median, share4 };
}

/**
 * The growth-drift row over the drift windows a chunk's grown streets hold (each street read from its origin, C-0258):
 * the > 90° clause asserted at every size — at most ⌊1 % of the windows⌋ above 90°, so none below 100 windows — and the
 * median band once the chunk holds 20 windows. The fixture holds about one window per six seeds, so the row's pool that
 * can fail at the PR size is ./drift-grown.test.ts's (S5c's streets on a large hand area); the 1 000-seed bar pools them.
 */
export function driftRow(rows: readonly BarRow[]): { windows: number; p50: number; over90: number } {
  const all = rows.flatMap((r) => r.drift).sort((a, b) => a - b);
  const p50 = all.length === 0 ? Number.NaN : quantile7(all, 0.5);
  const above = all.filter((v) => v > 90).length;
  expect(above).toBeLessThanOrEqual(Math.floor(0.01 * all.length));
  if (all.length >= 20) {
    expect(p50).toBeGreaterThanOrEqual(15);
    expect(p50).toBeLessThanOrEqual(30);
  }
  return { windows: all.length, p50, over90: all.length === 0 ? 0 : above / all.length };
}
