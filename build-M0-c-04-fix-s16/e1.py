import re
p='/home/user/maps-architecture/plat/packages/layout/src/growth/mainRoads.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
r("import { arenaVertices, generated, GROUND, waterRings } from '../enceinte/water.js';","import { arenaVertices, generated, GROUND, waterRings } from '../enceinte/water.js';\nimport { wetSides } from '../enceinte/wet.js';")
r("import { idNumber } from './proposals.js';\n","import { idNumber } from './proposals.js';\nimport { readNear, shareLine, type NearReading, type SharedStretch, type Waist } from './shared.js';\n")
r("""  readonly outsideReach?: Uint8Array;
  /**
   * Half the even""","""  readonly outsideReach?: Uint8Array;
  /** Is a place of the contour one where no destination is offered (a walled stage's: on or near a stretch where the wall will be the older one's)? */
  readonly barred?: (p: XY) => boolean;
  /**
   * Half the even""")
r("""    if (lattice.interior[u] !== 1 || lattice.water[u] !== 0 || isClosed(lattice, v)) return;
""","""    if (lattice.interior[u] !== 1 || lattice.water[u] !== 0 || isClosed(lattice, v) || opts.barred?.(set.contour[i]) === true) return;
""")
r(""" * stage, is none: along the quay every such road would reach the frame. Pick i""",""" * stage, is none: along the quay every such road would reach the frame; nor is one at a place `barred`. Pick i""")
r("""/** One growth stage's S5a / S5b record. */
export interface GrowthStage {""","""/** What a walled stage's wall shares with the wall before it, where the stage's edge or its wall comes nearer to that wall than `gateLaw.wallsApartM` (J897). */
export interface SharedWall {
  /** The stretches where the two are one line, as laid; none where two lines stand. */
  readonly stretches: readonly SharedStretch[];
  /** Why none is shared where the edge comes near the older wall over a length worth sharing, or all along it; else null. */
  readonly why: string | null;
  /** The near places too short to share: two lines there, a waist of the land between them. */
  readonly waists: readonly Waist[];
  /** The land of stages 1 … k asked (cm²), what was asked beside it for the land between the shared stretches and the older wall, and what the stage's wall holds. */
  readonly land: { readonly askedCm2: number; readonly addedCm2: number; readonly heldCm2: number };
}

/** One growth stage's S5a / S5b record. */
export interface GrowthStage {""")
r("""  longBridges?: readonly LongBridge[];
""","""  longBridges?: readonly LongBridge[];
  /** A walled stage's: what its wall shares with the one before it (its stretches and `heldCm2` once the wall stands). Absent: nowhere near it. */
  shared?: SharedWall;
""")
r("""/** Every wall line standing. */""","""/** The wall before stage k as the arena holds it, for a later wall to be read against and to run along. */
interface OlderWall {
  readonly line: readonly LatticePoint[];
  /** Its gates: the main ones' vertices, and the water gates' two ends each. */
  readonly gates: readonly LatticePoint[];
}

/** The latest wall standing, from the arena (the insertion may have moved the line it was given by a hand's breadth); null when none stands. */
function olderWall(state: GrowthState): OlderWall | null {
  const at = state.stages.filter((s) => s.wall !== null).pop();
  if (at === undefined) return null;
  const { kernel, key } = state;
  const p = kernel.plat(key);
  const gates = at.gates.flatMap((g) =>
    (g.kind === 'main' ? [{ role: 'gate', entity: g.id }] : [0, 1].map((ordinal) => ({ role: 'gate_end', entity: g.id, ordinal }))).flatMap((ref) => {
      const r = kernel.resolve(ref, key);
      return r.view === 'vertices' ? r.vertices.map((v) => ({ x: p.vertices.x[v], y: p.vertices.y[v] }) as LatticePoint) : [];
    }),
  );
  return { line: traceLine({ trace: { role: 'wall', entity: `enceinte:${String(at.k)}` } }, kernel, key), gates };
}

/** Two walls nearer than this share one line (cm). */
function wallsApartCm(site: S3Slice['site']): number {
  return site.tables.table('walls').num('gateLaw', 'wallsApartM') * 100;
}

/** Every wall line standing. */""")
r("""function routing(state: GrowthState, boundary: StageBoundary, lines: readonly WayLine[]): Routing {
  const lattice = state.slice.lattice;
  const mask = ringMask(state, boundary);
""","""function routing(state: GrowthState, boundary: StageBoundary, lines: readonly WayLine[], near: NearReading | null): Routing {
  const lattice = state.slice.lattice;
  const mask = ringMask(state, boundary);
  if (near !== null && near.stretches.length > 0) for (let i = 0; i < mask.length; i += 1) if (mask[i] === 1 && near.between(lattice.points[i])) mask[i] = 0;
""")
r(""" * junction, or, in an unwalled stage, its outside node from a junction outside the boundary, over outside nodes alone.
 */""",""" * junction, or, in an unwalled stage, its outside node from a junction outside the boundary, over outside nodes alone. The
 * land between a stretch where the stage's wall will be the older one's (`near`) and that wall is no part of the ring: a road
 * there would close the places where the two walls part.
 */""")
