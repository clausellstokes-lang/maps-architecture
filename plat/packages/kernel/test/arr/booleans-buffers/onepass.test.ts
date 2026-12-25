// M0-a-08's one region engine, `cutRegion` (arr/onePass.ts; §3.7 *Decision*; hardening rounds S6 and S7), called directly
// (regions.test.ts holds that every operation reads it, and what it does where one of its own checks fails). The checks
// here are written from the definitions, never with the module's own functions:
//  - a crossing is the exact quotient of integers (BigInt), rounded to the nearest integer, a half away from zero;
//  - a segment meets a cell where some point of it rounds to the cell's centre: one interval of its parameter per axis,
//    each end open or closed as `snap` rounds there, on exact fractions;
//  - a region is what the operands' own winding sums say at every point farther than 1 cm from every input edge, and its
//    rings are simple, meet at vertices only, share no edge, and every hole lies inside an outer ring.
// Then the cases worked by hand, the order of the input that no result may read, k = 1, 2 and 5 operands, several
// readers in one call, and the two rules for a straight-through vertex.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { booleans, type Ring } from '../../../src/arr/index.js';
import { cutRegion, meetsCell, piecesCross, roundedCrossing, type StraightRule, type WindingReader } from '../../../src/arr/onePass.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { area2Exact, distToSegment, pt, R, rect, regionProblems, TIMEOUT } from './support.js';

const EDGE = 8_388_607; // the lattice's last coordinate, 2²³ − 1

/** One reader's region, unwrapped. */
function region(operands: readonly (readonly (readonly LatticePoint[])[])[], keep: WindingReader, straight?: StraightRule): Ring[] {
  const r = cutRegion(operands, [keep], straight);
  if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
  return r.value[0];
}

const either: WindingReader = (w) => Array.from(w).some((x) => x !== 0);
const both: WindingReader = (w) => Array.from(w).every((x) => x !== 0);
const first: WindingReader = (w) => w[0] !== 0;
const less: WindingReader = (w) => w[0] !== 0 && w[1] === 0;

/** Twice the signed area of a ring set, exact. */
const area2 = (rs: readonly Ring[]): bigint => rs.reduce((s, r) => s + area2Exact(r), 0n);

// ── a crossing's rounding ──

/** The nearest integer to n ÷ d (d > 0), a half away from zero, in BigInt. */
function nearest(n: bigint, d: bigint): bigint {
  const m = n < 0n ? -n : n;
  const q = (2n * m + d) / (2n * d);
  return n < 0n ? -q : q;
}

/** The proper crossing of a–b and c–d by Cramer's rule on BigInt, rounded; null where there is none. */
function crossingByDefinition(a: LatticePoint, b: LatticePoint, c: LatticePoint, d: LatticePoint): [number, number] | null {
  const B = (v: number): bigint => BigInt(v);
  const [rx, ry, sx, sy] = [B(b.x) - B(a.x), B(b.y) - B(a.y), B(d.x) - B(c.x), B(d.y) - B(c.y)];
  let den = rx * sy - ry * sx;
  if (den === 0n) return null;
  let t = (B(c.x) - B(a.x)) * sy - (B(c.y) - B(a.y)) * sx;
  let u = (B(c.x) - B(a.x)) * ry - (B(c.y) - B(a.y)) * rx;
  if (den < 0n) [den, t, u] = [-den, -t, -u];
  if (!(t > 0n && t < den && u > 0n && u < den)) return null;
  return [Number(nearest(B(a.x) * den + t * rx, den)), Number(nearest(B(a.y) * den + t * ry, den))];
}

const crossing = (a: LatticePoint, b: LatticePoint, c: LatticePoint, d: LatticePoint): [number, number] | null => {
  const q = roundedCrossing(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y);
  return q === null ? null : [q.x, q.y];
};

