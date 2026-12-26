// The loose clusters outside the last wall (M0-c-04 hardening round S15; §4.4 S5a *Boundary*): beyond the suburbs and the rows of
// plots a ribbon's town has a few groups of plots on its main roads, or on lanes of their own that leave such a road, each with
// open land round it. Each is a ring of its own beside the stage's edge, which stays the town's one ring (`StageBoundary.loose`);
// their land is part of what the stage was asked for, so the suburbs are taken again for that much less (./mainRoads.ts
// `heldBoundary`), and no lattice node is a cluster's. `looseClusters` reads the wall, the edge, the standing roads and one block
// of numbers, and writes nothing.
//   * HOW MANY: one for so many hectares asked, within a pair of bounds; the block has 24 rows of numbers, tried in order until so
//     many stand. Each row has its place in the block whether or not it is used, so one that falls out moves no other's numbers.
//   * WHERE: the town's round is cut in six sides from a drawn bearing on, one side in three with nothing; a row walks the roads of
//     the others. By a road (`fork`, `road`) or on a side lane near the gate or far out (`gate`, `wedge`).
//   * ITS SHAPE hangs on the row's numbers alone (`clusterPlan`): one plot deep, on one side of its road or lane or on both, each side in
//     two parts of different depth, the shorter side with a place of its own, the lane bent twice; a large one on a road has two
//     short lanes out of its middle. The ring is exact, by the kernel's union, and no lattice's.
//   * IT STANDS where all of its ground is dry, even and in the frame and it keeps its distances from the wall, the edge, the
//     roads, the other clusters and the lanes given before it. A main road the stage lays later may still take one away
//     (`crossedClusters`): nothing is taken again for it.
import { dmath, type Kernel, type LatticePoint } from '@plat/kernel';
import type { Id } from '@plat/model';
import { ccw, crossParams, lat, segD2, TOUCH_CM } from '../enceinte/plane.js';
import { area2Of, HA_CM2, insideRing, PI, quot, ringIsSimple, segmentMeetsRing, type XY } from '../siting/geom.js';
import type { Lattice } from '../siting/types.js';
import type { GivenLane, StageBoundary, WayLine } from './boundary.js';
import type { MainRoad } from './mainRoads.js';
import { even, nodeFinder, onWay, placeInList, STEEP } from './wallside.js';

/** The rows of numbers and what one reads; the sides of the town; the block: a bearing, a spare side, the sides, the rows. */
const ROWS = 24;
const ROW_NUMBERS = 26;
const SIDES = 6;
export const CLUSTER_DRAWS = 2 + SIDES + ROWS * ROW_NUMBERS;
/** The part of the sides with nothing. */
const BARE_SIDES = 1 / 3;
/** Where so many times the most clusters would be asked, one, or two, are large by rule. */
const LARGE_BY_RULE = [1, 1.5] as const;

/** A row's kinds, a quarter each, and where each begins on its road, from the wall (cm). */
export type ClusterKind = 'gate' | 'fork' | 'road' | 'wedge';
const KINDS: readonly ClusterKind[] = ['gate', 'fork', 'road', 'wedge'];
const AT_CM: Readonly<Record<ClusterKind, readonly [number, number]>> = { gate: [3_000, 15_000], fork: [15_000, 35_000], road: [70_000, 125_000], wedge: [50_000, 110_000] };
/** A hamlet of the kind `wedge` stands so far off its road (cm, its middle). */
const OFF_ROAD_CM = [20_000, 50_000] as const;

/** A part of a side is so deep (cm), and its second part differs from the first by `STEP_DEPTH_CM` or more. */
const DEPTH_CM = [2_500, 4_500] as const;
const STEP_DEPTH_CM = 600;
/** One in four of the clusters up to so much land is built on one side alone (cm²). */
const ONE_SIDE_CM2 = 0.9 * HA_CM2;
const ONE_SIDE = 0.25;
/** Under this land there is none (cm²). */
const LEAST_CM2 = 0.39 * HA_CM2;
/** How long a cluster is, along its road or lane; a large one's own lanes; the least road left for one on it (cm). */
const LENGTH_CM = [4_000, 28_000] as const;
const ARM_CM = [6_000, 24_000] as const;
const ROAD_LEFT_CM = 6_000;
/** A lane leaves its road at so many degrees from the road's way out; it bends by up to so many on its bare way, and in its plots. */
const LEAVES_DEG = [60, 120] as const;
const KNEE_DEG = 20;
const BEND_DEG = 25;
/** The longest lane whose plots begin off its road (cm), and how far its suburb's flank is looked for. */
const LANE_CM = 65_000;
const FLANK_CM = 50_000;
/** How far a cluster's ring reaches over its road, or its lane, to a side with no plots (cm). */
const OVER_ROAD_CM = 350;
const OVER_LANE_CM = 200;

