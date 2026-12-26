// The river that stops a town's walls (§4.2 S3 (4), (6), §4.4 S5a *Boundary*; Q339, J896, J897; M0-c-01). Old towns crossed a brook
// with their walls and stopped at a real river. Each town has one limit (`Site.land.riverLimitM`): a river at least so wide where the
// town meets it BOUNDS the town, and every walled stage grows on the plaza's bank alone, behind a strip of quay.
//   THE RIVERS (`bankOf`, once a slice). A river is one water face, read by one width: that of the deck the town reaches first, for
// read deck by deck a town would cross at one bridge and stop at the next. A face no deck leads over is wider than any limit. A wide
// river bounds where the plaza leaves room for quay and wall, and where the last wall comes to it; one farther off bounds nothing. A
// narrower one bounds a stage that would take no real piece of land beyond it: the brook is then the wall's moat. Where it bounds the
// first stage alone, the later wall crosses it.
//   THE VIEW (`walledView`). A walled stage reads its field, threshold, level set and rounding on the lattice with the river's edges
// shut and with a `room` per node: how far it stands inside the line the stage keeps from the bank. A node without room is closed, and
// closed ground is no land, so nothing of the level set's own rules changes. The roads to the land gates run on `landLattice`, the
// closed nodes shut too.
//   THE BRIDGE (`bridgeOf`). One gate opens on the quay, the bridge's: a front node, its way in from the plaza, over the deck and on
// to the frame, such that S4 can lay both approaches (backbone/route.ts `approachUsable`).
// Where no river bounds a town nothing here is read and every step has the lattice itself. Choices: C-0800.
import type { LatticePoint } from '@plat/kernel';
import { meetsWaterOff, waterSides } from '../backbone/commit.js';
import { approachUsable, crossingsOf, insideTurningCircles, routeGraph, type Crossing, type RouteGraph } from '../backbone/route.js';
import { segD2 } from '../enceinte/plane.js';
import { stripWidths } from '../enceinte/strips.js';
import { fieldT, stageThreshold } from './field.js';
import { bearingCdeg, distToSegment, distToSegment2, HA_CM2, insideRing, latticeAt, quot, type XY } from './geom.js';
import { boxOf, latticeSpacing, meetsFace } from './lattice.js';
import { levelSet } from './levelset.js';
import { isClosed } from './rounded.js';
import { alongRadius, outwardHeuristic, rimNodes, WorkLimitReached } from './routes.js';
import type { DeckSegment, Field, GatePick, GateRoute, Lattice, LevelSet, Site } from './types.js';
import { costAlong, distance, laidPoints, leastCourse, shutAt, type Course, type StepFactor } from './wide.js';

/** One river that bounds a walled stage. */
export interface BankRiver {
  /** Its face among the lattice's water faces, and the face's ring. */
  readonly face: number;
  readonly ring: readonly LatticePoint[];
  /** The width the town meets (cm): the length of the deck it reaches first; Infinity where no deck leads over. */
  readonly widthCm: number;
  /** Each node's distance to the nearest side of the ring (cm), exact up to 300 m, Infinity beyond. */
  readonly off: Float64Array;
  /** On a river that bounds the first walled stage alone: the quay kept from it (cm) whatever the stage's own. */
  readonly quayCm?: number;
}

/** What the rivers that bound a stage part off. Every array is by the slice's lattice. */
export interface Bank {
  readonly rivers: readonly BankRiver[];
  /** 1 on the water nodes that lie in a bounding face. */
  readonly wet: Uint8Array;
  /** The lattice's weights with every edge that meets a bounding face at Infinity. */
  readonly shut: Float64Array;
  /** 1 on the plaza's bank: the nodes reached from its attach nodes over edges open in `shut`, and the reserved ones. */
  readonly own: Uint8Array;
  /** Each node's distance to the nearest side of any bounding face (cm), exact up to 300 m, Infinity beyond. */
  readonly off: Float64Array;
  /** Does town stand between two walls at the river? `land.between` where there are two and the plaza leaves room for it. */
  readonly between: boolean;
}

/**
 * What a river is to the town. `wide`: it bounds every walled stage by its width; `piece`: narrower, and it bounds them for there is no
 * real piece of land beyond; `first`: so it bounds the first walled stage alone; `near`: wide, and too near the plaza for a wall between;
 * `far`: wide, and the last wall does not come to it; `crossed`: the walls cross it.
 */
export type RiverRole = 'wide' | 'piece' | 'first' | 'near' | 'far' | 'crossed';

/** The slice's rivers as reported (`S3Report.river`). */
export interface RiverReport {
  readonly limitM: number;
  /**
   * Per water face, in the plan's order: its width (null where no deck leads over it), its role, and for `piece` and `first` the land
   * the stage would have held beyond it: its hectares and how far it reaches from the river (m; at most 300).
   */
  readonly rivers: readonly { readonly widthM: number | null; readonly role: RiverRole; readonly ha?: number; readonly depthM?: number }[];
  /** With two walls, a bounding river and `land.between` alone: whether the plaza leaves room for town between the walls there. */
  readonly between?: 'stands' | 'no room';
  /** Where a river bounds stage 1: the share of the pick contour on its front, N by the land law and as asked, and the bridge gate's deck. */
  readonly gates?: { readonly frontShare: number; readonly nLand: number; readonly n: number; readonly bridge: string };
}

