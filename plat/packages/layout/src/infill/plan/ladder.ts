// The ladder of §4.6 (steps 1 – 11, *The deep-interior rule*, *Holes*; §5.1 (5); §6.3) on the copy of a district (town.ts)
// in place of the arena (M0-b-03, hardening rounds S11 to S14). `planDistrict` plans every lane and block of a district and writes
// nothing to the arena, to the width map or to the live list. S8 calls it through fabric.ts, with every switch on.
//
// WITH EVERY SWITCH OFF (`AS_THE_ARENA`) it is bentCutFabric.ts's ladder, statement for statement: the same rungs in the
// same order, the same judge, draws, counts and ids, the same record — held against it on towns and on stress faces
// (bench/test/plan-first/). Its module comment is this one's too; what differs is said here.
//   * A candidate is a lane on the copy (`cutLane`), taken out again (`undoLane`) where the class floor, the portal gap or
//     the needle rule speaks against it. `cut.kernelCalls` is charged where the arena's ladder charges it: once a try,
//     once more for a lane taken out for the floor.
//   * The road edge comes from a reader (edge.ts), its necks closed where the caller asks for it.
//   * Nothing can be lost: a face of the copy keeps its number, so no run is ever abandoned.
//
// THE SWITCHES (`PlanHow`), each on in S8 (`AT_THE_SWITCH`) and off for the comparison:
//   `ownCount`   a face's `kernelCalls` in the report counts the lanes written for it, 0 or 1: a try on the copy is no kernel
//                call. The tries stay in the rungs and the work counters; `most` is the largest number on one face.
//   `cutOnLeft`  judge.ts's reading of a landing on a lane the face walks twice (queue row Q290).
//   `byTree`     THE KEYS OF THE CUTTING TREE (queue row Q241). A face's key is the lineage hash of its parent face's key
//                and its place there, 1 or 2; at the root as today. Its draws hang on it, a block is the face it is, and
//                what the face's cut makes takes the face's key and an index of its own (`PLACE`). Off, draws and ids hang on
//                one running count a cell and one count of portals a district.
//   `allLand`    A FACE'S EDGE CAN STAND IN SEVERAL PARTS (queue row Q220); see "The parts of a face".
//   `settled`    THE EDGE A BLOCK RECORDS IS THE FINISHED NET'S: see `settle`.
//   `ground`     THE GROUND ITSELF IS READ. A child must pass the class floor by its largest circle as well as by its box (judge.ts
//                `underFloor`; queue row Q291). A block whose road edge cannot be read counts the ground of its face as built and as residue, with
//                the warning W_BLOCK_EDGE_UNREAD (Q286).
//   `spines`     what follows a refused back lane or alley (refused.ts).
//   `across`     A FACE THAT IS ONLY TOO LONG IS CUT ACROSS (Q390). Step 1 stops a face that is narrow enough and no longer than
//                `cut.stop.longM`; one that is narrow and longer is 'long', in the arena's ladder too, and stands as an ordinary block
//                where no cut divides it. Here a cut of rungs (a) to (c) on such a face that runs along it (`lengthwise`) is refused
//                for good, and one with an end on an edge without a street waits: those that wait are tried, in the order they were
//                met, once nothing else is left. Neither costs a try until it is tried.
//   `sweep`      BEFORE A FACE IS GIVEN UP rung (c) is tried from other places (Q390, Q305): the perpendicular from every side of the
//                floor's width or more, at five shares of its length (../ladder.ts `sweepFeet`); after the cuts that wait, those of both
//                refused only for their arrival once more, ending square. A face that is cut without it is cut as before.
//   `everyPart`  EVERY PART OF A FACE AT THE FLOOR IS A BLOCK (Q405); see "The parts of a face".
//   `noCrumb`    A FACE WITHOUT LAND FOR A PLOT IS NO BLOCK (Q405): one whose road edge can be read and leaves nothing, or less than the
//                narrowest plot at the band's shallowest depth, ends as a remnant. No id, no draw, no record.
//
// WHAT NO BLOCK HOLDS is told in the report's `remnants`, each piece with its area; it is not built land and no residue.
//
// THE PARTS OF A FACE (`allLand`). The ladder plans on the largest part. Cut, a further part goes with the child face that
// holds it and is read there. Stopped, the largest is the block, and each further part no smaller than the square of the
// band's lower block depth takes its turn, the larger first: it stops with a seed and an edge of its own in the block's list
// (no draw of an interior, no spine), or it is cut. A cut may cross no part that is recorded already (`part`), and a child
// face leaves recorded parts out of its reading: the largest of the rest is its land. A further part of rank r is a node of
// the cutting tree of its own, under the face's key at index 6 + r. A smaller part is counted, not recorded.
//   With `everyPart` the bound is the floor a cut's child is held to (`underFloor`: box and circle), and a further part that stops
// is a block of its own: its id by its key, its stop, its interior and its back lane as any block's. The part a face is planned on
// is asked nothing: a strip narrower than the floor is still the face's block. In a face that holds recorded land and is met without a
// turn, all that is left are further parts: the largest at the floor is planned on, and with none the face has no land of its own. The
// parts under the floor are remnants, counted after every turn, for one that went with a cut's child face is read there.
//
// FOR THE WRITE (prove.ts, groups.ts). As a face ends, the plan writes down the block it is (`DistrictPlan.ended`). A plan made
// again after a refusal is handed the chains it may not lay (`barred`); a try on one is charged as a candidate and refused.
import {
  ACROSS_TIP,
  CONCERNS,
  createRng,
  dmath,
  entityKey,
  keyText,
  LATTICE,
  obb,
  OFF_RINGS,
  orient2d,
  ratio,
  STAGES,
  type Hash128,
  type LatticePoint,
  type LineageHash,
  type Rng,
  type Stream,
} from '@plat/kernel';
import { addressOf, generatedLifecycle, lineageHash, mint, type Block, type Id, type Junction, type LineageKey, type LiveEntry } from '@plat/model';
import { loadTable, loadWorkLimits, workLimitOf } from '@plat/tables';
import type { BlockFaces, BlockLand, DistrictContext, DistrictReport, FabricFaults, FaceLadder, Remnant, RungUse, StopUse, WorkCut } from '../bentCutFabric.js';
import { interiorRow, type InteriorRow } from '../deepInterior.js';
import { bandPlotDepth, blockDepthRange, minFrontage } from '../granularityBands.js';
import {
  antennaCut,
  antennaTips,
  continuationVerdict,
  div,
  hullOf,
  kerbEndsSquare,
  meanNormalCut,
  needleTips,
  reflexPreCut,
  slideFeet,
  snapChain,
  squaredFarEnd,
  straightCandidate,
  sweepFeet,
  type BlockFloor,
  type Candidate,
} from '../ladder.js';
import { cornerScale, cutCells, M_TO_CM, planCut, RAD_PER_CDEG, type CutCells, type CutPlan, type FarPlan, type KerbFace, type KerbSpine, type PlanContext, type StartPlan, type WorkingFrame, type XY } from '../planner.js';
import { portalGap } from '../portals.js';
import { canonicalRings, faceSides, lengthAtKept, lineLength, rayHit } from '../sides.js';
import { cutClass, drawWidthExponent, widthCells, widthOf, type CutClass, type WidthCells } from '../width.js';
import { edgeReader, insidePart, partsOf, partsWithin, ringPoints, type EdgeRead, type Rings, type SeededPart } from './edge.js';
import { interiorOf, judgeCut, needleSuspected, poleOf, underFloor } from './judge.js';
import type { PlanParts } from './parts.js';
import { fallingSpines, todaysSpines, type SpineKind, type SpineRule } from './refused.js';
import { cutLane, linesAt, runPortals, undoLane, wholeLine, type Town, type TownJunction, type TownLane, type TownPortal } from './town.js';

const { S6, S8 } = STAGES;

/** How a district is planned (the module comment). */
export interface PlanHow {
  readonly necks: boolean;
  readonly ownCount: boolean;
  readonly cutOnLeft: boolean;
  readonly byTree: boolean;
  readonly allLand: boolean;
  readonly settled: boolean;
  readonly ground: boolean;
  readonly across: boolean;
  readonly sweep: boolean;
  readonly everyPart: boolean;
  readonly noCrumb: boolean;
  readonly spines: SpineRule;
}

/** The arena ladder's own way: every switch off. */
export const AS_THE_ARENA: PlanHow = Object.freeze({ necks: false, ownCount: false, cutOnLeft: false, byTree: false, allLand: false, settled: false, ground: false, across: false, sweep: false, everyPart: false, noCrumb: false, spines: todaysSpines });
/** S8's way: every switch on. */
export const AT_THE_SWITCH: PlanHow = Object.freeze({ necks: true, ownCount: true, cutOnLeft: true, byTree: true, allLand: true, settled: true, ground: true, across: true, sweep: true, everyPart: true, noCrumb: true, spines: fallingSpines });

