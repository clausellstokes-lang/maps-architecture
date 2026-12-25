// The judge of a region against an oracle's (M0-a-08's hardening round S7; §3.7 "Oracles, not fallbacks", §13.1): the one
// home of the rules by which `booleans`, `buffer`, `offsetFace`, `insetRing` and `tileRings` are held to Clipper2 and
// polygon-clipping — in the agreement runs (test/kernel/arr-booleans-buffers, arr-bands), in the B-FUZZ runner
// (primitives.ts) and on the constructive set (constructive.ts). Our engine cuts a region exactly within the hot pixel and
// attracts nothing, so EVERY CASE IS ON §3.7's STRICT SIDE:
//
// (1) THE AREA: |ours Δ oracle| ≤ the perimeter × 1 cm (`compareSplit`, M0-k-03).
// (2) THE FACE RULE: of every face larger than a shard, on either side, the part outside the other side's region is at most
//     that face's own perimeter × √2 cm (`SHARD_CM`) — what the rounding of both sides can move, a cell's half-diagonal each
//     along both sides of a face. The area of a whole result alone lets a lost face through where the result is large. A
//     FACE is an outer ring less its holes, its perimeter that of all its rings; a SHARD is a face whose area is at most its
//     perimeter × √2 cm. A part is measured with the oracle's own engine; where that refuses, the verdict is refused, as
//     where it refuses the whole area (C-0150).
// (3) THE FACE COUNT, by the first of these steps that finds both sides equal:
//       plain          the regions' faces;
//       snapped        against the oracle's rings snap-rounded (C-0196 (7));
//       touch          faces that touch at a point counted as one, on both sides (C-0206 (8));
//       shard          the shards left out on both sides;
//       snapped-shard  the same against the oracle's snap-rounded rings.
//     A count still apart where (1) and (2) hold is a NECK: a strip under a centimetre that one side closes and the other
//     keeps. It is counted by the caller and printed with its input, never let through by name, and a run holds at most
//     `neckCap` of them, per operation and oracle, at every seed.
//
// An edge under `minEdge` is lawful in a region (§3.7: `minEdge` is insertChain's), so `regionProblems` is M0-k-03's
// `ringProblems` without that one line. The judge reads no warning: there is none to read.
import type { Cm, KernelResult, LatticePoint } from '@plat/kernel';
import { compareSplit, type CompareOptions } from '../oracles/compare.js';
import { clipper2BooleanRaw } from '../oracles/clipper2.js';
import { multiPolygonArea, polygonClippingRaw } from '../oracles/polygon-clipping.js';
import { isOracleRefusal } from '../oracles/refusal.js';
import { dedupe, perimeterOf, ringProblems } from '../oracles/rings.js';
import type { OracleEngine, OracleResult, Ring, Verdict } from '../oracles/types.js';

/** The width (cm) of what the rounding of both sides can close, open or move along a face's boundary: the shard's limit and the face rule's bound. */
export const SHARD_CM = Math.SQRT2;

/** The step at which the face counts were found equal; `neck` where none finds them so. */
export type CountStep = 'plain' | 'snapped' | 'touch' | 'shard' | 'snapped-shard' | 'neck';

/** A face's part outside the other side's region, past the face rule's bound. */
export interface FacePart {
  readonly side: 'ours' | 'oracle';
  readonly outsideCm2: number;
  readonly boundCm2: number;
}

/** One case judged against one oracle. */
export interface RegionJudgement {
  /** `compareSplit`'s verdict with rules (2) and (3) in it: a failed face rule is the failure `face`. A neck passes here: the caller counts it. */
  readonly verdict: Verdict;
  /** How the counts were found equal; null where the verdict failed or was refused before that. */
  readonly count: CountStep | null;
  /** The first face past the rule's bound, if any. */
  readonly part: FacePart | null;
  /** The oracle's engine refused to measure a face's part (the verdict is refused). */
  readonly partRefused: boolean;
}

/** The area (cm²) of the face outside the region, both by the non-zero rule, through the engine's own difference. Throws an `OracleRefusal`. */
export type OutsideMeasurer = (face: readonly Ring[], region: readonly Ring[], engine: OracleEngine) => number;

export const outsideArea: OutsideMeasurer = (face, region, engine) =>
  Math.abs(multiPolygonArea(engine === 'clipper2' ? [clipper2BooleanRaw('difference', face, region, 'nonzero')] : polygonClippingRaw('difference', face, region, 'nonzero')));

