// S5b main roads and the growth stages' S5a / S5b driver (M0-c-04; §4.4 S5b, S5a, §4.1's S5 batch row, §4.3's router,
// §5.2 F-ROUTE, §13.2's S5b test; C-0016, C-0017, C-0032; readings C-0244). For each growth stage k ≥ 2, in §4.1's order:
//   S5a's boundary (./boundary.ts) from T as it stands: a walled stage's rounded, always over the enclosure of stage k − 1
//        held with the wall standing before it, that wall's clearance and the water inside it (`heldEnclosure`), so its
//        trace is never handed a boundary through that wall; an unwalled stage's over the previous selection, taking water
//        only between two of its own banks, and where the town has a wall a RIBBON: its land taken along the main roads that
//        stand, by a field of its own (./boundary.ts `ribbonField`; `heldBoundary`), shared unevenly among those roads by the numbers of one
//        stream (`growth.weight`), with a few rows of plots along the wall (./wallside.ts) and loose clusters beyond (./clusters.ts);
//   S5b: N_k by the gate law of §4.2 S3 (4) on the land inside the stage's enceinte (walled; fewer where a river bounds it,
//        no other waterfront's nor a closed arc's reduction at M0, C-0032's slice) or one primary per `mainRoadSpacingM` of
//        boundary (unwalled); the crossings c of the existing ways with the boundary on ground part 0 (M0 has no raised way);
//        a ribbon's boundary runs out and back along every road, so both are read on the edge before it, of the main roads
//        alone; when N_k > c, N_k − c radial
//        destinations on the boundary by sequential nested picks — largest angular gaps first, terrain-scored like S3's
//        gates (one uniform per whole degree of bearing per pick from the `growth.mainroad` stream, of which every stage
//        takes the same block whatever it needs, so no stage's count moves the next one's numbers) — each routed by S4's
//        router (`routeLadder`, F-ROUTE's M0 rungs) from the nearest junction it can reach on an existing main road
//        outside the previous enceinte (never through an inner wall nor its strips) to the destination, then outside the
//        stage to the frame at its bearing; committed in one declared L1 batch, the new roads re-settling T (`resettleT`).
//        A destination keeps half the even spacing of N_k roads, 0.5 · 360 / N_k degrees, from every crossing and every
//        other one: always in an unwalled stage, where one that finds no such place is `short`; by preference in a walled
//        one, where it costs no gate and only `gateLaw.apartM` from another gate never yields. The last ring is narrow and
//        cut into islands by walls and roads, so an unwalled stage's road may instead leave a standing road OUTSIDE the
//        boundary and never enter the town (`MainRoadPick.outside`). No later road crosses its stage's boundary twice.
//        An unwalled stage's road is first laid FORKED: laid to its destination on the edge and outward from there, it ran
//        along the wall for hundreds of metres before it turned out. It parts from a standing main road out in the open
//        (`forkStarts`), on the least-cost course over twelve directions to the frame at the pick's bearing (`forkCourse`):
//        the way along the standing road is a little cheaper than open ground and the ground beside any road dearer, so it
//        leaves that road soon, at a wide angle, and not beside another one. It does not pass its pick, meets the boundary
//        nowhere, and no two roads of a stage leave one vertex. Where that node of the frame is shut off the road goes
//        to the nearest one it comes to that stands beside no road (`nearestReached`). Where there is no such course the road leaves by
//        its pick, as above, but never by one outside the boundary where the stage has places to fork at: such a pick lies
//        at the wall's foot, where its road would only turn away again. Every road's course is laid again where it doubles back on
//        itself (siting/course.ts);
//        TWO MAIN ROADS DO NOT RUN SIDE BY SIDE in the land, within 130 m for more than 400 m in all (`sideRunOf`), where that can be
//        helped. A walled stage's road that would takes other ground, off the ground beside the roads that stand, at up to half as
//        much again as its plain way's cost (`offRoads`). Where there is none, and for any stage's road that leaves by its pick, it ENDS
//        ON A MAIN ROAD THAT STANDS (`joined`): in a T on a vertex of it outside the edge, 60 m or more from that, farther than
//        `gateLaw.apartM` from every gate. So does a road that has no way of its own to the frame, but only when none of its pick's places has
//        one: they are all tried for that first. A fork never ends so; one that would run side by side goes to another node of the frame
//        (`forkedBy`). Off the foot of the wall goes before off the roads, and other ground before a road to end on.
//   S5a's trace (walled stages): the wall is the line M0-c-02's `layCourse` lays about the boundary, its gates where that
//        line crosses the standing roads; where that is not taken, the trace on the boundary, every crossing a gate
//        (`traceStep`, ./boundary.ts `traceStage`).
// Two walls stand a neighbourhood apart or are one (J897; ./shared.ts): where a walled stage's edge comes nearer to the wall before it
// than `gateLaw.wallsApartM` the later wall takes that wall's own line. This is read before the stage's roads: no destination there and
// no road of the stage in the land between, which is asked for once more elsewhere, or half of it where all is too much (`readShared`);
// the older wall's gates there serve both and are among c. A road that leaves by such a gate and runs out between the two walls has that
// one gate (`sharedCourse`). The last stage does not start from the ground such a line leaves outside the wall with no main road on it
// (`servedEnclosure`). A road is searched off the foot of a wall first, 45 m from its line but near its own gate (`footOf`).
// Where a river stops the town's walls (`S3Slice.bankLater`, siting/bank.ts; Q339, J896) a later walled stage grows on the plaza's
// bank alone, on a field of its own (`walledField`), and no gate but the bridge's opens on the river; the last stage takes no ground
// between that wall and the river, but takes land at the bridge's far end (`unwalledLattice`). T itself stays over every deck.
// Stage 1 is S3's: its boundary S3's contour over S3's field, its trace S3's (committed with S3's batch, `commitS3Slice`, or by
// `traceStage1`), no S5b. T itself is made once anew when S5 begins, from the roads as S4 laid them (`growthStart`). The
// between-stage prune and trim and S5c / S5d are M0-c-05's; their order between stages is the registration's (M0-x-04).
import {
  BinaryHeap,
  CONCERNS,
  createRng,
  err,
  kernelOp,
  ok,
  STAGES,
  type Kernel,
  type KernelOp,
  type KernelResult,
  type LatticePoint,
  type PlatKey,
  type StageId,
  type Stream,
  type Warning,
} from '@plat/kernel';
import { lineageHash, TOWN_ROOT, type Cdeg, type Cm, type Gate, type Id, type Junction, type Reservation, type Rung, type Scope, type Stage, type StageContext, type WaterSet, type Way, type WorkLimitLaw } from '@plat/model';
import { TOWN_ROOT as TOWN_HANDLE } from '@plat/site';
import { loadWorkLimits, workLimitOf } from '@plat/tables';
import { S4_COUNTERS } from '../backbone/commit.js';
import { classGeometryCm, widthBandCm } from '../backbone/classify.js';
import { angleBetweenCdeg } from '../backbone/junctions.js';
import { routeGraph, routeLadder, type RouteGraph } from '../backbone/route.js';
import { finishChain, simplifyChain } from '../backbone/smooth.js';
import { frameEnds, heightsOf, simpleCourse, toEdge, type OutwardCourse, type S4Output } from '../backbone/stage.js';
import type { RouteRung } from '../backbone/types.js';
import { OWN_CROSSING_CM, partsOfBatch, streetAbout, streetCrossings, WAY_SPAN_NODES, type S3Commit } from '../enceinte/commit.js';
import { heightAt, layCourse } from '../enceinte/course.js';
import { d2, distToRing, TOUCH_CM, unitOf } from '../enceinte/plane.js';
import { stripWidths, traceLine } from '../enceinte/strips.js';
import { BAND_SLACK_CM, bandMoved, courseCells, l1Spec } from '../enceinte/trace.js';
import type { CourseReport, EnceinteEnv, XY } from '../enceinte/types.js';
import { arenaVertices, generated, GROUND, waterRings } from '../enceinte/water.js';
import { wetSides } from '../enceinte/wet.js';
import { frontShare, gatesByWater, quayCm, walledView, type Bank } from '../siting/bank.js';
import { calmCourse, type CourseWeight } from '../siting/course.js';
import { fieldSources, fieldT, type WaterPull } from '../siting/field.js';
import { bearingDraws, PICK_JITTER, PICK_RANKED, PICK_SLOPE_WEIGHT, gateCount } from '../siting/gates.js';
import { boxOf } from '../siting/lattice.js';
import { isClosed } from '../siting/rounded.js';
import { rimAtBearing } from '../siting/routes.js';
import { GATE_REDRAWS, stageA } from '../siting/slice.js';
import { angularGap, bearingCdeg, distToSegment2, insideRing, latticeAt, quot, segmentMeetsRing, segmentsMeet } from '../siting/geom.js';
import type { Field, Lattice, S3Slice } from '../siting/types.js';
import { costAlong, distance, laidPoints, leastPerCm, stepCost, stepEnd, stepsOf, trueMiddles, written, type StepFactor } from '../siting/wide.js';
import {
  boundaryCrossings,
  crossingsThrough,
  HA_CM2,
  landOf,
  outlineMeasures,
  planGates,
  resettleT,
  ribbonField,
  roadOrder,
  roadSources,
  roadWeights,
  stageBoundary,
  suburbReach,
  traceStage,
  wayLines,
  withPins,
  type BoundaryCrossing,
  type StageBoundary,
  type StageTraceOptions,
  type StageTraceResult,
  type WayLine,
} from './boundary.js';
import { CLUSTER_DRAWS, crossedClusters, looseClusters, withClusters, type ClustersReport } from './clusters.js';
import { idNumber } from './proposals.js';
import { readNear, shareLine, type NearReading, type SharedStretch, type ShutEnd, type Waist } from './shared.js';
import { even, ROW_DRAWS, wallRows, type RowsReport } from './wallside.js';

// ---- N_k ------------------------------------------------------------------------------------------------------------------

/** How far a stage's edge reads about itself (cm; walls.json `trace.edgeReachM`): a walled one's rounding, an unwalled one's reach over water. */
function edgeReachCm(site: S3Slice['site']): number {
  return site.tables.table('walls').num('trace', 'edgeReachM') * 100;
}

/** N_k as S5b counts it (§4.4 S5b). */
export interface MainRoadCount {
  readonly n: number;
  /** What the rule read: the land inside the enceinte (cm², gate law) or the boundary's length (cm, spacing; a ribbon's, the length of the one before). */
  readonly measure: number;
  readonly walled: boolean;
  /** `gateLaw`: the land law on the land inside the enceinte, fewer by a river that bounds it; `spacing`: one per `mainRoadSpacingM` of boundary. */
  readonly rule: 'gateLaw' | 'spacing';
}

/** Is stage k's regime walled (regimes.json's `walled` cell of the stage's regime row)? */
export function stageWalled(site: S3Slice['site'], k: number): boolean {
  return site.tables.table('regimes').value(site.land.regimes[k - 1], 'walled') === true;
}

/**
 * N_k (§4.4 S5b): walled — §4.2 S3 (4)'s land law on the land inside the stage's enceinte (the boundary's land, stages
 * 1 … k), and where a river bounds the stage its reduction by the water, by the front's share of the stage's own contour
 * (`gatesByWater`; the other reductions are M1's, C-0032's slice); unwalled — one primary per `mainRoadSpacingM` of the
 * boundary's length, rounded to the nearest whole road (C-0244). A ribbon's own outline runs out and back along every road, so
 * its count is read off `before`, the boundary of the last stage that holds land before it.
 */
export function mainRoadCount(site: S3Slice['site'], k: number, boundary: StageBoundary, before: StageBoundary = boundary): MainRoadCount {
  if (stageWalled(site, k)) {
    const byLand = gateCount(quot(boundary.landCm2, HA_CM2, 'count', 'land in ha'), site.tables);
    const view = boundary.field.lattice;
    const n = view.room === undefined ? byLand : gatesByWater(byLand, frontShare(boundary.set, view), site.tables.table('walls').num('gateLaw', 'waterfrontShare'));
    return { n, measure: boundary.landCm2, walled: true, rule: 'gateLaw' };
  }
  const spacing = site.tables.table('regimes').num(site.land.regimes[k - 1], `mainRoadSpacingM.${site.rung}`) * 100;
  const per = outlineMeasures((boundary.ribbon === true ? before : boundary).set.outline).perimeterCm;
  return { n: Math.round(quot(per, spacing, 'length', 'main-road spacing')), measure: per, walled: false, rule: 'spacing' };
}

// ---- the picks ------------------------------------------------------------------------------------------------------------

/** A place a spawned road may leave the stage at. */
export interface MainRoadCandidate {
  /**
   * The contour vertex on the lattice edge [inside node, outside node] (C-0017), where the road crosses the boundary; for a
   * road that stays outside, the outside node's point: no contour vertex, so never a pin of the outline.
   */
  readonly at: LatticePoint;
  readonly edge: readonly [number, number];
  /** The radial bearing from the nucleus through `at` (cdeg): the road's bearing to the frame. */
  readonly bearingCdeg: number;
  /** Does the road leave a standing road outside the boundary and never enter the town (unwalled stages alone)? */
  readonly outside: boolean;
}

/** A spawned radial destination on the stage's boundary (§4.4 S5b). */
export interface MainRoadPick extends MainRoadCandidate {
  readonly ordinal: number;
  /** The best candidate edges' inside nodes in rank order, the pick first. */
  readonly ranked: readonly number[];
  /** Every candidate no earlier pick took, in rank order (the pick first), those the floor bars after the others: S5b's re-draws read them. */
  readonly alternatives: readonly MainRoadCandidate[];
}

/** spawnPrimaries' options. */
export interface SpawnOptions {
  /** The nucleus the angular gaps are seen from (default the origin). */
  readonly centre?: XY;
  /** Per node, 1 where a destination's inside node may lie (the ring nodes a junction reaches). */
  readonly mask?: Uint8Array;
  /** Per node, 1 where a destination's outside node may lie (the outside nodes that reach the frame). */
  readonly outerMask?: Uint8Array;
  /** Is the lattice edge from the inside node to the outside node open (no way crosses it)? Default: every edge. */
  readonly edgeOpen?: (u: number, v: number) => boolean;
  /**
   * Per node, 1 on the outside nodes a standing road's vertex outside the boundary reaches over outside nodes alone: a
   * candidate whose inside node or edge is barred is then taken there (`MainRoadPick.outside`). Absent: none is.
   */
  readonly outsideReach?: Uint8Array;
  /** Is a place of the contour one where no destination is offered (a walled stage's: on or near a stretch where the wall will be the older one's)? */
  readonly barred?: (p: XY) => boolean;
  /**
   * Half the even spacing of n roads, kept from every crossing and earlier pick: `binding` — nothing nearer is picked;
   * `preferred` — what is nearer ranks after everything else. Absent: not read.
   */
  readonly floor?: 'binding' | 'preferred';
}

/** The candidates a pick kept for its re-draws before the whole ranked list was open to them; read by nothing, kept for J263. */
export const ALTERNATIVES = 16;

/** The picks a stage draws for whatever it needs (`bearingDraws`, 360 uniforms a pick); a pick beyond them draws its own. */
export const DRAW_BLOCK_PICKS = 32;

/** Does `bearing` stand at least half the even spacing of `n` roads, 18 000 / n cdeg, from every bearing of `from`? */
function keepsFloor(bearing: number, from: readonly number[], n: number): boolean {
  return from.every((b) => angularGap(bearing, b) * n >= 18_000);
}

/** cos 35°: a destination's lattice edge runs within 35° of the outward radial direction (C-0244). */
export const RADIAL_COS = 0.8191520442889918;

/**
 * S5b's spawned destinations (§4.4 S5b): `n − crossings.length` (none when n ≤ c) nested picks on the boundary's contour
 * from `stream`. Candidates: the contour's crossed edges whose inside node is interior dry land (and in `mask`), running
 * within 35° of the outward radial direction, the destination the edge's contour vertex — or, with `outsideReach`, the
 * edge's outside node where the inside is barred. An edge that ends on closed ground, the quay of a river that bounds the
 * stage, is none: along the quay every such road would reach the frame; nor is one at a place `barred`. Pick i scores every candidate by its angular gap (from the nucleus) to the
 * crossings and the earlier picks (largest gaps first), the terrain (steep ground down) and a jitter, the number of its
 * whole degree of bearing in pick i's own 360 (`bearingDraws`, as S3's gate picks): a candidate more or less moves no other
 * candidate's number. The numbers of the first `DRAW_BLOCK_PICKS` picks are drawn before anything is asked, also where no
 * pick is owed. Without `floor` the picks for a smaller count are a prefix of a larger one's; with it they are not, for the
 * floor hangs on `n`.
 */
export function spawnPrimaries(boundary: StageBoundary, n: number, crossings: readonly Pick<BoundaryCrossing, 'bearingCdeg'>[], stream: Stream, opts: SpawnOptions = {}): MainRoadPick[] {
  if (!(Number.isInteger(n) && n >= 0)) throw new RangeError(`spawnPrimaries: N_k is a whole number ≥ 0, got ${String(n)}`);
  const block = Array.from({ length: DRAW_BLOCK_PICKS }, () => bearingDraws(stream));
  const want = n - crossings.length;
  if (want <= 0) return [];
  const set = boundary.set;
  const lattice = set.field.lattice;
  const centre = opts.centre ?? { x: 0, y: 0 };
  const seen = new Set<number>();
  const cands: MainRoadCandidate[] = [];
  set.contourEdges.forEach(([u, v], i) => {
    if (lattice.interior[u] !== 1 || lattice.water[u] !== 0 || isClosed(lattice, v) || opts.barred?.(set.contour[i]) === true) return;
    if (opts.outerMask !== undefined && opts.outerMask[v] !== 1) return;
    const inner = (opts.mask === undefined || opts.mask[u] === 1) && (opts.edgeOpen === undefined || opts.edgeOpen(u, v));
    if (!inner && opts.outsideReach?.[v] !== 1) return;
    // The road leaves along its edge: an edge within RADIAL_COS of the outward radial direction (the hexagonal lattice
    // has one within 30° of every direction), never one running along the boundary (C-0244).
    const ex = lattice.points[v].x - lattice.points[u].x;
    const ey = lattice.points[v].y - lattice.points[u].y;
    const on = set.contour[i];
    const rx = on.x - centre.x;
    const ry = on.y - centre.y;
    if (ex * rx + ey * ry < RADIAL_COS * Math.sqrt((ex * ex + ey * ey) * (rx * rx + ry * ry))) return;
    const key = u * lattice.points.length + v;
    if (seen.has(key)) return;
    seen.add(key);
    const at = inner ? on : lattice.points[v];
    cands.push({ at, edge: [u, v], bearingCdeg: bearingCdeg(at.x - centre.x, at.y - centre.y), outside: !inner });
  });
  cands.sort((a, b) => a.edge[0] - b.edge[0] || a.edge[1] - b.edge[1]);
  const taken: number[] = crossings.map((c) => c.bearingCdeg);
  const picks: MainRoadPick[] = [];
  const left = new Set(cands);
  for (let k = 0; k < want; k += 1) {
    const draw = k < DRAW_BLOCK_PICKS ? block[k] : bearingDraws(stream);
    const scored = [...left].map((c) => {
      let gap = 1;
      if (taken.length > 0) {
        let g = 18_000;
        for (const b of taken) g = Math.min(g, angularGap(c.bearingCdeg, b));
        gap = g / 18_000;
      }
      const score = gap + PICK_JITTER * draw(c.bearingCdeg) - PICK_SLOPE_WEIGHT * lattice.slope[c.edge[0]];
      return { c, score, near: opts.floor !== undefined && !keepsFloor(c.bearingCdeg, taken, n) };
    });
    scored.sort((a, b) => Number(a.near) - Number(b.near) || b.score - a.score || a.c.edge[0] - b.c.edge[0] || a.c.edge[1] - b.c.edge[1]);
    if (scored.length === 0 || (scored[0].near && opts.floor === 'binding')) break;
    const best = scored[0].c;
    left.delete(best);
    taken.push(best.bearingCdeg);
    picks.push({ ...best, ordinal: k, ranked: scored.slice(0, PICK_RANKED).map((x) => x.c.edge[0]), alternatives: scored.map((x) => x.c) });
  }
  return picks;
}

// ---- the growth state -----------------------------------------------------------------------------------------------------

