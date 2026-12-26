// The water bodies' polygons (M0-e-03; §4.2 S1 (8): "water faces enter L0 with shore / bank edges"; M0-work.json's
// builds: "the river reach polygons from the course and width profile (buffer of the course, M0-a-08) … typed river /
// tributary / estuary"; §4.1's S1 row: "a sea or river reaching the arena's edge shares that ring"). Each body's course
// is buffered by half its width profile, clipped to the arena (so a reach reaching the edge ends on the outer ring),
// and the bodies made disjoint in order — a later body loses what an earlier one covers, so a tributary ends on its
// river's shore (C-0229 (2)):
//
// * the chain: the course, prolonged past the arena's edge where it ends on it (the clip, not a cap, shapes that end),
//   a joined tributary prolonged to the nearest point of the course it joins; simplified (Douglas–Peucker, SIMPLIFY_CM
//   on the points and their half-widths) — S1 (3)'s Chaikin course carries a vertex every few metres;
// * the fast ring first (./offset.ts): the two offset lines, the mouth cut along the joined river's shore, checked
//   simple, clear of itself and of the earlier rings; a ring it refuses takes the kernel's own construction — §3.4's
//   `buffer` (round joins and ends), `booleans` intersection with the arena and difference with the earlier bodies —
//   reported in `fallbacks` with the refusal (the kernel's union costs tens of seconds on a CITY river, the fast ring
//   milliseconds); the kernel's rings are then cleaned and proved as the fast ring is (`provedRings`, C-0307), and a
//   body whose rings stay unclear is dropped, reason `refused`, its cause in `fallbacks`;
// * a vertex of the kernel's rings within OVERLAY_REACH_CM of the arena's edge is moved onto it before the clean
//   (`edgeRings`, hardening round S7), and where the proofs refuse the kernel's rings `near-touch` or `meets an earlier
//   body` a declared rung mends them (`mendedRings`: a mouth drawn onto its shore, a jog of the bank dropped, a neck of
//   land under RING_CLEAR_CM cut through; round S6: beside an earlier body, and for every cause, its sound parts kept and
//   the rest left out, never a body that would end in dry land), reported as the body's second entry in `fallbacks`
//   (`MENDED`);
// * whichever way its rings were made, a body's water tip under 1° against the arena's edge — a river that enters or
//   leaves almost along it — is cut off square (`squareTips`), as §3.8's contract for a skeleton's input asks;
// * the basic estuary (§4.2 S1 (3) *Mouths*; C-0173 (7)): with `mouth` `estuary` or `delta` the river's last
//   ESTUARY_SPLIT_M — the stretch M0-e-02 widened — is a body of its own, kind `estuary`, flowing from the river: one
//   fast ring along the joined course cut across at the split point (`estuaryPair`); where that cannot be made the
//   river stays whole, reported (C-0229 (4)).
//
// Parts below SLIVER_AREA_CM2 are a boolean's slivers, dropped; a part keeps the body's course points that lie at least
// SEED_DEPTH_CM inside it (its seeds; C-0229 (3)), or one interior point that deep where no course point is, and a part
// with no point that deep is dropped and reported in `fallbacks` (`PART_DROPPED`; note 4).
//
// File-level (shared by path inside `@plat/site`, not part of the package's API; J263 Q1's convention): `KERNEL_RING`
// and `PART_DROPPED` (the stage reads them back), `MENDED`, `provedRings`, `fastRings`, `chainOf`, `simplifyChain`,
// `SIMPLIFY_CM`, and the steps of round S7 the tests hold by hand: `edgeRings`, `provedOnEdge`, `mendStep`,
// `mendedRings`, `weldRing`, `dropFolds`, `dropJogs`, `throughWater`, `squareTips`, `tipsCut`,
// `OVERLAY_REACH_CM`.
import { booleans, buffer, err, ok, type KernelResult, type LatticePoint, type Ring, type Warning } from '@plat/kernel';
import type { CmArray, Id, PointCm, WaterBody } from '@plat/model';
import { arcLengths, pointAtArc, type XY } from '../hydro/course.js';
import { area2, footOn, insideRings, lineOf, lp, nearestOnLine, onRing, outerRing, quot, rayHit, ringGap, ringsDist2, segDist2, type Reach } from './geometry.js';
import { ESTUARY_SPLIT_M, SEED_DEPTH_CM, SLIVER_AREA_CM2 } from './params.js';
import { cleanRing, clearOf, clearRing, clipToArena, isSimple, mouthRing, nearMiddles, NEEDLE_COS, offsetRing, RING_CLEAR_CM, ringsApart, snapRing, unitOf, type Cap } from './offset.js';
import type { DroppedBody, WaterPart, WaterReach } from './types.js';

/** The estuary's id beside its river's (M0-e-02's `water:<kind>:<n>` form until §6.3's mint, C-0173 (1)). */
export function estuaryId(river: Id): Id {
  const n = river.lastIndexOf(':');
  return `water:estuary:${n >= 0 ? river.slice(n + 1) : '0'}`;
}

/**
 * The basic estuary split (see the header): the first `river` body whose course reaches the arena's edge and runs
 * longer than twice ESTUARY_SPLIT_M is cut at ESTUARY_SPLIT_M before its end — the river keeps the course up to the
 * cut (its control knots before it), the estuary takes the course from it (no knots: S1's knots are the river's), each
 * with its widths, the cut point carrying the interpolated width. Every other body is returned unchanged.
 */
export function splitEstuary(bodies: readonly WaterBody[], reach: Reach, mouth: 'none' | 'estuary' | 'delta' | undefined): WaterBody[] {
  if (mouth !== 'estuary' && mouth !== 'delta') return bodies.slice();
  const out: WaterBody[] = [];
  let done = false;
  for (const b of bodies) {
    const course = b.course ?? [];
    const widths = b.widthProfile;
    if (done || b.kind !== 'river' || course.length < 2 || widths === undefined || widths.length !== course.length || !onRing(reach, course[course.length - 1])) {
      out.push(b);
      continue;
    }
    const arcs = arcLengths(course);
    const total = arcs[arcs.length - 1];
    const cut = total - ESTUARY_SPLIT_M * 100;
    if (cut < ESTUARY_SPLIT_M * 100) {
      out.push(b);
      continue;
    }
    done = true;
    let k = 1;
    while (k < course.length - 1 && arcs[k] <= cut) k += 1;
    // vertex k is the first past the cut; the cut point lies on segment k − 1 → k
    const p = pointAtArc(course, arcs, cut);
    const at = lp(p) as PointCm;
    const seg = arcs[k] - arcs[k - 1];
    const share = seg >= 1 ? quot(cut - arcs[k - 1], seg) : 0;
    const wAt = Math.round(widths[k - 1] + (widths[k] - widths[k - 1]) * share);
    const head = course.slice(0, k);
    const headW = Array.from(widths.slice(0, k));
    const last = head[head.length - 1];
    if (last.x !== at.x || last.y !== at.y) {
      head.push(at);
      headW.push(wAt);
    }
    const tail = [at, ...course.slice(k)];
    const tailW = [wAt, ...Array.from(widths.slice(k))];
    if (tail.length > 1 && tail[1].x === at.x && tail[1].y === at.y) {
      tail.splice(1, 1);
      tailW.splice(1, 1);
    }
    const id = estuaryId(b.id);
    const controls = (b.controls ?? []).filter((c) => nearestOnLine(lineOf(course), c.at).arc <= cut);
    const river: WaterBody = { ...b, course: head, widthProfile: Int32Array.from(headW) as CmArray, flowTo: id };
    if (b.controls !== undefined) {
      river.controls = controls;
      river.nextControl = b.nextControl ?? controls.length;
    }
    const estuary: WaterBody = {
      id,
      kind: 'estuary',
      face: { owner: id, level: 0 },
      shore: { role: 'shore', entity: id },
      course: tail,
      widthProfile: Int32Array.from(tailW) as CmArray,
      flowFrom: b.id,
      ...(b.flowTo !== undefined ? { flowTo: b.flowTo } : {}),
      lifecycle: b.lifecycle,
    };
    out.push(river, estuary);
  }
  return out;
}