describe('a crossing is rounded once, to its nearest lattice point, a half away from zero (§3.2 (1))', () => {
  it('an exact half goes away from zero on either side of it, and mirrors through the origin', () => {
    expect(crossing(pt(0, 0), pt(1, 1), pt(0, 1), pt(1, 0))).toEqual([1, 1]);
    expect(crossing(pt(0, 0), pt(-1, -1), pt(0, -1), pt(-1, 0))).toEqual([-1, -1]);
    expect(crossing(pt(-1, 4), pt(0, 5), pt(-1, 5), pt(0, 4))).toEqual([-1, 5]);
  });

  it('a half that doubles misround: (0, 0)–(98, 49) at x = 1 stands at ½, and 1 ÷ 98 × 49 in doubles stands below it', () => {
    expect((8 / 784) * 49).toBeLessThan(0.5); // the quotient by a vertical of 8 cm: doubles alone round it to 0
    expect(crossing(pt(0, 0), pt(98, 49), pt(1, -3), pt(1, 5))).toEqual([1, 1]);
    expect(crossing(pt(0, 0), pt(-98, -49), pt(-1, 3), pt(-1, -5))).toEqual([-1, -1]);
    // −3½, which `Math.round` takes towards +∞: (0, 5)–(−8, −8) and (−12, −9)–(4, 4)
    expect(crossing(pt(-8, -8), pt(0, 5), pt(4, 4), pt(-12, -9))).toEqual([-5, -4]);
    expect(crossingByDefinition(pt(-8, -8), pt(0, 5), pt(4, 4), pt(-12, -9))).toEqual([-5, -4]);
  });

  it('equals the exact quotient at every size up to the lattice’s edge, whichever segment comes first and whichever way each runs', () => {
    const at = (m: number): fc.Arbitrary<LatticePoint> => fc.record({ x: fc.integer({ min: -m, max: m }), y: fc.integer({ min: -m, max: m }) }).map((p) => pt(p.x, p.y));
    let met = 0;
    for (const m of [4, 12, 300, 65_536, EDGE]) {
      fc.assert(
        fc.property(at(m), at(m), at(m), at(m), (a, b, c, d) => {
          const want = crossingByDefinition(a, b, c, d);
          if (want !== null) met += 1;
          for (const got of [crossing(a, b, c, d), crossing(b, a, c, d), crossing(c, d, a, b), crossing(d, c, b, a)]) expect(got).toEqual(want);
        }),
        { numRuns: 2_000 },
      );
    }
    expect(met).toBeGreaterThan(1_000);
  });
});

// ── a segment and a cell ──

/** A fraction n ÷ d, d > 0, and whether the interval it ends holds it. */
interface End {
  n: bigint;
  d: bigint;
  closed: boolean;
}

/** Does some point of the closed segment a–b round to h (`snap`: c > 0 owns c − ½, c < 0 owns c + ½, 0 neither)? */
function meetsByDefinition(a: LatticePoint, b: LatticePoint, h: LatticePoint): boolean {
  let lo: End = { n: 0n, d: 1n, closed: true };
  let hi: End = { n: 1n, d: 1n, closed: true };
  for (const [p, q, c] of [[a.x, b.x, h.x], [a.y, b.y, h.y]]) {
    // c − ½ ≤ p + t (q − p) ≤ c + ½, an end that is not owned strict; doubled: 2c − 1 − 2p ≤ 2t(q − p) ≤ 2c + 1 − 2p
    const low = BigInt(2 * c - 1 - 2 * p);
    const high = BigInt(2 * c + 1 - 2 * p);
    const step = BigInt(2 * (q - p));
    const [ownsLow, ownsHigh] = [c > 0, c < 0];
    if (step === 0n) {
      if (low > 0n || high < 0n || (low === 0n && !ownsLow) || (high === 0n && !ownsHigh)) return false;
      continue;
    }
    const s = step < 0n ? -step : step;
    const from: End = step > 0n ? { n: low, d: s, closed: ownsLow } : { n: -high, d: s, closed: ownsHigh };
    const to: End = step > 0n ? { n: high, d: s, closed: ownsHigh } : { n: -low, d: s, closed: ownsLow };
    const cf = from.n * lo.d - lo.n * from.d;
    if (cf > 0n || (cf === 0n && !from.closed)) lo = from;
    const ct = to.n * hi.d - hi.n * to.d;
    if (ct < 0n || (ct === 0n && !to.closed)) hi = to;
  }
  const c = lo.n * hi.d - hi.n * lo.d;
  return c < 0n || (c === 0n && lo.closed && hi.closed);
}