/** A main road S5b laid. */
export interface MainRoad {
  readonly way: Way;
  readonly stage: number;
  readonly pick: MainRoadPick;
  /**
   * Does it part from a standing main road out in the open and go straight to the frame at its pick's bearing, not through the
   * pick (unwalled stages alone)? Else it leaves by its pick, inside the stage or outside it (`MainRoadPick.outside`).
   */
  readonly forked: boolean;
  /** The lattice course (the start node … the destination's edge … the rim node): T's new road edges. */
  readonly nodes: readonly number[];
  /** The polyline as inserted: the junction vertex, the smoothed course (through the destination, if not forked), the frame point. */
  readonly points: readonly LatticePoint[];
  /** The existing way it leaves and the junction there; the junction at its other end. */
  readonly from: { readonly way: Id; readonly junction: Id; readonly at: LatticePoint };
  readonly end: Id;
  /** The standing main road it ends on and the vertex there, where `end` is a T; absent: it runs to the map's edge. */
  readonly to?: { readonly way: Id; readonly at: LatticePoint };
  /** 0: smoothed; 1: simplified; 2: the lattice course (each a fallback when the smoother one failed validation). */
  readonly level: 0 | 1 | 2;
}

/** A destination S5b could not serve (reported; F-ROUTE's `unserved`). */
export interface Unserved {
  readonly stage: number;
  readonly pick: number;
  /**
   * Of the first of its candidates that was routed: no source (none it may leave, or in a walled stage one too near to a vertex that
   * another road of the stage has left), no way to the destination, none from it to the frame, or no lawful line. Where none was routed: `twin` — one was passed over for standing at most `gateLaw.apartM` from another gate
   * —, else `invalid` with the fault `way` — earlier roads shut every edge.
   */
  readonly why: 'no_source' | 'inner' | 'outer' | 'invalid' | 'twin';
  /** For `invalid`: each level's fault (smoothed, simplified, lattice). */
  readonly faults?: readonly RoadFault[];
}

/** A standing road's bridge over a river that bounds the walls, too long for the last stage to take land at its far end (Q352). */
export interface LongBridge {
  readonly way: Id;
  readonly bridge: Id;
  /** The bridge's length: the river's width there. */
  readonly widthM: number;
}

/** A main road that leaves the last wall, in the order the roads take the land outside. */
export interface OutsideRoad {
  /** Its place in the list of all standing main roads: S4's by gate, then S5b's in the order they were laid. */
  readonly place: number;
  readonly rank: number;
  /** 1 for the first, each next `fall` times the one before; 0: its gate stands bare. */
  readonly weight: number;
  /** The land settled from it (ha), the rows' not counted. */
  readonly landHa: number;
  /** How far from its gate its land may lie, and does (cm); 0 for a bare one. */
  readonly reachCm: number;
  readonly farthestCm: number;
}

/** How a ribbon's land was shared out: the town's fall and its roads by rank, the rows along the wall, the loose clusters. */
export interface OutsideReport {
  readonly fall: number;
  readonly roads: readonly OutsideRoad[];
  readonly rows: RowsReport;
  readonly clusters: ClustersReport;
}

/** What a walled stage's wall shares with the wall before it, where the stage's edge or its wall comes nearer to that wall than `gateLaw.wallsApartM` (J897). */
export interface SharedWall {
  /** The stretches where the two are one line, as laid; none where two lines stand. */
  readonly stretches: readonly SharedStretch[];
  /** Why none is shared where the edge comes near the older wall over a length worth sharing, or all along it; else null. */
  readonly why: string | null;
  /** The near places too short to share: two lines there, a waist of the land between them. */
  readonly waists: readonly Waist[];
  /** The roads that have one gate for both walls though they run out between them: the older wall's, by which each leaves on a shared stretch. Absent: none. */
  readonly oneGate?: readonly { readonly way: Id; readonly gate: Id }[];
  /** The land of stages 1 … k asked (cm²), what was asked beside it for the land between the shared stretches and the older wall, and what the stage's wall holds. */
  readonly land: { readonly askedCm2: number; readonly addedCm2: number; readonly heldCm2: number };
}

/** One growth stage's S5a / S5b record. */
export interface GrowthStage {
  readonly k: number;
  readonly regime: string;
  readonly walled: boolean;
  /** The boundary (its outline with the destinations kept); null for a folded stage. */
  boundary: StageBoundary | null;
  /** A capped stage that adds no land: folded into this earlier stage (reported). */
  foldedInto: number | null;
  /** N_k and its rule (stage 1: S3's N). */
  count: MainRoadCount;
  /** The crossings of the existing ways with the stage's boundary before S5b (c); a ribbon's: of the main ones, with the boundary before it. */
  crossings: BoundaryCrossing[];
  picks: MainRoadPick[];
  /** The destinations served by a re-drawn candidate. */
  redraws: number;
  /**
   * N_k − c less the picks: the destinations no approachable candidate was left for (the ring a junction reaches, the
   * outside that reaches the frame; a capped stage along the frame has none; an unwalled stage has none nearer than the
   * floor to a crossing or an earlier pick) — reported, never invented (C-0244).
   */
  short: number;
  roads: MainRoad[];
  unserved: Unserved[];
  /** The nodes the stage's new roads lowered T at. */
  lowered: number;
  /** An unwalled stage's: the standing roads that lead over a bounding river on a bridge too long for town beyond it. Absent: none. */
  longBridges?: readonly LongBridge[];
  /** A walled stage's: what its wall shares with the one before it (its stretches and `heldCm2` once the wall stands). Absent: nowhere near it. */
  shared?: SharedWall;
  /** From S5b to the trace alone, where a larger edge stands: the edge asked for the stage's own land (`laidOrTraced`). */
  first?: StageBoundary;
  /** The trace (walled stages; stage 1: S3's). */
  trace: StageTraceResult | null;
  /** The stage's gates (walled): one per crossing of the final boundary, the spawned roads' among them. */
  gates: Gate[];
  /** The stage's wall line (walled; stage 1: S3's trace). */
  wall: readonly LatticePoint[] | null;
  /** How its land was shared out (a ribbon's; absent: any other stage). */
  outside?: OutsideReport;
}

/** The S5 state between the sub-steps: T as it stands, the enclosure, the network and the stages so far. */
export interface GrowthState {
  readonly slice: S3Slice;
  readonly kernel: Kernel;
  readonly key: PlatKey;
  readonly water: WaterSet;
  readonly plaza: Reservation;
  readonly rg: RouteGraph;
  readonly pull?: WaterPull;
  /** The gates' outward courses as S4 laid them (`S4Output.outward`): with the stages' own roads, the standing main roads. */
  readonly outward: readonly OutwardCourse[];
  /** T as it stands (the roads' as S4 laid them, re-settled after each S5b). */
  field: Field;
  /** The enclosure of the last stage that holds land (its selected nodes). */
  enclosure: Uint8Array;
  lastWithLand: number;
  ways: Way[];
  junctions: Junction[];
  stages: GrowthStage[];
  nextGateOrdinal: number;
  /** The quota moved by folded stages into each stage (ha), index k − 1. */
  folded: number[];
  report: { work: { 'route.nodes': number }; rungs: RouteRung[] };
}

/** The input S5 starts from: the S3 slice, its commits (stage 1's trace among them), S4's output, the façade. */
export interface GrowthInput {
  readonly slice: S3Slice;
  readonly commit: S3Commit;
  readonly s4: S4Output;
  readonly kernel: Kernel;
  readonly water?: WaterSet;
  readonly key?: PlatKey;
  /** The water pull S3's field was computed with (absent: none). */
  readonly pull?: WaterPull;
}

/** Each gate's street from the plaza to the last node inside the first stage's edge, as S3 laid it. */
function inwardCourses(slice: S3Slice): { nodes: number[] }[] {
  return slice.gates.map((g) => ({ nodes: slice.routes.filter((r) => r.ordinal === g.ordinal).flatMap((r) => r.nodes.slice(0, g.routeIndex + 1)) }));
}

/**
 * The growth state at the end of stage 1 (§4.4: stage 1 commits S3's boundary, gates and trace): the enclosure S3's
 * selection, the network S4's. Stage 1's boundary keeps S3's field. T is made once anew from the roads that stand, for S3 lays
 * courses again after its field and S4 solves some again: the gates' streets of the slice up to their gates and the outward
 * courses S4 recorded, at the same ratio and pull.
 */
export function growthStart(input: GrowthInput): GrowthState {
  const slice = input.slice;
  const site = slice.site;
  const { outward } = input.s4;
  const b1: StageBoundary = {
    k: 1,
    source: slice.field,
    field: slice.levelSet.field,
    threshold: slice.threshold,
    set: slice.levelSet,
    askedCm2: site.land.stagesHa[0] * HA_CM2,
    landCm2: slice.threshold.landCm2,
    enclosureCm2: 0,
    addedCm2: slice.threshold.landCm2,
    capped: slice.threshold.capped,
    shortfallCm2: slice.threshold.shortfallCm2,
    folded: false,
    ...(stageWalled(site, 1) ? { roundReachCm: edgeReachCm(site), held: null } : {}),
  };
  let maxOrdinal = -1;
  for (const g of slice.gates) maxOrdinal = Math.max(maxOrdinal, g.ordinal);
  const stage1: GrowthStage = {
    k: 1,
    regime: site.land.regimes[0],
    walled: stageWalled(site, 1),
    boundary: b1,
    foldedInto: null,
    count: { n: slice.n, measure: slice.threshold.landCm2, walled: stageWalled(site, 1), rule: 'gateLaw' },
    crossings: [],
    picks: [],
    redraws: 0,
    short: 0,
    roads: [],
    unserved: [],
    lowered: 0,
    trace: null,
    gates: input.s4.gates.slice(),
    wall: input.commit.traced.line,
  };
  return {
    slice,
    kernel: input.kernel,
    key: input.key ?? GROUND,
    water: input.water ?? { bodies: [], bridges: [] },
    plaza: input.commit.plaza,
    rg: routeGraph(slice.lattice, heightsOf(site, slice.lattice.points)),
    ...(input.pull === undefined ? {} : { pull: input.pull }),
    outward,
    field: fieldT(slice.lattice, [...inwardCourses(slice), ...outward.map((o) => ({ nodes: [...o.nodes] }))], slice.field.a, input.pull === undefined ? {} : { pull: input.pull }),
    enclosure: slice.levelSet.selected,
    lastWithLand: 1,
    ways: input.s4.network.ways.slice(),
    junctions: input.s4.network.junctions.slice(),
    stages: [stage1],
    nextGateOrdinal: maxOrdinal + 1,
    folded: site.land.stagesHa.map(() => 0),
    report: { work: { 'route.nodes': 0 }, rungs: [] },
  };
}

// ---- routing --------------------------------------------------------------------------------------------------------------

/** The main roads that stand outside the town, by their lattice courses: S4's beyond the gates, then every stage's own. */
function standingCourses(state: GrowthState): { readonly nodes: readonly number[] }[] {
  return [...state.outward, ...state.stages.flatMap((s) => s.roads)];
}

/** The ids of the standing main ways: S4 commits its roads beyond the gates as `through`, its streets and S5b's as `primary`. */
function mainWays(state: GrowthState): Set<Id> {
  return new Set(state.ways.filter((w) => w.class === 'primary' || w.class === 'through').map((w) => w.id));
}

/** The latest wall line standing (the previous enceinte's), or null when no stage is walled. */
function lastWall(state: GrowthState): readonly LatticePoint[] | null {
  for (let i = state.stages.length - 1; i >= 0; i -= 1) {
    const w = state.stages[i].wall;
    if (w !== null) return w;
  }
  return null;
}

/** The wall before stage k as the arena holds it, for a later wall to be read against and to run along. */
interface OlderWall {
  readonly line: readonly LatticePoint[];
  /** Its main gates' vertices, each with its gate; and these with its water gates' two ends each. */
  readonly mains: readonly LatticePoint[];
  readonly mainIds: readonly Id[];
  readonly gates: readonly LatticePoint[];
}

/** The latest wall standing, from the arena (the insertion may have moved the line it was given by a hand's breadth); null when none stands. */
function olderWall(state: GrowthState): OlderWall | null {
  const at = state.stages.filter((s) => s.wall !== null).pop();
  if (at === undefined) return null;
  const { kernel, key } = state;
  const p = kernel.plat(key);
  const pointsOf = (ref: { role: string; entity: Id; ordinal?: number }): LatticePoint[] => {
    const r = kernel.resolve(ref, key);
    return r.view === 'vertices' ? r.vertices.map((v) => ({ x: p.vertices.x[v], y: p.vertices.y[v] }) as LatticePoint) : [];
  };
  const main = at.gates.filter((g) => g.kind === 'main').flatMap((g) => pointsOf({ role: 'gate', entity: g.id }).map((q) => ({ id: g.id, q })));
  const mains = main.map((g) => g.q);
  const banks = at.gates.filter((g) => g.kind !== 'main').flatMap((g) => [0, 1].flatMap((ordinal) => pointsOf({ role: 'gate_end', entity: g.id, ordinal })));
  return { line: traceLine({ trace: { role: 'wall', entity: `enceinte:${String(at.k)}` } }, kernel, key), mains, mainIds: main.map((g) => g.id), gates: [...mains, ...banks] };
}

/** Two walls nearer than this share one line (cm). */
function wallsApartCm(site: S3Slice['site']): number {
  return site.tables.table('walls').num('gateLaw', 'wallsApartM') * 100;
}

/** Every wall line standing. */
function walls(state: GrowthState): (readonly LatticePoint[])[] {
  const out: (readonly LatticePoint[])[] = [];
  for (const s of state.stages) if (s.wall !== null) out.push(s.wall);
  return out;
}

/**
 * The stage's ring (C-0244): the boundary's selected interior dry nodes outside the previous enclosure, outside the
 * previous wall and farther from it than its outer strip and the road's half-width (never through an inner wall).
 */
export function ringMask(state: GrowthState, boundary: StageBoundary): Uint8Array {
  const lattice = state.slice.lattice;
  const sel = boundary.set.selected;
  const clearOf = wallClearance(state);
  const out = new Uint8Array(sel.length);
  for (let i = 0; i < sel.length; i += 1) {
    if (sel[i] !== 1 || state.enclosure[i] === 1 || lattice.interior[i] !== 1 || lattice.water[i] !== 0) continue;
    if (!clearOf(lattice.points[i])) continue;
    out[i] = 1;
  }
  return out;
}

/**
 * Is a point clear of the previous wall (C-0244): outside it and farther from it than its outer strip (C-0033's glacis
 * line) and a primary's half-width — where S5b's roads and their junctions may stand (never through an inner wall).
 */
export function wallClearance(state: GrowthState): (p: XY) => boolean {
  const site = state.slice.site;
  const wall = lastWall(state);
  if (wall === null) return () => true;
  const strips = stripWidths(site.tables.table('walls').row('era.default'));
  const clear = strips.outer + widthBandCm(site.tables, 'primary', site.rung)[1] * 0.5;
  const b = boxOf(wall);
  const box = [b[0] - clear, b[1] - clear, b[2] + clear, b[3] + clear];
  return (p: XY): boolean => {
    if (p.x < box[0] || p.x > box[2] || p.y < box[1] || p.y > box[3]) return true;
    return !insideRing(wall, p, true) && distToRing(p, wall) > clear;
  };
}

/** The lattice node nearest each point within one spacing whose mask is set (a bucket grid of one spacing), or −1. */
function nodesNear(lattice: Lattice, mask: Uint8Array, points: readonly XY[]): number[] {
  const s = lattice.spacingCm;
  const f = lattice.frame;
  const cols = Math.ceil(quot(f.maxX - f.minX, s, 'length', 'grid')) + 1;
  const cell = (x: number, y: number): number => Math.floor(quot(y - f.minY, s, 'length', 'grid')) * cols + Math.floor(quot(x - f.minX, s, 'length', 'grid'));
  const buckets = new Map<number, number[]>();
  for (let i = 0; i < lattice.points.length; i += 1) {
    if (mask[i] !== 1) continue;
    const q = lattice.points[i];
    const c = cell(q.x, q.y);
    const l = buckets.get(c);
    if (l === undefined) buckets.set(c, [i]);
    else l.push(i);
  }
  return points.map((p) => {
    const cx = Math.floor(quot(p.x - f.minX, s, 'length', 'grid'));
    const cy = Math.floor(quot(p.y - f.minY, s, 'length', 'grid'));
    let best = -1;
    let bestD = s * s;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (const i of buckets.get((cy + dy) * cols + (cx + dx)) ?? []) {
          const q = lattice.points[i];
          const d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
          if (d < bestD || (d === bestD && i < best)) {
            best = i;
            bestD = d;
          }
        }
      }
    }
    return best;
  });
}

/** The junction vertices standing (every Junction's vertex, resolved): a road never starts on one (C-0244). */
function junctionPoints(state: GrowthState): Set<string> {
  const p = state.kernel.plat(state.key);
  const out = new Set<string>();
  for (const j of state.junctions) {
    const r = state.kernel.resolve(j.vertex, state.key);
    if (r.view === 'vertices') for (const v of r.vertices) out.add(`${String(p.vertices.x[v])},${String(p.vertices.y[v])}`);
  }
  for (const s of state.stages) {
    for (const g of s.gates) {
      const r = state.kernel.resolve({ role: 'gate', entity: g.id }, state.key);
      if (r.view === 'vertices') for (const v of r.vertices) out.add(`${String(p.vertices.x[v])},${String(p.vertices.y[v])}`);
    }
  }
  return out;
}

/** The route.nodes limit of one S5b search (§5.1 (5): the workLimits law over the lattice's nodes, S5's scope). */
function routeNodesLimit(lattice: Lattice): number {
  return workLimitOf(loadWorkLimits().law('route.nodes'), { kind: 'stage', stage: STAGES.S5 }, { latticeNodes: lattice.points.length });
}

/** A segment: its two ends. */
export type Seg = readonly [XY, XY];

function segsOf(pts: readonly XY[], closed: boolean): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i + 1 < pts.length; i += 1) out.push([pts[i], pts[i + 1]]);
  if (closed && pts.length > 2) out.push([pts[pts.length - 1], pts[0]]);
  return out;
}

function segBoxMeets(s: Seg, b: readonly number[]): boolean {
  return !(Math.max(s[0].x, s[1].x) < b[0] || Math.min(s[0].x, s[1].x) > b[2] || Math.max(s[0].y, s[1].y) < b[1] || Math.min(s[0].y, s[1].y) > b[3]);
}

const same = (a: XY, b: XY): boolean => a.x === b.x && a.y === b.y;

/**
 * How a road may meet its stage's outline: once, at the point given (a walled stage's: its crossings are its gates); null, at
 * most once anywhere (an unwalled stage's that leaves by its pick); `nowhere` (a forked one's).
 */
export type RoadDest = LatticePoint | 'nowhere' | null;

/** Why a road's polyline fails the rules: its first point, itself, an obstacle, a standing way, the outline. */
export type RoadFault = 'start' | 'self' | 'obstacle' | 'way' | 'outline';

/**
 * Why a road's polyline does not keep the rules (C-0244), or null when it does: it starts at its junction, is simple,
 * meets no obstacle (a wall, the plaza, the water), no standing way but at its first point (the junction, by its first
 * segment only) and, where it ends on a standing way, its last (`stop`, by its last segment only), no other place of an earlier
 * road of the batch, and crosses the stage's outline as `dest` asks (`outline` null: no outline test). File-level, for its unit fixtures (C-0452 (3)).
 */