r("""function heldBoundary(state: GrowthState, k: number, walled: boolean): {""","""function heldBoundary(state: GrowthState, k: number, walled: boolean, moreCm2 = 0): {""")
r("""  const b = stageBoundary(bank === null ? state.field : walledField(state, k, bank, held), k, site.land, {""","""  const land = moreCm2 === 0 ? site.land : { stagesHa: site.land.stagesHa.map((ha, i) => (i === k - 1 ? ha + quot(moreCm2, HA_CM2, 'count', 'land in ha') : ha)) };
  const b = stageBoundary(bank === null ? state.field : walledField(state, k, bank, held), k, land, {""")
r(""" * land the stage adds and the fold read the previous selection, the held nodes being land the stage adds.
 */
function heldBoundary""",""" * land the stage adds and the fold read the previous selection, the held nodes being land the stage adds. `moreCm2`: land
 * asked of a walled stage beside its own.
 */
function heldBoundary""")
r("""  const { boundary: b0, longBridges } = heldBoundary(state, k, walled);
""","""  const { boundary: first, longBridges } = heldBoundary(state, k, walled);
  const { boundary: b0, near, addedCm2, outsideCm2 } = walled ? readShared(state, k, first) : { boundary: first, near: null, addedCm2: 0, outsideCm2: 0 };
""")
r("""    ...(longBridges.length === 0 ? {} : { longBridges }),
    trace: null,""","""    ...(longBridges.length === 0 ? {} : { longBridges }),
    ...(near === null || (near.stretches.length === 0 && near.waists.length === 0 && !near.all && addedCm2 === 0) ? {} : { shared: { stretches: [], why: null, waists: near.waists, land: { askedCm2: first.askedCm2, addedCm2, heldCm2: 0 } } }),
    trace: null,""")
r("""  rec.count = mainRoadCount(site, k, b0);
  const ctx = routing(state, b0, lines);""","""  // The land inside the stage's enceinte: less what lies between a shared stretch and the older wall.
  rec.count = mainRoadCount(site, k, outsideCm2 === 0 ? b0 : { ...b0, landCm2: b0.landCm2 - outsideCm2 });
  const ctx = routing(state, b0, lines, near);""")
r("""edgeOpen, ...(walled ? { floor: 'preferred' } :""","""edgeOpen, ...(near === null || near.stretches.length === 0 ? {} : { barred: (p: XY) => near.on(p, SHARED_ENDS_CM) }), ...(walled ? { floor: 'preferred' } :""")
r("""/**
 * S5a's boundary and S5b for stage k ≥ 2 (see the header)""","""/** No destination is offered so near the ends of a stretch where the two walls will be one (cm). */
const SHARED_ENDS_CM = 6_000;

/**
 * Where walled stage k's edge will be the older wall's own line (`readNear`), before any road of the stage is laid, and the edge itself.
 * The land between such a stretch and the older wall lies outside the stage's enceinte, so it is asked for once more elsewhere: the
 * edge is solved once again for that much more land (`addedCm2`, counted as the threshold counts it: the interior, dry, selected nodes
 * outside the enclosure) and read again; `outsideCm2` is that land on the edge given back. There is no third pass.
 */
function readShared(state: GrowthState, k: number, first: StageBoundary): { boundary: StageBoundary; near: NearReading | null; addedCm2: number; outsideCm2: number } {
  const older = first.folded ? null : olderWall(state);
  if (older === null) return { boundary: first, near: null, addedCm2: 0, outsideCm2: 0 };
  const read = (b: StageBoundary): { near: NearReading; cm2: number } => {
    const near = readNear(b.set.outline, older.line, wallsApartCm(state.slice.site));
    const { points } = state.slice.lattice;
    return { near, cm2: near.stretches.length === 0 ? 0 : landOf(b.field, b.set.selected.map((v, i) => (v === 1 && state.enclosure[i] === 0 && near.between(points[i]) ? 1 : 0))) };
  };
  const one = read(first);
  if (one.cm2 === 0) return { boundary: first, near: one.near, addedCm2: 0, outsideCm2: 0 };
  const { boundary } = heldBoundary(state, k, true, one.cm2);
  const two = read(boundary);
  return { boundary, near: two.near, addedCm2: one.cm2, outsideCm2: two.cm2 };
}

/**
 * S5a's boundary and S5b for stage k ≥ 2 (see the header)""")