describe('a segment meets the cell of the points that round to its centre', () => {
  it('every segment and every centre of a 7 × 7 box: the exact fractions’ answer, corners and their owners among them', () => {
    let corners = 0;
    for (let ax = -3; ax <= 3; ax += 1) {
      for (let ay = -3; ay <= 3; ay += 1) {
        for (let bx = -3; bx <= 3; bx += 1) {
          for (let by = -3; by <= 3; by += 1) {
            for (let hx = Math.min(ax, bx); hx <= Math.max(ax, bx); hx += 1) {
              for (let hy = Math.min(ay, by); hy <= Math.max(ay, by); hy += 1) {
                const want = meetsByDefinition(pt(ax, ay), pt(bx, by), pt(hx, hy));
                if (meetsCell(ax, ay, bx, by, hx, hy) !== want) throw new Error(`(${String(ax)}, ${String(ay)})–(${String(bx)}, ${String(by)}) and (${String(hx)}, ${String(hy)}): expected ${String(want)}`);
                const s = 2 * ((bx - ax) * (hy - ay) - (by - ay) * (hx - ax));
                if (s !== 0 && Math.abs(s) === Math.abs(bx - ax) + Math.abs(by - ay)) corners += 1;
              }
            }
          }
        }
      }
    }
    expect(corners).toBeGreaterThan(100);
    // the diagonal through (½, ½) and (−½, −½) touches the corner of the cells beside it: (1, 0)'s owns no high side in y
    expect(meetsCell(0, 1, 1, 0, 1, 1)).toBe(true);
    expect(meetsCell(0, 1, 1, 0, 0, 0)).toBe(false);
    expect(meetsCell(0, -1, -1, 0, -1, -1)).toBe(true);
  });

  it('long segments up to the lattice’s edge: the exact fractions’ answer at centres beside the line', () => {
    const c = fc.integer({ min: -EDGE, max: EDGE });
    let met = 0;
    fc.assert(
      fc.property(c, c, c, c, fc.double({ min: 0, max: 1, noNaN: true }), fc.integer({ min: -1, max: 1 }), (ax, ay, bx, by, t, off) => {
        const h = pt(Math.round(ax + t * (bx - ax)), Math.round(ay + t * (by - ay)) + off);
        if (h.y < Math.min(ay, by) || h.y > Math.max(ay, by)) return;
        const want = meetsByDefinition(pt(ax, ay), pt(bx, by), h);
        if (want) met += 1;
        expect(meetsCell(ax, ay, bx, by, h.x, h.y)).toBe(want);
      }),
      { numRuns: 5_000 },
    );
    expect(met).toBeGreaterThan(500);
  });
});

// ── the hand cases ──

