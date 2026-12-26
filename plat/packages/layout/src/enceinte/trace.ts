// The registered EnceinteStrategy `base` (§4.12; §4.4 S5a *Trace*; §4.2 S3 (9); C-0032, C-0085, C-0087; M0-c-02): the
// stage boundary → the committed L1 wall chain with its gate vertices, in one rule set —
//   (1) barrier closure: the arc classifier over the barrier table (empty at M0: every arc open, the ring closed);
//   (2) the line: where the caller hands one over (`TraceOptions.laid`, C-0650) — the course `layCourse` laid —, that line
//       as it is, point for point: no water splice, no smoothing, no thinning, no repair; else the boundary with its water
//       crossings made, 3 pinned Laplacian passes, F-WALL's union-simplify where the smoothed line touches itself or
//       crosses the core, and the kernel's topology-preserving Visvalingam (20 m, no interior angle < 100°; a removal that
//       would touch the trace itself, cross the water, enter a reservation or the core, or move a pin is refused);
//   (3) the checks, every one of them on either line, then `insertChain` on L1 as a `mandatory` chain carrying `wall` on
//       the enceinte, each main gate's vertex carrying ('gate', gate) and each water gate's two bank vertices
//       ('gate_end', gate, 0 | 1), the wall's edge between them taking ('wall_gate', gate) (C-0226 (1)).
// A laid line that fails a check is refused with a text that begins `laid:` or with the check's own, and its caller traces
// the stage on its edge instead; one check is the laid line's alone: no gate's two sides meet at under 100° (`laid: a
// gate's angle`; the other line holds its gates' floors as it is made).
// Where the boundary runs in a water and comes back to the bank it left, the trace follows that bank, and the stretch of
// bank stands for the boundary in the band (C-0700; `crossWater`'s `shores`, or the laid line's): a side keeps the band when
// the whole of it lies within 40 m of the boundary or the whole of it within 40 m of one such stretch.
// §4.2 S3 (9)'s band (40 m from the boundary as given, never the ring after the water splice) is held on every side by
// the smoothing and the simplify and proved before the commit and again on the line the insertion placed; a trace not
// proved within it is refused E_INVARIANT `band`, never committed (C-0232); where it is the insertion that moved a side
// past the band, onto a line that stood beside it, the refusal ends in a tag and the caller calls once more with a slack
// (`bandSlackCm`), the line then made that much inside the band (C-0567). So is the water (N-54 (1); §4.4 *Water and
// the waterfront*: the trace crosses water only at a water gate): every SIDE, not only every vertex, is kept off the
// water and the reservations by the smoothing, F-WALL's verdict and the simplify (`wet.ts`), and proved
// before the commit (no side over water or a reservation unless it is a water gate's chord between its two bank pins)
// and again inside it on the committed wall edges — the strict committed-edge proof (C-0300): each water gate's
// `wall_gate` run is exactly one edge and that edge joins the gate's two `gate_end` vertices, and an edge over water
// carries its gate's `wall_gate`; a crossing with no clear chord (the chord would leave the water, a main gate stands
// in it, or it passes an existing vertex no shore holds, `water.ts`'s settling) is refused before anything is smoothed —
// but a crossing whose straight chord would leave the water (a river bend) is first routed along its banks within the
// band to a clear chord (`water.ts`, C-0324). A trace that fails is refused E_INVARIANT `water`, nothing written. Each
// water gate takes the lowest `gate:w<i>` no earlier enceinte's gate holds (C-0324 (3)).
// Every value it reads is a walls.json cell (`trace/*`, the era row). The trace is laid `standing` (no condition is
// written: the profile is M2b's). The batch is S5a's for k = 1 (§4.1's S5 row commits S3's trace; C-0226 (2)).
import { err, rowKey, rowsOn, simplify, STAGES, type Cm, type HalfEdgeId, type Kernel, type KernelResult, type KernelTx, type LatticePoint, type PlatKey, type Polygon, type StageId, type VertexRef } from '@plat/kernel';
import type { Enceinte, Gate, GateSite, Id, Reservation, Terrain, WaterSet } from '@plat/model';
import { classifyArcs } from './closure.js';
import type { CourseInput } from './course.js';
import { bandBreaches, bandLimit, ccw, departure, distToRing, footOn, lat, openRing, sideDeparture, sideHolds, thereAndBack, TOUCH_CM } from './plane.js';
import { cosFloorOf, keepsFloor, pinFloors, smoothPinned } from './pull.js';
import { defectOf, placePins, rungVerdict, unionOuter } from './rungs.js';
import type { EnceinteContext, EnceinteStrategy, LaidLine, TraceOptions, TracePolicy, Traced, TraceReport, WallRung, WaterGate, XY } from './types.js';
import { arenaVertices, crossWater, generated, GROUND, waterGateOf, waterRings } from './water.js';
import { wetSides } from './wet.js';

/** The registered name of the base's strategy (§4.12). */
export const ENCEINTE_STRATEGY_ID = 'base';

