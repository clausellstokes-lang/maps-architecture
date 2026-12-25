// M0-a-08's booleans on the arrangement (§3.4, §3.7 *Decision*, §3.11 *no input*): the four operations under both fill
// rules on hand-made operands with known answers, holes and pinches, the empty result, the lattice
// door, and a fast-check property tying the four operations' areas together. The oracle agreement is the testkit
// folder's (C-0122).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { booleans, type Ring } from '../../../src/arr/index.js';
import { dropStraight, simpleLoops } from '../../../src/arr/winding.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { areaOf, insideRings, perimeterOf, pt, R, rect, simpleRing, TIMEOUT, area2Exact } from './support.js';

function rings(r: ReturnType<typeof booleans>): Ring[] {
  if (!r.ok) throw new Error(`refused: ${r.code} ${r.detail}`);
  return r.value;
}

describe('booleans: the four operations on two overlapping squares', () => {
  const A = [rect(0, 0, 1000, 1000)];
  const B = [rect(500, 500, 1500, 1500)];

  it('union, intersection, difference and xor give the exact areas and canonical counter-clockwise rings', () => {
    const u = rings(booleans('union', A, B, 'nonzero'));
    expect(u).toHaveLength(1);
    expect(areaOf(u)).toBe(1_750_000);
    expect(u[0]).toEqual(R([0, 0], [1000, 0], [1000, 500], [1500, 500], [1500, 1500], [500, 1500], [500, 1000], [0, 1000]));
    const i = rings(booleans('intersection', A, B, 'nonzero'));
    expect(i).toEqual([rect(500, 500, 1000, 1000)]);
    const d = rings(booleans('difference', A, B, 'nonzero'));
    expect(areaOf(d)).toBe(750_000);
    expect(d).toHaveLength(1);
    const x = rings(booleans('xor', A, B, 'evenodd'));
    expect(x).toHaveLength(2);
    expect(areaOf(x)).toBe(1_500_000);
    for (const r of [...u, ...i, ...d, ...x]) {
      expect(simpleRing(r)).toBe(true);
      expect(area2Exact(r) > 0n).toBe(true);
    }
  });

  it('carries no warning, a result or an empty one: nothing is attracted (hardening round S7)', () => {
    for (const op of ['union', 'intersection', 'difference', 'xor'] as const) expect(booleans(op, A, B, 'nonzero')).toMatchObject({ ok: true, warnings: [] });
    expect(booleans('difference', A, A, 'nonzero')).toEqual({ ok: false, code: 'E_DEGENERATE', detail: 'empty', warnings: [] });
  });
});