describe('the exact pass on cases worked by hand', () => {
  it('two crossings in one cell: a sliver’s two sides cross an edge a quarter of a centimetre apart', () => {
    // the sliver (500, −300) (501, −300) (500, 100) crosses y = 0 at x = 500 and x = 500¼: one hot cell, (500, 0); what
    // it has above the edge is narrower than the cell and closes to a line
    const a = R([0, 0], [1000, 0], [1000, 500]);
    const b = R([500, -300], [501, -300], [500, 100]);
    expect(region([[a], [b]], both)).toEqual([]);
    const below = R([500, -300], [501, -300], [500, 0]);
    // the two faces of the union touch at (500, 0), so it is a vertex of both
    expect(region([[a], [b]], either)).toEqual([below, R([0, 0], [500, 0], [1000, 0], [1000, 500])]);
    expect(region([[b], [a]], less)).toEqual([below]);
  });

  it('a crossing on a half that doubles misround: the union ends at (−5, −4)', () => {
    const r = booleans('union', [R([0, 5], [4, 6], [-8, -8])], [R([-12, -9], [-7, -7], [4, 4])], 'nonzero');
    expect(r).toEqual({ ok: true, value: [R([-12, -9], [-8, -8], [-8, -7], [-7, -7], [4, 4], [-2, -1], [4, 6], [0, 5], [-5, -4])], warnings: [] });
  });

  it('the crossing at (1, ½) stands at (1, 1) in every region cut there, never at (1, 0)', () => {
    const above = R([0, 0], [98, 49], [0, 49]);
    const steep = R([0, -7], [2, 8], [-50, 20]);
    expect(region([[above], [steep]], both)).toEqual([R([0, 0], [1, 1], [2, 8], [0, 8])]);
    expect(region([[above], [steep]], less)).toEqual([R([1, 1], [98, 49], [0, 49], [0, 8], [2, 8])]);
    expect(region([[above], [steep]], either)).toEqual([R([0, -7], [1, 1], [98, 49], [0, 49], [0, 8], [-50, 20])]);
  });

  it('a segment through a third’s vertex: an edge that passes a third of a centimetre from it bends to it', () => {
    // (0, 0)–(300, 100) stands at y = 50⅓ over x = 151
    const a = R([0, 0], [300, 100], [0, 100]);
    const b = R([151, 50], [200, 0], [300, 0]);
    expect(region([[a], [b]], either)).toEqual([R([0, 0], [151, 50], [300, 100], [0, 100]), R([200, 0], [300, 0], [151, 50])]);
    expect(region([[a], [b]], both)).toEqual([]);
  });

  it('collinear overlaps: a side shared in part is no edge of the union, and its ends are vertices only where the outline turns', () => {
    const a = rect(0, 0, 100, 50);
    const b = rect(40, 50, 160, 100);
    expect(region([[a], [b]], either)).toEqual([R([0, 0], [100, 0], [100, 50], [160, 50], [160, 100], [40, 100], [40, 50], [0, 50])]);
    // one side laid over a longer one, and two copies of one ring
    expect(region([[rect(0, 0, 100, 50)], [rect(20, 0, 60, 50)]], less)).toEqual([rect(0, 0, 20, 50), rect(60, 0, 100, 50)]);
    expect(region([[a], [a]], both)).toEqual([a]);
    expect(region([[a], [a]], less)).toEqual([]);
  });

  it('an operand run out and back adds nothing: an antenna, a ring of two points, a ring and its reverse', () => {
    const spur = R([0, 0], [100, 0], [100, 100], [50, 100], [50, 200], [50, 100], [0, 100]);
    expect(region([[spur]], first)).toEqual([rect(0, 0, 100, 100)]);
    expect(region([[R([0, 0], [500, 300])]], first)).toEqual([]);
    expect(region([[rect(0, 0, 100, 100), rect(0, 0, 100, 100).reverse()]], first)).toEqual([]);
    // a spur across another operand still cuts nothing out of it
    expect(region([[rect(0, 0, 100, 100)], [R([-50, 30], [150, 60])]], first)).toEqual([rect(0, 0, 100, 100)]);
  });

  it('a neck narrower than a cell closes to a point: two faces that touch there', () => {
    // b's corner (100, 40) stands 0.4 cm inside a's side (100, 0)–(101, 100): the exact union joins the two through it
    const a = R([0, 0], [100, 0], [101, 100], [0, 100]);
    const b = R([100, 40], [200, 0], [200, 80]);
    expect(region([[a], [b]], either)).toEqual([R([0, 0], [100, 0], [100, 40], [101, 100], [0, 100]), R([200, 0], [200, 80], [100, 40])]);
  });

  it('coordinates at the lattice’s edge: two triangles over the whole lattice, every vertex the exact one', () => {
    const a = R([-EDGE, -EDGE], [EDGE, EDGE - 1], [-EDGE, EDGE]);
    const b = R([EDGE, -EDGE], [EDGE, EDGE], [-EDGE, -EDGE + 2]);
    const q = crossingByDefinition(a[0], a[1], b[2], b[0]) as [number, number];
    const p = crossingByDefinition(a[1], a[2], b[1], b[2]) as [number, number];
    expect(region([[a], [b]], either)).toEqual([R([-EDGE, -EDGE], q, [EDGE, -EDGE], [EDGE, EDGE], p, [-EDGE, EDGE])]);
    const meet = region([[a], [b]], both);
    expect(meet).toHaveLength(1);
    expect(regionProblems(meet)).toEqual([]);
    expect(cutRegion([[R([0, 0], [EDGE + 1, 0], [0, 5])]], [first])).toMatchObject({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'x' });
    expect(cutRegion([[a], [R([0, 0], [5, Number.NaN], [0, 5])]], [first])).toMatchObject({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'y' });
  });

  it('an empty region: an empty set here, E_DEGENERATE empty through the callers, with no warning', () => {
    expect(cutRegion([], [first])).toEqual({ ok: true, value: [[]], warnings: [] });
    expect(cutRegion([[], []], [either, both])).toEqual({ ok: true, value: [[], []], warnings: [] });
    const r = booleans('intersection', [rect(0, 0, 100, 100)], [rect(200, 0, 300, 100)], 'nonzero');
    expect(r).toEqual({ ok: false, code: 'E_DEGENERATE', detail: 'empty', warnings: [] });
  });

  it('a hole, a face inside it and one beside: each part’s winding is read past the parts to its left', () => {
    const rings = [rect(0, 0, 1000, 1000), rect(100, 100, 900, 900).reverse(), rect(200, 200, 800, 800), rect(300, 300, 700, 700).reverse(), rect(2000, 0, 3000, 1000)];
    expect(region([rings], first)).toEqual([rings[0], R([100, 100], [100, 900], [900, 900], [900, 100]), rings[2], R([300, 300], [300, 700], [700, 700], [700, 300]), rings[4]].sort((p, q) => p[0].y - q[0].y || p[0].x - q[0].x));
    // wound alike, the nested rings count 1, 2, 3 and 4
    const nested = [rect(0, 0, 1000, 1000), rect(100, 100, 900, 900), rect(200, 200, 800, 800), rect(300, 300, 700, 700)];
    expect(region([nested], (w) => w[0] === 3)).toEqual([rect(200, 200, 800, 800), R([300, 300], [300, 700], [700, 700], [700, 300])]);
  });
});

