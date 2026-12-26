// The course of a wall, one function (§4.4 S5a *Trace* (2), (3); §4.2 S3 (9); C-0645; M0-c-02). `layCourse` takes a
// stage's rounded edge, its streets, the standing ways, the water and the ground and gives the wall's whole line. Stage 1's
// wall is laid by it (commit.ts `courseOf`, C-0650); the later walls' call is growth/'s.
//
// * The points stand at most `pointSpacingCm` apart along the edge, straight between them, with one on each side of every
//   anchor: a spacing from a water crossing, 1.1 spacings from a gate, for a gate's turn is read over 70 m arms and the
//   next point is where the wall bends. Anchors too near for both points share one, or none (`slotsOf`).
// * A gate is no corner. It takes no part in the shape and is put afterwards where its street cuts the straight side
//   between its two neighbours, and again whenever the laws set a point on that side.
// * A crossing is one straight chord whose ends slide along their banks, each at most `crossingSlideCm`, to the shortest,
//   every step of the slide lawful. Its place on the edge stays `crossWater`'s, wherever its ends slide.
// * Every free point moves off the edge along its normal, within the band, where higher ground is worth the turn it
//   causes: a dynamic programme round the ring, one-point descent, then damped Newton steps on the smooth cost to a rest
//   of half a millimetre. Stopped on a grid, or by a cost that counts a term twice, the line would stand metres elsewhere
//   when the edge moves by a centimetre.
// * Afterwards the laws: a side out of the band, over water or through the core takes a point of the edge at the middle of
//   its stretch, or farther from a gate where it ends at one; a short stretch takes the edge's own corners, for along a
//   shore no chord does. A long side is cut in equal parts, and every gate and crossing is read over 70 m arms on the
//   finished line. A line that still breaks a law is not returned; `why` says which.
// * Where the caller names lines to stand off from (`apart`: a river that bounds the town), a side that comes nearer to one than the edge
//   itself does is priced as a broken law and takes a point of the edge, but is no reason to give no course; and a finger of the edge too
//   narrow for two sides falls out at its neck.
// * Where a gate is left at its old place the wall bends there, and the next gate stands on its own straight side from that bend on
//   (`besideLeft`).
// * A sharp corner the laws' point makes on the edge, where the wall beside it stands off, is drawn in (`drawnIn`).
// * A crossing that comes out longer than 1.5 times the river's width at it is taken the short way (`squareCrossing`; C-0900): the edge is
//   led along the banks to a chord turned until it is short enough, and the wall is laid once more about the line so made. Before and
//   after, the wall keeps its distance from the banks it walks. A wall without such a crossing is laid as if this were not here.
//
// Lengths along the edge, normals and places are read on the ring `crossWater` gives back; the band alone is measured from
// the edge as it came, or, where the edge runs in a water and comes back to the bank it left, from that stretch of bank.
//
// It is pure: no arena, no clock, no draw; lengths in cm, heights in m.
import type { LatticePoint } from '@plat/kernel';
import { dmath } from '@plat/kernel';
import { quot } from '../siting/geom.js';
import { area2, bandLimit, crossParams, dist, distToRing, footOn, inside, lat, loopOf, openRing, pointOn as between, roundOf, segD2, segmentsCross, selfTouches, sideDeparture, thereAndBack, TOUCH_CM, type Loop } from './plane.js';
import type { XY } from './types.js';
import { chordInWater, crossWater, isLong, settleChord, squareCrossing, TURN_ABOUT, type VerticesIn, type WaterCrossing, type WaterRing } from './water.js';
import { wetSides } from './wet.js';

/** A street through the wall: its place on the edge and its polyline near it. */
export interface CourseStreet {
  readonly at: LatticePoint;
  readonly line: readonly XY[];
}

/** What one course is laid from (cm; `height` in m). Nothing here is changed. */
export interface CourseInput {
  /** The stage's rounded edge, either way round. */
  readonly edge: readonly LatticePoint[];
  readonly streets: readonly CourseStreet[];
  /** Every standing way, the streets' own roads among them. */
  readonly ways: readonly (readonly XY[])[];
  readonly waters: readonly WaterRing[];
  /** What the wall must keep outside of: the plaza, and for a later wall the wall before it. */
  readonly core: readonly (readonly XY[])[];
  /**
   * Closed lines no side of the wall comes nearer to than `cm`, or, where the edge stands nearer, than the edge does less 50 cm: a wall
   * cannot do better than the edge it is laid about. Absent or empty: none.
   */
  readonly apart?: readonly { readonly ring: readonly XY[]; readonly cm: number }[];
  readonly height: (p: XY) => number;
  readonly bandCm: number;
  /** The arena's existing vertices in a box: a crossing's banks are settled on them. */
  readonly near: VerticesIn;
  /** The map's border, and how far inside it every moved point and every slid end stands (cm); none: no border is read. */
  readonly frame?: { readonly ring: readonly XY[]; readonly clearanceCm: number };
  /** How far apart the points stand along the edge at most (7 000). */
  readonly pointSpacingCm: number;
  /** How far each end of a crossing may slide along its bank (4 000; 0: none does). */
  readonly crossingSlideCm: number;
  /** The price of a turn, and of standing off the edge, against a metre of height (1 and 1). */
  readonly turnWeight: number;
  readonly departureWeight: number;
  /** What a side's gain in height tends to, however high the ground (1 m). */
  readonly heightCapM: number;
}

/**
 * A gate or a crossing left as it was, or one that turns outward on the finished line; one entry each. `missed`: the
 * street does not cut its straight side clear of the side's ends and of water; `far`: it does so too far from the gate's
 * old place or outside the band; `unslid`: no pair of the crossing's ends holds; `outward`: none of these, but a turn above
 * 10 degrees over 70 m arms. `turnCdeg` is that turn's angle, on whichever entry turns so. `slant`, after all the others and beside
 * any the crossing has: it is longer than 1.5 times the river's width, and no short way holds.
 */
export interface CourseHeld {
  readonly at: 'gate' | 'water';
  /** The street's index, or the crossing's in `crossings`. */
  readonly index: number;
  readonly why: 'missed' | 'far' | 'unslid' | 'outward' | 'slant';
  readonly turnCdeg?: number;
}

/**
 * One laying: the pass it belongs to, the crossings it left unslid because a side lay over water, its Newton steps. A wall with a long
 * crossing has those of every line it was laid on, in their order: each line's begin with a pass 0 that leaves none unslid.
 */
export interface CourseLaying {
  readonly pass: number;
  readonly unslid: readonly number[];
  readonly newtonSteps: number;
}

export interface Course {
  /** The wall's whole line, counter-clockwise. */
  readonly line: LatticePoint[];
  /** One point a street, in the streets' order; each a point of `line`. */
  readonly gates: LatticePoint[];
  /** The water crossings; one still not `clear` is no lawful water gate and is the caller's to refuse, as `crossWater`'s are. */
  readonly crossings: WaterCrossing[];
  /** The stretches of bank that stand for the edge in the band, one open line each (`crossWater`'s, C-0700; then one for each bank walked to a squared crossing, with 100 m of the edge before it, C-0900). */
  readonly shores: readonly (readonly LatticePoint[])[];
  readonly held: CourseHeld[];
  readonly counts: { readonly layings: CourseLaying[] };
}

/** Why no course is given. */
export type CourseWhy = 'few points' | 'a street in a crossing' | 'turned inside out' | 'touches itself' | 'over water' | 'over the core' | 'out of the band';

/** Degrees per radian. */
const DEG_PER_RAD = 57.29577951308232;
/** The arms a gate's and a crossing's turn is read over (cm), and the outward turn that is told (degrees). */
const ARM_CM = 7000;
const OUTWARD_DEG = 10;
/** The points beside a gate stand so many spacings from it, a little over the arm: there the wall bends. */
const GATE_SPACING = 1.1;
/** Twice the 12 m no point may come near a bank point: a gate nearer a crossing than its spacing and this has no point there (cm). */
const GATE_BANK_CM = 2400;
/** The pull keeps this far inside the band, and a point beside a gate goes inward at most `BESIDE_GATE_CM` (cm). */
const BAND_SLACK_CM = 200;
const BESIDE_GATE_CM = 1500;
/** A side that comes this near the band's limit is priced (cm). */
const NEAR_LIMIT_CM = 300;
/** Two parallels so far beside a side are read against the water and the core as the side is (cm): on the line itself a rounding would decide. */
const WATER_CLEAR_CM = 50;
/** No moved point stands nearer the core than this, no gate nearer water than that (cm). */
const CORE_CLEAR_CM = 200;
const GATE_CLEAR_CM = 54;
/** A gate moves at most so many bands from its old place: a street that meets the wall at 20 degrees crosses it 117 m farther along. */
const GATE_REACH_BANDS = 3;
/** So much nearer (cm) than the edge a side may stand to a line of `apart`. */
const APART_SLACK_CM = 50;
/** A finger of the edge is at most so long round (cm), and at most so many fall out. */
const FINGER_CM = 30_000;
const FINGERS = 4;
/** What a broken law costs a side, and a turn above `STEEP_DEG` a point. */
const BREACH_COST = 1000;
const STEEP_COST = 200;
const STEEP_DEG = 55;
/** The dynamic programme's candidate spacing, then the one-point descent's steps and its rounds at each (cm). */
const CANDIDATE_STEP_CM = 500;
const DESCENT_STEPS_CM = [250, 100, 25, 5] as const;
const DESCENT_ROUNDS = 6;
/** The Newton steps: at most so many, of at most so far a point, to this rest (cm); the damping's tries. */
const NEWTON_STEPS = 60;
const NEWTON_REACH_CM = 600;
const NEWTON_REST_CM = 0.05;
const DAMPING_TRIES = 24;
/** The differences the slopes and curvatures are read by (cm); the divisors below are 2h, h² and 4h². */
const H_CM = 50;
/**
 * The slide: its grid and its descent's steps (cm), the rounds at each, the price of a metre; the starts, how far apart
 * they stand along a bank (cm), the pairs asked for them; how near a corner of the shore an end takes the corner (cm).
 */
