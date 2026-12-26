// A way over a deck for the lattice (§4.3 *Decks*; C-0076; Q377, Q371; M0-c-01). An edge crosses water only along a deck: both ends within
// one spacing of it and within 30 degrees of its line. A deck that lies between two of the lattice's six directions, or whose nodes the
// jitter has put aside, can have no such chain of edges from bank to bank: then no road can take the bridge, whatever its cost. For the
// bridge a bounded town asks for (slice.ts), the nodes of the chain that lies nearest the deck are laid onto its line: a dry one on either
// bank and the wet ones between. Their edges are asked again by §4.3's own rule; no other node moves. Every other deck stays as it was
// built, so four in five of a town's decks can be used by a road and the fifth cannot: to thread them all where the lattice is made would
// move most towns with a river, and is not done here. Choices: C-1100.
import type { LatticePoint } from '@plat/kernel';
import { latticeAt, quot, type XY } from './geom.js';
import { edgeCost, inWater, meetsWater } from './lattice.js';
import type { DeckSegment, Lattice } from './types.js';
import { distance, LEAST_TRIANGLE_CM2, opposite } from './wide.js';

/** A node this many spacings beside the deck's line, or beyond its ends, may be laid onto it; the least step along the line, in spacings. */
const ASIDE = 0.8;
const BEYOND = 2;
const LEAST_STEP = 0.4;

/** A dry end of the chain stands at most so many spacings before the deck: §4.3 asks both ends of an edge within one. */
const AT_END = 0.95;

/** The nodes of the chain nearest the deck's line, in order along it, and each one's place on the line (cm from `deck.a`); null where there is none. */
function chainAt(lattice: Lattice, deck: DeckSegment): { nodes: number[]; at: number[] } | null {
  const { points, adjacency, water, interior, spacingCm } = lattice;
  const cm = distance(deck.a, deck.b);
  const [ux, uy] = [quot(deck.b.x - deck.a.x, cm, 'length', 'a deck\'s line'), quot(deck.b.y - deck.a.y, cm, 'length', 'a deck\'s line')];
  /** Of the nodes offered, the place along the line and the squared distance from it. */
  const along = new Map<number, { t: number; off2: number }>();
  // The square's own nodes stay: its streets begin at them.
  const kept = new Set([...lattice.reservedNodes, ...lattice.attachNodes.flat()]);
  points.forEach((p, v) => {
    if (interior[v] !== 1 || kept.has(v)) return;
    const [x, y] = [p.x - deck.a.x, p.y - deck.a.y];
    const t = x * ux + y * uy;
    const off = x * uy - y * ux;
    if (t >= -BEYOND * spacingCm && t <= cm + BEYOND * spacingCm && Math.abs(off) <= ASIDE * spacingCm) along.set(v, { t, off2: off * off });
  });
  // Over the nodes in their order along the line, the least sum of squared moves that reaches each.
  const place = (v: number): { t: number; off2: number } => along.get(v) as { t: number; off2: number };
  const order = [...along.keys()].sort((a, b) => place(a).t - place(b).t || a - b);
  const best = new Map<number, { sum: number; from: number }>();
  let end = -1;
  for (const v of order) {
    const { t, off2 } = place(v);
    const dry = water[v] === 0;
    if (dry && t < 0) best.set(v, { sum: off2, from: -1 });
    // The rest of the chain: water, laid between the deck's two ends (before or beyond them its foot on the line is dry ground, and the
    // edges it had over the water stay closed there), then dry ground beyond the deck's end.
    if (dry ? t <= cm : t < 0 || t > cm) continue;
    let least: { sum: number; from: number } | null = null;
    for (let d = 0; d < 6; d += 1) {
      const u = adjacency[6 * v + d];
      const was = best.get(u);
      if (was === undefined || t - place(u).t < LEAST_STEP * spacingCm || (water[u] === 0 && place(u).t > cm)) continue;
      if (least === null || was.sum + off2 < least.sum) least = { sum: was.sum + off2, from: u };
    }
    if (least === null) continue;
    best.set(v, least);
    if (dry && (end === -1 || least.sum < (best.get(end) as { sum: number }).sum)) end = v;
  }
  if (end === -1) return null;
  const nodes: number[] = [];
  for (let v = end; v !== -1; v = (best.get(v) as { from: number }).from) nodes.push(v);
  nodes.reverse();
  return { nodes, at: nodes.map((v) => Math.min(Math.max(place(v).t, -AT_END * spacingCm), cm + AT_END * spacingCm)) };
}

