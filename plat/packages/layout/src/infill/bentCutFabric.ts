// BentCutFabric (§4.6 *The strategy slot*, steps 7–11, *The deep-interior rule*, *Holes*, the wall as a barrier; §14
// `FabricStrategy`; §3.3 the callback form, `expect`, `onFail`; §5.1 (5), (6); §5.2 F-CUT and F-WORK; §6.3 the derivation
// unit; C-0036, C-0046, C-0085; M0-b-03). Readings: C-0237.
//
// THE LADDER ON THE ARENA. S8's registered `bent-cut` is plan/fabric.ts, which plans on a copy; this one is its last resort, for a
// district whose plans are refused, and the tests' oracle of the plan. The records both write are declared here.
//
// `partition(district, seam, ctx, sc, k)` runs one callback-form L1 transaction per district (`districtBatch` builds
// it, so the determinism harness can run the same batch on any arena). Inside it, for each of the district's coarse L1
// faces (its cells, in canonical face order) a depth-first recursion:
//   1. the face's kerb (§3.7, the kernel's one kerb function) and the spines bounding it (its L1 boundary's ways, their
//      half-widths, whether the seam records name them — a district-bounding spine — and their portals);
//   2. the reflex pre-cut and the antenna split (ladder.ts), each judged and inserted like any cut;
//   3. planCut (M0-b-02) at attempt 0 — its cut.stop draw recorded (T34-1's replay) — and the ladder: (a) attempts
//      0, 1, 2 (frames turned 36°, cut.t afresh on the attempt component), (b) the mean normal, (c) the perpendicular cut
//      sliding (W_CUT_SLID), (d) substitution as a court block for faces ≤ 2 · e_hi² (C-0036), else (c)'s slide again;
//      no rung restarts anything above the face (§5.1 (1)). A face narrow enough for a block and longer than
//      `cut.stop.longM` goes up the same rungs, (c) at the midpoint alone, and is an ordinary block when none stands (Q390);
//   4. each candidate judged before the kernel (ladder.ts `judge`: landing, contact, the class floor — the band's
//      shallowest plot depth d_lo as the minimum block width, the plot's minimum corner), then `splitFace` (or
//      `connectHole` for a slit onto a hole, §4.6 *Holes*) with the lane's `way` row; a child below the floor after the
//      insertion takes the lane out again (`removeEdges`) and the next rung;
//   5. the lane's width by step 9 (width.ts: its kerb-to-kerb length, the district's OBB major extent, the district's
//      exponent p on cut.width), its class (a lane; a secondary in a walled regime past the lane length band), its Way
//      record, a T-junction row at each spine end (splitThrough) and a `baseLane` portal where the spine bounds the
//      district (portals.ts, C-0046); continuation across a lower-or-equal class only inside the district (step 10);
//      at a vertex several way chains share, the portal, the gap and the continuation read every chain through it, as
//      the stage-end row does (N-57 (1), C-0329: `spinePortals`, `portalSeamAt`, `portalGapBreach`, `continuationBounds`);
//   6. recursion on both children (step 11) with their own lineage — the cell is the derivation unit of S8's faces,
//      blocks and lanes (§6.3), each child the next creation index of the cell's run;
//   7. a face that stops becomes a Block: the deep-interior rule (deepInterior.ts) writes depthClass, interior and reach,
//      and a back lane or through alley is cut in the same batch as an L1 spine; each of its L1 faces is recorded by a
//      seed, the pole of the face's kerb component (`kerbSeeds`; N-57 (3), C-0329) — for a split block's child one in
//      every component inside the parent's kerb at the cut, on the child's side of the spine (J318, C-0338; RL6).
// F-WORK (C-0085): cut.recursionDepth, cut.kernelCalls and cut.candidates are counted against their laws over the
// district's scope (§5.1 (5)); on reaching one the recursion stops at the depth reached and every face still open
// stands as a block, reported `work_cut` with the count. levelledUnits returns [] and terracedEdges is true at M0
// (their readers are M3a's).
import {
  CONCERNS,
  compareFaces,
  compareKeys,
  connectHole,
  createRng,
  entityKey,
  err,
  faceRings,
  faceWalk,
  idOf,
  isFaceLive,
  isVertexLive,
  kerb,
  keyText,
  LATTICE,
  obb,
  ok,
  outgoing,
  pointLocate,
  ratio,
  removeEdges,
  resolve,
  rowKey,
  rowsOn,
  splitFace,
  splitThrough,
  STAGES,
  area2,
  dmath,
  type FaceId,
  type Hash128,
  type Invariant,
  type Kernel,
  type KernelResult,
  type KernelTx,
  type LatticePoint,
  type LineageHash,
  type Overlay,
  type Plat,
  type PlatKey,
  type Rng,
  type SpineWidths,
  type Stream,
  type SubdivisionRecord,
  type VertexId,
} from '@plat/kernel';
import { addressOf, generatedLifecycle, lineageHash, mint, type Block, type District, type Id, type Junction, type LineageKey, type LiveEntry, type Portal, type Seam, type Way } from '@plat/model';
import { loadTable, loadWorkLimits, workLimitOf, type PresetId, type Row, type Table, type WorkLimitsTable } from '@plat/tables';
import { bandPlotDepth, blockDepthRange, minFrontage, type GranularityBands } from './granularityBands.js';
import { deepInterior, interiorRow, interiorSpine, localThickness, type DeepInterior, type InteriorRow } from './deepInterior.js';
import {
  antennaCut,
  antennaTips,
  div,
  continuationVerdict,
  hullOf,
  judge,
  kerbEndsSquare,
  meanNormalCut,
  needleSuspect,
  needleTips,
  reflexPreCut,
  slideFeet,
  snapChain,
  squaredFarEnd,
  straightCandidate,
  type BlockFloor,
  type Candidate,
} from './ladder.js';
import { cornerScale, cutCells, M_TO_CM, planCut, RAD_PER_CDEG, type CutCells, type CutGeometry, type CutPlan, type CutPlanned, type KerbFace, type KerbSpine, type PlanContext, type StartPlan, type FarPlan, type XY } from './planner.js';
import { bearingCdeg } from '../siting/geom.js';
import { boundsDistrictAt, chainRuns, portalGap, portalGapBreach, portalWaysAt, seamOfSpine, seamsOfSpine, spinePortals } from './portals.js';
import { canonicalRings, faceSides, insideFace, lineLength, rayHit, type FaceSides } from './sides.js';
import { cutClass, drawWidthExponent, widthCells, widthOf, type CutClass, type WidthCells } from './width.js';

// ---------------------------------------------------------------------------------------------------------------------
// The strategy interface (§14) and the district context
// ---------------------------------------------------------------------------------------------------------------------

/** §14's LevelledUnit: the units S10's and S11's levelling levels (item 110 (a)); its readers are M3a's. */
export type LevelledUnit = { plot?: Id; block?: Id; outline: LatticePoint[]; excluded?: LatticePoint[][] };

/**
 * The district's context as S8 reads it at M0 (V01 §2.3's `DistrictContext` is M1's, C-0237 (1)): its identity and
 * arena, its band at its pass-1 prosperity value (M0-b-01's bands), its density, rung, stage regime row and walled
 * flag, the ways that may bound its faces with their widths (the map the kernel's `spineWidths` reads; S8 adds its
 * lanes to it as it inserts them), and the entities already minted (for §6.3's collision rule).
 */
export interface DistrictContext {
  readonly key: PlatKey;
  /** The district's lineage hash and reroll (§6.3): the unit of its cells, its portals and its cut.width draw. */
  readonly lineage: Readonly<LineageHash>;
  readonly reroll: number;
  /** The derivation's seed key (§6.1). */
  readonly seedKey: Readonly<Hash128>;
  readonly epoch: number;
  /** The pass-1 prosperity and density values in [0, 1] (§4.5). */
  readonly prosperity: number;
  readonly density: number;
  readonly rung: 'TOWN' | 'CITY' | 'METROPOLIS';
  /** The granularity bands at the district's pass-1 band (M0-b-01's `granularityBands`). */
  readonly bands: GranularityBands;
  /** The stage regime's regimes.json row (its block-depth floor; §4.4), absent for none. */
  readonly regime?: Row;
  /** A walled regime (§4.6 step 9's secondary typing). */
  readonly walled: boolean;
  /** The lane length band (m) a walled regime's secondary typing reads; no M0 table holds it (C-0237 (5)). */
  readonly laneLengthM?: readonly [number, number];
  /** A parity preset (§7.6). */
  readonly preset?: PresetId;
  /** The ways a face of the district may be bounded by, by id. */
  readonly ways: ReadonlyMap<Id, Way>;
  /** Way id → width (cm): the map the kernel's spineWidths reads; S8 writes its lanes' widths into it. */
  readonly widths: Map<Id, number>;
  /** Every live entity minted before this district (§6.3's collision rule); partition appends what it mints. */
  readonly live: LiveEntry[];
  /** Test-side tables (default the shipped ones). */
  readonly tables?: { readonly cut?: Table; readonly ways?: Table; readonly interior?: Table; readonly faces?: Table; readonly workLimits?: WorkLimitsTable };
  /** The deep factor (default the design's 0.6, deepInterior.ts). */
  readonly deepFactor?: number;
  /** Test-side fault injection (`FabricFaults`); no stage sets it. */
  readonly faults?: FabricFaults;
}

/**
 * Test-side fault injection for the paths no honest input reaches (the hardening pins of C-0426): each switch forces one
 * detect-and-refuse or re-read path of the run, so a test can hold it. No stage, runner or bench sets it; absent (or
 * every switch off) the run is exactly the one without it.
 */
export interface FabricFaults {
  /** `takeOut` reports a failure after doing its work: C-0243 (3)'s 'floor-undo' / 'end-rows-undo' abandonment. */
  readonly takeOutFails?: boolean;
  /** `faceAgain` finds nothing after a touched refusal: C-0243 (3)'s 'not found as it was' abandonment. */
  readonly faceLost?: boolean;
  /** The end rows of the n-th candidate (1-based, over the run) that reaches them fail: an 'end-rows' refusal (C-0243 (1)). */
  readonly endRowsFailAt?: number;
  /**
   * The n-th kerb read of the needle floor (1-based, over the run) is refused: a 'kerb-unread' refusal (queue row Q199).
   * The reads of `kerbSeeds` and `kerbFace` are not counted.
   */
  readonly needleReadFailsAt?: number;
  /** The planner and the ladder read no portal on any spine, so only the insertion read sees them (C-0329 (2)(e)). */
  readonly portalsUnread?: boolean;
  /** A split child's seeds are read against a parent part that holds none of its kerb (the child records no seed). */
  readonly noParentPart?: boolean;
  /**
   * Every mint reads the whole live list (the reading before queue row Q70) instead of the live index's subset — not a
   * fault: the run is the same either way (Q70's NO-SHIFT), which a test holds on a run that takes a lane out again.
   */
  readonly wholeLiveMint?: boolean;
  /**
   * Read in place of the kernel's `kerb` at its three calls (`Run.kerbFace`, the needle floor, `kerbSeeds`): the plan-first
   * form (plan/ladder.ts) is held against this ladder on the exact edge, which is the reader a test hands in here.
   */
  readonly kerbRead?: KerbRead;
  /**
   * Not a fault but a harness's ear on the plan-first form (plan/fabric.ts): told of each lane its planner laid (rung (a)), with
   * the face as it was planned on, the plan and the cut of it that stands. A plan refused later has told of its lanes too.
   */
  readonly laid?: (lane: Id, face: KerbFace, plan: CutPlanned, cut: CutGeometry) => void;
  /** Asked by the plan-first form in the place of the kernel's proof of a plan (`proveSubdivision`), which it is handed as `real`. */
  readonly prove?: (record: SubdivisionRecord, real: (record: SubdivisionRecord) => KernelResult<null>) => KernelResult<null>;
}

/** A reader of a face's kerb, as the kernel's `kerb` is one. */
export type KerbRead = typeof kerb;

/** A district as S8 asks its fabric for it, with the others of the fabric (`FabricStrategy.partitionAll`). */
export interface AskedDistrict {
  readonly district: Id;
  readonly lineage: Readonly<LineageHash>;
  readonly record: District;
  readonly ctx: DistrictContext;
}

