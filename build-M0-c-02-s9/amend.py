F='/home/user/maps-architecture/plat/packages/layout/src/enceinte/course.ts'
s=open(F).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r('''// * The points stand at most `pointSpacingCm` apart along the edge, straight between them, one spacing on each side of
//   every anchor (a gate, a water crossing). Two anchors nearer than two spacings share the points between them: one
//   midway where they stand more than a spacing apart, none where they are nearer.
''','''// * The points stand at most `pointSpacingCm` apart along the edge, straight between them, with one on each side of every
//   anchor: a spacing from a water crossing, 1.1 spacings from a gate, for a gate's turn is read over 70 m arms and the
//   next point is where the wall bends. Anchors too near for both points share one, or none (`slotsOf`).
''')
r('''// * A crossing is one straight chord whose ends slide along their banks, each at most `crossingSlideCm`, to the shortest.
''','''// * A crossing is one straight chord whose ends slide along their banks, each at most `crossingSlideCm`, to the shortest,
//   every step of the slide lawful. Its place on the edge stays `crossWater`'s, wherever its ends slide.
''')
r('''// * Afterwards the laws: a side out of the band, over water or through the core is halved at the edge's own farthest
//   vertex, a long side is cut in equal parts, and every gate and crossing is read over 70 m arms on the finished line. A
//   line that still breaks a law is not returned; `why` says which.
//
''','''// * Afterwards the laws: a side out of the band, over water or through the core is halved at the middle of its stretch of
//   the edge, a long side is cut in equal parts, and every gate and crossing is read over 70 m arms on the finished line. A
//   line that still breaks a law is not returned; `why` says which.
//
// Lengths along the edge, normals and places are read on the ring `crossWater` gives back; the band alone is measured from
// the edge as it came.
//
''')
r('''  readonly near: VerticesIn;
''','''  readonly near: VerticesIn;
  /** The map's border, and how far inside it every moved point stands (cm); none: no border is read. */
  readonly frame?: { readonly ring: readonly XY[]; readonly clearanceCm: number };
''')
r('''/**
 * A gate or a crossing left as it was, or one that turns outward on the finished line. `missed`: the street does not cut
 * its straight side clear of the side's ends and of water; `far`: it does so too far from the gate's old place or
 * outside the band; `unslid`: no slide of the crossing holds, or the slid course lay over water; `outward`: a turn above
 * 10 degrees over 70 m arms, `turnCdeg` its angle.
 */
''','''/**
 * A gate or a crossing left as it was, or one that turns outward on the finished line; one entry each. `missed`: the
 * street does not cut its straight side clear of the side's ends and of water; `far`: it does so too far from the gate's
 * old place or outside the band; `unslid`: no pair of the crossing's ends holds; `outward`: none of these, but a turn above
 * 10 degrees over 70 m arms. `turnCdeg` is that turn's angle, on whichever entry turns so.
 */
''')
r('''/** One laying: the pass it belongs to, whether its crossings were slid, and its Newton steps. */
export interface CourseLaying {
  readonly pass: number;
  readonly slid: boolean;
''','''/** One laying: the pass it belongs to, the crossings it left unslid because a side lay over water, its Newton steps. */
export interface CourseLaying {
  readonly pass: number;
  readonly unslid: readonly number[];
''')
r('''/** The pull keeps this far''','''/** The points beside a gate stand so many spacings from it, a little over the arm: there the wall bends. */
const GATE_SPACING = 1.1;
/** Twice the 12 m no point may come near a bank point: a gate nearer a crossing than its spacing and this has no point there (cm). */
const GATE_BANK_CM = 2400;
/** The pull keeps this far''')
r('''/** No moved point stands nearer the core''','''/** Two parallels so far beside a side are read against the water and the core as the side is (cm): on the line itself a rounding would decide. */
const WATER_CLEAR_CM = 50;
/** No moved point stands nearer the core''')
r('''const GATE_CLEAR_CM = 54;
''','''const GATE_CLEAR_CM = 54;
/** A gate moves at most so many bands from its old place: a street that meets the wall at 20 degrees crosses it 117 m farther along. */
const GATE_REACH_BANDS = 3;
''')
r('''/** The slide: its grid and its descent's steps (cm), the rounds at each, the price of a metre, the pairs tried. */
''','''/**
 * The slide: its grid and its descent's steps (cm), the rounds at each, the price of a metre; the starts, how far apart
 * they stand along a bank (cm), the pairs asked for them; how near a corner of the shore an end takes the corner (cm).
 */
''')
r('''const SLIDE_ROUNDS = 20;
const SLIDE_PRICE = 0.1;
const SLIDE_TRIES = 60;
''','''const SLIDE_ROUNDS = 40;
const SLIDE_PRICE = 0.1;
const SLIDE_STARTS = 6;
const SLIDE_START_GAP_CM = 600;
const SLIDE_TRIES = 400;
const SHORE_CORNER_CM = 50;
/** So many crossings are laid without their slide one by one for sides over water, then all of them at once. */
const UNSLID_ONE_BY_ONE = 4;
''')
r('''/** The laws' repair: its rounds, the shortest stretch of the edge halved, the least departure that names a vertex (cm). */
const HALVING_ROUNDS = 10;
const HALVING_MIN_CM = 150;
const HALVING_FAR_CM = 2;
''','''/** The laws' repair: its rounds, the shortest stretch of the edge halved (cm). */
const HALVING_ROUNDS = 10;
const HALVING_MIN_CM = 150;
''')
r('''  /** Is p in water, or within 2 m of the core? */
''','''  /** Is p in water, within 2 m of the core, or outside the frame or nearer to it than its clearance? */
''')
r('''  const barred = (p: XY): boolean => input.waters.some((w) => inside(w.ring, p)) || input.core.some((c) => inside(c, p) || distToRing(p, c) < CORE_CLEAR_CM);
''','''  const { frame } = input;
  const barred = (p: XY): boolean =>
    input.waters.some((w) => inside(w.ring, p)) ||
    input.core.some((c) => inside(c, p) || distToRing(p, c) < CORE_CLEAR_CM) ||
    (frame !== undefined && (!inside(frame.ring, p) || distToRing(p, frame.ring) < frame.clearanceCm));
''')
# the slide
a=s.index('/**\n * A crossing with its two ends slid along'); b=s.index('/** A gate or a crossing on the crossed edge')
s=s[:a]+'''/**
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
  // The whole chord keeps the band, not its ends alone: across a wide river it runs far inside a round edge.
  const holds = (a: XY, b: XY): boolean => g.inBand(a, b) && chordInWater(w, a, b);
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
    if (s.clear && g.inBand(s.entry, s.exit)) return { ...c, entry: s.entry, exit: s.exit, chord: true, clear: true, course: [s.entry, s.exit] };
  }
  return null;
}

'''+s[b:]
# slots
a=s.index("/** The anchors and the free points between them, in the edge's order. */"); b=s.index('/** A corner of the shape: a free point')
s=s[:a]+'''/**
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

'''+s[b:]
# wet parallels
r('''    if (wet.over(a, b)) c += BREACH_COST;
    return c;
''','''    if (wet.over(a, b) || besideWet(a, b)) c += BREACH_COST;
    return c;
''')
r('''  const breaches = (q: number, a: XY, b: XY): number => {
''','''  const bankPoints = new Set(chords.flatMap((c) => c.map(keyOf)));
  /** Do the two parallels of ab lie over water or the core? Not asked where the side stands on a bank. */
  const besideWet = (a: XY, b: XY): boolean => {
    const l = dist(a, b);
    if (l < 1 || bankPoints.has(keyOf(a)) || bankPoints.has(keyOf(b))) return false;
    const nx = quot(WATER_CLEAR_CM * (b.y - a.y), l, 'length', 'course clearance');
    const ny = -quot(WATER_CLEAR_CM * (b.x - a.x), l, 'length', 'course clearance');
    return [1, -1].some((o) => wet.over({ x: a.x + o * nx, y: a.y + o * ny }, { x: b.x + o * nx, y: b.y + o * ny }));
  };
  const breaches = (q: number, a: XY, b: XY): number => {
''')
# layOnce
r('''/** What one laying gives: a course without its counts, or why it is none; and its Newton steps. */
type Uncounted = Omit<Course, 'counts'>;
type Laid = { readonly ok: true; readonly course: Uncounted; readonly steps: number } | { readonly ok: false; readonly why: CourseWhy; readonly steps: number };

/** One laying, its points centred on `at`, the gates' places; `unslid`: the crossings left as they were found. */
''','''/**
 * What one laying gives: a course without its counts, and where the next laying's points are centred, a place a street; or
 * why it is none, and the crossing nearest the side that lies over water; and its Newton steps.
 */
type Uncounted = Omit<Course, 'counts'>;
type Laid =
  | { readonly ok: true; readonly course: Uncounted; readonly centres: readonly XY[]; readonly steps: number }
  | { readonly ok: false; readonly why: CourseWhy; readonly nearest?: number; readonly steps: number };

/** One laying, its points centred on `at`, a place a street; `unslid`: the crossings that no slide holds for. */
''')
r('''    const top = Math.max(0, bandCm - BAND_SLACK_CM);
    return { free: true,''','''    const top = Math.max(0, bandCm - BAND_SLACK_CM);
    return { free: true,''')