const SLIDE_GRID_CM = 200;
const SLIDE_STEPS_CM = [100, 30, 10, 3] as const;
const SLIDE_ROUNDS = 40;
const SLIDE_PRICE = 0.1;
const SLIDE_STARTS = 6;
const SLIDE_START_GAP_CM = 600;
const SLIDE_TRIES = 400;
const SHORE_CORNER_CM = 50;
/** So many crossings are laid without their slide one by one for sides over water, then all of them at once. */
const UNSLID_ONE_BY_ONE = 4;
/** A crossing's neighbours are pushed out until it turns outward by at most this, in so many steps of `PUSH_CM`. */
const PUSH_DEG = 9.5;
const PUSH_CM = 50;
const PUSH_STEPS = 60;
/** The laws' repair: its rounds, the shortest stretch of the edge halved (cm). */
const HALVING_ROUNDS = 10;
const HALVING_MIN_CM = 150;
/** A side is cut for standing too near a walked bank only on a stretch as long as this (cm). */
const WALK_CUT_CM = 3000;
/**
 * A corner over `SHARP_DEG` that stands on the edge, within `ON_EDGE_CM`, with the wall beside it `OFF_EDGE_CM` off or more, is drawn in: by
 * the first of these shares of the way after which nothing near it turns by more than `SOFT_DEG`; at most so many corners.
 */
const SHARP_DEG = 60;
const SOFT_DEG = 45;
const ON_EDGE_CM = 100;
const OFF_EDGE_CM = 1200;
const DRAWN_SHARES = [0.25, 0.5, 0.75, 1] as const;
const DRAWN_CORNERS = 8;
/** The stops to either side of a corner drawn in whose turns are read with its own. */
const DRAWN_NEAR = 3;
/**
 * A side that breaks a law over a stretch no longer than this takes the edge's own corners there (cm): where the edge
 * follows a shore no chord of a short curved stretch keeps off the water. 1 000 to 8 000 give the same nine walls.
 */
const CORNER_STRETCH_CM = 2000;
/** A corner this near an end of the stretch is not taken, and one this near the place of a cut is the cut (cm): two points nearer than `TOUCH_CM` touch. */
const CORNER_CLEAR_CM = 100;
/** A side longer than this many spacings is cut into equal parts. */
const LONG_SIDE = 1.1;

const keyOf = (p: XY): string => `${String(p.x)},${String(p.y)}`;

/** The turn from the side a → b to the side c → d in degrees, outward positive on a counter-clockwise line. */
function turnDeg(a: XY, b: XY, c: XY, d: XY): number {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const vx = d.x - c.x;
  const vy = d.y - c.y;
  return dmath.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * DEG_PER_RAD;
}

/** What does not change from one laying to the next. */
interface Ground {
  readonly input: CourseInput;
  /** The edge counter-clockwise from its first point. */
  readonly edge: readonly LatticePoint[];
  /** That edge with its water crossings made. */
  readonly crossed: readonly LatticePoint[];
  readonly loop: Loop;
  readonly limit: number;
  /** The crossings as `crossWater` gave them; one in `squared` as `squareCrossing` did. */
  readonly found: readonly WaterCrossing[];
  /** The crossings taken the short way, by index: they do not slide. */
  readonly squared: ReadonlySet<number>;
  /** The banks the wall walks to them, each there and back, with the distance it keeps; the corners it walks by, by their keys. */
  readonly walks: readonly { readonly ring: readonly XY[]; readonly cm: number }[];
  readonly walked: ReadonlySet<string>;
  /** The banks that stand for the edge in the band: `crossWater`'s, then one for each bank walked. */
  readonly shores: readonly (readonly LatticePoint[])[];
  /** The standing ways' segments near the edge. */
  readonly segments: readonly (readonly [XY, XY])[];
  /** Is p within r of the edge? */
  within(p: XY, r: number): boolean;
  /** Does the side ab keep the band of the edge, or the whole of it that of one bank in `shores`? `sideDeparture` reads at most half a centimetre below the exact distance, half the slack `bandLimit` leaves. */
  inBand(a: XY, b: XY): boolean;
  /** Is p inside the frame and no nearer to it than its clearance (without a frame: yes)? */
  framed(p: XY): boolean;
  /** Does the side ab come too near a line of `apart`? */
  tooNear(a: XY, b: XY): boolean;
  /** Does the side ab come nearer to a walked bank than the crossed edge does? */
  nearWalk(a: XY, b: XY): boolean;
  /** Is p in water, within 2 m of the core, or not `framed`? */
  barred(p: XY): boolean;
}

function groundOf(input: CourseInput): Ground | null {
  const open = openRing(input.edge);
  if (open.length < 3) return null;
  const edge = area2(open) < 0 ? [open[0], ...open.slice(1).reverse()] : open;
  const n = edge.length;
  const made = crossWater(edge, new Set(), input.waters, input.near, { ring: edge, bandCm: input.bandCm });
  // The side that held the last answer is asked first: a matter of speed alone.
  let last = 0;
  const within = (p: XY, r: number): boolean => {
    const r2 = r * r;
    if (footOn(p, edge[last], edge[last + 1 === n ? 0 : last + 1]).d2 <= r2) return true;
    for (let i = 0; i < n; i += 1) {
      if (footOn(p, edge[i], edge[i + 1 === n ? 0 : i + 1]).d2 <= r2) {
        last = i;
        return true;
      }
    }
    return false;
  };
  const segments: [XY, XY][] = [];
  for (const w of input.ways) {
    for (let i = 0; i + 1 < w.length; i += 1) {
      const r = 2 * input.bandCm + dist(w[i], w[i + 1]);
      if (within(w[i], r) || within(w[i + 1], r)) segments.push([w[i], w[i + 1]]);
    }
  }
  const { frame } = input;
  const framed = (p: XY): boolean => frame === undefined || (inside(frame.ring, p) && distToRing(p, frame.ring) >= frame.clearanceCm);
  const barred = (p: XY): boolean => !framed(p) || input.waters.some((w) => inside(w.ring, p)) || input.core.some((c) => inside(c, p) || distToRing(p, c) < CORE_CLEAR_CM);
  const limit = bandLimit(input.bandCm);
  const tooNear = nearnessOf(input.apart ?? [], input.bandCm, edge);
  // A river as wide as the band would leave the town's own bank out of it, and the wall can stand nowhere else.
  const lines = [edge, ...made.shores.map(thereAndBack)];
  const inBand = (a: XY, b: XY): boolean => lines.some((l) => sideDeparture(a, b, l, limit) <= limit);
  return {
    input,
    edge,
    crossed: made.ring,
    loop: loopOf(made.ring),
    limit,
    found: made.crossings,
    squared: new Set(),
    walks: [],
    walked: new Set(),
    shores: made.shores,
    segments,
    within,
    inBand,
    framed,
    tooNear,
    nearWalk: () => false,
    barred,
  };
}

/** The ground with crossing `index` taken the short way about the share `about` of its chord (`squareCrossing`); null where that does not hold. */
function groundSquared(g: Ground, index: number, about: number): Ground | null {
  const { input, segments, limit } = g;
  const { core } = input;
  const reserved = wetSides(core, 0);
  const offCore = (a: XY, b: XY): boolean => !reserved.over(a, b) && !core.some((k) => k.some((q, i) => segD2(a, b, q, k[i + 1 === k.length ? 0 : i + 1]) < CORE_CLEAR_CM * CORE_CLEAR_CM));
  const made = squareCrossing(
    g.crossed,
    g.found[index],
    input.waters,
    {
      edge: g.edge,
      bandCm: input.bandCm,
      near: input.near,
      stops: [...input.streets.map((s) => s.at), ...g.found.flatMap((c, i) => (i === index ? [] : [c.entry, c.exit]))],
      lawful: (a, b) => !g.tooNear(a, b) && offCore(a, b) && !segments.some(([u, v]) => segmentsCross(a, b, u, v)),
      framed: g.framed,
    },
    about,
  );
  if (made === null) return null;
  const walks = [...g.walks, ...made.walks.map(({ bank, offCm }) => ({ ring: thereAndBack(bank), cm: offCm }))];
  const lines = made.walks.map((o) => thereAndBack(o.line));
  return {
    ...g,
    crossed: made.ring,
    loop: loopOf(made.ring),
    found: g.found.map((c, i) => (i === index ? made.crossing : c)),
    squared: new Set([...g.squared, index]),
    walks,
    walked: new Set([...g.walked, ...made.walks.flatMap((o) => o.corners.map(keyOf))]),
    shores: [...g.shores, ...made.walks.map((o) => o.line)],
    inBand: (a, b) => g.inBand(a, b) || lines.some((l) => sideDeparture(a, b, l, limit) <= limit),
    // The crossed edge comes to the bank at the crossing: there it asks nothing.
    nearWalk: nearnessOf(walks, input.bandCm, made.ring),
  };
}

/**
 * Does a side come too near one of `lines` (`apart`, the walked banks)? Each side of such a line asks the lesser of its `cm` and the edge's
 * own distance to it less 50 cm. One the edge stands on or touches asks nothing, nor does one farther from the edge than the band and `cm`: no side of the
 * wall comes so near to it.
 */
function nearnessOf(lines: NonNullable<CourseInput['apart']>, bandCm: number, edge: readonly XY[]): (a: XY, b: XY) => boolean {
  const asked: { readonly u: XY; readonly v: XY; readonly cm: number }[] = [];
  for (const { ring, cm } of lines) {
    ring.forEach((u, i) => {
      const v = ring[i + 1 === ring.length ? 0 : i + 1];
      let own = Infinity;
      edge.forEach((p, j) => {
        const q = edge[j + 1 === edge.length ? 0 : j + 1];
        if (!boxesWithin(p, q, u, v, bandCm + cm)) return;
        own = Math.min(own, Math.sqrt(segD2(u, v, p, q)));
      });
      if (own <= bandCm + cm && own > APART_SLACK_CM) asked.push({ u, v, cm: Math.min(cm, own - APART_SLACK_CM) });
    });
  }
  return (a, b) => asked.some(({ u, v, cm }) => boxesWithin(a, b, u, v, cm) && segD2(a, b, u, v) < cm * cm);
}