/**
 * The stable tag of the refusal of a water gate whose committed wall_gate run is not its one chord (`looseGate`; C-0300
 * (3)): the refusal's detail ends with it in brackets, so a reader matches the tag, never the coordinates (N-19).
 */
export const LOOSE_GATE_TAG = 'water: loose-gate';

/**
 * The stable tag of the refusal of a trace the INSERTION moved past its band (C-0567): the line was made within it, and
 * §3.6's attraction laid a side on a line that stands already. The one refusal a caller answers with a second try.
 */
export const BAND_MOVED_TAG = 'band: moved by the insertion';

/**
 * The second try's slack (cm): the insertion's fidelity bound, 2 · √2 · `attractCm` (73.54 cm), in whole centimetres — the
 * farthest the insertion moves a point of the line, so a line made in the band less this keeps the whole band (C-0567).
 */
export const BAND_SLACK_CM = Math.ceil(Math.sqrt(8 * TOUCH_CM * TOUCH_CM));

/** Was the trace refused because the insertion moved it past its band (`BAND_MOVED_TAG`), and for nothing else? */
export function bandMoved(r: KernelResult<unknown>): boolean {
  return !r.ok && r.detail.endsWith(`[${BAND_MOVED_TAG}]`);
}

/** walls.json's trace row and era row as the strategy reads them (cm, count, cdeg). */
export interface WallCells {
  readonly bandCm: number;
  readonly smoothPasses: number;
  readonly minSegmentCm: number;
  readonly minAngleCdeg: number;
  readonly thicknessCm: number;
  readonly innerSetbackCm: number;
  readonly outerSetbackGlacisCm: number;
}

/** The walls table's cells the trace and the strips read (`trace/*` and the era row `era.default`). */
export function wallCells(ctx: Pick<EnceinteContext, 'tables'>, era = 'era.default'): WallCells {
  const t = ctx.tables.table('walls');
  return {
    bandCm: Math.round(t.num('trace', 'searchBandM') * 100),
    smoothPasses: t.num('trace', 'smoothPasses'),
    minSegmentCm: Math.round(t.num('trace', 'simplifyMinSegmentM') * 100),
    minAngleCdeg: t.num('trace', 'simplifyMinAngleCdeg'),
    thicknessCm: Math.round(t.num(era, 'thicknessM') * 100),
    innerSetbackCm: Math.round(t.num(era, 'innerSetbackM') * 100),
    outerSetbackGlacisCm: Math.round(t.num(era, 'outerSetbackGlacisM') * 100),
  };
}

/** The numbers of walls.json's trace row the course is laid by (cm, m, ratios), as `layCourse` takes them (C-0650). */
export function courseCells(ctx: Pick<EnceinteContext, 'tables'>): Pick<CourseInput, 'bandCm' | 'pointSpacingCm' | 'crossingSlideCm' | 'turnWeight' | 'departureWeight' | 'heightCapM' | 'wallsApartCm' | 'gateAngleCdeg'> {
  const t = ctx.tables.table('walls');
  return {
    bandCm: Math.round(t.num('trace', 'searchBandM') * 100),
    pointSpacingCm: Math.round(t.num('trace', 'pointSpacingM') * 100),
    crossingSlideCm: Math.round(t.num('trace', 'crossingSlideM') * 100),
    turnWeight: t.num('trace', 'turnWeight'),
    departureWeight: t.num('trace', 'departureWeight'),
    heightCapM: t.num('trace', 'heightCapM'),
    wallsApartCm: Math.round(t.num('gateLaw', 'wallsApartM') * 100),
    gateAngleCdeg: t.num('trace', 'simplifyMinAngleCdeg'),
  };
}

const key = (p: XY): string => `${String(p.x)},${String(p.y)}`;

/** The gate sites put on the ring as vertices (each a vertex already, or within the attraction distance of a side). */
function withGates(ring: readonly LatticePoint[], sites: readonly GateSite[]): LatticePoint[] {
  const pins = sites.map((g) => lat(g.at));
  const placed = placePins(ring, pins);
  if (placed !== null) return placed;
  const off = pins.find((p) => distToRing(p, ring) > TOUCH_CM);
  throw new RangeError(`trace: a gate site lies off the boundary it was picked on (§4.4: every gate lies on its stage's boundary): ${off === undefined ? '?' : key(off)}`);
}

/** The faces' outer rings of a FaceRef, read through the façade. */
function ringsOf(k: Kernel, ref: { owner: Id; level: 0 | 1 | 2 | 3 | 4 }, arena = GROUND): LatticePoint[][] {
  const r = k.resolve(ref, arena);
  if (r.view !== 'faces') return [];
  const v = k.view(arena, ref.level);
  return r.faces.map((f) => v.rings(f)[0]);
}

/** The pins' indices on a ring. */
function pinMask(ring: readonly XY[], pins: ReadonlySet<string>): Uint8Array {
  const m = new Uint8Array(ring.length);
  ring.forEach((p, i) => {
    if (pins.has(key(p))) m[i] = 1;
  });
  return m;
}