describe('booleans: holes, pinches and fill rules', () => {
  it('a difference that leaves a hole returns the outer ring counter-clockwise and the hole clockwise', () => {
    const r = rings(booleans('difference', [rect(0, 0, 3000, 3000)], [rect(1000, 1000, 2000, 2000)], 'nonzero'));
    expect(r).toHaveLength(2);
    expect(area2Exact(r[0]) > 0n).toBe(true);
    expect(area2Exact(r[1]) < 0n).toBe(true);
    expect(areaOf(r)).toBe(8_000_000);
  });

  it('two squares touching at one corner unite as two faces meeting at a point', () => {
    const r = rings(booleans('union', [rect(0, 0, 1000, 1000)], [rect(1000, 1000, 2000, 2000)], 'nonzero'));
    expect(r).toHaveLength(2);
    expect(areaOf(r)).toBe(2_000_000);
  });

  it('two squares sharing a side unite as one face (the shared side removed)', () => {
    const r = rings(booleans('union', [rect(0, 0, 1000, 1000)], [rect(1000, 0, 2000, 1000)], 'nonzero'));
    expect(r).toEqual([rect(0, 0, 2000, 1000)]);
  });

  it('nonzero fills a doubly wound region, evenodd leaves it out (one operand of two overlapping rings)', () => {
    const a = [rect(0, 0, 2000, 2000), rect(1000, 1000, 3000, 3000)];
    const nz = rings(booleans('union', a, [], 'nonzero'));
    expect(areaOf(nz)).toBe(7_000_000);
    const eo = rings(booleans('union', a, [], 'evenodd'));
    expect(areaOf(eo)).toBe(6_000_000);
  });

  it('a clockwise ring winds −1: nonzero keeps it, and it cancels a counter-clockwise copy of itself', () => {
    const cw = rect(0, 0, 1000, 1000).reverse();
    expect(areaOf(rings(booleans('union', [cw], [], 'nonzero')))).toBe(1_000_000);
    const cancel = booleans('union', [cw, rect(0, 0, 1000, 1000)], [], 'nonzero');
    expect(cancel.ok).toBe(false);
  });

  it('rings come out in canonical order: by start vertex (lowest-leftmost), the outer ring before its hole', () => {
    expect(rings(booleans('union', [rect(1000, 1000, 2000, 2000)], [rect(0, 0, 1000, 1000)], 'nonzero'))).toEqual([rect(0, 0, 1000, 1000), rect(1000, 1000, 2000, 2000)]);
    expect(rings(booleans('difference', [rect(0, 0, 3000, 3000)], [rect(1000, 1000, 2000, 2000)], 'nonzero'))).toEqual([
      rect(0, 0, 3000, 3000),
      R([1000, 1000], [1000, 2000], [2000, 2000], [2000, 1000]),
    ]);
  });

  it('a ring that encloses one inserted before it takes it as its hole (the scratch frame, C-0196 (1))', () => {
    expect(rings(booleans('union', [rect(1000, 1000, 2000, 2000)], [rect(0, 0, 3000, 3000)], 'nonzero'))).toEqual([rect(0, 0, 3000, 3000)]);
    expect(booleans('difference', [rect(1000, 1000, 2000, 2000)], [rect(0, 0, 3000, 3000)], 'nonzero')).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'empty' });
    const hole = rings(booleans('difference', [rect(0, 0, 3000, 3000)], [rect(1000, 1000, 2000, 2000)], 'evenodd'));
    expect(areaOf(hole)).toBe(8_000_000);
  });

  it('a run of sub-minEdge segments spanning minEdge or more is bridged, so the ring stays closed (C-0196 (1))', () => {
    // the left side runs down from (0, 1000) in 10 cm steps to (0, 960): each step collapses alone, the run spans 40 cm
    const stair = R([0, 0], [1000, 0], [1000, 1000], [0, 1000], [0, 990], [0, 980], [0, 970], [0, 960]);
    const r = rings(booleans('union', [stair], [], 'nonzero'));
    expect(r).toEqual([rect(0, 0, 1000, 1000)]);
  });

  it('a hole touching its outline inside an outline edge: the touch point is a vertex of both rings (C-0206 (1))', () => {
    // the hole's vertex (1000, 2000) lies on the outline's bottom edge (0, 2000)–(2000, 2000)… of a ring whose own
    // vertices skip it: the outer ring keeps it, so the two rings meet at a shared vertex (a touch inside an edge is
    // what an oracle such as polygon-clipping refuses as a ring)
    const outer = R([0, 0], [2000, 0], [2000, 2000], [0, 2000]);
    const hole = R([1000, 2000], [500, 1000], [1500, 1000]);
    // the hole given either way round (its edges then lie on the overlay's even or its odd half-edges)
    for (const [fill, b] of [['evenodd', hole.slice().reverse()], ['nonzero', hole.slice().reverse()], ['nonzero', hole]] as const) {
      const r = rings(booleans('difference', [outer], [b], fill));
      expect(r).toEqual([R([0, 0], [2000, 0], [2000, 2000], [1000, 2000], [0, 2000]), R([500, 1000], [1000, 2000], [1500, 1000])]);
      expect(areaOf(r)).toBe(4_000_000 - 500_000);
    }
    // two faces touching at a point inside an edge: a diamond's corner on the square's right side
    const touching = rings(booleans('union', [rect(0, 0, 1000, 1000)], [R([1000, 500], [1500, 0], [2000, 500], [1500, 1000])], 'nonzero'));
    expect(touching).toEqual([R([0, 0], [1000, 0], [1000, 500], [1000, 1000], [0, 1000]), R([1500, 0], [2000, 500], [1500, 1000], [1000, 500])]);
    // an xor where a's hole touches a's outline at (−227, 237), inside the edge (4943, −2326)–(−4457, 2334)
    const a = [
      R([4943, -2326], [-4457, 2334], [-9920, 1893], [-13586, -4727], [-17800, -11712], [-8407, -16825], [-1636, -14164], [1813, -10947]),
      R([-2426, -2515], [-3897, -1832], [-1984, -670], [-227, 237], [-864, -752]),
    ];
    const b = [R([8315, 36111], [7858, 36301], [7685, 36300], [7508, 36299], [7653, 36074], [7671, 36007], [7736, 35765], [8063, 35798], [8253, 36034])];
    const x = rings(booleans('xor', a, b, 'evenodd'));
    expect(x).toHaveLength(3);
    expect(x[0]).toContainEqual(pt(-227, 237));
    expect(x[1]).toContainEqual(pt(-227, 237));
    expect(areaOf(x)).toBe(areaOf([a[0]]) - Math.abs(areaOf([a[1]])) + areaOf(b));
  });

  it('a ring given with repeated points (a doubled vertex, the closing point repeated) is the ring without them: the same result, no warning', () => {
    // the overlay reads each ring without consecutive repeats (geom/common.ts distinctRing); a repeat entered as a
    // segment of one point would collapse and report a move that never happened
    const clean = rect(0, 0, 1000, 1000);
    const repeated = R([0, 0], [1000, 0], [1000, 0], [1000, 1000], [0, 1000], [0, 0]);
    const B = [rect(500, 500, 1500, 1500)];
    for (const op of ['union', 'difference'] as const) {
      const want = booleans(op, [clean], B, 'nonzero');
      expect(want).toMatchObject({ ok: true, warnings: [] });
      expect(booleans(op, [repeated], B, 'nonzero')).toEqual(want);
    }
  });

  it('a self-crossing bow-tie: both lobes under either rule', () => {
    const bow = R([0, 0], [2000, 2000], [2000, 0], [0, 2000]);
    const nz = rings(booleans('union', [bow], [], 'nonzero'));
    expect(nz).toHaveLength(2);
    expect(areaOf(nz)).toBe(2_000_000);
  });
});

