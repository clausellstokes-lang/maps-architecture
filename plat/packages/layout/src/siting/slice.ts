// The S3 slice as data (C-0032; M0-c-01): (2)'s main plaza alone, (3) the lattice and costs, (4) the gate picks by the
// land law, (5) the gate routes, (6) the field T and the stage-1 level set, (7) the gates on the boundary with F-WALL's
// gate rungs, and (13)'s destinations — the plaza's attach points and each gate with its bearing. Nothing is
// committed: M0-c-02 commits the outer ring, the border, the plaza's barrier face and the trace from this data.
//
// F-WALL's gate rungs (§4.2 S3 (7), §5.2; C-0085, C-0603): two routes that leave the stage at one point, or at most walls.json's
// `gateLaw.apartM` apart, cannot both be gates; the later pick is re-drawn from its ranked candidates (`nextPlace`: the first well
// apart from every other gate, else the next not yet offered; ≤ 3 attempts), then drawn again
// on the land side (`drawAfresh`: a place well apart from every gate and every place it was offered; Q370, C-1100), at most five times,
// then dropped and reported. Each re-draw or drop re-solves the routes and re-derives T and the level set from the routes that stand, so
// T's road set is the gates' own routes (C-0201 (6)) but for a route the deck rule re-solved (below). A route that re-enters the
// stage after its gate (relief can bend it back in) has its outward stretch re-solved outside the stage, so roads
// leaving the walled stage = N (§13.2; §4.3's wallCrossingPenalty, only at gates), reported as a `reroute`, ≤ 3 per
// route; where no way leads round the stage, the pick is drawn again on the land side. The deck rule (§4.2 S3 (7)): a route whose first point at T = t₁ falls on a deck edge with the gate's point
// in the water (a gate standing in the river, which no trace can pin) is re-solved whole with every deck edge
// straddling the boundary excluded (`resolveOffDecks`), its gate then on ground; T and the boundary keep the route as
// (5) solved it and are not re-derived for it, ≤ 3 per route, and a route the re-solve cannot serve is `unserved`
// (F-ROUTE, §5.2). A gate on a deck edge whose point is dry stands as before: the rule's fuller reach (a gate anywhere
// on a raised stretch, or nearer it than the gatehouse's foot) reads §2.7's laws' gatehouse and band rows, M1's. The
// loop ends because every round re-draws, drops, re-solves or reroutes within those caps. C-0397.
// A gate beside a shore (C-0601): a wall vertex within the attraction distance of a planned shore is laid on the shore
// (§3.6 step 2), so the trace cannot hold a gate there at its point (§4.2 S3 (9)). Such a gate moves along its own route
// edge to the nearest point that is clear (`clearPoint`), and the outline's vertex, the gate site and the destination
// with it (`pinGates`, made in `finish`); where no point of the edge holds, the deck rule's re-solve runs with that edge
// shut, within the same cap, and every edge shut for a route stays shut. T, the selection and the other gates stay.
// The stage-1 boundary keeps the main plaza inside and clear (`keepClear`, Q122; C-0496): the lattice triangles within
// the attraction distance of the reservation are selected whole, so the boundary S3's trace pins never crosses the core
// it must enclose (§4.2 S3 (9), F-WALL) — where T alone already holds them (every flat CITY seed), nothing moves. The
// gates and the committed outline read that set from one derivation (`stageOneSet`; round S6, N-s4c-1).
// A walled stage 1 stands on its rounded selection (C-0602; levelset.ts, rounded.ts), its reach walls.json's
// `trace.edgeReachM`: the gates, F-WALL's rungs, the deck rule, the reroute and the outline all read that one. t₁, its land
// and T are read before the rounding. An unwalled stage 1 has no reach and stays as T gives it.
// A route that doubles back on itself is laid again when all this has settled (course.ts, called in `finish`; C-0603): `routes` are
// the courses S4 commits, `solvedRoutes` the list T was last derived from. T, the boundary and the gates are the latter's.
// The courses are searched over twelve directions (wide.ts; C-0604). Two that have met stay one to the plaza, and in the land to
// the frame (join.ts). Last of all, when the boundary, the gates and the courses have been read, the middle nodes of the courses' long
// steps are laid onto their lines (`straighten`): the slice's lattice is that one, in every field it hands on.
// Where a river bounds the town (bank.ts; Q339) stage 1 is laid on its own view of the lattice, whose river, far bank and quay are no
// land: the pick contour, T, the boundary and its rounding read that one. The land gates' roads run on the lattice without them, and
// one gate is the bridge's, its pick and its road found whole before the others. Where none does, the three lattices are one. A bounded
// town that finds no road over its river looks a second time, wider, and then over each deck in reach laid open (thread.ts; Q377).
// By the water the square is moved onto dry ground before the lattice is built (plaza.ts `onDryGround`; Q380), and a street inside the
// stage that S4 would give up at a deck is laid again when the courses stand (streets.ts).
// The wall's course may slide a gate along its route (§4.4 S5a *Trace*): `withGatesAt` gives the slice that names the new
// points, for every later stage to read.
import { CONCERNS, err, ok, STAGES, type KernelResult, type LatticePoint } from '@plat/kernel';
import type { Destination, GateSite } from '@plat/model';
import { workLimitOf, loadWorkLimits } from '@plat/tables';
import { bankOf, bridgeOf, contourNodes, DECK_REACH_CM, deckClearCm, frontOf, frontShare, gatesByWater, landLattice, lastFront, lastWalled, movedBank, quayCm, squareClearCm, walledView, type Bank, type BridgeGate, type RiverReport } from './bank.js';
import { bendsOf, layCourses, meetAgain } from './course.js';
import { fieldT, stageThreshold, type FieldOptions } from './field.js';
import { clearPoint, GATE_CLEAR_CM, gateCount, gatePicks, gatesOnBoundary, PICK_SLOPE_WEIGHT, pickCandidates } from './gates.js';
import { angularGap, bearingCdeg, distToSegment2, HA_CM2, quot } from './geom.js';
import { joinCourses } from './join.js';
import { buildLattice, inWater, nearShore, siteCosts } from './lattice.js';
import { levelSet, movedOutline, type LevelSetOptions } from './levelset.js';
import { onDryGround, plaza as drawPlaza } from './plaza.js';
import { gateRoutes, plazaTree, rerouteOutside, resolveOffDecks } from './routes.js';
import { servedStreets } from './streets.js';
import { threaded } from './thread.js';
import { distance, straighten } from './wide.js';
import type { DeckSegment, Field, Gate, GatePick, GateRoute, GateRung, Lattice, LevelSet, S3Slice, Site, Threshold, UnservedRoute } from './types.js';