/** A transaction spec at L1 for the trace's and the strips' batches. */
export function l1Spec(arena: KernelTx['key'], stage: number, over: Partial<KernelTx> = {}): KernelTx {
  return {
    key: arena,
    level: 1,
    ops: [],
    expect: [],
    onFail: 'reject',
    batch: { kind: 'stage', stage: stage as StageId },
    stage: stage as StageId,
    rederivesFrom: stage as StageId,
    workLimit: 10_000_000,
    ...over,
  };
}

/**
 * The base's trace (see the module comment): the boundary (the stage's, counter-clockwise or not), the stage's gate
 * sites (each on the boundary, or a point of the laid line), its reservations (barrier faces the trace never crosses), the
 * terrain (§4.12's parameter: the base reads the ground through the course alone), the water (C-0087's crossings), the
 * policy (`open` and `aroundAll` at M0), the context (walls.json) and the kernel; commits the trace and returns the minimal
 * Enceinte with the run's records.
 */
export function traceBase(
  boundary: Polygon,
  gateSites: readonly GateSite[],
  reservations: readonly Reservation[],
  _terrain: Terrain,
  water: WaterSet,
  policy: TracePolicy,
  ctx: EnceinteContext,
  k: Kernel,
  opts: TraceOptions = {},
): KernelResult<Enceinte & { readonly traced: Traced }> {
  if (policy.waterfront !== 'open') throw new Error(`notBuilt('M1'): the ${policy.waterfront} waterfront and its quay-access and sea gates (§4.4 *Water and the waterfront*; §4b; C-0087)`);
  if (policy.placement !== 'aroundAll') throw new Error(`notBuilt('M1'): an aroundStage trace, an open chain anchored on the previous enceinte (§4.4; §4b)`);
  const arena = opts.key ?? GROUND;
  const stage = opts.stage ?? 1;
  const encId: Id = opts.enceinteId ?? `enceinte:${String(stage)}`;
  const cells = wallCells(ctx);
  // Every step that makes the line works in `band`, the search band less the caller's slack (the second try's; C-0567);
  // the two proofs, before the batch and inside it, hold the whole search band.
  const proofBand = cells.bandCm;
  const band = proofBand - (opts.bandSlackCm ?? 0);
  const epoch = ctx.epoch;

  // (1) Barrier closure: every arc open at M0 (the barrier table's rows are V11's). The band is held against `ring0`.
  const laid = opts.laid;
  const ring0 = ccw(openRing((laid === undefined ? boundary : laid.edge).map((p) => lat(p))));
  const closure = classifyArcs(ring0.length);

  // The pins: the gates, then C-0087's bank points (and any boundary point kept in the water).
  const gatePins = new Set(gateSites.map((g) => key(lat(g.at))));
  const waters = waterRings(water, k, arena);
  // A crossing whose chord would leave the water is routed along its banks within the band of the boundary as given
  // (C-0324: a river bend between the banks is lawful input). A laid line has its crossings already: it is the ring, and
  // the points kept are the crossings' ends.
  const crossed = laid === undefined
    ? crossWater(withGates(ring0, gateSites), gatePins, waters, arenaVertices(k, arena), { ring: ring0, bandCm: band })
    : { ring: [...laid.line], crossings: [...laid.crossings], keep: new Set(laid.crossings.flatMap((c) => [key(c.entry), key(c.exit)])), shores: laid.shores };
  // The stretches of bank that stand for the boundary in the band, each as a closed ring (C-0700).
  const banks = crossed.shores.map(thereAndBack);
  // A water gate's wet side is its chord between its two bank pins, laid as one edge (§2.2 rule 7; N-54 (1), strict):
  // a crossing with no clear chord is refused here, nothing written (C-0300).
  const unclear = crossed.crossings.find((c) => !c.clear);
  if (unclear !== undefined) {
    const gateIn = unclear.course.some((q) => gatePins.has(key(q)));
    const why = unclear.chord ? 'its chord passes an existing vertex no shore holds, or leaves the water once its banks are settled' : gateIn ? 'a main gate stands in the water between its banks' : 'its chord would leave the water, and no route along its banks within the band gives a clear chord (C-0324)';
    return { ok: false, code: 'E_INVARIANT', detail: `water: the crossing from ${key(unclear.entry)} to ${key(unclear.exit)} has no clear chord between its two bank pins (${why}); a water gate's wet side is that chord, one edge (§4.4 *Water and the waterfront*, §2.2 rule 7; N-54 (1); C-0300)` };
  }
  const ring = crossed.ring;
  const pins = new Set<string>([...gatePins, ...crossed.keep]);
  const pinPoints = ring.filter((p) => pins.has(key(p)));
  const core: LatticePoint[][] = [];
  for (const r of reservations) core.push(...ringsOf(k, r.face, arena));
  for (const c of opts.core ?? []) core.push(c.map((p) => lat(p)));
  const barred: Polygon[] = [...waters.map((w) => [...w.ring]), ...core];
  // The sides' test over the barred rings, each water gate's course exempt over the water (N-54 (1)), and on a line joined to an
  // older wall's that wall's own sides: over water they are its water gates.
  const older = (laid as JoinedLine | undefined)?.joined;
  const wet = wetSides(barred, waters.length, [...crossed.crossings.map((c) => c.course), ...(older === undefined ? [] : [[...older, older[0]]])]);

  // (2) The line: the laid one as it is, or the boundary smoothed, repaired and simplified. The band is held against the
  // boundary as given (`ring0`), never the ring after the water splice (C-0232 (3)).
  const made = laid === undefined ? smoothedLine(ring, pins, gatePins, core, ring0, crossed.shores, band, cells, barred, wet) : laidLine(ring, gatePins, core, cells);
  if (!made.ok) return err(made.code, made.detail);
  const { line, smoothPasses, simplify: simplified, rungs } = made.value;
  // §4.2 S3 (9)'s band, proved on every side of the line before it is committed (C-0232 (2)): a trace that leaves it is
  // refused, never committed (the course, or the smoothing and the simplify, hold it; this is the last word).
  const limit = bandLimit(proofBand);
  // A side the bound does not clear is measured: the bound adds 5 cm, and a short side at 39.95 m keeps the band.
  const over = bandBreaches(line, ring0, limit).filter((i) => [ring0, ...banks].every((r) => sideDeparture(line[i], line[i + 1 === line.length ? 0 : i + 1], r, limit) > limit));
  if (over.length > 0) {
    return { ok: false, code: 'E_INVARIANT', detail: `band: the trace departs from its boundary by more than ${String(proofBand)} cm on ${String(over.length)} side(s), first from ${key(line[over[0]])} (§4.2 S3 (9); C-0232)` };
  }
  // The water and the reservations, proved on every side before the commit (N-54 (1)): a side over either that is no
  // side of a water gate's course refuses the trace, nothing written.
  const wetAt = wet.firstOver(line);
  if (wetAt >= 0) {
    const b = line[wetAt + 1 === line.length ? 0 : wetAt + 1];
    return { ok: false, code: 'E_INVARIANT', detail: `water: the trace's side ${key(line[wetAt])} → ${key(b)} lies over water or a reservation and is no water gate's course (§4.4 *Water and the waterfront*; N-54 (1))` };
  }
  const dep = departure(line, ring0);

  // Commit: one L1 batch, the mandatory wall chain with its gate vertices.
  const mains: Gate[] = gateSites.map((g) => {
    const id = `gate:${String(g.ordinal)}`;
    return { id, enceinte: encId, junction: id, way: null, kind: 'main', lifecycle: generated(epoch) };
  });
  // Each water gate takes the lowest `gate:w<i>` no earlier enceinte's water gate holds in the arena (C-0324 (3)): two
  // enceintes crossing one river never share a water gate's id, so each gate's two gate_end refs resolve to one vertex
  // each and the `wall_gate` retype below runs between them (pinned by bend.test.ts on the base river fixture's seed 2).
  // A first trace — and any trace with no earlier water gate — keeps its ids `gate:w0` … in crossing order.
  const heldId = (id: Id): boolean => {
    const r = k.resolve({ role: 'gate_end', entity: id, ordinal: 0 }, arena);
    return r.view === 'vertices' && r.vertices.length > 0;
  };
  let nextW = 0;
  const wgs: WaterGate[] = crossed.crossings.map((c) => {
    while (heldId(`gate:w${String(nextW)}`)) nextW += 1;
    const g = waterGateOf(nextW, c, encId, epoch);
    nextW += 1;
    return g;
  });
  const knots: { index: number; role: string; ordinal: number; entity: Id }[] = [];
  const pinned: number[] = [];
  line.forEach((p, i) => {
    if (pins.has(key(p))) pinned.push(i);
    gateSites.forEach((g, j) => {
      if (g.at.x === p.x && g.at.y === p.y) knots.push({ index: i, role: 'gate', ordinal: 0, entity: mains[j].id });
    });
    for (const w of wgs) {
      if (w.bankAt[0].x === p.x && w.bankAt[0].y === p.y) knots.push({ index: i, role: 'gate_end', ordinal: 0, entity: w.id });
      if (w.bankAt[1].x === p.x && w.bankAt[1].y === p.y) knots.push({ index: i, role: 'gate_end', ordinal: 1, entity: w.id });
    }
  });
  const chain = { role: 'wall', entity: encId };
  const committed = k.tx(l1Spec(arena, opts.batchStage ?? STAGES.S5), (o) => {
    const ins = k.geom.insertChain(o, line, [chain], 'mandatory', { closed: true, pinned, knots });
    if (!ins.ok) return err(ins.code, ins.detail);
    // The band once more on the wall as the batch holds it — every vertex of its committed run, the existing vertices the
    // insertion routed it through among them (§3.6 steps 2 and 3 move it by up to 26 cm; N-8): a side farther than the
    // band from the boundary as given at any point (`sideDeparture` from the band as its floor: a stretch is halved only
    // while it could hold a point beyond the band by more than its tolerance) refuses the batch, everything undone
    // (C-0232 (2)). A wall the insertion left in more than one run (a planted degeneracy) is proved on the vertices the
    // insertion placed; its shape is refused below, by the gate read-back or `wallInPieces`, and by the kernel's own check
    // (`branches`) at the end of the batch: this one, or the caller's where this batch is a part of it (N-8, C-0650).
    const pl = k.plat(arena);
    const wallRun = k.resolve(chain, arena);
    const run = wallRun.view === 'edges' && wallRun.runs.length === 1 ? wallRun.runs[0].map((h) => ({ x: pl.vertices.x[pl.halfEdges.origin[h]], y: pl.vertices.y[pl.halfEdges.origin[h]] })) : [];
    const placed = run.length >= 3 ? run : ins.value.placed.map((v) => ({ x: pl.vertices.x[v], y: pl.vertices.y[v] }));
    const outAt = run.length >= 3
      ? placed.findIndex((q, i) => sideDeparture(q, placed[i + 1 === placed.length ? 0 : i + 1], ring0, proofBand) > proofBand && banks.every((r) => sideDeparture(q, placed[i + 1 === placed.length ? 0 : i + 1], r, proofBand) > proofBand))
      : placed.findIndex((q, i) => ![ring0, ...banks].some((r) => sideHolds(q, placed[i + 1 === placed.length ? 0 : i + 1], r, proofBand)));
    if (outAt >= 0) return err('E_INVARIANT', `band: the inserted trace departs from its boundary by more than ${String(proofBand)} cm from ${key(placed[outAt])} (§4.2 S3 (9); C-0232) [${BAND_MOVED_TAG}]`);
    for (const w of wgs) {
      const banks = w.banks as [VertexRef, VertexRef];
      const r = k.geom.retypeEdges(o, { chain, from: banks[0], to: banks[1] }, [{ role: 'wall_gate', entity: w.id }], []);
      if (!r.ok) return err(r.code, r.detail);
    }
    // Each water gate's wet side is exactly its chord: one wall_gate edge joining its two gate_end vertices, never a
    // shore edge between a pin and the chord (N-54 (1), strict; C-0300).
    const loose = looseGate(k, arena, wgs);
    if (loose !== null) return err('E_INVARIANT', `water: ${loose} (§4.4 *Water and the waterfront*, §2.2 rule 7; N-54 (1); C-0300) [${LOOSE_GATE_TAG}]`);
    // The water once more on the wall's edges as committed (the insertion's attraction and its Steiner vertices
    // included): an edge over water carries its water gate's `wall_gate`, or the batch is refused (N-54 (1)).
    const standing = older === undefined ? [] : waterGatesOn(k, arena, chain);
    const wetEdge = committedWetEdge(k, arena, chain, [...wgs.map((w) => w.id), ...standing], barred, waters.length);
    if (wetEdge !== null) return err('E_INVARIANT', `water: the committed wall edge ${wetEdge} lies over water or a reservation and carries no wall_gate (§4.4 *Water and the waterfront*; N-54 (1))`);
    return { ok: true, value: ins.value, warnings: ins.warnings };
  });
  if (!committed.ok) return err(committed.code, committed.detail);

  // Every main gate on the committed trace exactly (lattice equality; §4.2 S3 (9)'s test). A water gate's banks are proved
  // inside the batch (`looseGate`: each gate_end resolving to one vertex, the one wall_gate edge joining them); a bank may
  // land on a shore vertex within the attraction distance of its point (C-0300 (2)), so its vertex is not read back
  // against `bankAt` here (N-5).
  const p = k.plat(arena);
  for (let j = 0; j < mains.length; j += 1) {
    const r = k.resolve({ role: 'gate', entity: mains[j].id }, arena);
    const v = r.view === 'vertices' && r.vertices.length === 1 ? r.vertices[0] : -1;
    if (v < 0 || p.vertices.x[v] !== gateSites[j].at.x || p.vertices.y[v] !== gateSites[j].at.y) {
      return { ok: false, code: 'E_INVARIANT', detail: `trace: gate ${mains[j].id} is not on the committed trace at its point (§4.2 S3 (9))` };
    }
  }
  if (wallInPieces(k, arena, chain)) return { ok: false, code: 'E_INVARIANT', detail: `band: the inserted trace is not one closed run (§4.2 S3 (9); C-0232)` };

  const report: TraceReport = {
    closure: closure.closure,
    arcs: closure.arcs,
    course: laid === undefined ? null : { laid: true, why: null, held: [], furtherCrossings: 0 },
    pull: { moved: 0, maxOffsetCm: 0 },
    smoothPasses,
    simplify: simplified,
    rungs,
    departureCm: dep,
    waterGates: wgs.length,
  };
  const enceinte: Enceinte = {
    id: encId,
    trace: chain,
    strips: { inner: { owner: stripOwner(encId, 'inner'), level: 1 }, outer: { owner: stripOwner(encId, 'outer'), level: 1 } },
    thicknessCm: cells.thicknessCm as Enceinte['thicknessCm'],
    setbackCm: { inner: cells.innerSetbackCm as Enceinte['thicknessCm'], outer: cells.outerSetbackGlacisCm as Enceinte['thicknessCm'] },
    gates: [...mains.map((g) => g.id), ...wgs.map((g) => g.id)],
    stage,
    lifecycle: generated(epoch),
  };
  const traced: Traced = { enceinte, gates: [...mains, ...wgs], waterGates: wgs, line, report };
  return { ok: true, value: { ...enceinte, traced }, warnings: committed.warnings };
}

