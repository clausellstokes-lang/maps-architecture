// The strip stand-in (C-0033; §4.8 *Wall strips*, §4.6 "the wall is a barrier"; M0-c-02): after the trace, two L1
// chains carrying the structural `setback` role on the enceinte — the inner setback line at the band's half plus the
// inner setback (8 m at the default era row) and the outer glacis line at the band's half plus the outer setback and
// glacis (15 m), both read from walls.json's era row, never inlined — each stopping at the corridor of every way it
// meets, so each strip between two stops is one L1 face, owned by `wall_strip:<enceinte>-<side>` (C-0226 (9)).
//
// The lines are the kernel's `buffer` of the committed trace at each width (the exact engine, C-0650; round joins; the
// inner line its rings inside the trace, the outer those outside: a pocket outside the wall wider than twice the strip has
// a line of its own), cut by the stops (C-0226 (10)): a main gate's stop is its way's corridor, a band of
// the corridor's half-width about the way's centreline (flat ends); a water gate's stop is the water itself (the river is
// its corridor, C-0087: the line ends on the shore and the shore closes the strip); and, given the frame, the map border
// (the glacis line ends on it; where the border cut it short of a corridor, a cap runs from the trace out along the way
// to the border). An enceinte with no gate keeps both lines whole: each strip a ring face with the trace on one side.
// A line's end on a corridor is capped back to the trace along the corridor's edge (RQ5; §4.8 as amended by item 130
// (b)): the cap follows the corridor's ring inside the strip's band from the line's end to where that ring meets the
// trace, the line again, the water or another corridor — the straight cap to the nearest crossing of the trace on the
// same side of the way (C-0226 (10)) where the edge departs from that chord by no more than `CORRIDOR_SLACK_CM` and ends
// at that crossing; and every other piece of a corridor's ring inside a strip's band (a corridor running inside the
// strip's width, along its whole length there) is laid as a setback chain of its own, so the strip's boundary follows
// the corridor's edge and no strip face overlaps a corridor. The stops are every way the strips meet (RQ5; Q27): the
// stops given, merged with the stops read from the arena — each main gate's way (the way chain with the gate's vertex
// inside it, whole, else the stand-in along the trace's normal at the gate; C-0567), each water gate's water face, every other way chain in
// the arena — a read stop dropped where a given stop names its gate or its water ring; and the corridors given
// (`LayStripsOptions.corridors`, a gate's way along its whole length) and the arena's other ways are stops only where
// their corridor runs inside a strip's band beyond the stops' corridors by more than `CORRIDOR_SLACK_CM`
// (`intrudes`), so the strips of an enceinte no corridor meets beyond its gates' passages are laid as the stand-in lays
// them. ONE CORRIDOR A ROAD (Q244, Q280; C-0567): along a stretch two corridors share, both have one and the same edge,
// and whether a piece of it counts as outside the other corridor hangs on rounding — a strip was then closed by a straight
// chord, by nothing, or left with a gap in its boundary. So the whole route of a gate that a given stop names takes the
// PLACE of that stop's window (never beside it), gates on one arena road share one corridor, and roads that share a stretch
// beside the wall are one corridor, the buffer of all their centrelines at once (`joinedRoads`; Q360).
// A face is a strip's by area (§4.8 as amended; item 130 (b)): every face of the batch's lines and of the trace is a
// candidate — the faces the probes meet (a probe halfway from each line's middle to the trace, a probe a metre off the
// trace at each arc between stops) and every L1 face holding a vertex of the trace or of the setback chains laid, but
// not one in the water, beyond the frame or already owned — its side read from its vertices against the trace; it is
// the strip's when it lies within the strip's width of the trace (every vertex within the width and a metre, and on the
// trace's side of the setback line: from a side of it on that line a step into it never leads away from the trace), holds no
// gate's vertex, no vertex deeper than `CORRIDOR_SLACK_CM` inside a corridor, and its interior meets no corridor: no
// point of its ring lies deeper than `CORRIDOR_SLACK_CM` inside a corridor and no vertex of a corridor's centreline lies
// inside it (N-43 B's fidelity bound at the corridor's edge, C-0311). A side with a line left with no strip face is
// refused E_INVARIANT with the first barring vertex and its cause named. The water splits a strip where the trace runs
// along a bank (a graze): each piece is a face of the side's owner (C-0226 (10)'s reading, N-6).
// The frame proof (C-0282 (7); §4.13's wall × frame law, never a line past the map border): given the frame, every
// setback vertex lies inside the frame or on its border, before the batch and inside it; one beyond it refuses the
// strips E_INVARIANT, nothing written. Inside the batch the border is the one that stands in the arena (Q366): laid after the
// water, it bends over a shore's corner by up to the insertion's attraction distance, and the line along it with it.
// The setback line that bounds nothing (`StripsLaid.loose`; Q280, C-0567): the runs of the enceinte's setback edges with
// one L1 face on both sides, read once the batch has committed. A strip's boundary holds none. What is left by right is a
// TIP: where the line meets a corridor at a very sharp angle, or grazes it, the strip is narrower there than the
// insertion's attraction distance and both its sides are laid on one edge (a few metres). An empty list does not prove the
// strips right: a line that closes a face no strip then takes, and a strip closed by a wrong chord, are not in it.
import { buffer, err, isHalfEdgeLive, LATTICE, orient2d, rowKey, rowsOn, STAGES, type HalfEdgeId, type Kernel, type KernelResult, type LatticePoint, type PlatKey } from '@plat/kernel';
import type { Enceinte, Id, Way } from '@plat/model';
import type { Row } from '@plat/tables';
import { insideRing, quot } from '../siting/geom.js';
import { area2, ccw, clipOutside, crossParams, d2, dist, distToRing, footOn, inside, lat, openRing, segD2, unitOf, type Piece } from './plane.js';
import { l1Spec, stripOwner } from './trace.js';
import type { LooseRun, StripsLaid, StripStop, XY } from './types.js';
import { GROUND } from './water.js';
import { WET_TOL_CM, wetSides } from './wet.js';

/** The options of `layStrips`. */
export interface LayStripsOptions {
  readonly key?: PlatKey;
  /**
   * The stops, merged with the stops read from the arena (Q27): each main gate's way (the way chain through its vertex,
   * whole, else along the trace's normal at the gate with `wayHalfWidthCm`), each water gate's water face; a read stop
   * is dropped where a given stop names its gate (or, for water, its ring). Default: the arena's alone.
   */
  readonly stops?: readonly StripStop[];
  /**
   * The corridor half-width of a way read from the arena (default: the widest given way stop's; a main gate read from the
   * arena with neither is a RangeError).
   */
  readonly wayHalfWidthCm?: number;
  /** The frame rectangle: the glacis line stops at the map border (default: no stop there). */
  readonly frame?: readonly XY[];
  /** The batch's stage (default S5, the trace's; C-0226 (2)). */
  readonly batchStage?: number;
  /**
   * Corridors the strips must keep out of beyond the stops' (RQ5): a gate's way along its whole length (each a `way` stop
   * whose `path` is the way's centreline). Each counts where it runs inside a strip's band beyond the stops' corridors
   * (`intrudes`): the first of a gate that one of the given `stops` names takes the place of that stop's own corridor, so
   * a road is cut once (C-0567); any other stands beside the stops'. Default none.
   */
  readonly corridors?: readonly Extract<StripStop, { kind: 'way' }>[];
  /**
   * The arena's Way records (§2.4: each with its width, a scalar or a `width_knot` profile on its spine): an arena way
   * read as a stop takes its own half-width where the strips meet it — the profile read along the way, each stretch of
   * one width its own corridor (Q132; C-0474) — never the widest given way stop's. A way with no record here takes
   * `wayHalfWidthCm` (or the widest given way stop's) as before; default none.
   */
  readonly ways?: readonly Pick<Way, 'id' | 'width'>[];
}