/** The rivers that bound the first walled stage, and those that bound the later ones: one object where they are the same, null where none does. */
export interface Banks {
  readonly bank: Bank | null;
  readonly later: Bank | null;
  /** Absent on a site without water. */
  readonly report?: RiverReport;
}

/** How far a node's distance from a bank is read (cm), in squares of a third of it. */
const OFF_REACH_CM = 30_000;
const OFF_CELL_CM = 10_000;
/** The least land beyond a narrower river that a wall goes over it for (J896): so many hectares, some of it so far (cm) from the river. */
const PIECE_HA = 7;
const PIECE_DEEP_CM = 10_000;
/** The nodes within this of the plaza's ring (cm) are open to a walled stage whatever the quay. */
const PLAZA_CLEAR_CM = 3_000;
/** The room of a node that is open whatever its distance from the bank (cm). */
const HELD_ROOM_CM = 100;
/** What a later line may move by itself beyond the least distance between two walls (cm). */
const BETWEEN_SLACK_CM = 500;
/** The room a plaza leaves beyond the quay where town is to stand between two walls (cm). */
const BETWEEN_ROOM_CM = 1_000;
/** A dry node this many spacings from a deck's end stands at it; the last wall comes to a river whose bank is this many beyond its quay. */
const AT_DECK = 1.5;
const REACH_STEPS = 2;
/** The bridge's way: the front nodes and far nodes tried at a deck, and how much farther than two radii an approach is kept clear (cm). */
const FRONT_TRIED = 6;
const FAR_TRIED = 4;
const BARRED_SLACK_CM = 100;

const isWalled = (site: Site, k: number): boolean => k >= 1 && k <= site.land.regimes.length && site.tables.table('regimes').value(site.land.regimes[k - 1], 'walled') === true;

/** The number (1 …) of the last walled stage; 0: none is walled. */
export function lastWalled(site: Site): number {
  let k = site.land.regimes.length;
  while (k > 0 && !isWalled(site, k)) k -= 1;
  return k;
}

/** The land (ha) of the walled stages up to stage k together. */
function walledHa(site: Site, k: number): number {
  let ha = 0;
  for (let i = 1; i <= k; i += 1) if (isWalled(site, i)) ha += site.land.stagesHa[i - 1];
  return ha;
}

/** The widths of a wall's two strips (cm). */
const stripsOf = (site: Site): { inner: number; outer: number } => stripWidths(site.tables.table('walls').row('era.default'));

/**
 * How far (cm) the line of walled stage k keeps from a river that bounds it: twice the wall's outer strip, one of the wall's own clear
 * ground and as much again before it. An earlier wall keeps `gateLaw.wallsApartM` more, and 5 m for the lines' own moves, where town is
 * to stand `between` the two (`Bank.between`); else the later one shares its line there.
 */
export function quayCm(site: Site, k: number, between: boolean): number {
  const quay = 2 * stripsOf(site).outer;
  return between && k < lastWalled(site) ? quay + site.tables.table('walls').num('gateLaw', 'wallsApartM') * 100 + BETWEEN_SLACK_CM : quay;
}

/** The room (cm) a square leaves before a river that bounds the town: a wall and its quay. Nearer than that a wide river cannot bound it. */
export function wallClearCm(site: Site): number {
  const { inner, outer } = stripsOf(site);
  return 2 * outer + inner;
}

/** A river so wide (cm) is never walled across here: of the 27 towns J896's study read on one wider than about 100 m none did it. */
const NEVER_CROSSED_CM = 10_000;

/**
 * How far (cm) the square keeps from each water face (Q380): one step of the lattice, so that a street passes before it; from a river
 * 100 m wide or wider at the deck nearest the nucleus, or that no deck leads over, the room of a wall and its quay, for such a river
 * must bound the town and no wall can go over it (Q385).
 */
export function squareClearCm(site: Site): number[] {
  const { spacingCm } = latticeSpacing(site);
  return site.water.faces.map((ring) => {
    let least = Infinity;
    let width = Infinity;
    for (const d of site.water.decks) {
      const cm = distToSegment(site.centre, d.a, d.b);
      if (cm < least && deckIn(ring, d)) [least, width] = [cm, distance(d.a, d.b)];
    }
    return width >= NEVER_CROSSED_CM ? wallClearCm(site) : spacingCm;
  });
}

/**
 * How far (cm) a square that is moved keeps from every bridge site: a through road's least radius and a wall's outer strip. The road
 * over a bridge comes to it straight for that radius; with the square nearer before the deck no road could.
 */
export function deckClearCm(site: Site): number {
  return site.tables.table('ways').num('through', 'minRadiusM') * 100 + stripsOf(site).outer;
}