/** A later wall's laid line that runs along an older wall's (M0-c-04 S16; J897): two walls on one line there, as a castle's curtain is with the town's (§2.7). */
export interface JoinedLine extends LaidLine {
  /** The older wall's closed line as committed: its own sides over water are its water gates, and serve the later wall too. Absent: the line shares none. */
  readonly joined?: readonly LatticePoint[];
}

/** A line ready for the checks, with what the report says of its making. */
interface MadeLine {
  readonly line: LatticePoint[];
  readonly smoothPasses: number;
  readonly simplify: TraceReport['simplify'];
  readonly rungs: readonly WallRung[];
}

/**
 * The laid line, as it is (C-0650), refused where it touches itself, crosses the core or a gate's two sides on it meet at
 * less than the simplify's floor (walls.json `trace/simplifyMinAngleCdeg`, 100°).
 */
function laidLine(line: readonly LatticePoint[], gatePins: ReadonlySet<string>, core: readonly LatticePoint[][], cells: WallCells): KernelResult<MadeLine> {
  const defect = defectOf(line, core);
  if (defect !== null) return { ok: false, code: 'E_SELF_INTERSECT', detail: defect === 'core' ? 'laid: the line crosses the core' : 'laid: the line touches itself' };
  const n = line.length;
  const floor = cosFloorOf(cells.minAngleCdeg);
  const sharp = line.find((q, i) => gatePins.has(key(q)) && !keepsFloor(line[i === 0 ? n - 1 : i - 1], q, line[i + 1 === n ? 0 : i + 1], floor));
  if (sharp !== undefined) return { ok: false, code: 'E_INVARIANT', detail: `laid: a gate's angle: the line's two sides at the gate ${key(sharp)} meet at less than ${String(cells.minAngleCdeg)} centidegrees` };
  return { ok: true, value: { line: [...line], smoothPasses: 0, simplify: { before: n, after: n, skipped: true }, rungs: [] }, warnings: [] };
}

