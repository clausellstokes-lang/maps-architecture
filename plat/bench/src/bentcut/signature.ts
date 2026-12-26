// The bent-cut signature measured on our cuts (M0-b-04; §13.5's bent-cut signature row, §4.6 steps 2–6, §16 M0 (b);
// C-0073, C-0081; the measures are M0-k-05's `cut.*` metrics over `MetricCut` records, one metricVersion, C-0180 (7)).
//
// What a cut is measured on. A committed S8 cut leaves no record of the face it was planned on: the report carries each face's
// stop draw, ladder and rungs but no geometry. So the harness runs S8 itself on the one-face district and LISTENS (C-0242 (4);
// `FabricFaults.laid`): the stage tells of each lane its planner laid, with the face as it was planned on, the plan and the cut
// of it that was taken. Which of the lanes that stand in the output are the planner's is read off the report, rung (a)'s, whose
// cut rungs stand in the lanes' order. Each of them is measured from the plan it was told of, if that plan's chain lands on the
// committed lane: every vertex of either within attractCm + 1 cm of the other polyline. One that does not land, and one the
// stage did not tell of, is counted a miss and measured nothing; so a stage that runs another ladder never passes in silence.
//
// Which cuts. The signature is §4.6's restated law, so it is measured on the cuts the planner made — rung (a), every
// frame (attempt 0, 1, 2); the ladder's own straight cuts (the reflex pre-cut, the antenna split, rungs (b) and (c))
// and the deep-interior spines are counted and their share of all committed cuts reported beside it (C-0242 (5)).
//
// The measures (C-0242 (6)), on the lattice (each planned point snapped as S8 snaps the chain it inserts):
//   startT       the snapped start A's place along the working major axis of the frame the cut was planned in (the
//                recorded frame: attempt k's frame is turned k × 36°), (s − sMin) / L, 0 – 1; `startT0` the same in
//                the first, unturned frame;
//   bends        1 when the corner K was kept, else 0 (two bends never, T37-1);
//   cornerT      K's distance from A over λ, the first leg's course from A to the boundary it meets (§4.6 step 4: "the
//                bend lands near mid-course and at least o from both ends"); `cornerCourseT` K's place along the
//                course A–K–foot (reported only);
//   arrivalCdeg  the angle between the leg the cut arrives along (K → foot bent, A → foot straight; a fillet's arc
//                arrives tangent to it) and the far run's direction at the foot (its chord, or its tangent on a
//                curved run — §4.6 *Sides*), folded into 0 – 90°, in centidegrees; `arrivalChordCdeg` the same for the
//                last chord of the inserted points (the fillet's samples included; reported only);
//   fillet       whether an arc replaced K; `shortLegCm` the shorter leg ℓ and `wMinCm` the district's w_min (§4.6 step 6);
//   lengthCm     the fillet-free course length (the legs' sum);
//   faceKind     `ring` when the face was planned by the holed law (it had a hole), else `plain`.
//
// Beside the judged arrival, the arrival READ FROM THE COMMITTED GEOMETRY (hardening round S3, N-2; C-0433 (2)): when the
// stage has returned, with every lane in place, each end of every lane — the planner's and the ladder's own alike — is
// measured where it lies: the lane's own first chord from that end against the chord of the crossed chain's two raw
// edges at the end vertex (the face's ring, a hole's ring or a lane inserted before it; its one edge where the end is a
// chain's end), folded into 0 – 90°. It reads no plan, so it is not square by construction as `arrivalCdeg` nearly is
// (step 5 builds the second leg square to the very run it is measured against); an end whose vertex no single earlier
// chain crosses is counted unmeasured. Reported (planner cuts and all lanes), never judged (C-0073's clause stays the
// planner's own reading).
import type { Id } from '@plat/model';
import { LATTICE, outgoing, pointLocate, rowKey, rowsOn, type LatticePoint, type Plat } from '@plat/kernel';
import { chainRuns, cutCells, minFrontage, runS8, snapChain, workingFrame, type CutGeometry, type CutPlanned, type DistrictReport, type KerbFace, type PartitionResult } from '@plat/layout';
import { loadTable } from '@plat/tables';
import type { MetricCut } from '@plat/testkit';
import { districtFaces, GROUND, type FaceDistrict } from './district.js';
import type { BentCutFaceKind } from './faces.js';