/** A unit direction from a to b (null when they lie within a centimetre): `unitOf` of the difference. */
function unit(a: XY, b: XY): XY | null {
  return unitOf({ x: b.x - a.x, y: b.y - a.y });
}

/**
 * The chain a body is buffered along, with a half-width per point: its course, prolonged past the arena's edge where
 * it ends on it (by its width plus a metre, longer at a grazing angle — `prolonged` — so the clip shapes the end), and
 * a joined body prolonged to the nearest point of the course it flows into.
 */
export function chainOf(body: WaterBody, reach: Reach, earlier: readonly WaterBody[]): { pts: LatticePoint[]; half: number[]; startOut: boolean; endOut: boolean; joined: boolean } | null {
  const course = body.course ?? [];
  const widths = body.widthProfile;
  if (course.length < 2 || widths === undefined || widths.length !== course.length) return null;
  const pts: LatticePoint[] = course.map((q) => lp(q));
  const half: number[] = Array.from(widths, (w) => w * 0.5);
  let startOut = false;
  let endOut = false;
  let joined = false;
  const first = unit(course[1], course[0]);
  if (first !== null && onRing(reach, course[0])) {
    startOut = true;
    pts.unshift(prolonged(course[0], first, widths[0] + 100, half[0], reach));
    half.unshift(half[0]);
  }
  const n = course.length;
  const lastDir = unit(course[n - 2], course[n - 1]);
  if (lastDir !== null && onRing(reach, course[n - 1])) {
    endOut = true;
    pts.push(prolonged(course[n - 1], lastDir, widths[n - 1] + 100, half[half.length - 1], reach));
    half.push(half[half.length - 1]);
  } else if (body.flowTo !== undefined) {
    // The nearest course point of the earlier bodies (the joined river, or the estuary split from it), when it lies
    // within JOIN_REACH_CM: a tributary's trace ends beside the river it joins (C-0175 (3)).
    let best: { p: XY; d2: number } | null = null;
    for (const e of earlier) {
      const line = e.course;
      if (line === undefined || line.length < 2) continue;
      const near = nearestOnLine(lineOf(line), course[n - 1]);
      if (best === null || near.dist2 < best.d2) best = { p: pointAtArc(line, arcLengths(line), near.arc), d2: near.dist2 };
    }
    if (best !== null && best.d2 <= JOIN_REACH_CM * JOIN_REACH_CM) {
      pts.push(lp(best.p));
      half.push(half[half.length - 1]);
      joined = true;
    }
  }
  return { pts, half, startOut, endOut, joined };
}

/**
 * A chain's end prolonged out of the arena from its course point `at` on the edge along the unit `dir` (Q45): by `ext`
 * (its width plus a metre), doubled — at most PROLONG_DOUBLINGS times — until both offset points of the prolonged end,
 * `h` either side, lie outside the arena. A course leaving at a grazing angle then ends past the edge too, so the clip,
 * never the end's own cut, shapes its ring there (a reach reaching the edge shares the outer ring, §4.1's S1 row); where
 * the first length suffices the end is the one it always was.
 */
function prolonged(at: XY, dir: XY, ext0: number, h: number, reach: Reach): LatticePoint {
  let ext = ext0;
  for (let i = 0; i < PROLONG_DOUBLINGS; i += 1) {
    const x = at.x + dir.x * ext;
    const y = at.y + dir.y * ext;
    if (ringGap(reach, { x: x - dir.y * h, y: y + dir.x * h }) < 0 && ringGap(reach, { x: x + dir.y * h, y: y - dir.x * h }) < 0) break;
    ext *= 2;
  }
  return lp({ x: at.x + dir.x * ext, y: at.y + dir.y * ext });
}

/** The prolongation's doublings at most (its length at most 64 times the first). */
const PROLONG_DOUBLINGS = 6;

/** A joined body is prolonged to the river it joins only from this near (cm): beside it, never across land. */
const JOIN_REACH_CM = 10_000;

/**
 * The chain simplified for the buffer (C-0229 (2)): Douglas–Peucker on the points with their half-widths — a point is
 * dropped only when it lies within SIMPLIFY_CM of the chord between the points kept around it and its half-width within
 * SIMPLIFY_CM of the chord's interpolated one. S1 (3)'s Chaikin-smoothed course carries a vertex every few metres; the
 * polygon keeps its shape within the tolerance and the buffer's union stays small. The ends are always kept.
 */
export function simplifyChain(pts: readonly LatticePoint[], half: readonly number[]): { pts: LatticePoint[]; half: number[] } {
  const n = pts.length;
  if (n <= 2) return { pts: pts.slice(), half: half.slice() };
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  const tol2 = SIMPLIFY_CM * SIMPLIFY_CM;
  while (stack.length > 0) {
    const [a, b] = stack.pop() as [number, number];
    if (b - a < 2) continue;
    const pa = pts[a];
    const pb = pts[b];
    const len = Math.sqrt((pb.x - pa.x) * (pb.x - pa.x) + (pb.y - pa.y) * (pb.y - pa.y));
    let worst = -1;
    let worstD = 0;
    for (let i = a + 1; i < b; i += 1) {
      const d2 = segDist2(pts[i], pa, pb);
      // the half-width the chord interpolates at i's projection
      const t = len >= 1 ? Math.min(1, Math.max(0, quot((pts[i].x - pa.x) * (pb.x - pa.x) + (pts[i].y - pa.y) * (pb.y - pa.y), len * len))) : 0;
      const dw = Math.abs(half[a] + (half[b] - half[a]) * t - half[i]);
      const over = Math.max(d2 > tol2 ? d2 : 0, dw > SIMPLIFY_CM ? dw * dw : 0);
      if (over > worstD) {
        worstD = over;
        worst = i;
      }
    }
    if (worst < 0) continue;
    keep[worst] = 1;
    stack.push([worst, b], [a, worst]);
  }
  const out: LatticePoint[] = [];
  const hw: number[] = [];
  for (let i = 0; i < n; i += 1) {
    if (keep[i] === 0) continue;
    out.push(pts[i]);
    hw.push(half[i]);
  }
  return { pts: out, half: hw };
}

/** The buffer's tolerance on the course (cm): its points within it of the chord are not buffered one by one. */
export const SIMPLIFY_CM = 50;

/** Groups rings into parts: each outer ring (counter-clockwise) with the holes it holds; slivers dropped. */
function partsOf(rings: readonly Ring[]): LatticePoint[][][] {
  const outers: { ring: LatticePoint[]; area: number; holes: LatticePoint[][] }[] = [];
  const holes: LatticePoint[][] = [];
  for (const r of rings) {
    const a = area2(r);
    if (Math.abs(a) < 2 * SLIVER_AREA_CM2) continue;
    if (a > 0) outers.push({ ring: r.slice(), area: a, holes: [] });
    else holes.push(r.slice());
  }
  for (const h of holes) {
    // the smallest outer ring holding the hole's first vertex
    let best = -1;
    for (let i = 0; i < outers.length; i += 1) {
      if (!insideRings([outers[i].ring], h[0]) && !onBoundary(outers[i].ring, h[0])) continue;
      if (best < 0 || outers[i].area < outers[best].area) best = i;
    }
    if (best >= 0) outers[best].holes.push(h);
  }
  return outers.map((o) => [o.ring, ...o.holes]);
}

