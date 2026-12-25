// A walled stage's selection rounded (§4.2 S3 (6), §4.4 S5a *Boundary*; C-0566). The region {T ≤ t} runs out to a point
// along every main road, because T runs fastest there. Here each lattice node reads the share of the ground within a
// reach that the region holds, nearer ground weighing more, and the region becomes the nodes whose share passes one
// level, the level that keeps the region's land. What is narrower than about 0.62 of the reach goes, on either side of the
// line (93 m at 150 m, calculated for a long straight strip); broad curves stay. The line crosses each lattice edge where
// the share passes the level, so the lattice's staircase goes too. "Land" is an interior node out of the water
// (`lattice.interior`, `lattice.water`); a rim node is no ground at all. Nor is a CLOSED node (`lattice.room` at 0 or less;
// bank.ts): it is never spanned, joined or held, and towards it the line stands where the room ends, along the bank.
import { BinaryHeap } from '@plat/kernel';
import { quot } from './geom.js';
import type { Field, Lattice } from './types.js';

/** What `roundSelection` reads besides the chosen nodes. */
export interface RoundOptions {
  /** The reach of a node's share, in whole centimetres. */
  readonly reachCm: number;
  /** The nodes the town grows from (`fieldSources`): the result is what is connected to them. */
  readonly seeds: readonly number[];
  /** 1 on the nodes held whatever their share: the enclosure of stage k − 1, the lattice triangles near the plaza. */
  readonly keep?: Uint8Array | null;
  /** The land asked, in nodes. */
  readonly wantNodes: number;
  /** Is this the first walled stage? */
  readonly first: boolean;
}

/** A rounded selection, and what `crossingAt` reads to lay its line. */
export interface Rounded {
  /** 1 on the nodes of the result. */
  readonly selected: Uint8Array;
  /** Per node, the value the level cuts: 1 on a held node, 0 where no land lies within the reach, NaN on a rim node. */
  readonly share: Float64Array;
  readonly level: number;
  /** Where the line crosses an edge that ends on a rim node, from the chosen node. */
  readonly rimAt: number;
  /** The nodes of the result that do not pass the level themselves: the pockets it encloses. */
  readonly filled: number;
  /** The lattice's `room`, where a river bounds the stage. */
  readonly room?: Float64Array | undefined;
}

/** The least parameter a crossing takes from either end of its lattice edge, so that the line never meets a node. */
const CROSS_MIN = 0.1;

/** 2⁵³: the sums of a share stay below it, so each is exact and does not hang on the order of the nodes. */
const EXACT = 9_007_199_254_740_992;

function isLand(lattice: Lattice, i: number): boolean {
  return lattice.interior[i] === 1 && lattice.water[i] === 0;
}

/** Is the node closed to a walled stage: on the quay of a bounding river, in it or beyond it (bank.ts)? */
export function isClosed(lattice: Pick<Lattice, 'room'>, i: number): boolean {
  return lattice.room !== undefined && lattice.room[i] <= 0;
}

/**
 * Per node, the weight of the chosen land within `reachCm` over the weight of the ground there, a node at squared
 * distance d² weighing reachCm² − d²; −1 where no ground lies within the reach. The ground is the land; with `overWater`
 * it is the interior water too, which counts as not chosen. A closed node is no ground either way. The sums are of whole cm² and there is one division, so a
 * share is the same double on every machine and in every order of the nodes.
 */
export function landShare(field: Field, chosen: Uint8Array, reachCm: number, overWater = false): Float64Array {
  const { points, interior, water, spacingCm } = field.lattice;
  const n = points.length;
  const reach2 = reachCm * reachCm;
  if (!(Number.isInteger(reachCm) && reachCm >= 1 && reach2 * n < EXACT)) {
    throw new RangeError(`landShare: the reach is a whole number of centimetres, at least 1, whose square times the nodes stays below 2^53, got ${String(reachCm)}`);
  }
  // The ground in square cells at least a reach wide: all that lies within the reach of a node stands in nine of them.
  const cell = Math.max(reachCm, spacingCm);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  const along = (d: number): number => Math.floor(quot(d, cell, 'length', 'share cell')) + 1;
  const cols = n === 0 ? 0 : along(x1 - x0) + 2;
  const cells: number[][] = Array.from({ length: n === 0 ? 0 : cols * (along(y1 - y0) + 2) }, () => []);
  const mine = new Int32Array(cells.length);
  const at = new Int32Array(n);
  const ours = (i: number): boolean => chosen[i] === 1 && water[i] === 0;
  const isGround = (i: number): boolean => interior[i] === 1 && (water[i] === 0 || (overWater && !isClosed(field.lattice, i)));
  for (let i = 0; i < n; i += 1) {
    at[i] = along(points[i].y - y0) * cols + along(points[i].x - x0);
    if (!isGround(i)) continue;
    cells[at[i]].push(i);
    if (ours(i)) mine[at[i]] += 1;
  }
  const out = new Float64Array(n).fill(-1);
  for (let i = 0; i < n; i += 1) {
    const near: number[] = [];
    let ground = 0;
    let held = 0;
    for (let row = -cols; row <= cols; row += cols) {
      for (let c = at[i] + row - 1; c <= at[i] + row + 1; c += 1) {
        if (cells[c].length === 0) continue;
        near.push(c);
        ground += cells[c].length;
        held += mine[c];
      }
    }
    // Ground with only chosen land about it, or none, needs no sum: it is within its own reach.
    if ((held === 0 || held === ground) && isGround(i)) {
      out[i] = held === 0 ? 0 : 1;
      continue;
    }
    const p = points[i];
    let sum = 0;
    let all = 0;
    for (const c of near) {
      for (const j of cells[c]) {
        const dx = points[j].x - p.x;
        const dy = points[j].y - p.y;
        const w = reach2 - dx * dx - dy * dy;
        if (w <= 0) continue;
        all += w;
        if (ours(j)) sum += w;
      }
    }
    if (all > 0) out[i] = quot(sum, all, 'area', 'land share');
  }
  return out;
}

