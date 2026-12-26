// The district a plan is made on (§4.6 step 8; M0-b-03, hardening round S10): the kernel's net of the district's L1 faces
// (kernel/src/faces/net.ts) and beside it what S8 reads of the town there — the ways as whole lines with their widths,
// the seams with their portals, the junction rows — read from the arena once and then changed by the plan's own lanes
// alone. Nothing here writes to an arena. In the dark: only its tests call it.
//
// THE READINGS ARE TODAY'S, each on the copy instead of the arena:
// * a line is `chainRuns`' reading of a way (portals.ts), its runs in the arena's own run order and direction;
// * the state of a line's end is kerb.ts `junctionEnd`'s: another line of level 1 passes there and no other way ends;
// * the portals on a line's run and whether it bounds are `spinePortals`' (N-57 (1)(a), C-0329);
// * the seam a lane end's portal goes to is `portalSeamAt`'s (C-0298, N-57 (1)(b));
// * a lane end's junction is bentCutFabric.ts `junctionAt`'s: the vertex's row where it has one, else a new one.
// The tests hold each equal to the arena.
//
// WHICH ROWS ARE LINES. The ways of a pair are its rows of ordinal 0: a way of level 1, or a way of level 0 that has a
// width. A shore and the frame are no line, and — as in `junctionEnd` — nothing of level 0 makes a junction of an end.
// A way of level 1 without a width is a line of half-width 0: it can bound and hold portals and buffers nothing.
//
// WHAT CAN CHANGE. A lane ends on the outline or on an earlier lane, so only at vertices of the faces' rings, and of those
// the net holds every edge. So an end of a line on a ring's vertex is read from the net each time it is asked, for a lane
// can change it, and an end elsewhere is read once (`FarEnd`). The lines that pass such a far end are read too: a portal
// of theirs near it counts on the line that ends there.
//
// THE POINTS OF A RUN ARE FROZEN where the array is built, and so is a line's list of runs: sides.ts `lengthAtKept` keeps the
// arc lengths of a line by the identity of its array, so an array edited in place would be read stale. A line that gains a
// vertex gets a new array.
import { compareKeys, err, faceWalk, idOf, ok, outgoing, resolve, rowKey, rowsOn, type FaceId, type Id, type KernelResult, type LatticePoint, type Plat, type PlatKey, type VertexId } from '@plat/kernel';
import type { Seam } from '@plat/model';
import type { KerbPortal } from '../planner.js';
import { lengthAtKept } from '../sides.js';
import type { FaceNet, NetCut, NetRow, PlanParts } from './parts.js';

/** Where a line has a point; `vertex` numbers it in the net if one of the district's rings passes there, and is −1 elsewhere. */
export interface LinePoint extends LatticePoint {
  readonly vertex: number;
}

/** An end of a run (of a closed run its start) that stands on no ring of the district's faces, as the arena holds it. */
export interface FarEnd {
  /** Does the run end there at a junction (`lineEnds`)? */
  readonly junction: boolean;
  /** The other lines through the vertex, by their ways' ids. */
  readonly lines: readonly number[];
}

/** One run of a line: a closed one ends on its first point again, as `chainRuns` gives it. */
export interface TownRun {
  readonly points: readonly LinePoint[];
  readonly closed: boolean;
  /** Its first and its last vertex (of a closed run the first alone) where it stands on no ring; null where it does, for the net tells there. */
  readonly far: readonly [FarEnd | null, FarEnd | null];
}

/** A way as one line. */
export interface TownLine {
  readonly id: Id;
  readonly halfWidthCm: number;
  /** Does it bound or touch a face of the district? False for a line read only because it passes a far end of one that does. */
  readonly touches: boolean;
  /** In the arena's run order; replaced whole when a lane ends on the line. */
  runs: readonly TownRun[];
  /** The seams whose run holds the way, in the caller's order. */
  readonly seams: readonly number[];
}

/** A portal; one record however many seams hold it. */
export interface TownPortal {
  /** The arena's portal, null for one of the plan's. */
  readonly id: Id | null;
  readonly at: LatticePoint;
  readonly widthCm: number;
  /** The line a portal of the plan's is recorded under, −1 for the arena's. */
  readonly line: number;
}