/** The slice's options: a requested N₁, requested bearings, the water pull, route.nodes' limit, F-WALL's attempts. */
export interface SliceOptions {
  requestedN?: number;
  requestedBearingsCdeg?: readonly number[];
  pull?: FieldOptions['pull'];
  /** route.nodes' per-route limit; default the workLimits.json law over the lattice's node count. */
  routeNodesLimit?: number;
  /** Picks given instead of drawn (a fixture forcing F-WALL's coincidence, C-0085). */
  picks?: GatePick[];
}

/** F-WALL's re-draw cap (§4.2 S3 (7): "≤ 3 attempts"). */
export const GATE_REDRAWS = 3;

/** How many places on the land side are tried for a pick that every re-draw left beside another gate, and how often one pick may take one. */
export const FRESH_PLACES = 8;
export const FRESH_DRAWS = 5;

/** How far from its route's lattice edge a gate's new point may stand (cm; `withGatesAt`). */
export const GATE_OFF_ROUTE_CM = 60;

/** A walled stage 1's rounding; undefined where stage 1 is unwalled. */
type Round = LevelSetOptions['round'];

/** The stage-1 field over `fieldRoutes` (the routes T reads), its threshold, level set and the gates of `routes`. */
function boundaryOf(lattice: Lattice, fieldRoutes: GateRoute[], routes: GateRoute[], a1: number, areaCm2: number, round: Round, pull: FieldOptions['pull']): { field: ReturnType<typeof fieldT>; threshold: Threshold; set: LevelSet; gates: (Gate | null)[] } {
  const field = fieldT(lattice, fieldRoutes, a1, pull === undefined ? {} : { pull });
  const threshold = stageThreshold(field, areaCm2);
  const set = stageOneSet(lattice, field, threshold.t, round);
  const gates = gatesOnBoundary(routes, threshold.t, set);
  return { field, threshold, set, gates };
}

/**
 * The rings the stage-1 boundary keeps inside and clear (Q122, C-0496): the reservations the lattice was built around
 * (the main plaza) — the trace pins the boundary's course and may not cross the core (§4.2 S3 (9), F-WALL).
 */
function reservedRings(lattice: Lattice): LatticePoint[][] {
  return lattice.costs.reservations.map((r) => r.ring);
}

/**
 * The stage-1 level set of `field` at `t` — the one derivation of it (round S6, N-s4c-1): `boundaryOf` (the gates, the
 * deck rule's and the reroute's selection) and `pinGates` (the committed outline, the gates its pins) both read it, so the
 * two always carry the rings kept clear (`reservedRings`) and the stage's rounding, and never read two selections. No pins
 * is the pins absent.
 */
function stageOneSet(lattice: Lattice, field: Field, t: number, round: Round, pins: readonly LatticePoint[] = []): LevelSet {
  return levelSet(field, t, { pins, keepClear: reservedRings(lattice), round });
}

/**
 * The stage-1 boundary with `gates` its pins, and the gates as they stand on it (C-0601): one within `GATE_CLEAR_CM` of a
 * planned shore moves along its own edge to the nearest point that holds, the outline's vertex with it, the outline
 * checked with every earlier gate moved. `stuck` is the first gate whose edge has no such point (null: none), and the
 * boundary and the gates are then not to be used.
 */