/**
 * How far a strip face's vertex may stand inside a way's corridor and the face still be the strip's (cm): N-43 B's
 * fidelity bound, 2 · √2 · `attractCm` ≈ 73.5 cm — the farthest the insertion may set a vertex from the input it was
 * given on the corridor's edge (C-0311; N-56 (3)). A corridor is 7 m or more from its centreline at CITY (C-0226 (10)),
 * so a face crossing it holds its gate vertex or a vertex deeper than this: such a face is no strip face, and a side
 * left with none is refused E_INVARIANT, the vertex and its depth named (C-0311).
 */
export const CORRIDOR_SLACK_CM = Math.sqrt(8 * LATTICE.attractCm * LATTICE.attractCm);

/** A cell of a walls.json era row, in cm. */
function eraCm(row: Row, cell: string): number {
  const c = row.get(cell);
  if (c === undefined || typeof c.value !== 'number') throw new RangeError(`layStrips: the era row has no number cell ${cell}`);
  return Math.round(c.value * 100);
}

/** The strip widths of an era row (C-0033): band half + inner setback, band half + outer setback and glacis (cm). */
export function stripWidths(eraRow: Row): { inner: number; outer: number } {
  const half = eraCm(eraRow, 'thicknessM') * 0.5;
  return { inner: half + eraCm(eraRow, 'innerSetbackM'), outer: half + eraCm(eraRow, 'outerSetbackGlacisM') };
}

/** The committed trace of an enceinte, read through the façade: its one closed run's vertices, counter-clockwise. */
export function traceLine(enceinte: Pick<Enceinte, 'trace'>, k: Kernel, key: PlatKey = GROUND): LatticePoint[] {
  const r = k.resolve(enceinte.trace, key);
  if (r.view !== 'edges' || r.runs.length !== 1) throw new RangeError(`layStrips: the trace ${enceinte.trace.entity} is not one run (${r.view === 'edges' ? String(r.runs.length) : r.view})`);
  const p = k.plat(key);
  const pts = r.runs[0].map((h) => ({ x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] }) as LatticePoint);
  return ccw(openRing(pts));
}

/** A way's corridor as a region: the buffer of the way's centreline by its half-width (flat ends). */
function corridorRings(s: Extract<StripStop, { kind: 'way' }>): KernelResult<XY[][]> {
  const b = buffer([s.path.map((q) => lat(q))], s.halfWidthCm, 'round', 'flat');
  if (!b.ok) return err(b.code, b.detail);
  return { ok: true, value: b.value.map((r) => openRing(r)), warnings: [] };
}

/** Where the trace crosses a region's rings (doubles). */
function crossingsOf(trace: readonly XY[], rings: readonly (readonly XY[])[]): XY[] {
  const out: XY[] = [];
  for (let i = 0; i < trace.length; i += 1) {
    const a = trace[i];
    const b = trace[i + 1 === trace.length ? 0 : i + 1];
    for (const ring of rings) {
      for (let j = 0; j < ring.length; j += 1) {
        const x = crossParams(a, b, ring[j], ring[j + 1 === ring.length ? 0 : j + 1]);
        if (x !== null) out.push({ x: a.x + x.t * (b.x - a.x), y: a.y + x.t * (b.y - a.y) });
      }
    }
  }
  return out;
}

/** "x,y" of a lattice point. */
function keyOf(p: XY): string {
  return `${String(p.x)},${String(p.y)}`;
}

/**
 * The way's direction at the path's side nearest p: outward where the path runs inward to outward, as a given stop's
 * does. A run read from the arena may go either way, so the caller turns it round where it leads into the wall (C-0567).
 */
function outwardOf(path: readonly XY[], p: XY): XY {
  let best = Infinity;
  let at = 0;
  for (let i = 0; i + 1 < path.length; i += 1) {
    const f = footOn(p, path[i], path[i + 1]);
    if (f.d2 < best) {
      best = f.d2;
      at = i;
    }
  }
  return unitOf({ x: path[at + 1].x - path[at].x, y: path[at + 1].y - path[at].y }) ?? { x: 0, y: 1 };
}

/** Where the ray from p along the unit d first leaves the frame rectangle (its ring's box), or null. */
export function toFrame(p: XY, d: XY, frame: readonly XY[]): XY | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const q of frame) {
    minX = Math.min(minX, q.x);
    minY = Math.min(minY, q.y);
    maxX = Math.max(maxX, q.x);
    maxY = Math.max(maxY, q.y);
  }
  let t = Infinity;
  // d is a unit vector: a component below 10⁻⁶ runs along that side and meets it nowhere ahead.
  if (d.x > 1e-6) t = Math.min(t, quot((maxX - p.x) * 1_000_000, d.x * 1_000_000, 'length', 'frame ray'));
  if (d.x < -1e-6) t = Math.min(t, quot((minX - p.x) * 1_000_000, d.x * 1_000_000, 'length', 'frame ray'));
  if (d.y > 1e-6) t = Math.min(t, quot((maxY - p.y) * 1_000_000, d.y * 1_000_000, 'length', 'frame ray'));
  if (d.y < -1e-6) t = Math.min(t, quot((minY - p.y) * 1_000_000, d.y * 1_000_000, 'length', 'frame ray'));
  if (!Number.isFinite(t) || t < 0) return null;
  return { x: p.x + d.x * t, y: p.y + d.y * t };
}

/** The side of the way's centreline a point lies on: the sign of its orientation against the nearest side of the path. */
function sideOf(p: XY, path: readonly XY[]): number {
  let best = Infinity;
  let at = 0;
  for (let i = 0; i + 1 < path.length; i += 1) {
    const f = footOn(p, path[i], path[i + 1]);
    if (f.d2 < best) {
      best = f.d2;
      at = i;
    }
  }
  return Math.sign(orient2d(path[at].x, path[at].y, path[at + 1].x, path[at + 1].y, p.x, p.y));
}

/** The point of `pts` on e's side of the way nearest e, or null. */
function nearest(e: XY, pts: readonly XY[], path: readonly XY[]): XY | null {
  const side = sideOf(e, path);
  let best: XY | null = null;
  let bestD = Infinity;
  for (const q of pts) {
    if (sideOf(q, path) !== side) continue;
    const dd = d2(q, e);
    if (dd < bestD) {
      bestD = dd;
      best = q;
    }
  }
  return best;
}

/** The ordered vertices of each run of a chain, read through the façade (a run's closing vertex repeated when it closes). */
function runPoints(k: Kernel, key: PlatKey, ref: { role: string; entity: Id }): XY[][] {
  const r = k.resolve(ref, key);
  if (r.view !== 'edges') return [];
  const p = k.plat(key);
  return r.runs.map((run) => {
    const pts: XY[] = run.map((h) => ({ x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] }));
    const last = run[run.length - 1];
    pts.push({ x: p.vertices.x[p.halfEdges.origin[last ^ 1]], y: p.vertices.y[p.halfEdges.origin[last ^ 1]] });
    return pts;
  });
}

/** The arena's way chains (role `way`), by entity. */
const arenaWays = (k: Kernel, key: PlatKey): Id[] => chainsWith(k, key, 'way');

/** The arena's chains of one role, by entity, in the order of their first live edge (the arena's own rows). */
function chainsWith(k: Kernel, key: PlatKey, role: string): Id[] {
  const p = k.plat(key);
  const out: Id[] = [];
  const seen = new Set<string>();
  for (let h = 0; h < 2 * p.slots.pair.top; h += 2) {
    if (!isHalfEdgeLive(p, h as HalfEdgeId)) continue;
    for (const hh of [h, h ^ 1]) {
      for (const r of rowsOn(p, 'edge', hh as HalfEdgeId)) {
        const row = rowKey(p, r);
        if (row.role !== role || seen.has(row.entity)) continue;
        seen.add(row.entity);
        out.push(row.entity);
      }
    }
  }
  return out;
}