/** The places in a face's cut: a child of the tree is 1 or 2, a further part 6 + its rank. No index is used twice. */
export const PLACE = Object.freeze({ lane: 0, children: 1, junctions: 3, portals: 5, furtherPart: 6 });

/**
 * What a district is planned from: S8's own context (its ways hold the classes step 10 reads, beside their widths), the
 * band's flag for a back lane that may fall to an alley (refused.ts; false where none is handed in), and a harness's ear.
 */
export type PlanInput = Omit<DistrictContext, 'faults'> & { readonly laneFallsToAlley?: boolean } & Pick<FabricFaults, 'laid'>;

/** What is read of a district as the stage begins, before any lane of a neighbour's: L_ref and the three work limits. */
export interface PlanEntry {
  readonly lRefCm: number;
  readonly limits: { readonly kernelCalls: number; readonly recursionDepth: number; readonly candidates: number };
}

/** A lane of the plan: its records' fields, its place on the copy, the ids at its two ends (a portal's where it has one). */
export interface PlannedLane {
  readonly id: Id;
  readonly cls: CutClass;
  readonly widthCm: number;
  /** The cut as the ladder judged it; `on.cut` holds the vertices it landed on. */
  readonly chain: readonly LatticePoint[];
  readonly on: TownLane;
  readonly junctions: readonly [Id, Id];
  readonly portals: readonly [Id | null, Id | null];
}

/**
 * A block's record as today's (`BlockFaces`: the fields are the largest part's), and beside it the list of its other land:
 * with `settled`, one entry for each seed of a block its own spine split, in the seeds' order; with `allLand`, one for each
 * further part that stopped. Empty for every other block.
 */
export interface PlannedBlockFaces extends BlockFaces {
  readonly land: readonly BlockLand[];
}

/** A stopped piece of land as the settling reads it again. */
export interface Stopped {
  /** Its block's place in `blockFaces`, and its own in the block's list (−1: the block itself). */
  readonly block: number;
  readonly land: number;
  /** The face of the copy that holds it, and whether that face has been cut since. */
  readonly face: number;
  recut: boolean;
  rings: Rings;
  seed: LatticePoint;
  /** The corners of the face as they stood, and the streets' edges at each. */
  corners: readonly { readonly vertex: number; readonly edges: number }[];
}

/** A face as the ladder ended it. */
export interface FaceEnd {
  /** Its number on the copy as it ended; a further part's cut can take the face up again, and it then ends a second time. */
  readonly face: number;
  /** The block it is (a spine's halves: their block), its place in `blockFaces`; −1 where it has no land of its own. */
  readonly block: number;
}

/** The lanes a plan may not lay, by their chains (`PlannedLane.chain`): never by their ids, for the lane laid in the place of one takes its id. */
export type Barred = readonly (readonly LatticePoint[])[];

/** A district planned. */
export interface DistrictPlan {
  readonly town: Town;
  readonly blocks: readonly Block[];
  readonly blockFaces: PlannedBlockFaces[];
  readonly lanes: readonly PlannedLane[];
  readonly junctions: readonly Junction[];
  readonly minted: readonly LiveEntry[];
  readonly report: DistrictReport;
  /** What the report's record has no field for. */
  readonly counts: {
    /** The largest number of lanes laid on the copy for one face, those taken out again included. */
    readonly most: number;
    /** `allLand`: the further parts recorded, those cut, those under the bound; the blocks with one. With `everyPart`: those that became blocks, those cut, the remnants of kind 'part'; 0. */
    readonly further: { readonly stopped: number; readonly cut: number; readonly under: number; readonly blocks: number };
    /** `settled`: the pieces read again as the net was complete, those whose edge had changed, and those lost (`record`). */
    readonly settled: { readonly read: number; readonly moved: number; readonly lost: number };
    /** The road edges read. */
    readonly edges: number;
    /** The ids for which the mint had to step aside (§6.3's collision rule). */
    readonly renamed: number;
  };
  /** `settled`: what a later group's lane can still change (groups.ts). */
  readonly stopped: readonly Stopped[];
  /** Every face of the copy, as it ended; each once unless a further part was cut. */
  readonly ended: readonly FaceEnd[];
}

/** A face waiting in the recursion: its number on the copy, its key and what that key is made of, its depth and cell. */
interface Pending {
  readonly face: number;
  readonly key: LineageHash;
  readonly unit: LineageHash;
  readonly index: number;
  readonly depth: number;
  readonly cell: number;
}

/** A further part's turn at a stopped face: its block, and the part as it was read there. */
interface Turn {
  readonly block: number;
  readonly part: Rings;
}

/** A face as the ladder reads it. */
interface View {
  readonly face: number;
  readonly kf: KerbFace;
  /** The face's L1 rings, canonical. */
  readonly rings1: Rings;
  /** The line of each of `kf.spines`. */
  readonly lines: readonly number[];
  /** The parts of the edge after the one planned on, the larger first. */
  readonly further: readonly LatticePoint[][][];
}

type Tried = { readonly ok: true; readonly children: readonly number[]; readonly slit: boolean } | { readonly ok: false; readonly why: string };

/** The two cuts the copy refuses and the arena would make (the kernel's netLand.ts), by the name the report gives each. */
const COPY_ONLY: ReadonlyMap<string, string> = new Map([[OFF_RINGS, 'off-rings'], [ACROSS_TIP, 'across-tip']]);

/** Twice an area is exact on the lattice; the area as bentCutFabric.ts takes it. */
function areaOf(ring: readonly LatticePoint[]): number {
  let twice = 0;
  for (let i = 1; i + 1 < ring.length; i += 1) twice += orient2d(ring[0].x, ring[0].y, ring[i].x, ring[i].y, ring[i + 1].x, ring[i + 1].y);
  return Math.abs(twice) / 2;
}

function check(holds: boolean, why: string): asserts holds {
  if (!holds) throw new RangeError(`plan/ladder: ${why}`);
}

/** L_ref and the work limits of a district from its copy as it stands (bentCutFabric.ts `districtCounts`, `majorExtent`). */
export function readEntry(town: Town, parts: Pick<PlanParts, 'ringsOfNet' | 'pointAt'>, input: PlanInput): PlanEntry {
  const eLo = blockDepthRange(input.bands, input.regime)[0] * M_TO_CM;
  const points: LatticePoint[] = [];
  let area = 0;
  town.net.faces.forEach((_, f) => {
    const outer = canonicalRings(ringPoints(town, parts, f))[0] ?? [];
    points.push(...outer);
    if (outer.length > 0) area += areaOf(outer);
  });
  const q = ratio(area, eLo * eLo, 'area');
  const faces = Math.max(1, Math.ceil(q.ok ? q.value : 1));
  const counts = { faces, vertices: 16 * faces };
  const wl = input.tables?.workLimits ?? loadWorkLimits();
  const scope = { kind: 'district' as const, id: town.district };
  const box = obb(points.length >= 3 ? hullOf(points) : points);
  return {
    lRefCm: Math.max(1, box.ok ? box.value.majorCm : 0),
    limits: {
      kernelCalls: workLimitOf(wl.law('cut.kernelCalls'), scope, counts),
      recursionDepth: workLimitOf(wl.law('cut.recursionDepth'), scope, counts),
      candidates: workLimitOf(wl.law('cut.candidates'), scope, counts),
    },
  };
}

/** The edges of level ≤ 1 at a vertex of the copy. */
function edgesAt(town: Town, v: number): number {
  let n = 0;
  for (const h of town.net.out[v]) if (town.net.pairLevel[h >> 1] <= 1) n += 1;
  return n;
}

/** Does a chain cross a part of an edge: meet one of its rings properly, or have a point inside it? */
export function crossesPart(chain: readonly LatticePoint[], part: Rings): boolean {
  if (chain.some((q) => insidePart(part, q))) return true;
  for (let i = 0; i + 1 < chain.length; i += 1) {
    const [p, q] = [chain[i], chain[i + 1]];
    for (const ring of part) {
      for (let j = 0; j < ring.length; j += 1) {
        const [a, b] = [ring[j], ring[(j + 1) % ring.length]];
        const apart = (u: number, v: number): boolean => (u > 0 && v < 0) || (u < 0 && v > 0);
        if (apart(orient2d(p.x, p.y, q.x, q.y, a.x, a.y), orient2d(p.x, p.y, q.x, q.y, b.x, b.y)) && apart(orient2d(a.x, a.y, b.x, b.y, p.x, p.y), orient2d(a.x, a.y, b.x, b.y, q.x, q.y))) return true;
      }
    }
  }
  return false;
}