/** A road is asked for clusters as far as another comes so near, asked from there on by steps, and never past a last place (cm). */
const NEAR_ROAD_CM = 12_000;
const NEAR_STEP_CM = 2_000;
const ROAD_END_CM = 140_000;
/** A road's suburb is read by steps; a break longer than `SUBURB_BREAK_CM` ends it. A road by it has room with `ROOM_CM` left. */
const SUBURB_STEP_CM = 1_000;
const SUBURB_BREAK_CM = 20_000;
const ROOM_CM = 12_000;

/** What a cluster keeps from what stands (cm): the wall and the edge, another cluster, a road; and how far from a gate it may lie. */
const FROM_TOWN_CM = 6_000;
const FROM_CLUSTER_CM = 8_000;
const FROM_ROAD_CM = 3_000;
const FROM_GATE_CM = 150_000;
/** What a lane's bare part keeps from the wall, and from its own road once it has left it; how clear of that road its first metres run (cm). */
const LANE_FROM_WALL_CM = 2_500;
const LANE_FROM_OWN_CM = 2_000;
const LANE_LEFT_CM = 3_000;
const CLEAR_AT_CM = 1_500;
const CLEAR_BY_CM = 1_000;
/** A later main road takes a cluster away that it passes nearer than this (cm). */
const PASSED_CM = 1_500;
/** The ground is asked by steps of so many cm. */
const STEP_CM = 1_000;
/** Vertices of a ring nearer than this to the one before are left out (cm). */
const SHORT_CM = 100;

/** The cells of walls.json's `gateLaw` the clusters read (areas in cm², lengths in cm). */
export interface ClusterCells {
  readonly everyCm2: number;
  readonly count: readonly [number, number];
  readonly sizeCm2: readonly [number, number];
  readonly largeCm2: readonly [number, number];
  readonly largeShare: number;
  readonly gapCm: readonly [number, number];
  readonly share: number;
}

/** One side of a cluster: its first part's depth, that part of its length, the second's depth, and their mean (cm). */
export interface SidePlan {
  readonly first: number;
  readonly cut: number;
  readonly then: number;
  readonly mean: number;
  /** Where it begins on the cluster's length and how much of it it takes, as parts of it; null: not built. */
  readonly on: { readonly from: number; readonly part: number } | null;
}

/** What a row's numbers say of its cluster, the town not asked. */
export interface ClusterPlan {
  readonly kind: ClusterKind;
  readonly large: boolean;
  readonly landCm2: number;
  readonly gapCm: number;
  /** Where it, or its lane, leaves the wall's crossing on its road (cm). */
  readonly atCm: number;
  readonly left: SidePlan;
  readonly right: SidePlan;
  /** The land one cm of its length takes, and its length (cm). */
  readonly wideCm: number;
  readonly lengthCm: number;
  /** The lane: the side of the road it leaves on (1: left), its angle, where its bare way bends and by how much, the bend among the plots (degrees). */
  readonly lane: { readonly side: 1 | -1; readonly deg: number; readonly kneeAt: number; readonly kneeDeg: number; readonly bendDeg: number };
  /** How far off its road the middle of a hamlet on a lane stands (cm). */
  readonly offCm: number;
  /** A large one's own lanes, the left one first: angle, each side's depth (cm) and its part of the lane's length. */
  readonly arms: readonly { readonly side: 1 | -1; readonly deg: number; readonly left: number; readonly right: number; readonly toLeft: number; readonly toRight: number }[];
}

/** The part of a number after the point. */
const frac = (v: number): number => v - Math.floor(v);

/** One side's two depths and its cut: the second depth is even over what of the range lies `STEP_DEPTH_CM` or more from the first. */
function sidePlan(uFirst: number, uCut: number, uThen: number, on: SidePlan['on']): SidePlan {
  const first = even(DEPTH_CM, uFirst);
  const cut = 0.25 + 0.5 * uCut;
  const below = Math.max(0, first - STEP_DEPTH_CM - DEPTH_CM[0]);
  const above = Math.max(0, DEPTH_CM[1] - STEP_DEPTH_CM - first);
  const v = uThen * (below + above);
  const then = v < below ? DEPTH_CM[0] + v : first + STEP_DEPTH_CM + (v - below);
  return { first, cut, then, mean: first * cut + then * (1 - cut), on };
}

