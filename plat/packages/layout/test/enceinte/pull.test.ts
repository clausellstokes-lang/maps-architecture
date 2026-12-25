// M0-c-02: §4.4 S5a *Trace* (3), the pinned smoothing of a line no course lies on (C-0226 (4), C-0232 (1); C-0650). The
// pull (step (2) as it was) left with round S10: what its tests stated — the line leaves the edge for higher ground within
// the 40 m band and never carries a gate off its street — is stated of the course in course.test.ts and laid.test.ts.
import { describe, expect, it } from 'vitest';
import { smoothPinned, wetSides } from '../../src/index.js';
import { laplacianPinned, snap } from '@plat/kernel';

describe('the pinned smoothing (§4.4 S5a (3): 3 passes, the pins never moving)', () => {
  /** A 600 m square densified every 10 m, with a gate at its north side's middle. */
  const sq: { x: number; y: number }[] = [];
  for (let i = 0; i < 60; i += 1) sq.push({ x: -30000 + i * 1000, y: -30000 });
  for (let i = 0; i < 60; i += 1) sq.push({ x: 30000, y: -30000 + i * 1000 });
  for (let i = 0; i < 60; i += 1) sq.push({ x: 30000 - i * 1000, y: 30000 });
  for (let i = 0; i < 60; i += 1) sq.push({ x: -30000, y: 30000 - i * 1000 });
  const pinned = new Uint8Array(sq.length);
  pinned[150] = 1;

  it("runs exactly the passes it is given, each the kernel's pinned Laplacian at λ ½, rounded to the lattice at the end", () => {
    for (const passes of [1, 2, 3]) {
      const got = smoothPinned(sq, pinned, passes, sq, 4000, []);
      const want = laplacianPinned(sq, { closed: true, pinned: [150], iterations: passes, lambda: 0.5 }).map((q) => {
        const l = snap(q.x, q.y);
        if (!l.ok) throw new Error('off the lattice');
        return { x: l.value.x, y: l.value.y };
      });
      expect(got.map((q) => ({ x: q.x, y: q.y }))).toEqual(want);
    }
    expect(smoothPinned(sq, pinned, 3, sq, 4000, [])[150]).toEqual(sq[150]);
  });

  it('keeps a vertex where a pass would carry it into a barred ring, or out of the band (less the attraction distance)', () => {
    // The square's south-west corner moves inward along the diagonal: a barred box just inside it holds it back.
    const free = smoothPinned(sq, new Uint8Array(sq.length), 1, sq, 4000, []);
    expect(free[0]).not.toEqual(sq[0]);
    const box = [{ x: -29900, y: -29900 }, { x: -29000, y: -29900 }, { x: -29000, y: -29000 }, { x: -29900, y: -29000 }];
    const held = smoothPinned(sq, new Uint8Array(sq.length), 1, sq, 4000, [box]);
    expect(held[0]).toEqual(sq[0]);
    // A band of 2 m (less 26 cm): the corner's first move (about 2.5 m in) would leave it, so the corner stays.
    const narrow = smoothPinned(sq, new Uint8Array(sq.length), 1, sq, 200, []);
    expect(narrow[0]).toEqual(sq[0]);
    expect(smoothPinned(sq, new Uint8Array(sq.length), 1, sq, 300, [])[0]).toEqual(free[0]);
  });
});

