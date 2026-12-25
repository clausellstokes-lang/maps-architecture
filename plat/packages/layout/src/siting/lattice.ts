// §4.3's candidate lattice and its edge costs, built once at S3 (3) (M0-c-01): the kernel's `hexLattice` (§3.4) over
// the frame at the lattice table's spacing (≈ 25 m, `lattice.route.spacingM`) and jitter (`route.jitterM`) from the
// `route` stream; edge cost = length × (1 + k_slope · slope²) × waterCrossingPenalty × reservationPenalty (§4.3):
// water impassable except along a crossing site's deck segment (C-0076), a reservation impassable inside and reached
// only at its attach points. The wall, existing-fabric and land-value factors are 1 at S3 at epoch 0 (no wall, no
// fabric yet; the land value's rows are M1's), and the water pull multiplies the field T only, never a route (§4.3).
// `buildLattice` multiplies each edge's cost by the land's factor (land.ts: the grain of the older field lines, the good and
// poor ground; C-0604), so that the routes, T, the pick contour and every later reader of the weights see one land; and it
// makes the long steps the roads' courses are searched over beside the edges (wide.ts). Choices: C-0201, C-0604.
import { CONCERNS, hexLattice, orient2d, type LatticePoint, type SearchGraph, type Stream } from '@plat/kernel';
import { terrainSampler } from '@plat/site';
import { distToSegment, distToSegment2, insideRing, quot, segmentMeetsRing, segmentsMeet, type XY } from './geom.js';
import { landOf } from './land.js';
import { longSteps } from './wide.js';
import type { Costs, Lattice, PlannedReservation, Site } from './types.js';

/** cos 30°: a deck edge runs within 30° of its deck's direction (C-0201 (4)). */
export const COS30 = 0.8660254037844387;

/** √3 ÷ 2: a triangular lattice node's cell is s² · √3 ÷ 2. */
const HALF_SQRT3 = 0.8660254037844386;

/** The §4.3 cost inputs of a site: k_slope from ways.json, the site's planned water, the given reservations. */
export function siteCosts(site: Site, reservations: PlannedReservation[] = []): Costs {
  return { kSlope: site.tables.table('ways').num('graph', 'kSlope'), water: site.water, reservations, deckPenalty: 1 };
}

/** The lattice's spacing and jitter (cm) from `lattice.json`'s `route` row (C-0158). */
export function latticeSpacing(site: Site): { spacingCm: number; jitterCm: number } {
  const t = site.tables.table('lattice');
  return { spacingCm: t.num('route', 'spacingM') * 100, jitterCm: t.num('route', 'jitterM') * 100 };
}

/**
 * Is the edge ab, which meets water, an edge along a deck segment (C-0076)? Both ends within one spacing of the deck
 * and the edge within 30° of its direction (C-0201 (4)).
 */
function alongDeck(costs: Costs, a: XY, b: XY, spacingCm: number): boolean {
  for (const d of costs.water.decks) {
    if (distToSegment(a, d.a, d.b) > spacingCm || distToSegment(b, d.a, d.b) > spacingCm) continue;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const dx = d.b.x - d.a.x;
    const dy = d.b.y - d.a.y;
    const dot = Math.abs(ex * dx + ey * dy);
    if (dot >= COS30 * Math.sqrt(ex * ex + ey * ey) * Math.sqrt(dx * dx + dy * dy)) return true;
  }
  return false;
}

/** The axis-aligned box of a ring, for a quick reject. */
export function boxOf(ring: readonly XY[]): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of ring) {
    if (p.x < x0) x0 = p.x;
    if (p.y < y0) y0 = p.y;
    if (p.x > x1) x1 = p.x;
    if (p.y > y1) y1 = p.y;
  }
  return [x0, y0, x1, y1];
}

function boxMeets(box: readonly number[], a: XY, b: XY): boolean {
  return !(Math.max(a.x, b.x) < box[0] || Math.min(a.x, b.x) > box[2] || Math.max(a.y, b.y) < box[1] || Math.min(a.y, b.y) > box[3]);
}

/**
 * A ring with its sides listed by rows of height: `sides[k]` holds, in ring order, the index of every side whose closed
 * span of heights reaches the row `rowOf` numbers k. `rowOf` never falls as y rises, so a side stands in the row of
 * every height it spans. The ring is not edited while its listing is read.
 */
interface RingRows {
  readonly ring: readonly XY[];
  readonly box: readonly number[];
  readonly sides: readonly (readonly number[])[];
  readonly rowOf: (y: number) => number;
}

/** The rings `buildLattice` tests its edges against, each with its rows: the water faces and the reservations. */
interface PreparedRings {
  readonly water: readonly RingRows[];
  readonly reserved: readonly RingRows[];
}