/** Do the boxes of the segments ab and cd lie within r of each other? */
function boxesWithin(a: XY, b: XY, c: XY, d: XY, r: number): boolean {
  return Math.max(a.x, b.x) >= Math.min(c.x, d.x) - r && Math.min(a.x, b.x) <= Math.max(c.x, d.x) + r && Math.max(a.y, b.y) >= Math.min(c.y, d.y) - r && Math.min(a.y, b.y) <= Math.max(c.y, d.y) + r;
}

/**
 * The line without its fingers: where it touches itself, the shorter way round between the two sides that touch falls out and one
 * straight side stands in its place, if it is at most 300 m long and holds none of the `kept` points; the shortest such way first, at
 * most four times. The edge can run out between a quay and the map's border in a finger narrower than two sides of a wall.
 */
function withoutFingers(line: readonly LatticePoint[], kept: ReadonlySet<string>): LatticePoint[] {
  let out = [...line];
  for (let k = 0; k < FINGERS && selfTouches(out); k += 1) {
    const n = out.length;
    const next = (i: number): number => (i + 1 === n ? 0 : i + 1);
    let least = FINGER_CM;
    let finger: ReadonlySet<number> | null = null;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 2; j < n; j += 1) {
        if (next(j) === i || segD2(out[i], out[next(i)], out[j], out[next(j)]) > TOUCH_CM * TOUCH_CM) continue;
        // The points from one side to the other, each way round.
        const between = out.flatMap((_, p) => (p > i && p <= j ? [p] : []));
        const about = out.flatMap((_, p) => (p > i && p <= j ? [] : [p]));
        for (const way of [between, about]) {
          const cm = way.reduce((sum, p) => sum + dist(out[p], out[next(p)]), 0);
          if (cm > least || (cm === least && finger !== null) || way.some((p) => kept.has(keyOf(out[p])))) continue;
          least = cm;
          finger = new Set(way);
        }
      }
    }
    if (finger === null) return out;
    const gone = finger;
    out = out.filter((_, p) => !gone.has(p));
  }
  return out;
}

/**
 * A crossing with its two ends slid along their banks to the shortest chord, a metre of slide priced at 0.1 m of chord;
 * null where no pair of ends holds. From the first lawful pairs of a grid, by rising price, the price is brought down in
 * finer steps, every one of them lawful; the cheapest result whose chord settles clear is taken.
 */
function slideCrossing(g: Ground, c: WaterCrossing): WaterCrossing | null {
  const { waters, near, crossingSlideCm: most, pointSpacingCm: spacing } = g.input;
  // A body may have several faces: the one whose bank the crossing's entry stands on (settled within 26 cm, and rounded).
  const own = waters.filter((o) => o.body === c.body);
  const w = own.find((o) => distToRing(c.entry, o.ring) < 30) ?? own[0];
  const bank = loopOf(w.ring);
  const shore = new Set<string>();
  for (const o of waters) for (const ring of [o.ring, ...(o.holes ?? [])]) for (const q of ring) shore.add(keyOf(q));
  const s0 = bank.of(c.entry);
  const s1 = bank.of(c.exit);
  const slid = (u: number, from: number): number => {
    const d = roundOf(u - from, bank.length);
    return Math.min(d, bank.length - d);
  };

  // Where the wall's next points stand: the straight to them stays dry, where the crossing as found has it dry.
  const water = wetSides(waters.map((o) => o.ring), waters.length);
  const before = g.loop.at(g.loop.of(c.entry) - spacing);
  const after = g.loop.at(g.loop.of(c.exit) + spacing);
  const dryBefore = !water.over(c.entry, before);
  const dryAfter = !water.over(c.exit, after);
  // The whole chord keeps the band, not its ends alone: across a wide river it runs far inside a round edge. An end keeps
  // the frame where the crossing as found does.
  const framedEntry = g.framed(c.entry);
  const framedExit = g.framed(c.exit);
  const kept = (a: XY, b: XY): boolean => g.inBand(a, b) && (!framedEntry || g.framed(a)) && (!framedExit || g.framed(b));
  const holds = (a: XY, b: XY): boolean => kept(a, b) && chordInWater(w, a, b);
  const lawful = (u: number, v: number): boolean => {
    if (slid(u, s0) > most || slid(v, s1) > most) return false;
    const a = lat(bank.at(u));
    const b = lat(bank.at(v));
    return holds(a, b) && !(dryBefore && water.over(a, before)) && !(dryAfter && water.over(b, after));
  };
  const priceAt = (u: number, v: number): number => dist(bank.at(u), bank.at(v)) + SLIDE_PRICE * (slid(u, s0) + slid(v, s1));

  const ends = (from: number): number[] => {
    const out = [from];
    for (const way of [1, -1]) for (let d = SLIDE_GRID_CM; d <= most; d += SLIDE_GRID_CM) out.push(from + way * d);
    return out;
  };
  const exits = ends(s1);
  const pairs = ends(s0).flatMap((u) => exits.map((v) => ({ u, v, price: priceAt(u, v) })));
  pairs.sort((p, q) => p.price - q.price);
  const starts: { u: number; v: number }[] = [];
  const results: { u: number; v: number; price: number }[] = [];
  let tries = 0;
  for (const p of pairs) {
    if (starts.length === SLIDE_STARTS || tries === SLIDE_TRIES) break;
    if (starts.some((o) => slid(o.u, p.u) < SLIDE_START_GAP_CM && slid(o.v, p.v) < SLIDE_START_GAP_CM)) continue;
    tries += 1;
    if (!lawful(p.u, p.v)) continue;
    starts.push(p);
    let { u, v, price: best } = p;
    for (const h of SLIDE_STEPS_CM) {
      for (let round = 0; round < SLIDE_ROUNDS; round += 1) {
        let moved = false;
        for (const [du, dv] of [[h, 0], [-h, 0], [0, h], [0, -h], [h, -h], [-h, h], [h, h], [-h, -h]]) {
          const price = priceAt(u + du, v + dv);
          if (price < best - 1e-6 && lawful(u + du, v + dv)) {
            u += du;
            v += dv;
            best = price;
            moved = true;
          }
        }
        if (!moved) break;
      }
    }
    results.push({ u, v, price: best });
  }
  results.sort((p, q) => p.price - q.price);

  // The insertion merges what lies within its attraction distance of a vertex; an end a little farther off a corner of the
  // shore would be a wall point of its own beside it.
  const corners = [w.ring, ...(w.holes ?? [])].flat();
  const cornered = (p: LatticePoint, stands: (q: LatticePoint) => boolean): LatticePoint => {
    let at = p;
    let far = SHORE_CORNER_CM;
    for (const q of corners) {
      const d = dist(p, q);
      if (d < far && stands(lat(q))) {
        far = d;
        at = lat(q);
      }
    }
    return at;
  };
  for (const { u, v } of results) {
    const exit = lat(bank.at(v));
    const e = cornered(lat(bank.at(u)), (q) => holds(q, exit));
    const x = cornered(exit, (q) => holds(e, q));
    const s = settleChord(e, x, w, shore, near);
    if (s.clear && kept(s.entry, s.exit)) return { ...c, entry: s.entry, exit: s.exit, chord: true, clear: true, course: [s.entry, s.exit] };
  }
  return null;
}

/** A gate or a crossing on the crossed edge: where it begins and ends along it. */
interface Anchor {
  readonly kind: 'gate' | 'water';
  readonly index: number;
  readonly s0: number;
  readonly s1: number;
}

/** A place of the ring in the edge's order: an anchor, or a free point (`anchor` absent). */
interface Slot {
  readonly s: number;
  readonly anchor?: Anchor;
}

/**
 * The anchors and the free points between them, in the edge's order: one beside every anchor and equal parts between.
 * Between anchors too near for both points: between two gates or two crossings one point midway where they stand more than
 * a spacing apart; between a gate and a crossing one at the gate's distance from the gate, where 24 m more are left.
 */
function slotsOf(anchors: readonly Anchor[], length: number, spacing: number): Slot[] {
  const parts = (l: number): number => Math.ceil(quot(l, spacing, 'length', 'course points') - 1e-9);
  const slots: Slot[] = [];
  if (anchors.length === 0) {
    const n = parts(length);
    for (let i = 0; i < n; i += 1) slots.push({ s: quot(i * length, n, 'count', 'course point') });
    return slots;
  }
  const besideGate = GATE_SPACING * spacing;
  anchors.forEach((a, i) => {
    slots.push({ s: a.s0, anchor: a });
    const b = i + 1 === anchors.length ? anchors[0] : anchors[i + 1];
    const gap = (i + 1 === anchors.length ? b.s0 + length : b.s0) - a.s1;
    const first = a.kind === 'gate' ? besideGate : spacing;
    const last = b.kind === 'gate' ? besideGate : spacing;
    if (a.kind !== b.kind && gap <= besideGate + GATE_BANK_CM) return;
    if (gap < first + last) {
      if (a.kind !== b.kind) slots.push({ s: a.s1 + (a.kind === 'gate' ? besideGate : gap - besideGate) });
      else if (gap > spacing) slots.push({ s: a.s1 + gap * 0.5 });
      return;
    }
    const rest = gap - first - last;
    const n = parts(rest);
    slots.push({ s: a.s1 + first });
    for (let j = 1; j <= n; j += 1) slots.push({ s: a.s1 + first + quot(j * rest, n, 'count', 'course point') });
  });
  return slots;
}