/** What the districts of a run share: S8's maps and lists, changed as districts are written. */
export interface SharedRecords {
  readonly ways: Map<Id, Way>;
  readonly widths: Map<Id, number>;
  readonly live: LiveEntry[];
  /** Replaced by each district's own (`partition`'s form). */
  seams: Seam[];
}

/** §14's FabricStrategy (C-0237 (1): `seam` is C-0046's minimal Seam records, `sc` a StageContext's report sink). */
export interface FabricStrategy {
  partition(district: District, seam: readonly Seam[], ctx: DistrictContext, sc: FabricStageContext, k: Kernel): KernelResult<PartitionResult>;
  /**
   * All of a run's districts of this fabric at once, over S8's shared records, which it changes: each one's result by its id. S8
   * asks a fabric that has it once; one without it is asked for each district at its turn (`partition`).
   */
  readonly partitionAll?: (districts: readonly AskedDistrict[], shared: SharedRecords, sc: FabricStageContext, k: Kernel) => ReadonlyMap<Id, KernelResult<PartitionResult>>;
  levelledUnits(district: District, plots: readonly unknown[], buildings: readonly unknown[]): LevelledUnit[];
  readonly terracedEdges: boolean;
}

/**
 * The part of a StageContext partition reads: the report sink's warning counter (§5.4) and the runner's batch door, when
 * the context carries them (a test's, a bench's or the determinism harness's may carry neither).
 */
export interface FabricStageContext {
  readonly report?: { warning(code: string, count?: number): void } | unknown;
  /**
   * The pipeline's batch door (layout/src/pipeline/registry.ts `PipelineContext.batch`) as a district batch is sent
   * through it: S8's own key, scope and work limit; `expect`, `stage` and `rederivesFrom` are the runner's, from S8's
   * declaration, and equal the ones of the batch's own KernelTx.
   */
  readonly batch?: (
    spec: { key: PlatKey; level: 1; counter: string; counts: Readonly<Record<string, number>>; onFail: KernelTx['onFail']; batch: KernelTx['batch']; workLimit: number },
    fn: (o: Overlay) => KernelResult<PartitionResult>,
  ) => ReturnType<Kernel['tx']>;
}

// ---------------------------------------------------------------------------------------------------------------------
// The report
// ---------------------------------------------------------------------------------------------------------------------

/** One face's stop test (§4.6 step 1): T34-1's replay record — the face, its cut.stop key and four uniforms. */
export interface StopUse {
  /** The face's address (its lineage's token; never persisted). */
  readonly face: string;
  /** The face's lineage hash: its entity key, and so its cut.stop stream, is entityKey(seed key, lineage, arena) (§6.1). */
  readonly lineage: LineageHash;
  /** The cut.stop stream key's textual form (§6.1). */
  readonly key: string;
  readonly uniforms: readonly [number, number, number, number];
  readonly g: number;
  readonly tauCm: number;
  /** The kerb's outer ring's OBB minor extent (cm). */
  readonly minorCm: number;
  /** The district's block-depth range (cm). */
  readonly eLoCm: number;
  readonly eHiCm: number;
  /**
   * `block` when minor < τ and the box is no longer than `cut.stop.longM`; `cut` when minor ≥ τ, `long` when only the length speaks
   * against the block: both go on to the ladder. A `long` face no cut divides is a block all the same (`how` 'stop').
   */
  readonly outcome: 'block' | 'cut' | 'long';
}

/** One rung the ladder took on a face (§5.1 (3): every rung writes a line). */
export interface RungUse {
  readonly face: string;
  /**
   * 'commit' is the commit rung's (plan/groups.ts): a line of the district, its `face` empty, for each plan of it refused by the
   * proof or at the write, counted from 1 by `attempt`; 'cut' where a new plan followed, 'none' where the arena's ladder did. It
   * is no lane: a count of lanes by the rungs that cut leaves it out.
   */
  readonly rung: 'pre' | 'antenna' | 'a' | 'b' | 'c' | 'd' | 'deep' | 'work' | 'unresolved' | 'commit';
  /** Rung (a)'s attempt (frame k), 0 elsewhere. */
  readonly attempt: number;
  /** Rung (a): the turn of the frame the plan was made in (cdeg; k × cut.ladder.turnCdeg). */
  readonly turnCdeg?: number;
  readonly outcome: 'cut' | 'slit' | 'refused' | 'none' | 'block';
  /** Why a candidate was refused: the judgement's reason or the kernel's code. */
  readonly why?: string;
  /** Rung (c): the slide steps (W_CUT_SLID's count). */
  readonly slide?: number;
  /** Rung (c): the place of the sweep the foot stood at, from 1 (`sweepFeet`); absent for the longest run's midpoint and its slide. */
  readonly place?: number;
  /** The stream key's text the rung drew on (cut.t at the attempt for rung (a)). */
  readonly key?: string;
}

/** One face's ladder: its kernel calls and outcome (F-CUT's bar: ≤ 6 kernel calls; the face count never decreases). */
export interface FaceLadder {
  readonly face: string;
  readonly depth: number;
  readonly kernelCalls: number;
  readonly outcome: 'cut' | 'slit' | 'block' | 'court' | 'empty' | 'unresolved' | 'work_cut';
  /** The faces before (1) and after (2 for a cut, 1 otherwise). */
  readonly facesAfter: number;
}

/** An F-WORK hit (C-0085): the counter, the count reached and its limit. */
export interface WorkCut {
  readonly counter: 'cut.recursionDepth' | 'cut.kernelCalls' | 'cut.candidates';
  readonly count: number;
  readonly limit: number;
}

/** A district's S8 report. */
export interface DistrictReport {
  readonly district: Id;
  readonly cells: number;
  readonly blocks: number;
  readonly lanes: number;
  /** Each lane's kerb-to-kerb length L (the width law's input), class and width, in insertion order. */
  readonly laneLengths: readonly { readonly lane: Id; readonly lengthCm: number; readonly cls: CutClass; readonly widthCm: number }[];
  /** The district's width exponent p and its cut.width uniform. */
  readonly p: number;
  readonly widthU: number;
  readonly lRefCm: number;
  /** The substitution residue: its area, the built area (every block's kerb), the share and the soft flag (≤ 5 %). */
  readonly residueAreaCm2: number;
  readonly builtAreaCm2: number;
  readonly residueShare: number;
  readonly residueSoftExceeded: boolean;
  readonly work: { readonly kernelCalls: number; readonly recursionDepth: number; readonly candidates: number };
  readonly limits: { readonly kernelCalls: number; readonly recursionDepth: number; readonly candidates: number };
  readonly workCut: readonly WorkCut[];
  readonly stops: readonly StopUse[];
  readonly rungs: readonly RungUse[];
  readonly faces: readonly FaceLadder[];
  /** The stage's own warning codes (W_CUT_SLID, W_DEEP_SPINE_REFUSED, W_BLOCK_EDGE_UNREAD, W_BLOCK_SEED_LOST …) and counts. */
  readonly warnings: Readonly<Record<string, number>>;
  /** The land no block holds, in the order it was met; empty from the ladder on the arena. */
  readonly remnants: readonly Remnant[];
}

/**
 * Land of a district that no block holds (plan/ladder.ts, 'What no block holds'; queue row Q405): a further part of a face under the
 * floor of a cut's child ('part'), a face whose land holds no plot ('crumb'), a face its streets leave nothing of ('empty', area 0).
 * It is in no block, not in the built area and not in the residue; the area is its outer ring's.
 */
export interface Remnant {
  readonly kind: 'part' | 'crumb' | 'empty';
  readonly areaCm2: number;
}

/**
 * Land of a block beside its one edge (plan/ladder.ts): one part of a half its own spine left, or a further part of its face. S8 writes
 * no 'further' any more: such a part is a block of its own (`everyPart`); a plan without that switch still does.
 */
export interface BlockLand {
  readonly kind: 'further' | 'half';
  readonly seed: LatticePoint;
  readonly kerb: readonly LatticePoint[];
}

/** A block with the L1 faces S8 left it and the points that find them again (its L2 face is S9's, C-0237 (3)). */
export interface BlockFaces {
  readonly block: Id;
  /**
   * A point inside each part of the block: the centre of the part's inscribed circle. One for a block no spine split; for a
   * block a back lane or through alley split, one in every part of each child's kerb that lies in the block's own kerb at
   * the cut (`partSeeds`) — the first child's parts, the largest first, then the second's; two for most, more where the
   * spine's band cuts a child's kerb in several parts.
   */
  readonly seeds: readonly LatticePoint[];
  /** The kerb's outer ring when it stopped, and the stop test's verdict: `stop`, `court`, `work`, `empty`, `unresolved`. */
  readonly kerb: readonly LatticePoint[];
  readonly how: 'stop' | 'court' | 'work' | 'empty' | 'unresolved';
  /** The cut.stop record of its face (stop blocks), for T34-1's replay. */
  readonly stop: StopUse | null;
  /** The block's land beside `kerb`, empty for most; absent where the arena's ladder cut the district. */
  readonly land?: readonly BlockLand[];
}

/** What partition returns. */
export interface PartitionResult {
  readonly blocks: Block[];
  readonly ways: Way[];
  readonly junctions: Junction[];
  /** The seams with the district's new baseLane portals added (every seam handed in, in order). */
  readonly seams: Seam[];
  readonly portals: Portal[];
  readonly blockFaces: BlockFaces[];
  /** Everything minted, for the next district's collision rule. */
  readonly minted: LiveEntry[];
  readonly report: DistrictReport;
  /** The report's warnings as [code, count] pairs in code order. */
  readonly warningList: readonly (readonly [string, number])[];
}

// ---------------------------------------------------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------------------------------------------------

const S8 = STAGES.S8;
const S6 = STAGES.S6;

/** The faces' class the floor names (§4.7's class-floor row, read by the kernel's expect when its env injects floors). */
export const BLOCK_FACE_CLASS = 'block';

/** The batch-scope hard row S8's batches carry (§3.3's expect: the class floors of the faces it makes). */
export const BLOCK_FLOOR_ROW: Invariant = Object.freeze({ name: 'block-floor', scope: 'batch', class: 'hard', kind: 'classFloor', faceClass: BLOCK_FACE_CLASS });

/** The work-limit counters S8 charges (M0.md §2.2; C-0085). */
export const S8_COUNTERS = Object.freeze(['cut.kernelCalls', 'cut.recursionDepth', 'cut.candidates'] as const);

/** The kernel's counters the district batch's own work limit sums (§3.3; as S1's batch does). */
const TX_COUNTERS = Object.freeze(['insert.points', 'insert.attractQueries', 'insert.placementCandidates', 'insert.crossings', 'tx.facesWalked'] as const);

function point(p: Plat, v: VertexId): LatticePoint {
  return { x: p.vertices.x[v], y: p.vertices.y[v] } as LatticePoint;
}

function stopError(why: string): never {
  throw new RangeError(`BentCutFabric: ${why}`);
}

/** The width map as the kernel's SpineWidths (half the way's width; a way of no width declares none). */
export function spineWidthsOf(widths: ReadonlyMap<Id, number>): SpineWidths {
  return (chain) => {
    if (chain.role !== 'way') return null;
    const w = widths.get(chain.entity);
    return w === undefined ? null : { halfWidthCm: w / 2 };
  };
}

/** The district's coarse L1 faces (its cells), in canonical face order (§3.3's keys; never a slot order). */
export function districtCells(p: Plat, district: Id): FaceId[] {
  const out: FaceId[] = [];
  const F = p.faces[1];
  for (let f = 0; f < p.slots.face[1].top; f += 1) {
    if (!isFaceLive(p, 1, f)) continue;
    const h = F.owner[f];
    if (h >= 0 && idOf(p, h) === district) out.push(f);
  }
  out.sort((a, b) => compareFaces(p, 1, a, b));
  return out;
}

/** Twice a ring's area, as a number (cm²). */
function areaOf(ring: readonly LatticePoint[]): number {
  return Math.abs(area2(ring)) / 2;
}

/** The convex hull's OBB major extent of a point set (the district's L_ref, §4.6 step 9; the hull is ladder.ts's). */
function majorExtent(points: readonly LatticePoint[]): number {
  const box = obb(points.length >= 3 ? hullOf(points) : points);
  return box.ok ? box.value.majorCm : 0;
}