/** The map border as it stands in the arena (role `border`): its one closed run; null where the arena holds none, or not one closed run. */
function borderRing(k: Kernel, key: PlatKey): XY[] | null {
  const runs = chainsWith(k, key, 'border').flatMap((entity) => runPoints(k, key, { role: 'border', entity }));
  const [run] = runs;
  if (runs.length !== 1 || run.length < 4 || keyOf(run[0]) !== keyOf(run[run.length - 1])) return null;
  return openRing(run);
}

/** A point set on a slanted side of the border stands up to half a lattice square's diagonal off it (cm). */
const BORDER_TOL_CM = 1;

/** Does q keep to the map: inside the frame or on it, or, where the arena's border is given, inside that, on it, or a lattice rounding off it (`BORDER_TOL_CM`)? */
export function onMap(q: XY, frame: readonly XY[], border: readonly XY[] | null): boolean {
  return insideRing(frame, q, true) || (border !== null && (insideRing(border, q, true) || distToRing(q, border) <= BORDER_TOL_CM));
}

/**
 * The stops read from the arena (see `LayStripsOptions.stops`), less those a given stop names: `skip` holds the given
 * stops' gates and the given water stops' ring keys.
 */
function stopsFromArena(enceinte: Enceinte, k: Kernel, key: PlatKey, trace: readonly LatticePoint[], halfWidthCm: number | undefined, reachCm: number, skip: { gates: ReadonlySet<Id>; rings: ReadonlySet<string> }): StripStop[] {
  const p = k.plat(key);
  const at = (v: number): XY => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
  const one = (ref: { role: string; entity: Id; ordinal?: number }): number => {
    const r = k.resolve(ref, key);
    return r.view === 'vertices' && r.vertices.length === 1 ? r.vertices[0] : -1;
  };
  const out: StripStop[] = [];
  for (const g of enceinte.gates) {
    if (skip.gates.has(g)) continue;
    const v = one({ role: 'gate', entity: g });
    if (v >= 0) {
      if (halfWidthCm === undefined) throw new RangeError('layStrips: a main gate\'s corridor needs wayHalfWidthCm when the stops are read from the arena');
      const q = at(v);
      // The way through the gate, whole (RQ5): the way chain whose run has the gate's vertex inside it.
      const through = wayThrough(k, key, q);
      if (through !== null) {
        out.push({ kind: 'way', gate: g, at: q, path: through, halfWidthCm });
        continue;
      }
      const i = trace.findIndex((t) => t.x === q.x && t.y === q.y);
      const a = trace[i <= 0 ? trace.length - 1 : i - 1];
      const b = trace[i + 1 >= trace.length ? 0 : i + 1];
      // The way taken along the trace's outward normal at the gate, as far as both strips reach on each side.
      const n = unitOf({ x: b.y - a.y, y: -(b.x - a.x) }) ?? { x: 0, y: 1 };
      out.push({ kind: 'way', gate: g, at: q, path: [{ x: q.x - n.x * reachCm, y: q.y - n.y * reachCm }, q, { x: q.x + n.x * reachCm, y: q.y + n.y * reachCm }], halfWidthCm });
      continue;
    }
    const b0 = one({ role: 'gate_end', entity: g, ordinal: 0 });
    const b1 = one({ role: 'gate_end', entity: g, ordinal: 1 });
    if (b0 < 0 || b1 < 0) continue;
    const m = lat({ x: (p.vertices.x[b0] + p.vertices.x[b1]) * 0.5, y: (p.vertices.y[b0] + p.vertices.y[b1]) * 0.5 });
    const loc = k.geom.pointLocate(key, 0, m);
    if (loc.on !== 'face') continue;
    const ring = k.view(key, 0).rings(loc.face)[0];
    if (skip.rings.has(ringKey(ring))) continue;
    out.push({ kind: 'water', gate: g, ring });
  }
  return out;
}

/** A ring's identity: its vertices in order. */
function ringKey(ring: readonly XY[]): string {
  return ring.map((q) => keyOf(q)).join(';');
}

/**
 * The run of the arena's way chain through the vertex at q (the first way, in arena order, one of whose runs has it INSIDE),
 * or null: a road that ends or starts at q does not pass it (C-0567). growth/boundary.ts's `stageStops` asks the same.
 */
export function wayThrough(k: Kernel, key: PlatKey, q: XY): XY[] | null {
  for (const w of arenaWays(k, key)) {
    for (const run of runPoints(k, key, { role: 'way', entity: w })) {
      if (run.some((r, i) => i > 0 && i + 1 < run.length && r.x === q.x && r.y === q.y)) return run;
    }
  }
  return null;
}

/** The signed depth of q in a region read even–odd: its distance from the nearest ring line, positive inside. */
function depthIn(rings: readonly (readonly XY[])[], q: XY): number {
  let odd = false;
  let best = Infinity;
  for (const r of rings) {
    if (r.length < 2) continue;
    if (inside(r, q)) odd = !odd;
    const d = distToRing(q, r);
    if (d < best) best = d;
  }
  return odd ? best : -best;
}

/**
 * Does some point of segment ab lie inside the region deeper than `tol` (cm)? The signed depth is 1-Lipschitz, so a stretch
 * of half-length h about a point of depth d holds nothing deeper than d + h: stretches are halved until a middle is deeper
 * than `tol` (true) or the bound clears them (false); a stretch under a centimetre is cleared at `tol` plus half of it.
 */
function deeperThan(a: XY, b: XY, rings: readonly (readonly XY[])[], tol: number): boolean {
  const len = dist(a, b);
  const stack: number[] = [0, 1];
  while (stack.length > 0) {
    const t1 = stack.pop() as number;
    const t0 = stack.pop() as number;
    const tm = (t0 + t1) * 0.5;
    const m = { x: a.x + tm * (b.x - a.x), y: a.y + tm * (b.y - a.y) };
    const half = len * (t1 - t0) * 0.5;
    const d = depthIn(rings, m);
    if (d > tol) return true;
    if (d + half <= tol || half * 2 < 1) continue;
    stack.push(t0, tm, tm, t1);
  }
  return false;
}

/** A way corridor the strips stop at: its stop, its rings, and its index in the regions. */
interface Corridor {
  readonly stop: Extract<StripStop, { kind: 'way' }>;
  readonly rings: XY[][];
  /** The centrelines of the roads joined in it; absent: the stop's own path alone. */
  readonly paths?: readonly (readonly XY[])[];
  /** The gates joined in it beside the stop's own. */
  readonly also?: readonly Extract<StripStop, { kind: 'way' }>[];
}

/** The centrelines of a corridor. */
const pathsOf = (c: Corridor): readonly (readonly XY[])[] => c.paths ?? [c.stop.path];

/** The one of `paths` that p stands nearest to, the first of equals. */
function pathNear(p: XY, paths: readonly (readonly XY[])[]): readonly XY[] {
  if (paths.length === 1) return paths[0];
  let best = paths[0];
  let far = Infinity;
  for (const path of paths) {
    for (let i = 0; i + 1 < path.length; i += 1) {
      const f = footOn(p, path[i], path[i + 1]).d2;
      if (f >= far) continue;
      far = f;
      best = path;
    }
  }
  return best;
}

/**
 * Does the corridor run inside a strip's band beyond the regions `cut` by more than `CORRIDOR_SLACK_CM` (RQ5)? Its interior
 * points deeper than the slack — about its centreline every 25 cm, at the centreline and at half and all of the depth left
 * on each side — tested against each side's band (inside the trace within the inner width, outside it within the outer)
 * and found outside every region of `cut` (the stops' corridors and the water) and inside the frame.
 */
