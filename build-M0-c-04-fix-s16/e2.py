B='/home/user/maps-architecture/plat/packages/layout/src/'
def edit(f,reps):
    s=open(B+f).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a)
        s=s.replace(a,b)
    open(B+f,'w').write(s)
edit('growth/shared.ts',[
("  | { readonly why: string; readonly waists: readonly Waist[] };","  | { readonly why: string };"),
("  const not = (why: string): SharedLine => ({ why, waists });","  const not = (why: string): SharedLine => ({ why });"),
])
edit('growth/mainRoads.ts',[("    shared = s;\n","    shared = { stretches: s.stretches, waists: s.waists };\n"),
# LINE 4
("""  /** One candidate's course, or why it has none. */
  const attempt""","""  // THE FOOT of a wall: the nodes nearer than `FOOT_CM` to the line a walled stage's wall will stand on, or, in an unwalled stage, to
  // the last wall. No road of the stage runs there but near its gate, where another way is left (J897).
  const foot = walled ? footOf(lattice, grid, boundary.set.outline) : footOf(lattice, grid, lastWall(state));
  /** The nodes of `within` off the foot, but for those near the pick; null where there is no wall. */
  const offFoot = (within: Uint8Array, at: XY): Uint8Array | null => foot === null ? null : within.map((v, i) => (v === 1 && (foot[i] === 0 || d2(pts[i], at) < GATE_ROOM_CM * GATE_ROOM_CM) ? 1 : 0));
  /** One candidate's course, or why it has none. */
  const attempt"""),
("""    const search = (from: readonly number[], to: readonly number[], within: Uint8Array, tag: string): number[] | null => {
      const r = routeLadder(rg, from, to, { class: 'primary', radiusCm: radius, searchBandCm: band, route: `s5b:${String(k)}/${String(pick.ordinal)}/${tag}`, mask: within, nodeLimit: limit, excludedDecks }, state.report.rungs, work);
      return r.ok && r.value !== null ? [...r.value.nodes] : null;
    };
    // Outward at the radial bearing, else to the nearest frame (S3 (5)'s least-cost outward direction).
    const outward = (): number[] | null => {
      const r = search([v], [rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg)], outside, 'out') ?? search([v], rims, outside, 'out-frame');
      return r === null ? null : toEdge(r, lattice, WAY_SPAN_NODES);
    };""","""    const search = (from: readonly number[], to: readonly number[], within: Uint8Array, tag: string, rungs = state.report.rungs): number[] | null => {
      const r = routeLadder(rg, from, to, { class: 'primary', radiusCm: radius, searchBandCm: band, route: `s5b:${String(k)}/${String(pick.ordinal)}/${tag}`, mask: within, nodeLimit: limit, excludedDecks }, rungs, work);
      return r.ok && r.value !== null ? [...r.value.nodes] : null;
    };
    /** A search off the foot of the wall: null where it finds nothing, and then nothing of it is told, for the search over all of `within` follows. */
    const clear = (from: readonly number[], to: readonly number[], within: Uint8Array | null, tag: string): number[] | null => {
      if (within === null || from.length === 0) return null;
      const rungs: RouteRung[] = [];
      const r = search(from, to, within, tag, rungs);
      if (r !== null) state.report.rungs.push(...rungs);
      return r;
    };
    /** Those of a road's sources that do not lie in the foot. */
    const offSources = (from: readonly number[]): number[] => (foot === null ? [] : from.filter((w) => foot[w] === 0));
    // Outward at the radial bearing, else to the nearest frame (S3 (5)'s least-cost outward direction): off the foot first.
    const outward = (): number[] | null => {
      const radial = [rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg)];
      const off = offFoot(outside, pick.at);
      const r = clear([v], radial, off, 'out') ?? clear([v], rims, off, 'out-frame') ?? search([v], radial, outside, 'out') ?? search([v], rims, outside, 'out-frame');
      return r === null ? null : toEdge(r, lattice, WAY_SPAN_NODES);
    };"""),
("""      inNodes = search(sources.filter((w) => off[w] === 1), [v], off, 'in');
""","""      const from = sources.filter((w) => off[w] === 1);
      inNodes = clear(offSources(from), [v], offFoot(off, pick.at), 'in') ?? search(from, [v], off, 'in');
"""),
("""      const found = search(sources, [approach[approach.length - 1]], innerMask, 'in');
""","""      const end = [approach[approach.length - 1]];
      const found = (walled ? clear(offSources(sources), end, offFoot(innerMask, pick.at), 'in') : null) ?? search(sources, end, innerMask, 'in');
"""),
("""/** A re-draw stands at least""","""/** A road keeps this far off the line of a wall: the wall's band of 40 m and a snap (cm); but within so much of its gate. */
const FOOT_CM = 4_500;
const GATE_ROOM_CM = 8_000;

/** 1 on the nodes nearer than `FOOT_CM` to the closed line; null for none. */
function footOf(lattice: Lattice, grid: NodeGrid, line: readonly XY[] | null): Uint8Array | null {
  if (line === null) return null;
  const out = new Uint8Array(lattice.points.length);
  line.forEach((a, i) => {
    const b = line[i + 1 === line.length ? 0 : i + 1];
    const [x0, y0] = grid.cellOf(Math.min(a.x, b.x) - FOOT_CM, Math.min(a.y, b.y) - FOOT_CM);
    const [x1, y1] = grid.cellOf(Math.max(a.x, b.x) + FOOT_CM, Math.max(a.y, b.y) + FOOT_CM);
    // Over the grid's side borders a key names a cell of the next row: the distance decides.
    for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) for (const n of grid.buckets.get(y * grid.cols + x) ?? []) if (out[n] === 0 && distToSegment2(lattice.points[n], a, b) < FOOT_CM * FOOT_CM) out[n] = 1;
  });
  return out;
}

/** A re-draw stands at least"""),
(""" * `gateLaw.apartM` from a crossing or from a gate laid here. A candidate that is passed over""",""" * `gateLaw.apartM` from a crossing or from a gate laid here. Each search runs first off the foot of the wall (`footOf`), its
 * neighbourhood of the pick excepted, and over all the stage's nodes where that finds nothing. A candidate that is passed over"""),
])
edit('growth/boundary.ts',[
("  BinaryHeap,\n  CONCERNS,","  BinaryHeap,\n  buffer,\n  CONCERNS,"),
("import { crossParams, distToRing, lat, selfTouches, TOUCH_CM, unitOf } from '../enceinte/plane.js';","import { crossParams, d2, distToRing, inside, lat, openRing, selfTouches, TOUCH_CM, unitOf } from '../enceinte/plane.js';"),
("import { BAND_SLACK_CM, bandMoved, baseEnceinte, l1Spec } from '../enceinte/trace.js';\nimport type { LaidLine, StripsLaid,","import { BAND_SLACK_CM, bandMoved, baseEnceinte, l1Spec, type JoinedLine } from '../enceinte/trace.js';\nimport type { StripsLaid,"),
("""   * line's: it is laid as it is. What the trace takes beside it: the edge its band is held against, its water crossings.
   */
  readonly course?: Omit<LaidLine, 'line'>;""","""   * line's: it is laid as it is. What the trace takes beside it: the edge its band is held against, its water crossings. With
   * `joined`, the older wall's line as committed, the outline runs along that line where the two walls are one (J897): the plaza
   * alone is then the core, and the stage's strips end on that wall's.
   */
  readonly course?: Omit<JoinedLine, 'line'>;"""),
("      core: [previousLine],\n","      core: course?.joined === undefined ? [previousLine] : [],\n"),
("""  const stops = stageStops(t.enceinte, kernel, arena, half, 4 * (widths.inner + widths.outer), rings);
""","""  const stops = stageStops(t.enceinte, kernel, arena, half, 4 * (widths.inner + widths.outer), rings);
  if (course?.joined !== undefined) {
    const older = olderStrips(kernel, arena, k, course.joined, widths.outer);
    if (!older.ok) return err(older.code, older.detail);
    stops.push(older.value);
  }
"""),
("""/** How deep in the water a setback vertex may lie""","""/** A buffered strip line takes the vertices of the older wall's committed setback this near it (cm): the insertion moved them by up to a hand's breadth. */
const SAME_STRIP_CM = 100;

/**
 * The older wall's strips as a stop of a later wall that runs along its line (J897): the ring `outerCm` about that wall that holds
 * it, at which the later strips' lines end and which closes them as a shore does (a stop of kind `water`: `layStrips` reads of it
 * the ring alone). So the later wall has strips where it runs alone and none of its own on the shared stretch. Each point of the ring is the vertex of an
 * earlier wall's setback edges within `SAME_STRIP_CM` where one is, so that the two lines meet in one vertex.
 */
function olderStrips(kernel: Kernel, key: PlatKey, k: number, older: readonly LatticePoint[], outerCm: number): KernelResult<StripStop> {
  const b = buffer([[...older, older[0]]], outerCm, 'round', 'round', { by: 'exact' });
  if (!b.ok) return err(b.code, b.detail);
  const ring = b.value.find((r) => inside(r, older[0]));
  if (ring === undefined) return err('E_INVARIANT', "S5a's strips: no ring about the older wall holds it");
  const p = kernel.plat(key);
  const laid: XY[] = [];
  for (let j = 1; j < k; j += 1) {
    const r = kernel.resolve({ role: 'setback', entity: `enceinte:${String(j)}` }, key);
    if (r.view === 'edges') for (const h of r.runs.flat()) for (const v of [p.halfEdges.origin[h], p.halfEdges.origin[h ^ 1]]) laid.push({ x: p.vertices.x[v], y: p.vertices.y[v] });
  }
  const points = ring.map((q) => {
    let at: XY = q;
    let least = SAME_STRIP_CM * SAME_STRIP_CM;
    for (const w of laid) {
      const d = d2(w, q);
      if (d >= least) continue;
      least = d;
      at = w;
    }
    return at;
  });
  return ok({ kind: 'water', gate: `enceinte:${String(k - 1)}`, ring: openRing(points) });
}

/** How deep in the water a setback vertex may lie"""),
])
edit('enceinte/trace.ts',[
("/** A line ready for the checks,","""/** A later wall's laid line that runs along an older wall's (M0-c-04 S16; J897): two walls on one line there, as a castle's curtain is with the town's (§2.7). */
export interface JoinedLine extends LaidLine {
  /** The older wall's closed line as committed: its own sides over water are its water gates, and serve the later wall too. Absent: the line shares none. */
  readonly joined?: readonly LatticePoint[];
}

/** A line ready for the checks,"""),
("""  // The sides' test over the barred rings, each water gate's course exempt over the water (N-54 (1)).
  const wet = wetSides(barred, waters.length, crossed.crossings.map((c) => c.course));
""","""  // The sides' test over the barred rings, each water gate's course exempt over the water (N-54 (1)), and on a line joined to an
  // older wall's that wall's own sides: over water they are its water gates.
  const older = (laid as JoinedLine | undefined)?.joined;
  const wet = wetSides(barred, waters.length, [...crossed.crossings.map((c) => c.course), ...(older === undefined ? [] : [[...older, older[0]]])]);
"""),
("""    const wetEdge = committedWetEdge(k, arena, chain, wgs.map((w) => w.id), barred, waters.length);
""","""    const standing = older === undefined ? [] : waterGatesOn(k, arena, chain);
    const wetEdge = committedWetEdge(k, arena, chain, [...wgs.map((w) => w.id), ...standing], barred, waters.length);
"""),
("""/**
 * The first committed edge of `chain` lying over a barred ring""","""/** The water gates standing on the chain's edges: on a line joined to an older wall's, that wall's among them. */
function waterGatesOn(k: Kernel, arena: PlatKey, chain: { role: string; entity: Id }): Id[] {
  const r = k.resolve(chain, arena);
  if (r.view !== 'edges') return [];
  const p = k.plat(arena);
  const out = new Set<Id>();
  for (const h of r.runs.flat()) {
    for (const hh of [h, h ^ 1]) {
      for (const row of rowsOn(p, 'edge', hh as HalfEdgeId)) {
        const { role, entity } = rowKey(p, row);
        if (role === 'wall_gate') out.add(entity);
      }
    }
  }
  return [...out];
}

/**
 * The first committed edge of `chain` lying over a barred ring"""),
])