/**
 * 1 on the interior water between two chosen banks: on one of the lattice's three axes the first land node each way is
 * chosen, and the two stand at most twice `reachCm` apart. Water with a chosen bank on one side alone is not, nor is any
 * past a closed node.
 */
export function spannedWater(field: Field, chosen: Uint8Array, reachCm: number): Uint8Array {
  const { lattice } = field;
  const { points, adjacency, interior, water } = lattice;
  const out = new Uint8Array(points.length);
  const wet = (i: number): boolean => i !== -1 && interior[i] === 1 && water[i] === 1 && !isClosed(lattice, i);
  const bank = (i: number): boolean => i !== -1 && isLand(lattice, i) && chosen[i] === 1;
  for (let d = 0; d < 3; d += 1) {
    for (let i = 0; i < out.length; i += 1) {
      // Each run of water along the axis once, from its first node.
      const p = wet(i) ? adjacency[6 * i + d + 3] : -1;
      if (!bank(p)) continue;
      let q = i;
      while (wet(q)) q = adjacency[6 * q + d];
      if (!bank(q)) continue;
      const dx = points[q].x - points[p].x;
      const dy = points[q].y - points[p].y;
      if (dx * dx + dy * dy > 4 * reachCm * reachCm) continue;
      for (let w = i; w !== q; w = adjacency[6 * w + d]) out[w] = 1;
    }
  }
  return out;
}

/**
 * Per node, the greatest value that can be kept all along a walk from `sources` to it: the least `value` on the walk,
 * the node's own and the source's counted; −∞ where no walk leads.
 */
function widest(adjacency: Int32Array, sources: readonly number[], value: Float64Array): Float64Array {
  const out = new Float64Array(value.length).fill(-Infinity);
  const heap = new BinaryHeap();
  for (const s of sources) {
    if (value[s] > out[s]) {
      out[s] = value[s];
      heap.push(s, -out[s]);
    }
  }
  // Nodes leave the heap from the greatest down, so the first walk that reaches a node is its best.
  while (heap.size > 0) {
    const u = heap.pop();
    for (let d = 0; d < 6; d += 1) {
      const v = adjacency[6 * u + d];
      if (v === -1 || out[v] > -Infinity || value[v] === -Infinity) continue;
      out[v] = Math.min(out[u], value[v]);
      heap.push(v, -out[v]);
    }
  }
  return out;
}

/**
 * `chosen` rounded: the nodes whose value passes one level, connected to the seeds, with the pockets they enclose
 * (`selectNodes`'s rule). A node's value is its land share; for water that is not spanned, the lesser of that and its
 * share of all the ground, so that over open water the line follows the shore; for a held node 1. Water is spanned between
 * two banks of `chosen`, and between two banks of the result. A held node that is not joined to the seeds goes with its
 * part: one ring is one town. A closed node keeps its plain land share and joins nothing: it is in the result in a pocket alone.
 *
 * THE LAND is the nearest to `wantNodes` that any level gives, the larger of two equally near; a level lies from 0 up
 * to the greatest value joined, so a town is never rounded to nothing. It is exact to a cell but in three cases: nodes
 * that tie at the level come together; where there is less land than asked, all of it is taken; and THE JUMP, where a
 * part that the rounding cut off joins again, whole, as the level falls past the neck that led to it.
 */