/** Does a chain run through a barred one's points, in either direction? */
function isBarred(chain: readonly LatticePoint[], barred: Barred): boolean {
  const n = chain.length;
  const same = (a: LatticePoint, b: LatticePoint): boolean => a.x === b.x && a.y === b.y;
  return barred.some((b) => b.length === n && (b.every((q, i) => same(q, chain[i])) || b.every((q, i) => same(q, chain[n - 1 - i]))));
}

/** The plan's start and far side (rung (b)'s inputs) from any plan kind. */
function startFar(plan: CutPlan): { start: StartPlan | null; far: FarPlan | null } {
  if (plan.kind === 'block') return { start: null, far: null };
  return { start: plan.start, far: plan.kind === 'failed' ? null : plan.far };
}

/**
 * Is a cut from p to q one along its face? It is when it stands less than 45 degrees off the long side of the face's smallest box: twice
 * (v · m)² over |v|², so no angle is taken; at 45 degrees it is not. A slope turns the frame's working axis by up to 45 degrees off
 * that side, so by the axis a square cross cut could be refused and one along a strip pass: the box is what is read.
 */
export function lengthwise(p: XY, q: XY, frame: Pick<WorkingFrame, 'obb'>): boolean {
  const { major } = frame.obb;
  const x = q.x - p.x;
  const y = q.y - p.y;
  const d = x * major.x + y * major.y;
  return 2 * d * d > x * x + y * y;
}

/** A count map as a record in code order. */
function sortedCounts(m: ReadonlyMap<string, number>): Readonly<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const [k, n] of [...m].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) out[k] = n;
  return Object.freeze(out);
}

/** The entities alive, by id and by lineage: a fresh one that meets neither is what the mint would give it. */
class Alive {
  private readonly ids = new Set<Id>();
  private readonly lineages = new Set<string>();
  readonly minted: LiveEntry[] = [];
  renamed = 0;

  constructor(
    private readonly before: readonly LiveEntry[],
    private readonly seedKey: Readonly<Hash128>,
  ) {
    for (const e of before) this.add(e);
  }

  private static text(h: Readonly<LineageHash>): string {
    return `${String(h[0])},${String(h[1])}`;
  }

  private add(e: LiveEntry): void {
    this.ids.add(e.id);
    this.lineages.add(Alive.text(e.lineage));
  }

  /** §6.3's mint of one entity: by its lineage hash alone, or by the mint itself where an id or a lineage is taken. */
  mint(kind: string, key: LineageKey): { id: Id; key: Readonly<Hash128>; lineage: LineageHash } {
    let lineage = lineageHash(key);
    let id = addressOf(kind, lineage, key.arena);
    if (this.ids.has(id) || this.lineages.has(Alive.text(lineage))) {
      this.renamed += 1;
      const m = mint([{ kind, key }], [...this.before, ...this.minted], [], this.seedKey)[0].identity;
      id = m.id;
      lineage = m.lineage;
    }
    const entry = { id, lineage };
    this.add(entry);
    this.minted.push(entry);
    return { id, key: entityKey(this.seedKey, lineage, key.arena), lineage };
  }

  /** Forgets what was minted since there were `n`. */
  backTo(n: number): void {
    for (const e of this.minted.splice(n)) {
      this.ids.delete(e.id);
      this.lineages.delete(Alive.text(e.lineage));
    }
  }
}

/** One district's planning. */
class Run {
  private readonly rng: Rng = createRng();
  private readonly alive: Alive;
  private readonly cells: CutCells;
  private readonly wcells: WidthCells;
  private readonly floor: BlockFloor;
  private readonly planBase: PlanContext;
  private readonly eLo: number;
  private readonly eHi: number;
  private readonly plotDepthCm: number;
  private readonly interior: InteriorRow;
  private readonly substitutionMaxCm2: number;
  private readonly continuationCos: number;
  private readonly softShare: number;
  private readonly needleArmCm: number;
  private readonly widestHalfCm: number;
  private readonly newLaneCm: number;
  /** `noCrumb`: the least land that is a block (cm²), the narrowest plot at the band's shallowest depth. */
  private readonly leastCm2: number;
  private readonly edgeOf: EdgeRead;
  private readonly p: { u: number; p: number };

  private readonly work = { kernelCalls: 0, recursionDepth: 0, candidates: 0 };
  private readonly workCut: WorkCut[] = [];
  private halted: WorkCut['counter'] | null = null;
  private readonly stops: StopUse[] = [];
  private readonly rungs: RungUse[] = [];
  private readonly faces: FaceLadder[] = [];
  private readonly warnings = new Map<string, number>();
  private readonly blocks: Block[] = [];
  private readonly blockFaces: PlannedBlockFaces[] = [];
  private readonly lanes: PlannedLane[] = [];
  private readonly laneLengths: { lane: Id; lengthCm: number; cls: CutClass; widthCm: number }[] = [];
  private readonly classOf = new Map<number, CutClass>();
  private readonly junctionIds = new Map<TownJunction, Id>();
  private readonly junctions: { readonly id: Id; readonly at: TownJunction }[] = [];
  private readonly stopped: Stopped[] = [];
  private readonly ended: FaceEnd[] = [];
  private residueArea = 0;
  private builtArea = 0;
  private readonly cellKeys: LineageHash[] = [];
  /** `byTree` off: a cell's next index, and the district's next portal. */
  private readonly counters: number[] = [];
  private portalIndex = 0;
  /** The face's calls as the arena counts them, the lanes laid for it, and those that stand. */
  private face = { calls: 0, laid: 0, stand: 0 };
  private most = 0;
  private edges = 0;
  private readonly further = { stopped: 0, cut: 0, under: 0, blocks: 0 };
  private readonly remnants: Remnant[] = [];
  private readonly settledCount = { read: 0, moved: 0, lost: 0 };

  constructor(
    private readonly town: Town,
    private readonly input: PlanInput,
    private readonly parts: PlanParts,
    private readonly how: PlanHow,
    private readonly entry: PlanEntry,
    private readonly barred: Barred,
  ) {
    this.alive = new Alive(input.live, input.seedKey);
    const { bands, tables } = input;
    const cutT = tables?.cut ?? loadTable('cut');
    const faces = tables?.faces ?? loadTable('faces');
    const cell = (t: typeof cutT, row: string, name: string): number => {
      const v = t.cell(row, name).value;
      if (typeof v !== 'number') throw new RangeError(`plan/ladder: ${t.id}/${row}/${name} is not a number`);
      return v;
    };
    this.cells = cutCells(cutT, input.preset);
    this.wcells = widthCells(input.rung, cutT, tables?.ways ?? loadTable('ways'));
    const depthM = blockDepthRange(bands, input.regime);
    this.eLo = depthM[0] * M_TO_CM;
    this.eHi = depthM[1] * M_TO_CM;
    this.plotDepthCm = bandPlotDepth(bands) * M_TO_CM;
    this.floor = { minWidthCm: bands.depthM[0] * M_TO_CM, minAngleCdeg: cell(faces, 'plot', 'minInteriorAnglePlotCdeg') };
    this.needleArmCm = cell(faces, 'plot', 'minPlotWidthM') * M_TO_CM;
    this.planBase = { depthRangeM: depthM, minFrontageM: minFrontage(bands), cutKind: 'way', table: cutT, ...(input.preset === undefined ? {} : { preset: input.preset }) };
    this.interior = interiorRow(input.prosperity, input.density, input.rung, this.plotDepthCm, { ...(tables?.interior === undefined ? {} : { table: tables.interior }), ...(input.deepFactor === undefined ? {} : { deepFactor: input.deepFactor }) });
    this.substitutionMaxCm2 = cell(cutT, 'ladder', 'substitutionAreaFactor') * this.eHi * this.eHi;
    this.continuationCos = dmath.cos(cell(cutT, 'settings', 'continuationCdeg') * RAD_PER_CDEG);
    this.softShare = cell(cutT, 'ladder', 'substitutionSoftShare');
    let widest = this.wcells.bands.secondary[1];
    for (const w of input.widths.values()) if (w > widest) widest = w;
    this.widestHalfCm = widest / 2;
    this.newLaneCm = this.wcells.bands.lane[1];
    this.leastCm2 = this.needleArmCm * this.floor.minWidthCm;
    const read = edgeReader(parts, how.necks);
    this.edgeOf = (t, f) => {
      this.edges += 1;
      return read(t, f);
    };
    this.p = drawWidthExponent(this.stream(entityKey(input.seedKey, input.lineage, input.key), 'cut.width'), this.wcells);
  }

  // ---- identity, draws, counts -----------------------------------------------------------------------------------------------

  private keyIn(unit: Readonly<LineageHash>, index: number): LineageKey {
    return { arena: this.input.key, unit: unit as LineageHash, stage: S8, epoch: this.input.epoch, index, reroll: this.input.reroll };
  }