/** The options of `judgeRegion`: planted measurers (a harness judging our engine never passes one). */
export interface JudgeRegionOptions {
  readonly measure?: CompareOptions['measure'];
  readonly outside?: OutsideMeasurer;
}

/** How many necks one run of `runs` cases may hold, per operation and oracle: max(1, ⌈0.001 × runs⌉). */
export function neckCap(runs: number): number {
  return Math.max(1, Math.ceil(0.001 * runs));
}

/** The hard ring checks on a region (M0-k-03's `ringProblems`), an edge under `minEdge` lawful in it. */
export function regionProblems(rings: readonly Ring[]): string[] {
  return ringProblems(rings).filter((p) => p !== 'edge below minEdge');
}

/** Our result against one oracle's (the module comment). */
export function judgeRegion(ours: readonly Ring[] | KernelResult<Ring[]>, oracle: OracleResult, opts: JudgeRegionOptions = {}): RegionJudgement {
  const v = compareSplit(ours, oracle, [], opts.measure === undefined ? {} : { measure: opts.measure });
  if (!oracle.ok || v.refused || v.failures.some((f) => f !== 'faces')) return { verdict: v, count: null, part: null, partRefused: false };
  const mine = (Array.isArray(ours) ? (ours as readonly Ring[]) : ringsOf(ours as KernelResult<Ring[]>)).map(dedupe);
  let part: FacePart | null;
  try {
    part = faceBroken(mine, oracle.rings, v, opts.outside ?? outsideArea);
  } catch (e) {
    if (!isOracleRefusal(e)) throw e;
    return { verdict: { ...v, pass: false, refused: true, failures: [`refused: ${e.message}`] }, count: null, part: null, partRefused: true };
  }
  if (part !== null) return { verdict: { ...v, pass: false, failures: [...v.failures, 'face'] }, count: null, part, partRefused: false };
  if (v.pass) return { verdict: v, count: 'plain', part: null, partRefused: false };
  const { step, faces } = countStep(mine, oracle.rings, v.faces);
  return { verdict: { ...v, pass: true, faces, failures: [] }, count: step, part: null, partRefused: false };
}

/** Our rings; none for a refusal (`compareSplit` holds what it must be). */
function ringsOf(r: KernelResult<Ring[]>): readonly Ring[] {
  return r.ok ? r.value : [];
}

/** Rule (3) past its plain step: the first step that finds the counts equal, with the counts it compared. */
function countStep(mine: readonly Ring[], theirs: readonly Ring[], plain: Verdict['faces']): { step: CountStep; faces: Verdict['faces'] } {
  const snapped = snapRoundRings(theirs);
  const large = largeFaceCount(mine);
  const steps: [CountStep, () => number | null, () => number | null][] = [
    ['snapped', () => plain.ours, () => regionFaces(snapped)?.length ?? null],
    ['touch', () => touchMergedFaceCount(mine), () => touchMergedFaceCount(theirs)],
    ['shard', () => large, () => largeFaceCount(theirs)],
    ['snapped-shard', () => large, () => largeFaceCount(snapped)],
  ];
  for (const [step, a, b] of steps) {
    const n = a();
    if (n !== null && n === b()) return { step, faces: { ours: n, oracle: n } };
  }
  return { step: 'neck', faces: plain };
}

// ── the face rule ──

/** A face: its outer ring first, then its holes. */
type Face = readonly Ring[];

/** Twice the signed area of a ring about its own first point (the oracles' faces come in doubles, far from the origin). */
function signedArea2(r: readonly LatticePoint[]): number {
  let a = 0;
  for (let i = 1; i + 1 < r.length; i += 1) a += (r[i].x - r[0].x) * (r[i + 1].y - r[0].y) - (r[i + 1].x - r[0].x) * (r[i].y - r[0].y);
  return a;
}

const faceArea = (f: Face): number => f.reduce((s, r) => s + signedArea2(r), 0) / 2;

/** Is the face a shard: its area at most √2 cm × its perimeter, holes counted in both? */
const isShard = (f: Face): boolean => faceArea(f) <= SHARD_CM * perimeterOf(f);

/** Is the doubled point inside the ring (the crossings of a ray to +x; a point on the ring either way)? */
function holds(r: readonly LatticePoint[], x2: number, y2: number): boolean {
  let odd = false;
  for (let i = 0; i < r.length; i += 1) {
    const a = r[i];
    const b = r[(i + 1) % r.length];
    if (2 * a.y > y2 === 2 * b.y > y2) continue;
    const side = (b.x - a.x) * (y2 - 2 * a.y) - (b.y - a.y) * (x2 - 2 * a.x);
    if (side > 0 === b.y > a.y) odd = !odd;
  }
  return odd;
}