r("""  readonly report: CourseReport;
}

/**
 * How many places the roads""","""  readonly report: CourseReport;
  /** What the line shares with the wall before it, where it was asked to. */
  readonly shared?: Pick<SharedWall, 'stretches' | 'waists'>;
}

/** What a later wall that shares the line of the one before it is laid with. */
interface Sharing {
  readonly older: OlderWall;
  /** Where the stage's edge will be that wall. */
  readonly near: NearReading;
  /** The standing ways' crossings of the edge there: they pass both walls at the older one's gates. */
  readonly through: readonly BoundaryCrossing[];
}

/**
 * How many places the roads""")
r(""" * where two gates find one crossing (one road crosses the edge twice and its two places slid together: a gate would be
 * lost), or where the plan is refused or a vertex lies farther.
 */
function stageCourse(state: GrowthState, edge: readonly LatticePoint[], lines: readonly WayLine[], xs: readonly BoundaryCrossing[], prev: readonly LatticePoint[]): StageCourse {""",""" * where two gates find one crossing (one road crosses the edge twice and its two places slid together: a gate would be
 * lost), or where the plan is refused or a vertex lies farther.
 *
 * With `sharing` the line is the older wall's own along the near stretches (`shareLine`; J897), and `xs` are the crossings off
 * them alone. The core is then the plaza; the older wall and the bounding rivers are kept off by `apart`, for a shared stretch
 * replaces what lies along them; and a water crossing whose ends are not both on the joined line falls out with the stretch it
 * stood on. Not taken, beside the reasons above: where `shareLine` gives no line, where a side of it lies over a bounding river, or
 * where a road that crossed the edge on such a stretch meets the later wall's own part off every gate.
 */
function stageCourse(state: GrowthState, edge: readonly LatticePoint[], lines: readonly WayLine[], xs: readonly BoundaryCrossing[], prev: readonly LatticePoint[], sharing: Sharing | null = null): StageCourse {""")
r("""  const strips = stripWidths(walls.row('era.default'));
  const c = layCourse({""","""  const strips = stripWidths(walls.row('era.default'));
  const wet = waterRings(water, kernel, key);
  const rivers = bank?.rivers.map((r) => r.ring) ?? [];
  const apart = rivers.map((ring) => ({ ring, cm: strips.outer }));
  if (sharing !== null) apart.push({ ring: sharing.older.line, cm: wallsApartCm(site) + SHARED_CLEAR_CM });
  else if (bank !== null) apart.push({ ring: prev, cm: bank.between ? wallsApartCm(site) : strips.inner + strips.outer });
  const asked = layCourse({""")
r("""    waters: waterRings(water, kernel, key),
    core: [slice.plaza.ring, prev],""","""    waters: sharing === null ? wet : wet.filter((w) => !rivers.some((r) => samePoints(r, w.ring))),
    core: sharing === null ? [slice.plaza.ring, prev] : [slice.plaza.ring],""")