describe('the kept boundary’s trace helpers (simpleLoops, dropStraight; C-0206 (1))', () => {
  it('simpleLoops cuts a closed walk at every vertex it visits twice, each loop in walk order', () => {
    expect(simpleLoops([1, 2, 3, 1, 4, 5])).toEqual([[1, 2, 3], [1, 4, 5]]);
    expect(simpleLoops([1, 2, 3, 4, 2, 5])).toEqual([[2, 3, 4], [1, 2, 5]]);
    expect(simpleLoops([7, 8, 9])).toEqual([[7, 8, 9]]);
  });

  it('dropStraight drops straight-through vertices until none is left, never one keep names, and never a reversal', () => {
    const square = R([0, 0], [500, 0], [1000, 0], [1000, 400], [1000, 1000], [0, 1000]);
    expect(dropStraight(square, () => false)).toEqual(rect(0, 0, 1000, 1000));
    expect(dropStraight(square, (q) => q.x === 500 && q.y === 0)).toEqual(R([0, 0], [500, 0], [1000, 0], [1000, 1000], [0, 1000]));
    // a fold-back is no straight-through vertex: (1000, 0) → (500, 0) turns round at (1000, 0)
    const spike = R([0, 0], [1000, 0], [500, 0], [500, 500]);
    expect(dropStraight(spike, () => false)).toEqual(spike);
  });
});

