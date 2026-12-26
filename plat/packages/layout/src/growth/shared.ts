// Where a later wall runs along the older one's own line (M0-c-04 S16; §4.4 S5a *Trace*; Q339, J897). Between two walls lies a
// whole neighbourhood, or nothing, and then they are one shared line: where the later line would stand nearer to the older wall than
// `gateLaw.wallsApartM` over a length worth the name, it takes the older wall's own points there, as a castle's curtain carries the
// town wall's (§2.7 `Castle.cityWeld`). This module reads and joins lines and holds no state:
//   * `readNear`: the near stretches of a line, read each 5 m, two parted by less than 150 m one, and so are two with no neighbourhood
//     between them, but land of under 7 ha or land no gate of the older wall opens on; SHARED where the older wall runs at
//     least 200 m between the feet of its ends and the stretch itself 100 m; the others are waists, where two lines stand. All of a
//     line near (a town of a few hectares): nothing is shared;
//   * `shareLine`: the later line with each such stretch replaced by the older wall's points, and at each end a JOINT, a straight side
//     from a point P of the later line to a seat W on the older one, at the clearest angle that meets no road, no water and no wall. Where
//     an end has none the refusal names it, and the line's own gate next beyond it;
//   * `gatesOf`: a wall's main gates, the ones it shares among them.
// ./mainRoads.ts asks `readNear` of the stage's edge before the roads (no gate and no new road there; the land the stage loses is
// asked for once more) and `shareLine` of the line its course gives.
import type { Kernel, LatticePoint, PlatKey } from '@plat/kernel';
import type { Enceinte, Gate } from '@plat/model';
import { ccw, crossParams, d2, dist, distToRing, footOn, inside, lat, segD2, segmentsCross } from '../enceinte/plane.js';
import type { XY } from '../enceinte/types.js';
import { GROUND } from '../enceinte/water.js';
import { angularGap, area2Of, bearingCdeg, HA_CM2, quot } from '../siting/geom.js';

/** A line is read each so many cm. */
const STEP_CM = 500;
/** Two near runs parted by less of the line than this are one (cm). */
const EYE_CM = 15_000;
/** Two near runs with less land than this between them and the older wall are one: it is no neighbourhood (cm²; J897 (2)). */
const LEAST_LAND_CM2 = 7 * HA_CM2;
/** The least of the older wall, and of the later line, that is shared (cm). */
const LEAST_OLDER_CM = 20_000;
const LEAST_RUN_CM = 10_000;
/** No stretch and no joint comes nearer than this to a gate of the line's own (cm). */
const OWN_GATE_CM = 3_000;
/** No seat stands nearer than this to a gate of the older wall: the two strips (cm). */
const OLDER_GATE_CM = 2_300;
/** The straight side of a joint keeps this far off every water (cm): the outer strip; and this far off every road. */
const WATER_CLEAR_CM = 1_500;
const WAY_CLEAR_CM = 100;
/** P and W are looked for each so many cm; W at most so far along the older wall from the stretch's foot, and so many D from P. */
const PLACE_CM = 1_000;
const SEAT_REACH_CM = 25_000;
const SIDE_MOST = 1.6;
/** The points the angles at W and P are read to (cm). */
const BACK_CM = 2_000;
const AHEAD_CM = 6_000;
const NEXT_CM = 5_000;
/** The angles' bounds (cdeg): the wedge between the two walls, the turn out of the shared stretch, the bend at P. */
const WEDGE_LEAST = 4_500;
const TURN_MOST = 11_000;
const BEND_MOST = 9_500;
/** A point of the later line so near P is left out: the side between would be shorter than the insertion can hold apart (cm). */
const BESIDE_P_CM = 200;
/** Two seats of a stretch stand at least this far apart (cm). */
const SEATS_APART_CM = 3_000;
/** Where P may stand, in the order asked: so far beyond the stretch, so far back inside it (cm), so many D off the older wall there and `NEXT_CM` on. */
const PASSES = [
  { reach: 15_000, back: 0, far: 0.6, next: 0.8 },
  { reach: 30_000, back: 0, far: 0.6, next: 0.8 },
  { reach: 30_000, back: 15_000, far: 0.6, next: 0.8 },
  { reach: 30_000, back: 15_000, far: 0.3, next: 0.39 },
] as const;

/** A closed line, counter-clockwise, with each point's place along it (cm). */
interface Loop {
  readonly pts: readonly LatticePoint[];
  readonly at: readonly number[];
  readonly length: number;
}