function intrudes(c: Extract<StripStop, { kind: 'way' }>, trace: readonly XY[], widths: { inner: number; outer: number }, cut: readonly (readonly (readonly XY[])[])[], frame: readonly XY[] | undefined): boolean {
  const h = c.halfWidthCm;
  const deep = h - CORRIDOR_SLACK_CM - 1;
  if (deep <= 0) return false;
  const reach = h + Math.max(widths.inner, widths.outer) + 100;
  const path = c.path;
  for (let i = 0; i + 1 < path.length; i += 1) {
    const a = path[i];
    const b = path[i + 1];
    // A side of the path farther than the reach from every side of the trace meets no band.
    let near = false;
    for (let j = 0; j < trace.length && !near; j += 1) {
      const c0 = trace[j];
      const c1 = trace[j + 1 === trace.length ? 0 : j + 1];
      if (Math.min(footOn(a, c0, c1).d2, footOn(b, c0, c1).d2, footOn(c0, a, b).d2, footOn(c1, a, b).d2) < reach * reach) near = true;
    }
    if (!near) continue;
    const len = dist(a, b);
    const u = unitOf({ x: b.x - a.x, y: b.y - a.y });
    if (u === null) continue;
    const n = Math.max(1, Math.ceil(quot(len, 25, 'length', 'corridor sample')));
    // The path's two free ends: a flat end holds no point deeper than the slack within the slack of it.
    const skip0 = i === 0 ? CORRIDOR_SLACK_CM + 1 : -1;
    const skip1 = i + 2 === path.length ? CORRIDOR_SLACK_CM + 1 : -1;
    for (let s = 0; s <= n; s += 1) {
      const along = quot(s * len, n, 'count', 'corridor sample');
      if (along < skip0 || len - along < skip1) continue;
      for (const o of [-deep, -deep * 0.5, 0, deep * 0.5, deep]) {
        const q = { x: a.x + u.x * along - u.y * o, y: a.y + u.y * along + u.x * o };
        const dt = distToRing(q, trace);
        const inner = inside(trace, q);
        if (dt >= (inner ? widths.inner : widths.outer)) continue;
        if (frame !== undefined && !insideRing(frame, q, true)) continue;
        if (cut.some((rings) => depthIn(rings, q) > 0)) continue;
        return true;
      }
    }
  }
  return false;
}

/** A piece of a corridor's ring inside one side's band, with what each end lies on. */
interface RingPiece {
  readonly points: XY[];
  readonly corridor: number;
  readonly start: EndOn;
  readonly end: EndOn;
  readonly closed: boolean;
  used: boolean;
}

/** What a corridor ring piece's end lies on. */
type EndOn = 'trace' | 'line' | 'corridor' | 'water' | 'frame' | 'none';

/**
 * §4.8's strips as C-0033's stand-in (see the module comment): the two setback lines of `enceinte`'s committed trace at
 * the era row's widths, cut at the stops, capped along the corridors' edges, inserted on L1 in one batch, and each strip's
 * face given its side's owner.
 */