  private hashIn(unit: LineageHash, index: number): LineageHash {
    return lineageHash(this.keyIn(unit, index));
  }

  private addressOfFace(key: LineageHash): string {
    return addressOf('face', key, this.input.key);
  }

  private stream(of: Readonly<Hash128>, concern: keyof typeof CONCERNS): Stream {
    return this.rng.stream(of, S8, CONCERNS[concern], { reroll: this.input.reroll, attempt: 0, epoch: this.input.epoch, salt: 0 });
  }

  /** The unit and index of the next thing a face's cut makes: its own place in the tree, or the cell's running count. */
  private next(item: Pending, place: number): Pick<Pending, 'unit' | 'index'> {
    if (this.how.byTree) return { unit: item.key, index: place };
    const index = this.counters[item.cell];
    this.counters[item.cell] += 1;
    return { unit: this.cellKeys[item.cell], index };
  }

  private mint(kind: string, at: Pick<Pending, 'unit' | 'index'>): ReturnType<Alive['mint']> {
    return this.alive.mint(kind, this.keyIn(at.unit, at.index));
  }

  private warn(code: string, n = 1): void {
    this.warnings.set(code, (this.warnings.get(code) ?? 0) + n);
  }

  private charge(counter: 'kernelCalls' | 'candidates'): boolean {
    if (this.halted !== null) return false;
    this.work[counter] += 1;
    if (this.work[counter] > this.entry.limits[counter]) {
      this.halted = `cut.${counter}`;
      this.workCut.push({ counter: this.halted, count: this.work[counter], limit: this.entry.limits[counter] });
      return false;
    }
    return true;
  }

  // ---- a face --------------------------------------------------------------------------------------------------------------------

  private canonical(face: number): LatticePoint[][] {
    return canonicalRings(ringPoints(this.town, this.parts, face));
  }

  /** The pieces of land recorded so far that a face holds, by their seeds. */
  private recordedIn(rings1: Rings): Stopped[] {
    return this.how.allLand && rings1.length > 0 ? this.stopped.filter((s) => insidePart(rings1, s.seed)) : [];
  }

  /**
   * The face as the planner reads it: the largest part of its road edge — or, at a further part's turn, that part — with
   * its holes, and the streets along its edges, a street that bounds the district with the portals near it. `empty` where
   * no part is left to plan on.
   */
  private view(face: number, turn: Turn | null): View | { readonly error: string } | { readonly empty: true; readonly recorded: boolean } {
    const { town, parts } = this;
    const rings1 = this.canonical(face);
    const r = this.edgeOf(town, face);
    if (!r.ok) return { error: `${r.code} ${r.detail}` };
    const recorded = this.recordedIn(rings1);
    const all = partsOf(r.value).map((x) => x.rings);
    const free = recorded.length === 0 ? all : all.filter((x) => !recorded.some((s) => insidePart(x, s.seed)));
    // In a face that holds recorded land the parts left are further parts: `everyPart` holds each to the floor of a cut's child.
    const own = this.how.everyPart && turn === null && recorded.length > 0 ? free.filter((x) => !this.small(x)) : free;
    let picked = own[0];
    if (turn !== null) {
      const seed = poleOf(turn.part);
      picked = free.find((x) => seed !== null && insidePart(x, seed)) ?? turn.part.map((ring) => ring.slice());
    }
    if (picked === undefined || rings1.length === 0) {
      if (recorded.length > 0) for (const x of free) this.under(x);
      return { empty: true, recorded: recorded.length > 0 };
    }
    if (!this.how.everyPart && turn === null && recorded.length > 0 && areaOf(picked[0]) < this.eLo * this.eLo) {
      this.further.under += free.length;
      return { empty: true, recorded: true };
    }
    const along = new Set<number>();
    for (const ring of parts.ringsOfNet(town.net, face)) {
      for (const h of ring) {
        for (const row of town.net.rows[h >> 1]) {
          const l = row.role === 'way' ? town.lineOf.get(row.entity) : undefined;
          if (l !== undefined && (town.lines[l].halfWidthCm > 0 || this.input.widths.has(row.entity))) along.add(l);
        }
      }
    }
    const id = (l: number): Id => town.lines[l].id;
    const spines: KerbSpine[] = [];
    const lines: number[] = [];
    for (const l of [...along].sort((a, b) => (id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0))) {
      town.lines[l].runs.forEach((run, i) => {
        const on = runPortals(town, l, i, (w) => portalGap(this.cells, w, this.newLaneCm));
        lines.push(l);
        spines.push({ points: run.points, halfWidthCm: town.lines[l].halfWidthCm, bounding: on.bounding, ...(on.bounding ? { portals: on.portals } : {}) });
      });
    }
    return { face, kf: { rings: picked, spines }, rings1, lines, further: turn === null ? free.filter((x) => x !== picked) : [] };
  }

  // ---- one candidate -----------------------------------------------------------------------------------------------------------------

  /** The street an antenna's tip lies on. */
  private antennaLine(tip: LatticePoint): number {
    const { net, lineOf } = this.town;
    const v = this.vertexOf(tip);
    if (v < 0) return -1;
    for (const h of net.out[v]) for (const row of net.rows[h >> 1]) if (row.role === 'way') return lineOf.get(row.entity) ?? -1;
    return -1;
  }

  private vertexOf(q: LatticePoint): number {
    const { x, y } = this.town.net;
    for (let v = 0; v < x.length; v += 1) if (x[v] === q.x && y[v] === q.y) return v;
    return -1;
  }

  /** A crossing (three edges or more) within `attractCm` of a point that lies on an edge or a vertex of the copy, or −1. */
  private crossingNear(q: LatticePoint): number {
    const { net } = this.town;
    const { x: X, y: Y, origin: O } = net;
    const v = this.vertexOf(q);
    if (v >= 0 && net.vertexLevel[v] <= 1) return net.out[v].length >= 3 ? v : -1;
    for (let e = 0; e < net.pairLevel.length; e += 1) {
      if (net.pairLevel[e] > 1) continue;
      const [a, b] = [O[2 * e], O[2 * e + 1]];
      if (q.x < Math.min(X[a], X[b]) || q.x > Math.max(X[a], X[b]) || q.y < Math.min(Y[a], Y[b]) || q.y > Math.max(Y[a], Y[b])) continue;
      if (orient2d(X[a], Y[a], X[b], Y[b], q.x, q.y) !== 0) continue;
      const att2 = LATTICE.attractCm * LATTICE.attractCm;
      return [a, b].find((w) => (X[w] - q.x) * (X[w] - q.x) + (Y[w] - q.y) * (Y[w] - q.y) <= att2 && net.out[w].length >= 3) ?? -1;
    }
    return -1;
  }

  /** Step 10 at both ends of a candidate: why no crossroads may stand there, or null. */
  private continuation(view: View, cand: Candidate, cls: CutClass): string | null {
    const { town } = this;
    const { net } = town;
    for (const e of [0, 1] as const) {
      const end = cand.ends[e];
      if (end.kind !== 'spine' || end.index < 0) continue;
      const v = this.crossingNear(cand.chain[e === 0 ? 0 : cand.chain.length - 1]);
      if (v < 0) continue;
      const line = view.lines[end.index];
      const leaving: XY[] = [];
      for (const h of net.out[v]) {
        const w = net.origin[h ^ 1];
        const dx = net.x[w] - net.x[v];
        const dy = net.y[w] - net.y[v];
        const l = Math.sqrt(dx * dx + dy * dy);
        const x = div(dx, l);
        const y = div(dy, l);
        if (x !== null && y !== null) leaving.push({ x, y });
      }
      const bounds = town.lines[line].seams.length > 0 || linesAt(town, v).some((l) => town.lines[l].seams.some((s) => town.seams[s].sides.includes(town.district)));
      const why = continuationVerdict({
        bounding: bounds,
        spineClass: this.classOf.get(line) ?? this.input.ways.get(town.lines[line].id)?.class ?? 'secondary',
        cutClass: cls,
        arrival: end.arrival,
        leaving,
        cosTol: this.continuationCos,
      });
      if (why !== null) return why;
    }
    return null;
  }