/** Lists a ring's sides by rows `rowCm` high from its lowest vertex. */
function rowsOf(ring: readonly XY[], rowCm: number): RingRows {
  const box = boxOf(ring);
  const rowOf = (y: number): number => Math.floor(quot(y - box[1], rowCm, 'length', 'side row'));
  const sides: number[][] = [];
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    const top = rowOf(Math.max(a.y, b.y));
    while (sides.length <= top) sides.push([]);
    for (let k = rowOf(Math.min(a.y, b.y)); k <= top; k += 1) sides[k].push(i);
  }
  return { ring, box, sides, rowOf };
}

/**
 * `insideRing(ring, q, true)` read from q's own row: a side that does not span q's height neither holds q nor counts in
 * the parity, so leaving it out changes nothing.
 */
function insideRows(r: RingRows, q: XY): boolean {
  const { ring } = r;
  let inside = false;
  for (const i of r.sides[r.rowOf(q.y)] ?? []) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    if (Math.min(a.y, b.y) > q.y || Math.max(a.y, b.y) < q.y) continue;
    const o = orient2d(a.x, a.y, b.x, b.y, q.x, q.y);
    if (o === 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x)) return true;
    if (a.y > q.y !== b.y > q.y && (b.y > a.y ? o > 0 : o < 0)) inside = !inside;
  }
  return inside;
}

/**
 * `segmentMeetsRing(ring, a, b)` read from the edge's own rows: a side that meets ab shares a height with it, so it
 * stands in one of the rows from ab's lower end to its upper one.
 */
function segmentMeetsRows(r: RingRows, a: XY, b: XY): boolean {
  if (insideRows(r, a) || insideRows(r, b)) return true;
  const { ring } = r;
  const first = Math.max(0, r.rowOf(Math.min(a.y, b.y)));
  const last = Math.min(r.sides.length - 1, r.rowOf(Math.max(a.y, b.y)));
  for (let k = first; k <= last; k += 1) {
    for (const i of r.sides[k]) {
      if (segmentsMeet(a, b, ring[i], ring[i + 1 === ring.length ? 0 : i + 1])) return true;
    }
  }
  return false;
}

/**
 * §4.3's edge cost of ab (cm-weighted): length × (1 + k_slope · slope²) × the water factor × the reservation factor,
 * +∞ where impassable. `slope` is the rise over the run between the two ends' heights. `rings` are `costs`' own rings
 * with their rows: the same answer from fewer sides; without them every side of every ring is read.
 */
export function edgeCost(costs: Costs, a: XY, b: XY, ha: number, hb: number, spacingCm: number, rings?: PreparedRings): number {
  const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  const slope = quot(Math.abs(hb - ha), len, 'length', 'edge slope');
  let cost = len * (1 + costs.kSlope * slope * slope);
  for (let r = 0; r < costs.reservations.length; r += 1) {
    if (rings === undefined ? segmentMeetsRing(costs.reservations[r].ring, a, b) : boxMeets(rings.reserved[r].box, a, b) && segmentMeetsRows(rings.reserved[r], a, b)) return Infinity;
  }
  let wet = false;
  for (let w = 0; w < costs.water.faces.length && !wet; w += 1) {
    if (rings === undefined ? segmentMeetsRing(costs.water.faces[w], a, b) : boxMeets(rings.water[w].box, a, b) && segmentMeetsRows(rings.water[w], a, b)) wet = true;
  }
  if (wet) {
    if (!alongDeck(costs, a, b, spacingCm)) return Infinity;
    cost *= costs.deckPenalty;
  }
  return cost;
}

/**
 * The attach node of each reservation vertex (§4.2 S3 (2)): the lattice node nearest the attach point whose edges are
 * not all impassable and which lies outside the reservation (ties by index).
 */
function attachNodesOf(points: readonly LatticePoint[], passable: Uint8Array, res: PlannedReservation, near: (p: XY) => number[]): number[] {
  const out: number[] = [];
  for (const q of res.attach) {
    let best = -1;
    let bestD = Infinity;
    for (const i of near(q)) {
      if (passable[i] !== 1 || insideRing(res.ring, points[i], true)) continue;
      const p = points[i];
      const d = (p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y);
      if (d < bestD || (d === bestD && i < best)) {
        best = i;
        bestD = d;
      }
    }
    if (best === -1) throw new RangeError(`buildLattice: no passable lattice node near the attach point (${String(q.x)}, ${String(q.y)}) of ${res.id}`);
    out.push(best);
  }
  return out;
}

/**
 * The costs with `water.decks` cut to the decks whose two ends lie inside the frame ring, its line included (C-0289,
 * refining C-0201 (4); N-54 (2)): a crossing site with a deck end beyond the frame is never one S4 can span (§4.2 S3 (6),
 * §4.13 bridge × frame: "a bridge's deck lies inside the frame (its site's two ends do)"). The same object when no deck
 * is cut, so a site with every deck inside builds byte-identically.
 */