export function layStrips(enceinte: Enceinte, eraRow: Row, k: Kernel, opts: LayStripsOptions = {}): KernelResult<StripsLaid> {
  const key = opts.key ?? GROUND;
  const widths = stripWidths(eraRow);
  const trace = traceLine(enceinte, k, key);
  const closedTrace = [...trace, trace[0]];
  const reach = 4 * (widths.inner + widths.outer);
  // The stops: the given ones, merged with the arena's (Q27): a read stop a given one names is dropped.
  const given = opts.stops ?? [];
  let widest: number | undefined = opts.wayHalfWidthCm;
  if (widest === undefined) for (const s of given) if (s.kind === 'way' && (widest === undefined || s.halfWidthCm > widest)) widest = s.halfWidthCm;
  const skip = { gates: new Set<Id>(given.map((s) => s.gate)), rings: new Set<string>(given.flatMap((s) => (s.kind === 'water' ? [ringKey(s.ring)] : []))) };
  const stops: StripStop[] = [...given, ...stopsFromArena(enceinte, k, key, trace, widest, reach, skip)];
  const regions: XY[][][] = [];
  const corridors = new Map<number, Corridor>();
  for (const s of stops) {
    if (s.kind === 'water') {
      regions.push([[...s.ring]]);
      continue;
    }
    // One road through several gates is one corridor (C-0567); each gate's stop stays in `stops`, so `gateAt` holds it.
    if ([...corridors.values()].some((x) => x.stop.halfWidthCm === s.halfWidthCm && samePath(x.stop.path, s.path))) continue;
    const c = corridorRings(s);
    if (!c.ok) return err(c.code, c.detail);
    corridors.set(regions.length, { stop: s, rings: c.value });
    regions.push(c.value);
  }
  // The corridors beside the stops (RQ5): each given corridor and each of the arena's other ways (no gate of this
  // enceinte on it) is a stop where it runs inside a strip's band beyond the stops' corridors.
  const extras: Extract<StripStop, { kind: 'way' }>[] = [...(opts.corridors ?? [])];
  // The arena's own ways read as stops: no gate of this enceinte stands at the end of their runs, so `whyNot`'s
  // gate-vertex clause never reads a run's end as a gate's vertex (Q131; C-0474: a lawful way ending inside a strip's band
  // was refused "… is way:<id>'s gate vertex").
  const arenaExtras = new Set<Extract<StripStop, { kind: 'way' }>>();
  const records = new Map<Id, Pick<Way, 'id' | 'width'>>((opts.ways ?? []).map((w) => [w.id, w]));
  if (widest !== undefined || records.size > 0) {
    const gateAt = new Set<string>();
    for (const s of stops) if (s.kind === 'way') gateAt.add(keyOf(s.at));
    for (const w of arenaWays(k, key)) {
      const rec = records.get(w);
      for (const run of runPoints(k, key, { role: 'way', entity: w })) {
        if (run.some((q) => gateAt.has(keyOf(q)))) continue;
        const stretches = rec === undefined ? (widest === undefined ? [] : [{ path: run, halfWidthCm: widest }]) : localStretches(k, key, rec, run);
        for (const st of stretches) {
          const x: Extract<StripStop, { kind: 'way' }> = { kind: 'way', gate: w, at: st.path[0], path: st.path, halfWidthCm: st.halfWidthCm };
          arenaExtras.add(x);
          extras.push(x);
        }
      }
    }
  }
  for (const x of extras) {
    if (!intrudes(x, trace, widths, regions, opts.frame)) continue;
    const c = corridorRings(x);
    if (!c.ok) return err(c.code, c.detail);
    // One corridor a road (the module comment; C-0567): the route of a gate that a GIVEN stop still holds by its window
    // takes the window's place, the stop kept but for its path. A second corridor of that gate, whose window is gone by
    // then, stands beside it as every other extra does; an arena way's names its way and never a gate.
    const window = arenaExtras.has(x) ? undefined : [...corridors].find(([, w]) => given.includes(w.stop) && w.stop.gate === x.gate);
    if (window !== undefined) {
      const [at, w] = window;
      regions[at] = c.value;
      corridors.set(at, { stop: { ...w.stop, path: x.path }, rings: c.value });
      continue;
    }
    corridors.set(regions.length, { stop: x, rings: c.value });
    regions.push(c.value);
  }
  // One corridor over the roads that share a stretch in the strips' reach (`joinedRoads`): along it two corridors would have one and the same
  // edge, and a rounding would say which of them a piece of it lies outside. The later ones' regions are left empty, so every index stays.
  // The first of the roads joined keeps the region.
  const at = [...corridors.keys()];
  const roads = [...corridors.values()].map((c) => c.stop);
  for (const [first, ...rest] of joinedRoads(roads, trace, Math.max(widths.inner, widths.outer)).map((g) => g.map((i) => at[i]))) {
    const own = corridors.get(first);
    const also = rest.flatMap((i) => corridors.get(i)?.stop ?? []);
    if (own === undefined || also.length === 0) continue;
    const paths = [own.stop, ...also].map((s) => s.path);
    const b = buffer(paths.map((path) => path.map((q) => lat(q))), own.stop.halfWidthCm, 'round', 'flat');
    if (!b.ok) return err(b.code, b.detail);
    const rings = b.value.map((r) => openRing(r));
    corridors.set(first, { ...own, rings, paths, also });
    regions[first] = rings;
    for (const i of rest) {
      corridors.delete(i);
      regions[i] = [];
    }
  }
  // Each way's caps: where the trace crosses its corridor's rings (a strip's end closes on the nearest one).
  const caps = regions.map((rings, i) => (corridors.has(i) ? crossingsOf(trace, rings) : []));
  const frameAt = regions.length;
  if (opts.frame !== undefined) {
    // Outside the frame: the frame within a ring far beyond it (even–odd).
    const f = opts.frame;
    let r = 0;
    for (const q of f) r = Math.max(r, Math.abs(q.x), Math.abs(q.y));
    const big = r * 2 + reach;
    regions.push([[{ x: -big, y: -big }, { x: big, y: -big }, { x: big, y: big }, { x: -big, y: big }], [...f]]);
  }
  // An empty region or an empty side is 'collapsed'; any other refusal of the engine keeps its own words (C-0650).
  const collapsed = { ok: false, code: 'E_DEGENERATE', detail: 'collapsed' } as const;
  const lines = (w: number): KernelResult<{ inner: XY[][]; outer: XY[][] }> => {
    const b = buffer([closedTrace], w, 'round', 'round');
    if (!b.ok) return b.code === 'E_DEGENERATE' && b.detail === 'empty' ? collapsed : err(b.code, b.detail);
    const inner: XY[][] = [];
    const outer: XY[][] = [];
    // By the side of the trace it lies on: a pocket outside the wall wider than twice the strip has a line of its own, and
    // it is a hole of the buffered band as the inner line is.
    for (const ring of b.value) (inside(trace, ring[0]) ? inner : outer).push(ccw(openRing(ring)));
    return { ok: true, value: { inner, outer }, warnings: [] };
  };
  const inLines = lines(widths.inner);
  if (!inLines.ok) return err(inLines.code, inLines.detail);
  const outLines = lines(widths.outer);
  if (!outLines.ok) return err(outLines.code, outLines.detail);
  const inW = inLines.value;
  const outW = outLines.value;
  if (inW.inner.length === 0 || outW.outer.length === 0) return collapsed;
  const regionsInner = regions.slice(0, frameAt);
  // The corridors' rings inside each side's band (RQ5): the ring pieces outside the band's complement (beyond the trace,
  // beyond the line), outside every other corridor, the water and (outside) the frame.
  let span = 0;
  for (const rings of regions) for (const ring of rings) for (const q of ring) span = Math.max(span, Math.abs(q.x), Math.abs(q.y));
  for (const q of trace) span = Math.max(span, Math.abs(q.x), Math.abs(q.y));
  const far = span * 2 + reach + 1000;
  const bigRing: XY[] = [{ x: -far, y: -far }, { x: far, y: -far }, { x: far, y: far }, { x: -far, y: far }];
  const piecesOf = (side: 'inner' | 'outer'): RingPiece[] => {
    const comp: XY[][][] = side === 'inner' ? [[bigRing, [...trace]], inW.inner] : [[[...trace]], [bigRing, ...outW.outer]];
    const out: RingPiece[] = [];
    for (const [j, c] of corridors) {
      const others: { rings: XY[][]; on: EndOn }[] = [];
      regions.forEach((rs, i) => {
        if (i === j || (side === 'inner' && i === frameAt)) return;
        others.push({ rings: rs, on: i === frameAt ? 'frame' : corridors.has(i) ? 'corridor' : 'water' });
      });
      const all = [...comp, ...others.map((o) => o.rings)];
      const onOf = (r: number): EndOn => (r < 0 ? 'none' : r === 0 ? 'trace' : r === 1 ? 'line' : others[r - 2].on);
      for (const ring of c.rings) {
        for (const piece of clipOutside(ring, true, all)) {
          // A piece running along the trace or the line (a flat end laid on it) bounds nothing new.
          if (alongBoundary(piece.points, trace, side === 'inner' ? inW.inner : outW.outer)) continue;
          const closed = piece.startOn < 0 && piece.endOn < 0;
          out.push({ points: piece.points, corridor: j, start: onOf(piece.startOn), end: onOf(piece.endOn), closed, used: false });
        }
      }
    }
    return out;
  };
  const sidePieces = { inner: piecesOf('inner'), outer: piecesOf('outer') };
  const near2 = 0.25;
  // A line's end on a corridor (see the module comment): the cap points after the end, in order from it, or null.
  const capFor = (side: 'inner' | 'outer', end: XY, on: number): XY[] | null => {
    const c = corridors.get(on);
    if (c === undefined) return null;
    const T = nearest(end, caps[on], pathNear(end, pathsOf(c)));
    let w: XY[] | null = null;
    let farOn: EndOn = 'none';
    for (const rp of sidePieces[side]) {
      if (rp.corridor !== on || rp.closed) continue;
      const first = rp.points[0];
      const last = rp.points[rp.points.length - 1];
      if (d2(first, end) <= near2) {
        if (rp.used) return null;
        rp.used = true;
        w = rp.points.slice(1);
        farOn = rp.end;
        break;
      }
      if (d2(last, end) <= near2) {
        if (rp.used) return null;
        rp.used = true;
        w = rp.points.slice(0, -1).reverse();
        farOn = rp.start;
        break;
      }
    }
    if (w === null || w.length === 0 || farOn === 'frame') return T === null ? null : [T];
    const tail = w[w.length - 1];
    if (farOn === 'trace') {
      // The crossing the edge reaches, as the trace's crossings hold it (the same double the chord would end on).
      let at: XY = tail;
      let best = near2;
      for (const q of caps[on]) {
        const dd = d2(q, tail);
        if (dd <= best) {
          best = dd;
          at = q;
        }
      }
      if (T !== null && at === T && w.slice(0, -1).every((q) => footOn(q, end, T).d2 <= CORRIDOR_SLACK_CM * CORRIDOR_SLACK_CM)) return [T];
      return [...w.slice(0, -1), at];
    }
    return w;
  };
  const chainsOf = (side: 'inner' | 'outer', pieces: readonly Piece[]): { points: LatticePoint[]; closed: boolean; probe: XY }[] => {
    const out: { points: LatticePoint[]; closed: boolean; probe: XY }[] = [];
    for (const piece of pieces) {
      const closed = piece.startOn < 0 && piece.endOn < 0;
      const pts: XY[] = closed ? piece.points.slice(0, -1) : [...piece.points];
      const c0 = closed ? null : capFor(side, pts[0], piece.startOn);
      const c1 = closed ? null : capFor(side, pts[pts.length - 1], piece.endOn);
      const chain: XY[] = [...(c0 === null ? [] : [...c0].reverse()), ...pts, ...(c1 === null ? [] : c1)];
      out.push({ points: latChain(chain, closed), closed, probe: probeOf(pts, trace) });
    }
    return out;
  };
  const innerChains = inW.inner.flatMap((ring) => chainsOf('inner', clipOutside(ring, true, regionsInner)));
  const outerChains = outW.outer.flatMap((ring) => chainsOf('outer', clipOutside(ring, true, regions)));
  // Where the frame cut the glacis line short of a corridor (a capped boundary near the map border), the outer strip
  // still stops at the way: a cap from the trace's crossing of the corridor out along the way to the border.
  const used = new Set<string>();
  for (const c of outerChains) {
    if (c.closed || c.points.length === 0) continue;
    used.add(keyOf(c.points[0]));
    used.add(keyOf(c.points[c.points.length - 1]));
  }
  const borderCaps: { points: LatticePoint[]; closed: boolean }[] = [];
  if (opts.frame !== undefined) {
    for (const [i, c] of corridors) {
      for (const t of caps[i]) {
        const T = lat(t);
        if (used.has(keyOf(T))) continue;
        // Out of the wall, whichever way the road runs (C-0567).
        const along = outwardOf(pathNear(T, pathsOf(c)), T);
        const d = inside(trace, { x: t.x + along.x * 100, y: t.y + along.y * 100 }) ? { x: -along.x, y: -along.y } : along;
        const F = toFrame(T, d, opts.frame);
        if (F !== null && d2(T, F) <= reach * reach && d2(T, F) >= 1) borderCaps.push({ points: [T, lat(F)], closed: false });
      }
    }
  }
  // Every other piece of a corridor's ring inside a strip's band (RQ5): its own setback chain (the border's pieces are
  // the border caps').
  const freePieces: { points: LatticePoint[]; closed: boolean }[] = [];
  for (const side of ['inner', 'outer'] as const) {
    for (const rp of sidePieces[side]) {
      if (rp.used || rp.start === 'frame' || rp.end === 'frame') continue;
      let len = 0;
      for (let i = 0; i + 1 < rp.points.length; i += 1) len += dist(rp.points[i], rp.points[i + 1]);
      if (len < 1) continue;
      const pts = rp.closed ? rp.points.slice(0, -1) : rp.points;
      const l = latChain(pts, rp.closed);
      if (l.length >= 2) freePieces.push({ points: l, closed: rp.closed });
    }
  }
  // A probe per arc of the trace between its stops, a metre to each side: every strip's face is found even where its
  // line was cut away (by the border) — and none in the water or beyond the frame.
  const arcProbes = clipOutside(trace, true, regions).map((piece) => {
    const pts = piece.points;
    let total = 0;
    for (let i = 0; i + 1 < pts.length; i += 1) total += Math.sqrt(d2(pts[i], pts[i + 1]));
    let run = 0;
    for (let i = 0; i + 1 < pts.length; i += 1) {
      const l = Math.sqrt(d2(pts[i], pts[i + 1]));
      if (run + l >= total * 0.5 && l > 0) {
        const t = quot(total * 0.5 - run, l, 'length', 'arc middle');
        const m = { x: pts[i].x + t * (pts[i + 1].x - pts[i].x), y: pts[i].y + t * (pts[i + 1].y - pts[i].y) };
        const u = unitOf({ x: pts[i + 1].x - pts[i].x, y: pts[i + 1].y - pts[i].y }) ?? { x: 1, y: 0 };
        return { inner: { x: m.x - u.y * 100, y: m.y + u.x * 100 }, outer: { x: m.x + u.y * 100, y: m.y - u.x * 100 } };
      }
      run += l;
    }
    return null;
  });
  const waterRings = stops.flatMap((s) => (s.kind === 'water' ? [s.ring] : []));
  const wet = (q: XY): boolean => waterRings.some((r) => inside(r, q));
  const framed = (q: XY): boolean => opts.frame === undefined || inside(opts.frame, q);
  const innerArcProbes = arcProbes.flatMap((a) => (a === null || wet(a.inner) ? [] : [a.inner]));
  const outerArcProbes = arcProbes.flatMap((a) => (a === null || wet(a.outer) || !framed(a.outer) ? [] : [a.outer]));
  // Given the frame, every setback vertex lies inside the frame or on its border, before the batch and again where the
  // insertion placed it (C-0282 (7)): there against the map border as it stands in the arena, for that bends out over a shore's vertex
  // beside it, and a line that runs along the border takes its points (`onMap`).
  const beyond = (q: XY): boolean => opts.frame !== undefined && !onMap(q, opts.frame, null);
  const border = opts.frame === undefined ? null : borderRing(k, key);
  const frameRefusal = (q: XY): { ok: false; code: 'E_INVARIANT'; detail: string } => ({ ok: false, code: 'E_INVARIANT', detail: `layStrips: a setback vertex (${String(q.x)}, ${String(q.y)}) lies beyond the frame (§4.13 wall × frame; N-54 (1))` });
  // A chain shorter than the insertion's attraction distance is below its floor: the insertion lands it whole on the
  // existing vertices (§3.6 step 2) and refuses it E_DEGENERATE `empty`; it bounds nothing the slack does not (census
  // R-31), so it is not laid.
  const chainLength = (c: { points: readonly XY[]; closed: boolean }): number => {
    let len = 0;
    for (let i = 0; i + 1 < c.points.length; i += 1) len += dist(c.points[i], c.points[i + 1]);
    return c.closed && c.points.length > 1 ? len + dist(c.points[c.points.length - 1], c.points[0]) : len;
  };
  const laid = [...innerChains, ...outerChains, ...borderCaps, ...freePieces].filter((c) => chainLength(c) >= LATTICE.attractCm);
  for (const c of laid) {
    const off = c.points.find(beyond);
    if (off !== undefined) return frameRefusal(off);
  }
  const owners = { inner: stripOwner(enceinte.id, 'inner'), outer: stripOwner(enceinte.id, 'outer') };
  const row = { role: 'setback', entity: enceinte.id };
  const wayCorridors = [...corridors.values()];
  const wetTest = wetSides(waterRings, waterRings.length);
  const outsideBorder: XY[][] | null = opts.frame === undefined ? null : border === null ? regions[frameAt] : [regions[frameAt][0], border];
  const committed = k.tx(l1Spec(key, opts.batchStage ?? STAGES.S5), (o) => {
    const touched = new Set<string>(trace.map((q) => keyOf(q)));
    for (const c of laid) {
      const r = k.geom.insertChain(o, c.points, [row], 'mandatory', { closed: c.closed });
      if (!r.ok) {
        // A chain the insertion's attraction lands whole on one existing vertex (§3.6 step 2: fewer than two distinct
        // points; refused E_DEGENERATE `empty`, nothing written — the op is atomic) adds no edge and bounds nothing: it is
        // not laid (Q122's S3 class; C-0474), as the pre-filter's chains below the attraction distance are not (R-31).
        if (r.code === 'E_DEGENERATE' && r.detail === 'empty') continue;
        return err(r.code, r.detail);
      }
      const pl = k.plat(key);
      for (const v of r.value.placed) {
        const q = { x: pl.vertices.x[v], y: pl.vertices.y[v] };
        if (opts.frame !== undefined && !onMap(q, opts.frame, border)) return frameRefusal(q);
        touched.add(keyOf(q));
      }
    }
    // The candidates (see the module comment): the faces the probes meet, in probe order, then every L1 face holding a
    // vertex of the trace or of the chains laid that lies on land inside the frame and has no owner yet.
    const view = k.view(key, 1);
    const cm = (d: number): string => String(Math.round(d));
    // A face's rings — its outer ring and its holes (an annulus where a line runs uncut round the trace) — read whole.
    const ringsOf = (face: number): LatticePoint[][] => view.rings(face);
    const inFace = (rings: readonly (readonly XY[])[], q: XY): boolean => {
      let odd = false;
      for (const r of rings) if (insideRing(r, q, false)) odd = !odd;
      return odd;
    };
    const whyNot = (face: number, widthCm: number): string | null => {
      const rings = ringsOf(face);
      for (const v of rings.flat()) {
        const at = `(${String(v.x)}, ${String(v.y)})`;
        const dt = distToRing(v, trace);
        if (dt > widthCm + 100) return `vertex ${at} lies ${cm(dt)} cm from the trace, beyond the strip's ${cm(widthCm)} cm`;
        for (const c of wayCorridors) {
          const st = c.stop;
          const own = [st, ...(c.also ?? [])].find((s) => !arenaExtras.has(s) && v.x === s.at.x && v.y === s.at.y);
          if (own !== undefined) return `vertex ${at} is ${own.gate}'s gate vertex (the face crosses its corridor)`;
          for (const r of c.rings) {
            if (!inside(r, v)) continue;
            const depth = distToRing(v, r);
            if (depth > CORRIDOR_SLACK_CM) return `vertex ${at} lies ${cm(depth)} cm inside ${st.gate}'s corridor, beyond the fidelity bound (${cm(CORRIDOR_SLACK_CM)} cm)`;
          }
        }
      }
      // By area (RQ5): the face keeps to its side's strip zone — from a side of it on the setback line (both ends the
      // strip's width from the trace), a step into the face never leads away from the trace. A face beyond the setback
      // line (the town's, or the open country's) is no strip however near the trace its vertices stand.
      for (let ri = 0; ri < rings.length; ri += 1) {
        const ring = rings[ri];
        const turn = (area2(ring) > 0 ? 1 : -1) * (ri === 0 ? 1 : -1);
        for (let i = 0; i < ring.length; i += 1) {
          const a = ring[i];
          const b = ring[i + 1 === ring.length ? 0 : i + 1];
          const l = dist(a, b);
          if (l < 40 || Math.abs(distToRing(a, trace) - widthCm) > 5 || Math.abs(distToRing(b, trace) - widthCm) > 5) continue;
          const m = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
          const step = quot(20, l, 'length', 'setback side step');
          const q = { x: m.x - turn * (b.y - a.y) * step, y: m.y + turn * (b.x - a.x) * step };
          if (distToRing(q, trace) > distToRing(m, trace) + 10) return `its side (${String(a.x)}, ${String(a.y)}) → (${String(b.x)}, ${String(b.y)}) on the setback line faces away from the trace (the face lies beyond the strip's ${cm(widthCm)} cm)`;
        }
      }
      // By area (RQ5): no point of the face's rings deeper than the slack inside a corridor, no centreline vertex inside it.
      for (const c of wayCorridors) {
        for (const ring of rings) {
          for (let i = 0; i < ring.length; i += 1) {
            const a = ring[i];
            const b = ring[i + 1 === ring.length ? 0 : i + 1];
            if (deeperThan(a, b, c.rings, CORRIDOR_SLACK_CM)) return `its side (${String(a.x)}, ${String(a.y)}) → (${String(b.x)}, ${String(b.y)}) runs ${cm(CORRIDOR_SLACK_CM)} cm or more inside ${c.stop.gate}'s corridor (its interior meets the corridor)`;
          }
        }
        const q = pathsOf(c).flat().find((p) => inFace(rings, p) && depthIn(c.rings, p) > CORRIDOR_SLACK_CM);
        if (q !== undefined) return `${c.stop.gate}'s centreline (${cm(q.x)}, ${cm(q.y)}) lies inside it (its interior meets the corridor)`;
      }
      return null;
    };
    const sideOfFace = (face: number): 'inner' | 'outer' | null => {
      for (const v of ringsOf(face).flat()) {
        if (distToRing(v, trace) <= 1) continue;
        return inside(trace, v) ? 'inner' : 'outer';
      }
      return null;
    };
    const foreign = (face: number): boolean => {
      for (const ring of ringsOf(face)) {
        for (let i = 0; i < ring.length; i += 1) {
          const a = ring[i];
          const b = ring[i + 1 === ring.length ? 0 : i + 1];
          if (wetTest.over(a, b)) return true;
          if (outsideBorder !== null && deeperThan(a, b, outsideBorder, WET_TOL_CM)) return true;
        }
      }
      return false;
    };
    const found = { inner: [] as number[], outer: [] as number[] };
    const why: { inner: string | null; outer: string | null } = { inner: null, outer: null };
    const seen = new Set<number>();
    const take = (face: number, side: 'inner' | 'outer'): void => {
      if (seen.has(face)) return;
      seen.add(face);
      const w = whyNot(face, side === 'inner' ? widths.inner : widths.outer);
      if (w === null) found[side].push(face);
      else why[side] ??= w;
    };
    for (const [probes, hint] of [[[...innerChains.map((c) => c.probe), ...innerArcProbes], 'inner'], [[...outerChains.map((c) => c.probe), ...outerArcProbes], 'outer']] as const) {
      for (const q of probes) {
        const loc = k.geom.pointLocate(key, 1, lat(q));
        if (loc.on !== 'face' || loc.level !== 1) continue;
        take(loc.face, sideOfFace(loc.face) ?? hint);
      }
    }
    for (const f of view.faces()) {
      if (seen.has(f) || view.owner(f) !== null) continue;
      if (!ringsOf(f).some((r) => r.some((v) => touched.has(keyOf(v))))) continue;
      const side = sideOfFace(f);
      if (side === null || foreign(f)) continue;
      if (whyNot(f, side === 'inner' ? widths.inner : widths.outer) !== null) continue;
      seen.add(f);
      found[side].push(f);
    }
    const fi = found.inner;
    const fo = found.outer;
    // A side with a line and no strip face is no strip: the lines did not close it (refused, never a strip across the
    // wall or none at all), the barring vertex and its cause named.
    if (innerChains.length > 0 && fi.length === 0) return { ok: false, code: 'E_INVARIANT', detail: `layStrips: a side's lines closed no strip face — the inner side: ${why.inner ?? 'no probe met an L1 face'}` };
    if (outerChains.length > 0 && fo.length === 0) return { ok: false, code: 'E_INVARIANT', detail: `layStrips: a side's lines closed no strip face — the outer side: ${why.outer ?? 'no probe met an L1 face'}` };
    const si = k.geom.setOwner(o, fi, owners.inner);
    if (!si.ok) return err(si.code, si.detail);
    const so = k.geom.setOwner(o, fo, owners.outer);
    if (!so.ok) return err(so.code, so.detail);
    return { ok: true, value: { inner: fi.length, outer: fo.length }, warnings: [] };
  });
  if (!committed.ok) return err(committed.code, committed.detail);
  const faces = committed.value.value as { inner: number; outer: number };
  return {
    ok: true,
    value: {
      owners,
      faces,
      lines: { inner: innerChains.map((c) => c.points), outer: [...outerChains.map((c) => c.points), ...borderCaps.map((c) => c.points), ...freePieces.map((c) => c.points)] },
      widthsCm: widths,
      loose: looseRuns(k, key, enceinte.id),
    },
    warnings: committed.warnings,
  };
}

