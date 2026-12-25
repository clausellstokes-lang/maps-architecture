// M0-c-01's test support: the flat fixture's slice per seed (cached: one slice costs about half a second), small sites
// for the property tests, towns derived through S1 and S3, and the readers the tests share.
import { createHash } from 'node:crypto';
import { ok, stageText, type LatticePoint, type Seed } from '@plat/kernel';
import { parseTable, TABLE_IDS, tableView, type TableView } from '@plat/tables';
import { s6Table } from '../../src/districts/table.js';
import { baseArena, createRegistry, flatFixture, registerBase, RIVER_BLUEPRINT, run, s3Slice, type BaseBlueprint, type FlatFixtureOptions, type S3Slice, type Site } from '../../src/index.js';
import type { XY } from '../../src/siting/geom.js';

const SLICES = new Map<number, S3Slice>();

/** The flat fixture's S3 slice at `seed` (cached per seed). */
export function sliceOf(seed: number): S3Slice {
  let s = SLICES.get(seed);
  if (s === undefined) {
    s = s3Slice(flatFixture(seed));
    SLICES.set(seed, s);
  }
  return s;
}

/** The seeds the fixture-level tests run on. */
export const SEEDS: readonly number[] = [1, 7, 20251005];

/** A small flat site: a 4 km² frame (2 km square) with a 30 ha walled area, quick to build. */
export function smallSite(seed: number, opts: FlatFixtureOptions = {}): Site {
  return flatFixture(seed, { frameAreaHa: 400, walledHa: 30, ...opts });
}

/** The tables view every fixture reads, with the cells given (`table/row/cell`) at other values. */
export function tablesWith(cells: Readonly<Record<string, number>>, base: TableView = tableView(TABLE_IDS, [s6Table()])): TableView {
  const changed = new Map<string, ReturnType<typeof parseTable>>();
  for (const id of new Set(Object.keys(cells).map((k) => k.split('/')[0]))) {
    const t = base.table(id as never);
    const rows: Record<string, Record<string, unknown>> = {};
    for (const [rk, row] of t.rows) {
      const out: Record<string, unknown> = {};
      for (const [ck, c] of row) out[ck] = { ...c, value: cells[`${id}/${rk}/${ck}`] ?? c.value };
      rows[rk] = out;
    }
    changed.set(id, parseTable(id as never, { table: id, version: t.version, section: t.section, rows }));
  }
  return Object.assign(Object.create(base) as TableView, { table: (id: string) => changed.get(id) ?? base.table(id as never) });
}

/** The ground of the pins that measure roads on flat or made ground: no older field lines, no good and poor ground (`site.land`'s two strengths 0). */
export const EVEN_GROUND: Readonly<Record<string, number>> = { 'ways/graph/grainAcross': 0, 'ways/graph/groundVary': 0 };
export const EVEN: TableView = tablesWith(EVEN_GROUND);

/** The site with its ground at `height(x, y)` (cm, at the raster's cell centres). */
export function onGround(site: Site, height: (x: number, y: number) => number): Site {
  const t = site.terrain;
  for (let j = 0; j < t.rows; j += 1) for (let i = 0; i < t.cols; i += 1) t.heightCm[j * t.cols + i] = Math.round(height(t.originX + (i + 0.5) * t.cellCm, t.originY + (j + 0.5) * t.cellCm));
  return site;
}

/** The site on a plane rising `east` and `north` (rise over run). */
export function tilted(site: Site, east: number, north: number): Site {
  return onGround(site, (x, y) => east * x + north * y);
}

/** A lattice point. */
export function P(x: number, y: number): LatticePoint {
  return { x, y } as LatticePoint;
}

/** Index of a point in a ring by exact equality, −1 when absent. */
export function vertexIndex(ring: readonly LatticePoint[], p: LatticePoint): number {
  return ring.findIndex((q) => q.x === p.x && q.y === p.y);
}

/** Everything the slice hands on that is not the lattice, as one digest. */
export function digestOf(s: S3Slice): string {
  const l = s.levelSet;
  const set = { t: l.t, selected: [...l.selected].join(''), filled: l.filled, landCm2: l.landCm2, contour: l.contour, contourEdges: l.contourEdges, rings: l.rings, outline: l.outline, smoothPasses: l.smoothPasses };
  return createHash('sha256').update(JSON.stringify([s.n, s.picks, s.routes, s.solvedRoutes.map((r) => r.nodes), [...s.field.T], s.threshold, set, s.gates, s.gateSites, s.destinations, s.report])).digest('hex').slice(0, 16);
}

/** The sharpest outward turn (degrees) of a counter-clockwise ring where `where` says, read every 5 m with arms of 25 m along the ring. */
export function sharpest(ring: readonly XY[], where: (p: XY) => boolean = () => true): number {
  const s = [0];
  ring.forEach((p, i) => s.push(s[i] + Math.hypot(ring[(i + 1) % ring.length].x - p.x, ring[(i + 1) % ring.length].y - p.y)));
  const length = s[ring.length];
  const at = (t: number): XY => {
    const u = ((t % length) + length) % length;
    let k = s.findIndex((v) => v > u) - 1;
    if (k < 0) k = ring.length - 1;
    const f = (u - s[k]) / (s[k + 1] - s[k]);
    const [a, b] = [ring[k], ring[(k + 1) % ring.length]];
    return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) };
  };
  let worst = 0;
  for (let t = 0; t < length; t += 500) {
    const [a, b, c] = [at(t - 2500), at(t), at(t + 2500)];
    if (!where(b)) continue;
    const turn = ((Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x)) * 180) / Math.PI;
    worst = Math.max(worst, ((turn + 540) % 360) - 180);
  }
  return worst;
}

/** The river's site on rolling ground, 60 m of relief (the site spike's relief-60 fixture). */
export const RELIEF_60: BaseBlueprint = { ...RIVER_BLUEPRINT, site: { relief: 'rolling', river: RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base' };

/** The blueprint at `seed` through S1 and S3 (every later stage writes nothing): S3's bugs and the slice it was laid from. */
export function derived(bp: BaseBlueprint, seed: number): { bugs: string[]; slice: S3Slice | undefined } {
  const registry = createRegistry();
  registerBase(registry);
  const product = registry.products.get('base');
  if (product === undefined) throw new Error('support: the registry holds no base product');
  const stages = product.stages.map((s) => (['S1', 'S3'].includes(stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ok({}) })));
  product.stages.splice(0, product.stages.length, ...stages);
  const out = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  return { bugs: out.report.bugs.map((b) => `${b.stage} ${b.cls}`), slice: out.model.data.get('s3.slice') as S3Slice | undefined };
}
