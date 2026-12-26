// The rows of plots along the last wall (M0-c-04 hardening round S15; §4.4 S5a *Boundary*): between two gates a ribbon's town may
// have a row of plots before the wall, one plot deep, on a lane that leaves a gate's road at the edge of the clear ground and
// follows the wall. `wallRows` reads the wall, the stage's edge as the suburbs give it and the numbers drawn for the rows; it returns the
// lattice nodes the rows take, which the stage's field then holds at 0 (./mainRoads.ts `heldBoundary`), and their lanes
// (`StageBoundary.lanes`), which S5c lays before its queue. It writes nothing.
//   * THE FACE LINE, on which the lane's middle runs, is the wall's ring moved outward so far that each of its sides clears the
//     wall's strip and half a lane. The standing main roads cross it at the gates, one place a road; a stretch runs from one to
//     the next counter-clockwise, and stretch 0 begins at the road that stands first in the list the stage's land is shared by.
//   * A STRETCH has a row with the town's one chance; it begins beside one of its two gates, at the first ground the suburb has
//     not taken, and ends at its length, or where the ground is taken, wet or steep, or 30 m before the other gate.
//   * ITS LAND is what lies outside the wall no farther than the row's depth beyond the face line, from where its lane leaves the
//     road to its far end. While the rows together hold more than their share of the stage's land, the last stretch's goes.
import type { LatticePoint } from '@plat/kernel';
import type { Id } from '@plat/model';
import { ccw, crossParams, footOn, lat, openRing, unitOf } from '../enceinte/plane.js';
import { distToSegment2, insideRing, quot, type XY } from '../siting/geom.js';
import { boxOf } from '../siting/lattice.js';
import type { Lattice } from '../siting/types.js';
import type { GivenLane, WayLine } from './boundary.js';

/** The rows' block of numbers: the town's chance, then three a stretch. */
export const ROW_DRAWS = 193;
/** The most stretches it serves. */
const STRETCHES = 64;
/** The wall's face is read by steps of so many cm. */
const STEP_CM = 1_000;
/** A row begins and ends at least so far from a gate (cm). */
const GATE_CM = 3_000;
/** The shortest row (cm of face). */
const LEAST_CM = 6_000;
/** Ground before the wall is asked at the face line and so far beyond it (cm); it is taken where the first of these is the stage's. */
const BEYOND_CM = [1_500, 3_000] as const;
/** The steepest ground built on outside the wall (rise over run). */
export const STEEP = 0.15;
/** A road runs along the face where the face so far from their crossing lies within `BESIDE_CM` of it (cm). */
const ALONG_CM = 1_500;
const BESIDE_CM = 1_000;
/** Its lane then leaves it by the shortest way to the first place of the face so far clear of it, asked by steps, up to a last one (cm). */
const CLEAR_CM = 1_500;
const CLEAR_STEP_CM = 500;
const CLEAR_LAST_CM = 6_000;
/** Vertices of the face nearer than this to a lane's end are left out (cm). */
const SHORT_CM = 100;

/** The four cells of walls.json's `gateLaw` the rows read (cm). */
export interface RowCells {
  readonly chance: readonly [number, number];
  readonly lengthCm: readonly [number, number];
  readonly depthCm: readonly [number, number];
  readonly share: number;
}

/** What `wallRows` reads. */
export interface RowsInput {
  readonly lattice: Lattice;
  /** The last wall's line, and how far from its middle the lanes' middle runs (cm). */
  readonly wall: readonly LatticePoint[];
  readonly faceCm: number;
  /** The nodes of the stages before; the stage's edge as the suburbs give it, and the land asked for it (cm²). */
  readonly enclosure: Uint8Array;
  readonly outline: readonly XY[];
  readonly askedCm2: number;
  /** The standing main ways as they were committed, and the main roads by their lattice courses, in the list's order. */
  readonly ways: readonly WayLine[];
  readonly courses: readonly { readonly nodes: readonly number[] }[];
  readonly cells: RowCells;
  /** `ROW_DRAWS` uniforms. */
  readonly draw: readonly number[];
}

/** One row of plots. */
export interface WallRow {
  readonly stretch: number;
  /** The way of the gate it begins at, and whether it runs from there with the wall (counter-clockwise) or against it. */
  readonly gate: Id;
  readonly side: 1 | -1;
  /** From the gate to where it begins, and its length, along the face (cm). */
  readonly fromCm: number;
  readonly lengthCm: number;
  readonly depthCm: number;
  readonly landCm2: number;
  readonly laneCm: number;
  /** Why it is not laid: the rows held more than their share. Null: it stands. */
  readonly dropped: 'share' | null;
}