function loopOf(ring: readonly LatticePoint[]): Loop {
  const pts = ccw(ring);
  const at: number[] = [];
  let s = 0;
  pts.forEach((p, i) => {
    at.push(s);
    s += dist(p, pts[i + 1 === pts.length ? 0 : i + 1]);
  });
  return { pts, at, length: s };
}

/** s taken round a loop of length l, in [0, l). */
function wrap(s: number, l: number): number {
  const r = s - l * Math.floor(quot(s, l, 'length', 'a place on a wall'));
  return r >= l ? 0 : r;
}

/** The point at place s. */
function pointAt(l: Loop, place: number): XY {
  const s = wrap(place, l.length);
  let lo = 0;
  let hi = l.at.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (l.at[m] <= s) lo = m;
    else hi = m - 1;
  }
  const a = l.pts[lo];
  const b = l.pts[lo + 1 === l.pts.length ? 0 : lo + 1];
  const side = dist(a, b);
  const t = side < 1 ? 0 : Math.min(1, quot(s - l.at[lo], side, 'length', 'a place on a side'));
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

/** The place on the loop nearest p, and its distance. */
function footAt(l: Loop, p: XY): { s: number; cm: number } {
  let best = Infinity;
  let s = 0;
  for (let i = 0; i < l.pts.length; i += 1) {
    const f = footOn(p, l.pts[i], l.pts[i + 1 === l.pts.length ? 0 : i + 1]);
    if (f.d2 >= best) continue;
    best = f.d2;
    s = l.at[i] + dist(l.pts[i], f.at);
  }
  return { s: wrap(s, l.length), cm: Math.sqrt(best) };
}

/** A near stretch of a line: its two ends along it (cm; `to` may pass the line's length) and the way its foot goes on the older wall. */
interface Stretch {
  readonly from: number;
  readonly to: number;
  readonly foot: number;
  readonly olderCm: number;
}

/** A near place too short to share: where, and how much of the line. */
export interface Waist {
  readonly at: LatticePoint;
  readonly lengthCm: number;
}

/** Where a line stands near the older wall (`readNear`). */
export interface NearReading {
  readonly stretches: readonly Stretch[];
  readonly waists: readonly Waist[];
  /** All of the line is near: nothing is shared. */
  readonly all: boolean;
  /** Does the line's place nearest p lie on a stretch, or within `moreCm` of its ends? */
  on(p: XY, moreCm?: number): boolean;
  /** The stretch that place lies on or so near, by its place in `stretches`; −1: none. */
  at(p: XY, moreCm?: number): number;
  /** Does p lie between a stretch and the older wall? */
  between(p: XY): boolean;
}

/** What a line's stretches are held to beside the older wall: another line's stretches, and the gates the line has of its own. */
interface HeldTo {
  readonly beside: NearReading;
  readonly gates: readonly XY[];
}

/** Is s, or s a whole round on or back, in [a, b]? */
const within = (s: number, a: number, b: number, l: number): boolean => [s - l, s, s + l].some((x) => x >= a && x <= b);

/** The runs of the samples `on` as [first, last] (`last` may pass n), parted by less than `EYE_CM` one. Never all of them. */
function runsOf(on: readonly boolean[], h: number): [number, number][] {
  const n = on.length;
  const first = on.findIndex((x, i) => x && !on[i === 0 ? n - 1 : i - 1]);
  const runs: [number, number][] = [];
  for (let k = first; first >= 0 && k < first + n; k += 1) {
    if (!on[k % n]) continue;
    const last = runs[runs.length - 1];
    if (last !== undefined && (k - last[1]) * h < EYE_CM) last[1] = k;
    else runs.push([k, k]);
  }
  return joinedRuns(runs, n, (a, b) => (b - a) * h < EYE_CM);
}

/** The runs, two that follow each other joined where `one` holds of the gap from the first's end to the next one's start; round the loop's seam too. */
function joinedRuns(runs: readonly [number, number][], n: number, one: (a: number, b: number) => boolean): [number, number][] {
  const out: [number, number][] = [];
  for (const [a, b] of runs) {
    const last = out[out.length - 1];
    if (last !== undefined && one(last[1], a)) last[1] = b;
    else out.push([a, b]);
  }
  const last = out[out.length - 1];
  if (out.length > 1 && one(last[1], out[0][0] + n)) return [...out.slice(1, -1), [last[0], out[0][1] + n]];
  return out;
}