function pinGates(lattice: Lattice, field: Field, t: number, round: Round, gates: readonly Gate[]): { set: LevelSet; gates: Gate[]; stuck: Gate | null } {
  let set = stageOneSet(lattice, field, t, round, gates.map((g) => g.at));
  const placed: Gate[] = [];
  for (const g of gates) {
    if (!nearShore(lattice, g.at, GATE_CLEAR_CM)) {
      placed.push(g);
      continue;
    }
    const moved = (p: LatticePoint): LatticePoint[] | null => movedOutline(set, g.at, p, reservedRings(lattice));
    const at = clearPoint(lattice, g, (p) => moved(p) !== null);
    if (at === null) return { set, gates: placed, stuck: g };
    set = { ...set, outline: moved(at) as LatticePoint[] };
    placed.push({ ...g, at });
  }
  return { set, gates: placed, stuck: null };
}

/** The first pair of gates at most `apartCm` apart in a straight line, as [earlier, later] route positions, or null. */
function coincidence(gates: readonly (Gate | null)[], apartCm: number): [number, number] | null {
  for (let j = 1; j < gates.length; j += 1) {
    const b = gates[j];
    if (b === null) continue;
    for (let i = 0; i < j; i += 1) {
      const a = gates[i];
      if (a === null) continue;
      const dx = a.at.x - b.at.x;
      const dy = a.at.y - b.at.y;
      if (dx * dx + dy * dy <= apartCm * apartCm) return [i, j];
    }
  }
  return null;
}

/**
 * The place in its ranked list a pick is drawn again to (§4.2 S3 (7); C-0603), of those not yet `offered`: the first in rank
 * order whose bearing from the nucleus stands at least half the even spacing of the `n` gates asked (180 degrees ÷ n) from
 * every gate in `standing`; where none does, the first; −1 where every place has been offered. A place beside the gate it is
 * drawn away from would give that gate its twin again.
 */
function nextPlace(lattice: Lattice, ranked: readonly number[], offered: ReadonlySet<number>, standing: readonly LatticePoint[], n: number, centre: LatticePoint): number {
  const gateBearings = standing.map((p) => bearingCdeg(p.x - centre.x, p.y - centre.y));
  let next = -1;
  for (let i = 0; i < ranked.length; i += 1) {
    if (offered.has(i)) continue;
    if (next === -1) next = i;
    const p = lattice.points[ranked[i]];
    const bearing = bearingCdeg(p.x - centre.x, p.y - centre.y);
    if (gateBearings.every((b) => angularGap(b, bearing) * n >= 18_000)) return i;
  }
  return next;
}

/**
 * The places on the land side a pick that would be dropped is drawn again to (Q370), the first choice first: of the contour's candidates
 * those farther than `apartCm` from every place it was `tried` at and from every gate in `standing`, by the gap of their bearing to
 * those gates less their slope, as the first draw scores them, each farther than `apartCm` from the ones before it.
 */
function freshPlaces(lattice: Lattice, candidates: readonly number[], tried: readonly number[], standing: readonly LatticePoint[], centre: LatticePoint, apartCm: number): number[] {
  const { points } = lattice;
  const bearing = (p: LatticePoint): number => bearingCdeg(p.x - centre.x, p.y - centre.y);
  const gates = standing.map(bearing);
  const far = (v: number, from: readonly LatticePoint[]): boolean => from.every((p) => distance(points[v], p) > apartCm);
  const near = [...tried.map((v) => points[v]), ...standing];
  const scored = candidates.filter((v) => far(v, near)).map((v) => ({ v, score: Math.min(18_000, ...gates.map((g) => angularGap(g, bearing(points[v])))) / 18_000 - PICK_SLOPE_WEIGHT * lattice.slope[v] }));
  scored.sort((a, b) => b.score - a.score || a.v - b.v);
  const out: number[] = [];
  for (const { v } of scored) if (out.length < FRESH_PLACES && far(v, out.map((u) => points[u]))) out.push(v);
  return out;
}

/** The stage-1 regime's anisotropy a₁ (regimes.json's `a` of the first stage's regime; walled core 1.3). */
export function stageA(site: Site, k = 0): number {
  return site.tables.table('regimes').num(site.land.regimes[k], 'a');
}

/** Stage 1's rounding: walls.json's reach where its regime is walled, else none (an unwalled stage grows along its roads). */
function stageOneRound(site: Site): Round {
  if (site.tables.table('regimes').value(site.land.regimes[0], 'walled') !== true) return undefined;
  return { reachCm: site.tables.table('walls').num('trace', 'edgeReachM') * 100, first: true };
}