r("""    ...(bank === null ? {} : { apart: [...bank.rivers.map((r) => ({ ring: r.ring, cm: strips.outer })), { ring: prev, cm: bank.between ? walls.num('gateLaw', 'wallsApartM') * 100 : strips.inner + strips.outer }] }),
    ...courseCells(site),
  });
  if ('why' in c) return { laid: null, report: { laid: false, why: c.why, held: [], furtherCrossings: 0 } };
""","""    ...(apart.length === 0 ? {} : { apart }),
    ...courseCells(site),
  });
  if ('why' in asked) return { laid: null, report: { laid: false, why: asked.why, held: [], furtherCrossings: 0 } };
  let c = asked;
  let shared: StageCourse['shared'];
  if (sharing !== null) {
    const { older, near, through } = sharing;
    const none = (why: string): StageCourse => ({ laid: null, report: { laid: false, why, held: asked.held, furtherCrossings: 0 } });
    const s = shareLine(asked.line, older.line, near, { nearCm: wallsApartCm(site), ways: lines.flatMap((l) => l.runs.map((r) => r.points)), waters: wet.map((w) => w.ring), olderGates: older.gates, gates: asked.gates });
    if ('why' in s) return none(s.why);
    if (wetSides(rivers, rivers.length).firstOver(s.line) >= 0) return none('a side of the joined line lies over a river that bounds the town');
    const [on, old] = [new Set(s.line.map(pointKey)), new Set(older.line.map(pointKey))];
    const ownSide = (i: number): boolean => ![i, i + 1 === s.line.length ? 0 : i + 1].every((j) => old.has(pointKey(s.line[j])));
    const gates = [...older.gates, ...asked.gates];
    const off = boundaryCrossings(s.line, lines.filter((l) => through.some((x) => x.way === l.way)), site.centre).find((x) => ownSide(x.side) && gates.every((g) => d2(g, x.at) > OWN_CROSSING_CM * OWN_CROSSING_CM));
    if (off !== undefined) return none(`${off.way}, which crosses the edge where the walls are one, meets the later wall's own part`);
    c = { ...asked, line: [...s.line], crossings: asked.crossings.filter((w) => on.has(pointKey(w.entry)) && on.has(pointKey(w.exit))), shores: [] };
    shared = s;
  }
""")
r("""  const report: CourseReport = { laid: true, why: null, held: c.held, furtherCrossings: crossingsOffGates(lines, c.line, c.gates, OWN_CROSSING_CM) };""","""  const report: CourseReport = { laid: true, why: null, held: c.held, furtherCrossings: crossingsOffGates(lines, c.line, [...c.gates, ...(sharing?.older.gates ?? [])], OWN_CROSSING_CM) };""")
r("""  return { laid: { line, crossings, extra: { plan: plan.value, course: { edge, crossings: c.crossings, shores: c.shores } } }, report };
}""","""  // A shared stretch lies up to `wallsApartM` off the edge, by `shareLine`'s own rules: the band is held against the joined line.
  const course = sharing === null ? { edge, crossings: c.crossings, shores: c.shores } : { edge: line, crossings: c.crossings, shores: c.shores, joined: sharing.older.line };
  return { laid: { line, crossings, extra: { plan: plan.value, course } }, report, ...(shared === undefined ? {} : { shared }) };
}

/** So much more than the least distance between two walls the later wall's course keeps off the older one where the two share a line elsewhere (cm). */
const SHARED_CLEAR_CM = 100;

const pointKey = (q: XY): string => `${String(q.x)},${String(q.y)}`;

/** Are the two rings one, point for point? */
function samePoints(a: readonly XY[], b: readonly XY[]): boolean {
  return a.length === b.length && a.every((q, i) => same(q, b[i]));
}""")
r("""function laidOrTraced(state: GrowthState, k: number, edge: readonly LatticePoint[], lines: readonly WayLine[], xs: readonly BoundaryCrossing[], prev: readonly LatticePoint[]): KernelResult<StageTraceResult> {""","""function laidOrTraced(state: GrowthState, k: number, edge: readonly LatticePoint[], lines: readonly WayLine[], xs: readonly BoundaryCrossing[], prev: readonly LatticePoint[], sharing: Omit<Sharing, 'through'> | null): KernelResult<LaidStage> {""")
i=s.index("  const { laid, report } = stageCourse(state, edge, lines, xs, prev);\n"); j=s.index("  return told(second.ok ? second : first, course);\n}\n",i)
s=s[:i]+"""  /** One asking of the course, and its line's batch where it gave one. */
  const onCourse = (c: StageCourse, older: readonly LatticePoint[]): { r: KernelResult<StageTraceResult> | null; course: CourseReport } => {
    if (c.laid === null) return { r: null, course: c.report };
    const r = form(c.laid.line, c.laid.crossings, c.laid.extra);
    if (!r.ok) return { r: null, course: { ...c.report, laid: false, why: `${r.code} ${r.detail}` } };
    // Read again from the arena, where the insertion may have moved the wall or a road by a hand's breadth.
    const roads = wayLines(kernel, state.ways.map((w) => w.id), key);
    const course = { ...c.report, furtherCrossings: crossingsOffGates(roads, traceLine(r.value.enceinte, kernel, key), [...c.laid.extra.plan.placed, ...older], 1) };
    return { r: told(r, course), course };
  };
  const given = (r: KernelResult<StageTraceResult>, shared: LaidStage['shared']): KernelResult<LaidStage> => (r.ok ? ok({ laid: r.value, shared }, r.warnings) : r);
  let why: string | null = null;
  if (sharing !== null) {
    const { older, near } = sharing;
    const c = stageCourse(state, edge, lines, xs.filter((x) => !near.on(x.at)), prev, { ...sharing, through: xs.filter((x) => near.on(x.at)) });
    const { r, course } = onCourse(c, older.gates);
    if (r !== null && c.shared !== undefined) return given(r, { ...c.shared, why: null });
    why = course.why;
  }
  const { r, course } = onCourse(stageCourse(state, edge, lines, xs, prev), []);
  if (r !== null) return given(r, { why });
  const plan = planGates(kernel, key, water, xs, edge);
  if (!plan.ok) return err(plan.code, plan.detail);
  const first = form(edge, xs, { plan: plan.value });
  const second = bandMoved(first) ? form(edge, xs, { plan: plan.value, bandSlackCm: BAND_SLACK_CM }) : first;
  return given(told(second.ok ? second : first, course), { why });
}
"""+s[j+len("  return told(second.ok ? second : first, course);\n}\n"):]
r("""/**
 * A later wall and its strips, in the first form that holds (as commit.ts `traceWithStrips` lays stage 1's; §4.4 S5a
 * *Trace*): (1) the course (`stageCourse`);""","""/** A later wall as laid, and what it shares with the one before it: `why` not, where it was asked to and does not. */
interface LaidStage {
  readonly laid: StageTraceResult;
  readonly shared: Partial<Pick<SharedWall, 'stretches' | 'waists'>> & Pick<SharedWall, 'why'>;
}

/**
 * A later wall and its strips, in the first form that holds (as commit.ts `traceWithStrips` lays stage 1's; §4.4 S5a
 * *Trace*): (0) where the edge comes near the wall before it (`sharing`), the course joined to that wall's line;
 * (1) the course (`stageCourse`);""")