/**
 * The line of a stage no course lies on (§4.4 S5a *Trace* (3); C-0650): the ring with its crossings made, smoothed with
 * its pins held; F-WALL's union-simplify where the smoothed line touches itself or crosses the core; the kernel's simplify.
 * Each gate holds its floor (C-0556; Q173): the line crosses each arterial as the boundary did. A trace the rung does not
 * repair is refused, the later rungs' class (M1, C-0085); a refusal of the rung's engine keeps its own words.
 */
function smoothedLine(ring: readonly LatticePoint[], pins: ReadonlySet<string>, gatePins: ReadonlySet<string>, core: readonly LatticePoint[][], ring0: readonly LatticePoint[], shores: readonly (readonly XY[])[], band: number, cells: WallCells, barred: readonly Polygon[], wet: ReturnType<typeof wetSides>): KernelResult<MadeLine> {
  const floors = pinFloors(ring, pinMask(ring, gatePins), cells.minAngleCdeg);
  const floorAt = new Map<string, number>();
  ring.forEach((q, i) => {
    if (!Number.isNaN(floors[i])) floorAt.set(key(q), floors[i]);
  });
  let line: LatticePoint[] = openRing(smoothPinned(ring, pinMask(ring, pins), cells.smoothPasses, ring0, band, barred, wet, floors));
  const rungs: WallRung[] = [];
  const banks = shores.map(thereAndBack);
  const defect = defectOf(line, core);
  if (defect !== null) {
    // A line whose angle at a gate is under the gate's floor does not hold either (C-0556): it crosses that arterial at a
    // spike the handed boundary did not — the pin's crossing lost, reported `pin_lost`.
    const breaksFloor = (cand: readonly LatticePoint[]): boolean => {
      const m = cand.length;
      return m >= 3 && cand.some((q, i) => {
        const f = floorAt.get(key(q));
        return f !== undefined && !keepsFloor(cand[i === 0 ? m - 1 : i - 1], q, cand[i + 1 === m ? 0 : i + 1], f);
      });
    };
    const un = unionOuter(line, ring.filter((p) => pins.has(key(p))), core);
    if (!un.ok && !(un.code === 'E_DEGENERATE' && (un.detail === 'empty' || un.detail === 'fixed'))) return err(un.code, un.detail);
    let why: WallRung['why'] | null = null;
    let refused: string | null = null;
    let cand: LatticePoint[] = line;
    if (un.ok) {
      const simple = simplifiedInBand(un.value, ring0, band, cells, barred, pins, floorAt, banks);
      refused = simple.refused;
      cand = simple.line ?? un.value;
      why = rungVerdict(cand, ring0, band, core, wet, shores) ?? (breaksFloor(cand) ? 'pin_lost' : null);
    } else {
      why = un.detail === 'fixed' ? 'pin_lost' : 'empty';
    }
    rungs.push({ rung: 'union_simplify', cause: defect, radiusCm: 0, held: why === null, ...(why === null ? {} : { why }), ...(refused === null ? {} : { simplifyRefused: refused }) });
    if (why !== null) {
      return { ok: false, code: 'E_SELF_INTERSECT', detail: `F-WALL: the trace ${defect === 'core' ? 'crosses the core' : 'touches itself'} after the union-simplify rung on the smoothed boundary (${why}); the later rungs are notBuilt('M1') (§5.2; C-0085)` };
    }
    line = cand;
  }
  // The topology-preserving simplify: the water and the reservations its obstacles, the pins kept, and held within the
  // band (C-0226 (4)); its result unused only when it still shows a defect.
  const before = line.length;
  const simple = simplifiedInBand(line, ring0, band, cells, barred, pins, floorAt, banks);
  const used = simple.line !== null && defectOf(simple.line, core) === null && wet.firstOver(simple.line) < 0 ? simple.line : null;
  line = used ?? line;
  return {
    ok: true,
    value: { line, smoothPasses: cells.smoothPasses, simplify: { before, after: line.length, skipped: used === null, ...(simple.refused === null ? {} : { refused: simple.refused }) }, rungs },
    warnings: [],
  };
}