export function roadFault(pts: readonly LatticePoint[], start: LatticePoint, dest: RoadDest, obstacles: readonly Seg[], ways: readonly Seg[], outline: readonly XY[] | null, stop: LatticePoint | null = null): RoadFault | null {
  if (pts.length < 2 || !same(pts[0], start) || (stop !== null && !same(pts[pts.length - 1], stop))) return 'start';
  // The road is simple: no two of its segments meet but adjacent ones at their shared point.
  for (let i = 0; i + 1 < pts.length; i += 1) {
    for (let j = i + 2; j + 1 < pts.length; j += 1) if (segmentsMeet(pts[i], pts[i + 1], pts[j], pts[j + 1])) return 'self';
    if (i + 2 < pts.length && onSeg(pts[i], [pts[i + 1], pts[i + 2]])) return 'self';
  }
  const box = boxOf(pts);
  const near = (s: Seg): boolean => segBoxMeets(s, [box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1]);
  const obs = obstacles.filter(near);
  const reach = TOUCH_CM + 1;
  const ws = ways.filter((s) => segBoxMeets(s, [box[0] - reach, box[1] - reach, box[2] + reach, box[3] + reach]));
  for (let i = 0; i + 1 < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    for (const s of obs) if (segmentsMeet(a, b, s[0], s[1])) return 'obstacle';
    for (const s of ws) {
      if (!segmentsMeet(a, b, s[0], s[1])) continue;
      // The first segment leaves its junction, a vertex of its way: it may touch the way's sides at that vertex only
      // (two segments sharing an end meet elsewhere only when they overlap).
      if (i === 0 && (same(s[0], start) || same(s[1], start))) {
        const other = same(s[0], start) ? s[1] : s[0];
        if (!onSeg(b, s) && !onSeg(other, [a, b])) continue;
      }
      // So may the last one of a road that ends on a standing way, at that vertex.
      if (stop !== null && i + 2 === pts.length && (same(s[0], stop) || same(s[1], stop))) {
        const other = same(s[0], stop) ? s[1] : s[0];
        if (!onSeg(a, s) && !onSeg(other, [a, b])) continue;
      }
      return 'way';
    }
  }
  // Within the attraction distance is a meeting too (§3.6 step 2: the insertion lays a vertex within it of an existing
  // edge or vertex onto it, and an existing vertex within it of the road is met there): a vertex of the road but its
  // junction within it of a standing way, or a way's vertex but the junction within it of the road, would be a meeting
  // no junction records — the road laid along its way from the junction, its branching vertex unrecorded (C-0244 (6);
  // C-0452 (3): CITY seed 79's way:21 along way:15 for 1.9 m).
  const reach2 = TOUCH_CM * TOUCH_CM;
  for (let i = 1; i < pts.length - (stop === null ? 0 : 1); i += 1) for (const s of ws) if (distToSegment2(pts[i], s[0], s[1]) <= reach2) return 'way';
  for (const s of ws) {
    for (const q of s) {
      if (same(q, start) || (stop !== null && same(q, stop))) continue;
      for (let i = 0; i + 1 < pts.length; i += 1) if (distToSegment2(q, pts[i], pts[i + 1]) <= reach2) return 'way';
    }
  }
  return outline === null || keepsOutline(pts, dest, outline) ? null : 'outline';
}

/** Does a road meet the stage's outline as it may? */
function keepsOutline(pts: readonly LatticePoint[], dest: RoadDest, outline: readonly XY[]): boolean {
  const lines: WayLine[] = [{ way: '', runs: [{ points: pts, halfEdges: pts.slice(1).map(() => 0) }] }];
  const xs = boundaryCrossings(outline, lines, { x: 0, y: 0 });
  if (dest === 'nowhere') return xs.length === 0;
  return dest === null ? xs.length <= 1 : xs.length === 1 && same(xs[0].at, dest);
}

/** Does p lie on the segment s (exactly)? */
function onSeg(p: XY, s: Seg): boolean {
  return segmentsMeet(p, p, s[0], s[1]);
}

/**
 * A course's smoothest level that keeps the rules (C-0244): `levels` the smoothed polyline, the simplified one, the
 * lattice course and the lattice course with its first node kept, tried in that order (`roadFault`); the first that
 * keeps them is taken, its level 0 (smoothed), 1 (simplified) or 2 (a lattice course), else none, with each level's
 * fault — the destination left out, reported `invalid`. File-level, for its unit fixtures (C-0452 (3)).
 */
export function smoothestLawful(levels: readonly (readonly LatticePoint[])[], start: LatticePoint, dest: RoadDest, obstacles: readonly Seg[], ways: readonly Seg[], outline: readonly XY[] | null, stop: LatticePoint | null = null): { points: readonly LatticePoint[] | null; level: 0 | 1 | 2; faults: RoadFault[] } {
  const faults: RoadFault[] = [];
  for (let l = 0; l < levels.length; l += 1) {
    const fault = roadFault(levels[l], start, dest, obstacles, ways, outline, stop);
    if (fault === null) return { points: levels[l], level: Math.min(l, 2) as 0 | 1 | 2, faults };
    faults.push(fault);
  }
  return { points: null, level: 2, faults };
}

/** A road course before its batch: the lattice course, the polyline taken (its level), the junction it leaves. */
interface Course {
  readonly pick: MainRoadPick;
  readonly forked: boolean;
  readonly nodes: readonly number[];
  readonly points: LatticePoint[];
  readonly level: 0 | 1 | 2;
  readonly from: { way: Id; at: LatticePoint };
  /** The standing main road it ends on and the vertex there; null: it runs to the map's edge. */
  readonly to: { way: Id; at: LatticePoint } | null;
  /** The way id the road takes (`way:<n>` after every standing way's). */
  readonly wayId: Id;
  /** 0: the pick itself; n: the n-th of its ranked list (a re-draw). */
  readonly redraw: number;
}

/** A bucket grid of the lattice's nodes, one spacing per cell. */
interface NodeGrid {
  readonly cols: number;
  readonly buckets: Map<number, number[]>;
  cellOf(x: number, y: number): [number, number];
}

function nodeGrid(lattice: Lattice): NodeGrid {
  const s = lattice.spacingCm;
  const f = lattice.frame;
  const cols = Math.ceil(quot(f.maxX - f.minX, s, 'length', 'grid')) + 1;
  const cellOf = (x: number, y: number): [number, number] => [Math.floor(quot(x - f.minX, s, 'length', 'grid')), Math.floor(quot(y - f.minY, s, 'length', 'grid'))];
  const buckets = new Map<number, number[]>();
  for (let i = 0; i < lattice.points.length; i += 1) {
    const q = lattice.points[i];
    const [cx, cy] = cellOf(q.x, q.y);
    const key = cy * cols + cx;
    const l = buckets.get(key);
    if (l === undefined) buckets.set(key, [i]);
    else l.push(i);
  }
  return { cols, buckets, cellOf };
}

/** Every lattice edge that meets one of the segments made impassable in `weights` (S5b's roads never cross a way). */
function blockEdges(weights: Float64Array, lattice: Lattice, grid: NodeGrid, segs: readonly Seg[]): void {
  const g = lattice.graph;
  const pts = lattice.points;
  for (const sg of segs) {
    const [x0, y0] = grid.cellOf(Math.min(sg[0].x, sg[1].x), Math.min(sg[0].y, sg[1].y));
    const [x1, y1] = grid.cellOf(Math.max(sg[0].x, sg[1].x), Math.max(sg[0].y, sg[1].y));
    for (let cy = y0 - 1; cy <= y1 + 1; cy += 1) {
      for (let cx = x0 - 1; cx <= x1 + 1; cx += 1) {
        for (const u of grid.buckets.get(cy * grid.cols + cx) ?? []) {
          for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
            if (weights[e] === Infinity) continue;
            const v = g.targets[e];
            if (!segmentsMeet(pts[u], pts[v], sg[0], sg[1])) continue;
            // Both directions: the edge's other end may lie beyond the cells scanned.
            weights[e] = Infinity;
            for (let f = g.offsets[v]; f < g.offsets[v + 1]; f += 1) if (g.targets[f] === u) weights[f] = Infinity;
          }
        }
      }
    }
  }
}

/** S5b's routing context for one stage: the ring, the junction candidates, the router's graph with the ways blocked. */
interface Routing {
  readonly mask: Uint8Array;
  readonly outside: Uint8Array;
  readonly cand: { way: Id; at: LatticePoint }[];
  /** Each ring node a road into the stage may start at, and its candidate; each outside node a road that stays outside may. */
  readonly sourceOf: Map<number, number>;
  readonly outsideSourceOf: Map<number, number>;
  addSources(from: number): void;
  readonly weights: Float64Array;
  readonly rg: RouteGraph;
  readonly grid: NodeGrid;
  readonly standing: Seg[];
  readonly rims: number[];
  /** 1 on the ring nodes a junction candidate reaches without crossing a way. */
  readonly innerReach: Uint8Array;
  /** 1 on the outside nodes that reach the frame without crossing a way. */
  readonly outerReach: Uint8Array;
  /** 1 on the outside nodes a junction candidate outside the boundary reaches over outside nodes, crossing no way; read for an unwalled stage alone. */
  readonly outsideReach: Uint8Array;
}

/** The nodes reachable from `from` over finite edges between nodes of `mask`. */
function reach(lattice: Lattice, weights: Float64Array, mask: Uint8Array, from: readonly number[]): Uint8Array {
  const g = lattice.graph;
  const out = new Uint8Array(mask.length);
  const stack: number[] = [];
  for (const s of from) {
    if (mask[s] !== 1 || out[s] === 1) continue;
    out[s] = 1;
    stack.push(s);
  }
  while (stack.length > 0) {
    const u = stack.pop() as number;
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      const v = g.targets[e];
      if (out[v] === 1 || mask[v] !== 1 || !(weights[e] < Infinity)) continue;
      out[v] = 1;
      stack.push(v);
    }
  }
  return out;
}

/**
 * The stage's routing context (C-0244): the ring and the outside, the junction candidates (every standing way vertex in
 * the ring that is no junction or gate vertex, each by its nearest ring node), the router's graph with every lattice
 * edge across a standing way impassable, and what reaches what without crossing a way or taking a deck (S5b's roads take
 * none) — a destination is approachable when its outside node reaches the frame and its inside node is reached from a
 * junction, or, in an unwalled stage, its outside node from a junction outside the boundary, over outside nodes alone. The
 * land between a stretch where the stage's wall will be the older one's (`near`) and that wall is no part of the ring: a road
 * there would close the places where the two walls part.
 */
function routing(state: GrowthState, boundary: StageBoundary, lines: readonly WayLine[], near: NearReading | null): Routing {
  const lattice = state.slice.lattice;
  const mask = ringMask(state, boundary);
  if (near !== null && near.stretches.length > 0) for (let i = 0; i < mask.length; i += 1) if (mask[i] === 1 && near.between(lattice.points[i])) mask[i] = 0;
  const outside = new Uint8Array(mask.length);
  for (let i = 0; i < outside.length; i += 1) outside[i] = boundary.set.selected[i] === 1 || lattice.water[i] === 1 ? 0 : 1;
  const taken = junctionPoints(state);
  const clearOf = wallClearance(state);
  const cand: { way: Id; at: LatticePoint }[] = [];
  for (const line of lines) {
    for (const run of line.runs) {
      for (const q of run.points) {
        if (taken.has(`${String(q.x)},${String(q.y)}`) || !clearOf(q)) continue;
        cand.push({ way: line.way, at: q });
      }
    }
  }
  const sourceOf = new Map<number, number>();
  const outsideSourceOf = new Map<number, number>();
  // The nodes within one spacing of a candidate (on either side of its way) are the searches' sources: the ring's for a
  // candidate inside the boundary; the outside's, for a road that stays outside, for one outside it, from where a road
  // through the ring would cross the boundary twice. A node keeps its nearest candidate (ties: the earlier).
  const grid = nodeGrid(lattice);
  const offer = (into: Map<number, number>, n: number, i: number): void => {
    const q = lattice.points[n];
    const had = into.get(n);
    const d = d2(q, cand[i].at);
    if (d <= lattice.spacingCm * lattice.spacingCm && (had === undefined || d < d2(q, cand[had].at))) into.set(n, i);
  };
  const addSources = (from: number): void => {
    for (let i = from; i < cand.length; i += 1) {
      const c = cand[i].at;
      const inside = insideRing(boundary.set.outline, c);
      const [cx, cy] = grid.cellOf(c.x, c.y);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          for (const n of grid.buckets.get((cy + dy) * grid.cols + (cx + dx)) ?? []) {
            if (inside && mask[n] === 1) offer(sourceOf, n, i);
            if (!inside && outside[n] === 1) offer(outsideSourceOf, n, i);
          }
        }
      }
    }
  };
  addSources(0);
  const standing: Seg[] = lines.flatMap((l) => l.runs.flatMap((r) => segsOf(r.points, false)));
  const weights = Float64Array.from(lattice.graph.weights);
  blockEdges(weights, lattice, grid, standing);
  const rg: RouteGraph = { ...state.rg, lattice: { ...lattice, graph: { ...lattice.graph, weights } } };
  const rims: number[] = [];
  for (let i = 0; i < lattice.points.length; i += 1) if (lattice.rim[i] === 1) rims.push(i);
  const offDecks = weights.map((w, e) => (state.rg.deckOf[e] === -1 ? w : Infinity));
  const innerReach = reach(lattice, offDecks, mask, [...sourceOf.keys()]);
  const outerReach = reach(lattice, offDecks, outside, rims);
  const outsideReach = reach(lattice, offDecks, outside, [...outsideSourceOf.keys()]);
  return { mask, outside, cand, sourceOf, outsideSourceOf, addSources, weights, rg, grid, standing, rims, innerReach, outerReach, outsideReach };
}

// ---- a road that parts out in the open ----------------------------------------------------------------------------------------

/** A road parts from a standing one at least so far beyond the stage's edge, measured along the standing roads (cm). */
const FORK_OUT_CM = 6_000;
/** And at least so far from the frame's nearest side (cm), where that road has such a place. */
const FORK_OFF_FRAME_CM = 50_000;
/** A pick that finds no road at any of its places tries so many starts more for a fork whose line is unlawful. */
const FORK_STARTS = 8;
/** What a metre along the standing road costs it, as a share of the open ground's cost there. */
const FORK_ALONG = 0.87;
/** The ground within so many lattice steps of a road costs it so many times as much. */
const FORK_BESIDE_STEPS = 3;
const FORK_BESIDE = 3;

/** Two main roads run side by side where one keeps within so far of the other (cm) for more than so long in all (cm). */
const SIDE_CM = 13_000;
const SIDE_LONG_CM = 40_000;
/** A road takes other ground, off the roads that stand, at up to so many times the cost of its plain way. */
const OFF_ROADS_MOST = 1.5;
/** The step such a run is measured in (cm), and how far about a point the two share it is not (cm). */
const SIDE_STEP_CM = 500;
const SIDE_OFF_CM = 6_000;

/** A fork that runs side by side with a standing road tries so many nodes of the frame in all, each so far from those tried (cm). */
const FORK_ENDS = 8;
const FORK_NEXT_CM = 25_000;

/** At most so many places on the standing roads are tried for one road's end. */
const STOP_TRIES = 24;

/** Where a line runs side by side with others: the middles of its steps there, and their length in all (cm). */
export interface SideRun {
  readonly at: readonly XY[];
  readonly cm: number;
}

/**
 * Does the line, from its vertex `from` on, run side by side with the segments `others`: within `SIDE_CM` of them for more than
 * `SIDE_LONG_CM` in all, `SIDE_OFF_CM` about the points `shared` left out? Null where it does not. File-level, for its unit fixtures.
 */
export function sideRunOf(points: readonly XY[], from: number, others: readonly Seg[], shared: readonly XY[]): SideRun | null {
  const b = boxOf(points);
  const near = others.filter((s) => segBoxMeets(s, [b[0] - SIDE_CM, b[1] - SIDE_CM, b[2] + SIDE_CM, b[3] + SIDE_CM]));
  const at: XY[] = [];
  let cm = 0;
  for (let i = from; i + 1 < points.length; i += 1) {
    const [p, q] = [points[i], points[i + 1]];
    const long = distance(p, q);
    const n = Math.max(1, Math.round(quot(long, SIDE_STEP_CM, 'length', 'steps along a road')));
    for (let t = 0; t < n; t += 1) {
      const f = quot(t + 0.5, n, 'count', 'step along a road');
      const m = { x: p.x + f * (q.x - p.x), y: p.y + f * (q.y - p.y) };
      if (shared.some((o) => d2(o, m) < SIDE_OFF_CM * SIDE_OFF_CM) || !near.some((s) => distToSegment2(m, s[0], s[1]) <= SIDE_CM * SIDE_CM)) continue;
      at.push(m);
      cm += quot(long, n, 'length', 'step along a road');
    }
  }
  return cm > SIDE_LONG_CM ? { at, cm } : null;
}

/** A part of a course: lattice neighbours one after the other, and those of them that are the middle nodes of its long steps. */
interface Part {
  readonly nodes: readonly number[];
  readonly middles: readonly number[];
}

/** A place a road may part at: a lattice node, the standing road's vertex nearest to it (its candidate), and the price of the way there. */
interface ForkStart {
  readonly node: number;
  readonly from: number;
  readonly price: number;
}

/**
 * The least-cost course from any of `starts`, each at its price, to the node `to`, over the lattice's twelve steps (wide.ts) under
 * `factor`, which is 1 or more: heap A* with the straight line at the least cost a cm as its bound; ties go by node. A loop over
 * the middle node of one of its own long steps is cut out, as `leastCourse` cuts it. Null: no way, or `limit` nodes were
 * labelled (route.nodes). File-level, for its unit fixtures.
 */
export function forkCourse(lattice: Lattice, starts: readonly Pick<ForkStart, 'node' | 'price'>[], to: number, factor: StepFactor, limit = Infinity): { readonly course: Part | null; readonly labelled: number } {
  const n = lattice.points.length;
  const cost = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const by = new Int8Array(n);
  const done = new Uint8Array(n);
  const heap = new BinaryHeap();
  const perCm = leastPerCm(lattice);
  let labelled = 0;
  const label = (v: number, c: number, from: number, step: number): void => {
    if (!(c < cost[v])) return;
    labelled += 1;
    cost[v] = c;
    prev[v] = from;
    by[v] = step;
    heap.push(v, c + perCm * distance(lattice.points[v], lattice.points[to]));
  };
  for (const s of starts) label(s.node, s.price, -1, 0);
  const count = stepsOf(lattice);
  while (heap.size > 0 && labelled < limit) {
    const u = heap.pop();
    if (done[u] === 1) continue;
    done[u] = 1;
    if (u === to) {
      const steps: [number, number][] = [];
      for (let v = u; prev[v] !== -1; v = prev[v]) steps.push([prev[v], by[v]]);
      const c = written(lattice, steps.reverse(), u, cost[u]);
      const nodes = simpleCourse(c.nodes);
      return { course: { nodes, middles: trueMiddles(lattice, nodes, c.middles) }, labelled };
    }
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v !== -1 && done[v] === 0) label(v, cost[u] + stepCost(lattice, factor, u, k), u, k);
    }
  }
  return { course: null, labelled };
}

/** The least-cost courses from one node over open ground: `to` gives the one that leads to a node, null where none does. */
interface CourseTree {
  readonly cost: Float64Array;
  to(node: number): Part;
  readonly labelled: number;
}

/** The tree of the least-cost courses from `start` over the lattice's twelve steps under `factor`, to every node within `limit` labels. */
function courseTree(lattice: Lattice, start: number, factor: StepFactor, limit: number): CourseTree {
  const n = lattice.points.length;
  const cost = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const by = new Int8Array(n);
  const done = new Uint8Array(n);
  const heap = new BinaryHeap();
  const count = stepsOf(lattice);
  let labelled = 1;
  cost[start] = 0;
  heap.push(start, 0);
  while (heap.size > 0 && labelled < limit) {
    const u = heap.pop();
    if (done[u] === 1) continue;
    done[u] = 1;
    for (let k = 0; k < count; k += 1) {
      const v = stepEnd(lattice, u, k);
      if (v === -1 || done[v] === 1) continue;
      const c = cost[u] + stepCost(lattice, factor, u, k);
      if (!(c < cost[v])) continue;
      labelled += 1;
      cost[v] = c;
      prev[v] = u;
      by[v] = k;
      heap.push(v, c);
    }
  }
  const to = (node: number): Part => {
    const steps: [number, number][] = [];
    for (let v = node; prev[v] !== -1; v = prev[v]) steps.push([prev[v], by[v]]);
    const c = written(lattice, steps.reverse(), node, cost[node]);
    const nodes = simpleCourse(c.nodes);
    return { nodes, middles: trueMiddles(lattice, nodes, c.middles) };
  };
  return { cost, to, labelled };
}

/**
 * How far each vertex of the lines lies beyond the edge (cm), along them, from their nearest vertex inside it: 0 inside, absent
 * where no line leads there from inside. The lines are one network, a vertex two of them share being one place.
 */