/** The contour direction at the nucleus (cdeg), or undefined on flat ground: the plaza's sides align to it. */
function contourBearing(site: Site): number | undefined {
  const t = site.terrain;
  const c = site.centre;
  const col = Math.floor(quot(c.x - t.originX, t.cellCm, 'length', 'terrain column'));
  const row = Math.floor(quot(c.y - t.originY, t.cellCm, 'length', 'terrain row'));
  if (col < 1 || row < 1 || col >= t.cols - 1 || row >= t.rows - 1) return undefined;
  const gx = t.heightCm[row * t.cols + col + 1] - t.heightCm[row * t.cols + col - 1];
  const gy = t.heightCm[(row + 1) * t.cols + col] - t.heightCm[(row - 1) * t.cols + col];
  if (gx === 0 && gy === 0) return undefined;
  // The contour runs perpendicular to the gradient (gx, gy): along (−gy, gx).
  return bearingCdeg(-gy, gx);
}

/** What a river makes of stage 1: what bounds the town (null: nothing does), and the lattices it is then laid on, else the lattice itself. */
interface Riverside {
  readonly bank: Bank | null;
  readonly later: Bank | null;
  /** Stage 1's view, and the lattice of the land gates' roads. */
  readonly view: Lattice;
  readonly land: Lattice;
  /** The gate at the bridge; its ordinal is 0. */
  readonly bridge: BridgeGate | null;
  readonly report: RiverReport | undefined;
}

/**
 * The gate at the bridge of a river that bounds stage 1; where its wall does not reach one, of a river that bounds the last. `again`:
 * the second look (Q377), which lets the way run over any ground outside the stage and tries as many places at the last wall as at the
 * first; and where neither wall comes to the quay at a deck, one that begins within 150 m of the first is taken from the wall nearest it.
 */
function bridgeGate(site: Site, lattice: Lattice, dist: Float64Array, view: Lattice, bank: Bank, later: Bank | null, pickSet: LevelSet, limit: number, again: boolean): ReturnType<typeof bridgeOf> {
  const quay = quayCm(site, 1, bank.between);
  const one = bridgeOf(site, { lattice, dist, bank, view, quay, front: frontOf(view, pickSet), limit, ...(again ? { taken: pickSet.selected } : {}) });
  let found = one;
  if (found.gate === null && later !== null && lastWalled(site) >= 2) {
    const { set, ...last } = lastFront(site, lattice, later);
    const two = bridgeOf(site, { lattice, dist, bank: later, ...last, within: pickSet.selected, limit, ...(again ? { taken: set.selected, reachCm: DECK_REACH_CM } : {}) });
    found = { gate: two.gate, charged: one.charged + two.charged, near: [...one.near, ...two.near] };
  }
  if (found.gate !== null || !again) return found;
  const three = bridgeOf(site, { lattice, dist, bank, view, quay, front: contourNodes(view, pickSet), taken: pickSet.selected, reachCm: DECK_REACH_CM, limit });
  return { gate: three.gate, charged: found.charged + three.charged, near: [...found.near, ...three.near] };
}

/**
 * The S3 slice on `site` (C-0032): the plaza, lattice, picks, routes, field, level set, gates, gate sites and
 * destinations, with the report (route.nodes, F-WALL's rungs, the unserved routes, the capped shortfall).
 */
