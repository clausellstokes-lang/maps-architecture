// The S3 slice's commits through the façade (M0-c-02; §4.1's S1 and S3 batch rows, §4.2 S3 (9), §4.4 S5a for k = 1;
// C-0032, C-0033, C-0087):
//   L0 (S1's first batch): the arena's outer ring — the frame plus its context margin (§3.2 (9)) — one closed chain
//      carrying the structural `margin` role on the arena's Terrain entity, so every L0 face has a boundary before any
//      water exists;
//   L1 (S3's, one declared batch of independent ops): the map border — the frame rectangle, one closed chain carrying
//      the structural `border` role on the Terrain entity, laid across land and water alike (no L0 edge is added) —
//      and the main plaza as a barrier face: its closed ring carrying the structural `reserved` role, its vertices the
//      reservation's `attach` rows, the face owned by the reservation (C-0032 (12));
//   L1 (S5a, k = 1): the trace by the registered EnceinteStrategy `base` and the strip stand-in (C-0033), in one batch.
// The slice is M0-c-01's data (`s3Slice`); nothing here re-solves it. The wall's course may slide its gates along their
// routes: the commit hands back the slice with the gates where they stand, and every later stage reads that one (C-0650).
import { createRng, err, kernelOp, STAGES, type Committed, type ConcernId, type Kernel, type KernelResult, type KernelTx, type LatticePoint, type Overlay, type PlatKey, type StageId } from '@plat/kernel';
import type { ChainRef, Enceinte, Gate, Handle, Reservation, StreamOpts, WaterSet } from '@plat/model';
import { arenaReach } from '@plat/site';
import { lastWalled, quayCm } from '../siting/bank.js';
import { quot } from '../siting/geom.js';
import { PLAZA_AREA_BAND_HA } from '../siting/plaza.js';
import { withGatesAt } from '../siting/slice.js';
import type { S3Slice, Site } from '../siting/types.js';
import { heightAt, layCourse, type CourseInput } from './course.js';
import { crossParams, d2, dist, inside, lat, unitOf } from './plane.js';
import { layStrips, stripWidths, toFrame } from './strips.js';
import { BAND_SLACK_CM, bandMoved, baseEnceinte, courseCells, l1Spec } from './trace.js';
import type { CourseReport, EnceinteContext, LaidLine, StripsLaid, StripStop, Traced, TraceOptions, WaterGate, XY } from './types.js';
import { arenaVertices, GROUND, generated, waterRings } from './water.js';

/** The route nodes on each side of a gate's edge its way's corridor is taken along (4 × 25 m: past both strips). */
export const WAY_SPAN_NODES = 4;

/** The plaza reservation's address (M0-c-01's `plaza:0`, the slice's single main plaza). */
export const PLAZA_ID = 'plaza:0';

/** The context the trace runs in, for a site (§14's StageContext over the site's tables, rung and town key). */
export function siteContext(site: Site): EnceinteContext {
  const rng = createRng();
  return {
    doc: undefined,
    plats: {},
    stream: (concern: ConcernId, _entity: Handle, opts: StreamOpts) => rng.stream(site.townKey, STAGES.S3, concern, opts),
    streamOpts: (_concern: ConcernId, _entity: Handle, attempt = 0) => ({ reroll: 0, attempt, epoch: 0, salt: 0 }),
    tables: site.tables,
    rung: site.rungProfile,
    report: undefined,
    epoch: 0,
  };
}

function spec(arena: PlatKey, level: 0 | 1, stage: number, ops: KernelTx['ops'] = []): KernelTx {
  return {
    key: arena,
    level,
    ops,
    expect: [],
    onFail: 'reject',
    batch: { kind: 'stage', stage: stage as StageId },
    stage: stage as StageId,
    rederivesFrom: stage as StageId,
    workLimit: 10_000_000,
  };
}

