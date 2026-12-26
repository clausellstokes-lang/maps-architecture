// The trace strategy's types (M0-c-02; §4.12 `EnceinteStrategy`, §2.7 `Enceinte` minimal and `Gate`, §4.4 S5a *Trace*
// and *Water and the waterfront*, §4.8 the strips, §5.2 F-WALL; C-0032, C-0033, C-0085, C-0087; readings C-0226).
// Types only.
import type { Kernel, LatticePoint, Plat, PlatKey, Polygon, Stream } from '@plat/kernel';
import type { Enceinte, Gate, GateSite, Id, Reservation, StageContext, StageEnv, Terrain, WaterSet } from '@plat/model';
import type { RungProfile, TableView } from '@plat/tables';
import type { CourseHeld } from './course.js';
import type { WaterCrossing } from './water.js';

export type { Enceinte, Gate } from '@plat/model';

/** A point in cm (values, not arena slots). */
export interface XY {
  readonly x: number;
  readonly y: number;
}

/** The environment the base strategy runs in (§14's StageContext slots bound to the packages that hold their types). */
export interface EnceinteEnv extends StageEnv {
  plat: Plat;
  stream: Stream;
  kernel: Kernel;
  tables: TableView;
  rung: RungProfile;
}

/** What the strategy's run sees (§14). */
export type EnceinteContext = StageContext<EnceinteEnv>;

/** §4.12's trace policy: the waterfront (only `open` is built at M0, C-0087) and the placement (`aroundAll` at M0). */
export interface TracePolicy {
  readonly waterfront: 'open' | 'quay_wall' | 'sea_wall';
  readonly placement: 'aroundAll' | 'aroundStage';
}

/** The base strategy's options beside §4.12's parameters (each with the base's default). */
export interface TraceOptions {
  /** The arena the trace is committed in (default the ground's, ground part 0). */
  readonly key?: PlatKey;
  /** The enceinte's address (default `enceinte:<stage>`). */
  readonly enceinteId?: Id;
  /** The stage the enceinte walls (default 1). */
  readonly stage?: number;
  /** Rings the trace must enclose and never cross besides the reservations' (k ≥ 2: the previous enceinte). */
  readonly core?: readonly (readonly XY[])[];
  /**
   * The stage whose rank the trace batch carries (default S5: §4.1's S5 row, k = 1, commits S3's trace through S5a;
   * C-0226 (2)).
   */
  readonly batchStage?: number;
  /**
   * How far inside the search band the line is made (cm, default 0): the crossings' routes, the smoothing, the rung and
   * the simplify work in the band less this, and both proofs hold the whole band. The second try of a caller whose first
   * trace the insertion moved past the band (`BAND_SLACK_CM`, trace.ts; C-0567). It reaches no step of a `laid` line.
   */
  readonly bandSlackCm?: number;
  /** The wall's line laid already by its course (C-0650): proved and committed as it is; absent: the trace makes its own. */
  readonly laid?: LaidLine;
}

/** A line `layCourse` laid, as the trace takes it (C-0650): no step changes it, every check before the commit reads it. */
export interface LaidLine {
  /** The whole line, counter-clockwise, every gate site and every crossing's two ends among its points. */
  readonly line: readonly LatticePoint[];
  /** The edge the search band is held against. */
  readonly edge: readonly XY[];
  /** The water crossings the course returned (not the streets'). */
  readonly crossings: readonly WaterCrossing[];
  /** The stretches of bank that stand for the edge in the band (`Course.shores`; C-0700); empty where the edge follows none. */
  readonly shores: readonly (readonly LatticePoint[])[];
}

/** F-WALL's trace rung as it ran (§5.2; C-0085, C-0650): reported with what triggered it and whether it held. */
export interface WallRung {
  readonly rung: 'union_simplify';
  /** What the trace showed before the rung: a self-touch, or a crossing of the core. */
  readonly cause: 'self_touch' | 'core';
  /** The rung's radius; 0 for the union-simplify. */
  readonly radiusCm: number;
  /** Did the rung's trace pass every check (simple, the core enclosed, every pin on it, no side over water but a water gate's course, within the band)? */
  readonly held: boolean;
  /** Why it did not hold, when it did not (`pin_lost`: a pin off the rung's line, or a gate's angle on it under the gate's floor, C-0556). */
  readonly why?: 'self_touch' | 'core' | 'water' | 'pin_lost' | 'band' | 'empty';
  /** The kernel's refusal of the simplify inside the rung, its code and text; the rung went on with the union's line (C-0650). */
  readonly simplifyRefused?: string;
}

/** How a stage's wall came by its line where a course was asked for (C-0650). */
export interface CourseReport {
  /** Was the course's line committed? False: the stage was traced on its edge, its gates where they were. */
  readonly laid: boolean;
  /** Why it was not: the course's own word, the street or gate it lost, or the refusal's code and text. Null where laid. */
  readonly why: string | null;
  /** The gates and crossings the course left as they were, that turn outward, or whose fault no laying cured (`layCourse`); empty where it gave no line. */
  readonly held: readonly CourseHeld[];
  /** Places where a street crosses the course's line off every gate. */
  readonly furtherCrossings: number;
}