/** The ways on a face's L1 boundary, sorted by id (a representation-free order). */
function boundaryWays(p: Plat, face: FaceId): Id[] {
  const ids = new Set<Id>();
  for (const ring of faceWalk(p, 1, face)) {
    for (const h of ring) {
      for (const r of rowsOn(p, 'edge', h)) {
        const k = rowKey(p, r);
        if (k.role === 'way') ids.add(k.entity);
      }
    }
  }
  return [...ids].sort(compareKeys);
}

// ---------------------------------------------------------------------------------------------------------------------
// The district run
// ---------------------------------------------------------------------------------------------------------------------

/** One face waiting in the recursion: its slot now, its lineage, its depth and its cell. */
interface Pending {
  face: FaceId;
  readonly hash: LineageHash;
  /** Its creation index in the cell's run (§6.3). */
  readonly index: number;
  readonly depth: number;
  readonly cell: number;
  /** A point inside the face when it was made (to find it again if a neighbour's cut re-walked it). */
  readonly seed: LatticePoint | null;
}

/** A lineage hash as a map key. */
function lineageText(h: Readonly<LineageHash>): string {
  return `${String(h[0])},${String(h[1])}`;
}

/**
 * The live entities the run's mint reads (§6.3's collision rule), kept incrementally (queue row Q70): the list itself
 * (the run pushes what it mints and pops what it takes out again) and two indexes over it — by address and by lineage —
 * so each mint is handed exactly the live entries its one record can collide with: those on the record's `dup` chain
 * (every lineage the mint's smallest-free-dup loop tests) and those on its address's `~k` chain, each entry once. The
 * mint reads the set's contents (its taken lineages and taken addresses) and its multiplicity (a live id given twice is
 * refused, queue row Q93); the subset holds each entry once, as the whole list holds each id once (an entry on both
 * chains is listed once, M0-d-05a's fix round S3, J741), so that subset gives the result the whole list gives; the
 * whole list is checked once, when the run starts (the mint's own check of every live entry and the seed key).
 */
class LiveIndex {
  readonly entries: LiveEntry[];
  private readonly byId = new Map<Id, LiveEntry[]>();
  private readonly byLineage = new Map<string, LiveEntry[]>();

  constructor(start: readonly LiveEntry[]) {
    this.entries = [];
    for (const e of start) this.push(e);
  }

  push(e: LiveEntry): void {
    this.entries.push(e);
    const a = this.byId.get(e.id);
    if (a === undefined) this.byId.set(e.id, [e]);
    else a.push(e);
    const k = lineageText(e.lineage);
    const b = this.byLineage.get(k);
    if (b === undefined) this.byLineage.set(k, [e]);
    else b.push(e);
  }

  /** Removes the last entry pushed (the run's own mint, taken out again). */
  pop(): void {
    const e = this.entries.pop();
    if (e === undefined) return;
    const a = this.byId.get(e.id);
    if (a !== undefined) {
      a.pop();
      if (a.length === 0) this.byId.delete(e.id);
    }
    const k = lineageText(e.lineage);
    const b = this.byLineage.get(k);
    if (b !== undefined) {
      b.pop();
      if (b.length === 0) this.byLineage.delete(k);
    }
  }

  get length(): number {
    return this.entries.length;
  }

  /**
   * The live entries one fresh record of `kind` under `key` can collide with: every entry whose lineage the mint's dup
   * loop tests (the key's hash, then dup 1, 2, … while a live non-retired entry holds it), then every entry whose
   * address the suffix loop tests (the natural address of the lineage reached, then `~1`, `~2`, … while one is taken).
   * Each entry once, by object identity, in the order it is first reached: an entry on both chains (one whose lineage
   * the dup loop tests and whose address the suffix loop tests — a retired entry at the lineage reached holding its
   * natural address, say) is not listed again by the suffix loop, which still walks its whole chain; the mint refuses a
   * live id given twice (queue row Q93), and that entry is one live entity.
   */
  relevant(kind: string, key: LineageKey): LiveEntry[] {
    const out: LiveEntry[] = [];
    const listed = new Set<LiveEntry>();
    const take = (at: readonly LiveEntry[]): void => {
      for (const e of at) {
        if (listed.has(e)) continue;
        listed.add(e);
        out.push(e);
      }
    };
    let dup = 0;
    let h = lineageHash(key);
    for (;;) {
      const at = this.byLineage.get(lineageText(h));
      if (at === undefined) break;
      take(at);
      if (!at.some((e) => e.retired !== true)) break;
      dup += 1;
      h = lineageHash({ ...key, dup });
    }
    const natural = addressOf(kind, h, key.arena);
    let id = natural;
    for (let suffix = 1; ; suffix += 1) {
      const at = this.byId.get(id);
      if (at === undefined) break;
      take(at);
      id = `${natural}~${String(suffix)}`;
    }
    return out;
  }
}

/** The mutable state of one district's run (inside the transaction). */
class Run {
  readonly p: Plat;
  readonly rng: Rng;
  readonly live: LiveIndex;
  readonly minted: LiveEntry[] = [];
  readonly cells: CutCells;
  readonly wcells: WidthCells;
  readonly floor: BlockFloor;
  readonly planBase: PlanContext;
  readonly eLo: number;
  readonly eHi: number;
  readonly plotDepthCm: number;
  readonly interior: InteriorRow;
  readonly substitutionMaxCm2: number;
  readonly limits: { kernelCalls: number; recursionDepth: number; candidates: number };
  readonly work = { kernelCalls: 0, recursionDepth: 0, candidates: 0 };
  readonly workCut: WorkCut[] = [];
  stopped: WorkCut['counter'] | null = null;
  /**
   * Detect-and-refuse (N-45; C-0243): set when the run cannot go on safely — a lane it could not take out again, or a
   * face it cannot find again after a refusal re-walked it. The district's batch then returns a typed refusal and the
   * transaction leaves the arena as it was (the stage reports the district refused); never a throw, never a commit.
   */
  abandoned: string | null = null;
  p_: number = 1;
  widthU = 0;
  lRef = 1;
  readonly stops: StopUse[] = [];
  readonly rungs: RungUse[] = [];
  readonly faces: FaceLadder[] = [];
  readonly laneLengths: { lane: Id; lengthCm: number; cls: CutClass; widthCm: number }[] = [];
  readonly warnings = new Map<string, number>();
  readonly blocks: Block[] = [];
  readonly blockFaces: BlockFaces[] = [];
  readonly ways: Way[] = [];
  readonly junctions: Junction[] = [];
  readonly portals: Portal[] = [];
  readonly portalAt: { portal: Portal; at: LatticePoint; spine: Id }[] = [];
  readonly seams: Seam[];
  residueArea = 0;
  builtArea = 0;
  /** Per cell: its next creation index (§6.3's creation order of the cell's run). */
  readonly counters: number[] = [];
  readonly cellHashes: LineageHash[] = [];
  portalIndex = 0;
  kernelCallsThisFace = 0;
  /** Step 10's tolerance as a cosine (cut.settings.continuationCdeg) and the residue's soft share (cut.ladder). */
  readonly continuationCos: number;
  readonly softShare: number;
  /** How far along each side a needle's corner is read (cm): the plot's minimum width (faces.plot.minPlotWidthM). */
  readonly needleArmCm: number;
  /** The widest half-width a spine of the district can have (cm): its ways' and the widest class S8 cuts (the needle pre-test). */
  readonly widestHalfCm: number;
  /** The test-side faults (none in a stage's run) and the candidates that reached their end rows (endRowsFailAt). */
  readonly faults: FabricFaults;
  endRowsReached = 0;
  /** The needle floor's kerb reads so far (needleReadFailsAt). */
  needleReads = 0;

  constructor(
    readonly o: Overlay,
    readonly district: District,
    seams: readonly Seam[],
    readonly ctx: DistrictContext,
  ) {
    this.p = o.plat;
    this.rng = createRng();
    // The mint's own check of every live entry and of the seed key, once for the run (an empty batch mints nothing).
    mint([], ctx.live, [], ctx.seedKey);
    this.live = new LiveIndex(ctx.live);
    this.faults = ctx.faults ?? {};
    this.seams = seams.map((s) => ({ ...s, portals: s.portals.slice() }));
    const cutT = ctx.tables?.cut ?? loadTable('cut');
    this.cells = cutCells(cutT, ctx.preset);
    this.wcells = widthCells(ctx.rung, cutT, ctx.tables?.ways ?? loadTable('ways'));
    const [eLoM, eHiM] = blockDepthRange(ctx.bands, ctx.regime);
    this.eLo = eLoM * M_TO_CM;
    this.eHi = eHiM * M_TO_CM;
    this.plotDepthCm = bandPlotDepth(ctx.bands) * M_TO_CM;
    const faces = ctx.tables?.faces ?? loadTable('faces');
    const angle = faces.cell('plot', 'minInteriorAnglePlotCdeg').value;
    if (typeof angle !== 'number') stopError('faces/plot/minInteriorAnglePlotCdeg is not a number');
    this.floor = { minWidthCm: ctx.bands.depthM[0] * M_TO_CM, minAngleCdeg: angle };
    const plotWidth = faces.cell('plot', 'minPlotWidthM').value;
    if (typeof plotWidth !== 'number') stopError('faces/plot/minPlotWidthM is not a number');
    this.needleArmCm = plotWidth * M_TO_CM;
    this.planBase = { depthRangeM: [eLoM, eHiM], minFrontageM: minFrontage(ctx.bands), cutKind: 'way', table: cutT, ...(ctx.preset === undefined ? {} : { preset: ctx.preset }) };
    this.interior = interiorRow(ctx.prosperity, ctx.density, ctx.rung, this.plotDepthCm, { ...(ctx.tables?.interior === undefined ? {} : { table: ctx.tables.interior }), ...(ctx.deepFactor === undefined ? {} : { deepFactor: ctx.deepFactor }) });
    const factor = cutT.cell('ladder', 'substitutionAreaFactor').value;
    if (typeof factor !== 'number') stopError('cut/ladder/substitutionAreaFactor is not a number');
    this.substitutionMaxCm2 = factor * this.eHi * this.eHi;
    // Every cut cell S8 reads is refused when unreadable, as the others are (notes N-12): no stand-in constant.
    const cont = cutT.cell('settings', 'continuationCdeg').value;
    if (typeof cont !== 'number') stopError('cut/settings/continuationCdeg is not a number');
    this.continuationCos = dmath.cos(cont * RAD_PER_CDEG);
    const soft = cutT.cell('ladder', 'substitutionSoftShare').value;
    if (typeof soft !== 'number') stopError('cut/ladder/substitutionSoftShare is not a number');
    this.softShare = soft;
    let widest = this.wcells.bands.secondary[1];
    for (const w of ctx.widths.values()) if (w > widest) widest = w;
    this.widestHalfCm = widest / 2;
    this.limits = { kernelCalls: 0, recursionDepth: 0, candidates: 0 };
  }

  // ---- identity -------------------------------------------------------------------------------------------------

  /** The lineage hash of a key in the cell's run (unit: the cell; stage S8). */
  hashIn(unit: LineageHash, index: number): LineageHash {
    return lineageHash({ arena: this.ctx.key, unit, stage: S8, epoch: this.ctx.epoch, index, reroll: this.ctx.reroll });
  }

  /** Mints one entity of `kind` under a unit's creation index (§6.3; the collision rule over everything live). */
  mintOne(kind: string, unit: LineageHash, index: number): { id: Id; key: Readonly<Hash128>; hash: LineageHash } {
    const key: LineageKey = { arena: this.ctx.key, unit, stage: S8, epoch: this.ctx.epoch, index, reroll: this.ctx.reroll };
    // The mint reads the live entries this one record can collide with (`LiveIndex.relevant`): the result of the whole list
    // (`wholeLiveMint`, a test seam, reads the whole list itself so a test can hold the two equal).
    const m = mint([{ kind, key }], this.faults.wholeLiveMint === true ? this.live.entries : this.live.relevant(kind, key), [], this.ctx.seedKey)[0];
    const entry = { id: m.identity.id, lineage: m.identity.lineage };
    this.live.push(entry);
    this.minted.push(entry);
    return { id: m.identity.id, key: m.entityKey, hash: m.identity.lineage };
  }

  faceAddress(hash: LineageHash): string {
    return addressOf('face', hash, this.ctx.key);
  }