function readLoop(line: Loop, older: Loop, nearCm: number, olderGates: readonly XY[], held: HeldTo | null): NearReading {
  const n = Math.max(8, Math.floor(quot(line.length, STEP_CM, 'length', 'samples of a wall')));
  const h = quot(line.length, n, 'length', 'a sample of a wall');
  const pts = Array.from({ length: n }, (_, i) => pointAt(line, i * h));
  const feet = pts.map((p) => footAt(older, p));
  const near = feet.map((f) => f.cm < nearCm);
  const all = near.every((x) => x);
  /** How far the foot goes on along the older wall from one of its places to another, the shorter way round. */
  const goes = (from: number, to: number): number => wrap(to - from + older.length * 0.5, older.length) - older.length * 0.5;
  /** The way of the feet from sample a to sample b, step by step: at a corner of the older wall the two ends' feet may be one point. */
  const footway = (a: number, b: number): number => {
    let s = 0;
    for (let k = a; k < b; k += 1) s += goes(feet[k % n].s, feet[(k + 1) % n].s);
    return s;
  };
  let runs: [number, number][] = [];
  if (!all && held !== null) {
    // Beside one stretch of the edge a line is near all along, or nowhere.
    const beside = near.map((_, k) => held.beside.on(pts[k]));
    runs = joinedRuns(runsOf(near.map((x, k) => x && beside[k]), h), n, (a, b) => Array.from({ length: b - a }, (_, i) => beside[(a + i) % n]).every((x) => x));
  } else if (!all) {
    runs = runsOf(near, h);
    // The land between two near runs and the older wall, and is it a neighbourhood? The largest always is: the town's.
    const gates = olderGates.map((g) => footAt(older, g).s);
    const lands = runs.map(([, a], i) => {
      const b = i + 1 === runs.length ? runs[0][0] + n : runs[i + 1][0];
      const way = Math.max(0, footway(a, b));
      const foot = feet[a % n].s;
      const land = Math.abs(area2Of([...partOf(line, a * h, b * h), ...partOf(older, foot, foot + way).reverse()])) * 0.5;
      return { a, land, open: gates.length === 0 || gates.some((g) => wrap(g - foot, older.length) <= way) };
    });
    const town = Math.max(0, ...lands.map((x) => x.land));
    runs = joinedRuns(runs, n, (a) => lands.some((x) => (x.a - a) % n === 0 && x.land < town && (x.land < LEAST_LAND_CM2 || !x.open)));
  }
  const stretches: Stretch[] = [];
  const waists: Waist[] = [];
  for (const [i, j] of runs) {
    let from = i * h;
    let to = j * h;
    // Never past a gate of the line's own: the end the gate stands nearer to goes back before it.
    for (const g of held?.gates ?? []) {
      const s0 = footAt(line, g).s;
      const s = [s0, s0 + line.length].find((x) => x > from - OWN_GATE_CM && x < to + OWN_GATE_CM);
      if (s === undefined) continue;
      if (s - from < to - s) from = s + OWN_GATE_CM;
      else to = s - OWN_GATE_CM;
    }
    const [a, b] = [Math.ceil(quot(from, h, 'length', 'a sample') - 1e-6), Math.floor(quot(to, h, 'length', 'a sample') + 1e-6)];
    const foot = feet[((a % n) + n) % n].s;
    const olderCm = a < b ? footway(a, b) : 0;
    if (olderCm >= LEAST_OLDER_CM && to - from >= LEAST_RUN_CM) stretches.push({ from, to, foot, olderCm });
    else waists.push({ at: lat(pointAt(line, (i + j) * h * 0.5)), lengthCm: Math.round((j - i + 1) * h) });
  }
  const at = (p: XY, moreCm = 0): number => {
    if (stretches.length === 0) return -1;
    const { s } = footAt(line, p);
    return stretches.findIndex((x) => within(s, x.from - moreCm, x.to + moreCm, line.length));
  };
  const lands = stretches.map((x) => [...partOf(line, x.from, x.to), ...partOf(older, x.foot, x.foot + x.olderCm).reverse()]);
  return { stretches, waists, all, on: (p, moreCm) => at(p, moreCm) >= 0, at, between: (p) => lands.some((r) => inside(r, p)) };
}

/** The loop from place a to place b > a: the two ends and its own points between them. */
function partOf(l: Loop, a: number, b: number): XY[] {
  if (b <= a) return [pointAt(l, a)];
  return [pointAt(l, a), ...inOrder(l, a, b).map((i) => l.pts[i]), pointAt(l, b)];
}