export function framedCosts(frameRing: readonly XY[], costs: Costs): Costs {
  const decks = costs.water.decks.filter((d) => insideRing(frameRing, d.a, true) && insideRing(frameRing, d.b, true));
  if (decks.length === costs.water.decks.length) return costs;
  return { ...costs, water: { faces: costs.water.faces, decks } };
}

/**
 * §4.3's lattice over the site's frame with its edge costs (§4.2 S3 (3)), the jitter drawn from `stream` (the `route`
 * concern, `site.stream(CONCERNS.route)` when omitted). The lattice stores `costs` cut to the decks inside the frame
 * (`framedCosts`, C-0289): the one chokepoint `edgeCost`, `alongDeck` and S4's `routeGraph` read.
 */
export function buildLattice(site: Site, given: Costs, stream?: Stream): Lattice {
  const costs = framedCosts(site.frameRing, given);
  const { spacingCm, jitterCm } = latticeSpacing(site);
  const rng = stream ?? site.stream(CONCERNS.route);
  const hex = hexLattice([site.frameRing], spacingCm, jitterCm, rng);
  const { points, adjacency } = hex;
  const n = points.length;
  const sampler = terrainSampler(site.terrain, site.tables.table('terrain').num('settings', 'slopeQueryM') * 100);
  const heights = new Float64Array(n);
  const slope = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    heights[i] = sampler.heightAt(points[i]);
    slope[i] = sampler.slopeAt(points[i]);
  }
  const land = landOf(site);
  /** `cost`, the cost of the segment from node i to node j, times the land's factor there. */
  const onLand = (cost: number, i: number, j: number): number => (land === null ? cost : cost * land.factor(points[i], points[j]));
  const rings: PreparedRings = { water: costs.water.faces.map((f) => rowsOf(f, spacingCm)), reserved: costs.reservations.map((r) => rowsOf(r.ring, spacingCm)) };

  const interior = new Uint8Array(n);
  const rim = new Uint8Array(n);
  const offsets = new Int32Array(n + 1);
  const targets: number[] = [];
  const weights: number[] = [];
  const lengths: number[] = [];
  const slot = new Int32Array(6 * n).fill(-1);
  const passable = new Uint8Array(n);
  let minCostPerCm = Infinity;
  for (let i = 0; i < n; i += 1) {
    let degree = 0;
    offsets[i] = targets.length;
    for (let d = 0; d < 6; d += 1) {
      const j = adjacency[6 * i + d];
      if (j === -1) continue;
      degree += 1;
      const a = points[i];
      const b = points[j];
      const w = onLand(edgeCost(costs, a, b, heights[i], heights[j], spacingCm, rings), i, j);
      const len = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
      slot[6 * i + d] = targets.length;
      targets.push(j);
      weights.push(w);
      lengths.push(len);
      if (w < Infinity) {
        passable[i] = 1;
        const per = quot(w, len, 'length', 'cost per cm');
        if (per < minCostPerCm) minCostPerCm = per;
      }
    }
    if (degree === 6) interior[i] = 1;
    else rim[i] = 1;
  }
  offsets[n] = targets.length;
  const xy = new Float64Array(2 * n);
  for (let i = 0; i < n; i += 1) {
    xy[2 * i] = points[i].x;
    xy[2 * i + 1] = points[i].y;
  }
  const graph: SearchGraph = { n, offsets, targets: Int32Array.from(targets), weights: Float64Array.from(weights), xy };

  const [fx0, fy0, fx1, fy1] = boxOf(site.frameRing);
  let rimInsetCm = 0;
  for (let i = 0; i < n; i += 1) {
    if (rim[i] !== 1) continue;
    const p = points[i];
    const inset = Math.min(p.x - fx0, fx1 - p.x, p.y - fy0, fy1 - p.y);
    if (inset > rimInsetCm) rimInsetCm = inset;
  }

  // A bucket grid for the attach-node search: nodes by cell of one spacing.
  const cell = spacingCm;
  const cols = Math.max(1, Math.ceil(quot(fx1 - fx0, cell, 'length', 'grid')) + 1);
  const buckets = new Map<number, number[]>();
  const keyOf = (x: number, y: number): number => Math.floor(quot(y - fy0, cell, 'length', 'grid')) * cols + Math.floor(quot(x - fx0, cell, 'length', 'grid'));
  for (let i = 0; i < n; i += 1) {
    const k = keyOf(points[i].x, points[i].y);
    const b = buckets.get(k);
    if (b === undefined) buckets.set(k, [i]);
    else b.push(i);
  }
  const near = (p: XY): number[] => {
    const out: number[] = [];
    const cx = Math.floor(quot(p.x - fx0, cell, 'length', 'grid'));
    const cy = Math.floor(quot(p.y - fy0, cell, 'length', 'grid'));
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const b = buckets.get((cy + dy) * cols + (cx + dx));
        if (b !== undefined) for (const i of b) out.push(i);
      }
    }
    return out;
  };

  const water = new Uint8Array(n);
  for (let w = 0; w < costs.water.faces.length; w += 1) {
    const box = rings.water[w].box;
    for (let i = 0; i < n; i += 1) {
      const p = points[i];
      if (p.x < box[0] || p.x > box[2] || p.y < box[1] || p.y > box[3]) continue;
      if (insideRing(costs.water.faces[w], p, true)) water[i] = 1;
    }
  }
  const reservedNodes: number[] = [];
  for (let i = 0; i < n; i += 1) {
    for (const r of costs.reservations) {
      if (insideRing(r.ring, points[i])) {
        reservedNodes.push(i);
        break;
      }
    }
  }
  const attachNodes = costs.reservations.map((r) => attachNodesOf(points, passable, r, near));
  // The four short edges beside a long step are open and dry, so its own cost asks nothing about water or reservations.
  const bare: Costs = { ...costs, reservations: [], water: { faces: [], decks: [] } };
  const long = longSteps(
    points,
    adjacency,
    slot,
    weights,
    (u, z) => onLand(edgeCost(bare, points[u], points[z], heights[u], heights[z], spacingCm), u, z),
    (u, v) => costs.water.decks.length > 0 && alongDeck(costs, points[u], points[v], spacingCm) && rings.water.some((r) => boxMeets(r.box, points[u], points[v]) && segmentMeetsRows(r, points[u], points[v])),
  );
  return {
    spacingCm,
    jitterCm,
    points,
    adjacency,
    interior,
    rim,
    water,
    slope,
    cellAreaCm2: spacingCm * spacingCm * HALF_SQRT3,
    graph,
    slot,
    length: Float64Array.from(lengths),
    minCostPerCm: minCostPerCm < Infinity ? minCostPerCm : 0,
    long,
    rimInsetCm,
    frame: { minX: fx0, minY: fy0, maxX: fx1, maxY: fy1 },
    reservedNodes,
    attachNodes,
    costs,
  };
}