/** The cluster of a row's 26 numbers; `byRule`: a large one whatever its size's number says. */
export function clusterPlan(u: readonly number[], cells: ClusterCells, byRule = false): ClusterPlan {
  const [uKind, , uSize, uSide, uAt, uTurn, uGap, uKnee, uKneeTurn, uBend, uLeft, uRight, uShort, uFrom, uCutLeft, uThenLeft, uCutRight, uThenRight] = u;
  const kind = KINDS[Math.min(KINDS.length - 1, Math.floor(uKind * KINDS.length))];
  const onLane = kind === 'gate' || kind === 'wedge';
  const large = byRule || uSize < cells.largeShare;
  // One number answers both questions: is it a large one, and how large among its own.
  const size = byRule ? uSize : large ? quot(uSize * 1_000, cells.largeShare * 1_000, 'count', 'size') : quot((uSize - cells.largeShare) * 1_000, (1 - cells.largeShare) * 1_000, 'count', 'size');
  const landCm2 = even(large ? cells.largeCm2 : cells.sizeCm2, size);
  const alone = large || landCm2 > ONE_SIDE_CM2 || uSide >= ONE_SIDE ? null : uSide < ONE_SIDE * 0.5 ? 'left' : 'right';
  // Of two sides the one runs the whole length, the other half to all of it, from a place of its own.
  const longLeft = uShort < 0.5;
  const part = 0.5 + 0.5 * frac(2 * uShort);
  const whole = { from: 0, part: 1 };
  const shorter = { from: uFrom * (1 - part), part };
  const left = sidePlan(uLeft, uCutLeft, uThenLeft, alone === 'right' ? null : alone === 'left' || longLeft ? whole : shorter);
  const right = sidePlan(uRight, uCutRight, uThenRight, alone === 'left' ? null : alone === 'right' || !longLeft ? whole : shorter);
  const wideCm = (left.on === null ? 0 : left.on.part * left.mean) + (right.on === null ? 0 : right.on.part * right.mean);
  const lengthCm = Math.max(LENGTH_CM[0], Math.min(LENGTH_CM[1], quot(large ? landCm2 * 0.5 : landCm2, wideCm, 'length', 'cluster length')));
  const arms = large && !onLane
    ? ([[1, 0], [-1, 4]] as const).map(([side, at]) => {
        const [dl, dr, tl, tr] = u.slice(18 + at, 22 + at);
        return { side, deg: even(LEAVES_DEG, side === 1 ? uTurn : frac(uTurn + 0.5)), left: even(DEPTH_CM, dl), right: even(DEPTH_CM, dr), toLeft: 0.5 + 0.5 * tl, toRight: 0.5 + 0.5 * tr };
      })
    : [];
  return {
    kind,
    large,
    landCm2,
    gapCm: even(cells.gapCm, uGap * uGap),
    atCm: even(AT_CM[kind], uAt),
    left,
    right,
    wideCm,
    lengthCm,
    lane: { side: uTurn < 0.5 ? 1 : -1, deg: even(LEAVES_DEG, frac(2 * uTurn)), kneeAt: 0.25 + 0.5 * uKnee, kneeDeg: (2 * uKneeTurn - 1) * KNEE_DEG, bendDeg: (2 * uBend - 1) * BEND_DEG },
    offCm: even(OFF_ROAD_CM, uGap),
    arms,
  };
}

// ---- lines and bands ------------------------------------------------------------------------------------------------------

const length = (a: XY, b: XY): number => Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
const plus = (p: XY, d: XY, cm: number): XY => ({ x: p.x + d.x * cm, y: p.y + d.y * cm });

/** The direction `d` turned by `deg` degrees, to the left where they are positive. */
function turned(d: XY, deg: number): XY {
  const a = (deg * PI) / 180;
  const [c, s] = [dmath.cos(a), dmath.sin(a)];
  return { x: d.x * c - d.y * s, y: d.y * c + d.x * s };
}

/** An open line by its arc (cm). */
interface Arc {
  readonly length: number;
  at(s: number): XY;
  /** The line's direction at `s`, read over `CLEAR_AT_CM` either way. */
  along(s: number, by?: number): XY;
  /** The line from `s0` to `s1`, its vertices nearer than half a metre to either end left out. */
  cut(s0: number, s1: number): XY[];
}

function arcOf(pts: readonly XY[]): Arc {
  const cum = [0];
  for (let i = 1; i < pts.length; i += 1) cum.push(cum[i - 1] + length(pts[i - 1], pts[i]));
  const all = cum[cum.length - 1];
  const at = (s: number): XY => {
    const w = Math.max(0, Math.min(all, s));
    let i = 1;
    while (i + 1 < pts.length && cum[i] < w) i += 1;
    const l = cum[i] - cum[i - 1];
    return l < 1 ? pts[i] : plus(pts[i - 1], { x: quot(pts[i].x - pts[i - 1].x, l, 'length', 'arc'), y: quot(pts[i].y - pts[i - 1].y, l, 'length', 'arc') }, w - cum[i - 1]);
  };
  return {
    length: all,
    at,
    along(s, by = CLEAR_AT_CM) {
      const [p, q] = [at(s - by), at(s + by)];
      const l = Math.max(1, length(p, q));
      return { x: quot(q.x - p.x, l, 'length', 'way out'), y: quot(q.y - p.y, l, 'length', 'way out') };
    },
    cut: (s0, s1) => [at(s0), ...pts.filter((_, i) => cum[i] > s0 + 50 && cum[i] < s1 - 50), at(s1)],
  };
}