/** What the rows' report names. */
export interface RowsReport {
  readonly chance: number;
  /** The stretches from stretch 0 on: the ways at their two ends and their length along the face (cm). */
  readonly stretches: readonly { readonly from: Id; readonly to: Id; readonly lengthCm: number }[];
  readonly rows: readonly WallRow[];
}

/** The lattice node nearest a point, within one spacing or two of it; −1 where none is. */
export function nodeFinder(lattice: Lattice): (p: XY) => number {
  const cell = 2 * lattice.spacingCm;
  const key = (x: number, y: number): string => `${String(Math.floor(quot(x, cell, 'length', 'node cell')))},${String(Math.floor(quot(y, cell, 'length', 'node cell')))}`;
  const cells = new Map<string, number[]>();
  lattice.points.forEach((q, i) => {
    const k = key(q.x, q.y);
    const at = cells.get(k);
    if (at === undefined) cells.set(k, [i]);
    else at.push(i);
  });
  return (p) => {
    let best = -1;
    let bestD = Infinity;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (const i of cells.get(key(p.x + dx * cell, p.y + dy * cell)) ?? []) {
          const q = lattice.points[i];
          const d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
          if (d < bestD || (d === bestD && i < best)) {
            best = i;
            bestD = d;
          }
        }
      }
    }
    return best;
  };
}

/** Which course of the list comes first within two lattice steps of `p`, by its place; the list's length where no course does. */
export function placeInList(lattice: Lattice, courses: readonly { readonly nodes: readonly number[] }[], p: XY): number {
  const reach2 = 4 * lattice.spacingCm * lattice.spacingCm;
  const X = lattice.points;
  const at = courses.findIndex(({ nodes }) => nodes.some((v, i) => distToSegment2(p, X[nodes[Math.max(0, i - 1)]], X[v]) <= reach2));
  return at < 0 ? courses.length : at;
}

/** The wall's ring, counter-clockwise, each vertex moved outward along its corner's bisector so far that both its sides move by `cm`. */
export function faceLine(wall: readonly LatticePoint[], cm: number): XY[] {
  const n = wall.length;
  const out = wall.map((p, i) => {
    const q = wall[i + 1 === n ? 0 : i + 1];
    const u = unitOf({ x: q.x - p.x, y: q.y - p.y }) ?? { x: 1, y: 0 };
    return { x: u.y, y: -u.x };
  });
  return wall.map((p, i) => {
    const [a, b] = [out[i === 0 ? n - 1 : i - 1], out[i]];
    const m = { x: a.x + b.x, y: a.y + b.y };
    // Never farther than twenty times `cm`: the sides of a corner that nearly folds back have no such point.
    const f = quot(2 * cm * 100, Math.max(1, (m.x * m.x + m.y * m.y) * 100), 'count', 'corner of the face');
    return { x: p.x + f * m.x, y: p.y + f * m.y };
  });
}

/** A closed line by its arc: its length, the point at an arc with the outward normal there, the vertices between two arcs, the arc nearest a point. */
interface Loop {
  readonly length: number;
  at(s: number): { readonly p: XY; readonly out: XY };
  /** The vertices strictly between `s` and `s` + `run` (run < 0: walked backwards), in that order, but those within `SHORT_CM` of either end. */
  between(s: number, run: number): XY[];
  near(p: XY): { readonly s: number; readonly d2: number };
}

function loopOf(ring: readonly XY[]): Loop {
  const n = ring.length;
  const cum = [0];
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [ring[i], ring[i + 1 === n ? 0 : i + 1]];
    cum.push(cum[i] + Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y)));
  }
  const length = cum[n];
  const within = (s: number): number => s - Math.floor(quot(s, length, 'length', 'arc of the wall')) * length;
  return {
    length,
    at(s) {
      const w = within(s);
      let i = 0;
      while (i + 1 < n && cum[i + 1] <= w) i += 1;
      const [a, b] = [ring[i], ring[i + 1 === n ? 0 : i + 1]];
      const u = unitOf({ x: b.x - a.x, y: b.y - a.y }) ?? { x: 0, y: 0 };
      return { p: { x: a.x + u.x * (w - cum[i]), y: a.y + u.y * (w - cum[i]) }, out: { x: u.y, y: -u.x } };
    },
    between(s, run) {
      const steps = ring.map((p, i) => ({ p, d: run > 0 ? within(cum[i] - s) : within(s - cum[i]) }));
      return steps.filter(({ d }) => d > SHORT_CM && d < Math.abs(run) - SHORT_CM).sort((a, b) => a.d - b.d).map(({ p }) => p);
    },
    near(p) {
      let best = { s: 0, d2: Infinity };
      for (let i = 0; i < n; i += 1) {
        const f = footOn(p, ring[i], ring[i + 1 === n ? 0 : i + 1]);
        if (f.d2 < best.d2) best = { s: cum[i] + f.t * (cum[i + 1] - cum[i]), d2: f.d2 };
      }
      return best;
    },
  };
}