describe('the smoothing\'s margins, each on its own (N-9, N-40; C-0226 (4), C-0232 (1), (2))', () => {
  // A three-vertex ring, its first and last vertices pinned: one pass moves the middle one halfway to their middle.
  // The boundary as given is a rectangle whose side x = 0 is the nearest ring line for every point here: a point at
  // x = −d (|y| ≤ 30 m) lies d from it.
  const RING0 = [{ x: 0, y: -3000 }, { x: 100000, y: -3000 }, { x: 100000, y: 3000 }, { x: 0, y: 3000 }];
  const PINS = Uint8Array.from([1, 0, 1]);

  it('the vertex clause holds a vertex the pass would set beyond the band less the attraction distance (39.74 m), though both its sides keep the band (39.99 m) — N-40\'s vertex between the two limits', () => {
    // The middle vertex 39.95 m out would move to 39.90 m: past 39.74 m, its sides within 39.95 m.
    const line = [{ x: -3985, y: -1000 }, { x: -3995, y: 0 }, { x: -3985, y: 1000 }];
    expect(smoothPinned(line, PINS, 1, RING0, 4000, [])[1]).toEqual({ x: -3995, y: 0 });
    // With a band 1 m wider the same pass moves it.
    expect(smoothPinned(line, PINS, 1, RING0, 4100, [])[1]).toEqual({ x: -3990, y: 0 });
  });

  it('the side clause holds a vertex whose move keeps it inside 39.74 m when a side to a pinned vertex 39.945 m out is not proved within the band less one lattice unit (39.99 m) — bandLimit\'s 1 cm', () => {
    // The pass would move the middle vertex from 39.05 m to 39.4975 m out; its sides then run from it to the pinned ends,
    // 39.945 m out, whose bound at 10 cm samples (39.945 m + 4.95 cm) lies between 39.99 m and 40 m.
    const line = [{ x: -3994.5, y: -1000 }, { x: -3905, y: 0 }, { x: -3994.5, y: 1000 }];
    expect(smoothPinned(line, PINS, 1, RING0, 4000, [])[1]).toEqual({ x: -3905, y: 0 });
    expect(smoothPinned(line, PINS, 1, RING0, 4001, [])[1]).toEqual({ x: -3950, y: 0 });
  });

  it('the vertex clause holds a vertex the pass would set 1 cm inside a barred ring, though its sides touch the ring within the water\'s 2 cm', () => {
    // The pass would move the middle vertex from the origin to (−1, 0) m, 1 cm inside a reservation's corner.
    const box = [{ x: -101, y: -1 }, { x: -50, y: -1 }, { x: -50, y: 50 }, { x: -101, y: 50 }];
    const line = [{ x: -200, y: -1000 }, { x: 0, y: 0 }, { x: -200, y: 1000 }];
    const ring0 = [{ x: -1000, y: -2000 }, { x: 1000, y: -2000 }, { x: 1000, y: 2000 }, { x: -1000, y: 2000 }];
    expect(wetSides([box], 0).over(line[0], { x: -100, y: 0 })).toBe(false);
    expect(wetSides([box], 0).over({ x: -100, y: 0 }, line[2])).toBe(false);
    expect(smoothPinned(line, PINS, 1, ring0, 4000, [box])[1]).toEqual({ x: 0, y: 0 });
    expect(smoothPinned(line, PINS, 1, ring0, 4000, [])[1]).toEqual({ x: -100, y: 0 });
  });

  it('the rounded points proved (N-9, N-11): a side 1.7 cm deep in a pond on doubles and 2.04 cm deep once its moved end is rounded keeps that end where it was', () => {
    const ring0 = [{ x: -10000, y: -3000 }, { x: 10000, y: -3000 }, { x: 10000, y: 3000 }, { x: -10000, y: 3000 }];
    const pond = [{ x: 1000, y: 0 }, { x: 1900, y: 0 }, { x: 1900, y: 1000 }, { x: 1000, y: 1000 }];
    const a = { x: -2000, y: 2.15 };
    const b = { x: 6000, y: -4000 };
    const line = [a, { x: 2000, y: 2002 }, b];
    const w = wetSides([pond], 0);
    // The pass moves the middle vertex to (20, 0.015375) m: its side from a lies 1.69 cm deep at most on doubles, and
    // 2.04 cm deep from (20, 0.02) m, the lattice point it rounds to.
    expect(w.over(a, { x: 2000, y: 1.5375 })).toBe(false);
    expect(w.over(a, { x: 2000, y: 2 })).toBe(true);
    const out = smoothPinned(line, PINS, 1, ring0, 4000, [pond]);
    expect(out[1]).toEqual({ x: 2000, y: 2002 });
    expect(w.firstOver(out)).toBe(-1);
  });
});