/** The arena's outer ring: the frame plus its margin on every side (§3.2 (9); @plat/site's `arenaReach`), counter-clockwise. */
export function outerRing(site: Pick<Site, 'frame'>): LatticePoint[] {
  const r = arenaReach(site.frame);
  return [
    { x: -r.x, y: -r.y },
    { x: r.x, y: -r.y },
    { x: r.x, y: r.y },
    { x: -r.x, y: r.y },
  ] as LatticePoint[];
}

/**
 * S1's first L0 batch (§4.1): the outer ring, one closed `margin` chain on the arena's Terrain entity. Returns its
 * ChainRef.
 */
export function commitOuterRing(site: Site, k: Kernel, arena: PlatKey = GROUND): KernelResult<ChainRef> {
  const chain: ChainRef = { role: 'margin', entity: site.terrain.id };
  const r = k.tx(spec(arena, 0, STAGES.S1), (o) => k.geom.insertChain(o, outerRing(site), [chain], 'mandatory', { closed: true }));
  if (!r.ok) return err(r.code, r.detail);
  return { ok: true, value: chain, warnings: r.warnings };
}

/** What S3's L1 batch wrote: the border's chain and the plaza's reservation record. */
export interface S3Batch {
  readonly border: ChainRef;
  readonly plaza: Reservation;
}

/**
 * S3's L1 batch (§4.1; C-0032 (12)): the map border and the plaza's barrier face, independent ops of one declared batch
 * (the border's and the plaza's insertChain, the plaza face's setOwner, in the batch's canonical order).
 */
export function commitS3Batch(slice: S3Slice, k: Kernel, arena: PlatKey = GROUND): KernelResult<S3Batch> {
  const site = slice.site;
  const border: ChainRef = { role: 'border', entity: site.terrain.id };
  const ring = slice.plaza.ring;
  const knots = ring.map((_p, i) => ({ index: i, role: 'attach', ordinal: i, entity: PLAZA_ID }));
  // A point well inside the plaza (its vertices' mean: the plaza is convex), where its face is found after the insert.
  let cx = 0;
  let cy = 0;
  for (const p of ring) {
    cx += p.x;
    cy += p.y;
  }
  const inner = { x: Math.round(quot(cx, ring.length, 'count', 'plaza centre')), y: Math.round(quot(cy, ring.length, 'count', 'plaza centre')) } as LatticePoint;
  const ops = [
    kernelOp('insertChain', [1, 0], 0, (o) => k.geom.insertChain(o, site.frameRing, [border], 'mandatory', { closed: true })),
    kernelOp('insertChain', [2, 0], 0, (o) => k.geom.insertChain(o, ring, [{ role: 'reserved', entity: PLAZA_ID }], 'mandatory', { closed: true, knots })),
    kernelOp('setOwner', [2, 0], 1, (o) => {
      const loc = k.geom.pointLocate(arena, 1, inner);
      if (loc.on !== 'face' || loc.level !== 1) return { ok: false, code: 'E_INVARIANT', detail: 'S3: the plaza\'s barrier face was not found inside its ring' };
      return k.geom.setOwner(o, [loc.face], PLAZA_ID);
    }),
  ];
  const r = k.tx(spec(arena, 1, STAGES.S3, ops));
  if (!r.ok) return err(r.code, r.detail);
  const band = PLAZA_AREA_BAND_HA[site.rung];
  const plaza: Reservation = {
    id: PLAZA_ID,
    kind: 'plaza',
    face: { owner: PLAZA_ID, level: 1 },
    areaBandM2: [band[0] * 10_000, band[1] * 10_000],
    attach: ring.map((_p, i) => ({ role: 'attach', entity: PLAZA_ID, ordinal: i })),
    stage: STAGES.S3 as Reservation['stage'],
    lifecycle: generated(0),
  };
  return { ok: true, value: { border, plaza }, warnings: r.warnings };
}

