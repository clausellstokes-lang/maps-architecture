// What the streets' bands leave of a face, read on the copy (§3.7; §4.6 step 8; M0-b-03, hardening round S11): the record the kernel's exact
// region is read from, made of the copy (`regionRecord`), and the parts of an edge as S8 names them. bentCutFabric.ts
// has the same small readings of a kerb (`outerRings`, `withHoles`, `insidePart`, `partSeeds`) for the arena; they are
// written again here over the plan's own pole, for the arena's ladder stays whole beside the plan (fabric.ts).
import { area2, compareKeys, LATTICE, ok, type KernelResult, type LatticePoint } from '@plat/kernel';
import { insideFace, type XY } from '../sides.js';
import { poleOf } from './judge.js';
import type { PlanParts, RegionRecord, RegionRun, RegionSpine } from './parts.js';
import { lineEnds, type Town, type TownRun } from './town.js';

/** Rings of points, the outer one first: a face's own, or those of one part of what its streets leave. */
export type Rings = readonly (readonly LatticePoint[])[];

/** Reads a face's road edge on the copy: its rings, or the refusal. */
export type EdgeRead = (town: Town, face: number) => KernelResult<Rings>;

// ---- the record ------------------------------------------------------------------------------------------------------------

/** A run's points as the kernel's reader has them (a closed run without its first point again) and its half-width at each. */
const BODIES = new WeakMap<TownRun['points'], { readonly points: readonly LatticePoint[]; readonly hw: readonly number[] }>();

function bodyOf(run: TownRun, halfWidthCm: number): { readonly points: readonly LatticePoint[]; readonly hw: readonly number[] } {
  let body = BODIES.get(run.points);
  if (body === undefined) {
    const points = run.closed ? run.points.slice(0, -1) : run.points;
    body = { points, hw: points.map(() => halfWidthCm) };
    BODIES.set(run.points, body);
  }
  return body;
}

/** A ring from its lowest-leftmost point (of several visits the one whose continuation comes first), kerb.ts `canonicalStart`'s. */
function fromLowest(ring: readonly LatticePoint[]): readonly LatticePoint[] {
  const n = ring.length;
  let best = 0;
  for (let i = 1; i < n; i += 1) {
    for (let k = 0; k < n; k += 1) {
      const a = ring[(i + k) % n];
      const b = ring[(best + k) % n];
      const c = a.y - b.y || a.x - b.x;
      if (c < 0) best = i;
      if (c !== 0) break;
    }
  }
  return best === 0 ? ring : [...ring.slice(best), ...ring.slice(0, best)];
}

/** The rings of a face of the copy as points, the outer one first. */
export function ringPoints(town: Town, parts: Pick<PlanParts, 'ringsOfNet' | 'pointAt'>, face: number): LatticePoint[][] {
  return parts.ringsOfNet(town.net, face).map((ring) => ring.map((h) => parts.pointAt(town.net, town.net.origin[h])));
}

/**
 * What the exact region reads of a face, from the copy as it stands (kerb.ts `readFace`): the rings; the streets along its
 * edges; the streets that meet it at a vertex only. A line of half-width 0 buffers nothing and is left out.
 */
export function regionRecord(town: Town, parts: Pick<PlanParts, 'ringsOfNet' | 'pointAt'>, face: number): RegionRecord {
  const { net, lines, lineOf } = town;
  const walks = parts.ringsOfNet(net, face);
  const wide = (e: number, into: Set<number>, but?: ReadonlySet<number>): void => {
    if (net.pairLevel[e] > 1) return;
    for (const r of net.rows[e]) {
      if (r.role !== 'way' || r.level > 1 || r.ordinal !== 0) continue;
      const l = lineOf.get(r.entity);
      if (l !== undefined && lines[l].halfWidthCm > 0 && but?.has(l) !== true) into.add(l);
    }
  };
  const own = new Set<number>();
  const along = new Set<number>();
  for (const ring of walks) {
    for (const h of ring) {
      own.add(h >> 1);
      wide(h >> 1, along);
    }
  }
  const through = new Set<number>();
  for (const ring of walks) for (const h of ring) for (const g of net.out[net.origin[h]]) if (!own.has(g >> 1)) wide(g >> 1, through, along);
  const spine = (l: number): RegionSpine => {
    const { id, halfWidthCm, runs } = lines[l];
    return { key: `way:${id}`, ends: 'round', runs: runs.map((run, i): RegionRun => ({ ...bodyOf(run, halfWidthCm), closed: run.closed, junction: lineEnds(town, l, i) })) };
  };
  return {
    rings: walks.map((ring) => fromLowest(ring.map((h) => parts.pointAt(net, net.origin[h])))),
    spines: [...along].map(spine),
    through: [...through].sort((a, b) => compareKeys(lines[a].id, lines[b].id)).map(spine),
  };
}

/** The reader of the road edge: the exact region of the copy's face, its necks closed where `necks` asks for it. */
export function edgeReader(parts: PlanParts, necks: boolean): EdgeRead {
  return (town, face) => {
    const r = parts.exactRegionOfRecord(regionRecord(town, parts, face));
    return r.ok && necks ? ok(parts.closeNecks(r.value).rings) : r;
  };
}

// ---- the parts of an edge -----------------------------------------------------------------------------------------------------

/** One part of a road edge: an outer ring with its holes, and twice its outer ring's area. */
export interface EdgePart {
  readonly rings: LatticePoint[][];
  readonly twiceCm2: number;
}

/** The parts of a road edge, the largest first, ties as the kernel orders them: the first is the part S8 reads (`kerbComponent`). */
export function partsOf(rings: Rings): EdgePart[] {
  const outer = rings.map((r) => ({ r, twice: area2(r) })).filter((x) => x.twice > 0);
  const holes = rings.filter((r) => area2(r) < 0);
  return outer
    .sort((a, b) => b.twice - a.twice)
    .map(({ r, twice }) => ({ rings: [r.slice(), ...holes.filter((h) => insideFace([r], h[0])).map((h) => h.slice())], twiceCm2: twice }));
}

/** Is p inside a part: inside its outer ring and inside none of its holes? */
export function insidePart(rings: Rings, p: XY): boolean {
  if (rings.length === 0 || !insideFace([rings[0]], p)) return false;
  for (let i = 1; i < rings.length; i += 1) if (insideFace([rings[i]], p)) return false;
  return true;
}

/** A part with the point that finds it again. */
export interface SeededPart {
  readonly rings: LatticePoint[][];
  readonly seed: LatticePoint;
}

/**
 * The parts of a road edge that lie in `parent`, each with its seed: bentCutFabric.ts `partSeeds`, the parts kept beside
 * their poles. A part thinner than `attractCm` is a crumb and is none.
 */
export function partsWithin(rings: Rings, parent: Rings): SeededPart[] {
  return partsOf(rings).flatMap((part) => {
    const seed = poleOf(part.rings, LATTICE.attractCm);
    return seed !== null && insidePart(part.rings, seed) && insidePart(parent, seed) ? [{ rings: part.rings, seed }] : [];
  });
}