/** Is q on a segment of the ring? */
function onBoundary(ring: readonly XY[], q: XY): boolean {
  return ringsDist2([ring], q) === 0;
}

/**
 * A body's parts from its rings: grouped outer and holes, each part keeping its seeds — the course points ≥ SEED_DEPTH_CM
 * inside, or, where none is, one interior point that deep (`interiorSeed`; note 4 of checks/M0-e-03-notes.md). A part
 * with no point that deep anywhere (narrower than twice SEED_DEPTH_CM throughout: under the insertion's fidelity, a
 * sliver by its width) is dropped and returned in `lost` with its area, for the report.
 */
function partsWithSeeds(body: WaterBody, rings: readonly Ring[]): { parts: WaterPart[]; lost: number[] } {
  const course = body.course ?? [];
  const depth2 = SEED_DEPTH_CM * SEED_DEPTH_CM;
  const parts: WaterPart[] = [];
  const lost: number[] = [];
  for (const part of partsOf(rings)) {
    const seeds: LatticePoint[] = [];
    for (const q of course) {
      if (!insideRings(part, q)) continue;
      if (ringsDist2(part, q) < depth2) continue;
      seeds.push(lp(q));
    }
    if (seeds.length === 0) {
      const q = interiorSeed(part);
      if (q !== null) seeds.push(q);
    }
    if (seeds.length > 0) parts.push({ rings: part, seeds });
    else {
      let a2 = 0;
      for (const r of part) a2 += area2(r);
      lost.push(Math.abs(a2) * 0.5);
    }
  }
  return { parts, lost };
}

/**
 * A lattice point SEED_DEPTH_CM inside a part (its outer ring with its holes) when no course point is: from each outer
 * segment's midpoint in ring order, along the segment's inward (left) normal, at SEED_DEPTH_CM + 1 cm and then twice,
 * four and eight times as far — the first such point inside the part and that far from every ring; null when there is
 * none.
 */
function interiorSeed(part: readonly Ring[]): LatticePoint | null {
  const outer = part[0];
  const n = outer.length;
  const depth2 = SEED_DEPTH_CM * SEED_DEPTH_CM;
  for (let i = 0; i < n; i += 1) {
    const a = outer[i];
    const b = outer[i + 1 === n ? 0 : i + 1];
    const u = unit(a, b);
    if (u === null) continue;
    for (let d = SEED_DEPTH_CM + 1, k = 0; k < 4; d *= 2, k += 1) {
      const q = lp({ x: (a.x + b.x) * 0.5 - u.y * d, y: (a.y + b.y) * 0.5 + u.x * d });
      if (insideRings(part, q) && ringsDist2(part, q) >= depth2) return q;
    }
  }
  return null;
}

/**
 * The `fallbacks` text that opens a part dropped with no seed (note 4), its area following: the stage tells such an entry
 * from a fast ring's refusal by it. File-level (see the header).
 */
export const PART_DROPPED = `a part with no point ${String(SEED_DEPTH_CM)} cm inside, dropped: `;

/** A ring with point q inserted on segment `seg` (or that vertex's index when q is one of its ends): the new ring and q's index. */
function withVertex(ring: readonly LatticePoint[], seg: number, q: LatticePoint): { ring: LatticePoint[]; at: number } {
  const n = ring.length;
  const a = ring[seg];
  const b = ring[(seg + 1) % n];
  if (a.x === q.x && a.y === q.y) return { ring: ring.slice(), at: seg };
  if (b.x === q.x && b.y === q.y) return { ring: ring.slice(), at: (seg + 1) % n };
  return { ring: [...ring.slice(0, seg + 1), q, ...ring.slice(seg + 1)], at: seg + 1 };
}

/**
 * The basic estuary's two polygons (C-0229 (4)): the river and its estuary as one fast ring along their joined course,
 * cut across at the estuary's first course point along the original segment's normal — the cut's two ends inserted
 * where that line first meets the ring on each side — into the river's side (holding the river's course) and the
 * estuary's; each side simple and clear. A reason when it cannot be made (the caller keeps the river whole).
 */
function estuaryPair(river: WaterBody, estuary: WaterBody, reach: Reach, earlier: readonly WaterBody[], covered: readonly Ring[]): { river: Ring[]; estuary: Ring[] } | string {
  const rc = river.course ?? [];
  const ec = estuary.course ?? [];
  const rw = river.widthProfile;
  const ew = estuary.widthProfile;
  if (rc.length < 2 || ec.length < 2 || rw === undefined || ew === undefined) return 'course';
  const joined: WaterBody = { ...river, course: [...rc, ...ec.slice(1)], widthProfile: Int32Array.from([...Array.from(rw), ...Array.from(ew).slice(1)]) as CmArray };
  if (estuary.flowTo !== undefined) joined.flowTo = estuary.flowTo;
  else delete joined.flowTo;
  const chain = chainOf(joined, reach, earlier);
  if (chain === null) return 'course';
  const simple = simplifyChain(chain.pts, chain.half);
  const fast = fastRings(joined, simple, chain, [], reach, covered);
  if (typeof fast === 'string') return fast;
  const cut = ec[0];
  const n = leftNormal(rc[rc.length - 2], ec[1]);
  if (n === undefined) return 'cut';
  const outer = fast[0];
  const l = rayHit([outer], cut, n);
  const r = rayHit([outer], cut, { x: -n.x, y: -n.y });
  if (l === null || r === null) return 'cut';
  const L = lp(l.at);
  const R = lp(r.at);
  // insert the later segment's point first, so the earlier index stays put
  let ring = outer;
  let iL: number;
  let iR: number;
  if (l.seg > r.seg) {
    const a = withVertex(ring, l.seg, L);
    const b = withVertex(a.ring, r.seg, R);
    ring = b.ring;
    iR = b.at;
    iL = a.at + (b.ring.length > a.ring.length && b.at <= a.at ? 1 : 0);
  } else {
    const a = withVertex(ring, r.seg, R);
    const b = withVertex(a.ring, l.seg, L);
    ring = b.ring;
    iL = b.at;
    iR = a.at + (b.ring.length > a.ring.length && b.at <= a.at ? 1 : 0);
  }
  if (iL === iR) return 'cut';
  const m = ring.length;
  const side = (from: number, to: number): LatticePoint[] => {
    const out: LatticePoint[] = [];
    for (let k = from; ; k = (k + 1) % m) {
      out.push(ring[k]);
      if (k === to) break;
    }
    return out;
  };
  const a = side(iL, iR);
  const b = side(iR, iL);
  const mid = rc[rc.length >> 1];
  const riverSide = insideRings([a], mid) ? a : insideRings([b], mid) ? b : null;
  if (riverSide === null) return 'cut';
  const estSide = riverSide === a ? b : a;
  const holes = fast.slice(1);
  const out: { river: Ring[]; estuary: Ring[] } = { river: [riverSide], estuary: [estSide] };
  for (const h of holes) (insideRings([riverSide], h[0]) ? out.river : out.estuary).push(h);
  for (const q of [riverSide, estSide]) {
    if (area2(q) === 0 || !isSimple(q) || !clearRing(q)) return 'cut';
  }
  return out;
}