function beyondEdge(lines: readonly WayLine[], edge: readonly XY[]): Map<string, number> {
  const beside = new Map<string, { readonly to: LatticePoint; readonly cm: number }[]>();
  const queue: LatticePoint[] = [];
  const heap = new BinaryHeap();
  const out = new Map<string, number>();
  const reached = (p: LatticePoint, cm: number): void => {
    const had = out.get(placeOf(p));
    if (had !== undefined && had <= cm) return;
    out.set(placeOf(p), cm);
    heap.push(queue.push(p) - 1, cm);
  };
  for (const { points } of lines.flatMap((l) => l.runs)) {
    points.forEach((p, i) => {
      const list = beside.get(placeOf(p)) ?? [];
      beside.set(placeOf(p), list);
      for (const q of [points[i - 1], points[i + 1]]) if (q !== undefined) list.push({ to: q, cm: distance(p, q) });
    });
  }
  for (const { points } of lines.flatMap((l) => l.runs)) for (const p of points) if (insideRing(edge, p)) reached(p, 0);
  const done = new Set<string>();
  while (heap.size > 0) {
    const at = placeOf(queue[heap.pop()]);
    if (done.has(at)) continue;
    done.add(at);
    for (const { to, cm } of beside.get(at) ?? []) reached(to, (out.get(at) as number) + cm);
  }
  return out;
}

/** A point as a map's key. */
function placeOf(p: XY): string {
  return `${String(p.x)},${String(p.y)}`;
}

/**
 * Where a road of an unwalled stage may part from a standing main road (§4.4 S5b), and the nodes beside those roads outside
 * the edge: the entries of `Routing.outsideSourceOf` on a main road, before the stage's first road is laid. A start lies
 * `FORK_OUT_CM` or more beyond the edge along the standing roads and, where any of its own road does, `FORK_OFF_FRAME_CM` or more
 * from the frame's nearest side. Its price is the way to it, `FORK_ALONG` of its length at the least any open edge of its node costs a cm:
 * the standing road was laid along that one.
 */
function forkStarts(state: GrowthState, boundary: StageBoundary, lines: readonly WayLine[], ctx: Routing): { starts: ForkStart[]; beside: number[] } {
  const lattice = state.slice.lattice;
  const { graph: g, frame: f } = lattice;
  const main = mainWays(state);
  const beyond = beyondEdge(lines.filter((l) => main.has(l.way)), boundary.set.outline);
  const own = [...ctx.outsideSourceOf].filter(([, i]) => main.has(ctx.cand[i].way)).sort((a, b) => a[0] - b[0]);
  const starts: ForkStart[] = [];
  for (const [node, i] of own) {
    const { at } = ctx.cand[i];
    const cm = beyond.get(placeOf(at));
    if (cm === undefined || cm < FORK_OUT_CM) continue;
    let perCm = Infinity;
    for (let e = g.offsets[node]; e < g.offsets[node + 1]; e += 1) if (g.weights[e] < Infinity) perCm = Math.min(perCm, quot(g.weights[e], lattice.length[e], 'length', 'cost per cm'));
    if (perCm < Infinity) starts.push({ node, from: i, price: FORK_ALONG * cm * perCm });
  }
  const inFrame = ({ from }: ForkStart): boolean => {
    const { at } = ctx.cand[from];
    return Math.min(at.x - f.minX, f.maxX - at.x, at.y - f.minY, f.maxY - at.y) >= FORK_OFF_FRAME_CM;
  };
  // Asked road by road: one that has no start so far from the frame keeps those it has.
  const wayOf = ({ from }: ForkStart): Id => ctx.cand[from].way;
  const some = new Set(starts.filter(inFrame).map(wayOf));
  return { starts: starts.filter((s) => inFrame(s) || !some.has(wayOf(s))), beside: own.map(([node]) => node) };
}

/**
 * The node of the frame a fork is led to: of `ends` those the open steps lead to from `starts`, and of these the one nearest to the
 * node `at` (ties: the lower node); −1 where they lead to none. A long step is open where the short ones beside it are, so those
 * alone are walked. File-level, for its unit fixtures.
 */
export function nearestReached(lattice: Lattice, starts: readonly number[], factor: StepFactor, ends: readonly number[], at: number): number {
  const { offsets, targets, weights } = lattice.graph;
  const seen = new Uint8Array(lattice.points.length);
  const stack = [...starts];
  for (const v of starts) seen[v] = 1;
  while (stack.length > 0) {
    const u = stack.pop() as number;
    for (let e = offsets[u]; e < offsets[u + 1]; e += 1) {
      const v = targets[e];
      if (seen[v] === 1 || !(weights[e] < Infinity && factor(e, u, v) < Infinity)) continue;
      seen[v] = 1;
      stack.push(v);
    }
  }
  let best = -1;
  let bestD = Infinity;
  for (const v of ends) {
    if (seen[v] !== 1) continue;
    const d = d2(lattice.points[v], lattice.points[at]);
    if (d < bestD || (d === bestD && v < best)) {
      best = v;
      bestD = d;
    }
  }
  return best;
}

/** Marks in `beside` the nodes within `FORK_BESIDE_STEPS` lattice steps of `nodes`. */
function markBeside(lattice: Lattice, beside: Uint8Array, nodes: readonly number[]): void {
  const seen = new Set(nodes);
  let ring = [...seen];
  for (let step = 0; step < FORK_BESIDE_STEPS; step += 1) {
    const next: number[] = [];
    for (const u of ring) {
      for (let d = 0; d < 6; d += 1) {
        const v = lattice.adjacency[6 * u + d];
        if (v === -1 || seen.has(v)) continue;
        seen.add(v);
        next.push(v);
      }
    }
    ring = next;
  }
  for (const v of seen) beside[v] = 1;
}

/**
 * Each pick's course (S5b; see the header), in pick order. An unwalled stage's candidate is first laid forked (`forked`), and
 * only where that gives no road by the candidate itself (`attempt`), but never by one on closed ground (`MainRoadPick.outside`) where
 * the stage has places to fork at, for that one stands at the wall's foot: its try has failed (`invalid`, `way`). By the candidate: the search from every junction candidate's ring node to the
 * destination's inside node within the ring, then from its outside node outside the stage to the rim at the radial
 * bearing (the nearest frame when that rim node cannot be reached), every lattice edge across a standing way or an
 * earlier road of the batch impassable; the polyline from the way vertex through the destination to the frame, smoothed
 * as S4 smooths (simplify, Chaikin, the curvature limit; the junction, the destination and the nodes within
 * `WAY_SPAN_NODES` of it held), taking its smoothest level that keeps the rules (`roadFault`; the simplified and the
 * lattice courses the fallbacks), else left out, reported `invalid`. Each kept road's vertices join the candidates; the vertex
 * it left, and the one it ends on, is one no more. Before it is smoothed a course is laid again where it comes near itself or
 * turns back (`calmCourse`), its inner and its outer part each on its own side, the straight steps before a gate kept.
 *
 * A pick whose course fails is drawn again from its ranked list, at most `GATE_REDRAWS` times, each re-draw at least
 * `REDRAW_STEPS` lattice steps from every candidate of the pick that was routed and failed, for its neighbours fail for the
 * same reason. The floor (`n` the stage's N_k) is measured when the re-draw is taken: against every crossing, every road
 * laid here and every pick still to be laid. An unwalled stage takes nothing nearer; a walled one draws up to as many times
 * again among the nearer, for it owes its gates. In a walled stage no candidate, the pick itself included, is taken at most
 * `gateLaw.apartM` from a crossing or from a gate laid here. Each search by the candidate itself runs first off the foot of the wall
 * (`footOf`), its neighbourhood of the pick excepted, and over all the stage's nodes where that finds nothing; a course laid so that
 * keeps no level lawful is asked for once more over all of them. A candidate that is passed over — for that, or because an
 * earlier road shut its edge and no forked course was tried — is no re-draw. The pins: a walled stage's outline keeps every
 * destination from the start, an unwalled one's those alone its roads leave by.
 *
 * All the places of a pick are tried for a way of its own to the frame first; where none has one, all once more, in the same order
 * and number, for a road that may end on a main road that stands (`joined`) or, for a fork, that may leave by another vertex (`forkTo`).
 */