/** The point of a way nearest `p`, and how far it is (cm). */
export function onWay(line: WayLine, p: XY): { readonly at: XY; readonly cm: number } {
  let best: { at: XY; cm: number } = { at: p, cm: Infinity };
  for (const { points } of line.runs) {
    for (let i = 1; i < points.length; i += 1) {
      const f = footOn(p, points[i - 1], points[i]);
      if (Math.sqrt(f.d2) < best.cm) best = { at: f.at, cm: Math.sqrt(f.d2) };
    }
  }
  return best;
}

/** Between the two ends of a cell's pair, at the uniform `u`. */
export function even(pair: readonly [number, number], u: number): number {
  return pair[0] + (pair[1] - pair[0]) * u;
}

/** A place on the face line where a main road crosses it. */
interface GateOnFace {
  readonly line: WayLine;
  readonly s: number;
  readonly at: LatticePoint;
}

/** The first place along the ring where each way crosses it, in the ring's order. */
function gatesOnFace(face: readonly XY[], ways: readonly WayLine[]): GateOnFace[] {
  const out: GateOnFace[] = [];
  const n = face.length;
  for (const line of ways) {
    let s = 0;
    for (let i = 0; i < n; i += 1) {
      const [a, b] = [face[i], face[i + 1 === n ? 0 : i + 1]];
      const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
      let first: number | null = null;
      for (const { points } of line.runs) {
        for (let j = 1; j < points.length; j += 1) {
          const [p, q] = [points[j - 1], points[j]];
          if (Math.max(p.x, q.x) < Math.min(a.x, b.x) || Math.min(p.x, q.x) > Math.max(a.x, b.x) || Math.max(p.y, q.y) < Math.min(a.y, b.y) || Math.min(p.y, q.y) > Math.max(a.y, b.y)) continue;
          const x = crossParams(a, b, p, q);
          if (x !== null && (first === null || x.t < first)) first = x.t;
        }
      }
      if (first !== null) {
        out.push({ line, s: s + first * len, at: lat({ x: a.x + first * (b.x - a.x), y: a.y + first * (b.y - a.y) }) });
        break;
      }
      s += len;
    }
  }
  return out.sort((p, q) => p.s - q.s);
}

/** A row before the share is asked. */
interface Laid {
  readonly row: Omit<WallRow, 'dropped'>;
  readonly nodes: readonly number[];
  readonly lane: GivenLane;
}

