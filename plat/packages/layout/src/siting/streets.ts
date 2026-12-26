// A street from every gate to the square (§4.2 S3 (7), §4.3; Q380; M0-c-01). Inside the stage a gate's street may cross a river the walls
// cross. S3 lays it by cost, and S4 gives a street up whose road comes to a deck from the side, or out of it, inside the class's turning
// circle, or that touches the water off the deck. The gate then stands without a way to the square. So each street is read here by S4's
// own ladder; where that finds no way, not over another deck either, its way from the square to the nodes its gate's corridor holds is laid
// again inside the stage, the nodes about the deck that no approach may pass kept off (as bank.ts does for the bridge's gate), then without
// that deck. The boundary, the field T and the gate stay. Where no way holds, the street stands as it was and S4 reports it by name.
// Choices: C-1100.
import type { LatticePoint } from '@plat/kernel';
import { meetsWaterOff, waterSides } from '../backbone/commit.js';
import { approachUsable, crossingsOf, insideTurningCircles, routeGraph, routeLadder, type Crossing, type RouteGraph } from '../backbone/route.js';
import { distToSegment } from './geom.js';
import { outwardHeuristic, WorkLimitReached } from './routes.js';
import type { DeckSegment, Gate, GateRoute, Lattice } from './types.js';
import { costAlong, distance, leastCourse, shutAt, straighten, trueMiddles, type StepFactor } from './wide.js';

/** The nodes before its gate that a street keeps: S4 holds them through the wall's strips. */
const HELD_NODES = 4;
/** How much farther than two radii an approach is kept clear (cm). */
const BARRED_SLACK_CM = 100;

/** How often a street is laid again. */
const TRIES = 6;

/** What `servedStreets` reads: the stage's selection, the main streets' least radius (cm), the reach of S4's search for another deck, route.nodes' limit. */
export interface StreetOptions {
  readonly selected: Uint8Array;
  readonly radiusCm: number;
  /** How far from a deck S4 looks for another (cm; terrain.json's `crossing.searchBandM`). */
  readonly bandCm: number;
  readonly limit: number;
}

/** 1 on the nodes a street laid again may not use: all outside the stage, those `held`, and those about a deck of `told` that S4 would read inside a turning circle. */
function closedFor(lattice: Lattice, selected: Uint8Array, held: readonly number[], told: readonly DeckSegment[], radiusCm: number): Uint8Array {
  const { points, water } = lattice;
  const closed = Uint8Array.from(selected, (x) => (x === 1 ? 0 : 1));
  for (const v of held) closed[v] = 1;
  for (const d of told) {
    points.forEach((p, v) => {
      if (closed[v] === 1 || water[v] === 1) return;
      const [end, other] = distance(p, d.a) <= distance(p, d.b) ? [d.a, d.b] : [d.b, d.a];
      const cm = distance(p, end);
      if (cm >= radiusCm && cm <= 2 * radiusCm + BARRED_SLACK_CM && insideTurningCircles(end, other, p, radiusCm)) closed[v] = 1;
    });
  }
  return closed;
}

/**
 * The routes with every inner street S4 would give up laid again where a way holds, gate by gate, each read with those before it in
 * place; `gates` with their places in them; `charged`: the nodes searched.
 */