/** A seam that holds a line of the district. */
export interface TownSeam {
  readonly id: Id;
  readonly sides: readonly [Id, Id | null];
  readonly lines: readonly number[];
  readonly portals: TownPortal[];
}

/** A junction row on a vertex of a ring. */
export interface TownJunction {
  /** The arena's row, null for a junction of the plan's. */
  readonly given: Id | null;
  /** Of the plan's own: the lines that meet there as `Junction.arms` lists them; empty for the arena's, which S8 leaves as it is. */
  readonly arms: number[];
}

/** One end of a lane. */
export interface TownLaneEnd {
  readonly vertex: number;
  readonly junction: TownJunction;
  /** Did the lane make the junction? */
  readonly fresh: boolean;
  readonly portal: { readonly seam: number; readonly portal: TownPortal } | null;
}

/** A lane of the plan: its cut on the net, its line, its ends in the cut's direction. */
export interface TownLane {
  readonly cut: NetCut;
  readonly line: number;
  readonly ends: readonly [TownLaneEnd, TownLaneEnd];
  /** The lines its ends lengthened, each with its runs as they stood, in order. */
  readonly was: readonly { readonly line: number; readonly runs: readonly TownRun[] }[];
}

/** A lane as the caller gives it: `spines` the lines its first and its last end were planned on, −1 for none. */
export interface LaneAsk {
  readonly id: Id;
  readonly widthCm: number;
  readonly spines: readonly [number, number];
}

/** A district's copy. */
export interface Town {
  readonly district: Id;
  readonly net: FaceNet;
  readonly lines: TownLine[];
  readonly lineOf: Map<Id, number>;
  readonly seams: readonly TownSeam[];
  /** By the net's vertex. */
  readonly junctions: Map<number, TownJunction>;
  /** The districts across the district's own seams that a vertex read stands on, by the net's vertex. */
  readonly across: ReadonlyMap<number, readonly Id[]>;
  /** The owners of the faces beyond the outline (`FaceNet.far`). */
  readonly ownerOf: ReadonlyMap<FaceId, Id>;
  /** The lanes, in order: `undoLane` takes the last. */
  readonly lanes: TownLane[];
}

function check(holds: boolean, why: string): asserts holds {
  if (!holds) throw new RangeError(`plan/town: ${why}`);
}

// ---- reading rows ---------------------------------------------------------------------------------------------------------

/** The rows of level ≤ 1 on each edge of level ≤ 1 that leaves a vertex of the arena. */
function arenaStar(p: Plat, v: VertexId): NetRow[][] {
  const edges = outgoing(p, v).filter((h) => p.halfEdges.level[h >> 1] <= 1);
  return edges.map((h) => rowsOn(p, 'edge', h).filter((r) => p.roles.level[r] <= 1).map((r) => ({ ...rowKey(p, r), level: p.roles.level[r] }) as NetRow));
}

/** The same of a ring's vertex, on the net. */
function netStar(net: FaceNet, v: number): (readonly NetRow[])[] {
  return net.out[v].filter((h) => net.pairLevel[h >> 1] <= 1).map((h) => net.rows[h >> 1]);
}

/** The ways that are lines (the module comment) on some edges, by id. */
function waysOf(edges: readonly (readonly NetRow[])[], widths: Pick<ReadonlyMap<Id, number>, 'has'>): Id[] {
  const ids = new Set<Id>();
  for (const rows of edges) for (const r of rows) if (r.role === 'way' && r.ordinal === 0 && (r.level === 1 || widths.has(r.entity))) ids.add(r.entity);
  return [...ids].sort(compareKeys);
}

/** kerb.ts `junctionEnd` of a way that ends at a vertex, on the vertex's edges. */
function junctionAmong(edges: readonly (readonly NetRow[])[], way: Id): boolean {
  const count = new Map<string, number>();
  for (const rows of edges) {
    for (const r of rows) {
      if (r.level !== 1 || r.ordinal !== 0 || (r.role === 'way' && r.entity === way)) continue;
      const k = `${r.role}:${r.entity}`;
      count.set(k, (count.get(k) ?? 0) + 1);
    }
  }
  return [...count.values()].some((n) => n >= 2) && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'));
}