  stream(entityKeyOf: Readonly<Hash128>, concern: keyof typeof CONCERNS, attempt = 0): Stream {
    return this.rng.stream(entityKeyOf, S8, CONCERNS[concern], { reroll: this.ctx.reroll, attempt, epoch: this.ctx.epoch, salt: 0 });
  }

  warn(code: string, n = 1): void {
    this.warnings.set(code, (this.warnings.get(code) ?? 0) + n);
  }

  /** Abandons the district's run (the first reason is kept). */
  abandon(why: string): void {
    if (this.abandoned === null) this.abandoned = why;
  }

  // ---- work -----------------------------------------------------------------------------------------------------

  /** Charges one unit of a counter; on reaching its limit the run stops recursing (F-WORK, C-0085). */
  charge(counter: 'kernelCalls' | 'candidates'): boolean {
    if (this.stopped !== null) return false;
    this.work[counter] += 1;
    if (this.work[counter] > this.limits[counter]) {
      const name = counter === 'kernelCalls' ? 'cut.kernelCalls' : 'cut.candidates';
      this.stopped = name;
      this.workCut.push({ counter: name, count: this.work[counter], limit: this.limits[counter] });
      return false;
    }
    return true;
  }

  // ---- the faces' geometry --------------------------------------------------------------------------------------

  /** A face's slot now: itself when live and the district's, else the face holding its seed point. */
  locate(f: Pending): FaceId | null {
    const F = this.p.faces[1];
    if (isFaceLive(this.p, 1, f.face) && F.owner[f.face] >= 0 && idOf(this.p, F.owner[f.face]) === this.district.id) {
      if (f.seed === null) return f.face;
      const at = pointLocate(this.p, this.ctx.key, 1, f.seed);
      if (at.on !== 'face' || at.face === f.face) return f.face;
    }
    if (f.seed === null) return null;
    const at = pointLocate(this.p, this.ctx.key, 1, f.seed);
    return at.on === 'face' && at.level === 1 ? at.face : null;
  }

  /** The face as the planner reads it: its kerb's largest component (with its holes) and the spines bounding it. */
  kerbFace(face: FaceId): { kf: KerbFace; rings1: LatticePoint[][]; spineIds: Id[]; empty: boolean } | { error: string } {
    const rings1 = canonicalRings(faceRings(this.p, 1, face));
    const kr = (this.faults.kerbRead ?? kerb)(this.o, face, spineWidthsOf(this.ctx.widths));
    if (!kr.ok) return { error: `${kr.code} ${kr.detail}` };
    const picked = kerbComponent(kr.value);
    if (picked === null || rings1.length === 0) return { kf: { rings: [], spines: [] }, rings1, spineIds: [], empty: true };
    const spines: KerbSpine[] = [];
    const spineIds: Id[] = [];
    // The reach of a portal across a chain boundary (N-57 (1)(a)): its gap against the new lane the planner slides for
    // (the lane band's top, as ladderOn's and the planner's default).
    const newLane = this.wcells.bands.lane[1];
    const reach = (laneWidthCm: number): number => portalGap(this.cells, laneWidthCm, newLane);
    for (const wayId of boundaryWays(this.p, face)) {
      const w = this.ctx.widths.get(wayId);
      if (w === undefined) continue;
      const runs = chainRuns(this.p, this.ctx.key, { role: 'way', entity: wayId });
      for (const run of runs) {
        // The gap reads every portal on the spine, whichever seam records it (C-0298), and the portals of every seam
        // chain through the run's end vertices, at the vertex (N-57 (1)(a), C-0329).
        const sp = spinePortals(this.p, this.ctx.key, this.seams, wayId, run, this.portalAt, reach);
        spineIds.push(wayId);
        spines.push({
          points: run,
          halfWidthCm: w / 2,
          bounding: sp.bounding,
          ...(sp.bounding ? { portals: this.faults.portalsUnread === true ? [] : sp.portals } : {}),
        });
      }
    }
    return { kf: { rings: picked, spines }, rings1, spineIds, empty: false };
  }
}

/**
 * The component of a kerb S8 reads (C-0237 (7)): its largest outer ring (ties: the first in the kernel's canonical
 * order) with the holes inside it; null when no ring has area. One definition for the face the ladder plans on and for
 * the seed points a block records (N-57 (3)).
 */
function kerbComponent(rings: readonly (readonly LatticePoint[])[]): LatticePoint[][] | null {
  const order = outerRings(rings);
  return order.length === 0 ? null : withHoles(rings, order[0]);
}

/**
 * The outer rings of a kerb (those with area) in `kerbComponent`'s order of preference: the largest first, ties in the
 * kernel's canonical order (a stable sort, so the first is the component `kerbComponent` reads).
 */
function outerRings(rings: readonly (readonly LatticePoint[])[]): (readonly LatticePoint[])[] {
  const order = rings.filter((r) => area2(r) > 0).map((r, i) => ({ r, i, a: area2(r) }));
  order.sort((x, y) => (x.a !== y.a ? (x.a > y.a ? -1 : 1) : x.i - y.i));
  return order.map((x) => x.r);
}

/** One component of a kerb: an outer ring with the kerb's holes inside it. */
function withHoles(rings: readonly (readonly LatticePoint[])[], outer: readonly LatticePoint[]): LatticePoint[][] {
  return [outer.slice(), ...rings.filter((h) => area2(h) < 0 && insideFace([outer], h[0])).map((h) => h.slice())];
}

/**
 * A block's seeds in an L1 face (N-57 (3); J318, C-0338; RL6, queue row Q102): poles (`seedOf`, the inscribed circle's
 * centre) of components of the face's kerb, read once.
 *   * Without `parent` — the unsplit block's definition: one seed, the pole of `kerbComponent`, the component the ladder
 *     read.
 *   * With `parent` — a child of a back lane's or through alley's split, `parent` the kerb component the ladder read for
 *     the block (`FaceView.kf.rings`, the kerb AT THE CUT): `partSeeds`, one in every part of the block on the child's
 *     side of the spine.
 * Empty when the kerb has no area, cannot be read, or (with `parent`) holds no component inside it: the child then
 * records no seed — never a wrong one (N-45 (a)). `read` is the kerb's reader, the kernel's but for a test's.
 */
export function kerbSeeds(o: Overlay, face: FaceId, widths: ReadonlyMap<Id, number>, parent?: readonly (readonly LatticePoint[])[], read: KerbRead = kerb): LatticePoint[] {
  const kr = read(o, face, spineWidthsOf(widths));
  if (!kr.ok) return [];
  if (parent !== undefined) return partSeeds(kr.value, parent);
  const picked = kerbComponent(kr.value);
  const s = picked === null ? null : seedOf(picked);
  return s === null ? [] : [s];
}

/** The first of `kerbSeeds` — with a parent, the largest part's — or null when there is none. */
export function kerbSeed(o: Overlay, face: FaceId, widths: ReadonlyMap<Id, number>, parent?: readonly (readonly LatticePoint[])[]): LatticePoint | null {
  return kerbSeeds(o, face, widths, parent)[0] ?? null;
}

/**
 * The seeds of a split child, chosen over the rings of its kerb (`rings`) and of the block's kerb at the cut (`parent`):
 * the pole of EVERY component of `rings` whose pole lies inside `parent` (inside its outer ring and none of its holes),
 * the largest component first (`outerRings`' order).
 *
 * The child's kerb is its face less every bounding band, the new spine's among them, so its components inside `parent`
 * are the block's kerb at the cut on the child's side of the spine less the spine's band (to the kernel's kerb rounding,
 * far inside a pole's depth): one as a rule, several where the band meets a notch of the outline. Each is a part of the
 * block, and a part with no seed is lost to whoever reads the block back by its seeds (S9, the harness). A component
 * outside `parent` is another part of the child FACE — cut off by a lane's band, possibly larger than the block's own (the
 * CITY fixtures of `test/infill/fabric/city-split-seeds.json`) — never the block's.
 *
 * A component thinner than `floorCm` (its inscribed circle's diameter; the attraction distance, under which the kernel
 * joins points) is a crumb of the arithmetic and records none — so every seed stands deep inside its own part, where the
 * lattice's rounding cannot move it out; the part's own test keeps that for any floor. Exported by path for the tests.
 */
export function partSeeds(rings: readonly (readonly LatticePoint[])[], parent: readonly (readonly LatticePoint[])[], floorCm: number = LATTICE.attractCm): LatticePoint[] {
  const out: LatticePoint[] = [];
  for (const r of outerRings(rings)) {
    const part = withHoles(rings, r);
    const s = seedOf(part, floorCm);
    if (s !== null && insidePart(part, s) && insidePart(parent, s)) out.push(s);
  }
  return out;
}

/**
 * Is p inside a kerb component — inside its outer ring (the first) and inside none of its holes? Each ring read alone by
 * sides.ts's even–odd `insideFace` (a point on a ring may read either way; the pole lies far from both).
 */
function insidePart(rings: readonly (readonly LatticePoint[])[], p: XY): boolean {
  if (rings.length === 0 || !insideFace([rings[0]], p)) return false;
  for (let i = 1; i < rings.length; i += 1) if (insideFace([rings[i]], p)) return false;
  return true;
}

/** The planner's streams for a face (§6.1: keyed by the face's lineage). */
function planStreams(run: Run, hash: LineageHash): { rng: Rng; faceKey: Readonly<Hash128>; entity: string; reroll: number; epoch: number } {
  return { rng: run.rng, faceKey: entityKey(run.ctx.seedKey, hash, run.ctx.key), entity: run.faceAddress(hash), reroll: run.ctx.reroll, epoch: run.ctx.epoch };
}

/** A lattice point inside a face (its inscribed circle's centre), or null for a ring of no area or thinner than `floorCm`. */
function seedOf(rings: readonly (readonly LatticePoint[])[], floorCm = 0): LatticePoint | null {
  if (rings.length === 0) return null;
  const r = localThickness(rings);
  if (!(r.thicknessCm > 0) || r.thicknessCm < floorCm) return null;
  return { x: Math.round(r.centre.x), y: Math.round(r.centre.y) } as LatticePoint;
}

/** A face as the ladder reads it: its slot, its kerb face, its L1 rings and the way of each kerb spine. */
interface FaceView {
  readonly face: FaceId;
  readonly kf: KerbFace;
  readonly rings1: readonly (readonly LatticePoint[])[];
  readonly spineIds: readonly Id[];
}

/**
 * The outcome of one candidate tried on the face. A refusal after the kernel split (`touched`: the lane taken out again —
 * 'floor', 'end-rows' — or not — their '-undo's) has re-walked the face: it stands merged back, possibly under a new slot,
 * so the ladder reads its slot again before the next candidate reaches the kernel (C-0243).
 */
type TryResult = { readonly ok: true; readonly children: FaceId[]; readonly slit: boolean } | { readonly ok: false; readonly why: string; readonly touched?: true };

/** How an abandonment names a lane that could not be taken out again, by its refusal's cause; the end rows' otherwise. */
const UNDO_CAUSE: Readonly<Record<string, string>> = Object.freeze({ needle: 'a lane refused by the needle rule', 'kerb-unread': "a lane refused 'kerb-unread' (a child's kerb could not be read)" });

/** Undoes a lane the run inserted (§3.4 `removeEdges`; its vertex rows first, then its chain) and forgets its ids. */
function takeOut(run: Run, laneId: Id, rows: readonly { role: 'junction' | 'portal'; entity: Id }[], mintedBefore: number): boolean {
  let fine = true;
  for (const r of rows) if (!removeEdges(run.o, r).ok) fine = false;
  if (!removeEdges(run.o, { role: 'way', entity: laneId }).ok) fine = false;
  run.ctx.widths.delete(laneId);
  while (run.minted.length > mintedBefore) {
    run.minted.pop();
    run.live.pop();
  }
  return fine && run.faults.takeOutFails !== true;
}

/**
 * Tries one candidate on a face (§4.6 steps 7–9 and 8's transaction): the judgement (no kernel call when it refuses),
 * the lane's id and width, the kernel's splitFace or connectHole, the children checked against the floor (the lane taken
 * out again by removeEdges when one fails), then the ends' junction rows and portals (the lane taken out when one cannot
 * be written: a junction or a portal never names a vertex that does not carry it). `slitAllowed` false (a deep block's
 * back lane or through alley, which must halve its block) refuses a slit judgement before the kernel: a spine that
 * would only join a hole is no spine (N-52 (4); C-0288).
 */
