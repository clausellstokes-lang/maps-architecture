// The early ways out of siting's `insideRing` and `segmentsMeet` (M0-c-01; src/siting/geom.ts): a side wholly above or
// below the point, and two segments whose boxes lie apart, are answered before any orientation is taken. The oracles are
// the same two tests without the early ways out; both forms give the whole truth table of a 5 by 5 lattice, which holds
// every touch, overlap, degenerate segment, and point on, level with and beside a side.
import { orient2d } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { insideRing, segmentsMeet, type XY } from '../../src/siting/geom.js';

/** Even–odd containment with every side read. */
function insideRingOracle(ring: readonly XY[], q: XY, onRing = false): boolean {
  let inside = false;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[i + 1 === ring.length ? 0 : i + 1];
    const o = orient2d(a.x, a.y, b.x, b.y, q.x, q.y);
    if (o === 0 && Math.min(a.x, b.x) <= q.x && q.x <= Math.max(a.x, b.x) && Math.min(a.y, b.y) <= q.y && q.y <= Math.max(a.y, b.y)) return onRing;
    if (a.y > q.y !== b.y > q.y) {
      if (b.y > a.y ? o > 0 : o < 0) inside = !inside;
    }
  }
  return inside;
}

/** The closed-segment contact test with the four orientations always taken. */
function segmentsMeetOracle(a: XY, b: XY, c: XY, d: XY): boolean {
  const o1 = Math.sign(orient2d(a.x, a.y, b.x, b.y, c.x, c.y));
  const o2 = Math.sign(orient2d(a.x, a.y, b.x, b.y, d.x, d.y));
  const o3 = Math.sign(orient2d(c.x, c.y, d.x, d.y, a.x, a.y));
  const o4 = Math.sign(orient2d(c.x, c.y, d.x, d.y, b.x, b.y));
  if (o1 !== o2 && o3 !== o4) return true;
  const on = (p: XY, q: XY, r: XY): boolean => Math.min(p.x, q.x) <= r.x && r.x <= Math.max(p.x, q.x) && Math.min(p.y, q.y) <= r.y && r.y <= Math.max(p.y, q.y);
  if (o1 === 0 && on(a, b, c)) return true;
  if (o2 === 0 && on(a, b, d)) return true;
  if (o3 === 0 && on(c, d, a)) return true;
  if (o4 === 0 && on(c, d, b)) return true;
  return false;
}

const LATTICE_5: XY[] = Array.from({ length: 25 }, (_, i) => ({ x: i % 5, y: Math.floor(i / 5) }));
const at = (x: number, y: number): XY => ({ x, y });
const show = (ps: readonly XY[]): string => ps.map((p) => `${String(p.x)},${String(p.y)}`).join(' ');

describe('segmentsMeet over every pair of segments of a 5 by 5 lattice', { timeout: 120_000 }, () => {
  it('equals the test without the boxes on all 390 625 pairs, both ways round and segments of no length among them', () => {
    const wrong: string[] = [];
    let meet = 0;
    for (const a of LATTICE_5) {
      for (const b of LATTICE_5) {
        for (const c of LATTICE_5) {
          for (const d of LATTICE_5) {
            const want = segmentsMeetOracle(a, b, c, d);
            if (want) meet += 1;
            if (segmentsMeet(a, b, c, d) !== want && wrong.length < 5) wrong.push(show([a, b, c, d]));
          }
        }
      }
    }
    expect(wrong).toEqual([]);
    expect(meet).toBeGreaterThan(50_000);
    expect(meet).toBeLessThan(390_625 - 50_000);
  });

  it('by name: ends that touch on each side of a box, a collinear overlap, a segment of no length', () => {
    // The boxes share one line alone, at the least and the greatest x and y in turn.
    expect(segmentsMeet(at(0, 0), at(1, 1), at(1, 1), at(2, 0))).toBe(true);
    expect(segmentsMeet(at(1, 1), at(2, 0), at(0, 0), at(1, 1))).toBe(true);
    expect(segmentsMeet(at(0, 0), at(1, 1), at(0, 2), at(1, 1))).toBe(true);
    expect(segmentsMeet(at(0, 2), at(1, 1), at(0, 0), at(1, 1))).toBe(true);
    expect(segmentsMeet(at(0, 1), at(3, 1), at(2, 1), at(4, 1))).toBe(true);
    expect(segmentsMeet(at(0, 1), at(1, 1), at(2, 1), at(4, 1))).toBe(false);
    expect(segmentsMeet(at(2, 2), at(2, 2), at(0, 0), at(4, 4))).toBe(true);
    expect(segmentsMeet(at(2, 2), at(2, 2), at(2, 2), at(2, 2))).toBe(true);
    // The boxes overlap, the segments do not meet.
    expect(segmentsMeet(at(0, 0), at(4, 4), at(1, 0), at(4, 3))).toBe(false);
  });
});