/** A point in centimetres. */
export interface XY {
  readonly x: number;
  readonly y: number;
}

/** One measured cut: M0-k-05's `MetricCut` and the fields the harness reports beside it. */
export interface SignatureCut extends MetricCut {
  /** The kind of the generated face whose district the cut belongs to. */
  readonly kind: BentCutFaceKind;
  /** Rung (a)'s attempt (frame k) and the frame's turn (cdeg). */
  readonly attempt: number;
  readonly turnCdeg: number;
  /** The start's place in the first (unturned) frame. */
  readonly startT0: number;
  /** K's place along the course A–K–foot (bent cuts; reported only). */
  readonly cornerCourseT?: number;
  /** The last inserted chord's arrival (reported only). */
  readonly arrivalChordCdeg: number;
  /** The shorter leg (bent cuts) and the district's w_min, in cm (§4.6 step 6). */
  readonly shortLegCm?: number;
  readonly wMinCm: number;
}

/**
 * A cut as the measures read it — the plan's geometry reduced to points and directions, so a hand-built cut is measured
 * by the same code as a replayed one.
 */
export interface CutSample {
  /** The frame the cut was planned in and the first frame: centre, unit major axis, the outer ring's sMin and length. */
  readonly frame: FrameLine;
  readonly frame0: FrameLine;
  readonly turnCdeg: number;
  readonly attempt: number;
  /** The cut on the kerb before the fillet: [A, K, foot] bent, [A, end] straight. */
  readonly legs: readonly XY[];
  /** λ, the first leg's course from A to the boundary (bent and straight alike; null when unknown). */
  readonly lambdaCm: number | null;
  /** The far run's direction at the foot; null for a straight-first cut with no far run (then `arrivalCross2`). */
  readonly farDir: XY | null;
  /** straightFirst: the first leg's squared cross product with the run it hits (−1 when not tested). */
  readonly arrivalCross2: number;
  /** The cut's points on the kerb with the fillet's arc in place of K. */
  readonly points: readonly XY[];
  readonly filleted: boolean;
  readonly holed: boolean;
  readonly wMinCm: number;
}

/** A frame's axis as the start measure reads it. */
export interface FrameLine {
  readonly centre: XY;
  readonly major: XY;
  readonly sMin: number;
  readonly lengthCm: number;
}

function snapXY(p: XY): XY {
  return { x: Math.round(p.x), y: Math.round(p.y) };
}

function dist(a: XY, b: XY): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** The line angle between two directions, folded into [0°, 90°], in centidegrees (90° = square). */
export function lineAngleCdeg(u: XY, v: XY): number {
  const c = Math.abs(u.x * v.y - u.y * v.x);
  const d = Math.abs(u.x * v.x + u.y * v.y);
  return (Math.atan2(c, d) * 18_000) / Math.PI;
}

/** A point's place along a frame's major axis, (s − sMin) / L. */
export function placeAlong(f: FrameLine, p: XY): number {
  const s = (p.x - f.centre.x) * f.major.x + (p.y - f.centre.y) * f.major.y;
  return (s - f.sMin) / f.lengthCm;
}

/** The last two distinct points of a polyline as a direction, or null. */
function lastDir(points: readonly XY[]): XY | null {
  for (let i = points.length - 1; i > 0; i -= 1) {
    const a = points[i - 1];
    const b = points[i];
    if (a.x !== b.x || a.y !== b.y) return { x: b.x - a.x, y: b.y - a.y };
  }
  return null;
}