/** The indices of the loop's own points strictly between the places a and b > a, in order. */
function inOrder(l: Loop, a: number, b: number): number[] {
  const len = b - a;
  return l.at
    .map((s, i) => [wrap(s - a, l.length), i] as const)
    .filter(([s]) => s > 0 && s < len)
    .sort((p, q) => p[0] - q[0])
    .map(([, i]) => i);
}

/** Where the closed `line` stands nearer than `nearCm` to the older wall's closed line `older`, whose gates are `olderGates` (none: not read). */
export function readNear(line: readonly LatticePoint[], older: readonly LatticePoint[], nearCm: number, olderGates: readonly XY[] = []): NearReading {
  return readLoop(loopOf(line), loopOf(older), nearCm, olderGates, null);
}

/** What the joints of a shared line keep clear of. */
export interface JointGround {
  readonly nearCm: number;
  readonly ways: readonly (readonly XY[])[];
  readonly waters: readonly (readonly XY[])[];
  /** The older wall's gates, and its water gates' ends. */
  readonly olderGates: readonly XY[];
  /** The gates of the line's own. */
  readonly gates: readonly XY[];
}

/** One shared stretch as laid: its two seats on the older wall, its length along that wall, and the angle between the walls at each seat. */
export interface SharedStretch {
  readonly from: LatticePoint;
  readonly to: LatticePoint;
  readonly lengthCm: number;
  readonly wedgesCdeg: readonly [number, number];
}

/** An end of a stretch where no joint stands. */
export interface ShutEnd {
  /** The stretch of the stage's edge the line's own lies beside, by its place there, and which of its ends. */
  readonly stretch: number;
  readonly end: 'from' | 'to';
  /** The gate of the line's own that stands next beyond that end, by its place in `JointGround.gates`; −1: it has none. */
  readonly next: number;
  /** Does the place of the older wall nearest p lie on the stretch, or within the reach of its seats? */
  seats(p: XY): boolean;
}

/** A later line joined to the older wall, or why it is not; `shut`: the ends of the stretch it failed at, where that is the reason. */
export type SharedLine =
  | { readonly line: readonly LatticePoint[]; readonly stretches: readonly SharedStretch[]; readonly waists: readonly Waist[] }
  | { readonly why: string; readonly shut?: readonly ShutEnd[] };

/** A joint: the place on the later line, the place on the older wall, the two points, and the angle between the walls. */
interface Joint {
  readonly s: number;
  readonly seat: number;
  readonly p: LatticePoint;
  readonly w: LatticePoint;
  readonly wedge: number;
}

/** The turn of the way a → b → c at b (cdeg). */
function turn(a: XY, b: XY, c: XY): number {
  return angularGap(bearingCdeg(b.x - a.x, b.y - a.y), bearingCdeg(c.x - b.x, c.y - b.y));
}

/**
 * The later line `line` joined to the older wall `older` along each of its near stretches that lies beside a shared one of the
 * stage's edge (`edge`), never past `OWN_GATE_CM` before a gate of its own. Each stretch's ends are found by the first of `PASSES`
 * that serves both. Not joined, and why: where the line has no such stretch, an end has no joint (it is named: `shut`), the seats
 * stand too near each other, or the joined line crosses itself.
 */
