// The river's course made fit for its banks (M0-e-02, hardening round S7, Q400; §4.2 S1 (3)): where a bank would bend to
// a point, the course is drawn out until it does not.
//
// A bank stands half the river's width from the course. Where the course bends tighter than that, the two sides of the
// inner bank meet in a corner. `bankPoints` reads the banks a course will have — the points at the half-width to its left
// and right, without those the river itself covers — and names each place where one turns by more than a right angle over
// arms of BANK_ARM_CM. `easeBends` takes these places one by one, in course order: it lays the stretch of course about the
// place anew with a vertex every EASE_STEP_CM and moves each vertex towards the middle of its two neighbours, round after
// round. How far a vertex gives way fades to nothing at both ends of the stretch, so that the eased stretch runs into the
// old course without a corner of its own. More rounds, then longer stretches, are tried until the bank turns by less than
// BANK_EASED_COS asks (else BANK_CLEAR_COS) and the course still `fits`: the caller's test, no touch and no cut past the
// cap. A place that no easing cures stays as it is and is counted. The vertices outside the stretches are never touched, and
// a course without such a place comes back as the same array. What is off the map (`sees`) is not read. File-level: shared
// by path, not part of the package's API (J263 Q1's convention).
import { arcLengths, lengthQuotient, pointAtArc, pointSegDist2, type XY } from './course.js';
import { BANK_ARM_CM, BANK_CLEAR_COS, BANK_EASED_COS, BANK_POINT_COS, EASE_PLACES, EASE_ROUNDS, EASE_SPANS, EASE_STEP_CM } from './params.js';

/** Two places of a course nearer than this (its square, cm²) are one: a place left alone is not tried again. */
const SAME_PLACE2 = 5000 * 5000;
/** How far inside the river a point of its own bank may lie and still count as bank (cm): the roundings' room. */
const COVER_SLACK_CM = 50;

/** A place where a bank turns to a point: the course's arc length beside it, and the cosine of the bank's turn. */
export interface BankPoint {
  arc: number;
  cos: number;
}

/** A stretch of course read at every EASE_STEP_CM: the points, the river's half-width at each and its arc length. */
interface Samples {
  p: XY[];
  half: number[];
  arc: number[];
}

/** The course between two arc lengths, read at every EASE_STEP_CM; the width runs evenly from a vertex to the next. */
function sampled(course: readonly XY[], arcs: Float64Array, widths: readonly number[], from: number, to: number): Samples {
  const out: Samples = { p: [], half: [], arc: [] };
  let i = 0;
  for (let s = from; s <= to; s += EASE_STEP_CM) {
    while (i < arcs.length - 2 && arcs[i + 1] < s) i += 1;
    const len = arcs[i + 1] - arcs[i];
    const t = len >= 1 ? Math.min(1, Math.max(0, lengthQuotient(s - arcs[i], len))) : 0;
    out.p.push({ x: course[i].x + (course[i + 1].x - course[i].x) * t, y: course[i].y + (course[i + 1].y - course[i].y) * t });
    out.half.push((widths[i] + (widths[i + 1] - widths[i]) * t) * 0.5);
    out.arc.push(s);
  }
  return out;
}

/** One bank of a sampled stretch: the points at the half-width on `side` the river does not cover, each with its sample. */
function bankOf(p: readonly XY[], half: readonly number[], side: 1 | -1): { q: XY[]; at: number[] } {
  const q: XY[] = [];
  const at: number[] = [];
  const n = p.length;
  for (let i = 1; i + 1 < n; i += 1) {
    const dx = p[i + 1].x - p[i - 1].x;
    const dy = p[i + 1].y - p[i - 1].y;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) continue;
    const m = { x: p[i].x - lengthQuotient(dy * side * half[i], len), y: p[i].y + lengthQuotient(dx * side * half[i], len) };
    const reach = Math.ceil(lengthQuotient(4 * half[i], EASE_STEP_CM)) + 4;
    let covered = false;
    for (let k = Math.max(0, i - reach); k + 1 < n && k <= i + reach && !covered; k += 1) {
      const c = Math.min(half[k], half[k + 1]) - COVER_SLACK_CM;
      covered = pointSegDist2(m, p[k], p[k + 1]) < c * c;
    }
    if (covered) continue;
    q.push(m);
    at.push(i);
  }
  return { q, at };
}