/** A piece of a cluster's land: the band from `right` cm on the right of a line to `left` cm on its left, a quadrangle a side and a wedge outside each bend. */
function band(line: readonly XY[], left: number, right: number): LatticePoint[][] {
  const out: LatticePoint[][] = [];
  const put = (ring: readonly XY[]): void => {
    const r = ring.map(lat);
    if (Math.abs(area2Of(r)) > 2) out.push(ccw(r));
  };
  const normal = (i: number): XY => {
    const l = Math.max(1, length(line[i], line[i + 1]));
    return { x: -quot(line[i + 1].y - line[i].y, l, 'length', 'band'), y: quot(line[i + 1].x - line[i].x, l, 'length', 'band') };
  };
  for (let i = 0; i + 1 < line.length; i += 1) {
    const m = normal(i);
    put([plus(line[i], m, -right), plus(line[i + 1], m, -right), plus(line[i + 1], m, left), plus(line[i], m, left)]);
    if (i === 0) continue;
    const o = normal(i - 1);
    // A bend to the left opens the right side, one to the right the left; from a point half a metre inside the line, so that the pieces overlap.
    const open = o.x * m.y - o.y * m.x > 0 ? -right : left;
    const inner = plus(line[i], { x: (o.x + m.x) * 0.5, y: (o.y + m.y) * 0.5 }, open < 0 ? 50 : -50);
    put([inner, plus(line[i], o, open), plus(line[i], m, open)]);
  }
  return out;
}

/** The ring without the vertices nearer than `SHORT_CM` to the one before them, where it stays simple. */
function tidy(ring: readonly LatticePoint[]): LatticePoint[] {
  const out: LatticePoint[] = [];
  for (const p of ring) if (out.length === 0 || length(out[out.length - 1], p) >= SHORT_CM) out.push(p);
  while (out.length > 3 && length(out[0], out[out.length - 1]) < SHORT_CM) out.pop();
  return out.length > 3 && ringIsSimple(out) ? out : [...ring];
}

/** The outer ring of the union of `pieces`, the largest where there are more, and whether there is one alone; null: refused, or none. */
function united(kernel: Pick<Kernel, 'geom'>, a: readonly (readonly LatticePoint[])[], b: readonly (readonly LatticePoint[])[] = []): { ring: LatticePoint[]; one: boolean } | null {
  const u = kernel.geom.booleans('union', a.map((r) => [...r]), b.map((r) => [...r]), 'nonzero');
  if (!u.ok) return null;
  const outer = u.value.filter((r) => area2Of(r) > 2 * SHORT_CM * SHORT_CM).sort((p, q) => area2Of(q) - area2Of(p));
  return outer.length === 0 ? null : { ring: tidy(outer[0]), one: outer.length === 1 };
}

/** Do the open or closed lines `a` and `b` come nearer than `cm` to each other? */
function nearer(a: readonly XY[], aClosed: boolean, b: readonly XY[], bClosed: boolean, cm: number): boolean {
  for (let i = aClosed ? 0 : 1; i < a.length; i += 1) {
    const [p, q] = [a[i === 0 ? a.length - 1 : i - 1], a[i]];
    const [x0, x1, y0, y1] = [Math.min(p.x, q.x) - cm, Math.max(p.x, q.x) + cm, Math.min(p.y, q.y) - cm, Math.max(p.y, q.y) + cm];
    for (let j = bClosed ? 0 : 1; j < b.length; j += 1) {
      const [r, s] = [b[j === 0 ? b.length - 1 : j - 1], b[j]];
      if (Math.max(r.x, s.x) < x0 || Math.min(r.x, s.x) > x1 || Math.max(r.y, s.y) < y0 || Math.min(r.y, s.y) > y1) continue;
      if (segD2(p, q, r, s) < cm * cm) return true;
    }
  }
  return false;
}

/** Does the region of the ring `ring` come nearer than `cm` to the line `b`, or to the region of the ring `b`? */
function regionNearer(ring: readonly XY[], b: readonly XY[], bClosed: boolean, cm: number): boolean {
  return insideRing(ring, b[0], true) || (bClosed && insideRing(b, ring[0], true)) || nearer(ring, true, b, bClosed, cm);
}

// ---- the roads ------------------------------------------------------------------------------------------------------------

/** A main road outward from its last crossing of the wall. */
interface RoadOut {
  readonly line: WayLine;
  readonly points: readonly XY[];
  readonly arc: Arc;
  /** Where the suburb along it ends and where it is asked no further (cm from the wall). */
  readonly suburbCm: number;
  readonly endCm: number;
  /** The weight of the side of the town it leaves by. */
  readonly weight: number;
}

/** A way outward from its last crossing of the wall, or null: it does not leave it. */
function outward(line: WayLine, wall: readonly XY[]): XY[] | null {
  for (const run of line.runs) {
    const pts = insideRing(wall, run.points[run.points.length - 1], true) ? [...run.points].reverse() : run.points;
    let last = -1;
    pts.forEach((p, i) => {
      if (insideRing(wall, p, true)) last = i;
    });
    if (last < 0 || last + 1 >= pts.length) continue;
    const [a, b] = [pts[last], pts[last + 1]];
    let t = 0;
    wall.forEach((p, i) => {
      t = Math.max(t, crossParams(a, b, p, wall[i + 1 === wall.length ? 0 : i + 1])?.t ?? 0);
    });
    const out = [{ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }, ...pts.slice(last + 1)];
    // Shorter than the nearest a lane leaves it, it is a street that ends at its gate.
    if (arcOf(out).length >= AT_CM.gate[0]) return out;
  }
  return null;
}

