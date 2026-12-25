// The grower's seeds (M0-e-04; §4.5 *Grower*: "Seeds = the sited features … plus a density-guided remainder, N_d seeds
// in all"; readings C-0245 (4), (5), (11)):
//   * each sited feature, in its given order, takes the claimable face its anchor names (the longest boundary with the
//     faces an entity owns; the face nearest a point, only among the faces on the anchor's side — a gate's ward at its
//     gate, behind its own wall and outside every inner enceinte, C-0257; the longest shore or bank of a water body), ties by
//     canonical face order, a face an earlier seed took passed over; a feature with no such face left is dropped and
//     reported (never seeded across another wall);
//   * with the wards' rule given (Q217; refines C-0257 (1)), a gate or bridgehead does not take the first touching face
//     but a seat on real land (`wardSeat`): the other features' faces are theirs first, then the wards pick in the
//     features' order, each keeping its face from the later ones; of the seats found only `limit` stand, the smallest
//     faces first, the rest dropped and reported. The seeds' order stays the features' order;
//   * the remainder — N_d less the features — goes compartment by compartment (the claimable faces' connected runs
//     across edges that pass the edge test, which no grower crosses) whose land reaches the band's floor: first one to
//     each such compartment without a seed, the largest first (every compartment yields a district whatever it is
//     given); then each next seed to the
//     compartment whose land share of N_d (A_c ÷ (A ÷ N_d)) most exceeds the growth its seeds already carry (each seed
//     counted at its rate, so a slow gate ward leaves its compartment's land to the others), ties by the compartment's
//     first face; inside a compartment the first fast seed (rate ≥ the remainder's) takes the face nearest the
//     compartment's centroid, each later one the face farthest from its fast seeds (centroid distance), ties by face
//     order; then LLOYD_ROUNDS rounds of Lloyd's relaxation move each remainder seed to the free face nearest the
//     centroid of the faces nearest it, the sited features fixed. The density the design guides the remainder by is
//     pass 1's (M0-e-05's, after S6 at M0): uniform here (C-0245 (11));
//   * a feature seed's lineage is its address's hash, a remainder seed's its face's key (§4.5).
import { LATTICE } from '@plat/kernel';
import { type Id } from '@plat/model';
import { distToSegment2, insideRing, quot } from '../siting/geom.js';
import { BARRIER, EDGE_TEST_BARRIERS, faceLineage, textLineage, type FaceGraph } from './faces.js';
import type { GrowSeed, SeedAnchor, SeedFeature, SeedKind, XY } from './types.js';

/** What `placeSeeds` returns: the seeds in seed-id order and the features dropped. */
export interface PlacedSeeds {
  readonly seeds: GrowSeed[];
  readonly dropped: Id[];
}

/**
 * A face vertex farther than this from a wall line decides the face's side of it (C-0257): the arena's wall chain lies
 * within the insertion rules' attraction of the line it was laid from (the bound C-0252 takes for the overlay).
 */
export const SIDE_DECISIVE_CM = 4 * LATTICE.attractCm;

/** The squared distance of a point to a face's boundary (siting's `distToSegment2` per side). */
function faceDist2(g: FaceGraph, i: number, p: XY): number {
  const P = g.plat;
  const O = P.halfEdges.origin;
  let best = Infinity;
  for (const r of g.rings[i]) {
    for (const h of r) {
      const a = { x: P.vertices.x[O[h]], y: P.vertices.y[O[h]] };
      const b = { x: P.vertices.x[O[h ^ 1]], y: P.vertices.y[O[h ^ 1]] };
      const d = distToSegment2(p, a, b);
      if (d < best) best = d;
    }
  }
  return best;
}