/**
 * The polygons of `bodies` in order (see the header): one WaterReach per body that keeps a part, the bodies dropped
 * with their reason, the bodies whose ring took the kernel's buffer and booleans (`slowOnly`: every body) with the fast
 * ring's refusal — and, in an entry after it, the mend of those that stand on mended rings — and the booleans' warnings. With `mouth` `estuary` or `delta` the river's last reach is split off as
 * its estuary (`splitEstuary`) on the fast ring's cut — and the river kept whole when that cannot be made. A refusal of
 * a boolean other than an empty result (E_OUT_OF_RANGE) is the caller's.
 */
export function waterPolygons(
  bodies: readonly WaterBody[],
  reach: Reach,
  opts: { slowOnly?: boolean; mouth?: 'none' | 'estuary' | 'delta' } = {},
): KernelResult<{ reaches: WaterReach[]; dropped: DroppedBody[]; fallbacks: { id: Id; why: string }[] }> {
  const frameRing: Ring[] = [outerRing(reach)];
  const reaches: WaterReach[] = [];
  const dropped: DroppedBody[] = [];
  const fallbacks: { id: Id; why: string }[] = [];
  const warnings: Warning[] = [];
  let covered: Ring[] = [];
  const earlier: WaterBody[] = [];
  const split = splitEstuary(bodies, reach, opts.mouth);
  const keep = (body: WaterBody, made: readonly Ring[]): boolean => {
    // the one door every body's rings pass: a water tip under 1° against the arena's edge cut off (Q249)
    const rings = tipsCut(made, reach, covered);
    const { parts, lost } = partsWithSeeds(body, rings);
    if (parts.length === 0) {
      dropped.push({ id: body.id, reason: 'empty' });
      return false;
    }
    // a part lost beside parts kept is reported, never silent (note 4): its area in m², rounded
    for (const a of lost) fallbacks.push({ id: body.id, why: `${PART_DROPPED}${String(Math.round(a * 0.0001))} m²` });
    reaches.push({ body, parts });
    covered = [...covered, ...parts.flatMap((p) => p.rings)];
    return true;
  };
  for (let bi = 0; bi < split.length; bi += 1) {
    let body = split[bi];
    const next = split[bi + 1];
    if (next !== undefined && next.kind === 'estuary' && next.flowFrom === body.id && body.flowTo === next.id) {
      // the river and its estuary, cut from one ring
      bi += 1;
      const original = bodies.find((b) => b.id === body.id) as WaterBody;
      const fallbacksBefore = fallbacks.length;
      const pair = opts.slowOnly === true ? 'slow only' : estuaryPair(body, next, reach, earlier, covered);
      if (typeof pair !== 'string') {
        earlier.push(body, next);
        const before = reaches.length;
        if (keep(body, pair.river) && keep(next, pair.estuary)) continue;
        // a side without a seed: keep the river whole instead
        reaches.length = before;
        fallbacks.length = fallbacksBefore;
        const others = dropped.filter((d) => d.id !== body.id && d.id !== next.id);
        dropped.length = 0;
        dropped.push(...others);
        covered = reaches.flatMap((r) => r.parts.flatMap((p) => p.rings));
        earlier.length -= 2;
      }
      fallbacks.push({ id: next.id, why: `estuary not split: ${typeof pair === 'string' ? pair : 'a side without a seed'}` });
      body = original;
    }
    const chain = chainOf(body, reach, earlier);
    earlier.push(body);
    if (chain === null) {
      dropped.push({ id: body.id, reason: 'course' });
      continue;
    }
    const simple = simplifyChain(chain.pts, chain.half);
    const fast = opts.slowOnly === true ? 'slow only' : fastRings(body, simple, chain, split, reach, covered);
    let rings: Ring[];
    if (typeof fast !== 'string') rings = fast;
    else {
      fallbacks.push({ id: body.id, why: fast });
      // the kernel's own: §3.4's buffer, clipped to the arena, less the earlier bodies (C-0229 (2))
      const slow = slowRings(simple, frameRing, covered);
      if (!slow.ok) {
        if (slow.code === 'E_DEGENERATE') {
          dropped.push({ id: body.id, reason: 'empty' });
          continue;
        }
        return err(slow.code, `water ${body.id}: ${slow.detail}`);
      }
      warnings.push(...slow.warnings);
      // the kernel's rings cleaned and proved as the fast ring is (C-0307); where they are refused, the declared rung
      // (Q248, N-s5c-4): a jog, a neck of land or a mouth beside its shore is mended, and reported
      const edged = provedOnEdge(slow.value, reach, covered);
      let proved: Ring[] | string;
      if ('rings' in edged) proved = edged.rings;
      else {
        proved = edged.tries[edged.tries.length - 1].cause;
        const m = mendedRings(edged.tries, simple, frameRing, reach, covered);
        if (typeof m === 'string') proved = `${proved}; ${m}`;
        else if (m !== null) {
          fallbacks.push({ id: body.id, why: `${MENDED}${m.how.join(', ')}` });
          warnings.push(...m.warnings);
          proved = m.rings;
        }
      }
      // a ring neither the clean nor the rung can make clear is a refused body, its cause beside the fast ring's
      if (typeof proved === 'string') {
        fallbacks[fallbacks.length - 1] = { id: body.id, why: `${fast}${KERNEL_RING}${proved}` };
        dropped.push({ id: body.id, reason: 'refused' });
        continue;
      }
      rings = proved;
    }
    keep(body, rings);
  }
  return ok({ reaches, dropped, fallbacks }, foldWarnings(warnings));
}

/**
 * The text `waterPolygons` puts between a body's fast-ring refusal and its kernel ring's in `fallbacks`; the stage
 * (./stage.ts) splits the two causes on it. File-level (see the header).
 */
export const KERNEL_RING = "; the kernel's ring: ";

/**
 * The ring proofs, the fast ring's and the kernel ring's one judge: per ring in order, simple (`not simple`), every
 * vertex RING_CLEAR_CM clear of its own ring outside its one-ring (`near-touch`), apart from every later ring (`rings
 * meet`), clear of the earlier bodies but along them (`meets an earlier body`) — the first failure's cause, or null.
 */
function proveRings(rings: readonly Ring[], covered: readonly Ring[]): string | null {
  for (let i = 0; i < rings.length; i += 1) {
    if (!isSimple(rings[i])) return 'not simple';
    if (!clearRing(rings[i])) return 'near-touch';
    for (let j = i + 1; j < rings.length; j += 1) if (!ringsApart(rings[i], rings[j])) return 'rings meet';
    if (!clearOf(rings[i], covered)) return 'meets an earlier body';
  }
  return null;
}

/** A vertex within this of an earlier body's ring, or of an estuary cut's bank point, lies on it (cm). */
const FIXED_BAND_CM = 2;

/**
 * The vertices the clean keeps (`cleanRing`'s `fixed`): a vertex on the arena's edge, on an earlier body's ring (within
 * FIXED_BAND_CM — a mouth's or a cut's lattice rounding, the quantity of offset.ts's ON_CM) or at an estuary cut's bank
 * points stays through the clean: the shared stretches need it (C-0307 (2)).
 */
function fixedVertices(reach: Reach, covered: readonly Ring[], cuts: readonly XY[] = []): (q: XY) => boolean {
  return (q) => onRing(reach, q) || cuts.some((c) => Math.abs(c.x - q.x) <= FIXED_BAND_CM && Math.abs(c.y - q.y) <= FIXED_BAND_CM) || (covered.length > 0 && ringsDist2(covered, q) <= FIXED_BAND_CM * FIXED_BAND_CM);
}