/**
 * The kernel's topology-preserving simplify (§3.4) at walls.json's minimum segment and angle, with the barred rings as
 * its obstacles and the pins kept, held within the band of the boundary `ring` (the boundary as given): where a side of
 * its result is not proved to keep the band (`sideHolds`, C-0232 (2)), the removed vertex farthest from that side is
 * pinned and the simplify runs again (C-0226 (4)). Likewise a gate's floor (`floors`, the gate's point → the cosine of
 * its floor; C-0556): where a removal next to a gate takes the gate's angle under its floor (the simplify's floor holds
 * at a pin too, §4.4 (3); Q173), the removed vertex beside the gate on that side is pinned and the simplify runs again.
 * Null when the kernel refuses the line, or when a side not proved to keep the band has no removed vertex to pin (the
 * input's own side: the simplify cannot repair it; C-0232 (1)).
 */
export function simplifyInBand(line: readonly LatticePoint[], ring: readonly XY[], band: number, cells: WallCells, barred: readonly Polygon[], pins: ReadonlySet<string>, floors?: ReadonlyMap<string, number>): LatticePoint[] | null {
  return simplifiedInBand(line, ring, band, cells, barred, pins, floors).line;
}

/**
 * `simplifyInBand` with the kernel's refusal, its code and text, where that is why there is no line (C-0650); `banks` the
 * closed rings of the banks that stand for the boundary: a side proved to keep the band of one of them holds (C-0700).
 */