// ---- the reading of a district -----------------------------------------------------------------------------------------------

/**
 * The district on arena `plat` as it stands (the module comment): the net of its L1 faces, the lines that bound or touch
 * them, the seams that hold a line, the junction rows on their rings, the districts across. `widths` is S8's map (way →
 * cm), `seams` its records with the portals so far. Asserts what `readNet` asserts: a face at least, none with content
 * finer than level 1.
 */
export function readDistrict(plat: Plat, key: PlatKey, district: Id, widths: ReadonlyMap<Id, number>, seams: readonly Seam[], parts: Pick<PlanParts, 'readNet'>): Town {
  const O = plat.halfEdges.origin;
  const facesOf = (owner: Id): FaceId[] => {
    const r = resolve(plat, { owner, level: 1 }, key);
    return r.view === 'faces' ? r.faces : [];
  };
  const pointAt = (ref: Seam['portals'][number]['at']): LatticePoint | null => {
    const r = resolve(plat, ref, key);
    if (r.view !== 'vertices' || r.vertices.length !== 1) return null;
    return { x: plat.vertices.x[r.vertices[0]], y: plat.vertices.y[r.vertices[0]] } as LatticePoint;
  };
  const net = parts.readNet(plat, 1, facesOf(district));

  // The vertices of the rings, and the lines that bound or touch: those on the edges leaving them.
  const ringVertex = new Map<VertexId, number>();
  net.side.forEach((f, h) => {
    if (f >= 0) ringVertex.set(net.vertexRef[net.origin[h]], net.origin[h]);
  });
  const touching = waysOf([...ringVertex.values()].flatMap((v) => netStar(net, v)), widths);

  // The lines: those, and what passes the far ends of their runs.
  const lineOf = new Map<Id, number>();
  const runsOf = (id: Id): VertexId[][] => {
    const r = resolve(plat, { role: 'way', entity: id }, key);
    return r.view === 'edges' ? r.runs.map((run) => [...run.map((h) => O[h]), O[run[run.length - 1] ^ 1]]) : [];
  };
  const farEnds = (vs: readonly VertexId[]): VertexId[] => [vs[0], vs[vs.length - 1]].filter((v) => !ringVertex.has(v));
  const passing = waysOf(touching.flatMap(runsOf).flatMap(farEnds).flatMap((v) => arenaStar(plat, v)), widths).filter((id) => !touching.includes(id));
  [...touching, ...passing].forEach((id, i) => lineOf.set(id, i));

  // The seams that hold a line, each portal at its vertex.
  const portals = new Map<Id, TownPortal | null>();
  const portalOf = (q: Seam['portals'][number]): TownPortal[] => {
    if (!portals.has(q.id)) {
      const at = pointAt(q.at);
      portals.set(q.id, at === null ? null : { id: q.id, at, widthCm: q.widthCm, line: -1 });
    }
    const known = portals.get(q.id);
    return known === undefined || known === null ? [] : [known];
  };
  const held = seams.flatMap((s): TownSeam[] => {
    const on = new Set(s.edges.flatMap((e) => (e.chain.role === 'way' ? [lineOf.get(e.chain.entity) ?? -1] : [])).filter((l) => l >= 0));
    return on.size === 0 ? [] : [{ id: s.id, sides: s.sides, lines: [...on].sort((a, b) => a - b), portals: s.portals.flatMap(portalOf) }];
  });

  // Each line whole.
  const lines: TownLine[] = [];
  for (const [id, li] of lineOf) {
    const touches = li < touching.length;
    const farEnd = (v: VertexId): FarEnd | null => {
      if (ringVertex.has(v)) return null;
      const star = arenaStar(plat, v);
      const through = touches ? waysOf(star, widths).filter((w) => w !== id).map((w) => lineOf.get(w) as number) : [];
      return { junction: junctionAmong(star, id), lines: through };
    };
    const runs = runsOf(id).map((vs): TownRun => {
      const closed = vs[0] === vs[vs.length - 1];
      const points = vs.map((v): LinePoint => ({ x: plat.vertices.x[v], y: plat.vertices.y[v], vertex: ringVertex.get(v) ?? -1 }) as LinePoint);
      return { points: Object.freeze(points), closed, far: [farEnd(vs[0]), closed ? null : farEnd(vs[vs.length - 1])] };
    });
    lines.push({ id, halfWidthCm: (widths.get(id) ?? 0) / 2, touches, runs: Object.freeze(runs), seams: held.flatMap((s, i) => (s.lines.includes(li) ? [i] : [])) });
  }

  // The junction rows; the far sides.
  const junctions = new Map<number, TownJunction>();
  for (const [v, n] of ringVertex) {
    const row = rowsOn(plat, 'vertex', v).map((r) => rowKey(plat, r)).find((k) => k.role === 'junction');
    if (row !== undefined) junctions.set(n, { given: row.entity, arms: [] });
  }
  const across = new Map<number, Id[]>();
  for (const other of new Set(held.flatMap((s) => farSides(s, district)))) {
    const ring = new Set(facesOf(other).flatMap((f) => faceWalk(plat, 1, f).flat()).map((h) => ringVertex.get(O[h])));
    for (const v of ring) if (v !== undefined) across.set(v, [...(across.get(v) ?? []), other]);
  }
  const ownerOf = new Map<FaceId, Id>();
  for (const f of net.far) if (f >= 0 && plat.faces[1].owner[f] >= 0) ownerOf.set(f, idOf(plat, plat.faces[1].owner[f]));
  return { district, net, lines, lineOf, seams: held, junctions, across, ownerOf, lanes: [] };
}

