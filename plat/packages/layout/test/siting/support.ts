// M0-c-01's test support: the flat fixture's slice per seed (cached: one slice costs about half a second), small sites
// for the property tests, towns derived through S1 and S3, and the readers the tests share.
import { createHash } from 'node:crypto';
import { createRng, err, ok, STAGES, stageText, type ConcernId, type KernelResult, type LatticePoint, type SearchGraph, type Seed } from '@plat/kernel';
import type { Terrain, WaterSet } from '@plat/model';
import { parseTable, TABLE_IDS, tableView, type TableView } from '@plat/tables';
import { s6Table } from '../../src/districts/table.js';
import { baseArena, buildLattice, createRegistry, edgeBetween, flatFixture, registerBase, RIVER_BLUEPRINT, run, s3Slice, type BaseBlueprint, type Field, type FlatFixtureOptions, type Lattice, type S3Slice, type Site } from '../../src/index.js';
import type { S4Output } from '../../src/backbone/stage.js';
import { commitS3Slice, type S3Commit } from '../../src/enceinte/commit.js';
import { baseSite, waterPlanOf, type BaseRunBlueprint } from '../../src/pipeline/base.js';
import type { PipelineContext } from '../../src/pipeline/registry.js';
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

/** The site with a limit no river of a test is as wide as: what the walls crossed before the rivers could stop them (Q339) they cross. */
export const unbounded = (site: Site): Site => ({ ...site, land: { ...site.land, riverLimitM: 1_000 } });

/** A small flat site: a 4 km² frame (2 km square) with a 30 ha walled area, quick to build; made water does not stop its walls. */
export function smallSite(seed: number, opts: FlatFixtureOptions = {}): Site {
  return unbounded(flatFixture(seed, { frameAreaHa: 400, walledHa: 30, ...opts }));
}