/**
 * The kernel's rings of a body made fit for insertion (C-0307, refining C-0229 (2)): each cleaned as the fast ring is
 * (`cleanRing`: Douglas–Peucker 20 cm, vertices under 30 cm apart and needles dropped), its vertices on the arena's edge
 * or on an earlier body's ring fixed — the clip's and the difference's, which the shared edges need — a ring the clean
 * empties dropped as a sliver, and so is a hole (a ring the kernel made clockwise) that the clean leaves under
 * SLIVER_AREA_CM2, whatever area the kernel made it — an islet below the sliver area, which `partsOf` drops from the
 * body by that same measure (the cleaned ring's `|area2|`) and the fast ring never keeps as a hole (Q122, hardening
 * round S4: a meander's buffer leaves pockets of 1 – 3 m² whose cleaned triangles meet the cleaned outer ring, and
 * proved before the drop they refused the river `rings meet`, relief-3000 seed 184; round S5, N-s4c-1: one measure,
 * so a hole the kernel made just over the sliver area and the clean leaves under it is dropped too, and a hole the
 * clean leaves at or over it is kept and proved, whatever it was made). So the proofs judge every ring the body keeps,
 * and every outer ring besides: an outer ring is proved whatever its area — a small one beside the others is how a
 * broken buffer shows (slow-rings.test.ts's loop river), refused with its cause, never dropped `empty`. Then the fast
 * ring's proofs (`proveRings`), each cause read `not clear (…)`. The buffer's round joins leave sub-attraction
 * hairpins (sides under minEdgeCm, a vertex within attractCm of a non-adjacent side) that the insertion welds into a
 * branching shore; the clean removes them, and a ring it cannot make clear is refused here, never handed to the kernel.
 * A cause when refused.
 */
export function provedRings(rings: readonly Ring[], reach: Reach, covered: readonly Ring[]): Ring[] | string {
  const fixed = fixedVertices(reach, covered);
  const out: Ring[] = [];
  for (const r of rings) {
    const c = cleanRing(r, fixed);
    if (c === null || (area2(r) < 0 && Math.abs(area2(c)) < 2 * SLIVER_AREA_CM2)) continue;
    out.push(c);
  }
  const cause = proveRings(out, covered);
  return cause === null ? out : `not clear (${cause})`;
}

/**
 * How near a line — a side of the arena, an earlier shore — a vertex of a body's rings is taken to lie on it (cm):
 * attractCm · √2 on the lattice, rounded up. The kernel's one engine (C-0660) cuts exactly on its line and leaves no clipped
 * vertex beside it; the overlay before it left them up to this far off, whence the name. At the arena's edge the reach
 * stays for the true bank: a vertex of it this near is laid on the edge, so that none stands at the insertion's own reach
 * off it. A longer one (the design's bound for a committed chain is 2 · √2 · attractCm) would draw in sound banks for no
 * fault, on the edge (Q289 (a), hardening round S6: at 60 cm, 29 of the 56 census rivers on the kernel's rings) and beside a
 * shore. The weld's reach (`weldRing`), the edge step's (`edgeRings`) and the chord check's (`throughWater`).
 */
export const OVERLAY_REACH_CM = 37;

/**
 * The `fallbacks` text that opens the second entry of a body whose kernel's rings were mended (`mendedRings`), the steps
 * that changed it following; its first entry stays the fast ring's cause. File-level (see the header).
 */
export const MENDED = "mended on the kernel's rings: ";

/** The ring without its repeats: a vertex equal to the one before it dropped, the last against the first too. */
function withoutRepeats(ring: readonly LatticePoint[]): LatticePoint[] {
  const out = ring.filter((q, i) => i === 0 || q.x !== ring[i - 1].x || q.y !== ring[i - 1].y);
  while (out.length > 1 && out[0].x === out[out.length - 1].x && out[0].y === out[out.length - 1].y) out.pop();
  return out;
}

/**
 * The kernel's rings with every vertex within OVERLAY_REACH_CM of a side of the arena, inside it or outside, moved onto
 * that side, square to it, and the repeats dropped (hardening round S7): a bank that near the edge would stand at the
 * insertion's own reach off it, and `fixedVertices` — exact there — does not see it, so `cleanRing` may drop it as a needle
 * with the water behind it. The same array when no vertex moves.
 */
export function edgeRings(rings: readonly Ring[], reach: Reach): readonly Ring[] {
  const onto = (v: number, lim: number): number => {
    const gap = Math.abs(lim - Math.abs(v));
    return gap > 0 && gap <= OVERLAY_REACH_CM ? Math.sign(v) * lim : v;
  };
  const out = rings.map((r) => {
    if (r.every((q) => onto(q.x, reach.x) === q.x && onto(q.y, reach.y) === q.y)) return r;
    const moved = withoutRepeats(r.map((q) => ({ x: onto(q.x, reach.x), y: onto(q.y, reach.y) }) as LatticePoint));
    return moved.length >= 3 ? moved : r;
  });
  return out.every((r, i) => r === rings[i]) ? rings : out;
}

/**
 * The kernel's rings proved (`provedRings`) with their clipped vertices on the arena's edge (`edgeRings`), or, where that
 * is refused, as the overlay left them: the step never makes a refusal. Refused both ways, the ring sets with their causes,
 * the last the overlay's own — the refusal the body is reported with.
 */
export function provedOnEdge(made: readonly Ring[], reach: Reach, covered: readonly Ring[]): { rings: Ring[] } | { tries: { rings: readonly Ring[]; cause: string }[] } {
  const tries: { rings: readonly Ring[]; cause: string }[] = [];
  const edged = edgeRings(made, reach);
  for (const rings of edged === made ? [made] : [edged, made]) {
    const proved = provedRings(rings, reach, covered);
    if (typeof proved !== 'string') return { rings: proved };
    tries.push({ rings, cause: proved });
  }
  return { tries };
}

/**
 * Step 1 of the rung (`mendedRings`) on a body's rings: cleaned as `provedRings` cleans them; where an earlier body stands,
 * the vertices the overlay left beside its shore drawn onto it (`weldRing`), and the folds dropped, those the weld makes
 * and those that already lay along the shore, where the clean keeps every vertex (`dropFolds`); then the jogs dropped
 * (`dropJogs`). With the names of the steps that changed a ring, and what the proofs still refuse — `proveRings`' cause,
 * or a segment through an earlier body's water (`throughWater`); null when they pass.
 */
export function mendStep(rings: readonly Ring[], reach: Reach, covered: readonly Ring[]): { rings: Ring[]; how: string[]; left: string | null } {
  const fixed = fixedVertices(reach, covered);
  const out: Ring[] = [];
  const how = new Set<string>();
  for (const r of rings) {
    const c = cleanRing(r, fixed);
    if (c === null || (area2(r) < 0 && Math.abs(area2(c)) < 2 * SLIVER_AREA_CM2)) continue;
    const welded = weldRing(c, covered, reach);
    const w = covered.length === 0 ? c : dropFolds(welded, reach);
    if (welded !== c) how.add('its banks drawn onto the shore they lie beside');
    else if (w.length < c.length) how.add('a fold along the shore dropped');
    const j = dropJogs(w, fixed);
    if (j.length < w.length) how.add('a jog of the bank dropped');
    out.push(j);
  }
  return { rings: out, how: [...how], left: proveRings(out, covered) ?? (throughWater(out, covered) ? 'through an earlier body' : null) };
}