  /** portals.ts `portalGapBreach` for the portal an end of the last lane left: against every other but the lane's own later one. */
  private breach(at: { readonly seam: number; readonly portal: TownPortal }, later: TownPortal | null): 'two-portals' | 'gap' | null {
    const { town, cells } = this;
    const q = at.portal.at;
    const others = (s: number): TownPortal[] => town.seams[s].portals.filter((o) => o !== at.portal && o !== later);
    if (town.seams.some((_, s) => others(s).some((o) => o.at.x === q.x && o.at.y === q.y))) return 'two-portals';
    for (const l of town.seams[at.seam].lines) {
      const line = town.lines[l];
      const on = (p: LatticePoint): boolean => line.runs.some((r) => r.points.some((z) => z.x === p.x && z.y === p.y));
      if (!on(q)) continue;
      const whole = wholeLine(line.runs);
      const s0 = lengthAtKept(whole, q);
      for (const s of line.seams) {
        for (const o of others(s)) {
          if (Math.abs(lengthAtKept(whole, o.at) - s0) < portalGap(cells, o.widthCm, at.portal.widthCm) - 2 * LATTICE.unitCm && on(o.at)) return 'gap';
        }
      }
    }
    return null;
  }

  /** Does the cut leave a child whose road edge tapers to a needle beside it, or cannot be read? */
  private needle(children: readonly number[], chain: readonly LatticePoint[], halfWidthCm: number): 'needle' | 'kerb-unread' | null {
    const near = halfWidthCm + 2 * LATTICE.attractCm;
    for (const c of children) {
      if (!needleSuspected(this.canonical(c), chain, halfWidthCm + this.widestHalfCm + 2 * LATTICE.attractCm)) continue;
      const r = this.edgeOf(this.town, c);
      if (!r.ok) return 'kerb-unread';
      if (needleTips(r.value, chain, near, this.floor.minAngleCdeg, this.needleArmCm).length > 0) return 'needle';
    }
    return null;
  }

  /** Tries one candidate on a face (bentCutFabric.ts `tryCandidate`); `spine`: a deep block's own, by its class and test. */
  private tryOn(view: View, item: Pending, cand: Candidate, attempt: number, extra: Partial<RungUse> = {}, spine: { readonly cls: CutClass; readonly lands: () => boolean } | null = null): Tried {
    const { town, parts } = this;
    const no = (why: string): Tried => ({ ok: false, why });
    if (!this.charge('candidates')) return no('work_cut');
    if (isBarred(cand.chain, this.barred)) return no('barred');
    const j = judgeCut(view.rings1, cand.chain, this.floor, 2 * LATTICE.unitCm, this.how.cutOnLeft);
    if (!j.ok) return no(j.why);
    if (j.kind === 'slit' && spine !== null) return no('slit');
    if (!kerbEndsSquare(view.rings1, cand.chain, cand.ends, this.cells)) return no('kerb-arrival');
    const cont = this.continuation(view, cand, spine?.cls ?? 'lane');
    if (cont !== null) return no(cont);
    if (this.recordedIn(view.rings1).some((s) => crossesPart(cand.chain, s.rings))) return no('part');
    if (spine !== null && !spine.lands()) return no('landing');
    const L = lineLength(cand.kerbPoints);
    const cls = spine?.cls ?? cutClass(L, this.input.walled, this.input.laneLengthM);
    const width = widthOf(L, this.entry.lRefCm, this.p.p, this.wcells.bands[cls]);
    const minted = this.alive.minted.length;
    const counter = this.counters[item.cell];
    const lane = this.mint('way', this.next(item, PLACE.lane)).id;
    const forget = (why: string): Tried => {
      this.alive.backTo(minted);
      this.counters[item.cell] = counter;
      return no(why);
    };
    if (!this.charge('kernelCalls')) return forget('work_cut');
    this.face.calls += 1;
    const planned = cand.ends.map((end, e) => (end.kind === 'spine' && end.index >= 0 ? view.lines[end.index] : cand.rung === 'antenna' && e === 0 ? this.antennaLine(cand.chain[0]) : -1));
    const r = cutLane(town, parts, view.face, cand.chain, { id: lane, widthCm: width, spines: [planned[0], planned[1]] });
    if (!r.ok) return forget(COPY_ONLY.get(r.detail) ?? r.code);
    const on = r.value;
    this.face.laid += 1;
    const back = (why: string): Tried => {
      undoLane(town, parts, on);
      this.face.calls += 1;
      return forget(why);
    };
    const slit = on.cut.kind === 'join';
    if (slit !== (j.kind === 'slit')) {
      undoLane(town, parts, on);
      return forget('E_HOLE_CONTACT');
    }
    const children = slit ? [on.cut.left] : [on.cut.left, on.cut.right];
    if (!slit && children.some((c) => underFloor(ringPoints(town, parts, c), this.floor.minWidthCm, this.how.ground))) {
      this.charge('kernelCalls');
      return back('floor');
    }
    // The ends: a junction and, on a seam of the district, a portal; the first end's before the second's.
    const nodes: Id[] = [];
    const gates: (Id | null)[] = [];
    for (const [e, end] of on.ends.entries()) {
      if (end.junction.given !== null) nodes.push(end.junction.given);
      else {
        let id = this.junctionIds.get(end.junction);
        if (id === undefined) {
          id = this.mint('junction', this.next(item, PLACE.junctions + e)).id;
          this.junctionIds.set(end.junction, id);
        }
        nodes.push(id);
      }
      if (end.portal === null) gates.push(null);
      else {
        const b = this.breach(end.portal, e === 0 ? (on.ends[1].portal?.portal ?? null) : null);
        if (b !== null) return this.unnamed(on, back(`portal-${b}`));
        gates.push(this.mint('portal', this.how.byTree ? { unit: item.key, index: PLACE.portals + e } : { unit: this.input.lineage as LineageHash, index: this.portalIndex }).id);
        this.portalIndex += 1;
      }
    }
    const tapers = slit ? null : this.needle(children, cand.chain, width / 2);
    if (tapers !== null) return this.unnamed(on, back(tapers));
    // The lane stands.
    this.face.stand += 1;
    for (const s of this.stopped) if (s.face === view.face) s.recut = true;
    on.ends.forEach((end, e) => {
      if (end.fresh) this.junctions.push({ id: nodes[e], at: end.junction });
    });
    this.classOf.set(on.line, cls);
    this.lanes.push({ id: lane, cls, widthCm: width, chain: cand.chain, on, junctions: [nodes[0], nodes[1]], portals: [gates[0], gates[1]] });
    this.laneLengths.push({ lane, lengthCm: L, cls, widthCm: width });
    this.rungs.push({ ...extra, face: this.addressOfFace(item.key), rung: cand.rung, attempt, outcome: slit ? 'slit' : 'cut', ...(cand.slide > 0 ? { slide: cand.slide } : {}) });
    return { ok: true, children, slit };
  }

  /** Forgets the names of the junctions a lane taken out again had made. */
  private unnamed(on: TownLane, refused: Tried): Tried {
    for (const end of on.ends) if (end.fresh) this.junctionIds.delete(end.junction);
    return refused;
  }

  // ---- a face that stops ----------------------------------------------------------------------------------------------------------------

  /** Keeps a piece of land for the settling and for the faces cut later. */
  private keep(block: number, land: number, face: number, rings: Rings, seed: LatticePoint): void {
    if (!this.how.settled && !this.how.allLand) return;
    this.stopped.push({ block, land, face, recut: false, rings, seed, corners: this.corners(face) });
  }

  private corners(face: number): Stopped['corners'] {
    const { net } = this.town;
    return this.parts.ringsOfNet(net, face).flat().map((h) => ({ vertex: net.origin[h], edges: edgesAt(this.town, net.origin[h]) }));
  }

  /** The back lane or alley of a deep block: the parts of the two halves, or null with the first refusal's reason. */
  private spine(view: View, item: Pending, centre: XY, drawn: SpineKind): { readonly as: SpineKind; readonly parts: readonly (SeededPart & { readonly face: number })[] } | { readonly ends: 'court' | 'rear_plots' } {
    const widthOfKind = (kind: SpineKind): number => (kind === 'back_lane' ? this.wcells.bands.lane[1] : this.wcells.bands.alley[1]);
    const rings = view.kf.rings;
    const answer = this.how.spines({ rings, centre, drawn, halfWidthCm: (kind) => widthOfKind(kind) / 2, laneFallsToAlley: this.input.laneFallsToAlley === true });
    const lines = [...answer.next(null)];
    let why = 'none';
    for (let i = 0; i < lines.length && this.halted === null; i += 1) {
      const line = lines[i];
      const cand = this.spineCandidate(view, line, widthOfKind(line.as));
      if (cand === null) continue;
      const t = this.tryOn(view, item, cand, 0, {}, { cls: line.as === 'back_lane' ? 'lane' : 'alley', lands: () => answer.lands(view.kf, cand, widthOfKind(line.as) / 2) });
      if (t.ok) {
        const halves = t.children.flatMap((face) => {
          const r = this.edgeOf(this.town, face);
          return r.ok ? partsWithin(r.value, rings).map((x) => ({ ...x, face })) : [];
        });
        return { as: line.as, parts: halves };
      }
      if (i === 0) why = t.why;
      lines.push(...answer.next({ at: i, line, why: t.why, left: lines.length - i - 1 }));
    }
    this.warn('W_DEEP_SPINE_REFUSED');
    this.rungs.push({ face: this.addressOfFace(item.key), rung: 'deep', attempt: 0, outcome: 'refused', why });
    return { ends: answer.refused };
  }