/** The district on the far side of one of its seams: none for another district's seam, or where no district lies there. */
function farSides(s: Pick<TownSeam, 'sides'>, own: Id): Id[] {
  if (!s.sides.includes(own)) return [];
  const other = s.sides[0] === own ? s.sides[1] : s.sides[0];
  return other === null ? [] : [other];
}

// ---- what the copy says now --------------------------------------------------------------------------------------------------

/** The lines through a vertex of a ring, by their ways' ids. */
export function linesAt(town: Town, vertex: number): number[] {
  return waysOf(netStar(town.net, vertex), town.lineOf).flatMap((id) => town.lineOf.get(id) ?? []);
}

/** Is each end of a line's run a junction end (it takes no cap)? False, false for a closed run, as the kernel's reading. */
export function lineEnds(town: Town, line: number, run: number): [boolean, boolean] {
  const l = town.lines[line];
  const r = l.runs[run];
  if (r.closed) return [false, false];
  const end = (far: FarEnd | null, q: LinePoint): boolean => (far === null ? junctionAmong(netStar(town.net, q.vertex), l.id) : far.junction);
  return [end(r.far[0], r.points[0]), end(r.far[1], r.points[r.points.length - 1])];
}

const same = (a: LatticePoint, b: LatticePoint): boolean => a.x === b.x && a.y === b.y;

/** The lists of points `wholeLine` put together, by the list of runs they were made of. */
const WHOLE = new WeakMap<readonly TownRun[], readonly LinePoint[]>();

/** A line's points, its runs end to end (portals.ts `chainLine`): of one run its own array, else one array as long as the runs stand. */
export function wholeLine(runs: readonly TownRun[]): readonly LinePoint[] {
  if (runs.length === 1) return runs[0].points;
  let whole = WHOLE.get(runs);
  if (whole === undefined) {
    whole = Object.freeze(runs.flatMap((r) => r.points));
    WHOLE.set(runs, whole);
  }
  return whole;
}

/** The portals of every seam that holds the line and stand on it, each once: the plan's recorded under it first (`kerbPortals`). */
function portalsOnLine(town: Town, line: number): TownPortal[] {
  const l = town.lines[line];
  const own = town.lanes.flatMap((x) => x.ends).flatMap((e) => (e.portal !== null && e.portal.portal.line === line ? [e.portal.portal] : []));
  const on = l.seams.flatMap((s) => town.seams[s].portals).filter((q) => l.runs.some((r) => r.points.some((z) => same(z, q.at))));
  return [...new Set([...own, ...on])];
}

/**
 * The portals the planner's gap reads on a run of a line that touches the district, and whether the run bounds it:
 * `spinePortals` on the copy. `reachCm` is the gap at a portal of a lane's width.
 */