/** The squared distance of a point to a closed ring's edges (siting's `distToSegment2` per side). */
export function ringDist2(ring: readonly XY[], p: XY): number {
  let best = Infinity;
  for (let i = 0; i < ring.length; i += 1) {
    const d = distToSegment2(p, ring[i], ring[i + 1 === ring.length ? 0 : i + 1]);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Does face i lie inside the closed line `ring` (C-0257)? A wall line is an edge chain of the arena, so no coarse face
 * straddles it: every point of a face's closure lies on one side or on the line. The side is read at the first sample
 * of the face's boundary — each half-edge's origin, then its midpoint, its rings in order — farther than
 * SIDE_DECISIVE_CM from the line, never at the centroid, which an annular or bent face can hold outside itself; on a
 * sliver within that distance of the line, at its farthest sample (the first on a tie); a face whose every sample lies
 * on the line has the line for its outer ring: it is the region the line encloses. `memo` caches the answer per face
 * for one ring.
 */
export function faceInRing(g: FaceGraph, i: number, ring: readonly XY[], memo?: Map<number, boolean>): boolean {
  const hit = memo?.get(i);
  if (hit !== undefined) return hit;
  const P = g.plat;
  const O = P.halfEdges.origin;
  const decisive2 = SIDE_DECISIVE_CM * SIDE_DECISIVE_CM;
  let far: XY | null = null;
  let farD = -1;
  outer: for (const r of g.rings[i]) {
    for (const h of r) {
      const a = { x: P.vertices.x[O[h]], y: P.vertices.y[O[h]] };
      const b = { x: P.vertices.x[O[h ^ 1]], y: P.vertices.y[O[h ^ 1]] };
      for (const q of [a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }]) {
        const d = ringDist2(ring, q);
        if (d > farD) {
          farD = d;
          far = q;
        }
        if (d > decisive2) break outer;
      }
    }
  }
  const inside = far === null ? false : farD > 0 ? insideRing(ring, far) : true;
  memo?.set(i, inside);
  return inside;
}

function d2(a: XY, b: XY): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/** The claimable faces' compartments (connected across edges that pass the edge test), each in face order. */
export function compartments(g: FaceGraph, claimable: readonly boolean[]): number[][] {
  const seen = new Uint8Array(g.faces.length);
  const out: number[][] = [];
  for (let i = 0; i < g.faces.length; i += 1) {
    if (!claimable[i] || seen[i] === 1) continue;
    const comp: number[] = [];
    const queue = [i];
    seen[i] = 1;
    while (queue.length > 0) {
      const m = queue.pop() as number;
      comp.push(m);
      for (const [j, l] of g.links[m]) {
        if (!claimable[j] || seen[j] === 1 || (l.barriers & EDGE_TEST_BARRIERS) !== 0) continue;
        seen[j] = 1;
        queue.push(j);
      }
    }
    comp.sort((a, b) => a - b);
    out.push(comp);
  }
  return out;
}

/** The seat rule of the gates' and bridgeheads' wards (Q217). */
export interface WardRule {
  /** A seat lies within this of the anchor's point (`s6.ward.reachM`). */
  readonly reachCm: number;
  /** At most this many wards (./law.ts `wardLimit`). */
  readonly limit: number;
}

type PointAnchor = Extract<SeedAnchor, { kind: 'point' }>;

/** The kinds whose seeds are wards at a point. */
const WARD_KINDS: ReadonlySet<SeedKind> = new Set(['gate', 'bridgehead']);

/**
 * A ward's seat (Q217): from the faces touching its point (for an anchor without `touching`, the nearest) the walk
 * passes through the faces whose compartment is below the band's floor, on the anchor's side (`land`) and never across
 * water or the wall line, until it meets faces whose compartment reaches the floor (`reaches`); the seat is the smallest
 * free one of those within `reachCm` of the point, ties by face order; −1 when there is none.
 */
function wardSeat(g: FaceGraph, a: PointAnchor, land: (i: number) => boolean, free: (i: number) => boolean, reaches: (i: number) => boolean, reachCm: number): number {
  const dist2 = g.faces.map((_, i) => (land(i) ? faceDist2(g, i, a.at) : Infinity));
  const start = a.touching === true ? 0 : dist2.reduce((m, d) => Math.min(m, d), Infinity);
  const queue: number[] = [];
  const seen = new Set<number>();
  dist2.forEach((d, i) => {
    if (d <= start && d < Infinity) queue.push(i);
  });
  for (const i of queue) seen.add(i);
  let best = -1;
  while (queue.length > 0) {
    const i = queue.pop() as number;
    if (reaches(i)) {
      const better = best < 0 || g.faces[i].areaCm2 < g.faces[best].areaCm2 || (g.faces[i].areaCm2 === g.faces[best].areaCm2 && i < best);
      if (better && free(i) && dist2[i] <= reachCm * reachCm) best = i;
      continue;
    }
    for (const [j, l] of g.links[i]) {
      if (seen.has(j) || (l.barriers & (BARRIER.WATER | BARRIER.WALL_LINE)) !== 0 || !land(j)) continue;
      seen.add(j);
      queue.push(j);
    }
  }
  return best;
}

/**
 * The seeds (see the module comment): `features` in order, then the remainder up to `nd` seeds in all; `rate` the
 * kinds' `district.growthRate`; `floorCm2` the band's floor (no remainder seed goes to a compartment below it); `wards`
 * the gates' and bridgeheads' seats and their limit (absent: each at the face its anchor names).
 */
export function placeSeeds(g: FaceGraph, claimable: readonly boolean[], features: readonly SeedFeature[], nd: number, rate: (kind: SeedKind) => number, floorCm2 = 0, wards?: WardRule): PlacedSeeds {
  const taken = new Set<number>();
  const seeds: GrowSeed[] = [];
  const dropped: Id[] = [];
  const free = (i: number): boolean => claimable[i] && !taken.has(i) && g.faces[i].areaCm2 > 0;
  // Each ring's per-face side, computed once (a gate's own wall is another gate's inner wall).
  const sides = new Map<readonly XY[], Map<number, boolean>>();
  const inRing = (i: number, ring: readonly XY[]): boolean => {
    let m = sides.get(ring);
    if (m === undefined) {
      m = new Map();
      sides.set(ring, m);
    }
    return faceInRing(g, i, ring, m);
  };
  /** Does face i lie on a point anchor's side (C-0257)? */
  const onSide = (i: number, a: PointAnchor): boolean => (a.within === undefined || inRing(i, a.within)) && !(a.outside !== undefined && a.outside.some((r) => inRing(i, r)));
  /** The free face a feature's anchor names, or −1 (see the module comment). */
  const anchorFace = (a: SeedAnchor): number => {
    let best = -1;
    let bestScore = 0;
    for (let i = 0; i < g.faces.length; i += 1) {
      if (!free(i)) continue;
      let score: number;
      if (a.kind === 'owner') {
        // the longest boundary with the entity's faces (a score of length: larger is better)
        score = 0;
        for (const [j, l] of g.links[i]) if (g.faces[j].owner === a.owner) score += l.lengthCm;
        if (score <= 0) continue;
      } else if (a.kind === 'shore') {
        score = g.shores[i].get(a.body) ?? 0;
        if (score <= 0) continue;
      } else {
        // the nearest (the negated squared distance, so larger is better) on the anchor's side only (C-0257)
        const dist2 = faceDist2(g, i, a.at);
        if (a.touching === true && dist2 > 0) continue;
        score = -dist2;
        if (best >= 0 && score <= bestScore) continue;
        if (!onSide(i, a)) continue;
      }
      if (best < 0 || score > bestScore) {
        best = i;
        bestScore = score;
      }
    }
    return best;
  };
  const faceOf = new Map<SeedFeature, number>();
  const wardAt: { readonly f: SeedFeature; readonly a: PointAnchor }[] = [];
  for (const f of features) {
    if (wards !== undefined && WARD_KINDS.has(f.kind) && f.anchor.kind === 'point') {
      wardAt.push({ f, a: f.anchor });
      continue;
    }
    const face = anchorFace(f.anchor);
    if (face < 0) continue;
    taken.add(face);
    faceOf.set(f, face);
  }
  if (wards !== undefined && wardAt.length > 0) {
    // the wards after the other features, whose faces are theirs; each in the features' order, its face its own
    const compArea = new Float64Array(g.faces.length);
    for (const c of compartments(g, claimable)) {
      const a = c.reduce((sum, i) => sum + g.faces[i].areaCm2, 0);
      for (const i of c) compArea[i] = a;
    }
    const seats: { readonly f: SeedFeature; readonly face: number }[] = [];
    for (const { f, a } of wardAt) {
      const face = wardSeat(g, a, (i) => claimable[i] && g.faces[i].areaCm2 > 0 && onSide(i, a), free, (i) => compArea[i] >= floorCm2, wards.reachCm);
      if (face < 0) continue;
      taken.add(face);
      seats.push({ f, face });
    }
    // the limit: the smallest seats first (a stable sort: ties keep the features' order); the rest are free again
    seats.sort((x, y) => g.faces[x.face].areaCm2 - g.faces[y.face].areaCm2);
    seats.forEach(({ f, face }, k) => {
      if (k < wards.limit) faceOf.set(f, face);
      else taken.delete(face);
    });
  }
  // the seeds in the features' order, whichever took its face first
  for (const f of features) {
    const face = faceOf.get(f);
    if (face === undefined) dropped.push(f.id);
    else seeds.push({ order: seeds.length, kind: f.kind, face, lineage: textLineage(f.id), rate: rate(f.kind), feature: f.id });
  }
  // The remainder.
  const comps = compartments(g, claimable);
  let land = 0;
  for (const c of comps) for (const i of c) land += g.faces[i].areaCm2;
  const remainder = nd - seeds.length;
  if (remainder <= 0 || land <= 0) return { seeds, dropped };
  const compOf = new Int32Array(g.faces.length).fill(-1);
  comps.forEach((c, ci) => {
    for (const i of c) compOf[i] = ci;
  });
  const area = comps.map((c) => c.reduce((s, i) => s + g.faces[i].areaCm2, 0));
  const carried = comps.map(() => 0);
  const members: number[][] = comps.map(() => []);
  const rateAt = new Map<number, number>();
  for (const s of seeds) {
    rateAt.set(s.face, s.rate);
    const ci = compOf[s.face];
    if (ci < 0) continue;
    carried[ci] += s.rate;
    members[ci].push(s.face);
  }
  const remRate = rate('remainder');
  for (let r = 0; r < remainder; r += 1) {
    let pick = -1;
    let pickDeficit = 0;
    // First every compartment without a seed whose land reaches the band's floor, the largest first: each yields a
    // district whatever it is given; a compartment below the floor gets none (its land the leftover rule's).
    comps.forEach((c, ci) => {
      if (members[ci].length > 0 || area[ci] < floorCm2 || !c.some(free)) return;
      if (pick < 0 || area[ci] > area[pick]) pick = ci;
    });
    if (pick < 0) {
      comps.forEach((c, ci) => {
        if (area[ci] < floorCm2 || !c.some(free)) return;
        // the deficit: the compartment's share of N_d (A_c · N_d ÷ A, scaled by A to stay exact) less its carried growth
        const deficit = area[ci] * nd - carried[ci] * land;
        if (pick < 0 || deficit > pickDeficit) {
          pick = ci;
          pickDeficit = deficit;
        }
      });
    }
    if (pick < 0) break;
    const c = comps[pick];
    let face = -1;
    const fast = members[pick].filter((m) => (rateAt.get(m) ?? 0) >= remRate);
    if (fast.length === 0) {
      // the face nearest the compartment's area-weighted centroid (a slow seed's ward stays small: the first fast seed
      // takes the middle)
      let sx = 0;
      let sy = 0;
      for (const i of c) {
        sx += g.faces[i].centroid.x * g.faces[i].areaCm2;
        sy += g.faces[i].centroid.y * g.faces[i].areaCm2;
      }
      const cen = { x: quot(sx, area[pick], 'area', 'a compartment centroid'), y: quot(sy, area[pick], 'area', 'a compartment centroid') };
      let best = Infinity;
      for (const i of c) {
        if (!free(i)) continue;
        const d = d2(g.faces[i].centroid, cen);
        if (d < best) {
          best = d;
          face = i;
        }
      }
    } else {
      let best = -1;
      for (const i of c) {
        if (!free(i)) continue;
        let near = Infinity;
        for (const m of fast) near = Math.min(near, d2(g.faces[i].centroid, g.faces[m].centroid));
        if (near > best) {
          best = near;
          face = i;
        }
      }
    }
    if (face < 0) break;
    taken.add(face);
    members[pick].push(face);
    rateAt.set(face, remRate);
    carried[pick] += remRate;
    seeds.push({ order: seeds.length, kind: 'remainder', face, lineage: faceLineage(g.faces[face].key), rate: remRate });
  }
  // Lloyd's relaxation of the remainder (C-0245 (11)): each compartment's faces go to their nearest seed (centroids),
  // and each remainder seed moves to the free face nearest the area-weighted centroid of its faces; the sited features
  // stay. LLOYD_ROUNDS rounds, the seeds in seed-id order within a round.
  for (let round = 0; round < LLOYD_ROUNDS; round += 1) {
    comps.forEach((c, ci) => {
      const own = seeds.filter((sd) => compOf[sd.face] === ci);
      if (!own.some((sd) => sd.kind === 'remainder')) return;
      const sx = new Map<number, number>();
      const sy = new Map<number, number>();
      const sa = new Map<number, number>();
      for (const i of c) {
        let best = own[0];
        let bd = Infinity;
        for (const sd of own) {
          const d = d2(g.faces[i].centroid, g.faces[sd.face].centroid);
          if (d < bd) {
            bd = d;
            best = sd;
          }
        }
        const a = g.faces[i].areaCm2;
        sx.set(best.order, (sx.get(best.order) ?? 0) + g.faces[i].centroid.x * a);
        sy.set(best.order, (sy.get(best.order) ?? 0) + g.faces[i].centroid.y * a);
        sa.set(best.order, (sa.get(best.order) ?? 0) + a);
      }
      for (const sd of own) {
        if (sd.kind !== 'remainder') continue;
        const a = sa.get(sd.order) ?? 0;
        if (!(a >= 1)) continue;
        const cen = { x: quot(sx.get(sd.order) as number, a, 'area', 'a seed region'), y: quot(sy.get(sd.order) as number, a, 'area', 'a seed region') };
        taken.delete(sd.face);
        let face = sd.face;
        let bd = d2(g.faces[face].centroid, cen);
        for (const i of c) {
          if (!free(i)) continue;
          const d = d2(g.faces[i].centroid, cen);
          if (d < bd || (d === bd && i < face)) {
            bd = d;
            face = i;
          }
        }
        taken.add(face);
        if (face !== sd.face) seeds[sd.order] = { ...sd, face, lineage: faceLineage(g.faces[face].key) };
      }
    });
  }
  return { seeds, dropped };
}

/** The rounds of Lloyd's relaxation the remainder's seeds take. */
export const LLOYD_ROUNDS = 4;