/**
 * A region's faces from its rings (outer counter-clockwise, holes clockwise): each hole goes to the smallest outer ring
 * that holds most of its edges' middles. A hole in no outer ring makes no face smaller, so the rule reads that face larger.
 */
export function facesOf(rings: readonly Ring[]): Ring[][] {
  const faces = rings.filter((r) => signedArea2(r) > 0).map((r) => ({ area: signedArea2(r), rings: [r] }));
  for (const hole of rings) {
    const area = signedArea2(hole);
    if (area >= 0) continue;
    const middles = hole.map((a, i) => [a.x + hole[(i + 1) % hole.length].x, a.y + hole[(i + 1) % hole.length].y] as const);
    let best: (typeof faces)[number] | null = null;
    for (const f of faces) {
      if (f.area < -area || (best !== null && f.area >= best.area)) continue;
      if (2 * middles.filter(([x, y]) => holds(f.rings[0], x, y)).length > middles.length) best = f;
    }
    best?.rings.push(hole);
  }
  return faces.map((f) => f.rings);
}

/** The first face, of ours and then of the oracle's, whose part outside the other region passes the rule's bound. */
function faceBroken(mine: readonly Ring[], theirs: readonly Ring[], v: Verdict, outside: OutsideMeasurer): FacePart | null {
  for (const [side, faces, region] of [['ours', facesOf(mine), theirs], ['oracle', facesOf(theirs), mine]] as const) {
    for (const face of faces) {
      const boundCm2 = SHARD_CM * perimeterOf(face);
      // no part is larger than the whole difference: a face whose bound that keeps to needs no measure of its own
      if (v.symDiffCm2 <= boundCm2 || isShard(face)) continue;
      const outsideCm2 = outside(face, region, v.engine);
      if (outsideCm2 > boundCm2) return { side, outsideCm2, boundCm2 };
    }
  }
  return null;
}

// ── the face counts ──

type Pairs = readonly (readonly [number, number])[];

/** The region's faces as polygon-clipping's non-zero union writes them (C-0144 (3)), or null where it refuses. */
function regionFaces(rings: readonly Ring[]): Pairs[][] | null {
  const rs = rings.map(dedupe).filter((r) => r.length >= 3);
  if (rs.length === 0) return [];
  try {
    return polygonClippingRaw('union', rs, [], 'nonzero').filter((poly) => signedArea2(asRing(poly[0])) > 0);
  } catch {
    return null;
  }
}

const asRing = (r: Pairs): Ring => r.map(([x, y]) => ({ x: x as Cm, y: y as Cm }));

/**
 * The face count with faces that touch at a point counted as one (C-0206 (8)), or null when the canonicalising union
 * refuses: two of the region's faces are joined where they share a boundary point — a vertex of one on the other's
 * boundary, exactly, inside an edge too. A sub-centimetre overlap of two operands is a face's neck the oracle keeps and
 * rounding may close to a point, so the count read this way is the same on both sides.
 */
export function touchMergedFaceCount(rings: readonly Ring[]): number | null {
  const faces = regionFaces(rings);
  if (faces === null) return null;
  const parent = faces.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < faces.length; i += 1) {
    for (let j = i + 1; j < faces.length; j += 1) {
      if (find(i) !== find(j) && touches(faces[i], faces[j])) parent[find(i)] = find(j);
    }
  }
  return new Set(faces.map((_, i) => find(i))).size;
}

/**
 * The SHARD RULE's face count (hardening round S6), or null when the canonicalising union refuses: the region's faces, the
 * shards left out. The rounding of our side and of the oracle's can close or part a shard; a face larger than that is on
 * both sides or the count differs.
 */
export function largeFaceCount(rings: readonly Ring[]): number | null {
  return regionFaces(rings)?.filter((poly) => !isShard(poly.map(asRing))).length ?? null;
}