// ── the check on the pieces ──

describe('piecesCross: no two rounded pieces cross, checked before any walk (hardening round S7; R-14)', () => {
  /** The cut of the segments as given: vertices by x and then y, each piece from its lower vertex, the pieces by their ends. */
  function planted(...segs: [number, number, number, number][]): Parameters<typeof piecesCross>[0] {
    const at = [...new Set(segs.flatMap(([a, b, c, d]) => [`${String(a)},${String(b)}`, `${String(c)},${String(d)}`]))].map((t) => t.split(',').map(Number)).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const id = (x: number, y: number): number => at.findIndex((p) => p[0] === x && p[1] === y);
    const pieces = segs.map(([a, b, c, d]) => [id(a, b), id(c, d)].sort((p, q) => p - q)).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return { x: Float64Array.from(at, (p) => p[0]), y: Float64Array.from(at, (p) => p[1]), from: Int32Array.from(pieces, (p) => p[0]), to: Int32Array.from(pieces, (p) => p[1]) };
  }

  it('a crossing inside both is one, whichever way each runs, a vertical piece among them; it stands wherever the sweep meets it', () => {
    expect(piecesCross(planted([0, 0, 10, 10], [0, 10, 10, 0]))).toBe(true);
    expect(piecesCross(planted([5, -5, 5, 5], [0, 0, 10, 1]))).toBe(true);
    // one cell apart: the pieces cross between the lattice points
    expect(piecesCross(planted([0, 0, 1, 1], [0, 1, 1, 0]))).toBe(true);
    // the crossing pair stands apart in the order: the first piece is long, others begin and end between
    expect(piecesCross(planted([0, 0, 1000, 0], [10, 5, 20, 5], [30, -9, 40, -2], [500, 3, 600, 9], [990, 1, 995, -1]))).toBe(true);
  });

  it('a touch, a shared end, a piece along another’s line and one beside it are none', () => {
    expect(piecesCross(planted([0, 0, 10, 10], [5, 5, 9, 0]))).toBe(false); // an end on the other's inside
    expect(piecesCross(planted([5, 0, 5, 10], [5, 5, 9, 5]))).toBe(false); // the same on a vertical
    expect(piecesCross(planted([0, 0, 10, 10], [0, 0, 10, 0], [10, 0, 10, 10]))).toBe(false); // a triangle's corners
    expect(piecesCross(planted([0, 0, 10, 0], [4, 0, 20, 0]))).toBe(false); // along one line
    expect(piecesCross(planted([0, 0, 10, 0], [0, 1, 10, 1], [0, 2, 10, 3]))).toBe(false);
    expect(piecesCross(planted())).toBe(false);
  });

  it('agrees with every pair tried in turn, on random pieces', () => {
    const seg = fc.tuple(fc.integer({ min: -9, max: 9 }), fc.integer({ min: -9, max: 9 }), fc.integer({ min: -9, max: 9 }), fc.integer({ min: -9, max: 9 })).filter(([a, b, c, d]) => a !== c || b !== d);
    let [crossed, clean] = [0, 0];
    fc.assert(
      fc.property(fc.array(seg, { minLength: 1, maxLength: 5 }), (segs) => {
        const want = segs.some(([a, b, c, d], i) => segs.slice(i + 1).some(([e, f, g, h]) => crossingByDefinition(pt(a, b), pt(c, d), pt(e, f), pt(g, h)) !== null));
        if (want) crossed += 1;
        else clean += 1;
        expect(piecesCross(planted(...segs))).toBe(want);
      }),
      { numRuns: 2_000 },
    );
    expect(Math.min(crossed, clean)).toBeGreaterThan(100);
  });
});