/** The squared distance between the sides of two rings. */
function ringGap2(a: readonly XY[], b: readonly XY[]): number {
  let least = Infinity;
  a.forEach((p, i) => {
    const q = a[i + 1 === a.length ? 0 : i + 1];
    b.forEach((r, j) => {
      const s = b[j + 1 === b.length ? 0 : j + 1];
      least = Math.min(least, segD2(p, q, r, s));
    });
  });
  return least;
}

/** The distance (cm) between a water face and the nearest reservation's ring. */
const plazaRoom = (lattice: Lattice, ring: readonly XY[]): number => Math.sqrt(Math.min(...lattice.costs.reservations.map((r) => ringGap2(r.ring, ring))));

/**
 * Each node's distance to the nearest side of the ring (cm): exact up to `OFF_REACH_CM`, Infinity beyond. The sides are listed by the
 * squares their boxes touch, and a node reads the squares about its own, ring by ring, until none left can hold a nearer side. With
 * `was`, the distances on the points `then`, only the nodes that stand elsewhere now are read again.
 */
export function offOf(points: readonly LatticePoint[], ring: readonly XY[], was?: { readonly off: Float64Array; readonly points: readonly LatticePoint[] }): Float64Array {
  const out = was === undefined ? new Float64Array(points.length).fill(Infinity) : was.off.slice();
  const [x0, y0, x1, y1] = boxOf(ring);
  const cell = (v: number, from: number): number => Math.floor(quot(v - from, OFF_CELL_CM, 'length', 'bank square'));
  const cols = cell(x1, x0) + 1;
  const rows = cell(y1, y0) + 1;
  const squares: number[][] = Array.from({ length: cols * rows }, () => []);
  const after = (i: number): XY => ring[i + 1 === ring.length ? 0 : i + 1];
  ring.forEach((a, i) => {
    const b = after(i);
    for (let r = cell(Math.min(a.y, b.y), y0); r <= cell(Math.max(a.y, b.y), y0); r += 1) {
      for (let c = cell(Math.min(a.x, b.x), x0); c <= cell(Math.max(a.x, b.x), x0); c += 1) squares[r * cols + c].push(i);
    }
  });
  const far = Math.round(quot(OFF_REACH_CM, OFF_CELL_CM, 'length', 'bank squares'));
  points.forEach((p, i) => {
    if (was !== undefined && was.points[i] === p) return;
    out[i] = Infinity;
    if (p.x < x0 - OFF_REACH_CM || p.x > x1 + OFF_REACH_CM || p.y < y0 - OFF_REACH_CM || p.y > y1 + OFF_REACH_CM) return;
    const cx = cell(p.x, x0);
    const cy = cell(p.y, y0);
    let d2 = Infinity;
    // A side none of whose squares lies within k squares of the node's own stands farther than k squares from it.
    for (let k = 0; k <= far && d2 > (k - 1) * OFF_CELL_CM * ((k - 1) * OFF_CELL_CM); k += 1) {
      for (let r = Math.max(0, cy - k); r <= Math.min(rows - 1, cy + k); r += 1) {
        const step = Math.abs(r - cy) === k ? 1 : 2 * k;
        for (let c = cx - k; c <= cx + k; c += Math.max(1, step)) {
          if (c < 0 || c >= cols) continue;
          for (const s of squares[r * cols + c]) d2 = Math.min(d2, distToSegment2(p, ring[s], after(s)));
        }
      }
    }
    if (d2 <= OFF_REACH_CM * OFF_REACH_CM) out[i] = Math.sqrt(d2);
  });
  return out;
}

/** The deck's middle lies in the face: the deck is that river's. */
const deckIn = (ring: readonly XY[], d: DeckSegment): boolean => insideRing(ring, { x: (d.a.x + d.b.x) * 0.5, y: (d.a.y + d.b.y) * 0.5 }, true);

/** The width (cm) the town meets a river at: the length of the deck whose near end it reaches first by `dist`; Infinity where it reaches none. */
function widthMet(lattice: Lattice, ring: readonly XY[], dist: Float64Array): number {
  const { points, water, spacingCm } = lattice;
  const reach = AT_DECK * spacingCm;
  const wayTo = (end: XY): number => {
    let least = Infinity;
    points.forEach((p, i) => {
      if (Math.abs(p.x - end.x) <= reach && Math.abs(p.y - end.y) <= reach && water[i] === 0 && dist[i] < least && distance(p, end) <= reach) least = dist[i];
    });
    return least;
  };
  let first = Infinity;
  let width = Infinity;
  for (const d of lattice.costs.water.decks) {
    if (!deckIn(ring, d)) continue;
    const way = Math.min(wayTo(d.a), wayTo(d.b));
    if (way >= first) continue;
    first = way;
    width = distance(d.a, d.b);
  }
  return width;
}