/** The options of `commitS3Slice`. */
export interface CommitOptions {
  /** `present`: the arena already holds the outer ring (and any L0 water S1 laid); default `commit`. */
  readonly outerRing?: 'commit' | 'present';
  /** The water S1 laid on L0 (the trace's crossings, C-0087); default none. */
  readonly water?: WaterSet;
  readonly key?: PlatKey;
}

/** Everything the slice's commits wrote. */
export interface S3Commit {
  readonly margin: ChainRef;
  readonly border: ChainRef;
  readonly plaza: Reservation;
  readonly enceinte: Enceinte;
  /** Main gates (one per gate site, in order), then the water gates. */
  readonly gates: readonly Gate[];
  readonly waterGates: readonly WaterGate[];
  readonly traced: Traced;
  readonly strips: StripsLaid;
  /** The slice as its wall was laid: every later stage reads this one, never the slice the commit was handed. */
  readonly slice: S3Slice;
}

/**
 * A kernel whose batches are parts of one batch already open, `o` its overlay (C-0650): `tx` runs the callback it is given
 * there and passes a refusal on, every other call is the kernel's own. The callback that opened `o` returns a part's
 * refusal as its own, so the batch undoes every part. A declared batch inside is refused.
 */
export function partsOfBatch(k: Kernel, o: Overlay): Kernel {
  const tx = <T>(_spec: KernelTx, fn?: (overlay: Overlay) => KernelResult<T>): KernelResult<Committed<T | KernelResult<unknown>[]>> => {
    if (fn === undefined) return err('E_INVARIANT', 'partsOfBatch: a declared batch inside an open one');
    const r = fn(o);
    return r.ok ? { ok: true, value: { record: null, value: r.value }, warnings: r.warnings } : err(r.code, r.detail);
  };
  return Object.freeze({ ...k, tx }) as Kernel;
}

/** How far each way of its gate a street's line reaches at the least (cm): a gate may move 120 m. */
export const STREET_REACH_CM = 15_000;
/** A street's crossing of the wall counts as its gate's this near the gate's point (cm). */
export const OWN_CROSSING_CM = 60;

/** The part of a street from the last point `STREET_REACH_CM` or more before its side `side` to the first so far after it. */
export function streetAbout(path: readonly LatticePoint[], side: number, at: XY): LatticePoint[] {
  const run = (from: number, step: 1 | -1): number => {
    let i = from;
    let far = dist(at, path[i]);
    while (far < STREET_REACH_CM && i + step >= 0 && i + step < path.length) {
      far += dist(path[i], path[i + step]);
      i += step;
    }
    return i;
  };
  return path.slice(run(side, -1), run(side + 1, 1) + 1);
}

/** Where a street passes from one side of a closed line to the other, in its order. */
export function streetCrossings(street: readonly XY[], line: readonly XY[]): XY[] {
  // The places where the street meets the line, and between each two of them a point that says on which side it runs.
  const cuts: XY[] = [street[0]];
  for (let i = 0; i + 1 < street.length; i += 1) {
    const a = street[i];
    const b = street[i + 1];
    const met: number[] = [];
    line.forEach((c, j) => {
      const x = crossParams(a, b, c, line[j + 1 === line.length ? 0 : j + 1]);
      if (x !== null) met.push(x.t);
    });
    met.sort((p, q) => p - q);
    for (const t of [...met, 1]) cuts.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
  }
  const out: XY[] = [];
  let side: boolean | null = null;
  for (let i = 0; i + 1 < cuts.length; i += 1) {
    // A stretch of a centimetre says nothing: the line's vertex met on two of its sides.
    if (d2(cuts[i], cuts[i + 1]) < 1) continue;
    const now = inside(line, { x: (cuts[i].x + cuts[i + 1].x) * 0.5, y: (cuts[i].y + cuts[i + 1].y) * 0.5 });
    if (side !== null && now !== side) out.push(cuts[i]);
    side = now;
  }
  return out;
}