// ── the rules, the readers, the order ──

const point = (m: number): fc.Arbitrary<LatticePoint> => fc.record({ x: fc.integer({ min: -m, max: m }), y: fc.integer({ min: -m, max: m }) }).map((p) => pt(p.x, p.y));
/** A ring of 2 to 7 points anywhere in the box: it may cross itself, run back on itself or repeat a point. */
const ringIn = (m: number): fc.Arbitrary<LatticePoint[]> => fc.array(point(m), { minLength: 2, maxLength: 7 });
const operandIn = (m: number): fc.Arbitrary<LatticePoint[][]> => fc.array(ringIn(m), { minLength: 1, maxLength: 2 });
/** Box sizes from a few cells — every crossing beside another — to a town's. */
const SIZES = [6, 25, 400, 30_000];

/** The winding number of the ring about q, by the crossings of the ray to +x (q on no edge). */
function windingAt(ring: readonly LatticePoint[], q: { x: number; y: number }): number {
  let w = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const side = (b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x);
    if (a.y <= q.y && b.y > q.y && side > 0) w += 1;
    else if (b.y <= q.y && a.y > q.y && side < 0) w -= 1;
  }
  return w;
}

/** Is q farther than 1 cm from every edge of the rings? */
const clear = (rings: readonly (readonly LatticePoint[])[], q: LatticePoint): boolean =>
  rings.every((r) => r.every((a, i) => distToSegment(q.x, q.y, a, r[(i + 1) % r.length]) > 1));

describe('the region is what the operands’ own winding numbers say, and its rings are valid', () => {
  const OPS: Record<string, (a: boolean, b: boolean) => boolean> = { union: (a, b) => a || b, intersection: (a, b) => a && b, difference: (a, b) => a && !b, xor: (a, b) => a !== b };
  it('over random operands, every operation and both fill rules', { timeout: TIMEOUT }, () => {
    let checked = 0;
    for (const m of SIZES) {
      fc.assert(
        fc.property(operandIn(m), operandIn(m), fc.array(point(m), { minLength: 12, maxLength: 12 }), (a, b, qs) => {
          const points = qs.filter((q) => clear([...a, ...b], q));
          for (const fill of ['nonzero', 'evenodd'] as const) {
            const inside = (w: number): boolean => (fill === 'nonzero' ? w !== 0 : w % 2 !== 0);
            for (const [op, says] of Object.entries(OPS)) {
              const r = booleans(op as 'union', a, b, fill);
              const rings = r.ok ? r.value : [];
              if (!r.ok) expect(r).toEqual({ ok: false, code: 'E_DEGENERATE', detail: 'empty', warnings: [] });
              else expect(r.warnings).toEqual([]);
              expect(regionProblems(rings), `${op} ${fill}`).toEqual([]);
              for (const q of points) {
                const wa = a.reduce((s, x) => s + windingAt(x, q), 0);
                const wb = b.reduce((s, x) => s + windingAt(x, q), 0);
                expect(rings.reduce((s, x) => s + windingAt(x, q), 0), `${op} ${fill} at (${String(q.x)}, ${String(q.y)})`).toBe(says(inside(wa), inside(wb)) ? 1 : 0);
                checked += 1;
              }
            }
          }
        }),
        { numRuns: 300 },
      );
    }
    expect(checked).toBeGreaterThan(10_000);
  });
});