export function shareLine(line: readonly LatticePoint[], older: readonly LatticePoint[], edge: NearReading, ground: JointGround): SharedLine {
  const mine = loopOf(line);
  const old = loopOf(older);
  const read = readLoop(mine, old, ground.nearCm, [], { beside: edge, gates: ground.gates });
  const { stretches, waists } = read;
  const not = (why: string): SharedLine => ({ why });
  if (stretches.length === 0) return not(read.all ? 'all of the line is near' : 'the line runs near the older wall nowhere long enough');
  const joints: (readonly [Joint, Joint])[] = [];
  for (const x of stretches) {
    const at = pointAt(mine, (x.from + x.to) * 0.5);
    let pair: readonly [Joint, Joint] | null = null;
    for (const pass of PASSES) {
      const a = jointAt(mine, old, x, -1, pass, ground);
      const b = a === null ? null : jointAt(mine, old, x, 1, pass, ground);
      if (a === null || b === null) continue;
      pair = [a, b];
      break;
    }
    if (pair === null) {
      // The last pass allows all that the ones before it do: an end without a joint has none there.
      const shut = ([-1, 1] as const).filter((dir) => jointAt(mine, old, x, dir, PASSES[PASSES.length - 1], ground) === null).map((dir) => shutEnd(mine, old, x, dir, edge.at(at), ground.gates));
      return { why: `no clear side between the two walls at an end of the stretch about (${String(Math.round(at.x))}, ${String(Math.round(at.y))})`, shut };
    }
    joints.push(pair);
  }
  const out: LatticePoint[] = [];
  const laid: SharedStretch[] = [];
  for (let i = 0; i < joints.length; i += 1) {
    const [a, b] = joints[i];
    // A seat past the other one would take the whole round of the older wall.
    const len = wrap(b.seat - a.seat, old.length);
    if (len < SEATS_APART_CM || len > stretches[i].olderCm + 2 * SEAT_REACH_CM + STEP_CM) return not('the seats of a stretch stand too near each other');
    const last = i + 1 === joints.length;
    const next = joints[last ? 0 : i + 1][0].s + (last ? mine.length : 0);
    if (next <= b.s) return not('the joints of two stretches meet');
    out.push(a.p, a.w, ...inOrder(old, a.seat, a.seat + len).map((j) => old.pts[j]), b.w, b.p, ...inOrder(mine, b.s + BESIDE_P_CM, next - BESIDE_P_CM).map((j) => mine.pts[j]));
    laid.push({ from: a.w, to: b.w, lengthCm: Math.round(len), wedgesCdeg: [a.wedge, b.wedge] });
  }
  const joined = out.filter((p, i) => !same(p, out[i + 1 === out.length ? 0 : i + 1]));
  const m = joined.length;
  for (let i = 0; i < m; i += 1) {
    for (let j = i + 2; j < m; j += 1) {
      if (i === 0 && j === m - 1) continue;
      if (segmentsCross(joined[i], joined[i + 1], joined[j], joined[j + 1 === m ? 0 : j + 1])) return not('the joined line crosses itself');
    }
  }
  return { line: joined, stretches: laid, waists };
}

/** An end of the stretch `x` (`dir` as in `jointAt`) for the refusal that names it. */
function shutEnd(mine: Loop, old: Loop, x: Stretch, dir: 1 | -1, stretch: number, gates: readonly XY[]): ShutEnd {
  const end = dir === 1 ? x.to : x.from;
  const beyond = gates.map((g) => wrap(dir * (footAt(mine, g).s - end), mine.length));
  return {
    stretch,
    end: dir === 1 ? 'to' : 'from',
    next: beyond.indexOf(Math.min(...beyond)),
    seats: (p) => within(footAt(old, p).s, x.foot - SEAT_REACH_CM, x.foot + x.olderCm + SEAT_REACH_CM, old.length),
  };
}

const same = (a: XY, b: XY): boolean => a.x === b.x && a.y === b.y;

/** Does the segment ab come nearer than `cm` to the line `r`? */
function nears(a: XY, b: XY, r: readonly XY[], closed: boolean, cm: number): boolean {
  const [x0, x1, y0, y1] = [Math.min(a.x, b.x) - cm, Math.max(a.x, b.x) + cm, Math.min(a.y, b.y) - cm, Math.max(a.y, b.y) + cm];
  for (let i = 0; i + (closed ? 0 : 1) < r.length; i += 1) {
    const c = r[i];
    const e = r[i + 1 === r.length ? 0 : i + 1];
    if (Math.max(c.x, e.x) < x0 || Math.min(c.x, e.x) > x1 || Math.max(c.y, e.y) < y0 || Math.min(c.y, e.y) > y1) continue;
    if (segD2(a, b, c, e) < cm * cm) return true;
  }
  return false;
}