export function runPortals(town: Town, line: number, run: number, reachCm: (laneWidthCm: number) => number): { portals: KerbPortal[]; bounding: boolean } {
  const l = town.lines[line];
  check(l.touches, `the way ${l.id} touches no face of the district: the lines at its far ends were not read`);
  const portals: KerbPortal[] = portalsOnLine(town, line).map((q) => ({ at: q.at, laneWidthCm: q.widthCm }));
  let across = 0;
  const { points, far, closed } = l.runs[run];
  const ends = [[far[0], points[0]] as const, ...(closed ? [] : [[far[1], points[points.length - 1]] as const])];
  for (const [end, q] of ends) {
    for (const o of end !== null ? end.lines : linesAt(town, q.vertex)) {
      if (o === line || town.lines[o].seams.length === 0) continue;
      const whole = wholeLine(town.lines[o].runs);
      const sv = lengthAtKept(whole, q);
      for (const kp of portalsOnLine(town, o)) {
        const pastCm = Math.abs(lengthAtKept(whole, kp.at) - sv);
        if (!(pastCm < reachCm(kp.widthCm))) continue;
        portals.push({ at: { x: q.x, y: q.y }, laneWidthCm: kp.widthCm, pastCm });
        across += 1;
      }
    }
  }
  return { portals, bounding: l.seams.length > 0 || across > 0 };
}

/**
 * The seam a lane end at a ring's vertex is a portal of, and the line it is recorded under (`portalSeamAt`): over the
 * line the end was planned on, then the others through the vertex, the first the district has a seam on; of several
 * seams the one whose far district stands at the vertex, else the first. `lane` is the lane's own line.
 */
export function seamAt(town: Town, vertex: number, spine: number, lane: number): { readonly seam: number; readonly line: number } | null {
  const { net } = town;
  const beyond = vertex < net.readVertices ? (town.across.get(vertex) ?? []) : net.out[vertex].flatMap((h) => town.ownerOf.get(net.far[h]) ?? []);
  const others = linesAt(town, vertex).filter((l) => l !== lane && l !== spine);
  for (const line of spine < 0 ? others : [spine, ...others]) {
    const mine = town.lines[line].seams.filter((s) => town.seams[s].sides.includes(town.district));
    if (mine.length === 0) continue;
    return { seam: mine.length === 1 ? mine[0] : (mine.find((s) => farSides(town.seams[s], town.district).some((d) => beyond.includes(d))) ?? mine[0]), line };
  }
  return null;
}

// ---- a lane and its undo -----------------------------------------------------------------------------------------------------------

/** Two points in the arena's order (y, then x). */
const before = (a: LatticePoint, b: LatticePoint): number => a.y - b.y || a.x - b.x;

/**
 * A line's runs once a vertex stands between two of its consecutive points, as the arena gives them: a closed run starts
 * at its lowest point (a point put on an edge can stand a centimetre lower), the runs by their first two points.
 */
function lengthened(runs: readonly TownRun[], s: number, t: number, q: LinePoint): readonly TownRun[] {
  const out = runs.map((r): TownRun => {
    const i = r.points.findIndex((z, k) => k > 0 && ((z.vertex === t && r.points[k - 1].vertex === s) || (z.vertex === s && r.points[k - 1].vertex === t)));
    if (i < 0) return r;
    const points = Object.freeze([...r.points.slice(0, i), q, ...r.points.slice(i)]);
    if (!r.closed || before(q, points[0]) > 0) return { ...r, points };
    return { ...r, points: Object.freeze([...points.slice(i, -1), ...points.slice(0, i), q]), far: [null, null] };
  });
  check(out.some((r, i) => r !== runs[i]), `no line of the edge a lane ends on holds it: (${String(q.x)}, ${String(q.y)})`);
  return Object.freeze(out.sort((a, b) => before(a.points[0], b.points[0]) || before(a.points[1], b.points[1])));
}

/** The two vertices each split of the net's last cut stood between, as it was made (a later one can have split a part again). */
function splitEnds(net: FaceNet, cut: NetCut): { s: number; t: number; vertex: number }[] {
  const end = new Map<number, number>();
  const endOf = (pair: number): number => end.get(pair) ?? net.origin[2 * pair + 1];
  const back = net.splits.slice(cut.undo.splits).reverse().map(({ pair, added, vertex }) => {
    const t = endOf(added);
    end.set(pair, t);
    return { s: net.origin[2 * pair], t, vertex };
  });
  return back.reverse();
}