/** The course of a stage 1's wall where it holds: the slice with its gates moved and the laid line; and what the report says. */
interface Stage1Course {
  readonly laid: { readonly slice: S3Slice; readonly line: LaidLine } | null;
  readonly report: CourseReport;
}

/** A route ending at the rim runs on to the frame's edge (S4's through-road to the margin): the point it ends at, added to `path`. */
function runToFrame(path: XY[], frame: readonly XY[]): void {
  if (path.length < 2) return;
  const a = path[path.length - 2];
  const b = path[path.length - 1];
  const d = unitOf({ x: b.x - a.x, y: b.y - a.y });
  const f = d === null ? null : toFrame(b, d, frame);
  if (f !== null && (f.x !== b.x || f.y !== b.y)) path.push(lat(f));
}

/** A route as the road S4 lays on it: its nodes' points, then the run to the frame's edge. */
function roadOf(slice: S3Slice, route: S3Slice['routes'][number]): LatticePoint[] {
  const path = route.nodes.map((n) => slice.lattice.points[n]);
  runToFrame(path, slice.site.frameRing);
  return path;
}

/**
 * What stage 1's course is laid from (C-0650): the slice's rounded outline, its gates and their routes (a gate may move along its
 * route's own nodes only, `withGatesAt`), the water and the arena's vertices, the plaza, the ground; the map's border with the outer strip's width as its clearance; walls.json's
 * numbers. The rivers that bound stage 1 (`S3Slice.bank`) with the outer strip's width too, the wall's own clear ground; where town is to
 * stand between this wall and the next at the river, with the next one's quay and the least distance between two walls.
 */
export function courseInputOf(slice: S3Slice, k: Kernel, arena: PlatKey, water: WaterSet): CourseInput {
  const site = slice.site;
  const { points } = slice.lattice;
  const { outer } = stripWidths(site.tables.table('walls').row('era.default'));
  const last = lastWalled(site);
  const before = slice.bank?.between === true && last > 1 ? quayCm(site, last, false) + site.tables.table('walls').num('gateLaw', 'wallsApartM') * 100 : outer;
  return {
    edge: slice.levelSet.outline,
    streets: slice.gates.map((g) => {
      const r = slice.routes.find((q) => q.ordinal === g.ordinal);
      return { at: g.at, line: r === undefined ? g.edge.map((n) => points[n]) : streetAbout(r.nodes.map((n) => points[n]), g.routeIndex, g.at) };
    }),
    ways: slice.routes.map((r) => r.nodes.map((n) => points[n])),
    waters: waterRings(water, k, arena),
    core: [slice.plaza.ring],
    height: heightAt(site.terrain),
    near: arenaVertices(k, arena),
    frame: { ring: site.frameRing, clearanceCm: outer },
    ...(slice.bank === null ? {} : { apart: slice.bank.rivers.map((r) => ({ ring: r.ring, cm: r.quayCm === undefined ? before : outer })) }),
    ...courseCells(site),
  };
}

/**
 * The course of stage 1's wall, or why it is not taken (§4.4 S5a *Trace*; C-0650): `layCourse`'s own reason, a street that
 * does not cross the line at its own gate, a gate more than 60 cm off its route (`withGatesAt`). A street that crosses the
 * line once more elsewhere is counted.
 */