  /** A line through the block clipped to its kerb, both ways from its point. */
  private spineCandidate(view: View, line: { readonly origin: XY; readonly dir: XY }, widthCm: number): Candidate | null {
    const { rings } = view.kf;
    const fwd = rayHit(rings, line.origin, line.dir, 0.5);
    const bwd = rayHit(rings, line.origin, { x: -line.dir.x, y: -line.dir.y }, 0.5);
    if (fwd === null || bwd === null) return null;
    return straightCandidate(view.kf, rings, bwd.point, fwd.point, [bwd.ring, fwd.ring], this.cells, widthCm, 'deep');
  }

  /** Makes a block of a face that stops (bentCutFabric.ts `makeBlock`): its interior, its record, its accounting. Returns its place, −1 for a face `noCrumb` makes none of. */
  private makeBlock(view: View | null, item: Pending, how: BlockFaces['how'], stop: StopUse | null): number {
    const rings = view === null ? [] : view.kf.rings;
    if (this.how.noCrumb && view !== null && (rings.length === 0 || areaOf(rings[0]) < this.leastCm2)) {
      if (rings.length === 0) this.remnant('empty', 0);
      else this.remnant('crumb', areaOf(rings[0]));
      if (item.depth > this.work.recursionDepth) this.work.recursionDepth = item.depth;
      return -1;
    }
    const m = this.mint('block', item);
    // Without a road edge to read, the block's ground is its face's, and the block is named.
    const unread = view === null && this.how.ground;
    const area = unread ? areaOf(this.canonical(item.face)[0] ?? []) : rings.length > 0 ? areaOf(rings[0]) : 0;
    if (unread) this.warn('W_BLOCK_EDGE_UNREAD');
    this.builtArea += area;
    let d = { depthClass: 'standard', interior: how === 'court' ? 'court' : how === 'empty' ? 'empty' : 'plots', reach: 'open' } as Pick<Block, 'depthClass' | 'interior' | 'reach'>;
    let seed: LatticePoint | null;
    let split: readonly (SeededPart & { readonly face: number })[] | null = null;
    if (how === 'empty' || how === 'court' || view === null) {
      if (how === 'court' || unread) this.residueArea += area;
      seed = poleOf(rings);
    } else {
      const deep = interiorOf(rings, this.interior, this.stream(m.key, 'cut.interior'));
      seed = deep.thicknessCm > 0 ? ({ x: Math.round(deep.centre.x), y: Math.round(deep.centre.y) } as LatticePoint) : null;
      d = deep;
      if (deep.interior === 'back_lane' || deep.interior === 'through_alley') {
        const s = this.spine(view, item, deep.centre, deep.interior);
        if ('ends' in s) d = { ...deep, interior: s.ends };
        else {
          split = s.parts;
          d = { ...deep, interior: s.as };
        }
      }
    }
    const { interior } = d;
    this.blocks.push({
      id: m.id,
      face: { owner: m.id, level: 2 },
      district: this.town.district,
      depthClass: d.depthClass,
      interior,
      reach: interior === 'court' || interior === 'rear_plots' ? d.reach : 'open',
      content: 'ordinary',
      lifecycle: generatedLifecycle(this.input.epoch),
    });
    const at = this.blockFaces.length;
    const land = this.how.settled && split !== null ? split.map((x): BlockLand => ({ kind: 'half', seed: x.seed, kerb: x.rings[0] })) : [];
    this.blockFaces.push({ block: m.id, seeds: split !== null ? split.map((x) => x.seed) : seed === null ? [] : [seed], kerb: [...(rings[0] ?? [])], how, stop, land });
    if (split !== null) split.forEach((x, i) => this.keep(at, i, x.face, x.rings, x.seed));
    else if (view !== null && seed !== null) this.keep(at, -1, view.face, rings, seed);
    if (item.depth > this.work.recursionDepth) this.work.recursionDepth = item.depth;
    return at;
  }

  /** Land that is no block, with its kind and its area. */
  private remnant(kind: Remnant['kind'], areaCm2: number): void {
    this.remnants.push({ kind, areaCm2 });
  }

  /** A further part that is not recorded: counted, and with `everyPart` a remnant. */
  private under(part: Rings): void {
    this.further.under += 1;
    if (this.how.everyPart) this.remnant('part', areaOf(part[0]));
  }

  /** Is a further part of a road edge under the floor a cut's child is held to? */
  private small(part: Rings): boolean {
    return underFloor(part, this.floor.minWidthCm, true);
  }

  /** Land that stops: the block of its face; at a further part's turn a block too (`everyPart`), or one more entry of its face's block's list. Returns the block. */
  private stopLand(view: View | null, item: Pending, turn: Turn | null, how: BlockFaces['how'], stop: StopUse | null): number {
    if (turn === null || view === null) return this.makeBlock(view, item, how, stop);
    if (this.how.everyPart) {
      const at = this.makeBlock(view, item, how, stop);
      if (at >= 0) this.further.stopped += 1;
      return at;
    }
    const { rings } = view.kf;
    const seed = poleOf(rings);
    this.builtArea += areaOf(rings[0]);
    if (item.depth > this.work.recursionDepth) this.work.recursionDepth = item.depth;
    if (seed === null) return turn.block;
    const b = this.blockFaces[turn.block];
    if (!b.land.some((x) => x.kind === 'further')) this.further.blocks += 1;
    this.further.stopped += 1;
    this.blockFaces[turn.block] = { ...b, land: [...b.land, { kind: 'further', seed, kerb: rings[0] }] };
    this.keep(turn.block, b.land.length, view.face, rings, seed);
    return turn.block;
  }

  // ---- the ladder ----------------------------------------------------------------------------------------------------------------------------