/** Do two polygons' boundaries share a point — a vertex of either on an edge (or vertex) of the other, exactly? */
function touches(p: readonly Pairs[], q: readonly Pairs[]): boolean {
  const onBoundary = (x: number, y: number, poly: readonly Pairs[]): boolean => {
    for (const r of poly) {
      for (let i = 0; i < r.length; i += 1) {
        const [ax, ay] = r[i];
        const [bx, by] = r[(i + 1) % r.length];
        if ((bx - ax) * (y - ay) - (by - ay) * (x - ax) !== 0) continue;
        if (Math.min(ax, bx) <= x && x <= Math.max(ax, bx) && Math.min(ay, by) <= y && y <= Math.max(ay, by)) return true;
      }
    }
    return false;
  };
  for (const r of p) for (const [x, y] of r) if (onBoundary(x, y, q)) return true;
  for (const r of q) for (const [x, y] of r) if (onBoundary(x, y, p)) return true;
  return false;
}

// ── snap rounding the oracle's rings (§3.7: "equal face counts after both are snapped") ──

/** Half a pixel, and half a pixel less a side it does not own: a segment that reaches a pixel's inside reaches 2⁻¹⁸ cm in. */
const HALF = 0.5;
const HALF_OPEN = 0.5 - 1e-6;

/**
 * Does the segment p → q meet the unit pixel centred on (cx, cy)? (Liang–Barsky against the pixel's box.) The closed pixel,
 * or with `snapCells` the points `snap` rounds to its centre: a centre above 0 owns its low side, one below 0 its high side.
 */
function meetsPixel(px: number, py: number, qx: number, qy: number, cx: number, cy: number, snapCells: boolean): number | null {
  let t0 = 0;
  let t1 = 1;
  const dx = qx - px;
  const dy = qy - py;
  const clip = (p: number, q: number): boolean => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  const low = (c: number): number => (!snapCells || c > 0 ? HALF : HALF_OPEN);
  const high = (c: number): number => (!snapCells || c < 0 ? HALF : HALF_OPEN);
  if (!clip(-dx, px - (cx - low(cx))) || !clip(dx, cx + high(cx) - px) || !clip(-dy, py - (cy - low(cy))) || !clip(dy, cy + high(cy) - py)) return null;
  return (t0 + t1) / 2;
}

/**
 * The oracle's rings snap-rounded (C-0196 (7)): the hot pixels are the unit pixels centred on every vertex of the rings and
 * on every crossing of two of their edges, rounded to the nearest lattice point; each edge is replaced by the path
 * through the centres of the hot pixels it meets, in order along it (Hobby's snap rounding). The oracle's doubles are
 * rounded point by point, so where the exact result has two pieces touching at a point inside an edge the rounded
 * rings may cross or overlap that point by a fraction of a centimetre, and the face count reads one face where the
 * region has two. Our engine's rings are snap-rounded in its one pass, so this is the oracle's half of "after
 * both are snapped". A rounded ring that passes one lattice point twice — two pieces touching there, which Clipper2 may
 * write as one ring — is cut into its simple loops there, as our engine's trace cuts its own; hot pixels that are
 * lattice neighbours are one cluster, routed through its lowest-leftmost pixel, as our engine makes crossings under a
 * centimetre apart one vertex without a reported move. The area is unchanged within 1½ cm × the perimeter.
 */
export function snapRoundRings(rings: readonly Ring[]): Ring[] {
  const route = hotPixelRouter(rings, 'clustered');
  const out: Ring[] = [];
  for (const r of rings) {
    // a ring that passes one lattice point twice (two pieces touching there, written as one ring) is cut into its
    // simple loops there, as our engine's trace cuts its own; zero-area loops dropped
    for (const loop of simpleLoopsOf(route(r))) if (loop.length >= 3 && signedArea2(loop) !== 0) out.push(loop);
  }
  return out;
}

/**
 * An operation's INPUT rings, snap-rounded together as Hobby states it: every hot pixel its own vertex, each the cell `snap`
 * rounds to its centre. What an oracle makes of these rings has the topology of our engine's one pass, so whether a piece has
 * a hole after rounding is read here and not on `snapRoundRings`: a strip 1 cm wide pinched off by the rounding of its two
 * sides leaves a hole in the ring it cuts, and the clusters close the whole strip. A ring may come back with fewer than three
 * vertices, or run out and back.
 */
export function snapRoundTogether(rings: readonly Ring[]): Ring[] {
  return rings.map(hotPixelRouter(rings, 'cells'));
}

/** Has a region a hole: a clockwise loop of a ring, a ring that passes a point twice cut into its simple loops there? */
export function hasHole(rings: readonly Ring[]): boolean {
  return rings.some((r) => simpleLoopsOf(r).some((loop) => signedArea2(loop) < 0));
}