/** What `looseClusters` reads. */
export interface ClustersInput {
  readonly kernel: Pick<Kernel, 'geom'>;
  readonly lattice: Lattice;
  readonly wall: readonly LatticePoint[];
  /** The stage's edge as the suburbs and the rows give it, the lanes given so far, and the land asked for the stage (cm²). */
  readonly outline: readonly XY[];
  readonly lanes: readonly GivenLane[];
  readonly askedCm2: number;
  /** The standing main ways as they were committed, and the main roads by their lattice courses, in the list's order. */
  readonly ways: readonly WayLine[];
  readonly courses: readonly { readonly nodes: readonly number[] }[];
  readonly cells: ClusterCells;
  /** `CLUSTER_DRAWS` uniforms. */
  readonly draw: readonly number[];
}

/** The weight of each side of the town from its numbers: a third of them nothing; where all fall so, the spare number's side alone. */
export function sideWeights(spare: number, numbers: readonly number[]): number[] {
  const out = numbers.map((u) => 1.5 * Math.max(0, u - BARE_SIDES));
  if (!out.some((w) => w > 0)) out[Math.min(out.length - 1, Math.floor(spare * out.length))] = 1;
  return out;
}

function roadsOut(input: ClustersInput): RoadOut[] {
  const { lattice, outline, draw } = input;
  const wall = input.wall;
  let [midX, midY] = [0, 0];
  for (const p of wall) {
    midX += quot(p.x, wall.length, 'count', 'middle of the wall');
    midY += quot(p.y, wall.length, 'count', 'middle of the wall');
  }
  const centre: XY = { x: midX, y: midY };
  const weights = sideWeights(draw[1], draw.slice(2, 2 + SIDES));
  const found = input.ways
    .map((line) => ({ line, points: outward(line, wall) }))
    .filter((r): r is { line: WayLine; points: XY[] } => r.points !== null)
    .map((r, i) => ({ ...r, i, place: placeInList(lattice, input.courses, r.points[0]) }))
    .sort((p, q) => p.place - q.place || p.i - q.i);
  return found.map(({ line, points }, i): RoadOut => {
    const arc = arcOf(points);
    const others = found.filter((_, j) => j !== i);
    let suburbCm = 0;
    for (let s = 0; s <= arc.length && s - suburbCm <= SUBURB_BREAK_CM; s += SUBURB_STEP_CM) if (insideRing(outline, arc.at(s), true)) suburbCm = s;
    let endCm = Math.min(arc.length, ROAD_END_CM);
    for (let s = NEAR_ROAD_CM; s < endCm; s += NEAR_STEP_CM) if (others.some((o) => nearer([arc.at(s), arc.at(s)], false, o.points, false, NEAR_ROAD_CM))) endCm = s;
    const round = frac(quot(dmath.atan2(points[0].y - centre.y, points[0].x - centre.x), 2 * PI, 'count', 'side of the town') - draw[0]);
    return { line, points, arc, suburbCm, endCm, weight: weights[Math.min(SIDES - 1, Math.floor(round * SIDES))] };
  });
}

// ---- the clusters -----------------------------------------------------------------------------------------------------------

/** A loose cluster, laid. */
export interface Cluster {
  /** Its row of numbers. */
  readonly row: number;
  readonly kind: ClusterKind;
  readonly large: boolean;
  /** The main road it stands on, or its lane leaves. */
  readonly road: Id;
  /** Where it, or its lane, begins on that road, from the wall (cm); its length along the road or the lane. */
  readonly atCm: number;
  readonly lengthCm: number;
  readonly sides: 'left' | 'right' | 'both';
  readonly depthsCm: readonly number[];
  /** The land of its ring (cm²). */
  readonly landCm2: number;
  readonly ring: readonly LatticePoint[];
  readonly lanes: readonly GivenLane[];
  /** Why it does not stand: a later main road passes it. Null: it stands. */
  readonly left: 'road' | null;
}

/** What the clusters' report names: how many were asked, those laid, and why each row that has none fell out. */
export interface ClustersReport {
  readonly wanted: number;
  readonly clusters: readonly Cluster[];
  readonly fell: readonly { readonly row: number; readonly kind: ClusterKind; readonly why: string }[];
}

/** A stretch of a side: `depth` cm deep on the left or the right of a line, from `s0` to `s1` on it. */
interface Strip {
  readonly line: Arc;
  readonly left: boolean;
  readonly depth: number;
  readonly s0: number;
  readonly s1: number;
  readonly over: number;
}