function courses(
  state: GrowthState,
  k: number,
  boundary: StageBoundary,
  walled: boolean,
  picks: readonly MainRoadPick[],
  ctx: Routing,
  unserved: Unserved[],
  outlineOf: (pins: readonly LatticePoint[]) => readonly XY[],
  n: number,
  crossings: readonly BoundaryCrossing[],
  lines: readonly WayLine[],
): { courses: Course[]; pins: LatticePoint[] } {
  const slice = state.slice;
  const site = slice.site;
  const lattice = slice.lattice;
  const main = mainWays(state);
  /** The main roads' sides that stand, those of this stage among them, and what a road may not end near: the junctions. */
  const mainSegs: Seg[] = lines.filter((l) => main.has(l.way)).flatMap((l) => l.runs.flatMap((r) => segsOf(r.points, false)));
  const met: XY[] = [...junctionPoints(state)].map((q) => {
    const [x, y] = q.split(',').map(Number);
    return { x, y };
  });
  const mergeCm = site.tables.table('ways').num('graph', 'junctionMergeM') * 100;
  const leastCdeg = site.tables.table('ways').num('graph', 'minCrossingCdeg');
  const { mask, outside, cand, sourceOf, outsideSourceOf, addSources, weights, rg, grid, standing, rims } = ctx;
  const clearOf = wallClearance(state);
  let wayN = 0;
  for (const w of state.ways) wayN = Math.max(wayN, idNumber(w.id, 'way:') + 1);
  const limit = routeNodesLimit(lattice);
  const band = site.tables.table('terrain').num('crossing', 'searchBandM') * 100;
  const radius = (c: Parameters<typeof classGeometryCm>[1]): number => classGeometryCm(site.tables, c).minRadiusCm;
  const work = { n: 0 };
  // Decks are not taken by S5b's roads at M0 (the span through a site is S4's; C-0244): every deck excluded.
  const excludedDecks = new Set<string>(state.rg.decks.map((d) => d.id));
  const chaikinPasses = site.tables.table('ways').num('graph', 'chaikinPasses');
  const minRadius = radius('primary');
  const obstacleRings = [...lattice.costs.water.faces.map((r) => r.slice()), slice.plaza.ring.slice(), ...walls(state).map((w) => w.slice())];
  const obstacles: Seg[] = [...lattice.costs.water.faces.flatMap((r) => segsOf(r, true)), ...segsOf(slice.plaza.ring, true), ...walls(state).flatMap((w) => segsOf(w, true))];
  const out: Course[] = [];
  const pts = lattice.points;
  const centre = site.centre;
  /** From the inside node `u`, up to APPROACH_NODES steps inward: each the open ring neighbour most toward the nucleus. */
  const approachOf = (u: number, at: XY): number[] => {
    const g = lattice.graph;
    const out0 = [u];
    const rx = at.x - centre.x;
    const ry = at.y - centre.y;
    let cur = u;
    for (let s = 0; s < APPROACH_NODES; s += 1) {
      let best = -1;
      let bestDot = 0;
      for (let e = g.offsets[cur]; e < g.offsets[cur + 1]; e += 1) {
        const w = g.targets[e];
        if (mask[w] !== 1 || !(weights[e] < Infinity) || out0.includes(w)) continue;
        // The step's inward component, against the radial direction (the most inward wins; ties the lower node).
        const dot = -((pts[w].x - pts[cur].x) * rx + (pts[w].y - pts[cur].y) * ry);
        if (dot > bestDot || (dot === bestDot && best >= 0 && w < best)) {
          bestDot = dot;
          best = w;
        }
      }
      if (best < 0) break;
      out0.push(best);
      cur = best;
    }
    return out0;
  };
  const nearCm = site.tables.table('ways').num('primary', 'separationM') * 100;
  /** A part of a course laid again where it doubles back on itself (`calmCourse`), its ends kept, within `within` and off every way and deck. */
  const calmed = (part: Part, within: Uint8Array, before: number, after: number): Part => {
    const weight: CourseWeight = (e, _u, v) => (within[v] === 1 && state.rg.deckOf[e] === -1 ? weights[e] : Infinity);
    const c = calmCourse(lattice, weight, part.nodes, { nearCm, before, after, middles: part.middles, limit });
    work.n += c.settled;
    return c;
  };
  /** A course up to where it comes to the map's edge (`toEdge`), its first `keep` nodes kept. */
  const atEdge = (part: Part, keep: number): Part => ({ nodes: toEdge(part.nodes, lattice, keep), middles: part.middles });
  // The nodes the roads' courses stand on: there a course keeps the node where its long step's line would leave it.
  const stoodOn = new Set([...inwardCourses(slice), ...standingCourses(state)].flatMap((c) => c.nodes));
  // An unwalled stage's: where its roads may part, the vertices one has left already, and the ground beside the roads.
  const { starts, beside: besideStanding } = walled ? { starts: [], beside: [] } : forkStarts(state, boundary, lines, ctx);
  const left = new Set<string>();
  const beside = new Uint8Array(pts.length);
  markBeside(lattice, beside, besideStanding);
  // A walled stage's roads keep off the ground beside the standing roads, where there is other ground on the way to the frame.
  if (walled) markBeside(lattice, beside, standingCourses(state).flatMap((c) => c.nodes.filter((w) => outside[w] === 1)));
  /** The steps over `ground` that cross no way and take no deck, so much dearer beside a road, but on the nodes `near`, and off the nodes `clear`. */
  const openOn = (ground: Uint8Array, clear = ground, near: Uint8Array | null = null): StepFactor => (e, _u, v) => (ground[v] === 1 && state.rg.deckOf[e] === -1 && weights[e] < Infinity ? ((beside[v] === 1 && near?.[v] !== 1) || clear[v] !== 1 ? FORK_BESIDE : 1) : Infinity);
  // THE FOOT of a wall: the nodes nearer than `FOOT_CM` to the line a walled stage's wall will stand on, or, in an unwalled stage, to
  // the last wall. No road of the stage runs there but near its gate, where another way is left (J897).
  const foot = walled ? footOf(lattice, grid, boundary.set.outline) : footOf(lattice, grid, lastWall(state));
  // The same, for the searches that ask for it again whatever their own `foot` is.
  const stageFoot = foot;
  /**
   * The course from a standing road out in the open to the frame by the pick's bearing, beside no road where the bearing's own node is not
   * reached; or null: no start, no way, no lawful line. Off the foot of the last wall first, and where that gives none over all the ground.
   */
  const forked = (pick: MainRoadPick, outline: readonly XY[], again: number): Course | null => (foot === null ? null : forkedBy(pick, outline, foot, again)) ?? forkedBy(pick, outline, null, again);
  const forkedBy = (pick: MainRoadPick, outline: readonly XY[], foot: Uint8Array | null, again: number): Course | null => {
    const ground = foot === null ? outside : outside.map((o, i) => (o === 1 && foot[i] === 0 ? 1 : 0));
    const openGround = openOn(ground);
    const free = starts.filter((s) => (foot === null || foot[s.node] === 0) && !left.has(placeOf(cand[s.from].at)));
    if (free.length === 0) return null;
    const bearing = rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg);
    let ends = rims.filter((v) => v === bearing || beside[v] !== 1);
    let plain: Course | null = null;
    // Where the road runs side by side with a standing one it tries the next node of the frame, `FORK_NEXT_CM` or more from those
    // tried, at up to `OFF_ROADS_MOST` times its cost; where none of them keeps it clear, it stands as it is.
    for (let tried = 0; tried < FORK_ENDS; tried += 1) {
      const to = nearestReached(lattice, free.map((s) => s.node), openGround, ends, bearing);
      if (to === -1) break;
      ends = ends.filter((v) => beside[v] !== 1 && d2(pts[v], pts[to]) >= FORK_NEXT_CM * FORK_NEXT_CM);
      const r = forkTo(pick, outline, free, to, ground, again);
      if (r === null && plain === null) return null;
      if (r === null || (plain !== null && costAlong(lattice, r.nodes) > OFF_ROADS_MOST * costAlong(lattice, plain.nodes))) continue;
      const run = sideRun(r.points, null);
      if (run === null) return r;
      plain ??= r;
    }
    return plain;
  };
  /**
   * A fork's road over `ground` from one of the places `free` to the node `to` of the frame; null: no way or no lawful line. A line that
   * runs along the standing way from its very start is unlawful: that vertex then falls out and the next is searched for, `again` times.
   */
  const forkTo = (pick: MainRoadPick, outline: readonly XY[], free: readonly ForkStart[], to: number, ground: Uint8Array, again: number): Course | null => {
    const { course, labelled } = forkCourse(lattice, free, to, openOn(ground), limit);
    work.n += labelled;
    if (course === null) return null;
    const { nodes, middles } = atEdge(calmed(atEdge(course, 1), ground, -1, -1), 1);
    if (nodes.length < 3) return null;
    // Its vertex is the one its node had before the stage's first road: no road of the same stage is left so.
    const { from } = free.find((s) => s.node === nodes[0]) as ForkStart;
    const r = lined(pick, from, nodes, middles, null, outline);
    if (!('why' in r)) return r;
    const rest = free.filter((s) => s.from !== from);
    return again === 0 || rest.length === 0 ? null : forkTo(pick, outline, rest, to, ground, again - 1);
  };
  /** The nodes of `within` off the foot of a wall, but for those near the pick. */
  const clearOfFoot = (foot: Uint8Array, within: Uint8Array, pick: MainRoadPick): Uint8Array => within.map((v, i) => (v === 1 && (foot[i] === 0 || d2(pts[i], pick.at) < GATE_ROOM_CM * GATE_ROOM_CM) ? 1 : 0));
  /** The course that leaves by the candidate itself, or why it has none: off the foot where that is a road, and where it is none that can be laid, or shuts its own way in, as if no wall stood. */
  const attempt = (pick: MainRoadPick, outline: readonly XY[], mayEnd: boolean): Course | Miss => {
    const r = attemptBy(pick, outline, foot, mayEnd);
    return foot !== null && 'why' in r && (r.why === 'invalid' || (pick.outside && r.why === 'inner')) ? attemptBy(pick, outline, null, mayEnd) : r;
  };
  const attemptBy = (pick: MainRoadPick, outline: readonly XY[], foot: Uint8Array | null, mayEnd: boolean): Course | Miss => {
    const offFoot = (within: Uint8Array): Uint8Array | null => (foot === null ? null : clearOfFoot(foot, within, pick));
    const leaves = pick.outside ? outsideSourceOf : sourceOf;
    // A walled stage's road asks for the vertices one of its stage has left too: where it would take one, it is laid once more
    // off them, and has no place where the vertex it then finds stands nearer to one than two main roads may.
    const all = [...leaves].map(([node]) => node).sort((a, b) => a - b);
    const sources = all.filter((node) => !left.has(placeOf(cand[leaves.get(node) as number].at)));
    if (sources.length === 0) return { why: 'no_source' };
    const [u, v] = pick.edge;
    // A pick asked once more makes the same searches again: what they came to has been told.
    const told: RouteRung[] = mayEnd ? [] : state.report.rungs;
    const search = (from: readonly number[], to: readonly number[], within: Uint8Array, tag: string, rungs = told): number[] | null => {
      const r = routeLadder(rg, from, to, { class: 'primary', radiusCm: radius, searchBandCm: band, route: `s5b:${String(k)}/${String(pick.ordinal)}/${tag}`, mask: within, nodeLimit: limit, excludedDecks }, rungs, work);
      return r.ok && r.value !== null ? [...r.value.nodes] : null;
    };
    /** A search off the foot of the wall: null where it finds nothing, and then nothing of it is told, for the search over all of `within` follows. */
    const clear = (from: readonly number[], to: readonly number[], within: Uint8Array | null, tag: string): number[] | null => {
      if (within === null || from.length === 0) return null;
      const rungs: RouteRung[] = [];
      const r = search(from, to, within, tag, rungs);
      if (r !== null) told.push(...rungs);
      return r;
    };
    /** Those of a road's sources that do not lie in the foot. */
    const offSources = (from: readonly number[]): number[] => (foot === null ? [] : from.filter((w) => foot[w] === 0));
    // Outward at the radial bearing, else to the nearest frame (S3 (5)'s least-cost outward direction): off the foot first, and what
    // is laid again of such a course keeps off it too.
    const rim = rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg);
    let plain: number[] | null = null;
    const outward = (before: number): Part | null => {
      const off = offFoot(outside);
      const free = clear([v], [rim], off, 'out') ?? clear([v], rims, off, 'out-frame');
      plain = free ?? search([v], [rim], outside, 'out') ?? search([v], rims, outside, 'out-frame');
      return plain === null ? null : atEdge(calmed(atEdge({ nodes: plain, middles: [] }, WAY_SPAN_NODES), free === null || off === null ? outside : off, before, -1), WAY_SPAN_NODES);
    };
    // The way out again, off the ground beside the roads that stand and to the node of the frame beside none that lies nearest to
    // its bearing; null where `ground` has none, or where it costs over `OFF_ROADS_MOST` times the first.
    const offRoads = (before: number, ground: Uint8Array, clear: Uint8Array): Part | null => {
      const near = new Uint8Array(pts.length);
      markBeside(lattice, near, [v]);
      const factor = openOn(ground, clear, near);
      const to = nearestReached(lattice, [v], factor, rims.filter((w) => beside[w] !== 1), rim);
      if (to === -1 || plain === null) return null;
      const { course, labelled } = forkCourse(lattice, [{ node: v, price: 0 }], to, factor, limit);
      work.n += labelled;
      if (course === null || costAlong(lattice, course.nodes) > OFF_ROADS_MOST * costAlong(lattice, plain)) return null;
      return atEdge(calmed(atEdge(course, WAY_SPAN_NODES), ground, before, -1), WAY_SPAN_NODES);
    };
    let inner: Part;
    let outer: Part | null;
    if (pick.outside) {
      // The way to the frame first, as it will lie, then the way to its first node off all its others: the road does not meet itself.
      outer = outward(-1);
      if (outer === null && !mayEnd) return { why: 'outer' };
      const off = Uint8Array.from(outside);
      for (const w of outer?.nodes ?? []) off[w] = 0;
      off[v] = 1;
      const from = sources.filter((w) => off[w] === 1);
      const free = offFoot(off);
      const clearIn = clear(offSources(from), [v], free, 'in');
      const found = clearIn ?? search(from, [v], off, 'in');
      if (found === null) return { why: 'inner' };
      inner = calmed({ nodes: found, middles: [] }, clearIn === null || free === null ? off : free, -1, outer?.nodes[1] ?? -1);
    } else {
      // A walled stage's road reaches its gate square to the boundary: its last `APPROACH_NODES` steps run straight in
      // from the destination's inside node, each the most inward open neighbour in the ring (C-0244), so the wall,
      // which departs from the boundary by up to its band, crosses the road once, at its gate.
      const approach = walled ? approachOf(u, pick.at) : [u];
      const innerMask = approach.length > 1 ? Uint8Array.from(mask) : mask;
      for (let i = 0; i + 1 < approach.length; i += 1) innerMask[approach[i]] = 0;
      const end = [approach[approach.length - 1]];
      const free = walled ? offFoot(innerMask) : null;
      let clearIn = clear(offSources(walled ? all : sources), end, free, 'in');
      let found = clearIn ?? search(walled ? all : sources, end, innerMask, 'in');
      if (found !== null && left.has(placeOf(cand[leaves.get(found[0]) as number].at))) {
        clearIn = clear(offSources(sources), end, free, 'in');
        found = clearIn ?? search(sources, end, innerMask, 'in');
        const q = found === null ? null : cand[leaves.get(found[0]) as number].at;
        if (q !== null && out.some((x) => d2(x.from.at, q) < nearCm * nearCm)) return { why: 'no_source' };
      }
      if (found === null) return { why: 'inner' };
      // The straight steps stay: only the way up to them is laid again.
      const straight = approach.slice(0, -1).reverse();
      const way = calmed({ nodes: found, middles: [] }, clearIn === null || free === null ? innerMask : free, -1, straight[0] ?? v);
      inner = { ...way, nodes: [...way.nodes, ...straight] };
      outer = outward(u);
    }
    const from = leaves.get(inner.nodes[0]) as number;
    // A part laid anew begins on the pick's outside node, on which the way in of a road that stays outside ends.
    const along = (o: Part, stop: number | null): Course | Miss => lined(pick, from, [...inner.nodes, ...(o.nodes[0] === inner.nodes[inner.nodes.length - 1] ? o.nodes.slice(1) : o.nodes)], [...inner.middles, ...o.middles], inner.nodes.length, outline, stop);
    const own: Course | Miss = outer === null ? { why: 'outer' } : along(outer, null);
    const run = 'why' in own ? null : sideRun(own.points, pick);
    if ('why' in own ? !mayEnd : run === null) return own;
    // It has no way of its own, or runs side by side with another road. Off the foot of the wall first, then over all the ground, the
    // foot as dear there as the ground beside a road: a walled stage's road takes other ground, and where there is none any road ends
    // on one that stands. Where it can do neither, of the ways laid the one stands that runs so for less.
    let best = own;
    let least = run?.cm ?? Infinity;
    const before = pick.outside ? -1 : u;
    // The way in of a road that stays outside lies on that ground too: the road does not come back to it.
    const land = pick.outside ? Uint8Array.from(outside) : outside;
    if (pick.outside) for (const w of inner.nodes) if (w !== v) land[w] = 0;
    const offTheFoot = stageFoot === null ? land : clearOfFoot(stageFoot, land, pick);
    for (const ground of stageFoot === null ? [land] : [offTheFoot, land]) {
      const other = walled && run !== null ? offRoads(before, ground, offTheFoot) : null;
      const off: Course | Miss = other === null ? { why: 'outer' } : along(other, null);
      const still = 'why' in off ? null : sideRun(off.points, pick);
      if (!('why' in off) && still === null) return off;
      const ended = joined(pick, before, along, run, ground, offTheFoot);
      if (ended !== null) return ended;
      if (still !== null && still.cm < least) [best, least] = [off, still.cm];
    }
    return best;
  };
  /** How a road's line runs side by side with the main roads that stand, beyond the edge: from its pick's place on, or all of it where it never enters the stage. */
  const sideRun = (points: readonly LatticePoint[], pick: MainRoadPick | null, stop: XY | null = null): SideRun | null => {
    const at = pick === null || pick.outside ? 0 : Math.max(0, points.findIndex((p) => same(p, pick.at)));
    return sideRunOf(points, at, mainSegs, stop === null ? [points[0]] : [points[0], stop]);
  };
  /** Per vertex a road may end at (an index of `cand`): a main road's, far enough beyond the edge, from every gate and from every junction. */
  const mayStop = (i: number, pick: MainRoadPick): boolean => {
    const { way, at } = cand[i];
    if (!(main.has(way) || out.some((x) => x.wayId === way)) || insideRing(boundary.set.outline, at)) return false;
    if (distToRing(at, boundary.set.outline) < FORK_OUT_CM || [...met, ...out.flatMap((x) => [x.points[0], x.points[x.points.length - 1]])].some((q) => d2(q, at) < mergeCm * mergeCm)) return false;
    return [pick.at, ...crossings.map((c) => c.at), ...out.filter((x) => !x.forked).map((x) => x.pick.at)].every((q) => d2(q, at) > apart2);
  };
  /**
   * The road that ends on a main road that stands: laid anew, the least-cost way over `ground` from its place on the edge to the first
   * vertex that admits it (`mayStop`) and is met at the graph's least angle or more. The vertices in the order its own way comes beside
   * them (`run`), or, where it has none, the cheapest to reach first (ties: the nearer, then the list's order). The first whose road
   * runs side by side with none is taken; else, of the first `STOP_TRIES` laid, the one whose road does so for least, and for less than
   * its own way. Null: no vertex admits it.
   */
  const joined = (pick: MainRoadPick, before: number, along: (o: Part, stop: number) => Course | Miss, run: SideRun | null, ground: Uint8Array, clear: Uint8Array): Course | null => {
    const v = pick.edge[1];
    const tree = courseTree(lattice, v, openOn(ground, clear), limit);
    work.n += tree.labelled;
    const doors = cand.flatMap((c, i) => {
      if (!mayStop(i, pick)) return [];
      const [cx, cy] = grid.cellOf(c.at.x, c.at.y);
      const nodes: number[] = [];
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) for (const w of grid.buckets.get((cy + dy) * grid.cols + (cx + dx)) ?? []) if (tree.cost[w] < Infinity && w !== v && d2(pts[w], c.at) <= lattice.spacingCm * lattice.spacingCm) nodes.push(w);
      if (nodes.length === 0) return [];
      nodes.sort((a, b) => tree.cost[a] - tree.cost[b] || a - b);
      const rank = run === null ? tree.cost[nodes[0]] : run.at.findIndex((p) => d2(p, c.at) <= SIDE_CM * SIDE_CM);
      return rank === -1 ? [] : [{ i, nodes, rank, d: d2(run === null ? pts[nodes[0]] : run.at[rank], c.at) }];
    });
    doors.sort((a, b) => a.rank - b.rank || a.d - b.d || a.i - b.i);
    /** Does a road that comes to the vertex `z` from `q` meet every side of the main roads there at the graph's least angle or more? */
    const wide = (q: XY, z: XY): boolean => mainSegs.every((s) => (!same(s[0], z) && !same(s[1], z)) || angleBetweenCdeg({ x: q.x - z.x, y: q.y - z.y }, same(s[0], z) ? { x: s[1].x - z.x, y: s[1].y - z.y } : { x: s[0].x - z.x, y: s[0].y - z.y }) >= leastCdeg);
    let tries = 0;
    let best: Course | null = null;
    let least = run?.cm ?? Infinity;
    for (const { i, nodes } of doors) {
      for (const w of nodes) {
        const raw = tree.to(w);
        if (raw.nodes.length < WAY_SPAN_NODES + 1 || !wide(pts[raw.nodes[raw.nodes.length - 2]], cand[i].at)) continue;
        if (tries === STOP_TRIES) return best;
        tries += 1;
        const r = along(calmed(raw, ground, before, -1), i);
        if ('why' in r || !wide(r.points[r.points.length - 2], cand[i].at)) continue;
        const beside = sideRun(r.points, pick, cand[i].at);
        if (beside === null) return r;
        if (beside.cm < least) [best, least] = [r, beside.cm];
      }
    }
    return best;
  };
  /**
   * The road along a course, from the candidate vertex `leaves`, as its smoothest lawful line, or its faults. `cut`: how many
   * nodes stand before the pick's place, whose corridor is held; null for a forked road, which does not pass it. `stop`: the
   * candidate vertex it ends on, in place of the course's last node; null for a road that runs to the frame.
   */
  const lined = (pick: MainRoadPick, leaves: number, nodes: readonly number[], middles: readonly number[], cut: number | null, outline: readonly XY[], stop: number | null = null): Course | Miss => {
    const from = cand[leaves];
    const crosses = cut !== null && !pick.outside;
    const heldAt = (i: number): boolean => cut !== null && (i < cut ? cut - 1 - i : i - cut) < WAY_SPAN_NODES;
    // No lattice point is moved: the line takes the middle of a long step in its middle node's place, but where another road
    // stands on that node or it stands beside the edge the road crosses.
    const at = laidPoints(lattice, nodes, trueMiddles(lattice, nodes, middles).filter((w) => !stoodOn.has(w) && !(crosses && heldAt(nodes.indexOf(w)))));
    // The polyline: the way vertex in place of the course's first node (the node beside it), the rest of the inner
    // course, the destination, the outer course, the frame.
    const line: LatticePoint[] = [from.at];
    const held: boolean[] = [true];
    const lone = cut === 1;
    for (let i = 0; i < nodes.length; i += 1) {
      // The destination: the contour vertex between the two courses; of a road that stays outside, the inner course's last node.
      if (i === cut && crosses) {
        line.push(pick.at);
        held.push(true);
      }
      if (i === 0 && !lone) continue;
      line.push(latticeAt(at[i].x, at[i].y));
      held.push(heldAt(i));
    }
    const last = line[line.length - 1];
    const prev = line[line.length - 2];
    // The frame's point as S4 takes it (c-03 S7): straight on where that is near, else on the side nearest to the node.
    const end = stop !== null ? undefined : frameEnds(prev, last, site.frameRing, lattice.spacingCm).find((e) => !lattice.costs.water.faces.some((r) => segmentMeetsRing(r, last, e.at)));
    if (end?.beyond === true) {
      line.push(end.at);
      held.push(true);
    } else if (end !== undefined) line[line.length - 1] = end.at;
    // On a standing road its vertex in place of the course's last node, as at the start.
    if (stop !== null) line[line.length - 1] = cand[stop].at;
    // Consecutive duplicates dropped (the junction vertex may stand on its node).
    const lat0: LatticePoint[] = [];
    const held0: boolean[] = [];
    line.forEach((p, i) => {
      if (lat0.length > 0 && same(lat0[lat0.length - 1], p)) return;
      lat0.push(p);
      held0.push(held[i]);
    });
    const sm = simplifyChain(lat0, held0, { minSegmentCm: lattice.spacingCm, obstacles: obstacleRings });
    const fin = finishChain(sm, { chaikinPasses, minRadiusCm: minRadius });
    // The lattice course's last resort: the course's first node kept after the way vertex (its first step then the
    // short one beside the way).
    const lat1 = !lone && !same(from.at, pts[nodes[0]]) ? [lat0[0], pts[nodes[0]], ...lat0.slice(1)] : lat0;
    const ways = [...standing, ...out.flatMap((x) => segsOf(x.points, false))];
    const chosen = smoothestLawful([fin.points, sm.points, lat0, lat1], from.at, meets(walled, cut === null, pick), obstacles, ways, outline, stop === null ? null : cand[stop].at);
    if (chosen.points === null) return { why: 'invalid', faults: chosen.faults };
    return { pick, forked: cut === null, nodes, points: chosen.points.slice(), level: chosen.level, from, to: stop === null ? null : cand[stop], wayId: `way:${String(wayN + out.length)}`, redraw: 0 };
  };
  // What the outline keeps as vertices, and the outline with them: a road that stays outside leaves at no contour vertex.
  // A walled stage keeps every destination from the start, an unwalled one those its roads leave by.
  const pins: LatticePoint[] = walled ? picks.map((p) => p.at) : [];
  let outline: readonly XY[] = boundary.set.outline;
  const edgeOpenNow = (u: number, v: number): boolean => {
    for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * u + d] === v) return lattice.slot[6 * u + d] !== -1 && weights[lattice.slot[6 * u + d]] < Infinity;
    return false;
  };
  const apartCm = site.tables.table('walls').num('gateLaw', 'apartM') * 100;
  const apart2 = apartCm * apartCm;
  const step2 = REDRAW_STEPS * REDRAW_STEPS * lattice.spacingCm * lattice.spacingCm;
  picks.forEach((pick, i) => {
    const bearings = [...crossings, ...out.map((x) => x.pick), ...picks.slice(i + 1)].map((x) => x.bearingCdeg);
    const gates = walled ? [...crossings.map((c) => c.at), ...out.map((x) => x.pick.at)] : [];
    const failed: XY[] = [];
    let miss: Miss | null = null;
    let twin = false;
    /** One candidate of the list: laid, routed and failed, or passed over. */
    const take = (a: number, mayEnd: boolean): 'laid' | 'failed' | 'passed' => {
      const c = pick.alternatives[a];
      if (gates.some((q) => d2(q, c.at) <= apart2)) {
        twin = true;
        return 'passed';
      }
      const here = { ...pick, ...c };
      let r: Course | Miss | null = forked(here, outline, mayEnd ? FORK_STARTS : 0);
      const forks = r !== null;
      const shut = !c.outside && !edgeOpenNow(c.edge[0], c.edge[1]);
      if (!forks && shut && starts.length === 0) return 'passed';
      const pinned = forks || c.outside || (walled && a === 0);
      const now = pinned || shut ? outline : outlineOf([...pins, c.at]);
      if (r === null) {
        // A vertex more turns the outline about it: the roads laid already must meet it as they may.
        const stands = pinned || out.every((x) => keepsOutline(x.points, meets(walled, x.forked, x.pick), now));
        // By a pick on closed ground, at the foot of the wall, a road would come back to the wall and pass it at no gate.
        r = shut || (c.outside && starts.length > 0) ? { why: 'invalid', faults: ['way'] } : stands ? attempt(here, now, mayEnd) : { why: 'invalid', faults: ['outline'] };
      }
      if ('why' in r) {
        miss ??= r;
        failed.push(c.at);
        return 'failed';
      }
      if (!pinned) pins.push(c.at);
      outline = now;
      const course: Course = { ...r, redraw: a };
      out.push(course);
      blockEdges(weights, lattice, grid, segsOf(course.points, false));
      for (const w of course.nodes) stoodOn.add(w);
      left.add(placeOf(course.from.at));
      if (course.to !== null) left.add(placeOf(course.to.at));
      mainSegs.push(...segsOf(course.points, false));
      markBeside(lattice, beside, walled ? course.nodes.filter((w) => outside[w] === 1) : course.nodes);
      // The road stands for the later picks: its vertices (but its two junctions) are candidate junctions.
      const at = cand.length;
      for (let q = 1; q + 1 < course.points.length; q += 1) if (clearOf(course.points[q])) cand.push({ way: course.wayId, at: course.points[q] });
      addSources(at);
      return 'laid';
    };
    // F-ROUTE's `unserved` for a destination only after its re-draws (as §4.2 S3 (7) re-draws a gate pick; C-0244).
    // First for a way of its own to the map's edge; where none of them has one, once more for a road it may end on.
    let laid = false;
    for (const mayEnd of [false, true]) {
      if (laid) break;
      failed.length = 0;
      laid = take(0, mayEnd) === 'laid';
      for (const nearer of walled ? [false, true] : [false]) {
        let redraws = 0;
        for (let a = 1; a < pick.alternatives.length && redraws < GATE_REDRAWS && !laid; a += 1) {
          const c = pick.alternatives[a];
          if (keepsFloor(c.bearingCdeg, bearings, n) === nearer || failed.some((q) => d2(q, c.at) < step2)) continue;
          const r = take(a, mayEnd);
          if (r !== 'passed') redraws += 1;
          laid = r === 'laid';
        }
      }
    }
    if (!laid) unserved.push({ stage: k, pick: pick.ordinal, ...(miss ?? (twin ? { why: 'twin' } : { why: 'invalid', faults: ['way'] })) });
  });
  state.report.work['route.nodes'] += work.n;
  return { courses: out, pins };
}

/** How a road of a stage may meet the stage's outline. */
function meets(walled: boolean, forked: boolean, pick: MainRoadPick): RoadDest {
  return forked ? 'nowhere' : walled ? pick.at : null;
}

/** A road keeps this far off the line of a wall: the wall's band of 40 m and a snap (cm); but within so much of its gate. */
const FOOT_CM = 4_500;
const GATE_ROOM_CM = 8_000;

/** 1 on the nodes nearer than `FOOT_CM` to the closed line; null for none. */
function footOf(lattice: Lattice, grid: NodeGrid, line: readonly XY[] | null): Uint8Array | null {
  if (line === null) return null;
  const out = new Uint8Array(lattice.points.length);
  line.forEach((a, i) => {
    const b = line[i + 1 === line.length ? 0 : i + 1];
    const [x0, y0] = grid.cellOf(Math.min(a.x, b.x) - FOOT_CM, Math.min(a.y, b.y) - FOOT_CM);
    const [x1, y1] = grid.cellOf(Math.max(a.x, b.x) + FOOT_CM, Math.max(a.y, b.y) + FOOT_CM);
    // Over the grid's side borders a key names a cell of the next row: the distance decides.
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) for (const n of grid.buckets.get(y * grid.cols + x) ?? []) if (out[n] === 0 && distToSegment2(lattice.points[n], a, b) < FOOT_CM * FOOT_CM) out[n] = 1;
  });
  return out;
}

/** A re-draw stands at least so many lattice steps from every candidate of its pick that was routed and failed. */
const REDRAW_STEPS = 4;

/** Why a candidate has no course: `Unserved` without its place. */
type Miss = Omit<Unserved, 'stage' | 'pick'>;

/** The lattice steps a walled stage's road runs straight in from its gate (2 × 25 m: beyond the wall's 40 m band). */
export const APPROACH_NODES = 2;

/** The S5b batch's work limit (§5.1 (5)): the insert counters' laws over the batch, S5's scope. */
export function s5bWorkLimit(vertices: number, faces: number): number {
  const t = loadWorkLimits();
  let sum = 0;
  for (const c of S4_COUNTERS) sum += workLimitOf(t.law(c), { kind: 'stage', stage: STAGES.S5 }, { vertices, faces });
  return sum;
}

/**
 * S5b's L1 batch (§4.1's S5 row: "S5b L1: the main roads"): one declared batch, one mandatory `insertChain` per road
 * carrying its way's `way` row, the junction it leaves (`T`, on the standing way's vertex) and its other end (`end` at the
 * frame, `T` on a standing main road's vertex) each a ('junction', id, 0) row.
 */
