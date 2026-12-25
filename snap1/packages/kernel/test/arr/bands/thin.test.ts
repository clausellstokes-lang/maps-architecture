// M0-a-09 hardening round S22, LINE 6: THE THIN MEASURE'S PINS (thin.ts; ruling (h), rulings Q16 and U-7), each at three
// rotations (0°, 17°, 45°): straight strips 2 000 cm long, 26 cm wide THIN and 27 cm wide THIN — by the residue clause: the
// erosion by 13 cm leaves a strip about 1 cm wide, which holds no disc of 1 cm radius —, 29 and 30 cm wide NOT thin; and
// round 2B's measured 26 cm sliver whose erosion leaves a lattice residue ring (measurement step 10, finding 2), THIN. No pin
// stands between 27.5 and 28.5 cm: the measure's declared tolerance.
import { describe, expect, it } from 'vitest';
import { canonicalRing, type Ring } from '../../../src/arr/winding.js';
import { differencePieces, eroded, holdsNoDisc, isThin, piecesOf, thinDifference } from './thin.js';
import { P } from './support.js';

const ROTATIONS = [0, 17, 45] as const;

/** A ring turned by `deg` about the origin and moved, on the lattice. */
function turned(pts: readonly (readonly [number, number])[], deg: number): Ring {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return canonicalRing(pts.map(([x, y]) => P(Math.round(1000 + x * c - y * s), Math.round(1000 + x * s + y * c))));
}

/** The measured sliver (measurement step 10, finding 2): its erosion by 13 cm leaves a ring under 1 cm wide. */
const SLIVER = [[1180, 2183], [1226, 2215], [2184, 3988], [2185, 4000], [2161, 4000]] as const;

/** A straight strip 2 000 cm long. */
const strip = (w: number, deg: number): Ring => turned([[0, 0], [2000, 0], [2000, w], [0, w]], deg);

describe('LINE 6: the thin measure', () => {
  for (const deg of ROTATIONS) {
    it(`strips 26 and 27 cm wide are thin, 29 and 30 cm are not (${String(deg)}°)`, () => {
      expect([26, 27, 29, 30].map((w) => isThin([strip(w, deg)]))).toEqual([true, true, false, false]);
      // 27 cm by the residue clause: the erosion leaves something
      expect(eroded([strip(27, deg)]).length).toBeGreaterThan(0);
    });

    it(`a sliver about 26 cm wide whose erosion leaves a lattice residue ring is thin (${String(deg)}°)`, () => {
      const at = SLIVER.map(([x, y]) => [x - 1680, y - 3090] as const);
      const sliver = turned(at, deg);
      const left = eroded([sliver]);
      if (deg === 0) expect(left.length, 'the residue ring').toBeGreaterThan(0);
      expect(piecesOf(left).every((q) => holdsNoDisc(q))).toBe(true);
      expect(isThin([sliver])).toBe(true);
    });
  }

  it('the residue is judged itself, never by a second buffer: a residue √5 cm wide holds a disc of 1 cm radius, though its own erosion by 1 cm leaves nothing on the lattice', () => {
    // what the erosion leaves of a 27 cm strip turned by 38°
    const left = canonicalRing([P(1002, 1018), P(2558, 2233), P(2557, 2235), P(1001, 1019)]);
    expect(eroded([left], 1)).toEqual([]);
    expect(holdsNoDisc([left])).toBe(false);
    // and so the measure itself judges that strip (27.8 cm wide once on the lattice: inside the declared tolerance, so this
    // pins which residue test is asked, not a width)
    const strip = canonicalRing([P(1000, 1000), P(2576, 2231), P(2559, 2253), P(983, 1021)]);
    expect(eroded([strip])).toEqual([left]);
    expect(isThin([strip])).toBe(false);
  });

  it('a square 60 cm wide, and a 60 cm ring round a hole, are not thin; a frame 20 cm wide round a hole is', () => {
    const sq = (a: number, b: number, hole = false): Ring => {
      const r = [P(a, a), P(b, a), P(b, b), P(a, b)];
      return canonicalRing(hole ? r.reverse() : r);
    };
    expect(isThin([sq(0, 60)])).toBe(false);
    expect(isThin([sq(0, 1000), sq(60, 940, true)])).toBe(false);
    expect(isThin([sq(0, 1000), sq(20, 980, true)])).toBe(true);
  });

  it('the two-way difference: a region against itself has no piece; against itself moved 20 cm its pieces are thin, 40 cm thick', () => {
    const at = (d: number): Ring[] => [canonicalRing([P(d, 0), P(2000 + d, 0), P(2000 + d, 1500), P(d, 1500)])];
    expect(differencePieces(at(0), at(0))).toEqual([]);
    expect(thinDifference(at(0), at(20))).toEqual({ pieces: 2, thick: [] });
    expect(thinDifference(at(0), at(40)).thick.length).toBe(2);
    expect(thinDifference(at(0), []).thick.length).toBe(1);
  });
});