/** Where a cluster is to stand: the line its plots lie along, its other lanes, what its own lane passes bare. */
interface Place {
  readonly atCm: number;
  readonly core: Arc;
  readonly strips: readonly Strip[];
  /** The land the numbers give it (cm²). */
  readonly landCm2: number;
  readonly lanes: readonly (readonly XY[])[];
  /** Its lane up to its plots; null: they begin at the road, or it has none. */
  readonly bare: readonly XY[] | null;
}

/** The strips of a cluster's own sides along `core`. */
function stripsOf(plan: ClusterPlan, core: Arc, over: number): Strip[] {
  return ([[true, plan.left], [false, plan.right]] as const).flatMap(([left, side]) => {
    if (side.on === null) return [];
    const s0 = side.on.from * core.length;
    const s1 = s0 + side.on.part * core.length;
    const cut = s0 + side.cut * (s1 - s0);
    return [{ line: core, left, depth: side.first, s0, s1: cut, over }, { line: core, left, depth: side.then, s0: cut, s1, over }];
  });
}

/** A strip's land in pieces, reaching a metre into the next where one follows it: two that only met along an edge would come apart in the rounding. */
function landOf(strip: Strip, i: number, all: readonly Strip[]): LatticePoint[][] {
  const { line, left, depth, s0, s1, over } = strip;
  const next = all.at(i + 1);
  const pieces = band(line.cut(s0, s1), left ? depth : over, left ? over : depth);
  if (next === undefined || next.line !== line || next.left !== left) return pieces;
  const both = Math.min(depth, next.depth);
  return [...pieces, ...band(line.cut(s1 - SHORT_CM, s1 + SHORT_CM), left ? both : over, left ? over : both)];
}

const landOfStrips = (strips: readonly Strip[]): number => {
  let sum = 0;
  for (const s of strips) sum += (s.s1 - s.s0) * s.depth;
  return sum;
};

/** A cluster on the road itself, or why it has no place there. */
function onRoad(plan: ClusterPlan, road: RoadOut): Place | string {
  const atCm = Math.max(plan.atCm, road.suburbCm === 0 ? 0 : road.suburbCm + plan.gapCm);
  const free = road.endCm - atCm;
  if (free < ROAD_LEFT_CM) return 'past the road';
  const long = Math.min(plan.lengthCm, free);
  const core = arcOf(road.arc.cut(atCm, atCm + long));
  const own = stripsOf(plan, core, OVER_ROAD_CM);
  // A large one has the rest of its land along two lanes out of its middle, half each; a lane too short for it is not built.
  const rest = Math.max(0, plan.landCm2 - long * plan.wideCm);
  const middle = road.arc.at(atCm + long * 0.5);
  const arms: Strip[] = [];
  const lanes: XY[][] = [];
  let armLand = 0;
  for (const arm of plan.arms) {
    const each = Math.min(ARM_CM[1], quot(rest * 0.5, arm.toLeft * arm.left + arm.toRight * arm.right, 'length', 'lane of a large cluster'));
    if (each < ARM_CM[0]) continue;
    // Its plots begin at the road; their length is counted from beyond the deeper part of the cluster's side there.
    const side = arm.side === 1 ? plan.left : plan.right;
    const from = Math.max(side.first, side.then);
    const dir = turned(road.arc.along(atCm + long * 0.5), arm.side * arm.deg);
    const line = [middle, plus(middle, dir, from + each * Math.max(arm.toLeft, arm.toRight))];
    lanes.push(line);
    const at = arcOf(line);
    arms.push({ line: at, left: true, depth: arm.left, s0: 0, s1: from + each * arm.toLeft, over: OVER_LANE_CM }, { line: at, left: false, depth: arm.right, s0: 0, s1: from + each * arm.toRight, over: OVER_LANE_CM });
    armLand += each * (arm.toLeft * arm.left + arm.toRight * arm.right);
  }
  return { atCm, core, strips: [...own, ...arms], landCm2: landOfStrips(own) + armLand, lanes, bare: null };
}

/** A cluster on a side lane of its own, on the side of the road its numbers say (`flip`: the other), or why it has no place there. */
function onLane(plan: ClusterPlan, road: RoadOut, outline: readonly XY[], flip: boolean): Place | string {
  if (plan.atCm > road.endCm) return 'past the road';
  const p = road.arc.at(plan.atCm);
  const dir = turned(road.arc.along(plan.atCm), (flip ? -1 : 1) * plan.lane.side * plan.lane.deg);
  // Through a suburb its plots begin beyond that suburb's flank, read along the lane's first direction.
  let flank = 0;
  for (let v = 500; v <= FLANK_CM; v += 500) if (insideRing(outline, plus(p, dir, v), true)) flank = v;
  const long = plan.lengthCm;
  let begin = flank === 0 ? 0 : flank + plan.gapCm;
  if (plan.kind === 'wedge') begin = Math.max(begin, plan.offCm - long * 0.5);
  if (begin > 0 && begin + long > LANE_CM) return 'the lane too long';
  const knee = plus(p, dir, begin * plan.lane.kneeAt);
  const then = begin === 0 ? dir : turned(dir, plan.lane.kneeDeg);
  const start = begin === 0 ? p : plus(knee, then, begin * (1 - plan.lane.kneeAt));
  const middle = plus(start, then, long * 0.5);
  const end = plus(middle, turned(then, plan.lane.bendDeg), long * 0.5);
  const core = arcOf([start, middle, end]);
  const strips = stripsOf(plan, core, OVER_LANE_CM);
  return { atCm: plan.atCm, core, strips, landCm2: landOfStrips(strips), lanes: [begin === 0 ? [p, middle, end] : [p, knee, middle, end]], bare: begin === 0 ? null : [p, knee, start] };
}