/**
 * The rung after `provedRings`' refusal of the kernel's rings (hardening round S7; Q248, N-s5c-4), for the causes
 * `near-touch` and `meets an earlier body` alone. Step 1 is `mendStep`. Step 2, only where step 1 leaves `near-touch`:
 * the buffer made once more with the chain widened beside every neck of land under RING_CLEAR_CM (`neckHalf`) — the river
 * has cut through its neck, and what lay behind it is an islet judged by the rules that stand — and stepped as before.
 * Step 3 (round S6; Q313, N-s7c-8), beside an earlier body alone and for every cause: the first ring set whose sound parts,
 * of the rings as step 1 leaves them, may stand for the body (`soundParts`), what was left out named after the steps.
 * `tries` are the ring sets with their causes, in order; the names of the steps that changed a ring come with the result.
 * Null: the refusal stands; a text: it stands, and the first ring set `soundParts` refused by name says so.
 */
export function mendedRings(
  tries: readonly { rings: readonly Ring[]; cause: string }[],
  simple: { pts: LatticePoint[]; half: number[] },
  frameRing: Ring[],
  reach: Reach,
  covered: readonly Ring[],
): { rings: Ring[]; how: string[]; warnings: readonly Warning[] } | string | null {
  let narrow: readonly Ring[] | null = null;
  for (const t of tries) {
    if (t.cause !== NEAR_TOUCH && t.cause !== MEETS_EARLIER) continue;
    const s = mendStep(t.rings, reach, covered);
    if (s.left === null) return { rings: s.rings, how: s.how, warnings: [] };
    if (s.left === 'near-touch' && narrow === null) narrow = s.rings;
  }
  const half = narrow === null ? null : neckHalf(simple, narrow);
  const again = half === null ? null : slowRings({ pts: simple.pts, half }, frameRing, covered.slice());
  if (again !== null && again.ok) {
    const edged = edgeRings(again.value, reach);
    for (const rings of edged === again.value ? [edged] : [edged, again.value]) {
      const s = mendStep(rings, reach, covered);
      if (s.left === null) return { rings: s.rings, how: ['a neck of land cut through', ...s.how], warnings: again.warnings };
    }
  }
  let short: string | null = null;
  if (covered.length > 0) {
    for (const t of tries) {
      const s = mendStep(t.rings, reach, covered);
      const kept = soundParts(s.rings, simple, reach, covered);
      if (typeof kept === 'string') short ??= kept;
      else if (kept !== null) return { rings: kept.rings, how: [...s.how, ...kept.how], warnings: [] };
    }
  }
  return short;
}

/** The land that may lie along the chain between a body's last water and the water, or the arena's edge, it ends at (cm). */
const END_GAP_CM = 100;

/**
 * Would a body of these rings end in dry land? Its chain is walked downstream: the last of its steps of 100 cm inside the
 * rings, from there by the centimetre to the last point inside them, then END_GAP_CM more, inclusive, of which one point
 * must lie in an earlier body's water, or on or past the arena's edge. A chain that ends inside the rings ends in water;
 * rings that hold no point of the chain end nowhere: true.
 */
function endsInLand(rings: readonly Ring[], chain: readonly LatticePoint[], reach: Reach, covered: readonly Ring[]): boolean {
  if (insideRings(rings, chain[chain.length - 1])) return false;
  const arcs = arcLengths(chain);
  const length = arcs[arcs.length - 1];
  let at = Math.floor(length * 0.01) * 100;
  while (at >= 0 && !insideRings(rings, pointAtArc(chain, arcs, at))) at -= 100;
  if (at < 0) return true;
  while (at + 1 < length && insideRings(rings, pointAtArc(chain, arcs, at + 1))) at += 1;
  for (let d = 1; d <= END_GAP_CM; d += 1) {
    const q = pointAtArc(chain, arcs, at + d);
    if (insideRings(covered, q) || Math.abs(q.x) >= reach.x || Math.abs(q.y) >= reach.y) return false;
  }
  return true;
}

/**
 * The sound parts of a later body's rings (step 3 of `mendedRings`): where earlier bodies cut a course into parts, the parts
 * — outer rings with their holes, `partsOf` — the proofs pass one by one, without the shards under SLIVER_AREA_CM2, which
 * `partsOf` drops anyway, and without the parts the proofs refuse, each named by its area (m², rounded) and its place (the
 * vertex of its outer ring least in x, then in y, cm) and, where it reaches farther along the chain than every part kept, as
 * the place the course goes on. Null where the parts kept are not together larger than the parts left out, or do not pass
 * the proofs together. A text where the body would end in dry land (`endsInLand`: no river ends in a field, whether what
 * is missing there is a part, a shard or a fold), or where no part kept is as long, measured along the chain, as twice the
 * body's greatest width: a stump.
 */
function soundParts(rings: readonly Ring[], simple: { pts: readonly LatticePoint[]; half: readonly number[] }, reach: Reach, covered: readonly Ring[]): { rings: Ring[]; how: string[] } | string | null {
  const line = lineOf(simple.pts);
  const kept: Ring[] = [];
  const left: { area: number; at: LatticePoint; to: number }[] = [];
  let keptArea = 0;
  let leftArea = 0;
  let keptTo = 0;
  let longest = 0;
  for (const part of partsOf(rings)) {
    const area = part.reduce((s, r) => s + area2(r), 0) * 0.5;
    const arcs = part[0].map((q) => nearestOnLine(line, q).arc);
    const to = arcs.reduce((m, v) => Math.max(m, v));
    if (proveRings(part, covered) === null && !throughWater(part, covered)) {
      kept.push(...part);
      keptArea += area;
      keptTo = Math.max(keptTo, to);
      longest = Math.max(longest, to - arcs.reduce((m, v) => Math.min(m, v)));
    } else {
      leftArea += area;
      left.push({ area, at: part[0].reduce((m, q) => (q.x < m.x || (q.x === m.x && q.y < m.y) ? q : m)), to });
    }
  }
  if (keptArea <= leftArea || proveRings(kept, covered) !== null) return null;
  if (endsInLand(kept, simple.pts, reach, covered)) return 'its sound parts end in dry land';
  const width = 2 * simple.half.reduce((m, h) => Math.max(m, h), 0);
  if (longest < 2 * width) return `no sound part as long as twice its width of ${String(Math.round(width))} cm`;
  const how = rings.some((r) => Math.abs(area2(r)) < 2 * SLIVER_AREA_CM2) ? ['shards dropped'] : [];
  for (const p of left) how.push(`a part of ${String(Math.round(p.area * 0.0001))} m² at (${String(p.at.x)}, ${String(p.at.y)}) left out${p.to > keptTo ? ', where its course goes on' : ''}`);
  return { rings: kept, how };
}

/** The two causes of `provedRings` the rung's first two steps answer. */
const NEAR_TOUCH = 'not clear (near-touch)';
const MEETS_EARLIER = 'not clear (meets an earlier body)';

/**
 * The chain's half-widths with every segment beside a neck — a near pair (`nearMiddles`) whose middle lies on land —
 * widened by RING_CLEAR_CM: the segments within their half-width and twice RING_CLEAR_CM of that middle, so the buffer
 * closes the strip from both banks. Null when there is no neck.
 */