/** The best joint at one end of a stretch (`dir` −1 its beginning, 1 its end) in one pass, or null. */
function jointAt(mine: Loop, old: Loop, x: Stretch, dir: 1 | -1, pass: (typeof PASSES)[number], g: JointGround): Joint | null {
  const D = g.nearCm;
  const end = dir === 1 ? x.to : x.from;
  const foot = dir === 1 ? x.foot + x.olderCm : x.foot;
  // P stands before the line's next gate, and in its own half of the stretch.
  let most: number = pass.reach;
  for (const q of g.gates) most = Math.min(most, wrap(dir * (footAt(mine, q).s - end), mine.length) - OWN_GATE_CM);
  const least = -Math.min(pass.back, (x.to - x.from) * 0.5);
  // The older wall's points, and between them the points each `PLACE_CM`.
  const seats: { s: number; own: boolean }[] = [];
  old.at.forEach((s, i) => {
    const side = (i + 1 === old.at.length ? old.length : old.at[i + 1]) - s;
    const n = Math.max(1, Math.floor(quot(side, PLACE_CM, 'length', 'seats')));
    for (let k = 0; k < n; k += 1) {
      const at = s + quot(k * side, n, 'count', 'a seat');
      if (Math.abs(wrap(at - foot + old.length * 0.5, old.length) - old.length * 0.5) <= SEAT_REACH_CM) seats.push({ s: at, own: k === 0 });
    }
  });
  const open = seats.flatMap(({ s, own }) => {
    const w = lat(pointAt(old, s));
    if (g.olderGates.some((q) => d2(q, w) < OLDER_GATE_CM * OLDER_GATE_CM)) return [];
    return [{ s, own, w, back: pointAt(old, s - dir * BACK_CM), ahead: pointAt(old, s + dir * AHEAD_CM) }];
  });
  let best: Joint | null = null;
  let score = Infinity;
  for (let off = least; off <= most; off += PLACE_CM) {
    const s = end + dir * off;
    const p = lat(pointAt(mine, s));
    const next = pointAt(mine, s + dir * NEXT_CM);
    if (inside(old.pts, p) || distToRing(p, old.pts) < pass.far * D || distToRing(next, old.pts) < pass.next * D) continue;
    for (const seat of open) {
      const { w } = seat;
      const side = dist(w, p);
      if (side > SIDE_MOST * D) continue;
      const wedge = 18_000 - turn(seat.ahead, w, p);
      const bend = turn(w, p, next);
      if (wedge < WEDGE_LEAST || bend > BEND_MOST || turn(seat.back, w, p) > TURN_MOST) continue;
      // Degrees, 3 m of P's way, 5 m of the side.
      const v = (Math.abs(9_000 - wedge) + bend * 0.5) * 0.01 + quot(Math.abs(off), 300, 'length', "P's way") + quot(side, 500, 'length', 'the side') + (seat.own ? 0 : 5);
      if (v >= score) continue;
      const off1 = { x: w.x + (p.x - w.x) * 0.02, y: w.y + (p.y - w.y) * 0.02 };
      if (inside(old.pts, off1) || crosses(off1, p, old.pts)) continue;
      if (meetsOwn(mine, w, p, s, dir, x) || g.waters.some((r) => nears(w, p, r, true, WATER_CLEAR_CM) || inside(r, p)) || g.ways.some((r) => nears(w, p, r, false, WAY_CLEAR_CM))) continue;
      score = v;
      best = { s, seat: seat.s, p, w, wedge };
    }
  }
  return best;
}

/** Does the segment ab cross the closed line r? */
function crosses(a: XY, b: XY, r: readonly XY[]): boolean {
  return r.some((c, i) => crossParams(a, b, c, r[i + 1 === r.length ? 0 : i + 1]) !== null);
}

/** Does the side from w to the line's point p at place s meet the line itself beyond p, where it is not replaced? */
function meetsOwn(mine: Loop, w: XY, p: XY, s: number, dir: 1 | -1, x: Stretch): boolean {
  // From p on, `dir` along the line, up to the stretch's other end.
  const free = mine.length - (dir === 1 ? s - x.from : x.to - s);
  return mine.pts.some((c, i) => {
    const e = mine.pts[i + 1 === mine.pts.length ? 0 : i + 1];
    const hit = crossParams(w, p, c, e);
    if (hit === null) return false;
    const on = wrap(dir * (mine.at[i] + hit.u * dist(c, e) - s), mine.length);
    return on > 100 && on < free;
  });
}

/**
 * A wall's main gates in the order given (J897: one gate serves both walls where they are one): those whose vertex lies on an edge
 * that carries the wall's `wall` role. A gate on a shared stretch is its older wall's by name (`Gate.enceinte`) and among both.
 */
export function gatesOf(kernel: Kernel, enceinte: Pick<Enceinte, 'trace'>, gates: readonly Gate[], key: PlatKey = GROUND): Gate[] {
  const p = kernel.plat(key);
  const wall = kernel.resolve(enceinte.trace, key);
  const on = new Set<number>(wall.view === 'edges' ? wall.runs.flatMap((run) => run.flatMap((h) => [p.halfEdges.origin[h], p.halfEdges.origin[h ^ 1]])) : []);
  return gates.filter((g) => {
    if (g.kind !== 'main') return false;
    const at = kernel.resolve({ role: 'gate', entity: g.id }, key);
    return at.view === 'vertices' && at.vertices.some((v) => on.has(v));
  });
}