function courseOf(slice: S3Slice, k: Kernel, arena: PlatKey, water: WaterSet): Stage1Course {
  const input = courseInputOf(slice, k, arena, water);
  const c = layCourse(input);
  if ('why' in c) return { laid: null, report: { laid: false, why: c.why, held: [], furtherCrossings: 0 } };
  const near = OWN_CROSSING_CM * OWN_CROSSING_CM;
  // Read on the roads S4 lays: a gate may stand at its route's last node, on the lattice's rim, where the road runs on.
  const passed = new Map(slice.routes.map((r) => [r.ordinal, streetCrossings(roadOf(slice, r), c.line)]));
  const lost = slice.gates.findIndex((g, i) => !(passed.get(g.ordinal) ?? streetCrossings(input.streets[i].line, c.line)).some((q) => d2(q, c.gates[i]) <= near));
  // Streets share their first stretch: a place is counted once.
  const further = new Set([...passed.values()].flat().filter((q) => c.gates.every((g) => d2(q, g) > near)).map((q) => `${String(Math.round(q.x))},${String(Math.round(q.y))}`)).size;
  const not = (why: string): Stage1Course => ({ laid: null, report: { laid: false, why, held: c.held, furtherCrossings: further } });
  if (lost >= 0) return not(`the street of gate ${String(slice.gates[lost].ordinal)} does not cross the line at its own gate`);
  const moved = withGatesAt(slice, c.gates);
  if (!moved.ok) return not(`${moved.code} ${moved.detail}`);
  return { laid: { slice: moved.value, line: { line: c.line, edge: input.edge, crossings: c.crossings, shores: c.shores } }, report: { laid: true, why: null, held: c.held, furtherCrossings: further } };
}

/** What `traceWithStrips` gives: `slice` the one its wall was laid with, the gates where they stand. */
type Stage1Wall = Pick<S3Commit, 'enceinte' | 'gates' | 'waterGates' | 'traced' | 'strips' | 'slice'>;

/**
 * S5a's trace for the slice and its strips (§4.4 S5a for k = 1; C-0033, C-0226 (2), (10), C-0650). The arena must already
 * hold S3's L1 batch. Trace and strips are ONE batch, so a refusal of the strips leaves nothing of the line behind, and
 * each form of the line is a batch of its own: (1) the course (`courseOf`), its gates moved along their routes; (2) where
 * no course lies or its batch is refused, the trace on the slice's outline with the gates where they were; (3) that trace
 * once more with a slack, where the insertion alone moved it past its band (C-0567); the course has no such second try,
 * for the slack reaches only steps a laid line skips. The report says which form stands and why the course does not. The
 * refusal given back is the second form's. The warnings are the batch's, one entry a code, the trace's first.
 */
export function traceWithStrips(slice: S3Slice, k: Kernel, arena: PlatKey, water: WaterSet, plaza: Reservation): KernelResult<Stage1Wall> {
  const form = (s: S3Slice, extra: TraceOptions): KernelResult<Stage1Wall> => {
    const r = k.tx(l1Spec(arena, STAGES.S5), (o) => wallOf(s, partsOfBatch(k, o), arena, water, plaza, extra));
    return r.ok ? { ok: true, value: r.value.value as Stage1Wall, warnings: r.warnings } : err(r.code, r.detail);
  };
  const told = (r: KernelResult<Stage1Wall>, course: CourseReport): KernelResult<Stage1Wall> =>
    r.ok ? { ...r, value: { ...r.value, traced: { ...r.value.traced, report: { ...r.value.traced.report, course } } } } : r;
  const { laid, report } = courseOf(slice, k, arena, water);
  let course = report;
  if (laid !== null) {
    const r = form(laid.slice, { laid: laid.line });
    if (r.ok) return told(r, course);
    course = { ...course, laid: false, why: `${r.code} ${r.detail}` };
  }
  const first = form(slice, {});
  const second = bandMoved(first) ? form(slice, { bandSlackCm: BAND_SLACK_CM }) : first;
  return told(second.ok ? second : first, course);
}

/**
 * One form of the wall, written through `k`: the registered strategy `base` on S3's outline and gate sites around the
 * plaza, then the strip stand-in — the strips stopping at each main gate's way, taken along the gate route's own lattice
 * edge at the gate with half the `through` class's widest corridor at the rung (C-0226 (10)), at each water gate's water,
 * and the glacis at the map border.
 */