/** The loose clusters of a stage (see the header). */
export function looseClusters(input: ClustersInput): ClustersReport {
  const { kernel, lattice, wall, outline, cells, draw } = input;
  const roads = roadsOut(input);
  const faces = lattice.costs.water.faces;
  const nearest = nodeFinder(lattice);
  const dry = (p: XY): boolean => {
    const u = nearest(p);
    return u >= 0 && lattice.interior[u] === 1 && lattice.water[u] === 0;
  };
  const asked = quot(input.askedCm2, cells.everyCm2, 'area', 'loose clusters');
  const wanted = Math.max(cells.count[0], Math.min(cells.count[1], Math.round(asked)));
  const byRule = LARGE_BY_RULE.filter((x) => asked > x * cells.count[1]).length;
  const mostCm2 = cells.share * input.askedCm2;
  const list: Cluster[] = [];
  const fell: { row: number; kind: ClusterKind; why: string }[] = [];
  let heldCm2 = 0;

  /** Is every point of the strips' ground, read along each at the road, at half its depth and at its back, dry, even and in the frame? */
  const sound = (strips: readonly Strip[]): boolean =>
    strips.every(({ line, left, depth, s0, s1 }) => {
      for (let s = s0; ; s = Math.min(s1, s + STEP_CM)) {
        const along = line.along(s, SHORT_CM);
        const out = left ? { x: -along.y, y: along.x } : { x: along.y, y: -along.x };
        for (const cm of [0, depth * 0.5, depth]) {
          const p = plus(line.at(s), out, cm);
          if (!dry(p) || lattice.slope[nearest(p)] > STEEP) return false;
        }
        if (s >= s1) return true;
      }
    });

  /** The lane up to its plots: dry, clear of the wall, the other roads, the clusters and the lanes given before, and of its own road once it has left it. */
  const laneHolds = (bare: readonly XY[], road: RoadOut, given: readonly GivenLane[]): boolean => {
    const arc = arcOf(bare);
    for (let s = STEP_CM; s < arc.length; s += STEP_CM) if (!dry(arc.at(s))) return false;
    if (insideRing(wall, bare[0]) || nearer(bare, false, wall, true, LANE_FROM_WALL_CM)) return false;
    if (roads.some((o) => o !== road && nearer(bare, false, o.points, false, FROM_ROAD_CM))) return false;
    if (list.some((c) => regionNearer(c.ring, bare, false, FROM_ROAD_CM))) return false;
    if (given.some((g) => nearer(bare, false, g.line, false, FROM_ROAD_CM))) return false;
    return !nearer(arc.cut(LANE_LEFT_CM, arc.length), false, road.points, false, LANE_FROM_OWN_CM);
  };

  /** The cluster of a row at a place, or why it does not stand there. */
  const laid = (row: number, plan: ClusterPlan, road: RoadOut, place: Place | string): Cluster | string => {
    if (typeof place === 'string') return place;
    const given = [...input.lanes, ...list.flatMap((c) => c.lanes)];
    const lanes = place.lanes.map((line) => line.map(lat));
    const { bare } = place;
    // A lane leaves its road clear of it: one that turned back beside it would meet it at a sharp corner.
    if (lanes.some((line) => onWay(road.line, arcOf(line).at(CLEAR_AT_CM)).cm < CLEAR_BY_CM)) return 'the lane beside its road';
    if (bare !== null && !laneHolds(bare, road, given)) return 'the lane barred';
    if (!sound(place.strips)) return 'ground';
    if (lanes.some((line) => faces.some((f) => line.some((p, i) => i > 0 && segmentMeetsRing(f, line[i - 1], p))))) return 'water';
    if (place.landCm2 < LEAST_CM2) return 'too small';
    const u = united(kernel, place.strips.flatMap(landOf));
    if (u === null || !u.one || !ringIsSimple(u.ring)) return 'no one ring';
    const { ring } = u;
    if (faces.some((f) => regionNearer(ring, f, true, 1))) return 'water';
    if (regionNearer(ring, wall, true, FROM_TOWN_CM)) return 'at the wall';
    if (regionNearer(ring, outline, true, FROM_TOWN_CM)) return 'at a suburb';
    if (list.some((c) => regionNearer(ring, c.ring, true, FROM_CLUSTER_CM))) return 'at another';
    if (roads.some((o) => (o !== road || bare !== null) && regionNearer(ring, o.points, false, FROM_ROAD_CM))) return 'at a road';
    if (given.some((g) => regionNearer(ring, g.line, false, FROM_ROAD_CM))) return 'at a lane';
    if (ring.some((p) => roads.every((o) => length(p, o.points[0]) > FROM_GATE_CM))) return 'too far out';
    const landCm2 = area2Of(ring) * 0.5;
    if (heldCm2 + landCm2 > mostCm2) return 'over the share';
    heldCm2 += landCm2;
    const { left, right } = plan;
    return {
      row,
      kind: plan.kind,
      large: plan.large,
      road: road.line.way,
      atCm: place.atCm,
      lengthCm: place.core.length,
      sides: right.on === null ? 'left' : left.on === null ? 'right' : 'both',
      depthsCm: [left, right].flatMap((side) => (side.on === null ? [] : [side.first, side.then])),
      landCm2,
      ring,
      lanes: lanes.map((line) => ({ line, way: road.line.way, kind: 'cluster' as const })),
      left: null,
    };
  };

  for (let row = 0; row < ROWS && list.length < wanted; row += 1) {
    const u = draw.slice(2 + SIDES + ROW_NUMBERS * row, 2 + SIDES + ROW_NUMBERS * (row + 1));
    let plan = clusterPlan(u, cells);
    const { kind } = plan;
    const lane = kind === 'gate' || kind === 'wedge';
    if (!lane && list.filter((c) => c.large).length < byRule) plan = clusterPlan(u, cells, true);
    const open = roads.filter((r) => r.weight > 0 && (lane || r.endCm - r.suburbCm >= ROOM_CM));
    if (open.length === 0) {
      fell.push({ row, kind, why: 'no road' });
      continue;
    }
    let sum = 0;
    for (const r of open) sum += r.weight;
    let passed = 0;
    const road = open.find((r) => (passed += r.weight) > u[1] * sum) ?? open[open.length - 1];
    let got = laid(row, plan, road, lane ? onLane(plan, road, outline, false) : onRoad(plan, road));
    // A lane that finds no place on its side of the road is tried on the other with the same numbers.
    if (lane && typeof got === 'string') {
      const other = laid(row, plan, road, onLane(plan, road, outline, true));
      if (typeof other !== 'string') got = other;
    }
    if (typeof got === 'string') fell.push({ row, kind, why: got });
    else list.push(got);
  }
  return { wanted, clusters: list, fell };
}