/**
 * Hobby's snap rounding of a ring set as a router: the hot pixels are the unit pixels centred on every vertex of the
 * rings and on every crossing of two of their edges, rounded to the nearest lattice point, hot pixels that are lattice
 * neighbours clustered through their lowest-leftmost pixel (C-0196 (7)); a ring is routed edge by edge through the
 * centres of the hot pixels each edge meets, in order along it, consecutive repeats and the closing repeat dropped. With
 * 'cells' nothing is clustered and a pixel is `snap`'s cell.
 */
function hotPixelRouter(rings: readonly Ring[], pixel: 'clustered' | 'cells'): (r: Ring) => Ring {
  const segs: [LatticePoint, LatticePoint][] = [];
  for (const r of rings) for (let i = 0; i < r.length; i += 1) segs.push([r[i], r[(i + 1) % r.length]]);
  const hot = new Map<string, LatticePoint>();
  const addHot = (x: number, y: number): void => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    hot.set(`${String(rx)},${String(ry)}`, { x: rx as Cm, y: ry as Cm });
  };
  for (const r of rings) for (const p of r) addHot(p.x, p.y);
  for (let i = 0; i < segs.length; i += 1) {
    const [a, b] = segs[i];
    for (let j = i + 1; j < segs.length; j += 1) {
      const [c, d] = segs[j];
      const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
      if (den === 0) continue;
      const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
      const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
      if (t > 0 && t < 1 && u > 0 && u < 1) addHot(a.x + t * (b.x - a.x), a.y + t * (b.y - a.y));
    }
  }
  const pixels = [...hot.values()];
  // hot pixels that are lattice neighbours (|dx|, |dy| ≤ 1) are one cluster, routed through its lowest-leftmost pixel:
  // two crossings under a centimetre apart are one vertex in our engine without any move beyond the hot pixel, so the
  // oracle's two pieces meeting there touch at that point instead of sharing a 1 cm stretch
  const rep = new Map<string, LatticePoint>();
  const keyOf = (p: LatticePoint): string => `${String(p.x)},${String(p.y)}`;
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let r = k;
    while (parent.get(r) !== r) r = parent.get(r) as string;
    return r;
  };
  for (const h of pixels) parent.set(keyOf(h), keyOf(h));
  for (const h of pixel === 'clustered' ? pixels : []) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        const k = `${String(h.x + dx)},${String(h.y + dy)}`;
        if (!parent.has(k)) continue;
        const a = find(keyOf(h));
        const b = find(k);
        if (a !== b) parent.set(a, b);
      }
    }
  }
  for (const h of pixels) {
    const root = find(keyOf(h));
    const cur = rep.get(root);
    if (cur === undefined || h.y < cur.y || (h.y === cur.y && h.x < cur.x)) rep.set(root, h);
  }
  const repOf = (h: LatticePoint): LatticePoint => rep.get(find(keyOf(h))) as LatticePoint;
  return (r: Ring): Ring => {
    const ring: LatticePoint[] = [];
    for (let i = 0; i < r.length; i += 1) {
      const a = r[i];
      const b = r[(i + 1) % r.length];
      const on: [number, LatticePoint][] = [];
      for (const h of pixels) {
        const t = meetsPixel(a.x, a.y, b.x, b.y, h.x, h.y, pixel === 'cells');
        if (t !== null) on.push([t, h]);
      }
      on.sort((x, y) => x[0] - y[0]);
      for (const [, h0] of on) {
        const h = repOf(h0);
        const last = ring[ring.length - 1];
        if (last === undefined || last.x !== h.x || last.y !== h.y) ring.push(h);
      }
    }
    while (ring.length > 1 && ring[0].x === ring[ring.length - 1].x && ring[0].y === ring[ring.length - 1].y) ring.pop();
    return ring;
  };
}

/** A closed walk of lattice points cut into simple loops at every point it visits twice (each loop in walk order). */
function simpleLoopsOf(ring: readonly LatticePoint[]): LatticePoint[][] {
  const loops: LatticePoint[][] = [];
  const stack: LatticePoint[] = [];
  const at = new Map<string, number>();
  for (const p of ring) {
    const k = `${String(p.x)},${String(p.y)}`;
    const i = at.get(k);
    if (i !== undefined) {
      const loop = stack.splice(i);
      for (const u of loop) at.delete(`${String(u.x)},${String(u.y)}`);
      loops.push(loop);
    }
    at.set(k, stack.length);
    stack.push(p);
  }
  if (stack.length > 0) loops.push(stack);
  return loops;
}