export function s3Slice(site: Site, opts: SliceOptions = {}): S3Slice {
  const a1 = stageA(site, 0);
  const round = stageOneRound(site);
  const areaCm2 = site.land.stagesHa[0] * HA_CM2;
  const bearingHint = contourBearing(site);
  const drawn = drawPlaza(site.centre, site.stream(CONCERNS['reserve.plaza']), bearingHint === undefined ? { rung: site.rung } : { rung: site.rung, contourBearingCdeg: bearingHint });
  const thePlaza = site.water.faces.length === 0 ? drawn : onDryGround(drawn, site.water, site.frameRing, squareClearCm(site), deckClearCm(site));
  const costs = siteCosts(site, [{ id: 'plaza:0', ring: thePlaza.ring, attach: thePlaza.ring }]);
  const solved = buildLattice(site, costs, site.stream(CONCERNS.route));
  const limit = opts.routeNodesLimit ?? workLimitOf(loadWorkLimits().law('route.nodes'), { kind: 'stage', stage: STAGES.S3 }, { latticeNodes: solved.points.length });

  // The rivers that bound the town on the lattice `on`, the lattices its first stage and its land roads then have, (4)'s pick contour and N.
  const gateLaw = site.tables.table('walls');
  const apartCm = gateLaw.num('gateLaw', 'apartM') * 100;
  const nLand = opts.requestedN ?? gateCount(site.land.stagesHa[0], site.tables);
  const groundOf = (on: Lattice) => {
    const whole = plazaTree(on);
    const { bank, later, report: rivers } = bankOf(site, on, whole.dist);
    const view = bank === null ? on : walledView(on, bank, quayCm(site, 1, bank.between));
    const land = bank === null ? on : landLattice(on, view);
    // (4) The pick contour: stage 1's land in the terrain-only field (a = 1), then the nested picks.
    const pickField = fieldT(view, [], 1);
    const pickSet = levelSet(pickField, stageThreshold(pickField, areaCm2).t);
    const share = bank === null ? 0 : frontShare(pickSet, view);
    const n = bank === null || opts.requestedN !== undefined ? nLand : gatesByWater(nLand, share, gateLaw.num('gateLaw', 'waterfrontShare'));
    return { lattice: on, whole, bank, later, rivers, view, land, pickSet, share, n };
  };
  let bridging = 0;
  /** The gate at the bridge of a town as `g` has it, and the decks in reach. */
  const lookFor = (g: ReturnType<typeof groundOf>, again: boolean): { gate: BridgeGate | null; near: DeckSegment[] } => {
    if (g.bank === null || opts.picks !== undefined || g.n < 1) return { gate: null, near: [] };
    const found = bridgeGate(site, g.lattice, g.whole.dist, g.view, g.bank, g.later, g.pickSet, limit, again);
    bridging += found.charged;
    return found;
  };
  let ground = groundOf(solved);
  let { gate: bridge } = lookFor(ground, false);
  if (bridge === null) {
    // A bounded town with no road over its river looks again, then over each deck in reach laid open on the lattice as built (thread.ts).
    const second = lookFor(ground, true);
    bridge = second.gate;
    for (const deck of bridge === null ? new Set(second.near) : []) {
      const on = threaded(solved, deck);
      if (on === null) continue;
      const other = groundOf(on);
      bridge = lookFor(other, true).gate;
      if (bridge === null) continue;
      ground = other;
      break;
    }
  }
  const { lattice, whole, bank, later, rivers, view, land, pickSet, share, n } = ground;
  const river: Riverside = { bank, later, view, land, bridge, report: rivers === undefined || bank === null ? rivers : { ...rivers, gates: { frontShare: share, nLand, n, bridge: bridge?.deck ?? 'none' } } };
  const pickOpts = {
    centre: site.centre,
    ...(opts.requestedBearingsCdeg === undefined ? {} : { requestedBearingsCdeg: opts.requestedBearingsCdeg }),
    ...(bank === null ? {} : { cornerCm: apartCm }),
    ...(bridge === null ? {} : { made: [bridge.pick.node] }),
  };
  // The bridge's gate is one of the N, its ordinal 0; the drawn ones count on from it.
  const firstPicks = opts.picks ?? gatePicks(pickSet, bridge === null ? n : n - 1, site.stream(CONCERNS['gate.pick']), pickOpts);
  let picks: GatePick[] = firstPicks.map((p) => ({ ...p, ordinal: bridge === null ? p.ordinal : p.ordinal + 1, ranked: [...p.ranked] }));

  // (5) – (7) with F-WALL's gate rungs and the reroute of a route that re-enters the stage after its gate.
  const tree = bank === null ? whole : plazaTree(land);
  /** The lattice a route is solved again on: the bridge's own runs over the river. */
  const roadsOn = (ordinal: number): Lattice => (bridge !== null && ordinal === 0 ? lattice : land);
  const rungs: GateRung[] = [];
  const attempts = new Map<number, number>();
  // Per re-drawn pick, by its ordinal, the places of its ranked list it has been offered: its first is the pick itself.
  const offered = new Map<number, Set<number>>();
  // Per pick, by its ordinal, the places on the land side it has been given beyond its ranked ones.
  const fresh = new Map<number, number[]>();
  const reroutes = new Map<number, number>();
  // (7)'s deck rule: per re-solved route, the route as (5) solved it (T and the boundary read it), and its re-solves.
  const solvedAs = new Map<number, GateRoute>();
  const resolves = new Map<number, number>();
  // The edges shut for a route: those on which its gate found no point clear of a shore (C-0601).
  const shut = new Map<number, [number, number][]>();
  let work = tree.settled + (bank === null ? 0 : whole.settled) + bridging;
  const routeOpts = { nodeLimit: limit, centre: site.centre };
  const first = gateRoutes(tree, picks, routeOpts);
  work += first.charged;
  const unserved: UnservedRoute[] = [...first.unserved];
  let routes = first.routes;
  picks = picks.filter((p) => routes.some((r) => r.ordinal === p.ordinal));
  if (bridge !== null) {
    routes = [bridge.route, ...routes];
    picks = [bridge.pick, ...picks];
  }
  /**
   * The pick at `at` drawn again on the land side (Q370): the first of `freshPlaces` whose road leaves the stage as it stands farther
   * than the gates' least distance from every gate in `standing`, at half the even spacing or more from each as `nextPlace` asks, and
   * does not come back into it for good; where none keeps that spacing, the first that does all the rest. Null where none is left.
   */
  const drawAfresh = (at: number, beside: number, standing: readonly LatticePoint[], b: ReturnType<typeof boundaryOf>): GateRoute | null => {
    const p = picks[at];
    const been = fresh.get(p.ordinal) ?? [];
    if (opts.picks !== undefined || been.length >= FRESH_DRAWS) return null;
    const bearing = (q: LatticePoint): number => bearingCdeg(q.x - site.centre.x, q.y - site.centre.y);
    let best: { route: GateRoute; to: number } | null = null;
    const offers = [...(offered.get(p.ordinal) ?? [0])].map((i) => p.ranked[i]);
    for (const to of freshPlaces(lattice, pickCandidates(pickSet, bank === null ? 0 : apartCm), [...offers, ...been], standing, site.centre, apartCm)) {
      const moved = { ...p, node: to, at: lattice.points[to] };
      const again = gateRoutes(tree, [moved], routeOpts);
      work += again.charged;
      if (again.routes.length === 0) continue;
      const [route] = again.routes;
      const [out] = gatesOnBoundary([route], b.threshold.t, b.set);
      if (out === null || standing.some((g) => distance(g, out.at) <= apartCm)) continue;
      if (route.nodes.slice(out.routeIndex + 1).some((v) => b.set.selected[v] === 1)) {
        const round = rerouteOutside(land, route, out.routeIndex, b.set.selected, out.at, limit);
        if (round === null) continue;
        work += round.charged;
      }
      const spaced = standing.every((g) => angularGap(bearing(g), bearing(out.at)) * n >= 18_000);
      if (spaced || best === null) best = { route, to };
      if (spaced) break;
    }
    if (best === null) return null;
    const { route, to } = best;
    const attempt = (attempts.get(p.ordinal) ?? 0) + 1;
    attempts.set(p.ordinal, attempt);
    fresh.set(p.ordinal, [...been, to]);
    rungs.push({ rung: 'redraw', ordinal: p.ordinal, with: beside, attempt, from: p.node, to });
    picks = picks.map((q, i) => (i === at ? { ...p, node: to, at: lattice.points[to] } : q));
    return route;
  };
  for (;;) {
    const solvedRoutes = routes.map((r) => solvedAs.get(r.ordinal) ?? r);
    const b = boundaryOf(view, solvedRoutes, routes, a1, areaCm2, round, opts.pull);
    const hit = coincidence(b.gates, apartCm);
    if (hit !== null) {
      const earlier = routes[hit[0]].ordinal;
      const later = routes[hit[1]].ordinal;
      const at = picks.findIndex((p) => p.ordinal === later);
      const p = picks[at];
      const tried = attempts.get(later) ?? 0;
      let solved: GateRoute | null = null;
      const seen = offered.get(later) ?? new Set([0]);
      const standing = b.gates.filter((g) => g !== null && g.ordinal !== later).map((g) => (g as Gate).at);
      const place = tried < GATE_REDRAWS ? nextPlace(lattice, p.ranked, seen, standing, n, site.centre) : -1;
      if (place !== -1) {
        attempts.set(later, tried + 1);
        offered.set(later, seen.add(place));
        const to = p.ranked[place];
        rungs.push({ rung: 'redraw', ordinal: later, with: earlier, attempt: tried + 1, from: p.node, to });
        const moved = { ...p, node: to, at: lattice.points[to] };
        const again = gateRoutes(tree, [moved], routeOpts);
        work += again.charged;
        unserved.push(...again.unserved);
        if (again.routes.length === 1) {
          solved = again.routes[0];
          picks = picks.map((q, i) => (i === at ? moved : q));
        }
      }
      // Before it is dropped, a place on the land side whose road leaves the stage well apart from every gate that stands (Q370).
      solved ??= drawAfresh(at, earlier, standing, b);
      solvedAs.delete(later);
      if (solved === null) {
        rungs.push({ rung: 'drop', ordinal: later, with: earlier, attempt: 0, from: p.node, to: -1 });
        picks = picks.filter((_, i) => i !== at);
        routes = routes.filter((r) => r.ordinal !== later);
      } else {
        routes = routes.map((r) => (r.ordinal === later ? (solved as GateRoute) : r));
      }
      continue;
    }
    // (7)'s deck rule: a gate standing in the water (its route's first exit a deck edge) re-solves its route whole off the
    // decks straddling the boundary (≤ 3 times per route; past them, or with no route, F-ROUTE's `unserved`). With no gate
    // in the water, a gate beside a shore whose edge has no point that holds re-solves its route the same way, the edge shut.
    let k = b.gates.findIndex((g) => g !== null && inWater(lattice, g.at));
    if (k === -1 && b.gates.some((g) => g !== null && nearShore(lattice, g.at, GATE_CLEAR_CM))) {
      const { stuck } = pinGates(view, b.field, b.threshold.t, round, b.gates.filter((g) => g !== null));
      if (stuck !== null) {
        k = b.gates.indexOf(stuck);
        shut.set(stuck.ordinal, [...(shut.get(stuck.ordinal) ?? []), stuck.edge]);
      }
    }
    if (k !== -1) {
      const r = routes[k];
      const tried = resolves.get(r.ordinal) ?? 0;
      resolves.set(r.ordinal, tried + 1);
      const p = picks.find((q) => q.ordinal === r.ordinal) as GatePick;
      const again = tried < GATE_REDRAWS ? resolveOffDecks(roadsOn(r.ordinal), p, b.set.selected, limit, shut.get(r.ordinal), site.centre) : { routes: [], unserved: [{ ordinal: r.ordinal, code: 'unserved' as const, count: 0, limit }], charged: 0 };
      work += again.charged;
      if (again.routes.length === 1) {
        if (!solvedAs.has(r.ordinal)) solvedAs.set(r.ordinal, r);
        routes = routes.map((q) => (q.ordinal === r.ordinal ? again.routes[0] : q));
      } else {
        unserved.push(...again.unserved);
        solvedAs.delete(r.ordinal);
        picks = picks.filter((q) => q.ordinal !== r.ordinal);
        routes = routes.filter((q) => q.ordinal !== r.ordinal);
      }
      continue;
    }
    // A route that re-enters the stage after its gate: its outward stretch re-solved outside (≤ 3 times per route).
    let rerouted = false;
    for (let k = 0; k < routes.length && !rerouted; k += 1) {
      const g = b.gates[k];
      const r = routes[k];
      if (g === null || !r.nodes.slice(g.routeIndex + 1).some((v) => b.set.selected[v] === 1)) continue;
      const tried = reroutes.get(r.ordinal) ?? 0;
      if (tried >= GATE_REDRAWS) continue;
      reroutes.set(r.ordinal, tried + 1);
      const re = rerouteOutside(roadsOn(r.ordinal), r, g.routeIndex, b.set.selected, g.at, limit);
      rungs.push({ rung: 'reroute', ordinal: r.ordinal, with: -1, attempt: tried + 1, from: r.nodes[r.nodes.length - 1], to: re === null ? -1 : re.route.nodes[re.route.nodes.length - 1] });
      if (re !== null) {
        work += re.charged;
        routes = routes.map((q) => (q.ordinal === r.ordinal ? re.route : q));
        rerouted = true;
      } else if (bridge === null || r.ordinal !== bridge.pick.ordinal) {
        // No way round the stage: the gate is drawn again where its road does not come back (Q320, Q350).
        const next = drawAfresh(picks.findIndex((q) => q.ordinal === r.ordinal), -1, b.gates.filter((q) => q !== null && q.ordinal !== r.ordinal).map((q) => (q as Gate).at), b);
        if (next === null) continue;
        solvedAs.delete(r.ordinal);
        reroutes.set(r.ordinal, tried);
        routes = routes.map((q) => (q.ordinal === r.ordinal ? next : q));
        rerouted = true;
      }
    }
    if (rerouted) continue;
    return finish(site, thePlaza, lattice, river, pickSet, n, picks, routes, solvedRoutes, b, round, opts.pull, rungs, unserved, work, limit);
  }
}