function neckHalf(simple: { pts: LatticePoint[]; half: number[] }, rings: readonly Ring[]): number[] | null {
  const { pts, half } = simple;
  const wide = new Uint8Array(pts.length);
  let any = false;
  for (const m of rings.flatMap((r) => nearMiddles(r))) {
    if (insideRings(rings, m)) continue;
    any = true;
    for (let i = 0; i + 1 < pts.length; i += 1) {
      const d = Math.max(half[i], half[i + 1]) + 2 * RING_CLEAR_CM;
      if (segDist2(m, pts[i], pts[i + 1]) <= d * d) wide[i] = wide[i + 1] = 1;
    }
  }
  return any ? half.map((h, i) => (wide[i] === 1 ? h + RING_CLEAR_CM : h)) : null;
}

/**
 * A ring with each vertex off the arena's edge that lies within OVERLAY_REACH_CM of an earlier ring, and not within
 * FIXED_BAND_CM of it, drawn onto its nearest point there (the first nearest), rounded; repeats dropped. The same array
 * when no vertex is drawn.
 */
export function weldRing(ring: Ring, covered: readonly Ring[], reach: Reach): Ring {
  let any = false;
  const out = ring.map((q) => {
    if (onRing(reach, q)) return q;
    let best: XY | null = null;
    let bestD = Infinity;
    for (const r of covered) {
      for (let i = 0; i < r.length; i += 1) {
        const f = footOn(q, r[i], r[i + 1 === r.length ? 0 : i + 1]);
        const d = (f.x - q.x) * (f.x - q.x) + (f.y - q.y) * (f.y - q.y);
        if (d < bestD) {
          bestD = d;
          best = f;
        }
      }
    }
    if (best === null || bestD <= FIXED_BAND_CM * FIXED_BAND_CM || bestD > OVERLAY_REACH_CM * OVERLAY_REACH_CM) return q;
    any = true;
    return lp(best);
  });
  if (!any) return ring;
  const kept = withoutRepeats(out);
  return kept.length >= 3 ? kept : ring;
}

/**
 * A ring with every fold dropped, again until none: a vertex off the arena's edge whose two edges fold back within
 * NEEDLE_COS, on a shore or not — `cleanRing` keeps one on an earlier ring (`fixed`), `proveRings` passes a fold that runs
 * along the shore, and the kernel would refuse the batch for it, which costs the river its estuary (the stage's retry).
 */
export function dropFolds(ring: Ring, reach: Reach): Ring {
  const out = ring.slice();
  for (let i = 0; i < out.length && out.length > 3; i += 1) {
    const v = out[i];
    if (onRing(reach, v)) continue;
    const a = out[(i + out.length - 1) % out.length];
    const b = out[(i + 1) % out.length];
    const ax = a.x - v.x;
    const ay = a.y - v.y;
    const bx = b.x - v.x;
    const by = b.y - v.y;
    const dot = ax * bx + ay * by;
    if (dot <= 0 || dot * dot <= NEEDLE_COS * NEEDLE_COS * (ax * ax + ay * ay) * (bx * bx + by * by)) continue;
    // each drop shortens the ring, so the restart ends
    out.splice(i, 1);
    i = -1;
  }
  return out;
}

/**
 * A ring with every jog dropped, again until none (each pass but the last drops a vertex, so at most the ring's length of
 * them): `cleanRing` lets two neighbouring vertices stand RING_CLEAR_CM ÷ 2 apart, so two short edges in a row pass it
 * while the outer two of their three vertices stand too near for `clearRing`. The middle one goes when one of its two
 * neighbours lies within RING_CLEAR_CM of the other's far segment — `clearRing`'s own measure — and it lies within
 * RING_CLEAR_CM of their chord itself, so the bank moves by less than that; a `fixed` vertex stays.
 */
export function dropJogs(ring: Ring, fixed: (q: XY) => boolean): Ring {
  const out = ring.slice();
  const c2 = RING_CLEAR_CM * RING_CLEAR_CM;
  for (let changed = true; changed; ) {
    changed = false;
    // under five vertices the two far segments are the middle vertex's own
    for (let i = 0; i < out.length && out.length > 4; i += 1) {
      const n = out.length;
      const m = out[i];
      const a = out[(i + n - 1) % n];
      const b = out[(i + 1) % n];
      if (segDist2(a, b, out[(i + 2) % n]) >= c2 && segDist2(b, out[(i + n - 2) % n], a) >= c2) continue;
      if (segDist2(m, a, b) > c2 || fixed(m)) continue;
      out.splice(i, 1);
      i -= 1;
      changed = true;
    }
  }
  return out;
}

/**
 * Does a segment with both ends on an earlier ring run through that body's water — its middle inside it, farther from its
 * rings than the overlay's reach? `clearOf` reads such a segment as a shared stretch, unread; a weld could make a chord of it.
 */
export function throughWater(rings: readonly Ring[], covered: readonly Ring[]): boolean {
  const on = (q: XY): boolean => ringsDist2(covered, q) <= FIXED_BAND_CM * FIXED_BAND_CM;
  return rings.some((r) =>
    r.some((a, i) => {
      const b = r[i + 1 === r.length ? 0 : i + 1];
      const m = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
      return insideRings(covered, m) && ringsDist2(covered, m) > OVERLAY_REACH_CM * OVERLAY_REACH_CM && on(a) && on(b);
    }),
  );
}

/**
 * tan 1°, to the double nearest it: §3.8's numeric contract — a skeleton's input must have "no corner sharper than the use's
 * bound — 5° on either side for `roof` …, 1° for `spine` and `regions`" — by the kernel's own test, |cross| < tan · dot
 * with dot > 0.
 */
const TIP_TAN = 0.017455064928217585;

/** A tip is cut off where it is this deep (cm): past RING_CLEAR_CM, so no vertex stands near the edge without lying on it, and past the lattice's minEdge. */
const TIP_CUT_CM = 100;

/**
 * A ring with each water tip under 1° between a bank and the arena's edge cut off where it is TIP_CUT_CM deep (hardening
 * round S7, Q249): a river that enters or leaves almost along the edge ends in one, and the skeleton refuses the whole
 * face for it. The tip's vertices, one exactly at that depth included, give way to two — one on the edge, one TIP_CUT_CM
 * in — joined by a side square to the edge; the land takes the tip. A tip whose stretch on the edge is too short for the
 * cut stays. The same array when nothing is cut.
 */
export function squareTips(ring: Ring, reach: Reach): Ring {
  let out = ring;
  // each cut takes a corner under 1° away and leaves two that are not, so the ring's own corners bound the passes
  for (let pass = 0; pass <= ring.length; pass += 1) {
    const next = cutTip(out, reach) ?? cutTip(out.slice().reverse(), reach)?.reverse();
    if (next === undefined) break;
    out = next;
  }
  return out;
}

/** A body's rings with their tips cut (`squareTips`), where the cut rings pass the proofs; else the rings as they came: never a new refusal. */
export function tipsCut(rings: readonly Ring[], reach: Reach, covered: readonly Ring[]): readonly Ring[] {
  const cut = rings.map((r) => squareTips(r, reach));
  return cut.some((r, i) => r !== rings[i]) && proveRings(cut, covered) === null ? cut : rings;
}