/**
 * The roads that make one corridor (Q360), each group by its indices in order: two of one half width whose centrelines have a side in common, point for
 * point, either way round, within `reachCm` and that half width of the trace. A group holds every road a chain of such sides links, in whatever order
 * they come: where a third shares a side with each of two that share none, all three are one.
 */
export function joinedRoads(roads: readonly Pick<Extract<StripStop, { kind: 'way' }>, 'path' | 'halfWidthCm'>[], trace: readonly XY[], reachCm: number): number[][] {
  const linked = (i: number, j: number): boolean => {
    const [a, b] = [roads[i], roads[j]];
    if (a.halfWidthCm !== b.halfWidthCm) return false;
    const r = reachCm + b.halfWidthCm;
    return shareStretch(a.path, b.path).some(([p, q]) => trace.some((t, k) => segD2(p, q, t, trace[k + 1 === trace.length ? 0 : k + 1]) <= r * r));
  };
  const groups: number[][] = [];
  roads.forEach((_, i) => {
    const met = groups.filter((g) => g.some((j) => linked(j, i)));
    for (const g of met) groups.splice(groups.indexOf(g), 1);
    groups.push([...met.flat(), i].sort((p, q) => p - q));
  });
  return groups.sort((p, q) => p[0] - q[0]);
}

