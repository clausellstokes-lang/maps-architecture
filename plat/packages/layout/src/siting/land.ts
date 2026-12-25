// The land's grain and quality (§4.3 *Lattice and costs*, the land; C-0604; M0-c-01): what an edge of the lattice costs by the
// ground it runs over, where the ground is level. Two things bend old roads on flat land and make a town longer than wide.
//   THE GRAIN. The plane is cut into furlongs, the nearest-centre cells of one jittered point in each square of `grainFurlongM`.
// Each furlong has one direction, that of its old field strips and tracks; it turns slowly from one to the next (`grainTurnM`).
// An edge at an angle to the direction of the furlong its midpoint lies in costs 1 + `grainAcross` × sin² of that angle. The
// strength is at most 1, a law the table's loader keeps: above it the price is no longer convex in the direction, and a road
// straight across the furlongs is cheaper as a zigzag.
//   THE GROUND. Some of it is dearer to build on: the cost is multiplied by exp(2 × `groundVary` × n). Here n is smooth value
// noise, drawn at the corners of its squares (`groundVaryM`) and shifted by GROUND_ASIDE_CM along both axes: with a corner under
// the nucleus n would hardly change about it.
//   THE DRAW. All numbers come from the stream 'site.land', before any edge is priced, in the order `landOf` has them. How many
// there are hangs on the frame alone, so one seed has another land on a wider frame. With both strengths 0 no stream is opened.
import { CONCERNS, dmath, type Stream } from '@plat/kernel';
import { PI, quot, type XY } from './geom.js';
import type { Site } from './types.js';

/** Where a furlong's point stands in its square: in the middle 70 % each way. */
const POINT_FROM = 0.15;
const POINT_SPAN = 0.7;
/** The direction of a furlong, in half turns: this much of the smooth noise, and this much of its own number. */
const TURN_SHARE = 1.6;
const OWN_SHARE = 0.12;
/** How far aside of a point its ground is read (cm), in x and in y. */
const GROUND_ASIDE_CM = 40_000;

/** The factor of an edge between two points; the same from either end. */
export type LandFactor = (a: XY, b: XY) => number;

/** Whole squares of `size` from `lo` to `hi`. */
const squareOf = (v: number, size: number): number => Math.floor(quot(v, size, 'length', 'a square of the land'));

/**
 * A smooth noise in [−1, 1] on squares of `size` cm: one uniform a corner, drawn row by row from the south-west for every corner
 * a point of the box can read, blended by 6t⁵ − 15t⁴ + 10t³ in x and in y. It is read inside the box alone.
 */
function smoothNoise(stream: Stream, size: number, box: { x0: number; y0: number; x1: number; y1: number }): (x: number, y: number) => number {
  const i0 = squareOf(box.x0, size);
  const j0 = squareOf(box.y0, size);
  const cols = squareOf(box.x1, size) + 2 - i0;
  const rows = squareOf(box.y1, size) + 2 - j0;
  const corner = new Float64Array(cols * rows);
  for (let k = 0; k < corner.length; k += 1) corner[k] = 2 * stream.float01() - 1;
  const blend = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const u = quot(x, size, 'length', 'a square of the land');
    const v = quot(y, size, 'length', 'a square of the land');
    const i = Math.floor(u);
    const j = Math.floor(v);
    const a = blend(u - i);
    const b = blend(v - j);
    const k = (j - j0) * cols + (i - i0);
    return (corner[k] * (1 - a) + corner[k + 1] * a) * (1 - b) + (corner[k + cols] * (1 - a) + corner[k + cols + 1] * a) * b;
  };
}

/** The furlongs of a frame: each one's point and the direction of its strips, and which of them holds a point of the frame. */
export interface Furlongs {
  readonly x: Float64Array;
  readonly y: Float64Array;
  readonly cos: Float64Array;
  readonly sin: Float64Array;
  /** The furlong whose point is nearest (x, y); of two as near the earlier drawn. */
  at(x: number, y: number): number;
}

/** The land of a site, or null where both its strengths are 0: the furlongs, the ground's factor at a point, and the two together. */
export function landOf(site: Site): { furlongs: Furlongs; ground: (x: number, y: number) => number; factor: LandFactor } | null {
  const ways = site.tables.table('ways');
  const across = ways.num('graph', 'grainAcross');
  const vary = ways.num('graph', 'groundVary');
  if (across === 0 && vary === 0) return null;
  const size = ways.num('graph', 'grainFurlongM') * 100;
  const stream = site.stream(CONCERNS['site.land']);
  const xs = site.frameRing.map((p) => p.x);
  const ys = site.frameRing.map((p) => p.y);
  const [west, east, south, north] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];

  // The furlongs' points and own numbers: every square the frame touches and one more on each side.
  const i0 = squareOf(west, size) - 1;
  const j0 = squareOf(south, size) - 1;
  const cols = squareOf(east, size) + 2 - i0;
  const rows = squareOf(north, size) + 2 - j0;
  const n = cols * rows;
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  const own = new Float64Array(n);
  let k = 0;
  for (let j = j0; j < j0 + rows; j += 1) {
    for (let i = i0; i < i0 + cols; i += 1) {
      x[k] = (i + POINT_FROM + POINT_SPAN * stream.float01()) * size;
      y[k] = (j + POINT_FROM + POINT_SPAN * stream.float01()) * size;
      own[k] = 2 * stream.float01() - 1;
      k += 1;
    }
  }
  // Then the corners of the turning, for the furlongs' squares, and those of the ground, for the frame and one furlong about it.
  const turning = smoothNoise(stream, ways.num('graph', 'grainTurnM') * 100, { x0: i0 * size, y0: j0 * size, x1: (i0 + cols) * size, y1: (j0 + rows) * size });
  const aside = GROUND_ASIDE_CM;
  const quality = smoothNoise(stream, ways.num('graph', 'groundVaryM') * 100, { x0: west - size + aside, y0: south - size + aside, x1: east + size + aside, y1: north + size + aside });

  const angle = own.map((u, f) => PI * (TURN_SHARE * turning(x[f], y[f]) + OWN_SHARE * u));
  const cos = angle.map((t) => dmath.cos(t));
  const sin = angle.map((t) => dmath.sin(t));
  // A point is up to 1.21 squares from its own square's furlong and at least 1.15 from one two squares off: two each way are read.
  const at = (px: number, py: number): number => {
    const ci = squareOf(px, size) - i0;
    const cj = squareOf(py, size) - j0;
    let best = -1;
    let least = Infinity;
    for (let j = Math.max(0, cj - 2); j <= Math.min(rows - 1, cj + 2); j += 1) {
      for (let i = Math.max(0, ci - 2); i <= Math.min(cols - 1, ci + 2); i += 1) {
        const f = j * cols + i;
        const d2 = (x[f] - px) * (x[f] - px) + (y[f] - py) * (y[f] - py);
        if (d2 < least) {
          least = d2;
          best = f;
        }
      }
    }
    return best;
  };
  const ground = (px: number, py: number): number => dmath.exp(2 * vary * quality(px + aside, py + aside));
  const factor: LandFactor = (a, b) => {
    const mx = (a.x + b.x) * 0.5;
    const my = (a.y + b.y) * 0.5;
    const f = at(mx, my);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const off = cos[f] * dy - sin[f] * dx;
    return (1 + across * quot(off * off, dx * dx + dy * dy, 'area', 'the grain')) * ground(mx, my);
  };
  return { furlongs: { x, y, cos, sin, at }, ground, factor };
}