/** Measures one cut (see the module comment). */
export function measureCut(kind: BentCutFaceKind, s: CutSample): SignatureCut {
  const legs = s.legs.map(snapXY);
  const A = legs[0];
  const bent = s.legs.length === 3;
  const n = s.legs.length;
  // The leg the cut arrives along, on the snapped points (an unsnapped leg when snapping collapses it).
  let arrive: XY = { x: legs[n - 1].x - legs[n - 2].x, y: legs[n - 1].y - legs[n - 2].y };
  if (arrive.x === 0 && arrive.y === 0) arrive = { x: s.legs[n - 1].x - s.legs[n - 2].x, y: s.legs[n - 1].y - s.legs[n - 2].y };
  let arrivalCdeg: number;
  if (s.farDir !== null) arrivalCdeg = lineAngleCdeg(arrive, s.farDir);
  else arrivalCdeg = s.arrivalCross2 >= 0 ? (Math.asin(Math.min(1, Math.sqrt(s.arrivalCross2))) * 18_000) / Math.PI : 0;
  const chord = lastDir(s.points.map(snapXY));
  const arrivalChordCdeg = chord !== null && s.farDir !== null ? lineAngleCdeg(chord, s.farDir) : arrivalCdeg;
  let lengthCm = 0;
  for (let i = 1; i < n; i += 1) lengthCm += dist(s.legs[i - 1], s.legs[i]);
  const out: SignatureCut = {
    kind,
    faceKind: s.holed ? 'ring' : 'plain',
    startT: placeAlong(s.frame, A),
    startT0: placeAlong(s.frame0, A),
    bends: bent ? 1 : 0,
    arrivalCdeg,
    arrivalChordCdeg,
    fillet: bent && s.filleted,
    lengthCm,
    attempt: s.attempt,
    turnCdeg: s.turnCdeg,
    wMinCm: s.wMinCm,
    ...(bent && s.lambdaCm !== null && s.lambdaCm > 0 ? { cornerT: dist(A, legs[1]) / s.lambdaCm } : {}),
    ...(bent ? { cornerCourseT: dist(A, legs[1]) / (dist(A, legs[1]) + dist(legs[1], legs[2])), shortLegCm: Math.min(dist(s.legs[0], s.legs[1]), dist(s.legs[1], s.legs[2])) } : {}),
  };
  return out;
}

/** A plan's frame as a FrameLine. */
function lineOf(f: { centre: XY; major: XY; sMin: number; lengthCm: number }): FrameLine {
  return { centre: f.centre, major: f.major, sMin: f.sMin, lengthCm: f.lengthCm };
}