/** The first tip of the ring whose bank follows it (the edge stretch before it) cut off, or undefined. */
function cutTip(r: Ring, reach: Reach): LatticePoint[] | undefined {
  const n = r.length;
  const at = (k: number): LatticePoint => r[((k % n) + n) % n];
  for (let i = 0; i < n; i += 1) {
    const v = r[i];
    const q = at(i - 1);
    const p = at(i + 1);
    const ax = Math.abs(v.x) === reach.x && q.x === v.x ? 'x' : Math.abs(v.y) === reach.y && q.y === v.y ? 'y' : null;
    if (ax === null || p[ax] === v[ax]) continue;
    const dot = (q.x - v.x) * (p.x - v.x) + (q.y - v.y) * (p.y - v.y);
    const cross = (q.x - v.x) * (p.y - v.y) - (q.y - v.y) * (p.x - v.x);
    if (dot <= 0 || Math.abs(cross) >= TIP_TAN * dot) continue;
    const depth = (z: XY): number => Math.abs(z[ax] - v[ax]);
    // the bank's first vertex past the cut's depth, and the place on the edge below that depth
    let k = 1;
    while (k < n - 1 && depth(at(i + k)) <= TIP_CUT_CM) k += 1;
    const a = at(i + k - 1);
    const b = at(i + k);
    if (depth(b) <= TIP_CUT_CM) continue;
    const al = ax === 'x' ? 'y' : 'x';
    const way = Math.sign(q[al] - v[al]);
    const foot = Math.round(a[al] + (b[al] - a[al]) * quot(TIP_CUT_CM - depth(a), depth(b) - depth(a)));
    // the edge stretch's next vertex past the cut, TIP_CUT_CM on or farther: those before it go with the tip, and a
    // stretch that ends before it is too short
    let back = 1;
    while (back < n - k && at(i - back)[ax] === v[ax] && (at(i - back)[al] - foot) * way < TIP_CUT_CM) back += 1;
    if ((foot - v[al]) * way <= 0 || at(i - back)[ax] !== v[ax]) continue;
    const on = { ...v, [al]: foot } as LatticePoint;
    const inside = { ...on, [ax]: v[ax] - Math.sign(v[ax]) * TIP_CUT_CM } as LatticePoint;
    const out = [on, inside];
    for (let j = k; j <= n - back; j += 1) out.push(at(i + j));
    return out;
  }
  return undefined;
}

/** §3.4's buffer of the simplified chain (round joins and ends), clipped to the arena, less the earlier bodies. */
function slowRings(simple: { pts: LatticePoint[]; half: number[] }, frameRing: Ring[], covered: Ring[]): KernelResult<Ring[]> {
  const warnings: Warning[] = [];
  const buf = buffer([simple.pts], simple.half, 'round', 'round');
  if (!buf.ok) return buf;
  warnings.push(...buf.warnings);
  const clip = booleans('intersection', buf.value, frameRing, 'nonzero');
  if (!clip.ok) return clip;
  warnings.push(...clip.warnings);
  if (covered.length === 0) return ok(clip.value, warnings);
  const diff = booleans('difference', clip.value, covered, 'nonzero');
  if (!diff.ok) return diff;
  warnings.push(...diff.warnings);
  return ok(diff.value, warnings);
}

/** The left normal of the direction from a to b. */
function leftNormal(a: XY, b: XY): XY | undefined {
  const u = unit(a, b);
  return u === null ? undefined : { x: -u.y, y: u.x };
}

/**
 * The fast ring of a body (./offset.ts): flat where the chain runs out of the arena (the clip shapes it) and at the
 * estuary's cut (both bodies cut along one normal: the original course segment's), a joined body's mouth cut along the
 * shore it joins, round elsewhere; on the lattice, simple and clear of the earlier rings — else the refusal's cause.
 */
export function fastRings(body: WaterBody, simple: { pts: LatticePoint[]; half: number[] }, chain: { startOut: boolean; endOut: boolean; joined: boolean }, bodies: readonly WaterBody[], reach: Reach, covered: readonly Ring[]): Ring[] | string {
  const course = body.course ?? [];
  let startNormal: XY | undefined;
  let endNormal: XY | undefined;
  // the river whose last reach is an estuary (and that estuary): flat at the cut, on the original segment's normal
  const estuary = body.flowTo === undefined ? undefined : bodies.find((b) => b.id === body.flowTo && b.kind === 'estuary' && b.flowFrom === body.id);
  if (estuary !== undefined && estuary.course !== undefined && estuary.course.length >= 2 && course.length >= 2) endNormal = leftNormal(course[course.length - 2], estuary.course[1]);
  const from = body.kind === 'estuary' && body.flowFrom !== undefined ? bodies.find((b) => b.id === body.flowFrom) : undefined;
  if (from !== undefined && from.course !== undefined && from.course.length >= 2 && course.length >= 2) startNormal = leftNormal(from.course[from.course.length - 2], course[1]);
  const startCap: Cap = chain.startOut || startNormal !== undefined ? 'flat' : 'round';
  const endCap: Cap = chain.endOut || endNormal !== undefined ? 'flat' : 'round';
  const raw = chain.joined
    ? mouthRing(simple.pts, simple.half, startCap, covered)
    : offsetRing(simple.pts, simple.half, [startCap, endCap], { ...(startNormal !== undefined ? { start: startNormal } : {}), ...(endNormal !== undefined ? { end: endNormal } : {}) });
  if ('refused' in raw) return `${chain.joined ? 'mouth' : 'offset'}: ${raw.refused}`;
  const snapped = snapRing(clipToArena(raw.ring, reach));
  // the vertices on the arena's edge (the clip's) and on an earlier ring (a mouth's, the estuary's cut) stay
  // the estuary's cut: both bodies keep its two bank points, so they share that edge exactly
  const cuts: XY[] = [];
  const n = simple.pts.length;
  if (endNormal !== undefined) for (const sgn of [1, -1]) cuts.push({ x: Math.round(simple.pts[n - 1].x + sgn * endNormal.x * simple.half[n - 1]), y: Math.round(simple.pts[n - 1].y + sgn * endNormal.y * simple.half[n - 1]) });
  if (startNormal !== undefined) for (const sgn of [1, -1]) cuts.push({ x: Math.round(simple.pts[0].x + sgn * startNormal.x * simple.half[0]), y: Math.round(simple.pts[0].y + sgn * startNormal.y * simple.half[0]) });
  const ring = snapped === null ? null : cleanRing(snapped, fixedVertices(reach, covered, cuts));
  if (ring === null) return 'empty';
  // a vertex near the arena's edge but off it would be drawn onto the outer ring
  if (ring.some((q) => !onRing(reach, q) && ringGap(reach, q) < RING_CLEAR_CM)) return 'near the edge';
  const rings: Ring[] = [ring];
  for (const h of raw.holes) {
    if (h.some((q) => Math.abs(q.x) >= reach.x || Math.abs(q.y) >= reach.y)) return 'hole at the edge';
    const sh = snapRing(h);
    const hole = sh === null ? null : cleanRing(sh);
    if (hole === null || Math.abs(area2(hole)) < 2 * SLIVER_AREA_CM2) continue;
    if (!insideRings([ring], hole[0])) return 'hole outside';
    rings.push(area2(hole) > 0 ? hole.reverse() : hole);
  }
  return proveRings(rings, covered) ?? rings;
}

/**
 * Warnings folded by code (counts summed), in first-seen order, into fresh records of code and count: a report of
 * counts, so a warning's `at` is dropped — where the kernel's barrel `foldWarnings(own, from)` merges into `own` and
 * keeps the `at` of a code's first warning.
 */
function foldWarnings(ws: readonly Warning[]): Warning[] {
  const out: Warning[] = [];
  for (const w of ws) {
    const same = out.find((o) => o.code === w.code);
    if (same === undefined) out.push({ code: w.code, count: w.count });
    else same.count += w.count;
  }
  return out;
}