export function servedStreets(solvedOn: Lattice, routes: readonly GateRoute[], gates: readonly Gate[], opts: StreetOptions): { routes: GateRoute[]; gates: Gate[]; charged: number } {
  const { selected, radiusCm, bandCm, limit } = opts;
  const out = routes.slice();
  const placed = gates.slice();
  if (solvedOn.costs.water.decks.length === 0) return { routes: out, gates: placed, charged: 0 };
  const { points } = solvedOn;
  const shores = waterSides(solvedOn.costs.water.faces);
  const first = routeGraph(solvedOn);
  let charged = 0;
  /** The router's graph on the lattice the roads of `all` lie on. */
  const lying = (all: readonly GateRoute[]): RouteGraph => ({ ...first, lattice: straighten(solvedOn, all, selected) });
  /** The crossings of a street S4 cannot lay as they are. */
  const failing = (rg: RouteGraph, nodes: readonly number[]): Crossing[] => {
    const over = crossingsOf(first, nodes);
    const at = (k: number): LatticePoint => rg.lattice.points[nodes[k]];
    return over.filter((c) => !approachUsable(rg, nodes, c, radiusCm) || meetsWaterOff(at(c.before), c.entry, shores, [c.entry]) || meetsWaterOff(c.exit, at(c.after), shores, [c.exit]));
  };
  placed.forEach((gate, i) => {
    const at = out.findIndex((r) => r.ordinal === gate.ordinal);
    const r = out[at];
    const inner = r.nodes.slice(0, gate.routeIndex + 1);
    if (crossingsOf(first, inner).length === 0) return;
    const now = lying(out);
    let bad = failing(now, inner).map((c) => c.deck);
    if (bad.length === 0) return;
    const keep = Math.max(0, gate.routeIndex - HELD_NODES);
    const held = r.nodes.slice(keep + 1);
    // S4's own ladder first: a street it lays over another deck by itself is no fault.
    const mask = selected.slice();
    for (const v of inner.slice(keep + 1)) mask[v] = 0;
    const work = { n: 0 };
    const own = routeLadder(now, [inner[0]], [inner[keep]], { class: 'primary', radiusCm: () => radiusCm, searchBandCm: bandCm, route: '', mask, nodeLimit: limit }, [], work, inner.slice(0, keep + 1));
    charged += work.n;
    if (own.ok && own.value !== null) return;
    // A deck that failed: first its approaches kept clear, and where it fails again the way without it.
    const told: DeckSegment[] = [];
    const without: DeckSegment[] = [];
    for (let tries = 0; tries < TRIES; tries += 1) {
      for (const d of new Set(bad)) (told.includes(d) ? without : told).push(d);
      const closed = closedFor(solvedOn, selected, held, told, radiusCm);
      const open = shutAt(closed);
      const beside = (d: DeckSegment, v: number): boolean => distToSegment(points[v], d.a, d.b) <= solvedOn.spacingCm;
      const factor: StepFactor = (e, u, v) => (first.deckOf[e] !== -1 && without.some((d) => first.decks[first.deckOf[e]].id === d.id || (beside(d, u) && beside(d, v))) ? Infinity : open(e, u, v));
      const roots = solvedOn.attachNodes[0].filter((v) => closed[v] === 0);
      if (closed[r.nodes[keep]] === 1 || roots.length === 0) return;
      const search = outwardHeuristic(solvedOn, points[r.nodes[keep]], limit);
      let way;
      try {
        way = leastCourse(solvedOn, roots, [r.nodes[keep]], search.h, factor);
      } catch (e) {
        if (!(e instanceof WorkLimitReached)) throw e;
        way = null;
      }
      charged += search.count;
      if (way === null) return;
      const nodes = [...way.nodes, ...held];
      const attachIndex = solvedOn.attachNodes[0].indexOf(nodes[0]);
      const routeIndex = gate.routeIndex - keep + way.nodes.length - 1;
      const next: GateRoute = {
        ...r,
        attach: solvedOn.costs.reservations[0].attach[attachIndex],
        attachIndex,
        nodes,
        middles: trueMiddles(solvedOn, nodes, [...way.middles, ...r.middles]),
        pickAt: Math.min(Math.max(0, r.pickAt - keep + way.nodes.length - 1), routeIndex),
        cost: costAlong(solvedOn, nodes),
      };
      const all = out.map((q, k) => (k === at ? next : q));
      bad = failing(lying(all), nodes.slice(0, routeIndex + 1)).map((c) => c.deck);
      if (bad.length > 0) continue;
      out[at] = next;
      placed[i] = { ...gate, routeIndex };
      return;
    }
  });
  return { routes: out, gates: placed, charged };
}