/** The lattice's weights with every edge that meets one of the faces at Infinity. */
function shutWeights(lattice: Lattice, rings: readonly (readonly LatticePoint[])[]): Float64Array {
  const { points, graph: g } = lattice;
  const weights = Float64Array.from(g.weights);
  for (let u = 0; u < g.n; u += 1) {
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) {
      if (weights[e] < Infinity && rings.some((r) => meetsFace(lattice, r, points[u], points[g.targets[e]]))) weights[e] = Infinity;
    }
  }
  return weights;
}

/** 1 on the reserved nodes and on those reached from the attach nodes over open edges of `weights`. */
function reachedOver(lattice: Lattice, weights: Float64Array): Uint8Array {
  const { graph: g, attachNodes, reservedNodes } = lattice;
  const own = new Uint8Array(g.n);
  const stack: number[] = [];
  const take = (v: number): void => {
    if (own[v] === 1) return;
    own[v] = 1;
    stack.push(v);
  };
  for (const list of attachNodes) for (const v of list) take(v);
  while (stack.length > 0) {
    const u = stack.pop() as number;
    for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (weights[e] < Infinity) take(g.targets[e]);
  }
  for (const v of reservedNodes) own[v] = 1;
  return own;
}

/** The nearest of the rivers, node by node. */
function leastOff(rivers: readonly BankRiver[], n: number): Float64Array {
  const off = new Float64Array(n).fill(Infinity);
  for (const r of rivers) for (let i = 0; i < n; i += 1) if (r.off[i] < off[i]) off[i] = r.off[i];
  return off;
}

/** The bank the rivers part off. */
function bankBy(lattice: Lattice, rivers: readonly BankRiver[], between: boolean): Bank {
  const { points, water } = lattice;
  const wet = new Uint8Array(points.length);
  for (const { ring } of rivers) for (let i = 0; i < wet.length; i += 1) if (water[i] === 1 && meetsFace(lattice, ring, points[i], points[i])) wet[i] = 1;
  const shut = shutWeights(lattice, rivers.map((r) => r.ring));
  return { rivers, wet, shut, own: reachedOver(lattice, shut), off: leastOff(rivers, wet.length), between };
}

/** The bank with its distances read again on the lattice whose points `straighten` has moved from those of `solvedOn`. */
export function movedBank(bank: Bank, solvedOn: Lattice, lattice: Lattice): Bank {
  if (lattice === solvedOn) return bank;
  const rivers = bank.rivers.map((r) => ({ ...r, off: offOf(lattice.points, r.ring, { off: r.off, points: solvedOn.points }) }));
  return { ...bank, rivers, off: leastOff(rivers, lattice.points.length) };
}

/** 1 on the nodes a walled stage holds about the plaza: the reserved and the attach nodes, and the interior ones within 30 m of its ring. */
function plazaNodes(lattice: Lattice): Uint8Array {
  const { points, interior } = lattice;
  const out = new Uint8Array(points.length);
  for (const v of lattice.reservedNodes) out[v] = 1;
  for (const list of lattice.attachNodes) for (const v of list) out[v] = 1;
  for (const { ring } of lattice.costs.reservations) {
    const [x0, y0, x1, y1] = boxOf(ring);
    points.forEach((p, i) => {
      if (interior[i] !== 1 || p.x < x0 - PLAZA_CLEAR_CM || p.x > x1 + PLAZA_CLEAR_CM || p.y < y0 - PLAZA_CLEAR_CM || p.y > y1 + PLAZA_CLEAR_CM) return;
      if (ring.some((a, k) => distToSegment2(p, a, ring[k + 1 === ring.length ? 0 : k + 1]) <= PLAZA_CLEAR_CM * PLAZA_CLEAR_CM)) out[i] = 1;
    });
  }
  return out;
}

/**
 * The lattice as a walled stage behind `quay` cm of quay sees it: `room`, the nodes without room as water, the river's edges shut. A
 * node of the plaza's bank has the room its distance leaves; one in the river or beyond it less than none, by its distance on that
 * side, so that the line between two nodes runs at the quay's width exactly; the water of a river the stage crosses has all it wants.
 * The dry nodes of the plaza's bank about the plaza, and those of `held` (a later wall's enclosure), are open whatever their room.
 */
export function walledView(lattice: Lattice, bank: Bank, quay: number, held: Uint8Array | null = null): Lattice {
  const n = lattice.points.length;
  const room = new Float64Array(n).fill(Infinity);
  const water = lattice.water.slice();
  const about = plazaNodes(lattice);
  for (let i = 0; i < n; i += 1) {
    const dry = lattice.water[i] === 0;
    if (!dry && bank.wet[i] === 0) continue;
    const mine = dry && bank.own[i] === 1;
    if (mine) for (const r of bank.rivers) room[i] = Math.min(room[i], r.off[i] - (r.quayCm ?? quay));
    else {
      let off = Infinity;
      let strip = quay;
      for (const r of bank.rivers) if (r.off[i] < off) [off, strip] = [r.off[i], r.quayCm ?? quay];
      room[i] = -(off < Infinity ? off : 0) - strip;
    }
    if (mine && room[i] <= 0 && (about[i] === 1 || held?.[i] === 1)) room[i] = HELD_ROOM_CM;
    if (room[i] <= 0) water[i] = 1;
  }
  return { ...lattice, graph: { ...lattice.graph, weights: bank.shut }, water, room };
}