r('''  const gates: LatticePoint[] = streets.map((s) => s.at);
''','''  const gates: LatticePoint[] = streets.map((s) => s.at);
  const missed: number[] = [];
''')
r('far <= 2 * bandCm','far <= GATE_REACH_BANDS * bandCm')
r('''    held.push({ at: 'gate', index, why: best === null ? 'missed' : 'far' });
    return old;
''','''    held.push({ at: 'gate', index, why: best === null ? 'missed' : 'far' });
    missed.push(index);
    return old;
''')
r('''  line = inSideOrder(line);
''','''  line = inSideOrder(line, length);
''')
a=s.index("  // A side that breaks a law is halved at the edge's own farthest vertex between its ends."); b=s.index("  // The points stand a spacing apart on the edge, and move:")
s=s[:a]+'''  // A side that breaks a law is halved at the middle of its stretch of the edge. By length, not at the edge's farthest
  // vertex: of two corners equally far a centimetre would choose.
  for (let round = 0; round < HALVING_ROUNDS; round += 1) {
    const next = line.flatMap((a, i) => {
      const b = line[i + 1 === line.length ? 0 : i + 1];
      const gap = roundOf(b.s - a.s, length);
      if (isChord(a.at, b.at) || gap < HALVING_MIN_CM || (g.inBand(a.at, b.at) && !water.over(a.at, b.at) && !cutsCore(a.at, b.at))) return [a];
      const s = a.s + gap * 0.5;
      return [a, { at: lat(loop.at(s)), s, gate: false }];
    });
    if (next.length === line.length) break;
    line = next;
  }
'''+s[b:]
r('''  const each = (bad: (a: XY, b: XY) => boolean): boolean => out.some((a, i) => bad(a, out[i + 1 === out.length ? 0 : i + 1]));
  if (each((a, b) => !isChord(a, b) && water.over(a, b))) return no('over water', steps);
  if (each(cutsCore)) return no('over the core', steps);
  if (each((a, b) => !g.inBand(a, b))) return no('out of the band', steps);
''','''  const after = (i: number): XY => out[i + 1 === out.length ? 0 : i + 1];
  const over = out.findIndex((a, i) => !isChord(a, after(i)) && water.over(a, after(i)));
  if (over >= 0) {
    const gaps = crossings.map((c) => segD2(out[over], after(over), c.entry, c.exit));
    return { ok: false, why: 'over water', ...(gaps.length === 0 ? {} : { nearest: gaps.indexOf(Math.min(...gaps)) }), steps };
  }
  if (out.some((a, i) => cutsCore(a, after(i)))) return no('over the core', steps);
  if (out.some((a, i) => !g.inBand(a, after(i)))) return no('out of the band', steps);
''')
r('''    if (t > OUTWARD_DEG) held.push({ at: kind, index, why: 'outward', turnCdeg: Math.round(t * 100) });
  };
''','''    if (t <= OUTWARD_DEG) return;
    const turnCdeg = Math.round(t * 100);
    const told = held.findIndex((h) => h.at === kind && h.index === index);
    if (told < 0) held.push({ at: kind, index, why: 'outward', turnCdeg });
    else held[told] = { ...held[told], turnCdeg };
  };
''')
r('''  return { ok: true, course: { line: out, gates, crossings: [...crossings], held }, steps };
}
''','''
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
  return { ok: true, course: { line: out, gates, crossings: [...crossings], held }, centres, steps };
}
''')
r('''/**
 * Gates that share a straight side in the order they have on it: two streets may have changed places between the edge
 * and the side, and the line would run back on itself. The places along the edge keep their order.
 */
function inSideOrder(line: readonly Stop[]): Stop[] {
''','''/**
 * The line from the stop nearest after the edge's first point, the gates that share a straight side in the order they have
 * on it: two streets may have changed places between the edge and the side, and the line would run back on itself. The
 * places along the edge keep their order.
 */
function inSideOrder(line: readonly Stop[], length: number): Stop[] {
''')
r('''  close();
  return out;
}

/**
 * The course of a wall (see the module comment). Laid twice, the second time with the points centred on where the gates
 * came to stand; the second is kept unless it leaves more gates in place or fails. A laying whose line lies over water is
 * laid once more with no crossing slid.
 */
''','''  close();
  let start = 0;
  out.forEach((p, i) => {
    if (roundOf(p.s, length) < roundOf(out[start].s, length)) start = i;
  });
  return [...out.slice(start), ...out.slice(0, start)];
}

/**
 * The course of a wall (see the module comment). Laid twice, the second time with the points centred on where the gates
 * came to stand; the second is kept unless its list of reasons is the longer, or it failed. A laying with a side over water
 * is laid again without the slide of the crossing nearest that side, and so on for the next found so; then with none.
 */
''')
a=s.index("  const all = g.found.map((_, i) => i);"); b=s.index("  return best === null ? { why: 'few points' }")
s=s[:a]+'''  const slides = input.crossingSlideCm > 0 ? g.found.map((c) => slideCrossing(g, c)) : g.found;
  const unheld = g.found.flatMap((_, i) => (slides[i] === null ? [i] : []));
  const layings: CourseLaying[] = [];
  let best: Uncounted | null = null;
  let at: readonly XY[] = input.streets.map((s) => s.at);
  for (const pass of [0, 1]) {
    const lay = (unslid: readonly number[]): Laid => {
      const laid = layOnce(g, g.found.map((c, i) => (unslid.includes(i) ? c : (slides[i] ?? c))), unheld, at);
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
'''+s[b:]
r("segmentsCross, selfTouches, sideDeparture }","segD2, segmentsCross, selfTouches, sideDeparture }")
open(F,'w').write(s)