function finish(
  site: Site,
  thePlaza: ReturnType<typeof drawPlaza>,
  solvedOn: Lattice,
  river: Riverside,
  pickSet: LevelSet,
  n: number,
  settledPicks: GatePick[],
  settledRoutes: GateRoute[],
  solvedRoutes: GateRoute[],
  b: ReturnType<typeof boundaryOf>,
  round: Round,
  pull: FieldOptions['pull'],
  rungs: GateRung[],
  unserved: UnservedRoute[],
  work: number,
  limit: number,
): S3Slice {
  // The gates (a route that never leaves the selection gives none: reported with the unserved).
  // The boundary's outline keeps the gates as its vertices (the trace pins them, M0-c-02), a gate beside a shore moved.
  const { bank, later, view, land } = river;
  const pinned = pinGates(view, b.field, b.threshold.t, round, b.gates.filter((g) => g !== null));
  // The courses S4 commits: each gate's lattice edge stays, so do the boundary and T. Then those that have met are one.
  const nearCm = site.tables.table('ways').num('primary', 'separationM') * 100;
  const joinCm = site.tables.table('walls').num('gateLaw', 'joinM') * 100;
  const { selected } = b.set;
  const overBridge = river.bridge === null ? undefined : river.bridge.pick.ordinal;
  const laid = layCourses(land, settledRoutes, pinned.gates, { selected, picks: settledPicks, nearCm, limit, stands: overBridge });
  const joined = joinCourses(land, laid.routes, laid.gates, { selected, picks: settledPicks, joinCm, bridge: overBridge });
  // A street S4 would give up at a deck inside the stage is laid again (streets.ts).
  const { routes, gates, charged: again } = servedStreets(land, joined.routes, joined.gates, { selected, radiusCm: site.tables.table('ways').num('primary', 'minRadiusM') * 100, bandCm: site.tables.table('terrain').num('crossing', 'searchBandM') * 100, limit });
  // The lattice the roads lie on. What was read of the one they were solved on stands: no node beside the boundary moves.
  const lattice = straighten(solvedOn, routes, selected);
  // T over every deck, for the later stages; and stage 1's own, on its view of that lattice.
  const field: Field = bank === null ? { ...b.field, lattice } : { ...fieldT(solvedOn, solvedRoutes, b.field.a, pull === undefined ? {} : { pull }), lattice };
  const viewed: Lattice = bank === null ? lattice : { ...lattice, graph: { ...lattice.graph, weights: view.graph.weights }, water: view.water, room: view.room };
  const settledBank = bank === null ? null : movedBank(bank, solvedOn, lattice);
  const picks = settledPicks.map((p) => ({ ...p, at: lattice.points[p.node] }));
  const gateSites: GateSite[] = gates.map((g) => ({ ordinal: g.ordinal, at: g.at, bearingCdeg: g.bearingCdeg as GateSite['bearingCdeg'], kind: 'main', forced: false }));
  const destinations: Destination[] = [];
  thePlaza.ring.forEach((p: LatticePoint, i: number) => destinations.push({ id: `plaza:0/attach:${String(i)}`, kind: 'plaza_attach', at: p }));
  for (const g of gates) destinations.push({ id: `gate:${String(g.ordinal)}`, kind: 'gate', at: g.at, bearingCdeg: g.bearingCdeg as GateSite['bearingCdeg'] });
  return {
    site,
    plaza: thePlaza,
    lattice,
    pickSet: { ...pickSet, field: { ...pickSet.field, lattice: viewed } },
    n,
    picks,
    routes,
    solvedRoutes,
    field,
    threshold: b.threshold,
    levelSet: { ...pinned.set, field: bank === null ? field : { ...b.field, lattice: viewed } },
    bank: settledBank,
    bankLater: later === bank ? settledBank : later === null ? null : movedBank(later, solvedOn, lattice),
    gates,
    gateSites,
    destinations,
    report: {
      work: { 'route.nodes': work + laid.settled + again },
      routeNodesLimit: limit,
      gateRungs: rungs,
      unserved,
      shortfallCm2: b.threshold.shortfallCm2,
      gatesDropped: Math.max(0, n - gates.length),
      nearCm: gates.map((g) => Math.round(bendsOf((routes.find((r) => r.ordinal === g.ordinal) as GateRoute).nodes.map((v) => lattice.points[v]), nearCm).nearCm)),
      meetAgain: meetAgain(routes),
      ...(river.report === undefined ? {} : { river: river.report }),
    },
  };
}