/** A corner of the shape: a free point (`entry` and `exit` its place on the edge) or a crossing between its two banks. */
interface Corner {
  readonly free: boolean;
  readonly entry: XY;
  readonly exit: XY;
  readonly normal: XY;
  /** How far it may move inward (cm). */
  readonly inward: number;
  /** How many gates stand on the side after it. */
  readonly gates: number;
}

/** The offsets of the shape's corners (cm, outward positive; 0 at a crossing) and the Newton steps taken. */
function pull(g: Ground, corners: readonly Corner[], chords: readonly (readonly XY[])[]): { offsets: number[]; steps: number } {
  const { input } = g;
  const { bandCm, turnWeight, departureWeight, heightCapM, height } = input;
  const n = corners.length;
  const offsets = new Array<number>(n).fill(0);
  // Fewer than four corners: a turn would read the same corner on both sides of it.
  if (n < 4) return { offsets, steps: 0 };
  const top = Math.max(0, bandCm - BAND_SLACK_CM);
  const wrap = (q: number): number => (q < 0 ? q + n : q >= n ? q - n : q);
  const place = (q: number, o: number): XY => {
    const c = corners[q];
    return { x: c.entry.x + o * c.normal.x, y: c.entry.y + o * c.normal.y };
  };
  /** Where the side before corner q ends and where the side after it begins. */
  const into = (q: number, o: number): XY => (corners[q].free ? place(q, o) : corners[q].entry);
  const from = (q: number, o: number): XY => (corners[q].free ? place(q, o) : corners[q].exit);

  const meanHeight = (a: XY, b: XY): number => (height(between(a, b, 0.125)) + height(between(a, b, 0.375)) + height(between(a, b, 0.625)) + height(between(a, b, 0.875))) * 0.25;
  const unmoved = corners.map((c, q) => meanHeight(c.exit, corners[wrap(q + 1)].entry));
  const width = corners.map((c, q) => quot(dist(c.exit, corners[wrap(q + 1)].entry), input.pointSpacingCm, 'length', 'course side'));
  /** The side after corner q, from a to b: minus its gain in height, capped. */
  const climb = (q: number, a: XY, b: XY): number => {
    const gain = meanHeight(a, b) - unmoved[q];
    // eslint-disable-next-line plat/ratio-division -- the gain is > 0 and the cap ≥ 0, so their sum is > 0: metres of height, which may lie below ratio()'s floor of 1
    return -(gain > 0 ? (gain * heightCapM) / (heightCapM + gain) : gain) * width[q];
  };
  const bandInverse = quot(1, bandCm, 'length', 'course band');
  const departure = (o: number): number => departureWeight * (o * bandInverse) * (o * bandInverse);
  const turnAt = (q: number, a: XY, o: number, b: XY): number => turnDeg(a, into(q, o), from(q, o), b);
  const turnCost = (q: number, t: number): number => {
    if (!corners[q].free) {
      const over = Math.max(0, t - 5) / 10;
      return 4 * turnWeight * over * over;
    }
    const over = Math.max(0, t - 25) / 10;
    return turnWeight * ((t / 30) * (t / 30) + over * over);
  };
  const steep = (q: number, t: number): number => (corners[q].free && t > STEEP_DEG ? STEEP_COST : 0);

  // The laws, priced: a side crosses the standing ways exactly as often as it holds gates, keeps clear of the band's
  // limit, and lies over neither water nor the core.
  const wet = wetSides([...input.waters.map((w) => w.ring), ...input.core], input.waters.length, chords);
  const crossingsOf = (a: XY, b: XY): number => {
    const x0 = Math.min(a.x, b.x);
    const x1 = Math.max(a.x, b.x);
    const y0 = Math.min(a.y, b.y);
    const y1 = Math.max(a.y, b.y);
    const seen: XY[] = [];
    for (const [u, v] of g.segments) {
      if (Math.max(u.x, v.x) < x0 || Math.min(u.x, v.x) > x1 || Math.max(u.y, v.y) < y0 || Math.min(u.y, v.y) > y1) continue;
      const m = crossParams(u, v, a, b);
      if (m === null) continue;
      const p = between(u, v, m.t);
      if (!seen.some((z) => dist(z, p) < 100)) seen.push(p);
    }
    return seen.length;
  };
  const bankPoints = new Set(chords.flatMap((c) => c.map(keyOf)));
  /** Do the two parallels of ab lie over water or the core? Not asked where the side stands on a bank. */
  const besideWet = (a: XY, b: XY): boolean => {
    const l = dist(a, b);
    if (l < 1 || bankPoints.has(keyOf(a)) || bankPoints.has(keyOf(b))) return false;
    const nx = quot(WATER_CLEAR_CM * (b.y - a.y), l, 'length', 'course clearance');
    const ny = -quot(WATER_CLEAR_CM * (b.x - a.x), l, 'length', 'course clearance');
    return [1, -1].some((o) => wet.over({ x: a.x + o * nx, y: a.y + o * ny }, { x: b.x + o * nx, y: b.y + o * ny }));
  };
  const breaches = (q: number, a: XY, b: XY): number => {
    let c = crossingsOf(a, b) === corners[q].gates ? 0 : BREACH_COST;
    if (![0.25, 0.5, 0.75].every((t) => g.within(between(a, b, t), g.limit - NEAR_LIMIT_CM))) c += BREACH_COST;
    if (wet.over(a, b) || besideWet(a, b)) c += BREACH_COST;
    if (g.tooNear(a, b) || g.nearWalk(a, b)) c += BREACH_COST;
    return c;
  };
  const allowed = (q: number, o: number): boolean => {
    if (o === 0) return true;
    if (!corners[q].free || o > top || o < -corners[q].inward) return false;
    const p = place(q, o);
    return !g.barred(p) && !g.nearWalk(p, p) && g.within(p, g.limit);
  };

  // (1) The dynamic programme round the ring, over pairs of neighbouring offsets, from the inside outward.
  const half = Math.floor(top / CANDIDATE_STEP_CM);
  const K = 2 * half + 1;
  const offsetOf = (a: number): number => (a - half) * CANDIDATE_STEP_CM;
  const lawful = corners.map((_, q) => Array.from({ length: K }, (_u, a) => allowed(q, offsetOf(a))));
  const sides = corners.map((_, q) => {
    const m = new Float64Array(K * K).fill(Infinity);
    const r = wrap(q + 1);
    for (let a = 0; a < K; a += 1) {
      if (!lawful[q][a]) continue;
      const p = from(q, offsetOf(a));
      for (let b = 0; b < K; b += 1) {
        if (!lawful[r][b]) continue;
        const z = into(r, offsetOf(b));
        m[a * K + b] = climb(q, p, z) + departure(offsetOf(a)) + breaches(q, p, z);
      }
    }
    return m;
  });
  let chosen = new Array<number>(n).fill(half);
  // Opened at the first corner with its pair fixed at no offset, then opposite with the pair just found.
  for (const start of [0, n >> 1]) {
    const id = (r: number): number => (start + r) % n;
    const f0 = chosen[id(0)];
    const f1 = chosen[id(1)];
    let cost = new Float64Array(K * K).fill(Infinity);
    cost[f0 * K + f1] = sides[id(0)][f0 * K + f1];
    const back: Int32Array[] = [];
    for (let r = 1; r <= n; r += 1) {
      const q = id(r);
      const only = r === n ? f1 : r === n - 1 ? f0 : -1;
      const next = new Float64Array(K * K).fill(Infinity);
      const prev = new Int32Array(K * K).fill(-1);
      for (let b = 0; b < K; b += 1) {
        for (let a = 0; a < K; a += 1) {
          const so = cost[a * K + b];
          if (so === Infinity) continue;
          const p = from(wrap(q - 1), offsetOf(a));
          for (let c = only < 0 ? 0 : only; c <= (only < 0 ? K - 1 : only); c += 1) {
            const s = sides[q][b * K + c];
            if (s === Infinity) continue;
            const t = turnAt(q, p, offsetOf(b), into(wrap(q + 1), offsetOf(c)));
            const sum = so + s + turnCost(q, t) + steep(q, t);
            if (sum < next[b * K + c]) {
              next[b * K + c] = sum;
              prev[b * K + c] = a;
            }
          }
        }
      }
      cost = next;
      back.push(prev);
    }
    if (cost[f0 * K + f1] === Infinity) break;
    const path = chosen.slice();
    let b = f0;
    let c = f1;
    for (let r = n; r >= 1; r -= 1) {
      const a = back[r - 1][b * K + c];
      path[id(r - 1)] = a;
      c = b;
      b = a;
    }
    chosen = path;
  }
  const x = chosen.map(offsetOf);

  // (2) One point at a time. A crossing's turn is left to the Newton steps.
  const P = (q: number): XY => from(wrap(q), x[wrap(q)]);
  const Q = (q: number): XY => into(wrap(q), x[wrap(q)]);
  const sideCost = (q: number): number => climb(wrap(q), P(q), Q(q + 1));
  const turnOf = (q: number): number => turnAt(wrap(q), P(q - 1), x[wrap(q)], Q(q + 1));
  const breachesAt = (q: number): number => breaches(wrap(q - 1), P(q - 1), Q(q)) + breaches(q, P(q), Q(q + 1));
  const localCost = (q: number): number => {
    let c = breachesAt(q) + departure(x[q]) + sideCost(q - 1) + sideCost(q);
    for (const r of [wrap(q - 1), q, wrap(q + 1)]) {
      if (!corners[r].free) continue;
      const t = turnOf(r);
      c += turnCost(r, t) + steep(r, t);
    }
    return c;
  };
  for (const step of DESCENT_STEPS_CM) {
    for (let round = 0; round < DESCENT_ROUNDS; round += 1) {
      let moved = false;
      for (let q = 0; q < n; q += 1) {
        if (!corners[q].free) continue;
        const was = x[q];
        let best = was;
        let bestCost = localCost(q);
        for (const o of [was - step, was + step]) {
          if (!allowed(q, o)) continue;
          x[q] = o;
          const c = localCost(q);
          if (c < bestCost - 1e-9) {
            bestCost = c;
            best = o;
          }
        }
        x[q] = best;
        if (best !== was) moved = true;
      }
      if (!moved) break;
    }
  }

  // (3) Damped Newton steps on the smooth part of the cost: heights, departures, turns and crossings, each once.
  const bend = (q: number): number => turnCost(wrap(q), turnOf(q));
  /** Every smooth term that reads the offset of corner q. */
  const near = (q: number): number => departure(x[q]) + sideCost(q - 1) + sideCost(q) + bend(q - 1) + bend(q) + bend(q + 1);
  const whole = (): number => {
    let c = 0;
    for (let q = 0; q < n; q += 1) c += departure(x[q]) + sideCost(q) + bend(q);
    return c;
  };
  const with2 = (q: number, u: number, r: number, v: number): number => {
    const a = x[q];
    const b = x[r];
    x[q] = a + u;
    x[r] = b + v;
    const c = near(q);
    x[r] = b;
    x[q] = a;
    return c;
  };
  const leastCurvature = 2 * departureWeight * bandInverse * bandInverse;
  const still = new Set<number>();
  let damping = 0;
  let steps = 0;
  while (steps < NEWTON_STEPS) {
    // This step leaves out every corner already at its limit, inward or outward, that the slope would push beyond it.
    const vars: number[] = [];
    for (let q = 0; q < n; q += 1) {
      if (!corners[q].free || still.has(q)) continue;
      const low = x[q] <= -corners[q].inward + 1e-6;
      const high = x[q] >= top - 1e-6;
      if (low || high) {
        const slope = with2(q, 20, q, 20) - with2(q, -20, q, -20);
        if (low ? slope >= 0 : slope <= 0) continue;
      }
      vars.push(q);
    }
    const m = vars.length;
    if (m === 0) break;
    steps += 1;
    const slot = new Map(vars.map((q, i) => [q, i]));
    const A = vars.map(() => new Float64Array(m));
    const slopes = new Float64Array(m);
    vars.forEach((q, i) => {
      const mid = near(q);
      const up = with2(q, H_CM, q, H_CM);
      const down = with2(q, -H_CM, q, -H_CM);
      slopes[i] = (up - down) / 100;
      A[i][i] = Math.max((up + down - 2 * mid) / 2500, leastCurvature);
      for (const d of [1, 2]) {
        const r = wrap(q + d);
        const j = slot.get(r);
        // In a ring of four the corner two on is the corner two back: read once.
        if (j === undefined || (d === 2 && n === 4 && r < q)) continue;
        const mixed = (with2(q, H_CM, r, H_CM) - with2(q, H_CM, r, -H_CM) - with2(q, -H_CM, r, H_CM) + with2(q, -H_CM, r, -H_CM)) / 10000;
        A[i][j] += mixed;
        A[j][i] += mixed;
      }
    });
    const was = x.slice();
    const before = vars.map(breachesAt);
    const cost = whole();
    let far = 0;
    let taken = false;
    for (let t = 0; t < DAMPING_TRIES && !taken; t += 1) {
      const step = solve(A, slopes, damping);
      if (step !== null) {
        far = 0;
        vars.forEach((q, i) => {
          x[q] = Math.max(-corners[q].inward, Math.min(top, was[q] + Math.max(-NEWTON_REACH_CM, Math.min(NEWTON_REACH_CM, step[i]))));
          far = Math.max(far, Math.abs(x[q] - was[q]));
        });
        if (whole() <= cost) {
          taken = true;
          break;
        }
        for (const q of vars) x[q] = was[q];
        if (far < NEWTON_REST_CM) break;
      }
      damping = Math.max(damping * 4, 1e-3);
    }
    if (taken) damping *= 0.1;
    // A point that would add a broken law is put back and held.
    let held = false;
    vars.forEach((q, i) => {
      const p = Q(q);
      if (!g.barred(p) && !g.nearWalk(p, p) && g.within(p, g.limit) && breachesAt(q) <= before[i] + 1) return;
      x[q] = was[q];
      still.add(q);
      held = true;
    });
    if (!held && (!taken || far < NEWTON_REST_CM)) break;
  }
  return { offsets: x, steps };
}