function simplifiedInBand(line: readonly LatticePoint[], ring: readonly XY[], band: number, cells: WallCells, barred: readonly Polygon[], pins: ReadonlySet<string>, floors?: ReadonlyMap<string, number>, banks: readonly (readonly XY[])[] = []): { readonly line: LatticePoint[] | null; readonly refused: string | null } {
  const none = { line: null, refused: null };
  const held = new Set(pins);
  const limit = bandLimit(band);
  for (let round = 0; round <= line.length; round += 1) {
    const s = simplify([...line, line[0]], cells.minSegmentCm as Cm, cells.minAngleCdeg, barred, indicesOf(line, held));
    if (!s.ok) return { line: null, refused: `${s.code} ${s.detail}` };
    const out = openRing(s.value);
    // The kept vertices' places in the input, in order.
    const at = out.map((q) => line.findIndex((p) => p.x === q.x && p.y === q.y));
    if (at.some((j) => j < 0)) return none;
    let worst = -1;
    for (let i = 0; i < out.length && worst < 0; i += 1) {
      const a = out[i];
      const b = out[i + 1 === out.length ? 0 : i + 1];
      if (sideHolds(a, b, ring, limit) || banks.some((r) => sideHolds(a, b, r, limit))) continue;
      // The removed vertices between a and b: pin the farthest from the side ab.
      const to = at[i + 1 === out.length ? 0 : i + 1];
      let worstD = -1;
      for (let j = at[i] + 1 === line.length ? 0 : at[i] + 1; j !== to; j = j + 1 === line.length ? 0 : j + 1) {
        const d = footOn(line[j], a, b).d2;
        if (d > worstD) {
          worstD = d;
          worst = j;
        }
      }
      if (worst < 0) return none;
    }
    if (worst < 0 && floors !== undefined && out.length >= 3) {
      // A gate's angle under its floor where the simplify removed a vertex beside it: that vertex pinned.
      const m = out.length;
      const L = line.length;
      for (let i = 0; i < m; i += 1) {
        const f = floors.get(key(out[i]));
        if (f === undefined) continue;
        const ia = i === 0 ? m - 1 : i - 1;
        const ic = i + 1 === m ? 0 : i + 1;
        if (keepsFloor(out[ia], out[i], out[ic], f)) continue;
        const before = at[i] === 0 ? L - 1 : at[i] - 1;
        const after = at[i] + 1 === L ? 0 : at[i] + 1;
        if (at[ia] !== before && !held.has(key(line[before]))) held.add(key(line[before]));
        else if (at[ic] !== after && !held.has(key(line[after]))) held.add(key(line[after]));
        else continue;
        worst = -2;
      }
      if (worst === -2) continue;
    }
    if (worst < 0) return { line: out, refused: null };
    held.add(key(line[worst]));
  }
  return none;
}