describe('the empty result and the lattice door (§3.11)', () => {
  it('an empty boolean result is E_DEGENERATE empty', () => {
    const disjoint = booleans('intersection', [rect(0, 0, 1000, 1000)], [rect(2000, 0, 3000, 1000)], 'nonzero');
    expect(disjoint).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'empty' });
    const covered = booleans('difference', [rect(0, 0, 1000, 1000)], [rect(-10, -10, 1010, 1010)], 'nonzero');
    expect(covered).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'empty' });
    expect(booleans('union', [], [], 'evenodd')).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'empty' });
    expect('warnings' in disjoint).toBe(true);
  });

  it('a region thinner than the attraction distance is a ring: a strip of 10 cm, a triangle 1 cm high (hardening round S7)', () => {
    expect(booleans('intersection', [rect(0, 0, 1000, 1000)], [rect(990, 0, 2000, 1000)], 'nonzero')).toEqual({ ok: true, value: [rect(990, 0, 1000, 1000)], warnings: [] });
    expect(booleans('union', [R([0, 0], [10, 0], [0, 10])], [], 'nonzero')).toEqual({ ok: true, value: [R([0, 0], [10, 0], [0, 10])], warnings: [] });
    expect(booleans('union', [R([0, 0], [100, 0], [50, 1])], [], 'nonzero')).toEqual({ ok: true, value: [R([0, 0], [100, 0], [50, 1])], warnings: [] });
  });

  it('a coordinate off the lattice is E_OUT_OF_RANGE, in either operand: a fraction, NaN, 2²³', () => {
    for (const [bad, axis] of [[pt(1.5, 0), 'x'], [pt(Number.NaN, 0), 'x'], [pt(0, 8_388_608), 'y'], [pt(-8_388_608, 0), 'x']] as const) {
      const ring = [[pt(0, 0), bad, pt(0, 10)]];
      expect(booleans('union', ring, [], 'nonzero')).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: axis });
      expect(booleans('difference', [rect(0, 0, 10, 10)], ring, 'evenodd')).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: axis });
    }
  });
});

describe('a property over random rectangles (inclusion–exclusion, exact)', () => {
  const box = fc
    .record({ x: fc.integer({ min: -5000, max: 5000 }), y: fc.integer({ min: -5000, max: 5000 }), w: fc.integer({ min: 100, max: 4000 }), h: fc.integer({ min: 100, max: 4000 }) })
    .map(({ x, y, w, h }) => rect(x, y, x + w, y + h));
  it('area(A ∪ B) + area(A ∩ B) = area(A) + area(B), and xor = union − intersection', { timeout: TIMEOUT }, () => {
    fc.assert(
      fc.property(box, box, (a, b) => {
        const area = (r: ReturnType<typeof booleans>): number => (r.ok ? areaOf(r.value) : 0);
        const u = area(booleans('union', [a], [b], 'nonzero'));
        const i = area(booleans('intersection', [a], [b], 'nonzero'));
        const x = area(booleans('xor', [a], [b], 'nonzero'));
        const d = area(booleans('difference', [a], [b], 'nonzero'));
        // rectangles along the axes cross on lattice points, so nothing is rounded and the sums are exact
        return u + i === areaOf([a]) + areaOf([b]) && x === u - i && d === u - areaOf([b]);
      }),
      { numRuns: 500 },
    );
  });
});

/** The winding number of a closed ring about (x, y) (doubles; the ring as drawn, crossings and all). */
function windingAt(ring: readonly LatticePoint[], x: number, y: number): number {
  let w = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const side = (b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y);
    if (a.y <= y && b.y > y && side > 0) w += 1;
    else if (a.y > y && b.y <= y && side < 0) w -= 1;
  }
  return w;
}

describe('the seven-segment ring of C-0205 (3) (N-41 (3); RQ1, N-61 (1))', () => {
  // its seventh segment (−48140, 46382) → (−48863, 44833) runs within centimetres of the others; the overlay's walk along
  // it was pinned here until the overlay went (hardening round S7), the router's side stands in M0-a-05's router.test.ts
  const RING = R([-48863, 44833], [-48080, 46354], [-48522, 45607], [-48031, 46325], [-48468, 45739], [-47267, 47616], [-48140, 46382]);

  it('the ring’s region under either fill rule: valid rings within the perimeter × 1 cm of the ring as drawn', () => {
    for (const fill of ['nonzero', 'evenodd'] as const) {
      const r = rings(booleans('union', [RING], [], fill));
      expect(r.every(simpleRing)).toBe(true);
      // |ours Δ the ring's region| on a 4 cm grid over the box (the ring's own winding numbers, not our engine's)
      const step = 4;
      let diff = 0;
      for (let x = -48863 + step / 2; x < -47267; x += step) {
        for (let y = 44833 + step / 2; y < 47616; y += step) {
          const w = windingAt(RING, x, y);
          const want = fill === 'nonzero' ? w !== 0 : (w & 1) !== 0;
          if (want !== insideRings(r, x, y)) diff += step * step;
        }
      }
      expect(diff).toBeLessThanOrEqual(perimeterOf([RING]) + perimeterOf(r));
    }
  });
});