function tryCandidate(run: Run, fv: FaceView, cand: Candidate, cell: number, faceAddr: string, attempt: number, laneClass?: CutClass, extra: Partial<RungUse> = {}, slitAllowed = true): TryResult {
  if (!run.charge('candidates')) return { ok: false, why: 'work_cut' };
  // A 2 cm margin over the floor: the insertion lands each end within a centimetre of where it was judged.
  const j = judge(fv.rings1, cand.chain, run.floor, 2 * LATTICE.unitCm);
  if (!j.ok) return { ok: false, why: j.why };
  if (j.kind === 'slit' && !slitAllowed) return { ok: false, why: 'slit' };
  // An end with no spine beyond it stays on its line, square to it (§4.6 step 7; C-0237 (10)).
  if (!kerbEndsSquare(fv.rings1, cand.chain, cand.ends, run.cells)) return { ok: false, why: 'kerb-arrival' };
  // Continuation (step 10): an end landing on an existing junction of an interior lower-or-equal class spine makes a
  // crossroads, admitted only collinear within 6° and inside the district.
  const cont = continuationRefused(run, fv, cand, laneClass ?? 'lane');
  if (cont !== null) return { ok: false, why: cont };
  const L = lineLength(cand.kerbPoints);
  const cls: CutClass = laneClass ?? cutClass(L, run.ctx.walled, run.ctx.laneLengthM);
  const width = widthOf(L, run.lRef, run.p_, run.wcells.bands[cls]);
  const cellHash = run.cellHashes[cell];
  const mintedBefore = run.minted.length;
  const countBefore = run.counters[cell];
  const lane = run.mintOne('way', cellHash, run.counters[cell]);
  const forget = (): void => {
    run.ctx.widths.delete(lane.id);
    while (run.minted.length > mintedBefore) {
      run.minted.pop();
      run.live.pop();
    }
  };
  if (!run.charge('kernelCalls')) {
    forget();
    return { ok: false, why: 'work_cut' };
  }
  run.ctx.widths.set(lane.id, width);
  run.kernelCallsThisFace += 1;
  const rows = [{ role: 'way' as const, entity: lane.id }];
  let children: FaceId[];
  let slit = false;
  if (j.kind === 'slit') {
    const r = connectHole(run.o, fv.face, cand.chain, { rows });
    if (!r.ok) {
      forget();
      return { ok: false, why: r.code };
    }
    children = [r.value];
    slit = true;
  } else {
    const r = splitFace(run.o, fv.face, cand.chain, { rows });
    if (!r.ok) {
      forget();
      return { ok: false, why: r.code };
    }
    children = [r.value[0], r.value[1]];
    // The floor on the committed-to-be children (the kernel's expect reads the same when its env injects floors).
    for (const c of children) {
      const box = obb(canonicalRings(faceRings(run.p, 1, c))[0] ?? []);
      if (!box.ok || box.value.minorCm < run.floor.minWidthCm) {
        run.kernelCallsThisFace += 1;
        run.charge('kernelCalls');
        const fine = takeOut(run, lane.id, [], mintedBefore);
        if (!fine) run.abandon(`a lane refused by the floor could not be taken out again (face ${faceAddr})`);
        return { ok: false, why: fine ? 'floor' : 'floor-undo', touched: true };
      }
    }
  }
  run.counters[cell] += 1;
  // The ends: a junction row at each end, a portal where the spine bounds the district.
  const ends = laneEnds(run, lane.id, cand.chain);
  const added: { role: 'junction' | 'portal'; entity: Id }[] = [];
  const nodes: Id[] = [];
  const newPortals: { portal: Portal; at: LatticePoint; spine: Id; seam: Id }[] = [];
  const newJunctions: Junction[] = [];
  const armed: { j: Junction; before: Junction['kind'] }[] = [];
  let failed = false;
  let failWhy = 'end-rows';
  run.endRowsReached += 1;
  if (run.faults.endRowsFailAt === run.endRowsReached) failed = true;
  for (let e = 0; e < 2 && !failed; e += 1) {
    const end = cand.ends[e];
    const v = ends[e];
    if (v === null) {
      failed = true;
      break;
    }
    const spineWay = end.kind === 'spine' && end.index >= 0 ? (fv.spineIds[end.index] ?? null) : cand.rung === 'antenna' && e === 0 ? antennaWay(run, v, lane.id) : null;
    const jn = junctionAt(run, v, lane.id, spineWay, cell);
    if (jn === null) {
      failed = true;
      break;
    }
    nodes.push(jn.id);
    if (jn.fresh !== null) {
      added.push({ role: 'junction', entity: jn.id });
      newJunctions.push(jn.fresh);
    } else if (jn.armed !== null) armed.push(jn.armed);
    // The portal (N-57 (1)(b), C-0329): under the first way through v — the planned spine first — whose chain is a seam's
    // of the district, so an end on a vertex of a district-bounding chain is its portal whichever spine it was read on.
    const rec = portalSeamAt(run.p, run.seams, run.district.id, lane.id, spineWay, v);
    if (rec !== null) {
      // The row read at the insertion: a portal inside another's gap (or on a vertex that carries one) takes the lane out
      // again and the ladder goes on to its next candidate (N-57 (1); the stage-end row stays hard).
      const pending = newPortals.map((x) => ({ seam: x.seam, at: x.at, widthCm: x.portal.widthCm }));
      const breach = portalGapBreach(run.p, run.ctx.key, run.seams, rec.seam.id, v, width, run.cells, pending);
      if (breach !== null) {
        failed = true;
        failWhy = `portal-${breach}`;
        break;
      }
      const inner = cand.chain[e === 0 ? 1 : cand.chain.length - 2] ?? cand.chain[e];
      const pt = portalAt(run, rec.seam, rec.way, lane.id, cls, width, v, inner);
      if (pt === null) {
        failed = true;
        break;
      }
      added.push({ role: 'portal', entity: pt.portal.id });
      newPortals.push(pt);
    }
  }
  // The min-angle floor on the children's kerbs (queue row L20), read once the insertion stands whole (its junction
  // and portal rows written): a cut whose band and another spine's run nearly parallel leaves a child's kerb tapering
  // to a needle — its two sides within the plot's minimum corner over the plot's minimum width — that no later stage can
  // use; the cut is refused like a child below the floor ('needle', the lane taken out again) and the ladder goes on.
  // A child whose kerb cannot be read is refused too, under its own cause ('kerb-unread'): the refusal says nothing of
  // needles, and a child left with no kerb could never be planned on or cut (queue row Q199).
  if (!failed && !slit) {
    for (const c of children) {
      if (!needleSuspect(canonicalRings(faceRings(run.p, 1, c)), cand.chain, width / 2 + run.widestHalfCm + 2 * LATTICE.attractCm)) continue;
      const kc = (run.faults.kerbRead ?? kerb)(run.o, c, spineWidthsOf(run.ctx.widths));
      run.needleReads += 1;
      const unread = !kc.ok || run.faults.needleReadFailsAt === run.needleReads;
      if (!unread && needleTips(kc.value, cand.chain, width / 2 + 2 * LATTICE.attractCm, run.floor.minAngleCdeg, run.needleArmCm).length === 0) continue;
      failed = true;
      failWhy = unread ? 'kerb-unread' : 'needle';
      break;
    }
  }
  if (failed) {
    for (const a of armed) {
      a.j.arms.pop();
      a.j.kind = a.before;
    }
    run.kernelCallsThisFace += 1;
    const fine = takeOut(run, lane.id, added, mintedBefore);
    run.counters[cell] = countBefore;
    if (!fine) run.abandon(`${UNDO_CAUSE[failWhy] ?? 'a lane whose end rows failed'} could not be taken out again (face ${faceAddr})`);
    return { ok: false, why: fine ? failWhy : `${failWhy}-undo`, touched: true };
  }
  for (const j2 of newJunctions) run.junctions.push(j2);
  for (const pt of newPortals) {
    const s = run.seams.find((x) => x.id === pt.seam);
    if (s !== undefined) s.portals.push(pt.portal);
    run.portals.push(pt.portal);
    run.portalAt.push({ portal: pt.portal, at: pt.at, spine: pt.spine });
  }
  run.laneLengths.push({ lane: lane.id, lengthCm: L, cls, widthCm: width });
  run.ways.push({
    id: lane.id,
    class: cls,
    spine: { role: 'way', entity: lane.id },
    width: width as Way['width'],
    from: { kind: 'junction', id: nodes[0] },
    to: { kind: 'junction', id: nodes[1] },
    growthStage: 0,
    epoch: run.ctx.epoch,
    provisional: false,
    lifecycle: generatedLifecycle(run.ctx.epoch),
  });
  run.rungs.push({ ...extra, face: faceAddr, rung: cand.rung, attempt, outcome: slit ? 'slit' : 'cut', ...(cand.slide > 0 ? { slide: cand.slide } : {}) });
  return { ok: true, children, slit };
}

/** The way an antenna's tip lies on (its L1 edges' way row other than the new lane's), or null. */
function antennaWay(run: Run, v: VertexId, laneId: Id): Id | null {
  for (const h of outgoing(run.p, v)) {
    for (const r of rowsOn(run.p, 'edge', h)) {
      const k = rowKey(run.p, r);
      if (k.role === 'way' && k.entity !== laneId) return k.entity;
    }
  }
  return null;
}

/** The lane's two end vertices, matched to the chain's two ends (its run's ends, by distance). */
function laneEnds(run: Run, laneId: Id, chain: readonly LatticePoint[]): [VertexId | null, VertexId | null] {
  const r = resolve(run.p, { role: 'way', entity: laneId }, run.ctx.key);
  if (r.view !== 'edges' || r.runs.length !== 1) return [null, null];
  const O = run.p.halfEdges.origin;
  const only = r.runs[0];
  const a = O[only[0]];
  const b = O[only[only.length - 1] ^ 1];
  if (a === b) return [null, null];
  const d = (v: VertexId, q: LatticePoint): number => {
    const pt = point(run.p, v);
    return (pt.x - q.x) * (pt.x - q.x) + (pt.y - q.y) * (pt.y - q.y);
  };
  const c0 = chain[0];
  return d(a, c0) <= d(b, c0) ? [a, b] : [b, a];
}

/** A vertex role row on a vertex (splitThrough at the vertex: its endpoint takes the row, §3.4). */
function addVertexRow(run: Run, v: VertexId, role: 'junction' | 'portal', entity: Id): boolean {
  if (!isVertexLive(run.p, v)) return false;
  const hs = outgoing(run.p, v);
  if (hs.length === 0) return false;
  const r = splitThrough(run.o, hs[0], point(run.p, v), { role, entity });
  return r.ok && r.value === v;
}

/**
 * The junction at a lane end (§4.6 step 7: the T-junction): a junction row of this run already on the vertex is reused
 * (the lane one more arm: a crossroads by continuation); a foreign junction row (an earlier stage's) is named and left
 * as it is; else a fresh S8 Junction — `T` on a spine, `end` on a kerb or a hole — with its ('junction', id) row. Null
 * when the row cannot be written.
 */
function junctionAt(run: Run, v: VertexId, laneId: Id, spineWay: Id | null, cell: number): { id: Id; fresh: Junction | null; armed: { j: Junction; before: Junction['kind'] } | null } | null {
  for (const r of rowsOn(run.p, 'vertex', v)) {
    const k = rowKey(run.p, r);
    if (k.role !== 'junction') continue;
    const own = run.junctions.find((j) => j.id === k.entity);
    if (own === undefined) return { id: k.entity, fresh: null, armed: null };
    const before = own.kind;
    own.arms.push(laneId);
    own.kind = own.arms.length >= 4 ? 'X' : own.kind === 'end' ? 'T' : own.kind;
    return { id: own.id, fresh: null, armed: { j: own, before } };
  }
  const m = run.mintOne('junction', run.cellHashes[cell], run.counters[cell]);
  run.counters[cell] += 1;
  if (!addVertexRow(run, v, 'junction', m.id)) return null;
  const arms = spineWay === null ? [laneId] : [spineWay, laneId];
  return { id: m.id, fresh: { id: m.id, vertex: { role: 'junction', entity: m.id }, arms, kind: spineWay === null ? 'end' : 'T', lifecycle: generatedLifecycle(run.ctx.epoch) }, armed: null };
}