r("""    const t = laidOrTraced(state, k, b.set.outline, lines, xs, prev);
    if (!t.ok) return err(t.code, t.detail);
    rec.trace = t.value;
    rec.gates = t.value.gates.slice();
    rec.wall = t.value.traced.line;
    state.nextGateOrdinal += xs.length;
""","""    const older = rec.shared === undefined ? null : olderWall(state);
    const near = older === null ? null : readNear(b.set.outline, older.line, wallsApartCm(site));
    const t = laidOrTraced(state, k, b.set.outline, lines, xs, prev, older === null || near === null || near.stretches.length === 0 ? null : { older, near });
    if (!t.ok) return err(t.code, t.detail);
    const { laid, shared } = t.value;
    const wall = laid.traced.line;
    rec.trace = laid;
    rec.gates = laid.gates.slice();
    rec.wall = wall;
    state.nextGateOrdinal += laid.gateWays.length;
    if (rec.shared !== undefined) {
      const heldCm2 = landOf(state.field, Uint8Array.from(state.slice.lattice.points, (q) => (insideRing(wall, q) ? 1 : 0)));
      rec.shared = { ...rec.shared, ...shared, why: shared.why ?? (near?.all === true ? 'all of the edge is near the older wall' : null), land: { ...rec.shared.land, heldCm2 } };
    }
""")
open(p,'w').write(s)
