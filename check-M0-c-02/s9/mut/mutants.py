# The closing check's targeted mutants of packages/layout/src/enceinte/course.ts (check/M0-c-02-close-s9).
# Each: id, what promise it breaks, the pin the entry names (or the test this checker expects), replacements (old -> new),
# every `old` must occur EXACTLY once in course.ts.
BILINEAR = """  return (p) => {
    const fx = Math.max(0, Math.min(cols - 1, (p.x - originX) / cellCm - 0.5));
    const fy = Math.max(0, Math.min(rows - 1, (p.y - originY) / cellCm - 0.5));
    const i0 = Math.min(cols - 1, Math.floor(fx));
    const j0 = Math.min(rows - 1, Math.floor(fy));
    const i1 = Math.min(cols - 1, i0 + 1);
    const j1 = Math.min(rows - 1, j0 + 1);
    const tx = fx - i0;
    const ty = fy - j0;
    return ((1 - tx) * (1 - ty) * heightCm[j0 * cols + i0] + tx * (1 - ty) * heightCm[j0 * cols + i1] + (1 - tx) * ty * heightCm[j1 * cols + i0] + tx * ty * heightCm[j1 * cols + i1]) / 100;
  };
  const unused = (p: XY): number => {
    const x = axis(p.x, originX, cols);"""

FARTHEST = """let s = a.s + gap * 0.5;
      let farD = -1;
      g.crossed.forEach((p, k) => {
        const rel = roundOf(loop.along[k] - a.s, length);
        if (rel > 1 && rel < gap - 1) {
          const d = footOn(p, a.at, b.at).d2;
          if (d > farD) {
            farD = d;
            s = a.s + rel;
          }
        }
      });"""

GATE_CORNER = """if (anchor !== undefined && anchor.kind === 'gate') {
      const p0 = lat(loop.at(s));
      return { free: false, entry: p0, exit: p0, normal: { x: 0, y: 0 }, inward: 0, gates: 0 };
    }
    if (anchor !== undefined) {
      const c = crossings[anchor.index];"""