/**
 * The Seam a portal at vertex v on the spine is recorded in — C-0046's minimal record "of that boundary run" (§4.6 step 7;
 * C-0298): among the seams whose runs hold the spine's way, the district's own (the district one of its two sides); of
 * several, the one whose other side owns an L1 face with v on its ring (the district across the spine at v), else the
 * first of the district's in seam order. Undefined on an interior spine, and on a spine that lies in no seam of the
 * district (other districts' boundary run elsewhere along the way: no run of this district there, so no portal record;
 * the planner still reads the spine as bounding and its portals' gap).
 */
function portalSeam(p: Plat, seams: readonly Seam[], own: Id, spineWay: Id, v: VertexId): Seam | undefined {
  const holding = seamsOfSpine(seams, spineWay);
  if (holding.length === 0) return undefined;
  const mine = holding.filter((s) => s.sides.includes(own));
  if (mine.length === 0) return undefined;
  if (mine.length === 1) return mine[0];
  const at = point(p, v);
  for (const s of mine) {
    const other = s.sides[0] === own ? s.sides[1] : s.sides[0];
    if (other === null) continue;
    for (const f of districtCells(p, other)) {
      if (faceRings(p, 1, f).some((ring) => ring.some((q) => q.x === at.x && q.y === at.y))) return s;
    }
  }
  return mine[0];
}

/**
 * The seam and the way a lane end's portal at vertex v is recorded under (N-57 (1)(b), C-0329): `portalSeam` over every
 * way through v in `portalWaysAt`'s order — the planned end's spine first, then the others by id — the first of the
 * district's seams found; null when no chain through v bounds the district (no portal). An end on a vertex of a
 * district-bounding chain is that chain's portal whichever spine the planner read it on (the row reads every chain
 * through the vertex).
 */
export function portalSeamAt(p: Plat, seams: readonly Seam[], district: Id, laneId: Id, spineWay: Id | null, v: VertexId): { seam: Seam; way: Id } | null {
  for (const w of portalWaysAt(p, v, laneId, spineWay)) {
    const seam = portalSeam(p, seams, district, w, v);
    if (seam !== undefined) return { seam, way: w };
  }
  return null;
}

/** A baseLane portal at a lane end on a district-bounding spine (C-0046): the vertex's row and its record; null on failure. */
function portalAt(run: Run, seam: Seam, spineWay: Id, laneId: Id, cls: CutClass, widthCm: number, v: VertexId, inner: LatticePoint): { portal: Portal; at: LatticePoint; spine: Id; seam: Id } | null {
  const m = run.mintOne('portal', run.ctx.lineage as LineageHash, run.portalIndex);
  if (!addVertexRow(run, v, 'portal', m.id)) return null;
  run.portalIndex += 1;
  const at = point(run.p, v);
  const dir = { x: inner.x - at.x, y: inner.y - at.y };
  const portal: Portal = {
    id: m.id,
    wayId: laneId,
    class: cls,
    widthCm: widthCm as Portal['widthCm'],
    at: { role: 'portal', entity: m.id },
    bearing: bearingCdeg(dir.x, dir.y) as Portal['bearing'],
    from: 'baseLane',
    by: run.district.id,
  };
  return { portal, at, spine: spineWay, seam: seam.id };
}

/**
 * Step 10's continuation rule on a candidate's spine ends: an end within attractCm of an existing junction vertex (one
 * of degree ≥ 3, where the insertion would land) makes a crossroads, admitted only on an interior spine (never across a
 * district-boundary edge), of a lower-or-equal class, and collinear within cut.settings.continuationCdeg (6°) with a
 * way leaving the junction on the far side. Returns the refusal's reason, or null.
 */
function continuationRefused(run: Run, fv: FaceView, cand: Candidate, cls: CutClass): string | null {
  const n = cand.chain.length;
  for (let e = 0; e < 2; e += 1) {
    const end = cand.ends[e];
    if (end.kind !== 'spine' || end.index < 0) continue;
    const near = nearestJunction(run, cand.chain[e === 0 ? 0 : n - 1]);
    if (near === null) continue;
    const wayId = fv.spineIds[end.index] ?? null;
    const way = wayId === null ? undefined : (run.ctx.ways.get(wayId) ?? run.ways.find((w) => w.id === wayId));
    const o = point(run.p, near);
    const leaving: XY[] = [];
    for (const h of outgoing(run.p, near)) {
      const q = point(run.p, run.p.halfEdges.origin[h ^ 1]);
      const d = { x: q.x - o.x, y: q.y - o.y };
      const l = Math.sqrt(d.x * d.x + d.y * d.y);
      const x = div(d.x, l);
      const y = div(d.y, l);
      if (x !== null && y !== null) leaving.push({ x, y });
    }
    const why = continuationVerdict({
      bounding: continuationBounds(run.p, run.seams, run.district.id, wayId, near),
      spineClass: way?.class ?? 'secondary',
      cutClass: cls,
      arrival: end.arrival,
      leaving,
      cosTol: run.continuationCos,
    });
    if (why !== null) return why;
  }
  return null;
}

/**
 * Step 10's `bounding` at a continuation's junction (never across a district-boundary edge): the end's spine lies in a
 * seam (C-0298's reading), or a chain through the junction vertex bounds the district — an end on a vertex of a
 * bounding chain read on an interior spine crosses the boundary all the same (N-57 (1)(b), C-0329).
 */
export function continuationBounds(p: Plat, seams: readonly Seam[], district: Id, spineWay: Id | null, v: VertexId): boolean {
  return (spineWay !== null && seamOfSpine(seams, spineWay) !== undefined) || boundsDistrictAt(p, seams, v, district);
}