/** The clusters with those marked that a main road laid since passes within `PASSED_CM` of, or whose lane it meets. */
export function crossedClusters(clusters: readonly Cluster[], roads: readonly Pick<MainRoad, 'points'>[]): Cluster[] {
  return clusters.map((c) => (roads.some(({ points }) => regionNearer(c.ring, points, false, PASSED_CM) || c.lanes.some((l) => nearer(l.line, false, points, false, TOUCH_CM + 1))) ? { ...c, left: 'road' } : c));
}

/** A boundary with the lanes and the clusters that stand: `loose`, their land and their lanes after the rows'. None: without those fields. */
export function withClusters(b: StageBoundary, rows: readonly GivenLane[], clusters: readonly Cluster[]): StageBoundary {
  const { loose: _loose, looseCm2: _land, lanes: _lanes, ...plain } = b;
  const stand = clusters.filter((c) => c.left === null);
  const lanes = [...rows, ...stand.flatMap((c) => c.lanes)];
  let looseCm2 = 0;
  for (const c of stand) looseCm2 += c.landCm2;
  return { ...plain, ...(lanes.length === 0 ? {} : { lanes }), ...(stand.length === 0 ? {} : { loose: stand.map((c) => c.ring), looseCm2 }) };
}

/**
 * The boundary a ribbon's top-up made anew, with what `b`, the one before it, says of itself: a ribbon, its lanes and its loose
 * clusters. A cluster the wider edge runs into is united with the outline and its ring goes; its land stays off the quota.
 */
export function widerRibbon(kernel: Pick<Kernel, 'geom'>, wider: StageBoundary, b: StageBoundary): StageBoundary {
  let outline: readonly LatticePoint[] = wider.set.outline;
  const loose = (b.loose ?? []).filter((ring) => {
    if (!regionNearer(ring, outline, true, SHORT_CM)) return true;
    const u = united(kernel, [outline], [ring]);
    if (u?.one !== true) return true;
    outline = u.ring;
    return false;
  });
  return {
    ...wider,
    ribbon: true,
    ...(outline === wider.set.outline ? {} : { set: { ...wider.set, outline: [...outline] } }),
    ...(b.lanes === undefined ? {} : { lanes: b.lanes }),
    ...(loose.length === 0 ? {} : { loose }),
    ...(b.looseCm2 === undefined ? {} : { looseCm2: b.looseCm2 }),
  };
}