/** The rows of a town (see the header): their nodes, their lanes and what the stage's report names. */
export function wallRows(input: RowsInput): RowsReport & { readonly nodes: readonly number[]; readonly lanes: readonly GivenLane[] } {
  const { lattice, cells, draw, faceCm } = input;
  const wall = ccw(openRing(input.wall));
  const face = faceLine(wall, faceCm);
  const [onFace, onWall] = [loopOf(face), loopOf(wall)];
  const chance = even(cells.chance, draw[0]);
  const gates = gatesOnFace(face, input.ways);
  if (gates.length > STRETCHES) throw new RangeError(`wallRows: the last wall has ${String(gates.length)} stretches, more than ${String(STRETCHES)}`);
  const places = gates.map((g) => placeInList(lattice, input.courses, g.at));
  const first = places.indexOf(Math.min(...places));
  const inTurn = gates.map((_, i) => gates[(first + i) % gates.length]);
  const nearest = nodeFinder(lattice);
  const sound = (p: XY): boolean => {
    const u = nearest(p);
    return u >= 0 && lattice.interior[u] === 1 && lattice.water[u] === 0 && lattice.slope[u] <= STEEP;
  };
  const beyond = (s: number, cm: number): XY => {
    const { p, out } = onFace.at(s);
    return { x: p.x + out.x * cm, y: p.y + out.y * cm };
  };
  const good = (s: number): boolean => [0, ...BEYOND_CM].every((cm) => sound(beyond(s, cm)));
  const taken = (s: number): boolean => insideRing(input.outline, beyond(s, BEYOND_CM[0]), true);
  const own = new Set<number>();

  /** The lane of a row that runs from a gate to `end` along the face: where it leaves the road, and its line. */
  const laneTo = (g: GateOnFace, dir: 1 | -1, end: number): LatticePoint[] => {
    let leaves: XY = g.at;
    let joins = 0;
    if (onWay(g.line, onFace.at(g.s + dir * ALONG_CM).p).cm <= BESIDE_CM) {
      joins = CLEAR_CM;
      while (joins < CLEAR_LAST_CM && onWay(g.line, onFace.at(g.s + dir * joins).p).cm < CLEAR_CM) joins += CLEAR_STEP_CM;
      leaves = onWay(g.line, onFace.at(g.s + dir * joins).p).at;
    }
    const on = joins === 0 ? [] : [onFace.at(g.s + dir * joins).p];
    return [leaves, ...on, ...onFace.between(g.s + dir * joins, dir * (end - joins)), onFace.at(g.s + dir * end).p].map(lat);
  };

  const stretches = inTurn.map((g, i) => {
    const to = inTurn[(i + 1) % inTurn.length];
    // One gate alone makes one stretch, the whole ring.
    const run = to.s - g.s;
    return { g, to, lengthCm: run < 0 || inTurn.length === 1 ? run + onFace.length : run };
  });
  const laid: Laid[] = [];
  stretches.forEach(({ g: from, to, lengthCm }, stretch) => {
    const [uRow, uSide, uDepth] = draw.slice(1 + 3 * stretch, 4 + 3 * stretch);
    if (!(uRow < chance)) return;
    const dir = uSide < 0.5 ? 1 : -1;
    const g = dir === 1 ? from : to;
    const s = (cm: number): number => g.s + dir * cm;
    const asked = even(cells.lengthCm, 2 * uSide - (dir === 1 ? 0 : 1));
    const depthCm = even(cells.depthCm, uDepth);
    const last = lengthCm - GATE_CM;
    // Good ground leads from the gate to the first free place, the first step not asked.
    let begin = STEP_CM;
    while (begin <= last && good(s(begin)) && (begin < GATE_CM || taken(s(begin)))) begin += STEP_CM;
    if (begin > last || !good(s(begin))) return;
    const limit = Math.min(begin + asked, last);
    let end = begin;
    while (end + STEP_CM <= limit && good(s(end + STEP_CM)) && !taken(s(end + STEP_CM))) end += STEP_CM;
    // The rest of the last step, where the row ends by its length or before the other gate.
    if (end + STEP_CM > limit) end = limit;
    if (end - begin < LEAST_CM) return;
    const line = laneTo(g, dir, end);
    // Its land: from where the lane leaves the road to its far end, read on the wall.
    const a = onWall.near(line[0]).s;
    const run = (to0: number): number => {
      const d = dir * (to0 - a);
      return d < 0 ? d + onWall.length : d;
    };
    const far = run(onWall.near(onFace.at(s(end)).p).s);
    const reach = faceCm + depthCm;
    const box = boxOf(line);
    const nodes: number[] = [];
    lattice.points.forEach((p, u) => {
      if (p.x < box[0] - reach || p.x > box[2] + reach || p.y < box[1] - reach || p.y > box[3] + reach) return;
      if (input.enclosure[u] === 1 || lattice.interior[u] !== 1 || lattice.water[u] !== 0 || own.has(u)) return;
      const w = onWall.near(p);
      if (w.d2 <= reach * reach && run(w.s) <= far && !insideRing(wall, p, true)) nodes.push(u);
    });
    for (const u of nodes) own.add(u);
    let laneCm = 0;
    for (let i = 1; i < line.length; i += 1) laneCm += Math.sqrt((line[i].x - line[i - 1].x) * (line[i].x - line[i - 1].x) + (line[i].y - line[i - 1].y) * (line[i].y - line[i - 1].y));
    laid.push({
      row: { stretch, gate: g.line.way, side: dir, fromCm: begin, lengthCm: end - begin, depthCm, landCm2: nodes.length * lattice.cellAreaCm2, laneCm },
      nodes,
      lane: { line, way: g.line.way, kind: 'row' },
    });
  });
  let held = own.size * lattice.cellAreaCm2;
  let stand = laid.length;
  for (; stand > 0 && held > cells.share * input.askedCm2; stand -= 1) held -= laid[stand - 1].row.landCm2;
  const kept = laid.slice(0, stand);
  return {
    chance,
    stretches: stretches.map(({ g, to, lengthCm }) => ({ from: g.line.way, to: to.line.way, lengthCm })),
    rows: laid.map(({ row }, i) => ({ ...row, dropped: i < stand ? null : 'share' })),
    nodes: kept.flatMap((x) => x.nodes),
    lanes: kept.map((x) => x.lane),
  };
}