/** An existing junction vertex (degree ≥ 3, or a junction row) within attractCm of p, or null. */
function nearestJunction(run: Run, p: LatticePoint): VertexId | null {
  const at = pointLocate(run.p, run.ctx.key, 1, p);
  const cand: VertexId[] = [];
  if (at.on === 'vertex') cand.push(at.vertex);
  else if (at.on === 'edge') {
    const h = at.edge;
    cand.push(run.p.halfEdges.origin[h], run.p.halfEdges.origin[h ^ 1]);
  }
  for (const v of cand) {
    const q = point(run.p, v);
    const d2 = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
    if (d2 > LATTICE.attractCm * LATTICE.attractCm) continue;
    if (outgoing(run.p, v).length >= 3) return v;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------
// The ladder on one face
// ---------------------------------------------------------------------------------------------------------------------

/** The plan's start and far side (rung (b)'s inputs) from any plan kind. */
function startFar(plan: CutPlan | null): { start: StartPlan | null; far: FarPlan | null } {
  if (plan === null || plan.kind === 'block') return { start: null, far: null };
  if (plan.kind === 'failed') return { start: plan.start, far: null };
  return { start: plan.start, far: plan.far };
}

/** A parent part far from every face (the `noParentPart` fault): a 1 m square at the lattice's far corner. */
const FAR_PART: readonly (readonly LatticePoint[])[] = Object.freeze([
  Object.freeze([
    { x: -16_000_000, y: -16_000_000 },
    { x: -15_999_900, y: -16_000_000 },
    { x: -15_999_900, y: -15_999_900 },
    { x: -16_000_000, y: -15_999_900 },
  ] as LatticePoint[]),
]);

/** Makes a block of a face that stops (or stands): the deep-interior rule, its record, its residue accounting. */
function makeBlock(run: Run, fv: FaceView | null, item: Pending, how: BlockFaces['how'], stop: StopUse | null): void {
  const kerbRings = fv === null ? [] : fv.kf.rings;
  const m = run.mintOne('block', run.cellHashes[item.cell], item.index);
  const area = kerbRings.length > 0 ? areaOf(kerbRings[0]) : 0;
  run.builtArea += area;
  let d: DeepInterior;
  if (how === 'empty' || how === 'court' || kerbRings.length === 0) {
    // An empty kerb holds no built block; rung (d)'s substitution is a court counted as residue (C-0036).
    if (how === 'court') run.residueArea += area;
    d = { depthClass: 'standard', interior: how === 'court' ? 'court' : how === 'empty' ? 'empty' : 'plots', reach: 'open', thicknessCm: 0, centre: { x: 0, y: 0 }, uniforms: null };
  } else {
    d = deepInterior({ rings: kerbRings }, run.interior, run.stream(m.key, 'cut.interior'));
  }
  let interior = d.interior;
  const seeds: LatticePoint[] = [];
  // The seed: the pole of the kerb's component the ladder read (`kerbComponent`; `kerbSeed`'s unsplit definition).
  const s0 = seedOf(kerbRings);
  if (s0 !== null) seeds.push(s0);
  // A back lane or a through alley: its spine in the same batch (§4.6); refused, the block keeps a court (C-0237 (8)).
  // A spine the judge reads as a slit (one end on a hole of a block that stopped holding it) is refused before the
  // kernel: a slit would stay inserted as a lane while the block is recorded a court with its pre-slit kerb (N-52 (4),
  // detect-and-refuse; C-0288), so the ways and the blocks' interiors always agree.
  if ((interior === 'back_lane' || interior === 'through_alley') && fv !== null) {
    const treatment = interior;
    const sp = interiorSpine(kerbRings[0], d.centre, treatment);
    let cut = false;
    let why = 'none';
    // The spine through the block's centre first; when the judge reads it as a slit (it runs onto a hole of the block),
    // the same spine offset clear of the hole, one try each side, the nearer first (notes N-21; C-0426) — so a hole a
    // parallel spine can pass no longer leaves the block a court. Each line draws nothing.
    const lines: { origin: XY; dir: XY }[] = sp === null ? [] : [sp];
    let view: FaceView = fv;
    for (let i = 0; i < lines.length && !cut && run.stopped === null && run.abandoned === null; i += 1) {
      const cand = spineCandidate(run, view, lines[i], treatment);
      if (cand === null) continue;
      const t = tryCandidate(run, view, cand, item.cell, run.faceAddress(item.hash), 0, treatment === 'back_lane' ? 'lane' : 'alley', {}, false);
      if (!t.ok) {
        if (i === 0) why = t.why;
        if (i === 0 && t.why === 'slit') lines.push(...offsetSpines(kerbRings, lines[0], spineWidth(run, treatment) / 2 + 2 * LATTICE.attractCm));
        // A refusal that re-walked the face: its slot again before another line reaches the kernel (C-0243); a face not
        // found as it was takes no further line (the block keeps its court: no kernel call on a face the run cannot see).
        if (t.touched === true && i + 1 < lines.length) {
          const again = faceAgain(run, item, view);
          if (again === null) break;
          view = again;
        }
        continue;
      }
      if (!t.slit) {
        cut = true;
        // Each child's seeds: the pole of every component of kerb(child) that lies inside the parent's kerb at the cut
        // (`kerbRings`, the component the ladder read) — each part of the block on the child's side of the spine, less
        // the spine's band (RL6) — never a point of another kerb component of the child FACE, even a larger one (J318,
        // C-0338); so each lies strictly inside one ring of kerb(child) as N-57 (3) asks (C-0329) and inside a part of
        // the block as the stop kerb reads it. A child with no such component records none — never a wrong seed
        // (N-45 (a)).
        seeds.length = 0;
        for (const c of t.children) seeds.push(...kerbSeeds(run.o, c, run.ctx.widths, run.faults.noParentPart === true ? FAR_PART : kerbRings, run.faults.kerbRead));
      }
    }
    if (!cut) {
      run.warn('W_DEEP_SPINE_REFUSED');
      interior = 'court';
    }
    if (!cut) run.rungs.push({ face: run.faceAddress(item.hash), rung: 'deep', attempt: 0, outcome: 'refused', why });
  }
  const reach: Block['reach'] = interior === 'court' || interior === 'rear_plots' ? d.reach : 'open';
  run.blocks.push({
    id: m.id,
    face: { owner: m.id, level: 2 },
    district: run.district.id,
    depthClass: d.depthClass,
    interior,
    reach,
    content: 'ordinary',
    lifecycle: generatedLifecycle(run.ctx.epoch),
  });
  run.blockFaces.push({ block: m.id, seeds, kerb: kerbRings[0] ?? [], how, stop });
  if (item.depth > run.work.recursionDepth) run.work.recursionDepth = item.depth;
}

/** The width a deep block's spine is planned at: the band's top of its class (a back lane's lane, a through alley's alley). */
function spineWidth(run: Run, treatment: 'back_lane' | 'through_alley'): number {
  return treatment === 'back_lane' ? run.wcells.bands.lane[1] : run.wcells.bands.alley[1];
}

/**
 * The spine line offset clear of the block's holes (notes N-21): the band of offsets, across the line, at which the
 * line passes within `clearanceCm` of a hole of the kerb component (every hole whose band meets the line's, merged),
 * and the two lines just outside it — the nearer first (ties: the left side) — each kept only while its origin lies
 * inside the component. Empty when no hole's band holds the line.
 */
function offsetSpines(rings: readonly (readonly LatticePoint[])[], sp: { origin: XY; dir: XY }, clearanceCm: number): { origin: XY; dir: XY }[] {
  const n = { x: -sp.dir.y, y: sp.dir.x };
  const spans: [number, number][] = [];
  for (let i = 1; i < rings.length; i += 1) {
    let lo = Infinity;
    let hi = -Infinity;
    for (const q of rings[i]) {
      const s = (q.x - sp.origin.x) * n.x + (q.y - sp.origin.y) * n.y;
      if (s < lo) lo = s;
      if (s > hi) hi = s;
    }
    if (lo <= hi) spans.push([lo - clearanceCm, hi + clearanceCm]);
  }
  let lo = 0;
  let hi = 0;
  let found = false;
  for (let grown = true; grown; ) {
    grown = false;
    for (const [a, b] of spans) {
      if (a <= hi && b >= lo && (a < lo || b > hi || !found)) {
        if (a < lo) lo = a;
        if (b > hi) hi = b;
        found = true;
        grown = true;
      }
    }
  }
  if (!found) return [];
  const offsets = Math.abs(hi) <= Math.abs(lo) ? [hi, lo] : [lo, hi];
  const out: { origin: XY; dir: XY }[] = [];
  for (const o of offsets) {
    const origin = { x: sp.origin.x + n.x * o, y: sp.origin.y + n.y * o };
    if (insidePart(rings, origin)) out.push({ origin, dir: sp.dir });
  }
  return out;
}

/** A back lane's or through alley's straight spine through the block, clipped to its kerb (both ways from the centre). */
function spineCandidate(run: Run, fv: FaceView, sp: { origin: XY; dir: XY }, treatment: 'back_lane' | 'through_alley'): Candidate | null {
  const sides = faceSides(fv.kf.rings, run.cells.turnTolCdeg, 0, run.cells.tangentWindowCm);
  const fwd = rayHit(sides.rings, sp.origin, sp.dir, 0.5);
  const back = rayHit(sides.rings, sp.origin, { x: -sp.dir.x, y: -sp.dir.y }, 0.5);
  if (fwd === null || back === null) return null;
  const width = spineWidth(run, treatment);
  return straightCandidate(fv.kf, sides.rings, back.point, fwd.point, [back.ring, fwd.ring], run.cells, width, 'deep');
}

/** Two canonical ring lists, point for point. */
function sameRings(a: readonly (readonly LatticePoint[])[], b: readonly (readonly LatticePoint[])[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    const r = a[i];
    const q = b[i];
    if (r.length !== q.length) return false;
    for (let j = 0; j < r.length; j += 1) if (r[j].x !== q[j].x || r[j].y !== q[j].y) return false;
  }
  return true;
}

/**
 * The face again after a refusal that re-walked it (C-0243): a lane taken out again (`removeEdges`) merges the two
 * children back, and the merged face may stand under a new slot, so the view's slot can be dead and no later candidate
 * may reach the kernel on it (F-CUT's holed faces #330 and #464 at seed 1 pin it, `relocate.test.ts`). Its slot now
 * is `Run.locate`'s (the slot itself while it is live, the district's and holds the face's seed point; else the face
 * holding the seed point), and it must be the district's with its L1 rings as they were — `removeEdges` leaves the
 * arena as before the insertion (§2.2 rule 3), so the kerb the ladder planned on stands. Null when the face cannot be
 * found or did not come back as it was (the run is then abandoned: detect-and-refuse, N-45).
 */
function faceAgain(run: Run, item: Pending, fv: FaceView): FaceView | null {
  if (run.faults.faceLost === true) return null;
  const face = run.locate({ ...item, face: fv.face });
  if (face === null || !isFaceLive(run.p, 1, face)) return null;
  const h = run.p.faces[1].owner[face];
  if (h < 0 || idOf(run.p, h) !== run.district.id) return null;
  if (!sameRings(canonicalRings(faceRings(run.p, 1, face)), fv.rings1)) return null;
  return face === fv.face ? fv : { ...fv, face };
}

/** The ladder on one face (see the module comment). Returns the faces to recurse on. */
function ladderOn(run: Run, item: Pending): Pending[] {
  const face = run.locate(item);
  const faceAddr = run.faceAddress(item.hash);
  run.kernelCallsThisFace = 0;
  const done = (outcome: FaceLadder['outcome'], after: number): void => {
    run.faces.push({ face: faceAddr, depth: item.depth, kernelCalls: run.kernelCallsThisFace, outcome, facesAfter: after });
  };
  if (face === null) {
    run.rungs.push({ face: faceAddr, rung: 'unresolved', attempt: 0, outcome: 'none', why: 'lost' });
    done('unresolved', 1);
    return [];
  }
  const kr = run.kerbFace(face);
  if ('error' in kr) {
    run.rungs.push({ face: faceAddr, rung: 'unresolved', attempt: 0, outcome: 'block', why: kr.error });
    makeBlock(run, null, item, 'unresolved', null);
    done('unresolved', 1);
    return [];
  }
  let fv: FaceView = { face, kf: kr.kf, rings1: kr.rings1, spineIds: kr.spineIds };
  if (kr.empty) {
    makeBlock(run, fv, item, 'empty', null);
    done('empty', 1);
    return [];
  }
  const kf = fv.kf;
  // F-WORK (C-0085): a run stopped by a count, or a face at the recursion-depth limit, stands as a block.
  if (run.stopped === null && item.depth >= run.limits.recursionDepth) {
    if (!run.workCut.some((w) => w.counter === 'cut.recursionDepth')) run.workCut.push({ counter: 'cut.recursionDepth', count: item.depth, limit: run.limits.recursionDepth });
    run.rungs.push({ face: faceAddr, rung: 'work', attempt: 0, outcome: 'block', why: 'cut.recursionDepth' });
    makeBlock(run, fv, item, 'work', null);
    done('work_cut', 1);
    return [];
  }
  if (run.stopped !== null) {
    run.rungs.push({ face: faceAddr, rung: 'work', attempt: 0, outcome: 'block', why: run.stopped });
    makeBlock(run, fv, item, 'work', null);
    done('work_cut', 1);
    return [];
  }
  const sides = faceSides(kf.rings, run.cells.turnTolCdeg, cornerScale(kf), run.cells.tangentWindowCm);
  const newLane = run.wcells.bands.lane[1];
  const children = (t: Extract<TryResult, { ok: true }>): Pending[] => {
    done(t.slit ? 'slit' : 'cut', t.children.length);
    return t.children.map((c) => {
      const index = run.counters[item.cell];
      run.counters[item.cell] += 1;
      return { face: c, hash: run.hashIn(run.cellHashes[item.cell], index), index, depth: item.depth + 1, cell: item.cell, seed: seedOf(canonicalRings(faceRings(run.p, 1, c))) };
    });
  };

  // Every candidate through here: a refusal that re-walked the face reads its slot again before the next candidate
  // (C-0243); a face that cannot be found again abandons the run (detect-and-refuse, N-45).
  const tryOn = (cand: Candidate, attempt: number, extra?: Partial<RungUse>): TryResult => {
    const t = tryCandidate(run, fv, cand, item.cell, faceAddr, attempt, undefined, extra);
    if (!t.ok && t.touched === true && run.abandoned === null) {
      const again = faceAgain(run, item, fv);
      if (again === null) run.abandon(`the face ${faceAddr} was not found as it was after a '${t.why}' refusal`);
      else fv = again;
    }
    return t;
  };
  const abandoned = (): Pending[] => {
    run.rungs.push({ face: faceAddr, rung: 'unresolved', attempt: 0, outcome: 'none', why: 'abandoned' });
    done('unresolved', 1);
    return [];
  };

  // The reflex pre-cut and the antenna split (before step 1).
  const pre = reflexPreCut(kf, sides, run.plotDepthCm, run.cells, newLane);
  if (pre !== null) {
    const t = tryOn(pre, 0);
    if (t.ok) return children(t);
    run.rungs.push({ face: faceAddr, rung: 'pre', attempt: 0, outcome: 'refused', why: t.why });
    if (run.abandoned !== null) return abandoned();
  }
  if (antennaTips(fv.rings1[0] ?? []).length > 0) {
    const an = antennaCut(kf, sides, fv.rings1[0], run.cells, newLane);
    if (an !== null) {
      const t = tryOn(an, 0);
      if (t.ok) return children(t);
      run.rungs.push({ face: faceAddr, rung: 'antenna', attempt: 0, outcome: 'refused', why: t.why });
      if (run.abandoned !== null) return abandoned();
    } else run.rungs.push({ face: faceAddr, rung: 'antenna', attempt: 0, outcome: 'none' });
  }

  // Step 1 and rung (a).
  const streams = planStreams(run, item.hash);
  const p0 = planCut(kf, run.planBase, streams);
  if (!p0.ok && p0.partial === undefined) {
    run.rungs.push({ face: faceAddr, rung: 'unresolved', attempt: 0, outcome: 'block', why: p0.code });
    makeBlock(run, fv, item, 'unresolved', null);
    done('unresolved', 1);
    return [];
  }
  const plan0 = p0.ok ? p0.value : (p0.partial as CutPlan);
  // Step 1's second half (Q390): narrow enough for a block and too long for one.
  const tooLong = plan0.kind !== 'block' && plan0.minorCm < plan0.stop.tauCm;
  const stop: StopUse = {
    face: faceAddr,
    lineage: item.hash,
    key: keyText(plan0.stop.draw.key),
    uniforms: plan0.stop.uniforms,
    g: plan0.stop.g,
    tauCm: plan0.stop.tauCm,
    minorCm: plan0.minorCm,
    eLoCm: run.eLo,
    eHiCm: run.eHi,
    outcome: plan0.kind === 'block' ? 'block' : tooLong ? 'long' : 'cut',
  };
  run.stops.push(stop);
  if (plan0.kind === 'block') {
    makeBlock(run, fv, item, 'stop', stop);
    done('block', 1);
    return [];
  }
  // The cuts of rungs (a) and (b) refused only for a kerb end that is not square: the last the squared ends try.
  const planned: Candidate[] = [];
  for (let attempt = 0; attempt < run.cells.maxFrames && run.stopped === null; attempt += 1) {
    let plan: CutPlan | null = plan0;
    if (attempt > 0) {
      const pk = planCut(kf, { ...run.planBase, attempt, stop: plan0.stop }, streams);
      plan = pk.ok ? pk.value : ((pk.partial as CutPlan | undefined) ?? null);
    }
    const tDraw = plan?.draws.find((x) => x.concern === 'cut.t');
    const frame = plan !== null && plan.kind !== 'block' ? { turnCdeg: plan.frame.turnCdeg } : {};
    const key = { ...(tDraw === undefined ? {} : { key: keyText(tDraw.key) }), ...frame };
    if (plan !== null && plan.kind === 'cut') {
      for (const g of plan.alternate === null ? [plan.cut] : [plan.cut, plan.alternate]) {
        const chain = snapChain(g.chain);
        if (chain === null) continue;
        const cand: Candidate = { rung: 'a', chain, kerbPoints: g.points, ends: [g.ends[0], g.ends[1]], slide: 0 };
        const t = tryOn(cand, attempt, key);
        if (t.ok) return children(t);
        run.rungs.push({ face: faceAddr, rung: 'a', attempt, outcome: 'refused', why: t.why, ...key });
        if (run.abandoned !== null) return abandoned();
        if (t.why === 'kerb-arrival') planned.push(cand);
      }
    } else {
      if (!run.charge('candidates')) break;
      run.rungs.push({ face: faceAddr, rung: 'a', attempt, outcome: 'none', why: plan === null ? 'plan' : plan.kind, ...key });
    }
  }
  // Rung (b): the mean normal, from the unturned frame's start and far side.
  const sf = startFar(plan0);
  if (sf.start !== null && run.stopped === null) {
    const b = meanNormalCut(kf, sides, sf.start, sf.far, run.cells, newLane);
    if (b !== null) {
      const t = tryOn(b, 0);
      if (t.ok) return children(t);
      run.rungs.push({ face: faceAddr, rung: 'b', attempt: 0, outcome: 'refused', why: t.why });
      if (run.abandoned !== null) return abandoned();
      if (t.why === 'kerb-arrival') planned.unshift(b);
    } else run.rungs.push({ face: faceAddr, rung: 'b', attempt: 0, outcome: 'none' });
  }
  // Rung (c), then (d): the slide; a small face becomes a court block, a larger one slides on (never a refused cut again).
  // A face that is only too long has the midpoint's foot alone, whatever its area, and no squared ends.
  const area = areaOf(kf.rings[0]);
  const feet = run.stopped === null ? slideFeet(sides, tooLong ? 1 : Math.max(1, run.limits.candidates - run.work.candidates)) : [];
  let first = true;
  const squarable: { cand: Candidate; k: number }[] = [];
  for (const foot of feet) {
    if (run.stopped !== null) break;
    const cand = foot.clear && foot.hit !== null ? straightCandidate(kf, sides.rings, foot.foot, foot.hit, [0, foot.hitRing], run.cells, newLane, 'c', foot.k) : null;
    if (cand === null) {
      if (!run.charge('candidates')) break;
      continue;
    }
    const t = tryOn(cand, 0);
    if (t.ok) {
      if (foot.k > 0) run.warn('W_CUT_SLID', foot.k);
      return children(t);
    }
    run.rungs.push({ face: faceAddr, rung: 'c', attempt: 0, outcome: 'refused', why: t.why, slide: foot.k });
    if (run.abandoned !== null) return abandoned();
    if (t.why === 'kerb-arrival') squarable.push({ cand, k: foot.k });
    if (first && area <= run.substitutionMaxCm2) break;
    first = false;
  }
  // The slide's squared ends (queue row Q65): on a face above the substitution bound whose every straight foot was
  // refused, each foot refused only for a kerb end that is not square is tried again ending square, in the slide's
  // order — so a face (c) left uncut stands cut, and every face the straight slide cuts or a court takes is as before.
  // Last, in the same way, rung (b)'s cut and then rung (a)'s in attempt order: on a face whose longest run gives no foot
  // two children of the floor's width (a C-shaped face round a slit), they cross it elsewhere (round S9's holed star).
  if (run.stopped === null && !tooLong && area > run.substitutionMaxCm2) {
    for (const { cand, k } of [...squarable, ...planned.map((p) => ({ cand: p, k: 0 }))]) {
      if (run.stopped !== null) break;
      const sq = squaredFarEnd(cand, fv.rings1, run.cells, run.eLo / 2);
      if (sq === null) continue;
      const t2 = tryOn(sq, 0);
      if (t2.ok) {
        if (k > 0) run.warn('W_CUT_SLID', k);
        return children(t2);
      }
      run.rungs.push({ face: faceAddr, rung: 'c', attempt: 0, outcome: 'refused', why: `squared-${t2.why}`, slide: k });
      if (run.abandoned !== null) return abandoned();
    }
  }
  // Only too long, and no cut divides it, or a work limit halted the ladder on it: an ordinary block, no residue. The halt
  // stays in `workCut`.
  if (tooLong) {
    makeBlock(run, fv, item, 'stop', stop);
    done('block', 1);
    return [];
  }
  if (run.stopped !== null) {
    run.rungs.push({ face: faceAddr, rung: 'work', attempt: 0, outcome: 'block', why: run.stopped });
    makeBlock(run, fv, item, 'work', stop);
    done('work_cut', 1);
    return [];
  }
  if (area <= run.substitutionMaxCm2) {
    run.rungs.push({ face: faceAddr, rung: 'd', attempt: 0, outcome: 'block' });
    makeBlock(run, fv, item, 'court', stop);
    done('court', 1);
    return [];
  }
  // Nothing cut it: the face stands as a block, reported (tier 6, never silent).
  run.rungs.push({ face: faceAddr, rung: 'unresolved', attempt: 0, outcome: 'block', why: 'ladder' });
  makeBlock(run, fv, item, 'unresolved', stop);
  done('unresolved', 1);
  return [];
}

// ---------------------------------------------------------------------------------------------------------------------
// The batch and the strategy
// ---------------------------------------------------------------------------------------------------------------------

/** The scope counts a district's laws read (§5.1 (5)): its expected block count from its land and its band. */
export function districtCounts(p: Plat, cells: readonly FaceId[], eLoCm: number): { faces: number; vertices: number } {
  let area = 0;
  for (const f of cells) {
    const r = canonicalRings(faceRings(p, 1, f));
    if (r.length > 0) area += areaOf(r[0]);
  }
  const q = ratio(area, eLoCm * eLoCm, 'area');
  const faces = Math.max(1, Math.ceil(q.ok ? q.value : 1));
  return { faces, vertices: 16 * faces };
}

/** The district batch's work-limit total (§3.3): the kernel counters' laws over the scope's counts, summed. */
export function districtTxLimit(counts: { faces: number; vertices: number }, district: Id, wl: WorkLimitsTable = loadWorkLimits()): number {
  let sum = 0;
  for (const c of TX_COUNTERS) sum += workLimitOf(wl.law(c), { kind: 'district', id: district }, counts);
  return sum;
}

/** A district's batch: its KernelTx and its callback (the determinism harness runs the same pair on any arena). */
export interface DistrictBatch {
  readonly spec: KernelTx;
  readonly fn: (o: Overlay) => KernelResult<PartitionResult>;
}

/** Builds a district's batch on arena `p` as it stands (the limits read from the district's committed land). */
export function districtBatch(p: Plat, district: District, seams: readonly Seam[], ctx: DistrictContext): DistrictBatch {
  const [eLoM] = blockDepthRange(ctx.bands, ctx.regime);
  const cells0 = districtCells(p, district.id);
  const counts = districtCounts(p, cells0, eLoM * M_TO_CM);
  const wl = ctx.tables?.workLimits ?? loadWorkLimits();
  const scope = { kind: 'district' as const, id: district.id };
  const spec: KernelTx = {
    key: ctx.key,
    level: 1,
    ops: [],
    expect: [BLOCK_FLOOR_ROW],
    onFail: 'reject',
    batch: scope,
    stage: S8,
    rederivesFrom: S8,
    workLimit: districtTxLimit(counts, district.id, wl),
  };
  const fn = (o: Overlay): KernelResult<PartitionResult> => {
    const run = new Run(o, district, seams, ctx);
    run.limits.kernelCalls = workLimitOf(wl.law('cut.kernelCalls'), scope, counts);
    run.limits.recursionDepth = workLimitOf(wl.law('cut.recursionDepth'), scope, counts);
    run.limits.candidates = workLimitOf(wl.law('cut.candidates'), scope, counts);
    const cells = districtCells(run.p, district.id);
    // The district's width exponent (one cut.width draw keyed by the district) and L_ref (its OBB major extent).
    const dKey = entityKey(ctx.seedKey, ctx.lineage, ctx.key);
    const w = drawWidthExponent(run.stream(dKey, 'cut.width'), run.wcells);
    run.p_ = w.p;
    run.widthU = w.u;
    const pts: LatticePoint[] = [];
    for (const f of cells) for (const q of canonicalRings(faceRings(run.p, 1, f))[0] ?? []) pts.push(q);
    run.lRef = Math.max(1, majorExtent(pts));
    cells.forEach((f, ci) => {
      if (run.abandoned !== null) return;
      run.cellHashes.push(lineageHash({ arena: ctx.key, unit: ctx.lineage, stage: S6, epoch: ctx.epoch, index: ci, reroll: ctx.reroll }));
      run.counters.push(1);
      const hash = run.hashIn(run.cellHashes[ci], 0);
      // Depth-first, issue order: the left child before the right (a stack, the right pushed first).
      const stack: Pending[] = [{ face: f, hash, index: 0, depth: 0, cell: ci, seed: seedOf(canonicalRings(faceRings(run.p, 1, f))) }];
      while (stack.length > 0 && run.abandoned === null) {
        const item = stack.pop() as Pending;
        const next = ladderOn(run, item);
        for (let i = next.length - 1; i >= 0; i -= 1) stack.push(next[i]);
      }
    });
    // Detect-and-refuse (C-0243): an abandoned run commits nothing; the transaction leaves the arena as it was.
    if (run.abandoned !== null) return err('E_INVARIANT', `S8 ${district.id}: ${run.abandoned}`);
    const report: DistrictReport = {
      district: district.id,
      cells: cells.length,
      blocks: run.blocks.length,
      lanes: run.ways.length,
      laneLengths: run.laneLengths,
      p: run.p_,
      widthU: run.widthU,
      lRefCm: run.lRef,
      residueAreaCm2: run.residueArea,
      builtAreaCm2: run.builtArea,
      residueShare: run.builtArea > 0 ? (div(run.residueArea, run.builtArea) ?? 0) : 0,
      residueSoftExceeded: run.builtArea > 0 && run.residueArea > run.softShare * run.builtArea,
      work: { ...run.work },
      limits: { ...run.limits },
      workCut: run.workCut.slice(),
      stops: run.stops,
      rungs: run.rungs,
      faces: run.faces,
      warnings: sortedCounts(run.warnings),
      remnants: [],
    };
    const warningList = [...run.warnings.keys()].sort(compareKeys).map((k) => [k, run.warnings.get(k) as number] as const);
    return ok({ blocks: run.blocks, ways: run.ways, junctions: run.junctions, seams: run.seams, portals: run.portals, blockFaces: run.blockFaces, minted: run.minted, report, warningList });
  };
  return { spec, fn };
}

/** A count map as a record in code order (one order for every insertion order). */
function sortedCounts(m: ReadonlyMap<string, number>): Readonly<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const k of [...m.keys()].sort(compareKeys)) out[k] = m.get(k) as number;
  return Object.freeze(out);
}

