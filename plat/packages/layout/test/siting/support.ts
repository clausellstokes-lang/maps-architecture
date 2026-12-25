// M0-c-01's test support: the flat fixture's slice per seed (cached: one slice costs about half a second), small sites
// for the property tests, towns derived through S1 and S3, and the readers the tests share.
import { createHash } from 'node:crypto';
import { ok, stageText, type LatticePoint, type Seed } from '@plat/kernel';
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
  return createHash('sha256').update(JSON.stringify([s.n, s.picks, s.routes, [...s.field.T], s.threshold, set, s.gates, s.gateSites, s.destinations, s.report])).digest('hex').slice(0, 16);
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