/**
 * The lattice with a chain of its nodes laid onto the deck's line, each at its own foot there; null where no chain is near or a triangle
 * beside it would fold or fall under `straighten`'s least. The lattice given is not written.
 */
export function threaded(lattice: Lattice, deck: DeckSegment): Lattice | null {
  const chain = chainAt(lattice, deck);
  if (chain === null) return null;
  const { adjacency, slot, graph } = lattice;
  const cm = distance(deck.a, deck.b);
  const points = lattice.points.slice();
  const onLine = (from: number, to: number, t: number): number => from + quot(t * (to - from), cm, 'length', 'a place on a deck\'s line');
  chain.nodes.forEach((v, k) => (points[v] = latticeAt(onLine(deck.a.x, deck.b.x, chain.at[k]), onLine(deck.a.y, deck.b.y, chain.at[k]))));
  const twiceArea = (a: XY, b: XY, c: XY): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  for (const v of chain.nodes) for (let d = 0; d < 6; d += 1) if (twiceArea(points[v], points[adjacency[6 * v + d]], points[adjacency[6 * v + (d === 5 ? 0 : d + 1)]]) < 2 * LEAST_TRIANGLE_CM2) return null;

  const weights = Float64Array.from(graph.weights);
  const length = lattice.length.slice();
  const water = lattice.water.slice();
  const xy = graph.xy?.slice();
  const long = lattice.long === undefined ? undefined : { ...lattice.long, to: lattice.long.to.slice(), weight: lattice.long.weight.slice() };
  let { minCostPerCm } = lattice;
  const moved = new Set(chain.nodes);
  for (const v of chain.nodes) {
    const p = points[v] as LatticePoint;
    water[v] = inWater(lattice, p) ? 1 : 0;
    if (xy !== undefined) [xy[2 * v], xy[2 * v + 1]] = [p.x, p.y];
    for (let d = 0; d < 6; d += 1) {
      const u = adjacency[6 * v + d];
      const [e, f] = [slot[6 * v + d], slot[6 * u + opposite(d)]];
      const l = distance(p, points[u]);
      // The level price of the edge as it lies now: what it cost stands where it was open and still is; over the deck it is that price.
      const now = edgeCost(lattice.costs, p, points[u], 0, 0, lattice.spacingCm);
      const w = now === Infinity ? Infinity : weights[e] < Infinity ? weights[e] : meetsWater(lattice, p, points[u]) ? now : Infinity;
      for (const q of [e, f]) [length[q], weights[q]] = [l, w];
      if (w < Infinity) minCostPerCm = Math.min(minCostPerCm, quot(w, l, 'length', 'cost per cm'));
    }
  }
  if (long !== undefined) {
    // No long step passes or ends at a node that has moved: its price was read where the node lay.
    for (let q = 0; q < long.to.length; q += 1) {
      const u = Math.floor(q / 6);
      const d = q - 6 * u;
      if (long.to[q] === -1 || ![u, long.to[q], adjacency[q], adjacency[6 * u + (d === 5 ? 0 : d + 1)]].some((v) => moved.has(v))) continue;
      long.to[q] = -1;
      long.weight[q] = Infinity;
    }
  }
  return { ...lattice, points, water, length, minCostPerCm, graph: { ...graph, weights, ...(xy === undefined ? {} : { xy }) }, long };
}
