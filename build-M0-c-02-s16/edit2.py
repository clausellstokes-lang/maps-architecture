R='/home/user/maps-architecture/plat/packages/layout/src/enceinte/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('trace.ts',[
("gatePins, core, ring0, banks, band, cells, barred, wet) :","gatePins, core, ring0, crossed.shores, band, cells, barred, wet) :"),
("ring0: readonly LatticePoint[], banks: readonly (readonly XY[])[], band: number, cells: WallCells, barred: readonly Polygon[], wet","ring0: readonly LatticePoint[], shores: readonly (readonly XY[])[], band: number, cells: WallCells, barred: readonly Polygon[], wet"),
("  const rungs: WallRung[] = [];\n","  const rungs: WallRung[] = [];\n  const banks = shores.map(thereAndBack);\n"),
])
sub('course.ts',[
("import { area2, bandLimit, crossParams, dist, distToRing, footOn, inside, lat, openRing, segD2, segmentsCross, selfTouches, sideDeparture } from","import { area2, bandLimit, crossParams, dist, distToRing, footOn, inside, lat, openRing, segD2, segmentsCross, selfTouches, sideDeparture, thereAndBack } from"),
("""//   between its two neighbours.
""","""//   between its two neighbours, and again whenever the laws set a point on that side.
"""),
("""// * Afterwards the laws: a side out of the band, over water or through the core is halved at the middle of its stretch of
//   the edge, a long side is cut in equal parts, and every gate and crossing is read over 70 m arms on the finished line. A
//   line that still breaks a law is not returned; `why` says which.
//
// Lengths along the edge, normals and places are read on the ring `crossWater` gives back; the band alone is measured from
// the edge as it came.
""","""// * Afterwards the laws: a side out of the band, over water or through the core takes a point of the edge at the middle of
//   its stretch, or farther from a gate where it ends at one; a short stretch takes the edge's own corners, for along a
//   shore no chord does. A long side is cut in equal parts, and every gate and crossing is read over 70 m arms on the
//   finished line. A line that still breaks a law is not returned; `why` says which.
//
// Lengths along the edge, normals and places are read on the ring `crossWater` gives back; the band alone is measured from
// the edge as it came, or, where the edge runs in a water and comes back to the bank it left, from that stretch of bank.
"""),
("""  readonly crossings: WaterCrossing[];
  readonly held: CourseHeld[];
""","""  readonly crossings: WaterCrossing[];
  /** The stretches of bank that stand for the edge in the band, one open line each (`crossWater`'s; C-0700). */
  readonly shores: readonly (readonly LatticePoint[])[];
  readonly held: CourseHeld[];
"""),
("""/** The laws' repair: its rounds, the shortest stretch of the edge halved (cm). */
const HALVING_ROUNDS = 10;
const HALVING_MIN_CM = 150;
""","""/** The laws' repair: its rounds, the shortest stretch of the edge halved (cm). */
const HALVING_ROUNDS = 10;
const HALVING_MIN_CM = 150;
/**
 * A side that breaks a law over a stretch no longer than this takes the edge's own corners there (cm): where the edge
 * follows a shore no chord of a short curved stretch keeps off the water. 1 000 to 8 000 give the same nine walls.
 */
const CORNER_STRETCH_CM = 2000;
/** A corner this near an end of the stretch is not taken, and one this near the place of a cut is the cut (cm): two points nearer than `TOUCH_CM` touch. */
const CORNER_CLEAR_CM = 100;
"""),
("""  /** The standing ways' segments near the edge. */""","""  /** The banks that stand for the edge in the band, as `crossWater` gave them. */
  readonly shores: readonly (readonly LatticePoint[])[];
  /** The standing ways' segments near the edge. */"""),
("""  /** Does the side ab keep the band? `sideDeparture`""","""  /** Does the side ab keep the band of the edge, or the whole of it that of one bank in `shores`? `sideDeparture`"""),
("""  const inBand = (a: XY, b: XY): boolean => sideDeparture(a, b, edge, limit) <= limit;
  return { input, crossed: made.ring, loop: loopOf(made.ring), limit, found: made.crossings, segments,""","""  // A river as wide as the band would leave the town's own bank out of it, and the wall can stand nowhere else.
  const lines = [edge, ...made.shores.map(thereAndBack)];
  const inBand = (a: XY, b: XY): boolean => lines.some((l) => sideDeparture(a, b, l, limit) <= limit);
  return { input, crossed: made.ring, loop: loopOf(made.ring), limit, found: made.crossings, shores: made.shores, segments,"""),
("""/** A point of the line as it is put together, with its place along the crossed edge. */
interface Stop {
  readonly at: LatticePoint;
  readonly s: number;
  readonly gate: boolean;
}
""","""/** A point of the line as it is put together, with its place along the crossed edge. */
interface Stop {
  readonly at: LatticePoint;
  readonly s: number;
  /** A crossing's end or a free point (the stops of the shape), a street's gate, or a point the laws' repair set. */
  readonly kind: 'shape' | 'gate' | 'set';
  /** A gate's street. */
  readonly street?: number;
}
"""),
("""  const missed: number[] = [];
  /** The place where""","""  /** The gates that keep their old place, by street, and why: `held` takes what is left of it once the laws are kept. */
  const unplaced = new Map<number, 'missed' | 'far'>();
  /** The place where"""),
("""  const gateOf = (i: number, index: number): LatticePoint => {
    const { at: old, line } = streets[index];
    const a = seen(beside(i, -1), -1);
    const b = seen(beside(i, 1), 1);
    let best: XY | null = null;
    let far = Infinity;
    if (a !== null && b !== null) {
      for (let j = 0; j + 1 < line.length; j += 1) {
        const x = crossParams(line[j], line[j + 1], a, b);
        if (x === null || x.u < 0.02 || x.u > 0.98) continue;
        const p = between(line[j], line[j + 1], x.t);
        const d = dist(p, old);
        if (d >= far || waters.some((w) => inside(w.ring, p) || distToRing(p, w.ring) < GATE_CLEAR_CM)) continue;
        far = d;
        best = p;
      }
    }
    if (best !== null && far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)) return lat(best);
    held.push({ at: 'gate', index, why: best === null ? 'missed' : 'far' });
    missed.push(index);
    return old;
  };
""","""  /**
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
"""),
("line.push({ at: lat(placed.get(i) as XY), s, gate: false });","line.push({ at: lat(placed.get(i) as XY), s, kind: 'shape' });"),
("line.push({ at: c.entry, s: anchor.s0, gate: false }, { at: c.exit, s: anchor.s1, gate: false });","line.push({ at: c.entry, s: anchor.s0, kind: 'shape' }, { at: c.exit, s: anchor.s1, kind: 'shape' });"),
("""      gates[anchor.index] = gateOf(i, anchor.index);
      line.push({ at: gates[anchor.index], s, gate: true });
""","""      const a = seen(beside(i, -1), -1);
      const b = seen(beside(i, 1), 1);
      putGate(anchor.index, a === null || b === null ? [] : [a, b], true);
      line.push({ at: gates[anchor.index], s, kind: 'gate', street: anchor.index });
"""),
("""  // A side that breaks a law is halved at the middle of its stretch of the edge. By length, not at the edge's farthest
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
""","""  const stretchOf = (stops: readonly Stop[], i: number): number => roundOf(stops[i + 1 === stops.length ? 0 : i + 1].s - stops[i].s, length);
  /** The sides that take a point in this round, each by its first stop's index. */
  const cutSides = (stops: readonly Stop[]): Set<number> => {
    const n = stops.length;
    const cut = new Set<number>();
    stops.forEach((a, i) => {
      const b = stops[(i + 1) % n];
      if (isChord(a.at, b.at) || stretchOf(stops, i) < HALVING_MIN_CM || (g.inBand(a.at, b.at) && !water.over(a.at, b.at) && !cutsCore(a.at, b.at))) return;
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
  /** The points a side takes: the edge's corners on a short stretch, else one at `cutAt`, a corner of the edge close by in its place. */
  const pointsOf = (a: Stop, b: Stop, gap: number): Stop[] => {
    const corners: { p: LatticePoint; s: number; go: number }[] = [];
    g.crossed.forEach((p, j) => {
      const go = roundOf(loop.along[j] - a.s, length);
      if (go > CORNER_CLEAR_CM && go < gap - CORNER_CLEAR_CM) corners.push({ p, s: loop.along[j], go });
    });
    corners.sort((p, q) => p.go - q.go);
    if (gap <= CORNER_STRETCH_CM && corners.length > 0) return corners.map(({ p, s }) => ({ at: p, s, kind: 'set' }));
    const go = cutAt(a, b, gap);
    const near = corners.find((q) => Math.abs(q.go - go) <= CORNER_CLEAR_CM);
    if (near !== undefined) return [{ at: near.p, s: near.s, kind: 'set' }];
    const s = a.s + go;
    return [{ at: lat(loop.at(s)), s, kind: 'set' }];
  };
  /**
   * The gates put again: from each stop of the shape to the next, where a gate and a set point lie between them, every gate
   * there goes on the straight sides that run from the one over the set points to the other. A gate that finds its cut has
   * its share of the side as its place along the edge; one at its old place keeps the place it has, and the side that lies
   * there. On a side the gates stand in the side's order and take their places in that order. Where one was put again the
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
      const go = (s: number): number => roundOf(s - run[0].s, length);
      const put = onEdge.map((p) => {
        const street = p.street as number;
        const cut = putGate(street, bends.map((q) => q.at), false);
        const side = cut === null ? bends.slice(1, -1).filter((q) => go(q.s) <= go(p.s)).length : cut.side;
        const a = bends[side];
        const s = cut === null ? p.s : a.s + cut.share * roundOf(bends[side + 1].s - a.s, length);
        return { side, off: dist(gates[street], a.at), stop: { ...p, at: gates[street], s } };
      });
      bends.slice(0, -1).forEach((a, side) => {
        const on = put.filter((q) => q.side === side).sort((p, q) => p.off - q.off);
        const places = on.map((q) => q.stop.s).sort((p, q) => roundOf(p - a.s, length) - roundOf(q - a.s, length));
        out.push(a, ...on.map((q, j) => ({ ...q.stop, s: places[j] })));
      });
    }
    return again ? out : stops;
  };
  for (let round = 0; round < HALVING_ROUNDS; round += 1) {
    const cut = cutSides(line);
    if (cut.size === 0) break;
    line = putAgain(line.flatMap((a, i) => (cut.has(i) ? [a, ...pointsOf(a, line[i + 1 === line.length ? 0 : i + 1], stretchOf(line, i))] : [a])));
  }
  // The gates left at their old places, in the ring's order.
  const missed: number[] = [];
  for (const { anchor } of slots) {
    const why = anchor?.kind === 'gate' ? unplaced.get(anchor.index) : undefined;
    if (anchor === undefined || why === undefined) continue;
    missed.push(anchor.index);
    held.push({ at: 'gate', index: anchor.index, why });
  }
"""),
("course: { line: out, gates, crossings: [...crossings], held }","course: { line: out, gates, crossings: [...crossings], shores: g.shores, held }"),
("  const first = line.findIndex((p) => !p.gate);","  const first = line.findIndex((p) => p.kind !== 'gate');"),
("""    if (p.gate) {
      run.push(p);""","""    if (p.kind === 'gate') {
      run.push(p);"""),
])