/** The owner a side's strip faces take (§4.8 "typed `wall_strip`"; C-0226 (9)): `wall_strip:<enceinte token>-<side>`. */
export function stripOwner(enceinte: Id, side: 'inner' | 'outer'): Id {
  const at = enceinte.indexOf(':');
  return `wall_strip:${at < 0 ? enceinte : enceinte.slice(at + 1)}-${side}`;
}

/** The pins' indices on a ring (for the kernel's simplify). */
function indicesOf(ring: readonly XY[], pins: ReadonlySet<string>): number[] {
  const out: number[] = [];
  ring.forEach((p, i) => {
    if (pins.has(key(p))) out.push(i);
  });
  return out;
}

/**
 * Is the committed wall anything but one closed run of three vertices or more? The last word on its shape after the
 * batch's own check and the gate read-back (N-8): a wall the insertion left in pieces is never a committed trace.
 */
function wallInPieces(k: Kernel, arena: PlatKey, chain: { role: string; entity: Id }): boolean {
  const r = k.resolve(chain, arena);
  return !(r.view === 'edges' && r.runs.length === 1 && r.runs[0].length >= 3);
}

/**
 * The first water gate whose committed `wall_gate` run is not exactly one edge joining its two `gate_end` vertices
 * (each resolving to one vertex), described; or null. Read through the façade inside the open batch (N-54 (1), strict).
 */
function looseGate(k: Kernel, arena: PlatKey, gates: readonly WaterGate[]): string | null {
  const p = k.plat(arena);
  const at = (v: number): string => `${String(p.vertices.x[v])},${String(p.vertices.y[v])}`;
  for (const g of gates) {
    const ends: number[] = [];
    for (const ordinal of [0, 1]) {
      const r = k.resolve({ role: 'gate_end', entity: g.id, ordinal }, arena);
      if (r.view !== 'vertices' || r.vertices.length !== 1) return `the water gate ${g.id}'s gate_end ${String(ordinal)} does not resolve to one vertex`;
      ends.push(r.vertices[0]);
    }
    const q = k.resolve({ role: 'wall_gate', entity: g.id }, arena);
    const edges: number[] = [];
    if (q.view === 'edges') for (const run of q.runs) for (const h of run) edges.push(h);
    if (edges.length !== 1) return `the water gate ${g.id}'s wall_gate run between ${at(ends[0])} and ${at(ends[1])} is ${String(edges.length)} edges, not its one chord`;
    const u = p.halfEdges.origin[edges[0]];
    const w = p.halfEdges.origin[edges[0] ^ 1];
    if (!((u === ends[0] && w === ends[1]) || (u === ends[1] && w === ends[0]))) return `the water gate ${g.id}'s wall_gate edge ${at(u)} → ${at(w)} does not join its two gate_end vertices ${at(ends[0])} and ${at(ends[1])}`;
  }
  return null;
}

/** The water gates standing on the chain's edges: on a line joined to an older wall's, that wall's among them. */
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
 * The first committed edge of `chain` lying over a barred ring ("x,y → x,y"), or null — an edge of a `wall_gate` run of
 * `gates` tested against the reservations only (the first `waterCount` rings are the water it may cross); read through
 * the façade inside the open batch (N-54 (1)).
 */
function committedWetEdge(k: Kernel, arena: PlatKey, chain: { role: string; entity: Id }, gates: readonly Id[], barred: readonly Polygon[], waterCount: number): string | null {
  const r = k.resolve(chain, arena);
  if (r.view !== 'edges') return `(the wall ${chain.entity} does not resolve to edges)`;
  const gated = new Set<number>();
  for (const g of gates) {
    const q = k.resolve({ role: 'wall_gate', entity: g }, arena);
    if (q.view === 'edges') for (const run of q.runs) for (const h of run) gated.add(h >> 1);
  }
  const every = wetSides(barred, 0);
  const reserved = wetSides(barred.slice(waterCount), 0);
  const p = k.plat(arena);
  for (const run of r.runs) {
    for (const h of run) {
      const a = { x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] };
      const b = { x: p.vertices.x[p.halfEdges.origin[h ^ 1]], y: p.vertices.y[p.halfEdges.origin[h ^ 1]] };
      if ((gated.has(h >> 1) ? reserved : every).over(a, b)) return `${key(a)} → ${key(b)}`;
    }
  }
  return null;
}

/** The registered strategy (§4.12's `EnceinteStrategy`, name `base`). */
export const baseEnceinte: EnceinteStrategy = Object.freeze({ trace: traceBase });