function wallOf(slice: S3Slice, k: Kernel, arena: PlatKey, water: WaterSet, plaza: Reservation, extra: TraceOptions): KernelResult<Stage1Wall> {
  const site = slice.site;
  const traced = baseEnceinte.trace(
    slice.levelSet.outline,
    slice.gateSites,
    [plaza],
    site.terrain,
    water,
    { waterfront: 'open', placement: 'aroundAll' },
    siteContext(site),
    k,
    { key: arena, ...extra },
  );
  if (!traced.ok) return err(traced.code, traced.detail);
  const t = traced.value.traced;
  // The stops: each main gate's way along its route's lattice edge at the gate, each water gate's water.
  const half = Math.round(site.tables.table('ways').pair('through', `widthM.${site.rung}`)[1] * 50);
  const stops: StripStop[] = [];
  const corridors: Extract<StripStop, { kind: 'way' }>[] = [];
  const toRim = (path: XY[]): void => runToFrame(path, site.frameRing);
  slice.gates.forEach((g, i) => {
    // The way's centreline near the gate: its route's lattice nodes within WAY_SPAN_NODES of the gate's edge on each
    // side (the route S4 commits, C-0226 (10)).
    const route = slice.routes.find((r) => r.ordinal === g.ordinal);
    const nodes = route === undefined ? [g.edge[0], g.edge[1]] : route.nodes.slice(Math.max(0, g.routeIndex - WAY_SPAN_NODES), g.routeIndex + 2 + WAY_SPAN_NODES);
    const path: XY[] = nodes.map((n) => slice.lattice.points[n]);
    if (route !== undefined && nodes[nodes.length - 1] === route.nodes[route.nodes.length - 1]) toRim(path);
    stops.push({ kind: 'way', gate: t.gates[i].id, at: g.at, path, halfWidthCm: half });
    // The way along its whole length (RQ5; §4.8: the strips stop at a way's corridor wherever it runs inside their width).
    if (route !== undefined) {
      const whole: XY[] = route.nodes.map((n) => slice.lattice.points[n]);
      toRim(whole);
      corridors.push({ kind: 'way', gate: t.gates[i].id, at: g.at, path: whole, halfWidthCm: half });
    }
  });
  const rings = waterRings(water, k, arena);
  // Every water face stops the strips (the river is a water gate's corridor, C-0087; a shore the trace follows carries
  // no strip on its water side): the stop names the body.
  for (const r of rings) stops.push({ kind: 'water', gate: r.body, ring: r.ring });
  const strips = layStrips(t.enceinte, site.tables.table('walls').row('era.default'), k, { key: arena, stops, frame: site.frameRing, corridors });
  if (!strips.ok) return err(strips.code, strips.detail);
  return {
    ok: true,
    value: { enceinte: t.enceinte, gates: t.gates, waterGates: t.waterGates, traced: t, strips: strips.value, slice },
    warnings: [...traced.warnings, ...strips.warnings],
  };
}

/**
 * The S3 slice's commits (see the module comment): the outer ring (unless present), S3's L1 batch, then the trace and
 * its strips (`traceWithStrips`).
 */
export function commitS3Slice(slice: S3Slice, k: Kernel, opts: CommitOptions = {}): KernelResult<S3Commit> {
  const site = slice.site;
  const arena = opts.key ?? GROUND;
  const water: WaterSet = opts.water ?? { bodies: [], bridges: [] };
  let margin: ChainRef = { role: 'margin', entity: site.terrain.id };
  if (opts.outerRing !== 'present') {
    const m = commitOuterRing(site, k, arena);
    if (!m.ok) return err(m.code, m.detail);
    margin = m.value;
  }
  const s3 = commitS3Batch(slice, k, arena);
  if (!s3.ok) return err(s3.code, s3.detail);
  const tail = traceWithStrips(slice, k, arena, water, s3.value.plaza);
  if (!tail.ok) return err(tail.code, tail.detail);
  return { ok: true, value: { margin, border: s3.value.border, plaza: s3.value.plaza, ...tail.value }, warnings: tail.warnings };
}