function commitRoads(state: GrowthState, k: number, kept: readonly Course[]): KernelResult<MainRoad[]> {
  const slice = state.slice;
  const site = slice.site;
  if (kept.length === 0) return ok([]);
  const width = widthBandCm(site.tables, 'primary', site.rung)[0];
  let jN = 0;
  for (const j of state.junctions) jN = Math.max(jN, idNumber(j.id, 'junction:') + 1);
  const town = lineageHash(TOWN_ROOT);
  const ops: KernelOp[] = [];
  const roads: MainRoad[] = [];
  let vertices = 0;
  kept.forEach((x, i) => {
    const wayId = x.wayId;
    const jFrom = `junction:${String(jN + 2 * i)}`;
    const jEnd = `junction:${String(jN + 2 * i + 1)}`;
    const pts = x.points;
    vertices += pts.length;
    const knots = [
      { index: 0, role: 'junction', ordinal: 0, entity: jFrom },
      { index: pts.length - 1, role: 'junction', ordinal: 0, entity: jEnd },
    ];
    const pinned: number[] = [0, pts.length - 1];
    const di = x.forked ? -1 : pts.findIndex((p) => same(p, x.pick.at));
    if (di > 0 && di < pts.length - 1) pinned.push(di);
    const lineage = lineageHash({ arena: state.key, unit: town, stage: STAGES.S5 as StageId, epoch: 0, index: idNumber(wayId, 'way:'), reroll: 0 });
    ops.push(kernelOp('insertChain', lineage, 0, (o) => state.kernel.geom.insertChain(o, pts, [{ role: 'way', entity: wayId }], 'mandatory', { knots, pinned })));
    const end = pts[pts.length - 1];
    // Its bearing is read from where it leaves the stage; a forked road's, from where it starts.
    const out = x.forked ? pts[0] : x.pick.at;
    const way: Way = {
      id: wayId,
      class: 'primary',
      spine: { role: 'way', entity: wayId },
      width: width as Cm,
      from: { kind: 'junction', id: jFrom },
      to: x.to === null ? { kind: 'bearing', bearingCdeg: bearingCdeg(end.x - out.x, end.y - out.y) as Cdeg } : { kind: 'junction', id: jEnd },
      growthStage: k,
      epoch: 0,
      provisional: false,
      lifecycle: generated(0),
    };
    roads.push({ way, stage: k, pick: x.pick, forked: x.forked, nodes: x.nodes, points: pts, from: { way: x.from.way, junction: jFrom, at: x.from.at }, end: jEnd, ...(x.to === null ? {} : { to: { way: x.to.way, at: x.to.at } }), level: x.level });
  });
  const committed = state.kernel.tx({
    key: state.key,
    level: 1,
    ops,
    expect: [],
    onFail: 'reject',
    batch: { kind: 'stage', stage: STAGES.S5 as StageId },
    stage: STAGES.S5 as StageId,
    rederivesFrom: STAGES.S5 as StageId,
    workLimit: s5bWorkLimit(vertices, 2 * kept.length + 2),
  });
  if (!committed.ok) return err(committed.code, `S5b: stage ${String(k)}'s main roads were refused: ${committed.detail}`);
  // The destination as the arena placed it (the gate the trace pins there reads the vertex itself).
  const p = state.kernel.plat(state.key);
  const placedRoads = roads.map((r) => {
    if (r.forked) return r;
    const res = state.kernel.resolve({ role: 'way', entity: r.way.id }, state.key);
    if (res.view !== 'edges') return r;
    let best: LatticePoint = r.pick.at;
    let bestD = Infinity;
    for (const run of res.runs) {
      for (const h of run) {
        const q = { x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] } as LatticePoint;
        const d = (q.x - r.pick.at.x) * (q.x - r.pick.at.x) + (q.y - r.pick.at.y) * (q.y - r.pick.at.y);
        if (d < bestD) {
          bestD = d;
          best = q;
        }
      }
    }
    return same(best, r.pick.at) ? r : { ...r, pick: { ...r.pick, at: best } };
  });
  for (const r of placedRoads) {
    state.ways.push(r.way);
    const existing = r.from.way;
    state.junctions.push({ id: r.from.junction, vertex: { role: 'junction', entity: r.from.junction, ordinal: 0 }, arms: [existing, r.way.id].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), kind: 'T', lifecycle: generated(0) });
    state.junctions.push({ id: r.end, vertex: { role: 'junction', entity: r.end, ordinal: 0 }, arms: r.to === undefined ? [r.way.id] : [r.to.way, r.way.id].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), kind: r.to === undefined ? 'end' : 'T', lifecycle: generated(0) });
  }
  return ok(placedRoads, committed.warnings);
}

// ---- the stage steps ------------------------------------------------------------------------------------------------------