  /** The ladder on one face (bentCutFabric.ts `ladderOn`), or on one further part of a stopped one: the faces to go on with. */
  private ladder(item: Pending, turn: Turn | null): Pending[] {
    const address = this.addressOfFace(item.key);
    this.face = { calls: 0, laid: 0, stand: 0 };
    const done = (outcome: FaceLadder['outcome'], after: number): void => {
      if (this.face.laid > this.most) this.most = this.face.laid;
      this.faces.push({ face: address, depth: item.depth, kernelCalls: this.how.ownCount ? this.face.stand : this.face.calls, outcome, facesAfter: after });
    };
    const rung = (r: Omit<RungUse, 'face' | 'attempt'> & { readonly attempt?: number }): void => {
      this.rungs.push({ face: address, attempt: 0, ...r });
    };
    const before = this.town.net.faces.length;
    /** The face has ended, and with it the face its own spine cut from it. A further part's turn is at a face that ended before. */
    const end = (block: number): void => {
      if (turn === null) this.ended.push({ face: item.face, block });
      for (let half = before; half < this.town.net.faces.length; half += 1) this.ended.push({ face: half, block });
    };
    const view = this.view(item.face, turn);
    if ('empty' in view) {
      if (view.recorded) {
        end(-1); // every part of it is recorded, or is counted: no land of its own
        return [];
      }
      const at = this.makeBlock({ face: item.face, kf: { rings: [], spines: [] }, rings1: [], lines: [], further: [] }, item, 'empty', null);
      end(at);
      check(at < 0 || this.blockFaces[at].seeds.length === 0, 'an empty kerb has no seed');
      done('empty', 1);
      return [];
    }
    if ('error' in view) {
      rung({ rung: 'unresolved', outcome: 'block', why: view.error });
      end(this.makeBlock(null, item, 'unresolved', null));
      done('unresolved', 1);
      return [];
    }
    /** The face stops: its record, its ladder's line, and then the turn of each further part. */
    const stopHere = (how: BlockFaces['how'], outcome: FaceLadder['outcome'], stop: StopUse | null): Pending[] => {
      const block = this.stopLand(view, item, turn, how, stop);
      end(block);
      done(outcome, 1);
      return turn === null && this.how.allLand ? this.furtherParts(view, item, block) : [];
    };
    const workCut = (why: string, stop: StopUse | null): Pending[] => {
      rung({ rung: 'work', outcome: 'block', why });
      return stopHere('work', 'work_cut', stop);
    };
    if (this.halted === null && item.depth >= this.entry.limits.recursionDepth) {
      if (!this.workCut.some((w) => w.counter === 'cut.recursionDepth')) this.workCut.push({ counter: 'cut.recursionDepth', count: item.depth, limit: this.entry.limits.recursionDepth });
      return workCut('cut.recursionDepth', null);
    }
    if (this.halted !== null) return workCut(this.halted, null);

    const { kf, rings1 } = view;
    const { cells, newLaneCm } = this;
    const sides = faceSides(kf.rings, cells.turnTolCdeg, cornerScale(kf), cells.tangentWindowCm);
    const children = (t: Extract<Tried, { ok: true }>): Pending[] => {
      done(t.slit ? 'slit' : 'cut', t.children.length);
      return t.children.map((face, i) => {
        const { unit, index } = this.next(item, PLACE.children + i);
        return { face, unit, index, key: this.hashIn(unit, index), depth: item.depth + 1, cell: item.cell };
      });
    };

    // The reflex pre-cut and the antenna split (before step 1).
    const pre = reflexPreCut(kf, sides, this.plotDepthCm, cells, newLaneCm);
    if (pre !== null) {
      const t = this.tryOn(view, item, pre, 0);
      if (t.ok) return children(t);
      rung({ rung: 'pre', outcome: 'refused', why: t.why });
    }
    if (antennaTips(rings1[0]).length > 0) {
      const an = antennaCut(kf, sides, rings1[0], cells, newLaneCm);
      if (an !== null) {
        const t = this.tryOn(view, item, an, 0);
        if (t.ok) return children(t);
        rung({ rung: 'antenna', outcome: 'refused', why: t.why });
      } else rung({ rung: 'antenna', outcome: 'none' });
    }

    // Step 1 and rung (a).
    const streams = { rng: this.rng, faceKey: entityKey(this.input.seedKey, item.key, this.input.key), entity: address, reroll: this.input.reroll, epoch: this.input.epoch };
    const p0 = planCut(kf, this.planBase, streams);
    const plan0 = p0.ok ? p0.value : (p0.partial as CutPlan | undefined);
    if (plan0 === undefined) {
      rung({ rung: 'unresolved', outcome: 'block', why: p0.ok ? '' : p0.code });
      return stopHere('unresolved', 'unresolved', null);
    }
    const stop: StopUse = {
      face: address,
      lineage: item.key,
      key: keyText(plan0.stop.draw.key),
      uniforms: plan0.stop.uniforms,
      g: plan0.stop.g,
      tauCm: plan0.stop.tauCm,
      minorCm: plan0.minorCm,
      eLoCm: this.eLo,
      eHiCm: this.eHi,
      outcome: plan0.kind === 'block' ? 'block' : plan0.minorCm < plan0.stop.tauCm ? 'long' : 'cut',
    };
    this.stops.push(stop);
    if (plan0.kind === 'block') return stopHere('stop', 'block', stop);
    // `across`: on a face that is only too long, a candidate of rungs (a) to (c) at the place where it is tried.
    const tooLong = stop.outcome === 'long';
    const { frame: frame0 } = plan0;
    const waiting: { readonly cand: Candidate; readonly attempt: number; readonly extra: Partial<RungUse>; readonly stands: () => void }[] = [];
    const tryCut = (cand: Candidate, attempt: number, extra: Partial<RungUse> = {}, stands: () => void = () => undefined): Tried => {
      if (tooLong && this.how.across) {
        if (lengthwise(cand.kerbPoints[0], cand.kerbPoints[cand.kerbPoints.length - 1], frame0)) return { ok: false, why: 'lengthwise' };
        if (cand.ends.some((e) => e.kind === 'kerb')) {
          waiting.push({ cand, attempt, extra, stands });
          return { ok: false, why: 'waits' };
        }
      }
      const t = this.tryOn(view, item, cand, attempt, extra);
      if (t.ok) stands();
      return t;
    };
    // The cuts of rungs (a) and (b) refused only for a kerb end that is not square: the last the squared ends try.
    const planned: Candidate[] = [];
    for (let attempt = 0; attempt < cells.maxFrames && this.halted === null; attempt += 1) {
      let plan: CutPlan | null = plan0;
      if (attempt > 0) {
        const pk = planCut(kf, { ...this.planBase, attempt, stop: plan0.stop }, streams);
        plan = pk.ok ? pk.value : ((pk.partial as CutPlan | undefined) ?? null);
      }
      const drew = plan?.draws.find((x) => x.concern === 'cut.t');
      const frame = plan !== null && plan.kind !== 'block' ? { turnCdeg: plan.frame.turnCdeg } : {};
      const key = { ...(drew === undefined ? {} : { key: keyText(drew.key) }), ...frame };
      if (plan !== null && plan.kind === 'cut') {
        for (const g of plan.alternate === null ? [plan.cut] : [plan.cut, plan.alternate]) {
          const chain = snapChain(g.chain);
          if (chain === null) continue;
          const cand: Candidate = { rung: 'a', chain, kerbPoints: g.points, ends: [g.ends[0], g.ends[1]], slide: 0 };
          const made = plan;
          const t = tryCut(cand, attempt, key, () => this.input.laid?.(this.lanes[this.lanes.length - 1].id, kf, made, g));
          if (t.ok) return children(t);
          rung({ rung: 'a', attempt, outcome: 'refused', why: t.why, ...key });
          if (t.why === 'kerb-arrival') planned.push(cand);
        }
      } else {
        if (!this.charge('candidates')) break;
        rung({ rung: 'a', attempt, outcome: 'none', why: plan === null ? 'plan' : plan.kind, ...key });
      }
    }
    // Rung (b): the mean normal, from the unturned frame's start and far side.
    const sf = startFar(plan0);
    if (sf.start !== null && this.halted === null) {
      const b = meanNormalCut(kf, sides, sf.start, sf.far, cells, newLaneCm);
      if (b !== null) {
        const t = tryCut(b, 0);
        if (t.ok) return children(t);
        rung({ rung: 'b', outcome: 'refused', why: t.why });
        if (t.why === 'kerb-arrival') planned.unshift(b);
      } else rung({ rung: 'b', outcome: 'none' });
    }
    // Rung (c), then (d): the slide; a small face becomes a court block, a larger one slides on. A face that is only too long has the
    // midpoint's foot alone, whatever its area, and no squared ends here.
    const area = areaOf(kf.rings[0]);
    const feet = this.halted === null ? slideFeet(sides, tooLong ? 1 : Math.max(1, this.entry.limits.candidates - this.work.candidates)) : [];
    let first = true;
    const squarable: { cand: Candidate; k: number }[] = [];
    for (const foot of feet) {
      if (this.halted !== null) break;
      const cand = foot.clear && foot.hit !== null ? straightCandidate(kf, sides.rings, foot.foot, foot.hit, [0, foot.hitRing], cells, newLaneCm, 'c', foot.k) : null;
      if (cand === null) {
        if (!this.charge('candidates')) break;
        continue;
      }
      const t = tryCut(cand, 0);
      if (t.ok) {
        if (foot.k > 0) this.warn('W_CUT_SLID', foot.k);
        return children(t);
      }
      rung({ rung: 'c', outcome: 'refused', why: t.why, slide: foot.k });
      if (t.why === 'kerb-arrival') squarable.push({ cand, k: foot.k });
      if (first && area <= this.substitutionMaxCm2) break;
      first = false;
    }
    // On a face too large for (d): the cuts refused only for their arrival again, ending square — (c)'s, (b)'s, then (a)'s.
    if (this.halted === null && !tooLong && area > this.substitutionMaxCm2) {
      for (const { cand, k } of [...squarable, ...planned.map((c) => ({ cand: c, k: 0 }))]) {
        if (this.halted !== null) break;
        const square = squaredFarEnd(cand, rings1, cells, this.eLo / 2);
        if (square === null) continue;
        const t = this.tryOn(view, item, square, 0);
        if (t.ok) {
          if (k > 0) this.warn('W_CUT_SLID', k);
          return children(t);
        }
        rung({ rung: 'c', outcome: 'refused', why: `squared-${t.why}`, slide: k });
      }
    }
    // Before the face is given up: the sweep; the cuts that wait; those of both refused only for their arrival, ending square.
    const oblique: { readonly cand: Candidate; readonly extra: Partial<RungUse> }[] = [];
    if (this.how.sweep) {
      for (const { place, foot, hit, hitRing } of sweepFeet(sides, this.floor.minWidthCm)) {
        if (this.halted !== null) break;
        const cand = straightCandidate(kf, sides.rings, foot, hit, [0, hitRing], cells, newLaneCm, 'c');
        if (cand === null) continue;
        const t = tryCut(cand, 0, { place });
        if (t.ok) return children(t);
        rung({ rung: 'c', outcome: 'refused', why: t.why, place });
        if (t.why === 'kerb-arrival') oblique.push({ cand, extra: { place } });
      }
    }
    for (const { cand, attempt, extra, stands } of waiting) {
      if (this.halted !== null) break;
      const t = this.tryOn(view, item, cand, attempt, extra);
      if (t.ok) {
        stands();
        return children(t);
      }
      rung({ ...extra, rung: cand.rung, attempt, outcome: 'refused', why: t.why });
      if (this.how.sweep && t.why === 'kerb-arrival') oblique.push({ cand, extra: extra.place === undefined ? {} : { place: extra.place } });
    }
    for (const { cand, extra } of oblique) {
      if (this.halted !== null) break;
      const square = squaredFarEnd(cand, rings1, cells, this.eLo / 2);
      if (square === null) continue;
      const t = this.tryOn(view, item, square, 0, extra);
      if (t.ok) return children(t);
      rung({ ...extra, rung: 'c', outcome: 'refused', why: `squared-${t.why}` });
    }
    // Only too long, and no cut divides it, or the work limit halted the ladder on it: an ordinary block.
    if (tooLong) return stopHere('stop', 'block', stop);
    if (this.halted !== null) return workCut(this.halted, stop);
    if (area <= this.substitutionMaxCm2) {
      rung({ rung: 'd', outcome: 'block' });
      return stopHere('court', 'court', stop);
    }
    rung({ rung: 'unresolved', outcome: 'block', why: 'ladder' });
    return stopHere('unresolved', 'unresolved', stop);
  }