M = [
 # ---- the entry's 23 that must die -------------------------------------------------------------------------------
 ('E01', 'the border no law', 'P14 (frame)', [
   ("const framed = (p: XY): boolean => frame === undefined || (inside(frame.ring, p) && distToRing(p, frame.ring) >= frame.clearanceCm);",
    "const framed = (_p: XY): boolean => frame === undefined || true;")]),
 ('E02', "the gate's slide left out", 'P3', [
   ("if (best !== null && far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)) return lat(best);",
    "if (best !== null && far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)) return old;")]),
 ('E03', "the crossing's slide left out", 'P4', [
   ("const slides = input.crossingSlideCm > 0 ? g.found.map((c) => slideCrossing(g, c)) : g.found;",
    "const slides: (WaterCrossing | null)[] = [...g.found]; void slideCrossing;")]),
 ('E04', 'the gate kept as a corner of the shape', 'P3', [
   ("const isGate = (i: number): boolean => slots[i].anchor?.kind === 'gate';", "const isGate = (_i: number): boolean => false;"),
   ("if (anchor !== undefined) {\n      const c = crossings[anchor.index];", GATE_CORNER),
   ("gates[anchor.index] = gateOf(i, anchor.index);", "gates[anchor.index] = lat(loop.at(s)); void gateOf;")]),
 ('E05', 'the point between gate and crossing kept', 'P5', [
   ("if (a.kind !== b.kind && gap <= besideGate + GATE_BANK_CM) return;",
    "if (a.kind !== b.kind && gap <= besideGate + GATE_BANK_CM) {\n      slots.push({ s: a.s1 + gap * 0.5 });\n      return;\n    }")]),
 ('E06', 'no Newton step', 'P6 (flat 1, relief-60 1 and 42)', [
   ("while (steps < NEWTON_STEPS) {", "while (steps < 0 * NEWTON_STEPS) {")]),
 ('E07', 'the whole cost counting the turns three times', 'P6 (river 9, relief-60 5 and 156, coarse 242)', [
   ("for (let q = 0; q < n; q += 1) c += departure(x[q]) + sideCost(q) + bend(q);", "for (let q = 0; q < n; q += 1) c += near(q);")]),
 ('E08', 'heights between four cells', 'P13', [
   ("  return (p) => {\n    const x = axis(p.x, originX, cols);", BILINEAR)]),
 ('E09', "the height's gain without its cap", 'P2', [
   ("return -(gain > 0 ? (gain * heightCapM) / (heightCapM + gain) : gain) * width[q];", "return -gain * width[q];")]),
 ('E10', 'the second laying without slide left out', 'P7', [
   ("while (!laid.ok && laid.nearest !== undefined && unslid.length < UNSLID_ONE_BY_ONE && !unslid.includes(laid.nearest)) {",
    "while (!laid.ok && laid.nearest !== undefined && unslid.length < 0 * UNSLID_ONE_BY_ONE && !unslid.includes(laid.nearest)) {"),
   ("if (!laid.ok && laid.nearest !== undefined && unslid.length < g.found.length) {",
    "if (!laid.ok && laid.nearest !== undefined && unslid.length < 0 * g.found.length) {")]),
 ('E11', "the turn's price left out", 'P2', [
   ("return turnWeight * ((t / 30) * (t / 30) + over * over);", "return 0 * turnWeight * ((t / 30) * (t / 30) + over * over);")]),
 ('E12', "the gates in the edge's order", 'P11', [
   ("line = inSideOrder(line, length);", "void inSideOrder;")]),
 ('E13', 'the last reading left out', 'P12', [
   ("gates.forEach((p, i) => read('gate', i, p, p));\n  crossings.forEach((c, i) => read('water', i, c.entry, c.exit));", "void read;")]),
 ('E14', 'a long side left', 'P6 (relief-3000 7 and river 9)', [
   ("if (isChord(a, b) || l <= LONG_SIDE * spacing) return [a];", "if (isChord(a, b) || l <= 1e9 * LONG_SIDE * spacing) return [a];")]),
 ('E15', "the slide's steps not held lawful", 'P6 (coarse 242 a why; relief-60 1 moves 71 cm)', [
   ("if (price < best - 1e-6 && lawful(u + du, v + dv)) {", "if (price < best - 1e-6) {")]),
 ('E16', 'the dry straight beyond a slid end not asked', 'P6 (relief-60 156, 21.5 m)', [
   ("return holds(a, b) && !(dryBefore && water.over(a, before)) && !(dryAfter && water.over(b, after));", "return holds(a, b);")]),
 ('E17', 'a side halved at the farthest vertex', 'P6 (coarse 242, 28.9 m)', [
   ("const s = a.s + gap * 0.5;", FARTHEST)]),
 ('E18', 'the 50 cm of clearance left out', 'P7', [
   ("if (wet.over(a, b) || besideWet(a, b)) c += BREACH_COST;", "if (wet.over(a, b)) c += BREACH_COST;\n    void besideWet;")]),
 ('E19', 'the slide given up only at all crossings at once', 'P9/P12 (coarse 197 a why)', [
   ("const UNSLID_ONE_BY_ONE = 4;", "const UNSLID_ONE_BY_ONE = 0;")]),
 ('E20', 'the points beside a gate at 70 m', "P12 (relief-60 42's gate 3 turns 10.3 degrees)", [
   ("const GATE_SPACING = 1.1;", "const GATE_SPACING = 1;")]),
 ('E21', 'the missed gate centred on its old place', "P12 and P15 (relief-3000 8's gate 6)", [
   ("for (const index of missed) {", "for (const index of missed.slice(0, 0)) {")]),
 ('E22', '80 m in place of 120', "P12 and P15 (relief-3000 8's gate 6)", [
   ("const GATE_REACH_BANDS = 3;", "const GATE_REACH_BANDS = 2;")]),
 ('E23', "the shore's corner not taken", 'P14 (shore corners)', [
   ("if (d < far && stands(lat(q))) {", "if (d < 0 * far && stands(lat(q))) {")]),
 # ---- this checker's own, each at a sentence of LINE 1 ------------------------------------------------------------
 ('O01', 'a point beside a gate goes inward as far as any other (15 m beside a gate)', 'P1b (-1510)', [
   ("const BESIDE_GATE_CM = 1500;", "const BESIDE_GATE_CM = 3800;")]),
 ('O03', 'the second laying kept though its list of reasons is the longer', "'the second laying is not kept ...'", [
   ("if (best === null || laid.course.held.length <= best.held.length) best = laid.course;", "if (best === null || laid.course.held.length <= 1e9) best = laid.course;")]),
 ('O05', 'crossings of a way within 1 m of each other counted each', '?', [
   ("if (!seen.some((z) => dist(z, p) < 100)) seen.push(p);", "if (!seen.some((z) => dist(z, p) < 0)) seen.push(p);")]),
 ('O06', 'a core left outside the wall is no breach', "'over the core' (first case)", [
   (" || core.some((c) => c.length > 0 && !inside(out, c[0]))) return no('over the core', steps);", ") return no('over the core', steps);")]),
 ('O07', "the push of a crossing's neighbours left out", "'a crossing whose neighbours are drawn inward ...'", [
   ("const PUSH_STEPS = 60;", "const PUSH_STEPS = 0;")]),
 ('O08', 'a Newton step taken though the whole smooth cost rises', 'P6?', [
   ("if (whole() <= cost) {", "if (whole() <= cost + 1e18) {")]),
 ('O09', 'no point put back and held after a Newton step', '?', [
   ("if (!g.barred(p) && g.within(p, g.limit) && breachesAt(q) <= before[i] + 1) return;", "if (before[i] < 1e18) return;")]),
 ('O10', 'the price of standing off the edge left out', 'P1b (17 m)', [
   ("const departure = (o: number): number => departureWeight * (o * bandInverse) * (o * bandInverse);", "const departure = (o: number): number => 0 * departureWeight * (o * bandInverse) * (o * bandInverse);")]),
 ('O11', "a slid end's frame not asked", "'a slid crossing keeps the clearance too'", [
   ("const kept = (a: XY, b: XY): boolean => g.inBand(a, b) && (!framedEntry || g.framed(a)) && (!framedExit || g.framed(b));", "const kept = (a: XY, b: XY): boolean => g.inBand(a, b) || (framedEntry && framedExit && false);")]),
 ('O12', "the slid chord's band not asked", "'a wide river ...'", [
   ("const kept = (a: XY, b: XY): boolean => g.inBand(a, b) && (!framedEntry || g.framed(a)) && (!framedExit || g.framed(b));", "const kept = (a: XY, b: XY): boolean => (!framedEntry || g.framed(a)) && (!framedExit || g.framed(b));")]),
 ('O13', "a crossing's place on the edge follows its slid ends", 'P6 places (relief-60 1 and 42)', [
   ("const anchors: Anchor[] = g.found.map((c, index) => {", "const anchors: Anchor[] = crossings.map((c, index) => {")]),
 ('O14', 'the slide stopped on its 2 m grid', 'P6 places (relief-60 156, coarse 242)', [
   ("const SLIDE_STEPS_CM = [100, 30, 10, 3] as const;", "const SLIDE_STEPS_CM: readonly number[] = [];")]),
 ('O15', 'a gate put where its street cuts the side beyond the band', "'a gate whose street cuts its side beyond the band ...'", [
   ("if (best !== null && far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)) return lat(best);", "if (best !== null && far <= GATE_REACH_BANDS * bandCm) return lat(best);")]),
 ('O17', 'a crossing laid without its slide for a wet side IS in the list of reasons', 'P12 (relief-60 42: held empty)', [
   ("(unslid.includes(i) ? c : (slides[i] ?? c))), unheld, at);", "(unslid.includes(i) ? c : (slides[i] ?? c))), [...unheld, ...unslid], at);")]),
 ('O18', 'one start of the slide, not six', "'a crossing whose cheapest chord cannot be cleared takes the next'", [
   ("const SLIDE_STARTS = 6;", "const SLIDE_STARTS = 1;")]),
 ('O19', 'a side that misses its street (or crosses a way) not priced', "'a street that ends just outside the edge ...'", [
   ("let c = crossingsOf(a, b) === corners[q].gates ? 0 : BREACH_COST;", "let c = crossingsOf(a, b) === corners[q].gates ? 0 : 0 * BREACH_COST;")]),
 ('O24', 'a gate anywhere on its side, not between 2 and 98 %', '?', [
   ("if (x === null || x.u < 0.02 || x.u > 0.98) continue;", "if (x === null || x.u < 0 || x.u > 1) continue;")]),
 ('O25', "a crossing's outward turn not priced in the pull", "? (P4 / the push)", [
   ("return 4 * turnWeight * over * over;", "return 0 * turnWeight * over * over;")]),
 ('O26', 'the dynamic programme opened once, not again opposite', 'P6?', [
   ("for (const start of [0, n >> 1]) {", "for (const start of [0]) {")]),
 ('O30', 'a moved point may stand against the core (2 m)', "'over the core' (62200)", [
   ("const CORE_CLEAR_CM = 200;", "const CORE_CLEAR_CM = 0;")]),
 ('O32', 'no side halved', "? ('a pond across the edge', P7)", [
   ("const HALVING_ROUNDS = 10;", "const HALVING_ROUNDS = 0;")]),
 ('O33', 'the dry straight asked even where the crossing as found does not pass it', '?', [
   ("return holds(a, b) && !(dryBefore && water.over(a, before)) && !(dryAfter && water.over(b, after));", "return holds(a, b) && !water.over(a, before) && !water.over(b, after);")]),
]