/** The tables view every fixture reads, with the cells given (`table/row/cell`) at other values. */
export function tablesWith(cells: Readonly<Record<string, number | readonly number[]>>, base: TableView = tableView(TABLE_IDS, [s6Table()])): TableView {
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

/** The lattice a slice's roads were solved on: its own before the middle nodes of their long steps were laid (C-0604). */
export function unlaid(s: S3Slice): Lattice {
  // A run's site hands out the streams of the stage that asks: S3's own, by the town's key.
  const stream = (concern: ConcernId, attempt = 0): ReturnType<Site['stream']> => createRng().stream(s.site.townKey, STAGES.S3, concern, { reroll: 0, attempt, epoch: 0, salt: 0 });
  return buildLattice({ ...s.site, stream }, s.lattice.costs);
}

/** The slice's field on that lattice: what its threshold, its selection and its line were read from. */
export function solvedField(s: S3Slice): Field {
  return { ...s.field, lattice: unlaid(s) };
}

/**
 * The twelve steps of a lattice as one graph for the kernel's own searches (C-0604): its edges and its long steps, each times
 * `factor` (∞: closed) of its edge, a long one times the mean over the two edges it is written as, where the four beside it are open.
 */
export function twelve(l: Lattice, factor: (u: number, v: number) => number = () => 1): SearchGraph {
  const offsets = [0];
  const targets: number[] = [];
  const weights: number[] = [];
  const long = l.long ?? { to: new Int32Array(6 * l.graph.n).fill(-1), weight: new Float64Array(0), middle: new Int32Array(0), minCostPerCm: 1 };
  for (let u = 0; u < l.graph.n; u += 1) {
    for (let d = 0; d < 6; d += 1) {
      const v = l.adjacency[6 * u + d];
      if (v !== -1) {
        targets.push(v);
        weights.push(l.graph.weights[l.slot[6 * u + d]] * factor(u, v));
      }
    }
    for (let d = 0; d < 6; d += 1) {
      const z = long.to[6 * u + d];
      if (z === -1) continue;
      const [m, o] = [l.adjacency[6 * u + d], l.adjacency[6 * u + ((d + 1) % 6)]].sort((a, b) => Number(b === long.middle[6 * u + d]) - Number(a === long.middle[6 * u + d]));
      const beside = [factor(u, m), factor(m, z), factor(u, o), factor(o, z)];
      targets.push(z);
      weights.push(beside.some((f) => f === Infinity) ? Infinity : (long.weight[6 * u + d] * (beside[0] + beside[1])) / 2);
    }
    offsets.push(targets.length);
  }
  return { n: l.graph.n, offsets: Int32Array.from(offsets), targets: Int32Array.from(targets), weights: Float64Array.from(weights), ...(l.graph.xy === undefined ? {} : { xy: l.graph.xy }) };
}

/** `twelve`'s factor that closes the nodes of `shut`. */
export const off = (shut: ReadonlySet<number>) => (u: number, v: number): number => (shut.has(u) || shut.has(v) ? Infinity : 1);

/** The lattice with every edge's cost times `factor` (∞: closed), its long steps by the same rule. */
export function priced(l: Lattice, factor: (u: number, v: number) => number): Lattice {
  const weights = Float64Array.from(l.graph.weights);
  for (let u = 0; u < l.graph.n; u += 1) for (let e = l.graph.offsets[u]; e < l.graph.offsets[u + 1]; e += 1) weights[e] *= factor(u, l.graph.targets[e]);
  const { long } = l;
  if (long === undefined) return { ...l, graph: { ...l.graph, weights } };
  const g = twelve(l, factor);
  const to = Int32Array.from(long.to);
  const weight = Float64Array.from(long.weight);
  for (let u = 0; u < l.graph.n; u += 1) {
    for (let d = 0; d < 6; d += 1) {
      if (long.to[6 * u + d] === -1) continue;
      let k = g.offsets[u + 1] - 1;
      while (g.targets[k] !== long.to[6 * u + d]) k -= 1;
      weight[6 * u + d] = g.weights[k];
      if (g.weights[k] === Infinity) to[6 * u + d] = -1;
    }
  }
  return { ...l, graph: { ...l.graph, weights }, long: { ...long, to, weight } };
}

/** What a course cost as it was searched: a long step where one of `middles` stands between its two ends, else edge by edge. */
export function searched(l: Lattice, nodes: readonly number[], middles: readonly number[]): number {
  let cost = 0;
  for (let i = 0; i + 1 < nodes.length; i += 1) {
    if (middles.includes(nodes[i + 1]) && i + 2 < nodes.length && l.long !== undefined) {
      const d = [0, 1, 2, 3, 4, 5].find((c) => l.long?.to[6 * nodes[i] + c] === nodes[i + 2]);
      if (d === undefined) throw new Error('support: no long step there');
      cost += l.long.weight[6 * nodes[i] + d];
      i += 1;
    } else cost += l.graph.weights[edgeBetween(l, nodes[i], nodes[i + 1])];
  }
  return cost;
}

/** A lattice point. */
export function P(x: number, y: number): LatticePoint {
  return { x, y } as LatticePoint;
}

/** Index of a point in a ring by exact equality, −1 when absent. */
export function vertexIndex(ring: readonly LatticePoint[], p: LatticePoint): number {
  return ring.findIndex((q) => q.x === p.x && q.y === p.y);
}

/** Everything the slice hands on that is not the lattice, as one digest; what it reports of its rivers (Q339) left out. */
export function digestOf(s: S3Slice): string {
  const { river: _river, ...report } = s.report;
  const l = s.levelSet;
  const set = { t: l.t, selected: [...l.selected].join(''), filled: l.filled, landCm2: l.landCm2, contour: l.contour, contourEdges: l.contourEdges, rings: l.rings, outline: l.outline, smoothPasses: l.smoothPasses };
  return createHash('sha256').update(JSON.stringify([s.n, s.picks, s.routes, s.solvedRoutes.map((r) => r.nodes), [...s.field.T], s.threshold, set, s.gates, s.gateSites, s.destinations, report])).digest('hex').slice(0, 16);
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

/** How a town of `derived` is to differ from the run's own: its tables, its site as S3 has it, and whether S4 runs too. */
export interface TownOptions {
  tables?: TableView;
  site?: (site: Site) => Site;
  s4?: boolean;
}

/** The river's width band at one width (m), the other tables as shipped. */
export const riverOf = (widthM: number): TableView => tablesWith({ 'terrain/river/widthBandM.river': [widthM, widthM] });

/** The blueprint at `seed` through S1 and S3 (every later stage writes nothing): S3's bugs and the slice it was laid from. */
export function derived(bp: BaseBlueprint, seed: number, opts: TownOptions = {}): { bugs: string[]; slice: S3Slice | undefined; commit: S3Commit | undefined; s4: S4Output | undefined } {
  const registry = createRegistry();
  registerBase(registry);
  const product = registry.products.get('base');
  if (product === undefined) throw new Error('support: the registry holds no base product');
  const { tables, site: change, s4 = false } = opts;
  const last = s4 ? ['S1', 'S3', 'S4'] : ['S1', 'S3'];
  const sited = (input: { bp: BaseRunBlueprint; terrain: Terrain; water: WaterSet }, ctx: PipelineContext): KernelResult<Record<string, unknown>> => {
    const plan = waterPlanOf(ctx.kernel, input.water);
    if (!plan.ok) return err(plan.code, plan.detail);
    const site = (change as (s: Site) => Site)(baseSite(input.bp, input.terrain, plan.value, ctx));
    const c = commitS3Slice(s3Slice(site), ctx.kernel, { outerRing: 'present', water: input.water });
    if (!c.ok) return err(c.code, c.detail);
    const { slice, plaza, enceinte, gates } = c.value;
    return ok({ s3: { site }, 's3.slice': slice, 's3.commit': c.value, reservations: [plaza], enceintes: [enceinte], gates: [...gates] });
  };
  const stages = product.stages.map((s) => {
    const id = stageText(s.id);
    if (!last.includes(id)) return Object.freeze({ ...s, run: () => ok({}) });
    return id === 'S3' && change !== undefined ? Object.freeze({ ...s, run: sited as typeof s.run }) : s;
  });
  product.stages.splice(0, product.stages.length, ...stages);
  const out = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp, tables)], ...(tables === undefined ? {} : { tables }) });
  const { data } = out.model;
  return {
    bugs: out.report.bugs.map((b) => `${b.stage} ${b.cls}`),
    slice: data.get('s3.slice') as S3Slice | undefined,
    commit: data.get('s3.commit') as S3Commit | undefined,
    s4: data.get('s4') as S4Output | undefined,
  };
}