/** The rows of the water faces `meetsWater` has read, by face: a course laid again asks it of every edge its searches touch. */
const FACE_ROWS = new WeakMap<object, RingRows>();

/**
 * Does the segment ab meet a water face of the lattice's stored costs (the same test `edgeCost` prices, C-0076)? A
 * passable lattice edge that meets water is an edge along a deck (C-0201 (4)): §4.2 S3 (7)'s deck rule excludes those
 * straddling the boundary (`resolveOffDecks`).
 */
export function meetsWater(lattice: Lattice, a: XY, b: XY): boolean {
  return lattice.costs.water.faces.some((face) => meetsFace(lattice, face, a, b));
}

/** Does the segment ab meet this one water face of the lattice's? */
export function meetsFace(lattice: Lattice, face: readonly XY[], a: XY, b: XY): boolean {
  let r = FACE_ROWS.get(face);
  if (r === undefined) {
    r = rowsOf(face, lattice.spacingCm);
    FACE_ROWS.set(face, r);
  }
  return boxMeets(r.box, a, b) && segmentMeetsRows(r, a, b);
}

/** Does the point lie in a water face of the lattice's stored costs, its shore included (§4.2 S3 (7)'s deck rule)? */
export function inWater(lattice: Lattice, p: XY): boolean {
  for (const face of lattice.costs.water.faces) {
    const box = boxOf(face);
    if (p.x >= box[0] && p.x <= box[2] && p.y >= box[1] && p.y <= box[3] && insideRing(face, p, true)) return true;
  }
  return false;
}

/**
 * Does the point stand within `cm` of the line of a water face of the lattice's stored costs, on either side of it (§4.2
 * S3 (7): a gate the trace could not lay at its point, §3.6 step 2)?
 */
export function nearShore(lattice: Lattice, p: XY, cm: number): boolean {
  const c2 = cm * cm;
  for (const face of lattice.costs.water.faces) {
    const box = boxOf(face);
    if (p.x < box[0] - cm || p.x > box[2] + cm || p.y < box[1] - cm || p.y > box[3] + cm) continue;
    for (let i = 0; i < face.length; i += 1) if (distToSegment2(p, face[i], face[i + 1 === face.length ? 0 : i + 1]) <= c2) return true;
  }
  return false;
}

/** The graph edge from i to j, or −1 when they are not lattice neighbours. */
export function edgeBetween(lattice: Lattice, i: number, j: number): number {
  for (let d = 0; d < 6; d += 1) if (lattice.adjacency[6 * i + d] === j) return lattice.slot[6 * i + d];
  return -1;
}