/** The lattice as the roads to the land gates have it: the river's edges shut, and every step, short or long, at a closed node of `view`. */
export function landLattice(lattice: Lattice, view: Lattice): Lattice {
  const { graph: g, adjacency, long } = lattice;
  const weights = Float64Array.from(view.graph.weights);
  for (let u = 0; u < g.n; u += 1) for (let e = g.offsets[u]; e < g.offsets[u + 1]; e += 1) if (isClosed(view, u) || isClosed(view, g.targets[e])) weights[e] = Infinity;
  if (long === undefined) return { ...lattice, graph: { ...g, weights } };
  const to = long.to.slice();
  const weight = long.weight.slice();
  for (let q = 0; q < to.length; q += 1) {
    const u = Math.floor(q / 6);
    const d = q - 6 * u;
    if (to[q] === -1 || ![u, to[q], adjacency[q], adjacency[6 * u + (d === 5 ? 0 : d + 1)]].some((v) => isClosed(view, v))) continue;
    to[q] = -1;
    weight[q] = Infinity;
  }
  return { ...lattice, graph: { ...g, weights }, long: { ...long, to, weight } };
}

/** The nodes inside the contour's crossed edges that end on the river front, with room to stand, by index: where a bridge's gate can be. */
function frontNodes(view: Lattice, contourEdges: LevelSet['contourEdges']): number[] {
  const reserved = new Set(view.reservedNodes);
  const front = contourEdges.filter(([u, v]) => isClosed(view, v) && view.interior[u] === 1 && view.water[u] === 0 && !reserved.has(u));
  return [...new Set(front.map(([u]) => u))].sort((a, b) => a - b);
}

/** The last walled stage as the terrain alone lays it: its view, and the front nodes of the level set of all the walled land together. */
export function lastFront(site: Site, lattice: Lattice, bank: Bank): { view: Lattice; quay: number; front: number[]; set: LevelSet } {
  const last = lastWalled(site);
  const quay = quayCm(site, last, false);
  const view = walledView(lattice, bank, quay);
  const field = fieldT(view, [], 1);
  const set = levelSet(field, stageThreshold(field, walledHa(site, last) * HA_CM2).t);
  return { view, quay, front: frontNodes(view, set.contourEdges), set };
}

/** What a walled stage at threshold `t` holds beyond the one river `off` is read from, whose bank `own` is the plaza's. */
function pieceBeyond(field: Field, t: number, own: Uint8Array, off: Float64Array, reach: number): { met: boolean; ha: number; deepCm: number } {
  const { water, cellAreaCm2 } = field.lattice;
  const { selected, contourEdges } = levelSet(field, t);
  let nodes = 0;
  let deepCm = 0;
  for (let i = 0; i < selected.length; i += 1) {
    // A pocket no road leads to is beyond no river that has a deck.
    if (selected[i] !== 1 || water[i] === 1 || own[i] === 1 || !(field.T[i] < Infinity)) continue;
    nodes += 1;
    deepCm = Math.max(deepCm, Math.min(off[i], OFF_REACH_CM));
  }
  return { met: nodes > 0 || contourEdges.some(([u]) => off[u] <= reach), ha: quot(nodes * cellAreaCm2, HA_CM2, 'area', 'the land beyond a river'), deepCm };
}

/**
 * The rivers that bound the town's walled stages (see above). `dist` is the plaza tree's over the whole lattice. A town whose first
 * stage has no wall, or that has none at all, is bounded by none.
 */