describe('the operands’ order: rings permuted or started elsewhere give the same bytes', () => {
  it('over random operands at every size', () => {
    for (const m of SIZES) {
      fc.assert(
        fc.property(fc.array(ringIn(m), { minLength: 2, maxLength: 4 }), operandIn(m), fc.nat(), fc.nat(), (a, b, turn, start) => {
          const moved = (rs: readonly LatticePoint[][]): LatticePoint[][] => {
            const k = turn % rs.length;
            return [...rs.slice(k), ...rs.slice(0, k)].reverse().map((r) => {
              const s = start % r.length;
              return [...r.slice(s), ...r.slice(0, s)];
            });
          };
          const keeps = [either, both, less, (w: ArrayLike<number>) => (w[0] & 1) !== 0];
          expect(cutRegion([moved(a), moved(b)], keeps)).toEqual(cutRegion([a, b], keeps));
        }),
        { numRuns: 200 },
      );
    }
  });
});

describe('one operand, two, five; one reader, several', () => {
  it('several readers in one call get what one call each gives, at k = 1, 2 and 5, under both rules', () => {
    for (const k of [1, 2, 5]) {
      fc.assert(
        fc.property(fc.constantFrom(...SIZES).chain((m) => fc.array(operandIn(m), { minLength: k, maxLength: k })), fc.constantFrom<StraightRule>('boundary', 'thirdEdge'), (ops, rule) => {
          const readers: WindingReader[] = [either, both, ...ops.map((_, j): WindingReader => (w) => w[j] !== 0)];
          const all = cutRegion(ops, readers, rule);
          expect(all.ok).toBe(true);
          if (!all.ok) return;
          expect(all.value).toEqual(readers.map((keep) => region(ops, keep, rule)));
          for (const rs of all.value) expect(regionProblems(rs)).toEqual([]);
        }),
        { numRuns: 100 },
      );
    }
  });

  it('five rings read as tiles — each side the first ring’s that holds it — add up to their union exactly, and each reader is given its operand', () => {
    fc.assert(
      fc.property(fc.constantFrom(25, 400, 30_000).chain((m) => fc.array(ringIn(m), { minLength: 5, maxLength: 5 })), (rings) => {
        const ops = rings.map((r) => [r]);
        const tiles = ops.map((_, i): WindingReader => (w) => w[i] !== 0 && ops.slice(0, i).every((_r, j) => w[j] === 0));
        const r = cutRegion(ops, [either, ...tiles], 'thirdEdge');
        expect(r.ok).toBe(true);
        if (!r.ok) return;
        expect(r.value.slice(1).reduce((s, t) => s + area2(t), 0n)).toBe(area2(r.value[0]));
      }),
      { numRuns: 200 },
    );
    // by hand: five squares in a row, the third asked for alone
    const row = [0, 1, 2, 3, 4].map((i) => [rect(1000 * i, 0, 1000 * i + 500, 500)]);
    for (let i = 0; i < 5; i += 1) expect(region(row, (w) => w[i] !== 0)).toEqual(row[i]);
  });
});

describe('which straight-through vertices stay (C-0206 (1), C-0212)', () => {
  const a = rect(0, 0, 100, 100);
  const b = rect(100, 25, 200, 75);
  const tileA: WindingReader = (w) => w[0] !== 0;
  const tileB: WindingReader = (w) => w[1] !== 0 && w[0] === 0;

  it('thirdEdge keeps the ends of a neighbour’s side, so the two share it vertex for vertex; boundary drops them', () => {
    const sides = cutRegion([[a], [b]], [tileA, tileB], 'thirdEdge');
    expect(sides).toEqual({ ok: true, value: [[R([0, 0], [100, 0], [100, 25], [100, 75], [100, 100], [0, 100])], [b]], warnings: [] });
    expect(cutRegion([[a], [b]], [tileA, tileB], 'boundary')).toEqual({ ok: true, value: [[a], [b]], warnings: [] });
    expect(cutRegion([[a], [b]], [tileA, tileB])).toEqual(cutRegion([[a], [b]], [tileA, tileB], 'boundary'));
  });

  it('boundary keeps a vertex where the kept boundary meets itself: a hole touching its outline inside an edge', () => {
    const hole = R([100, 50], [60, 80], [60, 20]);
    expect(region([[a], [hole]], less)).toEqual([R([0, 0], [100, 0], [100, 50], [100, 100], [0, 100]), R([60, 20], [60, 80], [100, 50])]);
  });
});
