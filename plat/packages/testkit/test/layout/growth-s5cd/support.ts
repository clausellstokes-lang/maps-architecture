// M0-c-05's testkit-side support (C-0122): the flat fixture run through S3, S4 and S5 by `@plat/layout`'s exports, and
// the run read back from the arena into M0-k-05's MetricDoc (every way's committed line; S5c's streets marked grown
// and organic; the outermost curtain wall), so M0-k-05's METRICS measure our output — one metricVersion, never a second
// measurement (N-08). The package is reached only through `@plat/layout` (C-0122).
import { attachIndex, createKernel, createPlat, type Kernel, type LatticePoint, type Plat, type PlatKey } from '@plat/kernel';
import { commitS3Slice, flatFixture, runS4, runS5, s3Slice, wayLines, type FlatFixtureOptions, type S5Run } from '@plat/layout';
import type { Way } from '@plat/model';
import { metricById, type MetricDoc, type MetricWay } from '../../../src/metrics/index.js';

export const GROUND: PlatKey = { layer: 'ground', part: 0 };

/** One seed of the flat fixture through S5. */
export interface FixtureRun {
  readonly plat: Plat;
  readonly k: Kernel;
  readonly run: S5Run;
}

export function fixtureRun(seed: number, fx: FlatFixtureOptions = {}): FixtureRun {
  const site = flatFixture(seed, fx);
  const slice = s3Slice(site);
  const plat = createPlat(GROUND, site.frame);
  attachIndex(plat, { gridCellCm: 5000 });
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  const c = commitS3Slice(slice, k);
  if (!c.ok) throw new Error(`fixtureRun: S3 refused: ${c.code} ${c.detail}`);
  const s4 = runS4({ slice: c.value.slice, commit: c.value, kernel: k });
  if (!s4.ok) throw new Error(`fixtureRun: S4 refused: ${s4.code} ${s4.detail}`);
  const run = runS5({ slice: c.value.slice, commit: c.value, s4: s4.value, kernel: k });
  if (!run.ok) throw new Error(`fixtureRun: S5 refused: ${run.code} ${run.detail}`);
  return { plat, k, run: run.value };
}

/** The arena point a way's end junction stands on (null: a bearing, or a row on no single vertex). */
export function vertexOf(k: Kernel, end: Way['from']): LatticePoint | null {
  const r = end.kind === 'junction' ? k.resolve({ role: 'junction', entity: end.id, ordinal: 0 }, GROUND) : null;
  if (r === null || r.view !== 'vertices' || r.vertices.length !== 1) return null;
  const { x, y } = k.plat(GROUND).vertices;
  return { x: x[r.vertices[0]], y: y[r.vertices[0]] } as LatticePoint;
}

/**
 * A grown street's run, read from its origin as it grew (C-0254 (13), C-0258): the arena stores a run in either direction,
 * and the growth-drift windows count from a line's start. That origin is its `from` junction's vertex, never the record's
 * first point: that is the point asked for, which the insertion may have laid elsewhere (§3.6).
 */
export function fromOrigin(k: Kernel, way: Way, run: readonly LatticePoint[]): readonly LatticePoint[] {
  const o = vertexOf(k, way.from);
  if (o === null) throw new Error(`fromOrigin: ${way.id} has no from junction on one vertex`);
  const z = run[run.length - 1];
  return z.x === o.x && z.y === o.y ? run.slice().reverse() : run;
}

/**
 * The run as M0-k-05's MetricDoc: every way's committed runs, S5c's streets grown and organic and read from their origin,
 * the outermost wall.
 */
export function metricDoc(r: FixtureRun, opts: { readonly arenaOrder?: boolean } = {}): MetricDoc {
  const st = r.run.state;
  const streets = [...r.run.growth.flatMap((g) => g.streets), ...r.run.capacity.flatMap((d) => (d.rim === null ? [] : d.rim.streets))];
  const street = new Map(streets.map((s) => [s.way.id, s.way]));
  const cls = new Map(st.ways.map((w) => [w.id, w.class]));
  const ways: MetricWay[] = [];
  for (const l of wayLines(r.k, st.ways.map((w) => w.id), GROUND)) {
    const grown = street.get(l.way);
    l.runs.forEach((run, i) => {
      const line = grown !== undefined && opts.arenaOrder !== true ? fromOrigin(r.k, grown, run.points) : run.points;
      ways.push({ id: l.runs.length === 1 ? l.way : `${l.way}#${String(i)}`, class: cls.get(l.way) ?? 'secondary', line, grown: grown !== undefined, organic: true });
    });
  }
  let wall: MetricDoc['wall'];
  for (const s of st.stages) if (s.wall !== null) wall = s.wall;
  return wall === undefined ? { ways } : { ways, wall };
}

/** One metric's sample (or scalar) under a key, read through M0-k-05's registry. */
export function measured(id: string, doc: MetricDoc, key = 'all'): number | readonly number[] | null {
  const m = metricById(id);
  if (m === undefined) throw new Error(`no metric ${id}`);
  const v = m.measure(doc);
  if ('notApplicable' in v) return null;
  return v.values.get(key) ?? null;
}
