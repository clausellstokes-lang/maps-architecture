// The shared builders of the hardening round S7's tests (hardening-s7.test.ts, mouths.test.ts): bodies on coordinate
// pairs, the omega course whose neck is a strip of land of a stated width, a run of S1's L0 batch on a small dry-sloped
// terrain with its hydrology, the kernel's own rings of a course, and the tests' own readings of a ring and of L0.
import { booleans, buffer, rowKey, rowsOn, type LatticePoint, type Plat, type Ring } from '@plat/kernel';
import type { CmArray, WaterBody } from '@plat/model';
import { runRivers } from '../../src/hydro/index.js';
import { chainOf, simplifyChain } from '../../src/water/polygons.js';
import { leftFaces, runS1, type Reach, type S1Input, type S1Output } from '../../src/water/index.js';
import { frameOf, terrainFrom } from '../hydro/support.js';
import { SMALL } from '../hydro/fixtures.js';
import { ground, hardFailures, heldRefs, pt, siteContext, waterBody } from './support.js';

type Pair = readonly [number, number];

/** The CITY rung's 100 ha frame: its arena reaches 800 m from the centre on both axes. */
export const FRAME_800 = frameOf(SMALL);
export const REACH_800: Reach = { x: 80_000, y: 80_000 };

/** A river on `[x, y]` pairs, a width for all or one per point. */
export function riverOn(course: readonly Pair[], widths: number | readonly number[], extra: Partial<WaterBody> = {}): WaterBody {
  return waterBody('water:river:0', 'river', course.map(([x, y]) => pt(Math.round(x), Math.round(y))), widths, extra);
}

/** The widths of a fixture's `[width, count]` runs. */
export function widthsOf(runs: readonly Pair[]): CmArray {
  return Int32Array.from(runs.flatMap(([w, n]) => Array<number>(n).fill(w))) as CmArray;
}

/**
 * The points of an omega bend about x = `at`: along y = 0, up one limb, round a loop of 90 m radius and down the other
 * limb, the two limbs `2 · half + land` apart — a strip of land `land` cm wide between their banks — 25 m long, the one
 * starting `skew` cm higher and the other ending as much lower.
 */
export function omega(land: number, half: number, at = 0, skew = 0): [number, number][] {
  const off = half + land / 2;
  const r = 9000;
  const cy = 6000 + r;
  const a0 = Math.asin(off / r);
  const loop = Array.from({ length: 25 }, (_, k): [number, number] => {
    const a = -Math.PI / 2 - a0 - ((2 * Math.PI - 2 * a0) * k) / 24;
    return [at + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return [[at - 8000, 0], [at - off - 1500, 1500], [at - off, 4000 + skew], ...loop, [at + off, 4000 - skew], [at + off + 1500, 1500], [at + 8000, 0]];
}

/** A river from the west edge to the east edge of the 800 m arena along y = 0, through the bends given. */
export function through(...bends: [number, number][][]): [number, number][] {
  return [[-REACH_800.x, 0], ...bends.flat(), [REACH_800.x, 0]];
}

/** S1's L0 batch run on `bodies`: the terrain a plain falling 0.1 % eastward, its hydrology S1 (3)'s without a river. */
export function runOn(bodies: readonly WaterBody[], opts: { mouth?: S1Input['mouth']; refuse?: (k: S1Input['kernel']) => S1Input['kernel'] } = {}): { r: ReturnType<typeof runS1>; plat: Plat } {
  const terrain = terrainFrom(SMALL, (x) => 50 - 0.001 * (x / 100));
  const ctx = siteContext(1);
  const dry = runRivers({ size: SMALL, site: { river: null } }, terrain, { bodies: [], bridges: [] }, ctx);
  if (!dry.ok) throw new Error(dry.detail);
  const { plat, kernel } = ground(FRAME_800);
  const facade = opts.refuse !== undefined ? opts.refuse(kernel) : kernel;
  const r = runS1({ terrain, water: { bodies: bodies.slice(), bridges: [] }, kernel: facade, ...(opts.mouth !== undefined ? { mouth: opts.mouth } : {}) }, ctx);
  return { r, plat };
}

/** The output of an ok run, every hard row of the kernel's CI sweep checked over the arena (its failures, for the test to read). */
export function held(run: { r: ReturnType<typeof runS1>; plat: Plat }): { out: S1Output; failed: string[] } {
  if (!run.r.ok) throw new Error(`${run.r.code} ${run.r.detail}`);
  const { refs, live } = heldRefs(run.r.value.terrain.id, run.r.value);
  return { out: run.r.value, failed: hardFailures(run.plat, refs, live) };
}

/** The kernel's own rings of a lone body: §3.4's buffer of its simplified chain, clipped to the arena. */
export function kernelRings(b: WaterBody, reach: Reach): Ring[] {
  const chain = chainOf(b, reach, []);
  if (chain === null) throw new Error('no chain');
  const s = simplifyChain(chain.pts, chain.half);
  const buf = buffer([s.pts], s.half, 'round', 'round');
  if (!buf.ok) throw new Error(buf.detail);
  const clip = booleans('intersection', buf.value, [[pt(-reach.x, -reach.y), pt(reach.x, -reach.y), pt(reach.x, reach.y), pt(-reach.x, reach.y)]], 'nonzero');
  if (!clip.ok) throw new Error(clip.detail);
  return clip.value;
}

/** The test's own shoelace over a ring set, in m² (holes, clockwise, taken off). */
export function areaM2(rings: readonly (readonly { x: number; y: number }[])[]): number {
  let s = 0;
  for (const r of rings) for (let i = 0; i < r.length; i += 1) s += r[i].x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * r[i].y;
  return s / 20_000;
}

/** A ring turned to start at its first least vertex (by x, then y), so two rings compare whatever vertex they start at. */
export function turned(ring: readonly LatticePoint[]): LatticePoint[] {
  let k = 0;
  ring.forEach((q, i) => {
    if (q.x < ring[k].x || (q.x === ring[k].x && q.y < ring[k].y)) k = i;
  });
  return [...ring.slice(k), ...ring.slice(0, k)];
}

/** Lattice points from `[x, y]` pairs. */
export function pts(pairs: readonly Pair[]): LatticePoint[] {
  return pairs.map(([x, y]) => pt(x, y));
}

/** The L0 edges on a side of the arena (both ends on it), each with its length and its sorted roles. */
export function sideEdges(plat: Plat, reach: Reach): { a: [number, number]; b: [number, number]; roles: string[] }[] {
  const at = (v: number): [number, number] => [plat.vertices.x[v], plat.vertices.y[v]];
  const onSide = (p: [number, number], q: [number, number]): boolean => (p[0] === q[0] && Math.abs(p[0]) === reach.x) || (p[1] === q[1] && Math.abs(p[1]) === reach.y);
  const seen = new Set<number>();
  const out: { a: [number, number]; b: [number, number]; roles: string[] }[] = [];
  for (const h of leftFaces(plat).keys()) {
    const a = at(plat.halfEdges.origin[h]);
    const b = at(plat.halfEdges.origin[h ^ 1]);
    if (seen.has(h >> 1) || !onSide(a, b)) continue;
    seen.add(h >> 1);
    out.push({ a, b, roles: rowsOn(plat, 'edge', h).map((q) => rowKey(plat, q).role).sort() });
  }
  return out;
}