/** The sides two paths have both, either way round, as the second runs them. */
function shareStretch(a: readonly XY[], b: readonly XY[]): (readonly [XY, XY])[] {
  const side = (p: XY, q: XY): string => `${keyOf(p)};${keyOf(q)}`;
  const own = new Set(a.flatMap((p, i) => (i + 1 < a.length ? [side(p, a[i + 1]), side(a[i + 1], p)] : [])));
  return b.flatMap((p, i) => (i + 1 < b.length && own.has(side(p, b[i + 1])) ? [[p, b[i + 1]] as const] : []));
}

/** Are the two paths one line, point for point? */
function samePath(a: readonly XY[], b: readonly XY[]): boolean {
  return a.length === b.length && a.every((q, i) => q.x === b[i].x && q.y === b[i].y);
}

/**
 * The runs of the enceinte's setback line that bound nothing (`StripsLaid.loose`; Q280, C-0567): its setback edges whose two
 * directions are walked by one L1 face, those that share a vertex joined, the longest run first.
 */
function looseRuns(k: Kernel, key: PlatKey, entity: Id): LooseRun[] {
  const view = k.view(key, 1);
  const sideKey = (a: XY, b: XY): string => `${keyOf(a)};${keyOf(b)}`;
  const faceOf = new Map<string, number>();
  for (const f of view.faces()) {
    for (const ring of view.rings(f)) ring.forEach((a, i) => faceOf.set(sideKey(a, ring[i + 1 === ring.length ? 0 : i + 1]), f));
  }
  const runs: { edges: (readonly [LatticePoint, LatticePoint])[]; lengthCm: number; at: Set<string> }[] = [];
  for (const pts of runPoints(k, key, { role: 'setback', entity })) {
    for (let i = 0; i + 1 < pts.length; i += 1) {
      const a = pts[i] as LatticePoint;
      const b = pts[i + 1] as LatticePoint;
      const f = faceOf.get(sideKey(a, b));
      if (f === undefined || f !== faceOf.get(sideKey(b, a))) continue;
      const run = { edges: [[a, b] as const], lengthCm: dist(a, b), at: new Set([keyOf(a), keyOf(b)]) };
      for (let j = runs.length - 1; j >= 0; j -= 1) {
        const r = runs[j];
        if (!r.at.has(keyOf(a)) && !r.at.has(keyOf(b))) continue;
        runs.splice(j, 1);
        run.edges.push(...r.edges);
        run.lengthCm += r.lengthCm;
        for (const q of r.at) run.at.add(q);
      }
      runs.push(run);
    }
  }
  return runs.sort((p, q) => q.lengthCm - p.lengthCm).map(({ edges, lengthCm }) => ({ edges, lengthCm }));
}