/** The bank's sharpest turn over arms of BANK_ARM_CM beside the samples `from` … `to`; null when none has a cosine below `bar`. */
function sharpest(bank: { q: XY[]; at: number[] }, from: number, to: number, bar: number): { at: number; cos: number } | null {
  const { q, at } = bank;
  if (q.length < 3) return null;
  const arcs = arcLengths(q);
  const total = arcs[arcs.length - 1];
  let best: { at: number; cos: number } | null = null;
  for (let i = 1; i + 1 < q.length; i += 1) {
    if (at[i] < from || at[i] > to || arcs[i] < BANK_ARM_CM || total - arcs[i] < BANK_ARM_CM) continue;
    // The point itself and, where the bank leaps over a corner that the river covers, the middle of the leap.
    const places = at[i + 1] - at[i] > 1 ? [arcs[i], (arcs[i] + arcs[i + 1]) * 0.5] : [arcs[i]];
    for (const s of places) {
      const v = pointAtArc(q, arcs, s);
      const a = pointAtArc(q, arcs, s - BANK_ARM_CM);
      const b = pointAtArc(q, arcs, s + BANK_ARM_CM);
      const ux = v.x - a.x;
      const uy = v.y - a.y;
      const wx = b.x - v.x;
      const wy = b.y - v.y;
      const l = Math.sqrt((ux * ux + uy * uy) * (wx * wx + wy * wy));
      const cos = l < 1 ? 1 : lengthQuotient(ux * wx + uy * wy, l);
      if (cos < bar && (best === null || cos < best.cos)) best = { at: at[i], cos };
    }
  }
  return best;
}

/**
 * The places where a bank of the river turns to a point — by more than the angle whose cosine is `bar`, a right angle
 * unless told otherwise — in course order: those beside a course point on the map (`sees`), between the arc lengths `from`
 * and `to`. `widths` is the river's full width at each vertex of the course.
 */
export function bankPoints(course: readonly XY[], widths: readonly number[], sees: (p: XY) => boolean, bar = BANK_POINT_COS, from = 0, to = Infinity): BankPoint[] {
  if (course.length < 3) return [];
  const arcs = arcLengths(course);
  const { p, half, arc } = sampled(course, arcs, widths, Math.max(0, from), Math.min(arcs[arcs.length - 1], to));
  const n = p.length;
  const found: BankPoint[] = [];
  let i = 0;
  while (i < n) {
    // The course's own turn first, over arms longer than the bank's by the half-width: where it is under 45 degrees no
    // bank bends to a point.
    const arm = Math.max(2, Math.round(lengthQuotient(half[i] + BANK_ARM_CM, EASE_STEP_CM)));
    const a = p[Math.max(0, i - arm)];
    const b = p[Math.min(n - 1, i + arm)];
    const ux = p[i].x - a.x;
    const uy = p[i].y - a.y;
    const wx = b.x - p[i].x;
    const wy = b.y - p[i].y;
    const dot = ux * wx + uy * wy;
    const slight = dot > 0 && dot * dot > 0.5 * (ux * ux + uy * uy) * (wx * wx + wy * wy);
    if (slight || !sees(p[i])) {
      i += 1;
      continue;
    }
    const lo = Math.max(0, i - 5 * arm);
    const hi = Math.min(n, i + 6 * arm);
    let hit: { at: number; cos: number } | null = null;
    for (const side of [1, -1] as const) {
      const x = sharpest(bankOf(p.slice(lo, hi), half.slice(lo, hi), side), i - lo - 1, i - lo + arm, bar);
      if (x !== null && (hit === null || x.cos < hit.cos)) hit = x;
    }
    if (hit !== null) found.push({ arc: arc[lo + hit.at], cos: hit.cos });
    i += arm;
  }
  return found;
}

/** What an easing did: the course, the river's width at each of its vertices, the places eased and the places left. */
export interface Eased {
  course: XY[];
  widths: number[];
  eased: number;
  left: number;
}