/**
 * §4.6's `partition(district, seam, ctx)` for `bent-cut`: the district's batch as one callback L1 transaction, through
 * the runner's batch door when the stage's context carries one (RL3, queue row Q39) — so the report counts its
 * block-floor row, its kernel work, a work-limit hit and its kernel warnings, and its faces carry S8's rank (§3.3's kept
 * content) — else through the façade's tx. The door takes the batch's own limit (`districtTxLimit`) and charges the
 * batch's kernel work under `cut.kernelCalls`, the declared law it asks for; that figure is not in the law's unit (the
 * district report's `work.kernelCalls` stays the count of cuts). On a commit the minted entities join `ctx.live` and the
 * stage's warnings go to the report sink.
 */
function partition(district: District, seam: readonly Seam[], ctx: DistrictContext, sc: FabricStageContext, k: Kernel): KernelResult<PartitionResult> {
  if (district.fabric !== 'bent-cut') stopError(`district ${district.id} asks for fabric '${district.fabric}', not bent-cut`);
  const b = districtBatch(k.plat(ctx.key), district, seam, ctx);
  // The shared width map as it stood (notes N-19): a refused batch leaves the arena as it was, and the map with it.
  const widthsBefore = [...ctx.widths];
  const { onFail, batch, workLimit } = b.spec;
  const r = sc.batch === undefined ? k.tx(b.spec, b.fn) : sc.batch({ key: ctx.key, level: 1, counter: S8_COUNTERS[0], counts: {}, onFail, batch, workLimit }, b.fn);
  if (!r.ok) {
    ctx.widths.clear();
    for (const [id, w] of widthsBefore) ctx.widths.set(id, w);
    return err(r.code, r.detail);
  }
  const value = r.value.value as PartitionResult;
  ctx.live.push(...value.minted);
  const sink = sc.report as { warning?: (code: string, count?: number) => void } | undefined;
  if (sink !== undefined && typeof sink.warning === 'function') {
    for (const [code, n] of value.warningList) sink.warning(code, n);
  }
  return ok(value, r.warnings);
}

/** The base's fabric (§4.6 *The strategy slot*): registered for `bent-cut`. */
export const BentCutFabric: FabricStrategy = Object.freeze({
  partition,
  levelledUnits: (): LevelledUnit[] => [],
  terracedEdges: true,
});

/** The fabric row's id the base registers it under (§2.5's FabricStrategyId). */
export const BENT_CUT = 'bent-cut';