/** The edge of the route's lattice path nearest `p`, by the index of its first node; of two as near, the lower. */
function nearestEdge(lattice: Lattice, r: GateRoute, p: LatticePoint): { at: number; d2: number } {
  let at = -1;
  let d2 = Infinity;
  for (let k = 0; k + 1 < r.nodes.length; k += 1) {
    const d = distToSegment2(p, lattice.points[r.nodes[k]], lattice.points[r.nodes[k + 1]]);
    if (d < d2) {
      at = k;
      d2 = d;
    }
  }
  return { at, d2 };
}

/**
 * The slice with its gates at `points`, one a gate in the gates' order (§4.2 S3 (7), §4.4 S5a *Trace*: the wall's course
 * moves a gate along its route; C-0602). Per gate, the gate, its site and its destination take the new point, and `edge`
 * and `routeIndex` the edge of its own route the point stands on, or stands nearest to within `GATE_OFF_ROUTE_CM`. The
 * bearing is the route's and stays. T, the threshold, the level set and its outline stay too: a gate so moved stands on
 * the wall and no longer on the outline. The slice given is not written. Refused: a point farther from its route than
 * that, and a list of another length than the gates.
 */
export function withGatesAt(slice: S3Slice, points: readonly LatticePoint[]): KernelResult<S3Slice> {
  if (points.length !== slice.gates.length) return err('E_INVARIANT', `withGatesAt: ${String(points.length)} points for ${String(slice.gates.length)} gates`);
  const gates: Gate[] = [];
  for (const [i, g] of slice.gates.entries()) {
    const at = points[i];
    const r = slice.routes.find((q) => q.ordinal === g.ordinal);
    const near = r === undefined ? { at: -1, d2: Infinity } : nearestEdge(slice.lattice, r, at);
    if (r === undefined || near.d2 > GATE_OFF_ROUTE_CM * GATE_OFF_ROUTE_CM) return err('E_INVARIANT', `withGatesAt: the new point of gate ${String(g.ordinal)} stands more than ${String(GATE_OFF_ROUTE_CM)} cm from its route`);
    gates.push({ ...g, at, edge: [r.nodes[near.at], r.nodes[near.at + 1]], routeIndex: near.at });
  }
  const placeOf = new Map(gates.map((g) => [`gate:${String(g.ordinal)}`, g.at]));
  return ok({
    ...slice,
    gates,
    gateSites: slice.gateSites.map((q, i) => ({ ...q, at: points[i] })),
    destinations: slice.destinations.map((d) => ({ ...d, at: placeOf.get(d.id) ?? d.at })),
  });
}