describe('insideRing over every point of a 5 by 5 lattice', { timeout: 120_000 }, () => {
  it('equals the test that reads every side, `onRing` both ways, on every triangle of the lattice and on rings by name', () => {
    const rings: XY[][] = [
      [at(1, 1), at(3, 1), at(3, 3), at(1, 3)], // horizontal and vertical sides
      [at(1, 3), at(3, 3), at(3, 1), at(1, 1)], // the same, clockwise
      [at(2, 0), at(4, 2), at(2, 4), at(0, 2)], // slanted sides, points level with two vertices
      [at(0, 0), at(4, 0), at(4, 4), at(2, 2), at(0, 4)], // a reflex vertex level with points on both sides of it
      [at(0, 0), at(4, 0), at(4, 2), at(3, 2), at(1, 2), at(1, 4), at(0, 4)], // a horizontal side inside the ring's height
      [at(0, 0), at(2, 2), at(4, 0), at(4, 4), at(2, 2), at(0, 4)], // a pinch
      [at(0, 0), at(4, 4), at(4, 0), at(0, 4)], // a crossing
      [at(1, 1), at(1, 1), at(3, 1), at(3, 3)], // a repeated vertex
      [at(0, 2), at(4, 2)], // two points
      [at(2, 2)], // one
      [],
    ];
    for (const a of LATTICE_5) for (const b of LATTICE_5) for (const c of LATTICE_5) rings.push([a, b, c]);
    const wrong: string[] = [];
    let inside = 0;
    let on = 0;
    for (const ring of rings) {
      for (const q of LATTICE_5) {
        const strict = insideRingOracle(ring, q, false);
        const closed = insideRingOracle(ring, q, true);
        if (strict) inside += 1;
        if (closed && !strict) on += 1;
        if ((insideRing(ring, q) !== strict || insideRing(ring, q, false) !== strict || insideRing(ring, q, true) !== closed) && wrong.length < 5) wrong.push(`${show([q])} in ${show(ring)}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(inside).toBeGreaterThan(10_000);
    expect(on).toBeGreaterThan(50_000);
  });

  it('by name: on a horizontal side, on a side, at a side\'s lower and upper end, level with a vertex', () => {
    const square = [at(1, 1), at(3, 1), at(3, 3), at(1, 3)];
    for (const q of [at(2, 1), at(2, 3), at(1, 2), at(1, 1), at(3, 3)]) {
      expect(insideRing(square, q, true), show([q])).toBe(true);
      expect(insideRing(square, q), show([q])).toBe(false);
    }
    const diamond = [at(2, 0), at(4, 2), at(2, 4), at(0, 2)];
    expect(insideRing(diamond, at(2, 2))).toBe(true);
    expect(insideRing(diamond, at(1, 2))).toBe(true);
    expect(insideRing(diamond, at(1, 0), true)).toBe(false);
    expect(insideRing(diamond, at(4, 4), true)).toBe(false);
  });
});