/** The step s of (A + damping · diag A) s = −slopes by elimination; null where the damped matrix is not positive. */
function solve(A: readonly Float64Array[], slopes: Float64Array, damping: number): Float64Array | null {
  const m = A.length;
  const W = A.map((row, i) => {
    const w = new Float64Array(m + 1);
    w.set(row);
    w[i] += damping * row[i];
    w[m] = -slopes[i];
    return w;
  });
  for (let c = 0; c < m; c += 1) {
    if (!(W[c][c] > 1e-12)) return null;
    for (let r = c + 1; r < m; r += 1) {
      if (W[r][c] === 0) continue;
      // eslint-disable-next-line plat/ratio-division -- the pivot is above 1e-12 on the line above: a curvature of the cost per cm², far below ratio()'s floor of 1
      const f = W[r][c] / W[c][c];
      for (let u = c; u <= m; u += 1) W[r][u] -= f * W[c][u];
    }
  }
  const s = new Float64Array(m);
  for (let c = m - 1; c >= 0; c -= 1) {
    let v = W[c][m];
    for (let u = c + 1; u < m; u += 1) v -= W[c][u] * s[u];
    // eslint-disable-next-line plat/ratio-division -- the pivot was found above 1e-12 in the elimination: a curvature of the cost per cm², far below ratio()'s floor of 1
    s[c] = v / W[c][c];
  }
  return s;
}

/** A point of the line as it is put together, with its place along the crossed edge. */
interface Stop {
  readonly at: LatticePoint;
  readonly s: number;
  /** A crossing's end or a free point (the stops of the shape), a street's gate, or a point the laws' repair set. */
  readonly kind: 'shape' | 'gate' | 'set';
  /** A gate's street. */
  readonly street?: number;
}

/**
 * What one laying gives: a course without its counts, and where the next laying's points are centred, a place a street; or
 * why it is none, the crossing nearest the side that lies over water, and whether `besideLeft` or `drawnIn` moved a point (`eased`); and its
 * Newton steps.
 */
type Uncounted = Omit<Course, 'counts'>;
type Laid =
  | { readonly ok: true; readonly course: Uncounted; readonly centres: readonly XY[]; readonly steps: number }
  | { readonly ok: false; readonly why: CourseWhy; readonly nearest?: number; readonly steps: number; readonly eased: boolean };