/**
 * Barrier closure's arcs (§4.4 S5a *Trace* (1)): each arc of the boundary with its defensibility class. At M0 the
 * barrier table has no row (V11's `walls.barriers`, C-0158), so every arc is `open` and the closure is the ring.
 */
export interface ClosureArc {
  /** The boundary vertex the arc starts at and the one it ends at (equal: the whole ring). */
  readonly from: number;
  readonly to: number;
  readonly defensibility: 'open';
}

/** The trace's report (§5.4's rows it fills). */
export interface TraceReport {
  /** The closure (§2.7 `Enceinte.closure`): `ring` at M0. */
  readonly closure: 'ring';
  readonly arcs: readonly ClosureArc[];
  /** The course the line was asked from; null where nobody asked for one (a direct call of the strategy). */
  readonly course: CourseReport | null;
  /** The pull is gone (C-0650): always 0 and 0. */
  readonly pull: { readonly moved: number; readonly maxOffsetCm: number };
  /** The pinned smoothing passes run (walls.json `trace/smoothPasses`); 0 on a laid line. */
  readonly smoothPasses: number;
  /**
   * Vertices before and after the topology-preserving simplify; `skipped` when it did not run (a laid line) or its result
   * was not used, and `refused` the kernel's refusal, its code and text, where it was that.
   */
  readonly simplify: { readonly before: number; readonly after: number; readonly skipped: boolean; readonly refused?: string };
  /** F-WALL's trace rung (C-0085) where it ran; at most one entry. */
  readonly rungs: readonly WallRung[];
  /**
   * The largest distance of the committed trace from the boundary as given (cm), within `DEPARTURE_TOL_CM` below the exact
   * value (N-7): ≤ the band (C-0232), but where a side keeps it to a bank that stands for the boundary (C-0700).
   */
  readonly departureCm: number;
  /** The water gates written (not counted in N, C-0087). */
  readonly waterGates: number;
}

/** A water gate (C-0087) with the two bank points the trace crosses the water between. */
export interface WaterGate extends Gate {
  readonly kind: 'water';
  readonly way: null;
  /** The bank points: where the trace leaves the land (0) and reaches it again (1), in trace order. */
  readonly bankAt: readonly [LatticePoint, LatticePoint];
  /** The water body crossed. */
  readonly body: Id;
}

/** The trace as committed: the minimal Enceinte, its gates' records and the run's report. */
export interface Traced {
  readonly enceinte: Enceinte;
  /** Main gates in gate-site order, then the water gates in trace order. */
  readonly gates: readonly Gate[];
  readonly waterGates: readonly WaterGate[];
  /** The committed line (closed ring, counter-clockwise, lattice points; the gates and bank points among them). */
  readonly line: readonly LatticePoint[];
  readonly report: TraceReport;
}

/** §4.12's EnceinteStrategy: the base's laid or smoothed line with barrier closure (§4.4 S5a *Trace*). */
export interface EnceinteStrategy {
  trace(
    boundary: Polygon,
    gateSites: readonly GateSite[],
    reservations: readonly Reservation[],
    terrain: Terrain,
    water: WaterSet,
    policy: TracePolicy,
    ctx: EnceinteContext,
    k: Kernel,
    opts?: TraceOptions,
  ): import('@plat/kernel').KernelResult<Enceinte & { readonly traced: Traced }>;
}

/**
 * The corridor a strip stops at (§4.8; C-0033): a main gate's — the way through it, the buffer of `halfWidthCm` about
 * the way's centreline near the gate (`path`, through the gate) — or a water gate's, the water itself (the river is
 * its corridor, C-0087).
 */
export type StripStop =
  | { readonly kind: 'way'; readonly gate: Id; readonly at: XY; readonly path: readonly XY[]; readonly halfWidthCm: number }
  | { readonly kind: 'water'; /** The water body (or its gate). */ readonly gate: Id; readonly ring: readonly XY[] };

/** The strips as laid (C-0033): per side, the setback chains and the strip faces' owner. */
export interface StripsLaid {
  /** The owners the strip faces were given (`Enceinte.strips`' FaceRefs name them at L1). */
  readonly owners: { readonly inner: Id; readonly outer: Id };
  /** Per side, the strip faces (one per arc between two stops; one ring strip when there is no stop). */
  readonly faces: { readonly inner: number; readonly outer: number };
  /** Per side, the setback chains inserted, as lattice points. */
  readonly lines: { readonly inner: readonly (readonly LatticePoint[])[]; readonly outer: readonly (readonly LatticePoint[])[] };
  /** The strip widths read from the era row (cm): band half + inner setback, band half + outer setback and glacis. */
  readonly widthsCm: { readonly inner: number; readonly outer: number };
  /**
   * The setback line that bounds nothing (Q280): every run of this enceinte's setback edges that has one L1 face on both
   * sides — edges sharing a vertex are one run —, as its edges and its length (cm), the longest first. A tip, where the
   * line meets a corridor at a very sharp angle, is in it like any other run (the module comment of strips.ts).
   */
  readonly loose: readonly LooseRun[];
}

/** One run of a setback line with the same L1 face on both sides: its edges and its length (cm). */
export interface LooseRun {
  readonly edges: readonly (readonly [LatticePoint, LatticePoint])[];
  readonly lengthCm: number;
}