/**
 * Cuts a lane into a face of the copy: the net's cut with the lane's row, then the lane's line, each line it ends on one
 * vertex longer, and at each end the junction and — on a seam of the district — the portal. Refuses as `cutNet` does and
 * then leaves the copy as it was; whether the block floors, the portal gap or a needle speak against the lane is the
 * caller's to read on the copy, and `undoLane` takes the lane out. Asserts a way the copy does not hold yet.
 */
export function cutLane(town: Town, parts: Pick<PlanParts, 'cutNet'>, face: number, points: readonly LatticePoint[], lane: LaneAsk): KernelResult<TownLane> {
  check(!town.lineOf.has(lane.id), `the way ${lane.id} is a line of the copy already`);
  const { net } = town;
  const r = parts.cutNet(net, face, points, [{ role: 'way', entity: lane.id }]);
  if (!r.ok) return err(r.code, r.detail);
  const cut = r.value;
  const pointOf = (v: number): LinePoint => ({ x: net.x[v], y: net.y[v], vertex: v }) as LinePoint;

  const was: { line: number; runs: readonly TownRun[] }[] = [];
  for (const { s, t, vertex } of splitEnds(net, cut)) {
    // The vertex stands between s and t on every line of the pair: the lines through it but the lane's own, not held yet.
    for (const li of linesAt(town, vertex)) {
      const l = town.lines[li];
      was.push({ line: li, runs: l.runs });
      l.runs = lengthened(l.runs, s, t, pointOf(vertex));
    }
  }
  const line = town.lines.length;
  const own = cut.vertices.map(pointOf);
  if (before(own[0], own[own.length - 1]) > 0) own.reverse();
  town.lines.push({ id: lane.id, halfWidthCm: lane.widthCm / 2, touches: true, runs: Object.freeze([{ points: Object.freeze(own), closed: false, far: [null, null] } as const]), seams: [] });
  town.lineOf.set(lane.id, line);

  const ends = ([0, 1] as const).map((e): TownLaneEnd => {
    const vertex = cut.vertices[e === 0 ? 0 : cut.vertices.length - 1];
    const spine = lane.spines[e];
    const standing = town.junctions.get(vertex);
    const junction = standing ?? { given: null, arms: spine < 0 ? [line] : [spine, line] };
    if (standing === undefined) town.junctions.set(vertex, junction);
    else if (junction.given === null) junction.arms.push(line);
    const at = seamAt(town, vertex, spine, line);
    if (at === null) return { vertex, junction, fresh: standing === undefined, portal: null };
    const portal: TownPortal = { id: null, at: { x: net.x[vertex], y: net.y[vertex] } as LatticePoint, widthCm: lane.widthCm, line: at.line };
    town.seams[at.seam].portals.push(portal);
    return { vertex, junction, fresh: standing === undefined, portal: { seam: at.seam, portal } };
  }) as [TownLaneEnd, TownLaneEnd];
  const done: TownLane = { cut, line, ends, was };
  town.lanes.push(done);
  return ok(done);
}

/** Takes the copy's last lane out: its portals, junctions and line, and the net's cut (asserted to be the last). */
export function undoLane(town: Town, parts: Pick<PlanParts, 'undoCut'>, lane: TownLane): void {
  check(town.lanes.length > 0 && town.lanes[town.lanes.length - 1] === lane, 'a copy takes its last lane out first');
  town.lanes.pop();
  for (const end of [lane.ends[1], lane.ends[0]]) {
    if (end.portal !== null) town.seams[end.portal.seam].portals.pop();
    if (end.fresh) town.junctions.delete(end.vertex);
    else if (end.junction.given === null) end.junction.arms.pop();
  }
  const l = town.lines.pop() as TownLine;
  town.lineOf.delete(l.id);
  for (const w of lane.was.slice().reverse()) town.lines[w.line].runs = w.runs;
  parts.undoCut(town.net, lane.cut);
}