/** One laying, its points centred on `at`, a place a street; `unslid`: the crossings that no slide holds for; `plain`: without `besideLeft` and `drawnIn`. */
function layOnce(g: Ground, crossings: readonly WaterCrossing[], unslid: readonly number[], at: readonly XY[], plain: boolean): Laid {
  const { input, loop, limit } = g;
  const { streets, waters, core, bandCm, pointSpacingCm: spacing } = input;
  const length = loop.length;
  let eased = false;
  const no = (why: CourseWhy, steps = 0): Laid => ({ ok: false, why, steps, eased });
  const held: CourseHeld[] = unslid.map((index) => ({ at: 'water', index, why: 'unslid' }));

  // The anchors stand where the crossings as found and the gates lie on the crossed edge.
  const anchors: Anchor[] = g.found.map((c, index) => {
    const s0 = loop.of(c.entry);
    const s1 = loop.of(c.exit);
    return { kind: 'water', index, s0, s1: s1 < s0 ? s1 + length : s1 };
  });
  const banks = anchors.slice();
  for (let index = 0; index < streets.length; index += 1) {
    const s = loop.of(at[index]);
    if (banks.some((b) => (s >= b.s0 && s <= b.s1) || (s + length >= b.s0 && s + length <= b.s1))) return no('a street in a crossing');
    anchors.push({ kind: 'gate', index, s0: s, s1: s });
  }
  anchors.sort((a, b) => a.s0 - b.s0 || a.s1 - b.s1 || a.index - b.index);
  const slots = slotsOf(anchors, length, spacing);
  const m = slots.length;
  if (m < 4) return no('few points');
  const isGate = (i: number): boolean => slots[i].anchor?.kind === 'gate';
  /** The nearest slot before (−1) or after (1) slot i that is no gate; i itself where all the others are gates. */
  const beside = (i: number, way: 1 | -1): number => {
    let j = (i + way + m) % m;
    while (j !== i && isGate(j)) j = (j + way + m) % m;
    return j;
  };

  // The shape: every slot but the gates.
  const ids = slots.flatMap((_, i) => (isGate(i) ? [] : [i]));
  const corners = ids.map((i): Corner => {
    const { s, anchor } = slots[i];
    let gates = 0;
    for (let j = (i + 1) % m; isGate(j); j = (j + 1) % m) gates += 1;
    if (anchor !== undefined) {
      const c = crossings[anchor.index];
      return { free: false, entry: c.entry, exit: c.exit, normal: { x: 0, y: 0 }, inward: 0, gates };
    }
    const p = loop.at(s);
    const a = loop.at(s - spacing * 0.5);
    const b = loop.at(s + spacing * 0.5);
    const l = dist(a, b);
    const normal = l < 1 ? { x: 0, y: 0 } : { x: quot(b.y - a.y, l, 'length', 'course normal'), y: -quot(b.x - a.x, l, 'length', 'course normal') };
    const top = Math.max(0, bandCm - BAND_SLACK_CM);
    return { free: true, entry: p, exit: p, normal, inward: isGate((i + 1) % m) || isGate((i + m - 1) % m) ? Math.min(top, BESIDE_GATE_CM) : top, gates };
  });
  const { offsets, steps } = pull(g, corners, crossings.map((c) => c.course));
  const placed = new Map<number, XY>();
  ids.forEach((i, q) => {
    const c = corners[q];
    if (c.free) placed.set(i, { x: c.entry.x + offsets[q] * c.normal.x, y: c.entry.y + offsets[q] * c.normal.y });
  });

  // A crossing that still turns outward has its two neighbours pushed out as far as the band lets them.
  slots.forEach((slot, i) => {
    if (slot.anchor?.kind !== 'water') return;
    const c = crossings[slot.anchor.index];
    const a = beside(i, -1);
    const b = beside(i, 1);
    for (let r = 0; r < PUSH_STEPS; r += 1) {
      const pa = placed.get(a);
      const pb = placed.get(b);
      if (pa === undefined || pb === undefined || turnDeg(pa, c.entry, c.exit, pb) <= PUSH_DEG) break;
      let moved = false;
      for (const [j, p] of [[a, pa], [b, pb]] as const) {
        const { normal } = corners[ids.indexOf(j)];
        const out = { x: p.x + PUSH_CM * normal.x, y: p.y + PUSH_CM * normal.y };
        if (!g.within(out, limit) || g.barred(out) || g.nearWalk(out, out)) continue;
        placed.set(j, out);
        moved = true;
      }
      if (!moved) break;
    }
  });

  // The line put together, each gate where its street cuts the straight side between its neighbours.
  const gates: LatticePoint[] = streets.map((s) => s.at);
  /** The gates that keep their old place, by street, and why: `held` takes what is left of it once the laws are kept. */
  const unplaced = new Map<number, 'missed' | 'far'>();
  /** The place where the side before (−1) or after (1) a gate stands on slot j; null at a gate (a ring of gates alone). */
  const seen = (j: number, way: 1 | -1): LatticePoint | null => {
    const a = slots[j].anchor;
    if (a === undefined) return lat(placed.get(j) as XY);
    return a.kind === 'gate' ? null : way < 0 ? crossings[a.index].exit : crossings[a.index].entry;
  };
  /**
   * Puts a street's gate where the street cuts one of the straight sides between the points `bends`, the cut nearest the
   * gate's old place, and gives the side and the cut's share of it; null where the gate keeps its old place. `banded`: the
   * gate itself must keep the band. It is not asked of a gate put again: its two sides are read against the band next.
   */
  const putGate = (index: number, bends: readonly XY[], banded: boolean): { side: number; share: number } | null => {
    const { at: old, line } = streets[index];
    let best: { p: XY; side: number; share: number } | null = null;
    let far = Infinity;
    for (let side = 0; side + 1 < bends.length; side += 1) {
      for (let j = 0; j + 1 < line.length; j += 1) {
        const x = crossParams(line[j], line[j + 1], bends[side], bends[side + 1]);
        if (x === null || x.u < 0.02 || x.u > 0.98) continue;
        const p = between(line[j], line[j + 1], x.t);
        const d = dist(p, old);
        if (d >= far || waters.some((w) => inside(w.ring, p) || distToRing(p, w.ring) < GATE_CLEAR_CM)) continue;
        far = d;
        best = { p, side, share: x.u };
      }
    }
    if (best === null || far > GATE_REACH_BANDS * bandCm || (banded && !g.within(best.p, limit))) {
      gates[index] = old;
      unplaced.set(index, best === null ? 'missed' : 'far');
      return null;
    }
    gates[index] = lat(best.p);
    unplaced.delete(index);
    return best;
  };
  let line: Stop[] = [];
  slots.forEach(({ s, anchor }, i) => {
    if (anchor === undefined) line.push({ at: lat(placed.get(i) as XY), s, kind: 'shape' });
    else if (anchor.kind === 'water') {
      const c = crossings[anchor.index];
      line.push({ at: c.entry, s: anchor.s0, kind: 'shape' }, { at: c.exit, s: anchor.s1, kind: 'shape' });
    } else {
      const a = seen(beside(i, -1), -1);
      const b = seen(beside(i, 1), 1);
      putGate(anchor.index, a === null || b === null ? [] : [a, b], true);
      line.push({ at: gates[anchor.index], s, kind: 'gate', street: anchor.index });
    }
  });
  line = inSideOrder(line, length);

  const chords = new Set(crossings.map((c) => `${keyOf(c.entry)}>${keyOf(c.exit)}`));
  const isChord = (a: XY, b: XY): boolean => chords.has(`${keyOf(a)}>${keyOf(b)}`);
  const water = wetSides(waters.map((w) => w.ring), waters.length, crossings.map((c) => c.course));
  const reserved = wetSides(core, 0);
  const cutsCore = (a: XY, b: XY): boolean => reserved.over(a, b) || core.some((c) => c.some((q, i) => segmentsCross(a, b, q, c[i + 1 === c.length ? 0 : i + 1])));

  const stretchOf = (stops: readonly Stop[], i: number): number => roundOf(stops[i + 1 === stops.length ? 0 : i + 1].s - stops[i].s, length);
  /** Does the side after stop i break a law? One too near a walked bank does on a long stretch alone. */
  const breaks = (stops: readonly Stop[], i: number): boolean => {
    const a = stops[i].at;
    const b = stops[i + 1 === stops.length ? 0 : i + 1].at;
    return !isChord(a, b) && (!g.inBand(a, b) || water.over(a, b) || cutsCore(a, b) || g.tooNear(a, b) || (stretchOf(stops, i) >= WALK_CUT_CM && g.nearWalk(a, b)));
  };
  /** The sides that take a point in this round, each by its first stop's index. */
  const cutSides = (stops: readonly Stop[]): Set<number> => {
    const n = stops.length;
    const cut = new Set<number>();
    stops.forEach((a, i) => {
      const b = stops[(i + 1) % n];
      if (stretchOf(stops, i) < HALVING_MIN_CM || !breaks(stops, i)) return;
      if (a.kind === 'gate' && b.kind === 'gate' && stops.some((p) => p.kind !== 'gate')) {
        // A point between two gates would be a corner beside both: their straight side is cut beyond the first gate of the
        // row and beyond the last, wherever a point there keeps its distance from the gate and from the next stop.
        let first = i;
        while (stops[first].kind === 'gate') first = (first + n - 1) % n;
        let last = (i + 1) % n;
        while (stops[(last + 1) % n].kind === 'gate') last = (last + 1) % n;
        const beyond = [first, last].filter((j) => stretchOf(stops, j) >= 2 * GATE_BANK_CM);
        for (const j of beyond) cut.add(j);
        if (beyond.length > 0) return;
      }
      cut.add(i);
    });
    return cut;
  };
  /**
   * How far into its stretch a side is cut: at the middle. By length, not at the edge's farthest vertex: of two corners
   * equally far a centimetre would choose. A side with a gate at one end is cut where a point beside a gate stands, as far
   * as the way from the other stop allows: at the middle the gate would turn outward over its arm.
   */
  const cutAt = (a: Stop, b: Stop, gap: number): number => {
    const half = gap * 0.5;
    if ((a.kind === 'gate') === (b.kind === 'gate')) return half;
    const off = Math.max(half, Math.min(GATE_SPACING * spacing, gap - GATE_BANK_CM));
    return a.kind === 'gate' ? off : gap - off;
  };
  /** The points a side takes: the corners of a walked bank; the edge's corners on a short stretch; else one at `cutAt`, a corner of the edge close by in its place. */
  const pointsOf = (a: Stop, b: Stop, gap: number): Stop[] => {
    const corners: { p: LatticePoint; s: number; go: number }[] = [];
    g.crossed.forEach((p, j) => {
      const go = roundOf(loop.along[j] - a.s, length);
      if (go > CORNER_CLEAR_CM && go < gap - CORNER_CLEAR_CM) corners.push({ p, s: loop.along[j], go });
    });
    corners.sort((p, q) => p.go - q.go);
    const walk = corners.filter(({ p }) => g.walked.has(keyOf(p)));
    if (walk.length > 0) return walk.map(({ p, s }) => ({ at: p, s, kind: 'set' }));
    if (gap <= CORNER_STRETCH_CM && corners.length > 0) return corners.map(({ p, s }) => ({ at: p, s, kind: 'set' }));
    const go = cutAt(a, b, gap);
    const near = corners.find((q) => Math.abs(q.go - go) <= CORNER_CLEAR_CM);
    if (near !== undefined) return [{ at: near.p, s: near.s, kind: 'set' }];
    const s = a.s + go;
    return [{ at: lat(loop.at(s)), s, kind: 'set' }];
  };
  /**
   * The gates `put` placed on the straight sides from bend to bend of the line, and the stops from the first bend to before the last. A
   * gate that finds its cut has its share of the side as its place along the edge; one at its old place keeps the place it has, and the
   * side that lies there. On a side the gates stand in the side's order and take their places in that order.
   */
  const onSides = (bends: readonly Stop[], put: readonly Stop[]): Stop[] => {
    const go = (s: number): number => roundOf(s - bends[0].s, length);
    const places = bends.map((q) => q.at);
    const laid = put.map((p) => {
      const street = p.street as number;
      const cut = putGate(street, places, false);
      const side = cut === null ? bends.slice(1, -1).filter((q) => go(q.s) <= go(p.s)).length : cut.side;
      const a = bends[side];
      const s = cut === null ? p.s : a.s + cut.share * roundOf(bends[side + 1].s - a.s, length);
      return { side, off: dist(gates[street], a.at), stop: { ...p, at: gates[street], s } };
    });
    return bends.slice(0, -1).flatMap((a, side) => {
      const on = laid.filter((q) => q.side === side).sort((p, q) => p.off - q.off);
      const order = on.map((q) => q.stop.s).sort((p, q) => roundOf(p - a.s, length) - roundOf(q - a.s, length));
      return [a, ...on.map((q, j) => ({ ...q.stop, s: order[j] }))];
    });
  };
  /**
   * The gates put again: from each stop of the shape to the next, where a gate and a set point lie between them, every gate
   * there goes on the straight sides that run from the one over the set points to the other. Where one was put again the
   * line begins at its first stop of the shape.
   */
  const putAgain = (stops: Stop[]): Stop[] => {
    const start = stops.findIndex((p) => p.kind === 'shape');
    if (start < 0) return stops;
    const ring = [...stops.slice(start), ...stops.slice(0, start), stops[start]];
    const out: Stop[] = [];
    let again = false;
    let from = 0;
    for (let to = 1; to < ring.length; to += 1) {
      if (ring[to].kind !== 'shape') continue;
      const run = ring.slice(from, to);
      from = to;
      const onEdge = run.filter((p) => p.kind === 'gate');
      const bends = [...run.filter((p) => p.kind !== 'gate'), ring[to]];
      if (onEdge.length === 0 || bends.length === 2) {
        out.push(...run);
        continue;
      }
      again = true;
      out.push(...onSides(bends, onEdge));
    }
    return again ? out : stops;
  };
  /** The gates' places and which of them are left, to be put back where a step is undone. */
  type Placing = { readonly gates: readonly LatticePoint[]; readonly unplaced: ReadonlyMap<number, 'missed' | 'far'> };
  const placing = (): Placing => ({ gates: [...gates], unplaced: new Map(unplaced) });
  const placeAs = (was: Placing): void => {
    was.gates.forEach((p, i) => {
      gates[i] = p;
    });
    unplaced.clear();
    for (const [i, why] of was.unplaced) unplaced.set(i, why);
  };
  const broken = (stops: readonly Stop[]): number => stops.filter((_, i) => breaks(stops, i)).length;
  /**
   * The gates beside a gate left at its old place, put once more: the wall runs through that gate, so it is a bend of the line, and each
   * of the others goes on the straight sides from stop to bend to stop. One that finds no cut there is left too, and is a bend for the rest,
   * until none is lost. Undone where the line would then touch itself and did not, or break a law on more sides than before.
   */
  const besideLeft = (stops: Stop[]): Stop[] => {
    if (plain) return stops;
    const was = placing();
    let now = stops;
    let moved = false;
    for (let k = 0; k < streets.length; k += 1) {
      const start = now.findIndex((p) => p.kind !== 'gate');
      if (start < 0) return stops;
      const ring = [...now.slice(start), ...now.slice(0, start), now[start]];
      const out: Stop[] = [];
      const left = unplaced.size;
      let put = false;
      let from = 0;
      for (let to = 1; to < ring.length; to += 1) {
        if (ring[to].kind === 'gate') continue;
        const run = ring.slice(from, to);
        from = to;
        const bend = (p: Stop): boolean => p.kind !== 'gate' || unplaced.has(p.street as number);
        const bends = [...run.filter(bend), ring[to]];
        const others = run.filter((p) => !bend(p));
        if (others.length === 0 || bends.length === 2) {
          out.push(...run);
          continue;
        }
        put = true;
        out.push(...onSides(bends, others));
      }
      if (!put) break;
      moved = true;
      now = out;
      if (unplaced.size === left) break;
    }
    if (!moved) return stops;
    const touches = (l: readonly Stop[]): boolean => selfTouches(l.map((p) => p.at));
    if ((!touches(now) || touches(stops)) && broken(now) <= broken(stops)) return now;
    placeAs(was);
    return stops;
  };
  /** The places where the line crosses a standing way more than a metre from every gate. */
  const offGates = (stops: readonly Stop[]): number =>
    stops.reduce((sum, a, i) => {
      const b = stops[i + 1 === stops.length ? 0 : i + 1];
      const met = g.segments.filter(([u, v]) => {
        const x = crossParams(u, v, a.at, b.at);
        return x !== null && !gates.some((p) => dist(p, between(u, v, x.t)) < 100);
      });
      return sum + met.length;
    }, 0);
  const bankEnds = new Set(crossings.flatMap((c) => [keyOf(c.entry), keyOf(c.exit)]));
  const isFree = (p: Stop): boolean => p.kind !== 'gate' && !bankEnds.has(keyOf(p.at));
  /** How far the line turns at stop i, either way; 0 at a crossing's end. */
  const turnAt = (stops: readonly Stop[], i: number): number => {
    const { at: p } = stops[i];
    if (bankEnds.has(keyOf(p))) return 0;
    return Math.abs(turnDeg(stops[(i + stops.length - 1) % stops.length].at, p, p, stops[(i + 1) % stops.length].at));
  };
  const overSharp = (stops: readonly Stop[]): number => stops.reduce((sum, _, i) => sum + Math.max(0, turnAt(stops, i) - SHARP_DEG), 0);
  const offEdge = (p: Stop): number => dist(p.at, loop.at(loop.of(p.at)));
  /** The line with the corner at stop i drawn toward the straight line between the nearest stops beside it that are no gates; null where it is not one to draw in, or no share of the way holds. */
  const drawnAt = (stops: Stop[], i: number): Stop[] | null => {
    const n = stops.length;
    const p = stops[i];
    const nextTo = (way: 1 | -1): number => {
      let j = (i + way + n) % n;
      while (stops[j].kind === 'gate') j = (j + way + n) % n;
      return j;
    };
    const [a, b] = [stops[nextTo(-1)], stops[nextTo(1)]];
    // Beside a crossing the wall's next points hold the crossing from turning outward.
    if (a === b || a === p || !isFree(a) || !isFree(b)) return null;
    // On a walked bank the corners are the walk's own, however far off the edge they stand.
    if (![a, p, b].some((q) => g.walked.has(keyOf(q.at))) && (offEdge(p) > ON_EDGE_CM || Math.max(offEdge(a), offEdge(b)) < OFF_EDGE_CM)) return null;
    const foot = footOn(p.at, a.at, b.at).at;
    const was = placing();
    const had = { broken: broken(stops), off: offGates(stops), sharp: overSharp(stops) };
    let best: { readonly stops: Stop[]; readonly turn: number; readonly placing: Placing } | null = null;
    for (const share of DRAWN_SHARES) {
      const drawn: Stop = { at: lat(between(p.at, foot, share)), s: p.s, kind: 'set' };
      if (g.barred(drawn.at)) continue;
      const line = besideLeft(putAgain(stops.map((q, j) => (j === i ? drawn : q))));
      if (unplaced.size <= was.unplaced.size && broken(line) <= had.broken && offGates(line) <= had.off && overSharp(line) < had.sharp) {
        const at = line.indexOf(drawn);
        const turn = Math.max(...Array.from({ length: 2 * DRAWN_NEAR + 1 }, (_, j) => turnAt(line, (at + j - DRAWN_NEAR + DRAWN_NEAR * line.length) % line.length)));
        if (best === null || turn < best.turn) best = { stops: line, turn, placing: placing() };
      }
      placeAs(was);
      if (best !== null && best.turn <= SOFT_DEG) break;
    }
    if (best === null) return null;
    placeAs(best.placing);
    return best.stops;
  };
  /**
   * A point the laws set stands on the edge itself: where the points beside it were pulled off, it is a spike. The sharpest such corner is
   * drawn in first, one at a time.
   */
  const drawnIn = (stops: Stop[]): Stop[] => {
    let now = stops;
    for (let k = 0; k < DRAWN_CORNERS; k += 1) {
      const sharp = now.map((p, i) => ({ i, turn: isFree(p) ? turnAt(now, i) : 0 })).filter(({ turn }) => turn > SHARP_DEG);
      sharp.sort((p, q) => q.turn - p.turn || p.i - q.i);
      let next: Stop[] | null = null;
      for (const { i } of sharp) {
        next = drawnAt(now, i);
        if (next !== null) break;
      }
      if (next === null) break;
      now = next;
    }
    return now;
  };
  /** A line `besideLeft` or `drawnIn` gave in place of `was`. */
  const easedFrom = (was: Stop[], now: Stop[]): Stop[] => {
    if (now !== was) eased = true;
    return now;
  };
  line = easedFrom(line, besideLeft(line));
  for (let round = 0; round < HALVING_ROUNDS; round += 1) {
    const cut = cutSides(line);
    if (cut.size === 0) break;
    const again = putAgain(line.flatMap((a, i) => (cut.has(i) ? [a, ...pointsOf(a, line[i + 1 === line.length ? 0 : i + 1], stretchOf(line, i))] : [a])));
    line = easedFrom(again, besideLeft(again));
  }
  if (!plain) line = easedFrom(line, drawnIn(line));
  // The gates left at their old places, in the ring's order.
  const missed: number[] = [];
  for (const { anchor } of slots) {
    const why = anchor?.kind === 'gate' ? unplaced.get(anchor.index) : undefined;
    if (anchor === undefined || why === undefined) continue;
    missed.push(anchor.index);
    held.push({ at: 'gate', index: anchor.index, why });
  }
  // The points stand a spacing apart on the edge, and move: a side that came out long is cut in equal parts.
  const finished = openRing(
    line.flatMap(({ at: a }, i) => {
      const b = line[i + 1 === line.length ? 0 : i + 1].at;
      const l = dist(a, b);
      if (isChord(a, b) || l <= LONG_SIDE * spacing) return [a];
      const n = Math.ceil(quot(l, spacing, 'length', 'course long side') - 1e-9);
      return Array.from({ length: n }, (_, j) => lat(between(a, b, quot(j, n, 'count', 'course long side'))));
    }),
  );

  const out = (input.apart ?? []).length === 0 ? finished : withoutFingers(finished, new Set([...gates, ...crossings.flatMap((c) => [c.entry, c.exit])].map(keyOf)));

  // The last word. Water lies under a crossing alone; a crossing keeps the other laws as every side does.
  if (area2(out) <= 0) return no('turned inside out', steps);
  if (selfTouches(out)) return no('touches itself', steps);
  const after = (i: number): XY => out[i + 1 === out.length ? 0 : i + 1];
  const over = out.findIndex((a, i) => !isChord(a, after(i)) && water.over(a, after(i)));
  if (over >= 0) {
    const gaps = crossings.map((c) => segD2(out[over], after(over), c.entry, c.exit));
    return { ok: false, why: 'over water', eased, ...(gaps.length === 0 ? {} : { nearest: gaps.indexOf(Math.min(...gaps)) }), steps };
  }
  // A core left outside breaks the law as one cut through does.
  if (out.some((a, i) => cutsCore(a, after(i))) || core.some((c) => c.length > 0 && !inside(out, c[0]))) return no('over the core', steps);
  if (out.some((a, i) => !g.inBand(a, after(i)))) return no('out of the band', steps);

  // Every gate and crossing read on the finished line.
  const whole = loopOf(out);
  const place = new Map(out.map((p, i) => [keyOf(p), whole.along[i]]));
  const read = (kind: 'gate' | 'water', index: number, a: XY, b: XY): void => {
    const t = turnDeg(whole.at((place.get(keyOf(a)) as number) - ARM_CM), a, b, whole.at((place.get(keyOf(b)) as number) + ARM_CM));
    if (t <= OUTWARD_DEG) return;
    const turnCdeg = Math.round(t * 100);
    const told = held.findIndex((h) => h.at === kind && h.index === index);
    if (told < 0) held.push({ at: kind, index, why: 'outward', turnCdeg });
    else held[told] = { ...held[told], turnCdeg };
  };
  gates.forEach((p, i) => read('gate', i, p, p));
  crossings.forEach((c, i) => read('water', i, c.entry, c.exit));

  // A gate that kept its place is centred next where its street crosses the line laid without it.
  const centres: XY[] = [...gates];
  for (const index of missed) {
    const { at: old, line: street } = streets[index];
    const rest = out.filter((p) => p.x !== old.x || p.y !== old.y);
    let far = GATE_REACH_BANDS * bandCm;
    for (let j = 0; j + 1 < street.length; j += 1) {
      rest.forEach((a, i) => {
        const x = crossParams(street[j], street[j + 1], a, rest[i + 1 === rest.length ? 0 : i + 1]);
        if (x === null) return;
        const p = between(street[j], street[j + 1], x.t);
        const d = dist(p, old);
        if (d >= far) return;
        far = d;
        centres[index] = p;
      });
    }
  }
  return { ok: true, course: { line: out, gates, crossings: [...crossings], shores: g.shores, held }, centres, steps };
}