export function bankOf(site: Site, lattice: Lattice, dist: Float64Array): Banks {
  const { faces } = lattice.costs.water;
  if (faces.length === 0) return { bank: null, later: null };
  const { riverLimitM } = site.land;
  const last = isWalled(site, 1) ? lastWalled(site) : 0;
  const strips = stripsOf(site);
  const reach = 2 * strips.outer + REACH_STEPS * lattice.spacingCm;
  const roles: { widthM: number | null; role: RiverRole; ha?: number; depthM?: number }[] = [];
  const widths = faces.map((ring) => widthMet(lattice, ring, dist));
  const rooms = faces.map((ring) => (last === 0 ? 0 : plazaRoom(lattice, ring)));
  const rivers = new Map<number, BankRiver>();
  const riverAt = (face: number): BankRiver => {
    const had = rivers.get(face);
    if (had !== undefined) return had;
    const made = { face, ring: faces[face], widthCm: widths[face], off: offOf(lattice.points, faces[face]) };
    rivers.set(face, made);
    return made;
  };
  faces.forEach((_, i) => {
    const wide = last > 0 && widths[i] >= riverLimitM * 100;
    const role = !wide ? 'crossed' : rooms[i] >= wallClearCm(site) ? 'wide' : 'near';
    roles.push({ widthM: widths[i] < Infinity ? Math.round(widths[i]) / 100 : null, role });
  });
  const withRole = (...of: RiverRole[]): number[] => roles.flatMap((r, i) => (of.includes(r.role) ? [i] : []));

  // The wide ones the last wall comes to.
  let bank = withRole('wide').length === 0 ? null : bankBy(lattice, withRole('wide').map(riverAt), false);
  if (bank !== null) {
    const { front } = lastFront(site, lattice, bank);
    for (const r of bank.rivers) if (!front.some((u) => r.off[u] <= reach)) roles[r.face].role = 'far';
    const met = bank.rivers.filter((r) => roles[r.face].role === 'wide');
    if (met.length < bank.rivers.length) bank = met.length === 0 ? null : bankBy(lattice, met, false);
  }

  // The narrower ones, each by itself, with the wide ones shut: what would the stages hold beyond it?
  const narrow = last === 0 ? [] : withRole('crossed').filter((i) => widths[i] < riverLimitM * 100 && rooms[i] >= wallClearCm(site));
  if (narrow.length > 0) {
    const field = fieldT(bank === null ? lattice : { ...lattice, graph: { ...lattice.graph, weights: bank.shut } }, [], 1);
    const at = [...new Set([1, last])].map((k) => stageThreshold(field, walledHa(site, k) * HA_CM2).t);
    for (const i of narrow) {
      const { off, ring } = riverAt(i);
      const own = reachedOver(lattice, shutWeights(lattice, [ring]));
      const pieces = at.map((t) => pieceBeyond(field, t, own, off, reach));
      const bounds = pieces.map((p) => p.met && (p.ha < PIECE_HA || p.deepCm < PIECE_DEEP_CM));
      const role = bounds[bounds.length - 1] ? 'piece' : bounds[0] ? 'first' : 'crossed';
      const told = pieces[role === 'first' ? 0 : pieces.length - 1];
      if (role !== 'crossed') Object.assign(roles[i], { role, ha: Math.round(told.ha * 10) / 10, depthM: Math.round(told.deepCm / 100) });
    }
  }

  // Town between two walls only where the plaza leaves room for it: else the later wall shares the first one's line there.
  const all = withRole('wide', 'piece');
  const alone = withRole('first');
  const asked = site.land.between && last > 1 && all.length > 0;
  const between = asked && all.every((i) => rooms[i] >= quayCm(site, 1, true) + BETWEEN_ROOM_CM);
  const later = all.length === 0 ? null : bankBy(lattice, all.map(riverAt), between);
  const first = alone.length === 0 ? later : bankBy(lattice, [...all.map(riverAt), ...alone.map((i) => ({ ...riverAt(i), quayCm: 2 * strips.outer }))], between);
  const report: RiverReport = { limitM: riverLimitM, rivers: roles, ...(asked ? { between: between ? 'stands' : 'no room' } : {}) };
  return { bank: first, later, report };
}

/** The share of a contour's length that runs along the river front: the sides both whose ends stand towards closed ground. */
export function frontShare(set: Pick<LevelSet, 'contour' | 'contourEdges'>, view: Lattice): number {
  let all = 0;
  let front = 0;
  set.contour.forEach((p, i) => {
    const j = i + 1 === set.contour.length ? 0 : i + 1;
    const cm = distance(p, set.contour[j]);
    all += cm;
    if (isClosed(view, set.contourEdges[i][1]) && isClosed(view, set.contourEdges[j][1])) front += cm;
  });
  return front === 0 ? 0 : quot(front, all, 'length', 'the front of a contour');
}

/** §4.2 S3 (4)'s fewer gates by the water: of those above two a quarter less, where the front has at least `least` of the contour. */
export function gatesByWater(n: number, share: number, least: number): number {
  return share >= least ? Math.min(n, 2 + Math.floor(0.75 * (n - 2) + 0.5)) : n;
}

/** What the bridge's gate is looked for with. */
export interface BridgeSearch {
  /** The lattice with every deck, and the plaza tree's costs over it. */
  readonly lattice: Lattice;
  readonly dist: Float64Array;
  readonly bank: Bank;
  /** The stage's view behind its quay (cm), and its front nodes. */
  readonly view: Lattice;
  readonly quay: number;
  readonly front: readonly number[];
  /** The first stage's pick contour, where the front is the last wall's: the pick stands where the way leaves it. */
  readonly within?: Uint8Array;
  /**
   * A second look, where the first found no road (Q377): the land the stage takes (1). The way from the front to the deck may then use
   * any ground of the plaza's bank outside it, not the quay alone, and as many front nodes are tried for the last wall as for the first.
   */
  readonly taken?: Uint8Array;
  /** How far (cm) from a front node the deck may begin; default two lattice steps beyond the quay. */
  readonly reachCm?: number;
  /** route.nodes' limit, for each search. */
  readonly limit: number;
}

/** How far (cm) from a wall that stands back from the quay a deck may begin and still be the town's bridge, and what a second look's way to it may be longer than the straight one. */
export const DECK_REACH_CM = 15_000;