/**
 * An arena way's run cut into stretches of one corridor half-width (Q132; C-0474): a scalar width is one stretch at half
 * of it; a `width_knot` profile (§2.4; S4's class runs, two knots on the vertex where a run's class changes) is read
 * along the run by arc length — linear between consecutive knots, its first value before the first knot and its last
 * after the last — each side of the run taking the widest value the profile reaches on it, and consecutive sides of one
 * half-width joined. A knot not found on the run gives the profile's widest value to the whole run (fail-safe: the
 * corridor never narrower than the way anywhere).
 */
export function localStretches(k: Kernel, key: PlatKey, way: Pick<Way, 'id' | 'width'>, run: readonly XY[]): { path: XY[]; halfWidthCm: number }[] {
  const w = way.width;
  if (typeof w === 'number') return [{ path: [...run], halfWidthCm: w * 0.5 }];
  const values = w.values as readonly number[];
  if (values.length === 0) return [];
  const along: number[] = [0];
  for (let i = 0; i + 1 < run.length; i += 1) along.push(along[i] + dist(run[i], run[i + 1]));
  const p = k.plat(key);
  const knots: { t: number; v: number }[] = [];
  let lost = false;
  for (let i = 0; i < values.length && !lost; i += 1) {
    const r = k.resolve({ role: w.knotRole, entity: way.id, ordinal: i }, key);
    const v = r.view === 'vertices' && r.vertices.length === 1 ? r.vertices[0] : -1;
    const at = v < 0 ? -1 : run.findIndex((q) => q.x === p.vertices.x[v] && q.y === p.vertices.y[v]);
    if (at < 0 || (knots.length > 0 && along[at] < knots[knots.length - 1].t)) lost = true;
    else knots.push({ t: along[at], v: values[i] });
  }
  if (lost) return [{ path: [...run], halfWidthCm: Math.max(...values) * 0.5 }];
  // The profile's value at t approached from the right (into the side after t) or from the left.
  const valueAt = (t: number, fromRight: boolean): number => {
    if (fromRight ? t < knots[0].t : t <= knots[0].t) return knots[0].v;
    for (let i = 0; i + 1 < knots.length; i += 1) {
      const a = knots[i];
      const b = knots[i + 1];
      if (fromRight ? a.t <= t && t < b.t : a.t < t && t <= b.t) return a.v + quot((b.v - a.v) * (t - a.t), b.t - a.t, 'length', 'width profile');
    }
    return knots[knots.length - 1].v;
  };
  const out: { path: XY[]; halfWidthCm: number }[] = [];
  for (let i = 0; i + 1 < run.length; i += 1) {
    const t0 = along[i];
    const t1 = along[i + 1];
    let top = Math.max(valueAt(t0, true), valueAt(t1, false));
    for (const kn of knots) if (kn.t > t0 && kn.t < t1) top = Math.max(top, kn.v);
    const half = top * 0.5;
    const last = out[out.length - 1];
    if (last !== undefined && last.halfWidthCm === half) last.path.push(run[i + 1]);
    else out.push({ path: [run[i], run[i + 1]], halfWidthCm: half });
  }
  return out;
}

/** Does every side of the open piece lie within a centimetre of the trace or of one of the lines (its middle and its ends)? */
function alongBoundary(pts: readonly XY[], trace: readonly XY[], lines: readonly (readonly XY[])[]): boolean {
  const on = (q: XY): boolean => distToRing(q, trace) <= 1 || lines.some((l) => distToRing(q, l) <= 1);
  for (let i = 0; i + 1 < pts.length; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    if (!on(a) || !on(b) || !on({ x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 })) return false;
  }
  return true;
}

/** A chain of doubles as lattice points, consecutive repeats dropped (a closed chain without its closing repeat). */
function latChain(chain: readonly XY[], closed: boolean): LatticePoint[] {
  const lattice: LatticePoint[] = [];
  for (const q of chain) {
    const l = lat(q);
    const last = lattice[lattice.length - 1];
    if (last === undefined || last.x !== l.x || last.y !== l.y) lattice.push(l);
  }
  return closed ? openRing(lattice) : lattice;
}

/** A line's probe: halfway between its middle point and the trace there — inside the strip. */
function probeOf(pts: readonly XY[], trace: readonly XY[]): XY {
  const m = pts[Math.floor(pts.length / 2)];
  let foot: XY = m;
  let best = Infinity;
  for (let i = 0; i < trace.length; i += 1) {
    const f = footOn(m, trace[i], trace[i + 1 === trace.length ? 0 : i + 1]);
    if (f.d2 < best) {
      best = f.d2;
      foot = f.at;
    }
  }
  return { x: (m.x + foot.x) * 0.5, y: (m.y + foot.y) * 0.5 };
}