/** The sample of a planned cut: the plan, the geometry S8 inserted (its cut or its alternate) and the face's first frame. */
export function sampleOf(plan: CutPlanned, g: CutGeometry, frame0: FrameLine, wMinCm: number): CutSample {
  return {
    frame: lineOf(plan.frame),
    frame0,
    turnCdeg: plan.frame.turnCdeg,
    attempt: plan.attempt,
    legs: g.legs,
    lambdaCm: plan.corner.lambdaCm,
    farDir: g === plan.cut && g.arrivalCross2 >= 0 ? null : (plan.far?.dir ?? null),
    arrivalCross2: g.arrivalCross2,
    points: g.points,
    filleted: g.fillet?.filleted ?? false,
    holed: plan.start.m !== null,
    wMinCm,
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// The replay
// ---------------------------------------------------------------------------------------------------------------------

/** The replay's counts for one district. */
export interface ReplayCounts {
  /** Committed cuts (lanes) of the district, by the rung that made them. */
  readonly cuts: number;
  readonly planner: number;
  readonly fallback: number;
  readonly deep: number;
  /** Planner cuts whose plan, as the stage told of it, landed on the committed lane; and those that did not or were not told of. */
  readonly matched: number;
  readonly missed: number;
  /** The first few misses' reasons. */
  readonly misses: readonly string[];
}

/** Lane ends read from the committed geometry: measured, at ≥ 85°, and those no single earlier chain crosses. */
export interface ArrivalEnds {
  readonly ends: number;
  readonly at85: number;
  readonly unmeasured: number;
}

/** A district's committed arrivals (N-2): the planner's lanes (rung (a)) and every lane. */
export interface CommittedArrivals {
  readonly planner: ArrivalEnds;
  readonly all: ArrivalEnds;
}

/** The committed arrival's square bound (cdeg): 85°, the arrival clause's. */
const SQUARE_CDEG = 8500;

/**
 * The angle (cdeg, 0 – 90°) at which the lane `lane` (its chain `run`) arrives at its end `end` (0 or the run's last
 * index), read from the committed arena: its own first chord from that end against the chord of the crossed chain's two
 * raw edges at the end vertex — the edges there carrying a ring's row, a lane's inserted before it (`earlier`) or any
 * other way's, the lane's own edges, the later lanes' (`lanes` not in `earlier`) and the junction rows aside — of the
 * one chain passing through the end (a continuation's collinear partner, which ends there, aside), or that chain's one
 * edge where the only chain there ends; null when the end is no vertex or no one chain is found.
 */
function endArrival(p: Plat, run: readonly LatticePoint[], end: number, lane: Id, earlier: ReadonlySet<Id>, lanes: ReadonlySet<Id>): number | null {
  const E = run[end];
  const step = end === 0 ? 1 : -1;
  let k = end + step;
  while (k >= 0 && k < run.length && run[k].x === E.x && run[k].y === E.y) k += step;
  if (k < 0 || k >= run.length) return null;
  const leg: XY = { x: run[k].x - E.x, y: run[k].y - E.y };
  const at = pointLocate(p, GROUND, 1, E);
  if (at.on !== 'vertex') return null;
  const O = p.halfEdges.origin;
  // The crossed chains' edges at the end, by chain: a chain passing through the end has two, a chain ending there one.
  const by = new Map<string, XY[]>();
  for (const h of outgoing(p, at.vertex)) {
    const keys: string[] = [];
    let own = false;
    for (const r of rowsOn(p, 'edge', h)) {
      const key = rowKey(p, r);
      if (key.role === 'junction') continue;
      if (key.role === 'way' && key.entity === lane) own = true;
      else if (key.role !== 'way' || earlier.has(key.entity) || !lanes.has(key.entity)) keys.push(`${key.role} ${key.entity}`);
    }
    if (own) continue;
    const w = O[h ^ 1];
    for (const k of keys) {
      const list = by.get(k) ?? [];
      list.push({ x: p.vertices.x[w], y: p.vertices.y[w] });
      by.set(k, list);
    }
  }
  // The one chain the end crosses (two edges; a continuation's collinear partner ending there aside, J-P11), or the one
  // chain ending there.
  const through = [...by.values()].filter((v) => v.length === 2);
  const ending = [...by.values()].filter((v) => v.length === 1);
  let dir: XY;
  if (through.length === 1) dir = { x: through[0][1].x - through[0][0].x, y: through[0][1].y - through[0][0].y };
  else if (through.length === 0 && ending.length === 1) dir = { x: E.x - ending[0][0].x, y: E.y - ending[0][0].y };
  else return null;
  if (dir.x === 0 && dir.y === 0) return null;
  return lineAngleCdeg(leg, dir);
}

/** Both ends of every lane, read from the committed arena with every lane in place (`planner[i]`: lane i is rung (a)'s). */
function committedArrivals(p: Plat, laneIds: readonly Id[], planner: readonly boolean[]): CommittedArrivals {
  const pl = { ends: 0, at85: 0, unmeasured: 0 };
  const all = { ends: 0, at85: 0, unmeasured: 0 };
  const lanes = new Set(laneIds);
  const earlier = new Set<Id>();
  laneIds.forEach((id, i) => {
    const tally = (cdeg: number | null): void => {
      for (const t of planner[i] ? [pl, all] : [all]) {
        if (cdeg === null) t.unmeasured += 1;
        else {
          t.ends += 1;
          if (cdeg >= SQUARE_CDEG) t.at85 += 1;
        }
      }
    };
    const runs = chainRuns(p, GROUND, { role: 'way', entity: id });
    if (runs.length !== 1 || runs[0].length < 2) {
      tally(null);
      tally(null);
    } else {
      tally(endArrival(p, runs[0], 0, id, earlier, lanes));
      tally(endArrival(p, runs[0], runs[0].length - 1, id, earlier, lanes));
    }
    earlier.add(id);
  });
  return { planner: pl, all };
}

/** A district's run as the harness measured it: its report, its measured cuts and the counts. */
export interface ReplayResult {
  readonly report: DistrictReport;
  readonly partition: Pick<PartitionResult, 'blocks' | 'blockFaces'>;
  readonly cuts: SignatureCut[];
  readonly counts: ReplayCounts;
  /** The arrivals read from the committed geometry (N-2). */
  readonly arrivals: CommittedArrivals;
  /** Is the run not S8's own? Never, now that S8 runs itself; a caller that is told so runs S8 beside it and measures nothing. */
  readonly overLimit: boolean;
  /** The district's L1 faces as S8 left them. */
  readonly facesAfter: number;
}

/** The largest distance from a vertex of `a` to the polyline `b` (cm). */
function reach(a: readonly XY[], b: readonly XY[]): number {
  let worst = 0;
  for (const p of a) {
    let best = Infinity;
    for (let i = 1; i < b.length; i += 1) {
      const u = b[i - 1];
      const v = b[i];
      const dx = v.x - u.x;
      const dy = v.y - u.y;
      const l2 = dx * dx + dy * dy;
      const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - u.x) * dx + (p.y - u.y) * dy) / l2));
      const d = Math.hypot(u.x + t * dx - p.x, u.y + t * dy - p.y);
      if (d < best) best = d;
    }
    if (b.length === 1) best = dist(p, b[0]);
    if (best > worst) worst = best;
  }
  return worst;
}