/** The inside nodes of a contour, open and clear of the plaza, by index: where a gate that stands back from the quay can open. */
export function contourNodes(view: Lattice, set: Pick<LevelSet, 'contourEdges'>): number[] {
  const reserved = new Set(view.reservedNodes);
  return [...new Set(set.contourEdges.filter(([u]) => view.interior[u] === 1 && view.water[u] === 0 && !reserved.has(u)).map(([u]) => u))].sort((a, b) => a - b);
}

/** The bridge's gate: its pick, its whole route, and the deck. */
export interface BridgeGate {
  readonly pick: GatePick;
  readonly route: GateRoute;
  readonly deck: string;
}

/** The front nodes of a level set taken on `view`. */
export const frontOf = (view: Lattice, set: LevelSet): number[] => frontNodes(view, set.contourEdges);

/**
 * The gate a town has at its bridge (§4.2 S3 (4), (5); J896): of the bounding rivers' decks that lead from the plaza's bank to another
 * and begin near the front, in the order of the way to them from the plaza, the first over which a road leads that S4 can lay: from the
 * plaza to a front node, over the quay and the deck to a node 120 m beyond it, and on to the frame. `charged`: the nodes its searches
 * labelled, whether or not one is found; `near`: the decks within reach, in the order they were tried.
 */