/**
 * Sorts the gates between two corners by their distance from the first of them: where two streets cross between the edge
 * and the wall, the edge's order would make the line run back. Their places along the edge are dealt out again in order.
 * The first stop given is the one with the least place along the edge.
 */
function inSideOrder(line: readonly Stop[], length: number): Stop[] {
  const first = line.findIndex((p) => p.kind !== 'gate');
  if (first < 0) return [...line];
  const out: Stop[] = [];
  let run: Stop[] = [];
  let from = line[first].at;
  const close = (): void => {
    const sorted = run.map((p, i) => ({ p, i })).sort((a, b) => dist(a.p.at, from) - dist(b.p.at, from) || a.i - b.i);
    sorted.forEach(({ p }, i) => out.push({ ...p, s: run[i].s }));
    run = [];
  };
  for (const p of [...line.slice(first), ...line.slice(0, first)]) {
    if (p.kind === 'gate') {
      run.push(p);
      continue;
    }
    close();
    from = p.at;
    out.push(p);
  }
  close();
  let start = 0;
  out.forEach((p, i) => {
    if (roundOf(p.s, length) < roundOf(out[start].s, length)) start = i;
  });
  return [...out.slice(start), ...out.slice(0, start)];
}

/**
 * The wall on one ground; its layings go to `layings`. Laid twice, the second time with the points centred on where the gates
 * came to stand; the second is kept unless its list of reasons is the longer, or it failed. A laying with a side over water
 * is laid again without the slide of the crossing nearest that side, and so on for the next found so; then with none.
 */