/** The stream S5b's picks draw from outside the pipeline's runner: the town root's `growth.mainroad` under S5. */
export function mainRoadStream(slice: S3Slice): Stream {
  return createRng().stream(slice.site.townKey, STAGES.S5 as StageId, CONCERNS['growth.mainroad'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
}

/** The stream the land outside the last wall is shared by, outside the pipeline's runner: the town root's `growth.weight` under S5. */
export function weightStream(slice: S3Slice): Stream {
  return createRng().stream(slice.site.townKey, STAGES.S5 as StageId, CONCERNS['growth.weight'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
}

/**
 * The enclosure of stage k − 1 that a walled stage k's boundary holds (§4.4 S5a *Boundary*: "the union keeps the stages
 * nested even where a moat raised T just outside the previous wall"): the previous stage's selection and, where an
 * enceinte stands, every node of the frame's interior inside its line or nearer it than its clearance (`wallClearance`:
 * the outer strip and a primary's half-width) that is water or that T reaches. A wall stands up to a band beyond the edge
 * it was laid about, so the selection alone let the next boundary cross it, and the stage's trace, handed a boundary
 * through its core, could not be laid; and where the wall runs along a river the next edge, holding dry ground alone, cut
 * it in mid-river. T is asked of land only: off a deck it reaches no water node. The selection itself where no node is
 * added.
 */
function heldEnclosure(state: GrowthState): Uint8Array {
  const sel = state.enclosure;
  if (lastWall(state) === null) return sel;
  const clearOf = wallClearance(state);
  const lattice = state.field.lattice;
  const T = state.field.T;
  let held: Uint8Array | null = null;
  for (let u = 0; u < sel.length; u += 1) {
    if (sel[u] === 1 || lattice.interior[u] !== 1 || (lattice.water[u] === 0 && !(T[u] < Infinity))) continue;
    if (clearOf(lattice.points[u])) continue;
    held ??= sel.slice();
    held[u] = 1;
  }
  return held ?? sel;
}

/**
 * The field a walled stage k grows on where a river bounds it (`S3Slice.bankLater`; J896): the least cost from T's sources over
 * the stage's own view of the lattice (`walledView`: the river's edges shut, its far bank and the quay closed, the nodes `held`
 * open), with T's road set and its 1/a as they stand. T itself, over every deck, stays the one field that is re-settled. A
 * held node has the room of its own distance from the bank, the quay not taken off: the stage's line then passes about half way
 * between it and the water, and not within a step of the wall it is held for.
 */
function walledField(state: GrowthState, k: number, bank: Bank, held: Uint8Array): Field {
  const T = state.field;
  const seen = walledView(T.lattice, bank, quayCm(state.slice.site, k, bank.between), held);
  const room = seen.room?.map((r, i) => (held[i] === 1 && r > 0 ? Math.max(r, bank.off[i]) : r));
  const view: Lattice = { ...seen, room };
  const { n, offsets, targets } = view.graph;
  const roads: { nodes: number[] }[] = [];
  for (let u = 0; u < n; u += 1) for (let e = offsets[u]; e < offsets[u + 1]; e += 1) if (T.road[e] === 1 && u < targets[e]) roads.push({ nodes: [u, targets[e]] });
  return fieldT(view, roads, T.a, state.pull === undefined ? {} : { pull: state.pull });
}

/** The last stage takes land at the far end of a bridge at most so long (cm; Q352). */
const TOWN_BEYOND_CM = 30_000;

/**
 * What lies beyond the bounding rivers for long bridges alone (Q352): 1 on the nodes the standing roads' bridges lead to from the
 * plaza, but not those of at most `TOWN_BEYOND_CM`; and the roads whose longer bridges lead there. Null where no node is such.
 */
function beyondLongBridges(state: GrowthState, bank: Bank): { nodes: Uint8Array; roads: LongBridge[] } | null {
  const { lattice, deckOf, decks } = state.rg;
  const { targets, offsets, weights } = lattice.graph;
  const wayOver = new Map(state.ways.flatMap((w) => (w.bridge === undefined ? [] : [[w.bridge, w.id] as const])));
  const lengths = decks.map((d) => (wayOver.has(d.id) ? Math.sqrt(d2(d.a, d.b)) : Infinity));
  const reached = (most: number): Uint8Array => {
    const open = weights.map((w, e) => (bank.shut[e] < Infinity || (deckOf[e] !== -1 && lengths[deckOf[e]] <= most) ? w : Infinity));
    return reach(lattice, open, new Uint8Array(lattice.points.length).fill(1), fieldSources(lattice));
  };
  if (!lengths.some((cm) => cm > TOWN_BEYOND_CM && cm < Infinity)) return null;
  const near = reached(TOWN_BEYOND_CM);
  const nodes = reached(Number.MAX_VALUE).map((v, i) => (v === 1 && near[i] === 0 && lattice.water[i] === 0 ? 1 : 0));
  // The decks that end there, in the plan's order.
  const ends = new Set<number>();
  for (let u = 0; u < nodes.length; u += 1) {
    if (nodes[u] !== 1) continue;
    for (let e = offsets[u]; e < offsets[u + 1]; e += 1) if (bank.shut[e] === Infinity && lengths[deckOf[e]] > TOWN_BEYOND_CM && lengths[deckOf[e]] < Infinity) ends.add(deckOf[e]);
  }
  if (ends.size === 0) return null;
  return { nodes, roads: [...ends].sort((a, b) => a - b).map((d) => ({ way: wayOver.get(decks[d].id) as Id, bridge: decks[d].id, widthM: quot(Math.round(lengths[d]), 100, 'length', 'a long bridge') })) };
}

/**
 * The nodes of a road between its last one in the enclosure and the first after it that is land (`land`) on another bank than the
 * plaza's, a bounding river's far side; null where the road never leaves the enclosure or comes to no such node.
 */
function nodesOver(state: GrowthState, bank: Bank, nodes: readonly number[], land: (v: number) => boolean): readonly number[] | null {
  let out = -1;
  nodes.forEach((v, i) => {
    if (state.enclosure[v] === 1) out = i;
  });
  const far = out === -1 ? -1 : nodes.findIndex((v, i) => i > out && bank.own[v] !== 1 && land(v));
  return far === -1 ? null : nodes.slice(out + 1, far);
}

/**
 * The lattice an unwalled stage after a wall lays its level set on where a river bounds the walls (`S3Slice.bankLater`; J896): the
 * ground between the last wall and the river is no land, nor is what lies beyond a long bridge alone. The first are the dry nodes of
 * the plaza's bank outside the enclosure that stand nearer the river than that wall's quay and two outer strips, and nearer that
 * wall's line than that. They are CLOSED as a walled stage's quay is: water, with no `room`. Their edges stay open, so that the
 * bridge's road carries the stage over them. They and the bounding rivers count as the lattice's rim, from which the level set fills
 * its pockets: one that holds such a node, as between the wall and a suburb beyond the river, stays out of the stage. But a standing
 * road that leads over to land of the stage keeps its own nodes on the way there, on the quay and over the water: they are neither
 * closed nor rim, so that the town beyond hangs on the town by its bridge (Q367).
 */
function unwalledLattice(state: GrowthState, bank: Bank): { lattice: Lattice; longBridges: LongBridge[] } {
  const { lattice, site } = state.slice;
  let before = state.stages.length;
  while (before > 0 && state.stages[before - 1].wall === null) before -= 1;
  const wall = before === 0 ? null : state.stages[before - 1].wall;
  if (wall === null) return { lattice, longBridges: [] };
  const near = quayCm(site, before, bank.between) + 2 * stripWidths(site.tables.table('walls').row('era.default')).outer;
  const long = beyondLongBridges(state, bank);
  const room = new Float64Array(lattice.points.length).fill(Infinity);
  const water = lattice.water.slice();
  const rim = lattice.rim.slice();
  const over = new Set(standingCourses(state).flatMap(({ nodes }) => nodesOver(state, bank, nodes, (v) => lattice.water[v] === 0 && long?.nodes[v] !== 1) ?? []));
  for (let i = 0; i < room.length; i += 1) {
    if (over.has(i)) continue;
    if (bank.wet[i] === 1) rim[i] = 1;
    if (lattice.water[i] === 1 || state.enclosure[i] === 1) continue;
    const onQuay = bank.own[i] === 1 && bank.off[i] < near && distToRing(lattice.points[i], wall) < near;
    if (!onQuay && long?.nodes[i] !== 1) continue;
    room[i] = 0;
    water[i] = 1;
    rim[i] = 1;
  }
  return { lattice: { ...lattice, water, room, rim }, longBridges: long?.roads ?? [] };
}

/** A piece of the enclosure outside the wall with less land than this stays: the edge and the wall never run on the same cells (cm²). */
const LEAST_UNSERVED_CM2 = 0.5 * HA_CM2;

/**
 * The enclosure an unwalled stage after `wall` starts from (§4.4 S5a): the last selection without its UNSERVED pieces. Where a wall takes
 * the older one's line, the ground between that line and the stage's edge lies outside the wall; held as enclosure it stood in the last
 * stage, though no gate and no road led there. A piece is a connected set of the selection's interior, dry nodes outside `wall`, of
 * `LEAST_UNSERVED_CM2` or more; it is served where the course of a standing main road sets a node on it, however near one passes else,
 * and one that a street stands on stays too, beyond the wall and not beside it within. The land of the others is taken elsewhere, for the threshold asks the same land in all. The
 * very selection where no piece goes.
 */
function servedEnclosure(state: GrowthState, wall: readonly LatticePoint[]): Uint8Array {
  const { lattice } = state.slice;
  const { points, adjacency, interior, water } = lattice;
  const held = state.enclosure;
  const beyond = held.map((v, i) => (v === 1 && interior[i] === 1 && water[i] === 0 && !insideRing(wall, points[i], true) ? 1 : 0));
  const main = mainWays(state);
  const streets = wayLines(state.kernel, state.ways.filter((w) => !main.has(w.id)).map((w) => w.id), state.key).flatMap((l) => l.runs.flatMap((r) => r.points.filter((q) => !insideRing(wall, q, true))));
  const stoodOn = new Set([...standingCourses(state).flatMap((c) => c.nodes), ...nodesNear(lattice, new Uint8Array(points.length).fill(1), streets)]);
  const out = held.slice();
  let gone = false;
  for (let i = 0; i < beyond.length; i += 1) {
    if (beyond[i] !== 1) continue;
    const piece = [i];
    beyond[i] = 0;
    for (const u of piece) {
      for (let d = 0; d < 6; d += 1) {
        const v = adjacency[6 * u + d];
        if (v === -1 || beyond[v] !== 1) continue;
        beyond[v] = 0;
        piece.push(v);
      }
    }
    if (piece.length * lattice.cellAreaCm2 < LEAST_UNSERVED_CM2 || piece.some((u) => stoodOn.has(u))) continue;
    for (const u of piece) out[u] = 0;
    gone = true;
  }
  return gone ? out : held;
}

/**
 * Stage k's boundary (§4.4 S5a). An unwalled stage's: the level set over the previous selection, its water taken by
 * `edgeReachCm`; it lays no trace, and may leave points of the wall before it outside; where the town has a wall it is a ribbon,
 * its land taken over a field of its own from the main roads that stand (`outsideWall`), T untouched. A walled stage's: rounded by the same
 * reach, always over the held enclosure (`heldEnclosure`), so that it keeps its clearance from the wall before it and not
 * only off it. Where a river bounds the later walls (`S3Slice.bankLater`) a walled stage is laid on its own field
 * (`walledField`) and an unwalled one over its own lattice (`unwalledLattice`), a ribbon's field too; where none does, both on T's
 * as it stands. With the held nodes at T = 0, `t_k` and `landCm2` are exact to one cell as before unless the held nodes alone
 * hold more than stages 1 … k ask (then `t_k` is 0 and the land the held set's, over `askedCm2`); the enclosure's land, the
 * land the stage adds and the fold read the previous selection, the held nodes being land the stage adds. `moreCm2`: land
 * asked of a walled stage beside its own.
 */
function heldBoundary(state: GrowthState, k: number, walled: boolean, weight: Stream, moreCm2 = 0): { readonly boundary: StageBoundary; readonly longBridges: LongBridge[]; readonly outside?: OutsideReport } {
  const { bankLater: bank, site } = state.slice;
  const reachCm = edgeReachCm(site);
  if (!walled) {
    const wall = lastWall(state);
    const whole = state.enclosure;
    if (wall !== null) state.enclosure = servedEnclosure(state, wall);
    const { lattice, longBridges } = bank === null ? { lattice: null, longBridges: [] } : unwalledLattice(state, bank);
    const ground = lattice === null ? state.field : { ...state.field, lattice };
    if (wall === null) return { boundary: stageBoundary(ground, k, site.land, { enclosure: state.enclosure, spanReachCm: reachCm }), longBridges };
    const made = outsideWall(state, ground, k, wall, weight);
    // A folded stage lays nothing: the enclosure stays the last stage's own.
    if (made.boundary.folded) state.enclosure = whole;
    return { ...made, longBridges };
  }
  const held = heldEnclosure(state);
  const land = moreCm2 === 0 ? site.land : { stagesHa: site.land.stagesHa.map((ha, i) => (i === k - 1 ? ha + quot(moreCm2, HA_CM2, 'count', 'land in ha') : ha)) };
  const b = stageBoundary(bank === null ? state.field : walledField(state, k, bank, held), k, land, { enclosure: held, roundReachCm: reachCm });
  const enclosureCm2 = landOf(state.field, state.enclosure);
  const addedCm2 = b.landCm2 - enclosureCm2;
  return { boundary: { ...b, enclosureCm2, addedCm2, folded: b.capped && addedCm2 <= 0 }, longBridges: [] };
}

/** The numbers drawn for the roads: the town's fall, then one for each road of the list; the most roads they serve. */
const ROAD_DRAWS = 65;

/**
 * The boundary of the last, unwalled stage outside `wall` (§4.4 S5a), over T on that stage's own `ground`, and how its land was shared out. Three blocks are read off
 * `growth.weight` in turn, each of its full length even where little of it is needed: the roads', the rows', the clusters'.
 *   * THE ROADS (./boundary.ts): those that leave the enclosure, ranked, each with its weight and its reach; the field from them.
 *     Where a river bounds the wall, the first of the order that leads over it to land of the stage stands second at the latest: it
 *     changes places with the second (J897 (1)).
 *   * THE ROWS along the wall (./wallside.ts): the field held at 0 on their nodes, and the level set taken once more for the same
 *     land. No row: the boundary as it was.
 *   * THE CLUSTERS (./clusters.ts): rings beside the outline; the level set taken once more for that much less land.
 * RangeError where more than 64 main roads stand.
 */
function outsideWall(state: GrowthState, ground: Field, k: number, wall: readonly LatticePoint[], weight: Stream): { readonly boundary: StageBoundary; readonly outside: OutsideReport } {
  const site = state.slice.site;
  const { lattice } = ground;
  const { enclosure, kernel } = state;
  const block = (n: number): number[] => Array.from({ length: n }, () => weight.float01());
  const [roadDraw, rowDraw, clusterDraw] = [block(ROAD_DRAWS), block(ROW_DRAWS), block(CLUSTER_DRAWS)];
  const cells = site.tables.table('walls');
  const cm = (cell: string): readonly [number, number] => {
    const [lo, hi] = cells.pair('gateLaw', cell);
    return [lo * 100, hi * 100];
  };
  const cm2 = (cell: string): readonly [number, number] => {
    const [lo, hi] = cells.pair('gateLaw', cell);
    return [lo * HA_CM2, hi * HA_CM2];
  };
  // The roads that leave, ranked and weighed.
  const courses = standingCourses(state);
  if (courses.length >= ROAD_DRAWS) throw new RangeError(`S5a: ${String(courses.length)} main roads stand before stage ${String(k)}, more than ${String(ROAD_DRAWS - 1)}`);
  const sources = roadSources(enclosure, courses);
  const order = roadOrder([...new Set(sources.values())], state.outward.length, roadDraw.slice(1));
  const { bankLater: bank } = state.slice;
  const over = bank === null ? -1 : order.findIndex((i) => nodesOver(state, bank, courses[i].nodes, (v) => lattice.water[v] === 0) !== null);
  if (over > 1) [order[1], order[over]] = [order[over], order[1]];
  const fall = even(cells.pair('gateLaw', 'outsideFall'), roadDraw[0]);
  let askedCm2 = -landOf(ground, enclosure);
  for (const ha of site.land.stagesHa.slice(0, k)) askedCm2 += ha * HA_CM2;
  const byRank = roadWeights(order.length, fall, askedCm2, cells.num('gateLaw', 'outsideLeastHa') * HA_CM2);
  const reach = cm('suburbReachM');
  const weights = courses.map(() => 0);
  const reaches = courses.map(() => 0);
  order.forEach((i, rank) => {
    weights[i] = byRank[rank];
    if (byRank[rank] > 0) reaches[i] = suburbReach(byRank[rank], reach);
  });
  const field = ribbonField(ground, enclosure, courses, stageA(site, k - 1), weights, reaches);
  const asked = { enclosure, spanReachCm: edgeReachCm(site) };
  let boundary: StageBoundary = { ...stageBoundary(field, k, site.land, asked), ribbon: true };
  let rows: RowsReport = { chance: even(cells.pair('gateLaw', 'lotsChance'), rowDraw[0]), stretches: [], rows: [] };
  let clusters: ClustersReport = { wanted: 0, clusters: [], fell: [] };
  let held: readonly number[] = [];
  if (!boundary.folded) {
    const main = mainWays(state);
    const ways = wayLines(kernel, state.ways.filter((w) => main.has(w.id)).map((w) => w.id), state.key);
    // The lane's middle runs a hand's breadth clear of the wall's outer strip.
    const faceCm = stripWidths(cells.row('era.default')).outer + site.tables.table('ways').pair('lane', `widthM.${site.rung}`)[0] * 50 + 10;
    const along = wallRows({ lattice, wall, faceCm, enclosure, outline: boundary.set.outline, askedCm2, ways, courses, cells: { chance: cells.pair('gateLaw', 'lotsChance'), lengthCm: cm('lotsLengthM'), depthCm: cm('lotsDepthM'), share: cells.num('gateLaw', 'lotsShare') }, draw: rowDraw });
    rows = { chance: along.chance, stretches: along.stretches, rows: along.rows };
    held = along.nodes;
    let source = field;
    if (held.length > 0) {
      const T = field.T.slice();
      for (const u of held) T[u] = 0;
      source = { ...field, T };
      boundary = { ...stageBoundary(source, k, site.land, asked), ribbon: true };
    }
    clusters = looseClusters({
      kernel, lattice, wall, outline: boundary.set.outline, lanes: along.lanes, askedCm2, ways, courses,
      cells: { everyCm2: cells.num('gateLaw', 'looseEveryHa') * HA_CM2, count: cells.pair('gateLaw', 'looseCount'), sizeCm2: cm2('looseSizeHa'), largeCm2: cm2('looseLargeHa'), largeShare: cells.num('gateLaw', 'looseLargeShare'), gapCm: cm('looseGapM'), share: cells.num('gateLaw', 'looseShare') },
      draw: clusterDraw,
    });
    let lessCm2 = 0;
    for (const c of clusters.clusters) lessCm2 += c.landCm2;
    if (lessCm2 > 0) boundary = { ...stageBoundary(source, k, site.land, { ...asked, lessCm2 }), ribbon: true };
    boundary = withClusters(boundary, along.lanes, clusters.clusters);
  }
  // Each road's land, and how far from its gate it lies.
  const first = new Map<number, number>();
  for (const [v, i] of sources) if (!first.has(i)) first.set(i, v);
  const row = new Set(held);
  const nodes = courses.map(() => 0);
  const farthest = courses.map(() => 0);
  field.from.forEach((i, u) => {
    if (i < 0 || boundary.set.selected[u] !== 1 || lattice.interior[u] !== 1 || lattice.water[u] !== 0 || row.has(u)) return;
    nodes[i] += 1;
    farthest[i] = Math.max(farthest[i], d2(lattice.points[u], lattice.points[first.get(i) as number]));
  });
  const roads = order.map((i, rank): OutsideRoad => ({ place: i, rank, weight: weights[i], landHa: quot(nodes[i] * lattice.cellAreaCm2, HA_CM2, 'area', 'land in ha'), reachCm: reaches[i], farthestCm: Math.sqrt(farthest[i]) }));
  return { boundary, outside: { fall, roads, rows, clusters } };
}

/** A third edge is asked for where the second holds more inside the wall than was asked by over this share of it (J897 (1)). */
const ASKED_AGAIN_OFF = 0.03;

/** No destination is offered so near the ends of a stretch where the two walls will be one (cm). */
const SHARED_ENDS_CM = 6_000;

/** An edge of a walled stage read against the wall before it: what was asked for beside the stage's own land, and the land of it that lies outside the wall to be. */
interface EdgeRead {
  readonly boundary: StageBoundary;
  readonly near: NearReading | null;
  readonly addedCm2: number;
  readonly outsideCm2: number;
}

/**
 * Where walled stage k's edge will be the older wall's own line (`readNear`), before any road of the stage is laid, and the edge itself.
 * The land between such a stretch and the older wall lies outside the stage's enceinte (`outsideCm2`), so it is asked for once more
 * elsewhere: the edge is solved again for that much more land (`addedCm2`, counted as the threshold counts it: the interior, dry,
 * selected nodes outside the enclosure) and read again. The larger edge may come clear of the older wall, or in fewer places near it,
 * and holds then what was added too: where the first holds too little and the second over `ASKED_AGAIN_OFF` too much, a third is asked
 * for half as much more, and there is no fourth. Of the edges made, the one that holds nearest to what was asked stands, the earlier of two as near.
 */
function readShared(state: GrowthState, k: number, first: StageBoundary, weight: Stream): EdgeRead {
  const older = first.folded ? null : olderWall(state);
  if (older === null) return { boundary: first, near: null, addedCm2: 0, outsideCm2: 0 };
  const read = (boundary: StageBoundary, addedCm2: number): EdgeRead => {
    const near = readNear(boundary.set.outline, older.line, wallsApartCm(state.slice.site), older.mains);
    const { points } = state.slice.lattice;
    const outsideCm2 = near.stretches.length === 0 ? 0 : landOf(boundary.field, boundary.set.selected.map((v, i) => (v === 1 && state.enclosure[i] === 0 && near.between(points[i]) ? 1 : 0)));
    return { boundary, near, addedCm2, outsideCm2 };
  };
  const more = (cm2: number): EdgeRead => read(heldBoundary(state, k, true, weight, cm2).boundary, cm2);
  const asked = first.askedCm2;
  const holds = (e: EdgeRead): number => e.boundary.landCm2 - e.outsideCm2;
  const one = read(first, 0);
  if (one.outsideCm2 === 0) return one;
  const edges = [one, more(one.outsideCm2)];
  if (holds(one) < asked && holds(edges[1]) - asked > asked * ASKED_AGAIN_OFF) edges.push(more(one.outsideCm2 * 0.5));
  const off = (e: EdgeRead): number => Math.abs(holds(e) - asked);
  return edges.reduce((m, e) => (off(e) < off(m) ? e : m));
}

/**
 * S5a's boundary and S5b for stage k ≥ 2 (see the header): the stage's record appended to `state` (its boundary with the
 * destinations kept, its crossings, picks, roads and the unserved), T re-settled by the new roads. A folded stage is
 * recorded with its quota moved to the last stage with land. Refused with the kernel's code when S5b's batch is. `stream` is the
 * picks'; `weight` the one a ribbon's land is shared out by, read by such a stage alone. A loose cluster that one of the stage's new
 * roads passes or whose lane it meets goes, and no other land is taken for it.
 */
export function mainRoadsStep(state: GrowthState, k: number, stream: Stream, weight: Stream = weightStream(state.slice)): KernelResult<GrowthStage> {
  const site = state.slice.site;
  const K = site.land.stagesHa.length;
  if (!(Number.isInteger(k) && k >= 2 && k <= K)) throw new RangeError(`mainRoadsStep: k is a stage 2 … ${String(K)}, got ${String(k)}`);
  if (state.stages.length !== k - 1) throw new RangeError(`mainRoadsStep: stage ${String(k)} follows stage ${String(state.stages.length)}`);
  const walled = stageWalled(site, k);
  const { boundary: first, longBridges, outside } = heldBoundary(state, k, walled, weight);
  const { boundary: b0, near, addedCm2, outsideCm2 } = walled ? readShared(state, k, first, weight) : { boundary: first, near: null, addedCm2: 0, outsideCm2: 0 };
  const rec: GrowthStage = {
    k,
    regime: site.land.regimes[k - 1],
    walled,
    boundary: b0,
    foldedInto: null,
    count: { n: 0, measure: 0, walled, rule: walled ? 'gateLaw' : 'spacing' },
    crossings: [],
    picks: [],
    redraws: 0,
    short: 0,
    roads: [],
    unserved: [],
    lowered: 0,
    ...(longBridges.length === 0 ? {} : { longBridges }),
    ...(near === null || (near.stretches.length === 0 && near.waists.length === 0 && !near.all && addedCm2 === 0) ? {} : { shared: { stretches: [], why: null, waists: near.waists, land: { askedCm2: first.askedCm2, addedCm2, heldCm2: 0 } } }),
    ...(addedCm2 > 0 ? { first } : {}),
    trace: null,
    gates: [],
    wall: null,
    ...(outside === undefined ? {} : { outside }),
  };
  if (b0.folded) {
    rec.boundary = null;
    rec.foldedInto = state.lastWithLand;
    state.folded[state.lastWithLand - 1] += site.land.stagesHa[k - 1];
    state.stages.push(rec);
    return ok(rec);
  }
  const centre = site.centre;
  const lines = wayLines(state.kernel, state.ways.map((w) => w.id), state.key);
  // c: the standing ways' crossings of the boundary as picked, a graze no crossing (C-0452 (9)). A ribbon's edge lies on the walled
  // town's own between the gates, where the side streets end: its count and its crossings are read on the edge before it, of the
  // main ways alone, one crossing where a street and its road beyond the gate, or two roads, meet on that edge.
  const before = state.stages[state.lastWithLand - 1].boundary ?? b0;
  const main = mainWays(state);
  const c0 =
    b0.ribbon === true
      ? crossingsThrough(before.set.outline, lines.filter((l) => main.has(l.way)), centre).filter((x, i, all) => all.slice(0, i).every((y) => d2(x.at, y.at) >= 1))
      : crossingsThrough(b0.set.outline, lines, centre);
  rec.crossings = c0;
  // The land inside the stage's enceinte: less what lies between a shared stretch and the older wall.
  rec.count = mainRoadCount(site, k, outsideCm2 === 0 ? b0 : { ...b0, landCm2: b0.landCm2 - outsideCm2 }, before);
  const ctx = routing(state, b0, lines, near);
  const lat = state.slice.lattice;
  const edgeOpen = (u: number, v: number): boolean => {
    for (let d = 0; d < 6; d += 1) if (lat.adjacency[6 * u + d] === v) return lat.slot[6 * u + d] !== -1 && ctx.weights[lat.slot[6 * u + d]] < Infinity;
    return false;
  };
  const picks = spawnPrimaries(b0, rec.count.n, c0, stream, { centre, mask: ctx.innerReach, outerMask: ctx.outerReach, edgeOpen, ...(near === null || near.stretches.length === 0 ? {} : { barred: (p: XY) => near.on(p, SHARED_ENDS_CM) }), ...(walled ? { floor: 'preferred' } : { floor: 'binding', outsideReach: ctx.outsideReach }) });
  rec.picks = picks;
  rec.short = Math.max(0, rec.count.n - c0.length) - picks.length;
  // The boundary with the destinations kept as outline vertices (the selection unchanged): an unwalled stage's, once a road leaves there.
  const pinned = walled ? picks.map((p) => p.at) : [];
  const b1 = pinned.length === 0 ? b0 : withPins(b0, pinned);
  rec.boundary = b1;
  const routed = courses(state, k, b1, walled, picks, ctx, rec.unserved, (pins) => withPins(b0, pins).set.outline, rec.count.n, c0, lines);
  const cs = routed.courses;
  // A re-drawn destination is kept as an outline vertex too (the selection unchanged).
  if (routed.pins.length > pinned.length) rec.boundary = withPins(b0, routed.pins);
  rec.redraws = cs.filter((c) => c.redraw > 0).length;
  const committed = commitRoads(state, k, cs);
  if (!committed.ok) return err(committed.code, committed.detail);
  rec.roads = committed.value;
  if (rec.roads.length > 0) {
    const r = resettleT(state.field, rec.roads, state.pull === undefined ? {} : { pull: state.pull });
    state.field = r.field;
    rec.lowered = r.lowered.length;
  }
  if (outside !== undefined && outside.clusters.clusters.length > 0) {
    const clusters = crossedClusters(outside.clusters.clusters, rec.roads);
    rec.outside = { ...outside, clusters: { ...outside.clusters, clusters } };
    rec.boundary = withClusters(rec.boundary, (b0.lanes ?? []).filter((l) => l.kind === 'row'), clusters);
  }
  state.stages.push(rec);
  return ok(rec, committed.warnings);
}

/** A later wall's course: the line with its gates' vertices, their plan, the crossings they stand at, and the trace's share; or none, and why. */
interface StageCourse {
  readonly laid: { readonly line: readonly LatticePoint[]; readonly crossings: readonly BoundaryCrossing[]; readonly extra: Required<Pick<StageTraceOptions, 'plan' | 'course'>> } | null;
  readonly report: CourseReport;
  /** What the line shares with the wall before it, where it was asked to. */
  readonly shared?: Pick<SharedWall, 'stretches' | 'waists'>;
  /** The way that crossed the edge on a shared stretch and meets the joined line's own part: it is owed a gate of the later wall's own. */
  readonly owed?: Id;
  /** The ends of a stretch the shared line has no joint at, `next` the place in the crossings asked with. */
  readonly shut?: readonly ShutEnd[];
}

/** What a later wall that shares the line of the one before it is laid with. */
interface Sharing {
  readonly older: OlderWall;
  /** Where the stage's edge will be that wall. */
  readonly near: NearReading;
  /** The standing ways' crossings of the edge there: they pass both walls at the older one's gates. */
  readonly through: readonly BoundaryCrossing[];
}

/**
 * How many places the roads pass through a wall's line at, farther than `nearCm` from every gate (`streetCrossings`). Where a
 * road's vertices run along the wall — the insertion lays two lines within its reach of each other on one edge — the whole
 * stretch is one place, passed where the road leaves it on the other side, and at a gate where one stands on it. Roads
 * share their junctions: a place counts once.
 */
function crossingsOffGates(lines: readonly WayLine[], wall: readonly XY[], gates: readonly XY[], nearCm: number): number {
  const at = new Map(wall.map((q, i) => [`${String(q.x)},${String(q.y)}`, i]));
  const along = (a: XY, b: XY): boolean => {
    const i = at.get(`${String(a.x)},${String(a.y)}`);
    const j = at.get(`${String(b.x)},${String(b.y)}`);
    return i !== undefined && j !== undefined && [1, wall.length - 1].includes(Math.abs(i - j));
  };
  /** The side of the wall a road is on `TOUCH_CM` from p towards q (their halfway point where that is nearer). */
  const side = (p: XY, q: XY): boolean => {
    const t = Math.min(0.5, quot(TOUCH_CM, Math.max(1, Math.sqrt(d2(p, q))), 'length', 'side of the wall'));
    return insideRing(wall, { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) });
  };
  const passed = new Set<string>();
  const pass = (places: readonly XY[]): void => {
    if (places.every((q) => gates.every((g) => d2(q, g) > nearCm * nearCm))) passed.add(`${String(Math.round(places[0].x))},${String(Math.round(places[0].y))}`);
  };
  const free = (part: readonly LatticePoint[]): void => {
    if (part.length > 1) for (const q of streetCrossings(part, wall)) pass([q]);
  };
  for (const { points } of lines.flatMap((l) => l.runs)) {
    // The road's parts off the wall, each with its ends on it, and the stretches along the wall between them.
    let start = 0;
    for (let i = 0, j = 0; i < points.length; i = j + 1) {
      for (j = i; j + 1 < points.length && along(points[j], points[j + 1]); ) j += 1;
      if (j === i) continue;
      free(points.slice(start, i + 1));
      if (i > 0 && j + 1 < points.length && side(points[i], points[i - 1]) !== side(points[j], points[j + 1])) pass(points.slice(i, j + 1));
      start = j;
    }
    free(points.slice(start));
  }
  return passed.size;
}

/**
 * The course of a later wall (§4.4 S5a *Trace*; M0-c-02's `layCourse`, as commit.ts `courseOf` asks it for stage 1): laid
 * about the stage's edge, a street for each crossing `xs` of the standing ways with it, the plaza and the wall before it the
 * core. Where a river bounds the later walls the line keeps off it by the outer strip, and off the wall before it by the two
 * strips, or by the least distance between two walls where town is to stand between them. A gate is taken where the line crosses its own road: the crossing nearest its point and at most `OWN_CROSSING_CM`
 * from it; its vertex, put on the road by the gate plan and at most as far away, takes the point's place in the line. The
 * course is not taken, with a reason, where `layCourse` gives none, where a road does not cross the line at its own gate,
 * where two gates find one crossing (one road crosses the edge twice and its two places slid together: a gate would be
 * lost), or where the plan is refused or a vertex lies farther.
 *
 * With `sharing` the line is the older wall's own along the near stretches (`shareLine`; J897), and `xs` are the crossings off
 * them alone. The core is then the plaza; the older wall and the bounding rivers are kept off by `apart`, for a shared stretch
 * replaces what lies along them; and a water crossing whose ends are not both on the joined line falls out with the stretch it
 * stood on. Not taken, beside the reasons above: where `shareLine` gives no line, where a side of it lies over a bounding river, or
 * where a road that crossed the edge on such a stretch meets the later wall's own part off every gate.
 */
function stageCourse(state: GrowthState, edge: readonly LatticePoint[], lines: readonly WayLine[], xs: readonly BoundaryCrossing[], prev: readonly LatticePoint[], sharing: Sharing | null = null): StageCourse {
  const { slice, kernel, key, water } = state;
  const { site, bankLater: bank } = slice;
  const walls = site.tables.table('walls');
  const strips = stripWidths(walls.row('era.default'));
  const wet = waterRings(water, kernel, key);
  const rivers = bank?.rivers.map((r) => r.ring) ?? [];
  const apart = rivers.map((ring) => ({ ring, cm: strips.outer }));
  if (sharing !== null) apart.push({ ring: sharing.older.line, cm: wallsApartCm(site) + SHARED_CLEAR_CM });
  else if (bank !== null) apart.push({ ring: prev, cm: bank.between ? wallsApartCm(site) : strips.inner + strips.outer });
  const asked = layCourse({
    edge,
    streets: xs.map((x) => {
      const run = lines.find((l) => l.way === x.way)?.runs.find((r) => r.halfEdges.includes(x.halfEdge));
      return { at: x.at, line: run === undefined ? [x.at] : streetAbout(run.points, run.halfEdges.indexOf(x.halfEdge), x.at) };
    }),
    ways: lines.flatMap((l) => l.runs.map((r) => r.points)),
    waters: sharing === null ? wet : wet.filter((w) => !rivers.some((r) => sameWater(r, w.ring))),
    core: sharing === null ? [slice.plaza.ring, prev] : [slice.plaza.ring],
    height: heightAt(site.terrain),
    near: arenaVertices(kernel, key),
    frame: { ring: site.frameRing, clearanceCm: strips.outer },
    ...(apart.length === 0 ? {} : { apart }),
    ...courseCells(site),
  });
  if ('why' in asked) return { laid: null, report: { laid: false, why: asked.why, held: [], furtherCrossings: 0 } };
  let c = asked;
  let shared: StageCourse['shared'];
  if (sharing !== null) {
    const { older, near, through } = sharing;
    const none = (why: string): StageCourse => ({ laid: null, report: { laid: false, why, held: asked.held, furtherCrossings: 0 } });
    const s = shareLine(asked.line, older.line, near, { nearCm: wallsApartCm(site), ways: lines.flatMap((l) => l.runs.map((r) => r.points)), waters: wet.map((w) => w.ring), olderGates: older.gates, gates: asked.gates });
    if ('why' in s) return { ...none(s.why), ...(s.shut === undefined ? {} : { shut: s.shut }) };
    if (wetSides(rivers, rivers.length).firstOver(s.line) >= 0) return none('a side of the joined line lies over a river that bounds the town');
    const [on, old] = [new Set(s.line.map(pointKey)), new Set(older.line.map(pointKey))];
    const ownSide = (i: number): boolean => ![i, i + 1 === s.line.length ? 0 : i + 1].every((j) => old.has(pointKey(s.line[j])));
    const gates = [...older.gates, ...asked.gates];
    const off = boundaryCrossings(s.line, lines.filter((l) => through.some((x) => x.way === l.way)), site.centre).find((x) => ownSide(x.side) && gates.every((g) => d2(g, x.at) > OWN_CROSSING_CM * OWN_CROSSING_CM));
    if (off !== undefined) return { ...none(`${off.way}, which crosses the edge where the walls are one, meets the later wall's own part`), owed: off.way };
    c = { ...asked, line: [...s.line], crossings: asked.crossings.filter((w) => on.has(pointKey(w.entry)) && on.has(pointKey(w.exit))), shores: [] };
    shared = { stretches: s.stretches, waists: s.waists };
  }
  const near2 = OWN_CROSSING_CM * OWN_CROSSING_CM;
  const report: CourseReport = { laid: true, why: null, held: c.held, furtherCrossings: crossingsOffGates(lines, c.line, [...c.gates, ...(sharing?.older.gates ?? [])], OWN_CROSSING_CM) };
  const not = (why: string): StageCourse => ({ laid: null, report: { ...report, laid: false, why } });
  const met = boundaryCrossings(c.line, lines, site.centre);
  const own = c.gates.map((g, i): BoundaryCrossing | undefined => met.filter((x) => x.way === xs[i].way && d2(x.at, g) <= near2).sort((a, b) => d2(a.at, g) - d2(b.at, g))[0]);
  const lost = own.indexOf(undefined);
  if (lost >= 0) return not(`the street of gate ${String(state.nextGateOrdinal + lost)} (${xs[lost].way}) does not cross the line at its own gate`);
  const crossings = own as BoundaryCrossing[];
  if (new Set(crossings).size < crossings.length) return not('two gates find the same crossing of their street with the line');
  const plan = planGates(kernel, key, water, crossings, c.line);
  if (!plan.ok) return not(`${plan.code} ${plan.detail}`);
  const placed = plan.value.placed;
  const far = placed.findIndex((q, i) => d2(q, c.gates[i]) > near2);
  if (far >= 0) return not(`the vertex of gate ${String(state.nextGateOrdinal + far)} lies more than ${String(OWN_CROSSING_CM)} cm from its point on the course`);
  const line = c.line.map((q) => placed[c.gates.findIndex((g) => same(g, q))] ?? q);
  // What the trace takes of the course beside its line stands here alone.
  // A shared stretch lies up to `wallsApartM` off the edge, by `shareLine`'s own rules: the band is held against the joined line.
  const course = sharing === null ? { edge, crossings: c.crossings, shores: c.shores } : { edge: line, crossings: c.crossings, shores: c.shores, joined: sharing.older.line };
  return { laid: { line, crossings, extra: { plan: plan.value, course } }, report, ...(shared === undefined ? {} : { shared }) };
}

/** So much more than the least distance between two walls the later wall's course keeps off the older one where the two share a line elsewhere (cm). */
const SHARED_CLEAR_CM = 100;

const pointKey = (q: XY): string => `${String(q.x)},${String(q.y)}`;

/** Is the river of the plan the water ring the arena holds? That one has the bridges' ends among its points too, so most of the river's own are asked for. */
function sameWater(river: readonly XY[], ring: readonly XY[]): boolean {
  const on = new Set(ring.map(pointKey));
  return river.filter((q) => on.has(pointKey(q))).length * 2 > river.length;
}

/** A stage's edge as its wall is asked for: its outline, the standing ways' crossings of it, and what it shares, if it comes near the older wall. */
interface AskedEdge {
  readonly edge: readonly LatticePoint[];
  readonly xs: readonly BoundaryCrossing[];
  readonly sharing: Omit<Sharing, 'through'> | null;
}

/** The askings a shared course gets once more with a road's crossing taken back (`sharedCourse`). */
const ONE_GATE_ASKINGS = 2;

/**
 * The course joined to the wall before it (`stageCourse` with `sharing`), and the roads that have one gate for both walls. The crossings
 * on a stretch pass at the older wall's gates. The line may leave that wall a little before the edge does: a road that passes there has
 * a gate of this wall's own, and the course is asked again with it.
 *
 * Where a road leaves by a gate of the older wall on a shared stretch, or near its end, and runs on between the two walls, its crossing
 * of the later line may stand so near beyond the stretch that no joint finds room before it. So where an end has no joint, the later
 * wall's own crossing that stands next beyond it is taken back, if its road leaves by a main gate of the older wall on that stretch or
 * within the reach of its seats: that gate serves both walls, and the road is outside the later one beyond it. One such crossing at each
 * end and `ONE_GATE_ASKINGS` in all; none where one of the ends that failed has none. A road that then meets the later wall's own part
 * would be owed its gate again: no line, and the first asking's reason.
 */
function sharedCourse(state: GrowthState, lines: readonly WayLine[], prev: readonly LatticePoint[], { edge, xs, sharing }: AskedEdge & { readonly sharing: Omit<Sharing, 'through'> }): { readonly c: StageCourse; readonly oneGate: readonly { way: Id; gate: Id }[] } {
  const { older, near } = sharing;
  const own = new Set(xs.filter((x) => !near.on(x.at)));
  const mine = (): BoundaryCrossing[] => xs.filter((x) => own.has(x));
  const ask = (): StageCourse => stageCourse(state, edge, lines, mine(), prev, { ...sharing, through: xs.filter((x) => !own.has(x)) });
  let c = ask();
  for (let had = -1; c.owed !== undefined && had < own.size; c = ask()) {
    had = own.size;
    for (const x of xs) if (x.way === c.owed) own.add(x);
  }
  const refused = c;
  const oneGate: { way: Id; gate: Id }[] = [];
  const cured = new Set<string>();
  for (let n = 0; n < ONE_GATE_ASKINGS && c.shut !== undefined; n += 1) {
    const back = c.shut.map((e) => {
      const x = cured.has(`${String(e.stretch)} ${e.end}`) ? undefined : mine()[e.next];
      const leaves = older.mains.findIndex((g) => e.seats(g) && lines.some((l) => l.way === x?.way && l.runs.some((run) => run.points.some((q) => same(q, g)))));
      cured.add(`${String(e.stretch)} ${e.end}`);
      return x === undefined || leaves === -1 ? null : { x, gate: older.mainIds[leaves] };
    });
    if (back.includes(null)) break;
    for (const b of back) if (b !== null && own.delete(b.x)) oneGate.push({ way: b.x.way, gate: b.gate });
    c = ask();
  }
  return c.laid === null ? { c: { ...c, report: { ...c.report, why: refused.report.why } }, oneGate: [] } : { c, oneGate };
}

/** A later wall as laid, and what it shares with the one before it: `why` not, where it was asked to and does not. */
interface LaidStage {
  readonly laid: StageTraceResult;
  readonly shared: Partial<Pick<SharedWall, 'stretches' | 'waists' | 'oneGate'>> & Pick<SharedWall, 'why'>;
  /** Does it stand on the edge asked for the stage's own land, in place of the larger one? */
  readonly onFirst: boolean;
}

/**
 * A later wall and its strips, in the first form that holds (as commit.ts `traceWithStrips` lays stage 1's; §4.4 S5a
 * *Trace*): (0) where the edge comes near the wall before it (`sharing`), the course joined to that wall's line (`sharedCourse`);
 * (1) the course (`stageCourse`), and where the edge was asked for more land than the stage's own, form (0) once more on the edge
 * asked before that (`first`): the roads laid for the larger edge stand, and the wall gives up the land asked for beside; (2) the
 * trace on the stage's edge, a gate at every crossing `xs`; (3) that trace once more with a slack, where the insertion alone moved
 * it past its band (C-0567), and where that is refused too the second form's refusal is the answer. Each form is ONE batch, gates' vertices, trace and strips together, so a refusal of
 * any of them leaves nothing of it behind; its gate plan is made before the batch, on the kernel itself (`planGates`). The
 * report says whether the course stands, and why not; on a wall that stands on its course it counts the places where a road,
 * one with no gate on this wall too, crosses it off every gate, read from the arena: no gates, and `N_k` does not count them.
 */
function laidOrTraced(state: GrowthState, k: number, lines: readonly WayLine[], prev: readonly LatticePoint[], asked: AskedEdge, first: (() => AskedEdge) | null): KernelResult<LaidStage> {
  const { edge, xs } = asked;
  const { kernel, key, water, slice } = state;
  // The stage's water gates take the lowest gate:w<i> no earlier enceinte holds (C-0324 (3)): no count is handed on.
  // The strips read every arena way they meet at its own local width from its Way record (Q132; C-0474).
  const form = (outline: readonly LatticePoint[], at: readonly BoundaryCrossing[], extra: Pick<StageTraceOptions, 'plan' | 'bandSlackCm' | 'course'>): KernelResult<StageTraceResult> => {
    const r = kernel.tx(l1Spec(key, STAGES.S5), (o) => traceStage(k, outline, at, slice, state.plaza, prev, partsOfBatch(kernel, o), { key, water, firstOrdinal: state.nextGateOrdinal, ways: state.ways, ...extra }));
    return r.ok ? ok(r.value.value as StageTraceResult, r.warnings) : err(r.code, r.detail);
  };
  const told = (r: KernelResult<StageTraceResult>, course: CourseReport): KernelResult<StageTraceResult> =>
    r.ok ? ok({ ...r.value, traced: { ...r.value.traced, report: { ...r.value.traced.report, course } } }, r.warnings) : r;
  /** One asking of the course, and its line's batch where it gave one. */
  const onCourse = (c: StageCourse, older: readonly LatticePoint[]): { r: KernelResult<StageTraceResult> | null; course: CourseReport } => {
    if (c.laid === null) return { r: null, course: c.report };
    const r = form(c.laid.line, c.laid.crossings, c.laid.extra);
    if (!r.ok) return { r: null, course: { ...c.report, laid: false, why: `${r.code} ${r.detail}` } };
    // Read again from the arena, where the insertion may have moved the wall or a road by a hand's breadth.
    const roads = wayLines(kernel, state.ways.map((w) => w.id), key);
    const course = { ...c.report, furtherCrossings: crossingsOffGates(roads, traceLine(r.value.enceinte, kernel, key), [...c.laid.extra.plan.placed, ...older], 1) };
    return { r: told(r, course), course };
  };
  const given = (r: KernelResult<StageTraceResult>, shared: LaidStage['shared'], onFirst = false): KernelResult<LaidStage> => (r.ok ? ok({ laid: r.value, shared, onFirst }, r.warnings) : err(r.code, r.detail));
  /** The wall on its shared course about an edge, or why not; null where the edge comes nowhere near. */
  const joined = (e: AskedEdge): { r: KernelResult<StageTraceResult>; shared: LaidStage['shared'] } | string | null => {
    if (e.sharing === null) return null;
    const { c, oneGate } = sharedCourse(state, lines, prev, { ...e, sharing: e.sharing });
    const { r, course } = onCourse(c, e.sharing.older.gates);
    return r === null || c.shared === undefined ? String(course.why) : { r, shared: { ...c.shared, why: null, ...(oneGate.length === 0 ? {} : { oneGate }) } };
  };
  const both = joined(asked);
  if (both !== null && typeof both !== 'string') return given(both.r, both.shared);
  const { r, course } = onCourse(stageCourse(state, edge, lines, xs, prev), []);
  if (r !== null) return given(r, { why: both });
  const less = first === null ? null : joined(first());
  if (less !== null && typeof less !== 'string') return given(less.r, less.shared, true);
  const why = less === null ? both : `${both === null ? '' : `${both}; `}on the edge asked first: ${less}`;
  const plan = planGates(kernel, key, water, xs, edge);
  if (!plan.ok) return err(plan.code, plan.detail);
  const traced = form(edge, xs, { plan: plan.value });
  const second = bandMoved(traced) ? form(edge, xs, { plan: plan.value, bandSlackCm: BAND_SLACK_CM }) : traced;
  return given(told(second.ok ? second : traced, course), { why });
}

/**
 * S5a's trace for stage k (§4.4 S5a *Trace*): k = 1 — S3's trace, already committed with S3's batch (`commitS3Slice`),
 * read unchanged; k ≥ 2 walled — the wall laid by its course about the stage's boundary, or traced on it, a gate for every
 * crossing of a standing way with the boundary (S5b's roads among them; `laidOrTraced`); unwalled — no trace. The stage's
 * selection becomes the enclosure the next stage reads.
 */
export function traceStep(state: GrowthState, k: number): KernelResult<GrowthStage> {
  const rec = state.stages[k - 1];
  if (rec === undefined || rec.k !== k) throw new RangeError(`traceStep: stage ${String(k)} has no S5b record`);
  if (k === 1 || rec.boundary === null) return ok(rec);
  const site = state.slice.site;
  let b = rec.boundary;
  if (rec.walled) {
    const lines = wayLines(state.kernel, state.ways.map((w) => w.id), state.key);
    const prev = lastWall(state);
    if (prev === null) return err('E_INVARIANT', `S5a: stage ${String(k)} is walled with no earlier enceinte standing`);
    const older = rec.shared === undefined ? null : olderWall(state);
    const near = older === null ? null : readNear(b.set.outline, older.line, wallsApartCm(site), older.mains);
    const askedOn = (edge: readonly LatticePoint[], read: NearReading | null): AskedEdge => ({ edge, xs: boundaryCrossings(edge, lines, site.centre), sharing: older === null || read === null || read.stretches.length === 0 ? null : { older, near: read } });
    const { first } = rec;
    const t = laidOrTraced(state, k, lines, prev, askedOn(b.set.outline, near), first === undefined || older === null ? null : () => askedOn(first.set.outline, readNear(first.set.outline, older.line, wallsApartCm(site), older.mains)));
    if (!t.ok) return err(t.code, t.detail);
    const { laid, shared, onFirst } = t.value;
    delete rec.first;
    if (onFirst && first !== undefined && rec.shared !== undefined) {
      // The larger edge goes whole: its selection, the destinations it kept, the land asked for beside. The stage's count and its roads stay.
      b = first;
      rec.boundary = b;
      rec.shared = { ...rec.shared, land: { ...rec.shared.land, addedCm2: 0 } };
    }
    const wall = laid.traced.line;
    rec.trace = laid;
    rec.gates = laid.gates.slice();
    rec.wall = wall;
    state.nextGateOrdinal += laid.gateWays.length;
    if (rec.shared !== undefined) {
      const heldCm2 = landOf(state.field, Uint8Array.from(state.slice.lattice.points, (q) => (insideRing(wall, q) ? 1 : 0)));
      rec.shared = { ...rec.shared, ...shared, why: shared.why ?? (near?.all === true ? 'all of the edge is near the older wall' : null), land: { ...rec.shared.land, heldCm2 } };
    }
  }
  state.enclosure = b.set.selected;
  state.lastWithLand = k;
  return ok(rec);
}

/** S5a and S5b for every stage k = 1 … K in order (no S5c / S5d: M0-c-05's run between them). */
export function runS5ab(input: GrowthInput, stream?: Stream): KernelResult<GrowthState> {
  const state = growthStart(input);
  const s = stream ?? mainRoadStream(input.slice);
  const K = input.slice.site.land.stagesHa.length;
  const warnings: Warning[] = [];
  for (let k = 2; k <= K; k += 1) {
    const m = mainRoadsStep(state, k, s);
    if (!m.ok) return err(m.code, m.detail);
    warnings.push(...m.warnings);
    const t = traceStep(state, k);
    if (!t.ok) return err(t.code, t.detail);
    warnings.push(...t.warnings);
  }
  return ok(state, warnings);
}

// ---- the Stage declarations -----------------------------------------------------------------------------------------------

/** §12.4's S5 row (40 ms at CITY): reported only; the other rungs report against it until their rows (M1). */
const BUDGET_MS: Record<Rung, number> = { TOWN: 40, CITY: 40, METROPOLIS: 40, THORP: 40, HAMLET: 40, VILLAGE: 40 };

/** The laws of the counters S5a and S5b charge: route.nodes and the insert counters of their batches. */
function laws(): WorkLimitLaw[] {
  const t = loadWorkLimits();
  return ['route.nodes', ...S4_COUNTERS].map((c) => {
    const law = t.law(c);
    if (law.unit === 'fixed') throw new RangeError(`S5: the counter ${c} has a fixed law; its declaration needs a unit`);
    return { ...law };
  });
}

/** What S5a's and S5b's Stage reads: the growth state (`growthStart`'s, then each step's). */
export interface S5Input {
  readonly growth: GrowthState;
}

function inputsOf(model: unknown, _scope: Scope): S5Input {
  const m = model as Partial<S5Input> | null | undefined;
  if (m === null || m === undefined || m.growth === undefined) throw new TypeError('S5: the model hands S5 its growth state (growthStart over the S3 slice, its commits and S4)');
  return m as S5Input;
}

/**
 * S5b as §14's Stage for stage k (declared form; F-ROUTE its ladder): S5a's boundary and the main roads, its picks from
 * the town root's `growth.mainroad` stream, the shares of the land outside a wall from its `growth.weight`. Registered with S5a, S5c and S5d under the one S5 id by M0-x-04 (§4.1: each
 * stage k runs S5a – S5d in order; C-0244).
 */
export function s5bStage(k: number): Stage<S5Input, GrowthStage, EnceinteEnv> {
  return Object.freeze({
    id: STAGES.S5 as StageId,
    version: '1',
    inputs: ['s5.growth'],
    outputs: ['s5.growth', 'ways', 'junctions'],
    streamKeys: ['growth.mainroad', 'growth.weight'],
    invariants: [],
    ladder: [{ failureClass: 'F-ROUTE', rungs: ['another_site', 'extra_bridge', 'slope', 'unserved'] }],
    workLimits: laws(),
    budgetMs: BUDGET_MS,
    batch: { kind: 'stage' as const, stage: STAGES.S5 as StageId },
    lineageUnit: 'town',
    lazy: false,
    txForm: 'declared' as const,
    inputsOf,
    run(input: S5Input, ctx: StageContext<EnceinteEnv>): KernelResult<GrowthStage> {
      const [picks, weight] = (['growth.mainroad', 'growth.weight'] as const).map((c) => ctx.stream(CONCERNS[c], TOWN_HANDLE, ctx.streamOpts(CONCERNS[c], TOWN_HANDLE)));
      return mainRoadsStep(input.growth, k, picks, weight);
    },
  });
}

/**
 * S5a as §14's Stage for stage k (F-WALL its ladder): stage 1's trace S3's, k ≥ 2 the strategy's. Its declaration is
 * §4.1's (declared), and its batches — the gate plan, the trace's and the strips' — are callback batches at S5's rank
 * (C-0226 (2), C-0244 (8)), always safe (§4.1): the registration takes the sub-stage's form as declared and pins S5a's
 * callback batches as the one exception (M0-x-04's run test; C-0264 (1); C-0452 (7)).
 */
export function s5aStage(k: number): Stage<S5Input, GrowthStage, EnceinteEnv> {
  return Object.freeze({
    id: STAGES.S5 as StageId,
    version: '1',
    inputs: ['s5.growth'],
    outputs: ['s5.growth', 'enceintes', 'gates'],
    streamKeys: [] as string[],
    invariants: [],
    ladder: [{ failureClass: 'F-WALL', rungs: ['union_simplify'] }],
    workLimits: laws(),
    budgetMs: BUDGET_MS,
    batch: { kind: 'stage' as const, stage: STAGES.S5 as StageId },
    lineageUnit: 'town',
    lazy: false,
    txForm: 'declared' as const,
    inputsOf,
    run(input: S5Input, _ctx: StageContext<EnceinteEnv>): KernelResult<GrowthStage> {
      return traceStep(input.growth, k);
    },
  });
}