/** The landing tolerance (cm): the insertion's attraction radius and a centimetre (C-0242 (4)). */
export const LAND_TOL_CM = LATTICE.attractCm + 1;

/** Does a planned chain land on a committed polyline (both ways within the tolerance)? */
export function lands(planned: readonly XY[], committed: readonly XY[]): boolean {
  return planned.length >= 2 && committed.length >= 2 && reach(planned, committed) <= LAND_TOL_CM && reach(committed, planned) <= LAND_TOL_CM;
}

/** What the stage tells of a lane its planner laid. */
interface Told {
  readonly face: KerbFace;
  readonly plan: CutPlanned;
  readonly cut: CutGeometry;
}

/**
 * Runs S8 on a one-face district and measures the lanes its planner laid (see the module comment). The district keeps S8's
 * lanes. A lane of a plan that was refused is told of as well, and the lane in its place can have its id: the last told
 * under an id is the lane that stands, and it counts only where the report has a cut of rung (a) for it.
 */
export function replayDistrict(fd: FaceDistrict, kind: BentCutFaceKind): ReplayResult | { readonly error: string } {
  const told = new Map<Id, Told>();
  const faults = { ...fd.input.faults, laid: (lane: Id, face: KerbFace, plan: CutPlanned, cut: CutGeometry) => void told.set(lane, { face, plan, cut }) };
  const run = runS8({ ...fd.input, faults }, { report: undefined } as never);
  if (!run.ok) return { error: `${run.code} ${run.detail}` };
  const { lanes, blocks, infill } = run.value;
  const [refused] = infill.report.refused;
  if (refused !== undefined) return { error: `${refused.code} ${refused.detail}` };
  const [report] = infill.report.districts;
  // The rungs that cut, in the lanes' order; the commit rung's lines are no lanes.
  const made = report.rungs.filter((x) => x.rung !== 'commit' && (x.outcome === 'cut' || x.outcome === 'slit'));
  if (made.length !== lanes.length) return { error: `${String(made.length)} cut rungs for ${String(lanes.length)} lanes` };
  const planned = made.map((x) => x.rung === 'a');

  const cells = cutCells(fd.input.tables?.cut ?? loadTable('cut'));
  const wMinCm = minFrontage(fd.bands) * 100;
  const cuts: SignatureCut[] = [];
  const misses: string[] = [];
  let missed = 0;
  /** Measures lane i, or says why it cannot be. */
  const measure = (i: number): string | null => {
    const x = told.get(lanes[i].id);
    if (x === undefined) return 'the stage did not tell of it';
    const runs = chainRuns(fd.plat, GROUND, { role: 'way', entity: lanes[i].id });
    const chain = snapChain(x.cut.chain);
    if (runs.length !== 1) return `${String(runs.length)} runs`;
    if (chain === null || !lands(chain, runs[0])) return 'the planned chain does not land on the lane';
    const f0 = workingFrame(x.face, 0, { cells });
    if (!f0.ok) return 'no first frame';
    cuts.push(measureCut(kind, sampleOf(x.plan, x.cut, lineOf(f0.value), wMinCm)));
    return null;
  };
  planned.forEach((is, i) => {
    const why = is ? measure(i) : null;
    if (why === null) return;
    missed += 1;
    if (misses.length < 4) misses.push(`lane ${String(i)}: ${why}`);
  });
  const planner = planned.filter((is) => is).length;
  const deep = made.filter((x) => x.rung === 'deep').length;
  return {
    report,
    partition: { blocks, blockFaces: infill.blockFaces },
    cuts,
    counts: { cuts: lanes.length, planner, fallback: lanes.length - planner - deep, deep, matched: cuts.length, missed, misses },
    arrivals: committedArrivals(fd.plat, lanes.map((l) => l.id), planned),
    overLimit: false,
    facesAfter: districtFaces(fd.plat, fd.input.districts[0].district.id),
  };
}