export function bridgeOf(site: Site, s: BridgeSearch): { gate: BridgeGate | null; charged: number; near: DeckSegment[] } {
  const { lattice, dist, bank, view, quay, limit } = s;
  const { points, water, interior, rim, spacingCm, graph } = lattice;
  const n = points.length;
  const { own } = bank;
  const roots = lattice.attachNodes[0];
  const radius = site.tables.table('ways').num('through', 'minRadiusM') * 100;
  let charged = 0;
  /** One search; null where there is no way or it is cut at the limit. */
  const search = (from: readonly number[], to: readonly number[], factor: StepFactor): Course | null => {
    const one = outwardHeuristic(lattice, to.length === 1 ? points[to[0]] : null, limit);
    try {
      return leastCourse(lattice, from, to, one.h, factor);
    } catch (e) {
      if (!(e instanceof WorkLimitReached)) throw e;
      return null;
    } finally {
      charged += one.count;
    }
  };

  const nearestDry = (p: XY): number => {
    let best = -1;
    let least = Infinity;
    for (let i = 0; i < n; i += 1) {
      const d2 = (points[i].x - p.x) * (points[i].x - p.x) + (points[i].y - p.y) * (points[i].y - p.y);
      if (water[i] === 0 && d2 < least) [best, least] = [i, d2];
    }
    return best;
  };
  const reach = s.reachCm ?? quay + REACH_STEPS * spacingCm;
  const decks: { deck: DeckSegment; near: LatticePoint; far: LatticePoint; way: number }[] = [];
  for (const d of lattice.costs.water.decks) {
    if (!bank.rivers.some((r) => deckIn(r.ring, d))) continue;
    const [a, b] = [nearestDry(d.a), nearestDry(d.b)];
    if (own[a] === own[b]) continue;
    const [near, far, at] = own[a] === 1 ? [d.a, d.b, a] : [d.b, d.a, b];
    if (s.front.some((u) => distance(points[u], near) <= reach)) decks.push({ deck: d, near, far, way: dist[at] });
  }
  decks.sort((p, q) => (p.way === q.way ? 0 : p.way - q.way) || p.near.x - q.near.x || p.near.y - q.near.y);

  /** The point on the deck's line `cm` beyond its end `end`, away from `other`. */
  const beyond = (end: XY, other: XY, cm: number): XY => {
    const l = distance(end, other);
    return { x: end.x + quot(cm * (end.x - other.x), l, 'length', 'a deck\'s line'), y: end.y + quot(cm * (end.y - other.y), l, 'length', 'a deck\'s line') };
  };
  const nearestFirst = (nodes: readonly number[], p: XY): { i: number; cm: number }[] => nodes.map((i) => ({ i, cm: distance(points[i], p) })).sort((a, b) => a.cm - b.cm || a.i - b.i);
  const rims = rimNodes(lattice).filter((i) => own[i] === 0 && water[i] === 0);
  const farBank = points.flatMap((_, i) => (own[i] === 0 && water[i] === 0 && interior[i] === 1 ? [i] : []));
  const shores = waterSides(lattice.costs.water.faces);
  /** S4's two laws of a deck: the road comes to it in time, and runs from the deck's ends to its nodes beside them on dry ground. */
  const laid = (rg: RouteGraph, nodes: readonly number[], c: Crossing): boolean =>
    approachUsable(rg, nodes, c, radius) && !meetsWaterOff(rg.lattice.points[nodes[c.before]], c.entry, shores, [c.entry]) && !meetsWaterOff(c.exit, rg.lattice.points[nodes[c.after]], shores, [c.exit]);
  let whole: RouteGraph | null = null;
  /**
   * The deck the way takes over a bounding river between its nodes `from` and `to`, if S4 can lay every crossing there, as the way was
   * found and as `straighten` will have it; else null.
   */
  const deckTaken = (nodes: readonly number[], middles: readonly number[], from: number, to: number): string | null => {
    whole ??= routeGraph(lattice);
    const rg = whole;
    const moved = points.slice();
    laidPoints(lattice, nodes, middles).forEach((p, k) => (moved[nodes[k]] = latticeAt(p.x, p.y)));
    const straight = { ...rg, lattice: { ...lattice, points: moved } };
    const over = crossingsOf(rg, nodes).filter((c) => c.before >= from && c.after <= to);
    if (!over.every((c) => laid(rg, nodes, c) && laid(straight, nodes, c))) return null;
    return over.find((c) => bank.rivers.some((r) => deckIn(r.ring, c.deck)))?.deck.id ?? null;
  };

  for (const { near, far } of decks) {
    // The nodes about the deck's two ends no approach may pass: those S4 would read inside a turning circle.
    const barred = new Uint8Array(n);
    for (let i = 0; i < n; i += 1) {
      if (water[i] === 1) continue;
      const [end, other] = own[i] === 1 ? [near, far] : [far, near];
      const cm = distance(points[i], end);
      if (cm >= radius && cm <= 2 * radius + BARRED_SLACK_CM && insideTurningCircles(end, other, points[i], radius)) barred[i] = 1;
    }
    // The point the front nodes are ranked to lies on the land, the quay's width before the deck: there the road comes straight to it.
    const fronts = nearestFirst(s.front.filter((u) => barred[u] === 0), beyond(near, far, quay)).slice(0, s.within === undefined || s.taken !== undefined ? FRONT_TRIED : 1);
    const fars = nearestFirst(farBank.filter((i) => barred[i] === 0), beyond(far, near, 2 * radius)).filter((f) => f.cm <= AT_DECK * spacingCm).slice(0, FAR_TRIED);
    if (fars.length === 0) continue;
    const inland = shutAt(barred.map((x, i) => (x === 1 || own[i] === 0 || isClosed(view, i) ? 1 : 0)));
    /** On a second look: a node so far aside that the way over it from `u` to the deck is 150 m longer than the straight one, a road round the town. */
    const astray = (i: number, u: number): boolean => distance(points[i], points[u]) + distance(points[i], near) > distance(points[u], near) + DECK_REACH_CM;
    const besideDeck = (i: number): boolean => distToSegment(points[i], near, far) <= spacingCm;
    for (const { i: u } of fronts) {
      const inn = search(roots.filter((r) => barred[r] === 0), [u], inland);
      if (inn === null) continue;
      const quayside = shutAt(barred.map((x, i) => (x === 1 || (own[i] === 1 && i !== u && (s.taken === undefined ? !isClosed(view, i) : s.taken[i] === 1 || astray(i, u))) ? 1 : 0)));
      const overDeck: StepFactor = (e, a, b) => (bank.shut[e] === Infinity && graph.weights[e] < Infinity && !(besideDeck(a) && besideDeck(b)) ? Infinity : quayside(e, a, b));
      for (const { i: f } of fars) {
        const over = search([u], [f], overDeck);
        if (over === null) continue;
        const used = [...inn.nodes, ...over.nodes.slice(1)];
        const middles = [...inn.middles, ...over.middles];
        const closed = own.slice();
        for (const v of used) closed[v] = 1;
        closed[f] = 0;
        const cheapest = search([f], rims, shutAt(closed));
        if (cheapest === null) continue;
        const radial = alongRadius(lattice, used, cheapest, site.centre, limit, closed);
        charged += radial.charged;
        const out = radial.way ?? cheapest;
        const nodes = [...used, ...out.nodes.slice(1)];
        const deck = new Set(nodes).size === nodes.length ? deckTaken(nodes, [...middles, ...out.middles], inn.nodes.length - 1, used.length - 1) : null;
        if (deck === null) continue;
        let pickAt = inn.nodes.length - 1;
        if (s.within !== undefined) while (pickAt > 0 && s.within[nodes[pickAt]] !== 1) pickAt -= 1;
        const pick = nodes[pickAt];
        const end = points[nodes[nodes.length - 1]];
        const attachIndex = roots.indexOf(nodes[0]);
        return {
          gate: {
            pick: { ordinal: 0, node: pick, at: points[pick], ranked: [pick], forced: false },
            route: {
              ordinal: 0,
              attach: lattice.costs.reservations[0].attach[attachIndex],
              attachIndex,
              nodes,
              middles: [...middles, ...out.middles],
              pickAt,
              bearingCdeg: bearingCdeg(end.x - points[pick].x, end.y - points[pick].y),
              cost: costAlong(lattice, nodes),
              charged,
            },
            deck,
          },
          charged,
          near: decks.map((d) => d.deck),
        };
      }
    }
  }
  return { gate: null, charged, near: decks.map((d) => d.deck) };
}