export function roundSelection(field: Field, chosen: Uint8Array, opts: RoundOptions): Rounded {
  const { lattice } = field;
  const { interior, water } = lattice;
  const { reachCm, keep } = opts;
  const n = interior.length;
  const land = landShare(field, chosen, reachCm);
  const wet = water.includes(1);
  const open = wet ? landShare(field, chosen, reachCm, true) : land;
  const spanned = wet ? spannedWater(field, chosen, reachCm) : new Uint8Array(n);
  for (;;) {
    const share = land.map((v, i) => {
      if (interior[i] !== 1) return NaN;
      if (isClosed(lattice, i)) return Math.max(0, v);
      if (keep?.[i] === 1) return 1;
      // No land within the reach: none of it is chosen, so a crossing towards the node reads 0, not `landShare`'s mark.
      return Math.max(0, water[i] === 1 && spanned[i] === 0 ? Math.min(v, open[i]) : v);
    });
    const rounded = cutAt(lattice, share, opts);
    if (!wet) return rounded;
    // The rounding itself may take land on the far bank. Water between two banks that both stand in the result is spanned
    // too, or the line would go round the far bank and come back through the river. `spanned` only grows, so this ends.
    let again = false;
    const now = spannedWater(field, rounded.selected, reachCm);
    for (let i = 0; i < n; i += 1) {
      if (now[i] === 0 || spanned[i] === 1) continue;
      spanned[i] = 1;
      if (rounded.selected[i] === 0) again = true;
    }
    if (!again) return rounded;
  }
}

/** The nodes whose `share` passes the one level that gives the land asked (`roundSelection`), joined to the seeds, pockets filled. */
function cutAt(lattice: Lattice, share: Float64Array, opts: RoundOptions): Rounded {
  const { interior, rim, adjacency } = lattice;
  const n = interior.length;
  // The level each node joins the seeds at, and then the level it is inside at: a node stays outside as long as some way
  // in from the rim meets only nodes that have not joined. Below that level it is selected, above it it is not.
  const rims: number[] = [];
  for (let i = 0; i < n; i += 1) if (rim[i] === 1) rims.push(i);
  const joins = widest(adjacency, opts.seeds, share.map((s, i) => (s > 0 && !isClosed(lattice, i) ? s : -Infinity)));
  const inside = widest(adjacency, rims, joins.map((j) => (j > 0 ? -j : 0))).map((v) => -v);

  // The land grows as the level falls past each of these; the best of them, the later (the larger) of two equally near.
  const steps = inside.filter((v, i) => v > 0 && isLand(lattice, i)).sort((a, b) => b - a);
  let level = 0;
  let miss = Infinity;
  for (let land = 1; land <= steps.length; land += 1) {
    const next = land < steps.length ? steps[land] : 0;
    if (next === steps[land - 1]) continue; // a tie: they come together
    if (Math.abs(land - opts.wantNodes) > miss) break;
    miss = Math.abs(land - opts.wantNodes);
    // Midway to the next node's; on `next` itself where no double lies between.
    const mid = (steps[land - 1] + next) * 0.5;
    level = mid < steps[land - 1] ? mid : next;
  }
  const selected = new Uint8Array(n);
  let filled = 0;
  for (let i = 0; i < n; i += 1) {
    if (!(inside[i] > level)) continue;
    selected[i] = 1;
    if (!(joins[i] > level)) filled += 1;
  }
  // At the frame the first wall's line stops short of a later one's, so that the two do not run together there.
  return { selected, share, level, rimAt: opts.first ? CROSS_MIN : 0.5, filled, ...(lattice.room === undefined ? {} : { room: lattice.room }) };
}

/** a ÷ (a + b) for a > 0 and b ≥ 0, both times 2¹⁰⁶, exactly: a share is a quotient of whole numbers below 2⁵³, so the sum passes `quot`'s floor. */
function partOf(a: number, b: number): number {
  return quot(a * EXACT * EXACT, (a + b) * EXACT * EXACT, 'count', 'share crossing');
}

/**
 * Where the rounded line crosses the lattice edge from the chosen node u to the unchosen node v: the parameter from u at
 * which the value passes the level, held in [0.1, 0.9]; `rimAt` where v is a rim node; 0.5 where u does not pass the level
 * (a filled node). Towards a closed v it is the lesser of that place (the far end where v's value does not fall below the
 * level) and the one where the room ends, so that the line runs along the bank at the quay's width.
 */
export function crossingAt(rounded: Pick<Rounded, 'share' | 'level' | 'rimAt' | 'room'>, u: number, v: number): number {
  const { share, level, rimAt, room } = rounded;
  const above = share[u] - level;
  const below = level - share[v];
  const held = (f: number): number => Math.min(1 - CROSS_MIN, Math.max(CROSS_MIN, f));
  if (room !== undefined && room[v] <= 0) {
    const byShare = Number.isNaN(share[v]) ? rimAt : !(above > 0) ? 0.5 : below > 0 ? partOf(above, below) : 1;
    const byRoom = room[u] === Infinity ? 1 : room[u] > 0 ? partOf(room[u], -room[v]) : 0.5;
    return held(Math.min(byShare, byRoom));
  }
  if (Number.isNaN(share[v])) return rimAt;
  if (!(above > 0 && below >= 0)) return 0.5;
  return held(partOf(above, below));
}