/** The course and its widths with the samples `p` in place of its vertices between the arc lengths `a` and `b` (whole centimetres, no vertex twice). */
function spliced(course: readonly XY[], widths: readonly number[], arcs: Float64Array, a: number, b: number, p: readonly XY[], half: readonly number[]): { course: XY[]; widths: number[] } {
  const out: { course: XY[]; widths: number[] } = { course: [], widths: [] };
  const put = (q: XY, width: number): void => {
    const x = Math.round(q.x);
    const y = Math.round(q.y);
    const last = out.course[out.course.length - 1];
    if (last !== undefined && last.x === x && last.y === y) return;
    out.course.push({ x: x === 0 ? 0 : x, y: y === 0 ? 0 : y });
    out.widths.push(width);
  };
  course.forEach((q, k) => {
    if (arcs[k] < a) put(q, widths[k]);
  });
  p.forEach((q, k) => {
    put(q, Math.round(2 * half[k]));
  });
  course.forEach((q, k) => {
    if (arcs[k] > b) put(q, widths[k]);
  });
  return out;
}

/** The stretch about one place eased (the header), or null when no stretch and no number of rounds cures it and `fits`. */
function easedAt(course: readonly XY[], widths: readonly number[], arcs: Float64Array, place: number, sees: (p: XY) => boolean, fits: (course: readonly XY[]) => boolean): { course: XY[]; widths: number[] } | null {
  const total = arcs[arcs.length - 1];
  const half = sampled(course, arcs, widths, place, place).half[0];
  // Well below the bar first; then, where no easing comes so far, just below it.
  for (const bar of [BANK_EASED_COS, BANK_CLEAR_COS]) {
    for (const arms of EASE_SPANS) {
      const span = 2 * half + arms * BANK_ARM_CM;
      const cut = sampled(course, arcs, widths, Math.max(EASE_STEP_CM, place - span), Math.min(total - EASE_STEP_CM, place + span));
      const m = cut.p.length;
      if (m < 5) break;
      const a = cut.arc[0];
      const b = cut.arc[m - 1];
      // The share of the way to its neighbours' middle a vertex goes in a round: half of it in the middle of the
      // stretch, fading to nothing over the outer quarter at each end.
      const give = cut.p.map((_, k) => {
        const t = Math.min(1, lengthQuotient(Math.min(k, m - 1 - k) * EASE_STEP_CM, 0.5 * span));
        return 0.5 * t * t * t * (3 - 2 * t);
      });
      let p = cut.p;
      let rounds = 0;
      for (const upTo of EASE_ROUNDS) {
        for (; rounds < upTo; rounds += 1) {
          const q = p;
          p = q.map((v, k) => (k === 0 || k === m - 1 ? v : { x: v.x + ((q[k - 1].x + q[k + 1].x) * 0.5 - v.x) * give[k], y: v.y + ((q[k - 1].y + q[k + 1].y) * 0.5 - v.y) * give[k] }));
        }
        const next = spliced(course, widths, arcs, a, b, p, cut.half);
        // The banks beside the stretch, read with as much of the course before and after it as they need.
        const length = arcLengths(next.course)[next.course.length - 1];
        const end = b + half + length - total;
        const about = 6 * (half + BANK_ARM_CM);
        if (bankPoints(next.course, next.widths, sees, bar, a - about, end + about).some((q) => q.arc > a - half && q.arc < end)) continue;
        if (fits(next.course)) return next;
        break;
      }
    }
  }
  return null;
}

/** The course eased at each place where one of its banks would bend to a point (the header); the same arrays when none is eased. */
export function easeBends(course: XY[], widths: number[], sees: (p: XY) => boolean, fits: (course: readonly XY[]) => boolean): Eased {
  const out: Eased = { course, widths, eased: 0, left: 0 };
  const left: XY[] = [];
  for (let tried = 0; tried < EASE_PLACES; tried += 1) {
    const arcs = arcLengths(out.course);
    const place = bankPoints(out.course, out.widths, sees).find((q) => {
      const at = pointAtArc(out.course, arcs, q.arc);
      return !left.some((l) => (l.x - at.x) * (l.x - at.x) + (l.y - at.y) * (l.y - at.y) < SAME_PLACE2);
    });
    if (place === undefined) break;
    const next = easedAt(out.course, out.widths, arcs, place.arc, sees, fits);
    if (next === null) {
      left.push(pointAtArc(out.course, arcs, place.arc));
      continue;
    }
    out.course = next.course;
    out.widths = next.widths;
    out.eased += 1;
  }
  out.left = left.length;
  return out;
}