  /** The turns of a stopped face's further parts, the larger first, and then the parts that have none (the module comment): the faces a cut of one leaves. */
  private furtherParts(view: View, item: Pending, block: number): Pending[] {
    const { town, parts } = this;
    const out: Pending[] = [];
    /** The faces a further part's cut has taken; the face a part stands in is sought among the others (a spine can have halved it). */
    const taken = new Set<number>();
    const faceOf = (seed: LatticePoint): number | undefined => {
      const holds = (f: number): boolean => !taken.has(f) && insidePart(ringPoints(town, parts, f), seed);
      if (holds(view.face)) return view.face;
      const f = town.net.faces.findIndex((_, i) => holds(i));
      return f < 0 ? undefined : f;
    };
    const small = (part: Rings): boolean => (this.how.everyPart ? this.small(part) : areaOf(part[0]) < this.eLo * this.eLo);
    const turnless: Rings[] = [];
    let rank = 0;
    for (const part of view.further) {
      if (small(part)) {
        turnless.push(part);
        continue;
      }
      rank += 1;
      const seed = poleOf(part);
      if (seed === null) {
        if (this.how.everyPart) turnless.push(part);
        continue;
      }
      const face = faceOf(seed);
      if (face === undefined) continue; // it went with the child face of an earlier further part's cut
      const index = PLACE.furtherPart + rank;
      const next = this.ladder({ face, unit: item.key, index, key: this.hashIn(item.key, index), depth: item.depth, cell: item.cell }, { block, part });
      if (next.length === 0) continue;
      this.further.cut += 1;
      for (const n of next) taken.add(n.face);
      out.push(...next);
    }
    for (const part of turnless) {
      const seed = this.how.everyPart ? poleOf(part) : null;
      if (seed === null || faceOf(seed) !== undefined) this.under(part);
    }
    return out;
  }

  // ---- the district -------------------------------------------------------------------------------------------------------------------------------

  /**
   * The net is complete: a piece of land at one of whose corners a street has ended since it stopped, or whose face was cut
   * again, is read once more, and its edge and seed are those of the finished net. No cut is made, no draw taken. A piece the
   * finished net no longer shows keeps its record and is warned of (W_BLOCK_SEED_LOST).
   */
  private settle(): void {
    for (const s of this.stopped) {
      if (!s.recut && s.corners.every((c) => edgesAt(this.town, c.vertex) === c.edges)) continue;
      const face = faceWith(this.town, this.parts, s.seed, s.face);
      this.settledCount.read += 1;
      const now = face < 0 ? null : this.edgeOf(this.town, face);
      const was = now?.ok === true ? record(this.blockFaces, s, now.value) : 'lost';
      if (was !== 'same') this.settledCount[was] += 1;
      if (was === 'lost') this.warn('W_BLOCK_SEED_LOST');
      if (face >= 0) s.corners = this.corners(face);
    }
  }

  plan(): DistrictPlan {
    const { town, input, how, entry } = this;
    check(town.lanes.length === 0, 'a district is planned on a copy as read');
    for (let cell = 0, n = town.net.faces.length; cell < n; cell += 1) {
      const unit = lineageHash({ arena: input.key, unit: input.lineage as LineageHash, stage: S6, epoch: input.epoch, index: cell, reroll: input.reroll });
      this.cellKeys.push(unit);
      this.counters.push(1);
      const stack: Pending[] = [{ face: cell, unit, index: 0, key: this.hashIn(unit, 0), depth: 0, cell }];
      // Depth first, the left child before the right.
      while (stack.length > 0) stack.push(...this.ladder(stack.pop() as Pending, null).reverse());
    }
    if (how.settled) this.settle();
    const { builtArea, residueArea } = this;
    const idOf = (l: number): Id => town.lines[l].id;
    return {
      town,
      blocks: this.blocks,
      blockFaces: this.blockFaces,
      lanes: this.lanes,
      junctions: this.junctions.map(({ id, at }): Junction => ({
        id,
        vertex: { role: 'junction', entity: id },
        arms: at.arms.map(idOf),
        kind: at.arms.length >= 4 ? 'X' : at.arms.length === 1 ? 'end' : 'T',
        lifecycle: generatedLifecycle(input.epoch),
      })),
      minted: this.alive.minted,
      report: {
        district: town.district,
        cells: this.cellKeys.length,
        blocks: this.blocks.length,
        lanes: this.lanes.length,
        laneLengths: this.laneLengths,
        p: this.p.p,
        widthU: this.p.u,
        lRefCm: entry.lRefCm,
        residueAreaCm2: residueArea,
        builtAreaCm2: builtArea,
        residueShare: builtArea > 0 ? (div(residueArea, builtArea) ?? 0) : 0,
        residueSoftExceeded: builtArea > 0 && residueArea > this.softShare * builtArea,
        work: { ...this.work },
        limits: { ...entry.limits },
        workCut: this.workCut,
        stops: this.stops,
        rungs: this.rungs,
        faces: this.faces,
        warnings: sortedCounts(this.warnings),
        remnants: this.remnants,
      },
      counts: { most: this.most, further: { ...this.further }, settled: { ...this.settledCount }, edges: this.edges, renamed: this.alive.renamed },
      stopped: this.stopped,
      ended: this.ended,
    };
  }
}

/** The face of a copy that holds a point, `near` asked first; −1 for none. */
export function faceWith(town: Town, parts: Pick<PlanParts, 'ringsOfNet' | 'pointAt'>, q: LatticePoint, near: number): number {
  const holds = (f: number): boolean => insidePart(ringPoints(town, parts, f), q);
  if (near >= 0 && near < town.net.faces.length && holds(near)) return near;
  return town.net.faces.findIndex((_, f) => holds(f));
}

/**
 * Writes the edge read again into a piece's record: the part that holds its seed. The answer says whether the edge had changed;
 * 'lost' where no part of it holds the seed, and then the record stands as it was.
 */
export function record(blockFaces: PlannedBlockFaces[], s: Stopped, edge: Rings): 'same' | 'moved' | 'lost' {
  const part = partsOf(edge).find((x) => insidePart(x.rings, s.seed));
  if (part === undefined) return 'lost';
  const same = part.rings.length === s.rings.length && part.rings.every((r, i) => r.length === s.rings[i].length && r.every((q, k) => q.x === s.rings[i][k].x && q.y === s.rings[i][k].y));
  if (same) return 'same';
  const seed = poleOf(part.rings) ?? s.seed;
  s.rings = part.rings;
  s.seed = seed;
  const b = blockFaces[s.block];
  const kerb = part.rings[0];
  if (s.land < 0) blockFaces[s.block] = { ...b, seeds: [seed], kerb };
  else {
    const kind = b.land[s.land]?.kind;
    blockFaces[s.block] = {
      ...b,
      seeds: kind === 'further' ? b.seeds : b.seeds.map((q, i) => (i === s.land ? seed : q)),
      land: b.land.map((x, i) => (i === s.land ? { ...x, seed, kerb } : x)),
    };
  }
  return 'moved';
}

/**
 * Plans a district on its copy, which then holds the lanes (the module comment). `entry` is what was read of the district
 * as the stage began; without it the copy is read as it stands, as the arena's ladder reads the arena at the district's turn.
 * `barred` holds the lanes the arena has refused of this district before (groups.ts).
 */
export function planDistrict(town: Town, input: PlanInput, parts: PlanParts, how: PlanHow, entry: PlanEntry = readEntry(town, parts, input), barred: Barred = []): DistrictPlan {
  return new Run(town, input, parts, how, entry, barred).plan();
}