function layOn(g: Ground, layings: CourseLaying[]): Course | { readonly why: CourseWhy } {
  const { input } = g;
  const slides = input.crossingSlideCm > 0 ? g.found.map((c, i) => (g.squared.has(i) ? c : slideCrossing(g, c))) : g.found;
  const unheld = g.found.flatMap((_, i) => (slides[i] === null ? [i] : []));
  let best: Uncounted | null = null;
  let at: readonly XY[] = input.streets.map((s) => s.at);
  for (const pass of [0, 1]) {
    const lay = (unslid: readonly number[]): Laid => {
      const crossings = g.found.map((c, i) => (unslid.includes(i) ? c : (slides[i] ?? c)));
      let laid = layOnce(g, crossings, unheld, at, false);
      // `besideLeft` and `drawnIn` cost no wall its course.
      if (!laid.ok && laid.eased) laid = layOnce(g, crossings, unheld, at, true);
      layings.push({ pass, unslid, newtonSteps: laid.steps });
      return laid;
    };
    const unslid: number[] = [];
    let laid = lay([]);
    while (!laid.ok && laid.nearest !== undefined && unslid.length < UNSLID_ONE_BY_ONE && !unslid.includes(laid.nearest)) {
      unslid.push(laid.nearest);
      laid = lay([...unslid].sort((a, b) => a - b));
    }
    if (!laid.ok && laid.nearest !== undefined && unslid.length < g.found.length) {
      const last = lay(g.found.map((_, i) => i));
      if (last.ok) laid = last;
    }
    if (!laid.ok) {
      if (best === null) return { why: laid.why };
      break;
    }
    if (best === null || laid.course.held.length <= best.held.length) best = laid.course;
    at = laid.centres;
  }
  return best === null ? { why: 'few points' } : { ...best, counts: { layings } };
}

/** A wall and the ground it was laid on. */
interface OnGround {
  readonly ground: Ground;
  readonly course: Course;
}

/** What squaring a crossing may cost a wall: the gates left at their old places, and what its gates and crossings turn outward beyond 10 degrees, summed (centidegrees). */
function faultsOf({ held }: Course): { readonly left: number; readonly outward: number } {
  return {
    left: held.filter((h) => h.why === 'missed' || h.why === 'far').length,
    outward: held.reduce((sum, h) => sum + Math.max(0, (h.turnCdeg ?? 0) - 100 * OUTWARD_DEG), 0),
  };
}

/** The wall with crossing `index` squared too: about its chord's middle, or, where that leaves it with more faults, about the point that leaves the fewest; null where none gives a course. */
function squaredBeside(now: OnGround, index: number, layings: CourseLaying[]): OnGround | null {
  const had = faultsOf(now.course);
  let best: { readonly on: OnGround; readonly left: number; readonly outward: number } | null = null;
  for (const [k, about] of TURN_ABOUT.entries()) {
    const ground = groundSquared(now.ground, index, about);
    const course = ground === null ? null : layOn(ground, layings);
    if (ground === null || course === null || 'why' in course) continue;
    const f = faultsOf(course);
    if (best === null || f.left < best.left || (f.left === best.left && f.outward < best.outward)) best = { on: { ground, course }, ...f };
    if (k === 0 && f.left <= had.left && f.outward <= had.outward) break;
  }
  return best === null ? null : best.on;
}

/**
 * The course of a wall (see the module comment): the wall on its edge (`layOn`), and as long as a crossing of it is long (`isLong`), the
 * wall laid once more about the edge with that crossing squared. A long crossing no short way holds for stays and is told (`slant`). An
 * edge that carries no wall is tried once with all the long crossings it has squared.
 */
export function layCourse(input: CourseInput): Course | { readonly why: CourseWhy } {
  const { waters } = input;
  let ground = groundOf(input);
  if (ground === null) return { why: 'few points' };
  const layings: CourseLaying[] = [];
  let course = layOn(ground, layings);
  if ('why' in course) {
    const { why } = course;
    const long = ground.found.flatMap((c, i) => (isLong(waters, c) ? [i] : []));
    if (long.length === 0) return { why };
    for (const index of long) {
      ground = groundSquared(ground, index, TURN_ABOUT[0]);
      if (ground === null) return { why };
    }
    course = layOn(ground, layings);
    if ('why' in course) return { why };
  }
  let now: OnGround = { ground, course };
  const longIn = ({ ground: { squared }, course: { crossings } }: OnGround): number[] => crossings.flatMap((c, i) => (!squared.has(i) && isLong(waters, c) ? [i] : []));
  const stays = new Set<number>();
  for (;;) {
    const index = longIn(now).find((i) => !stays.has(i));
    if (index === undefined) break;
    const next = squaredBeside(now, index, layings);
    if (next === null) stays.add(index);
    else now = next;
  }
  const slants = longIn(now);
  if (slants.length === 0) return now.course;
  return { ...now.course, held: [...now.course.held, ...slants.map((index): CourseHeld => ({ at: 'water', index, why: 'slant' }))] };
}

/** The part of a terrain `heightAt` reads. */
export interface HeightGrid {
  readonly cellCm: number;
  readonly cols: number;
  readonly rows: number;
  readonly originX: number;
  readonly originY: number;
  readonly heightCm: ArrayLike<number>;
}

/**
 * The ground's height in metres at a point: quadratic B-splines over the nine nearest cells, each cell's value standing
 * at its centre. Read between the four nearest cells instead, the height has a kink on every line through the cells'
 * centres, and the wall jumps there when the edge moves by a centimetre.
 */
export function heightAt(terrain: HeightGrid): (p: XY) => number {
  const { cellCm, cols, rows, originX, originY, heightCm } = terrain;
  const axis = (v: number, origin: number, count: number): { c: number; w: readonly [number, number, number] } => {
    const f = Math.max(0, Math.min(count - 1, quot(v - origin, cellCm, 'length', 'terrain cell') - 0.5));
    const c = Math.round(f);
    const d = f - c;
    return { c, w: [0.5 * (0.5 - d) * (0.5 - d), 0.75 - d * d, 0.5 * (0.5 + d) * (0.5 + d)] };
  };
  const clamp = (i: number, count: number): number => Math.max(0, Math.min(count - 1, i));
  return (p) => {
    const x = axis(p.x, originX, cols);
    const y = axis(p.y, originY, rows);
    let h = 0;
    for (let j = 0; j < 3; j += 1) {
      const row = clamp(y.c + j - 1, rows) * cols;
      for (let i = 0; i < 3; i += 1) h += x.w[i] * y.w[j] * heightCm[row + clamp(x.c + i - 1, cols)];
    }
    return h / 100;
  };
}
