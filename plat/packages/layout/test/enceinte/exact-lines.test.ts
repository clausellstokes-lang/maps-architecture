// M0-c-02 hardening round S10, line 1 (C-0650) — what an exact setback line must be. The kernel's `buffer` is called as
// strips.ts calls it for its two lines (one closed trace, round joins, round ends, the exact engine) on hand traces with no
// road and no water, and on one CITY wall. Away from roads and water the engine's points stand at the stated width to the
// lattice's rounding: 3 cm bounds a hand trace; at a town's roads, water and border the lines are cut, and strips.test.ts
// reads those. The lines may hold points under 25 cm apart (the round corners), so F-WALL's `selfTouches` is no test here.
// The last describe plants three faults in a result and shows that the checks see them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buffer, type LatticePoint } from '@plat/kernel';
import { tableView } from '@plat/tables';
import { stripWidths } from '../../src/index.js';
import { area2, insideRing, P, ringDist } from './support.js';

type Pt = { readonly x: number; readonly y: number };
const metres = (l: readonly (readonly [number, number])[]): LatticePoint[] => l.map(([x, y]) => P(x * 100, y * 100));

/** The hand traces, counter-clockwise, in metres. */
const TRACES = {
  square: metres([[-100, -100], [100, -100], [100, 100], [-100, 100]]),
  /** A notch 10 m wide and 50 m deep in the north side. */
  notch: metres([[-200, -200], [200, -200], [200, 200], [5, 200], [5, 150], [-5, 150], [-5, 200], [-200, 200]]),
  /** Two sides that meet at 30 degrees. */
  sharp: metres([[0, 0], [346, -93], [346, 93]]),
  /** Two halls joined by a neck 12 m wide: the inner line closes on itself there. */
  waist: metres([[-200, -50], [-20, -50], [-20, -6], [20, -6], [20, -50], [200, -50], [200, 50], [20, 50], [20, 6], [-20, 6], [-20, 50], [-200, 50]]),
  /** A pocket of 24 m by 20 m behind a mouth 10 m wide. */
  pocket: metres([[-200, -200], [200, -200], [200, 200], [5, 200], [5, 150], [12, 150], [12, 130], [-12, 130], [-12, 150], [-5, 150], [-5, 200], [-200, 200]]),
  /** A pocket of 120 m by 100 m behind a mouth 10 m wide. */
  bay: metres([[-200, -200], [200, -200], [200, 200], [5, 200], [5, 150], [60, 150], [60, 50], [-60, 50], [-60, 150], [-5, 150], [-5, 200], [-200, 200]]),
  /** The CITY flat fixture's first wall at seed 1, as this round lays it. */
  city: (JSON.parse(readFileSync(new URL('./fixtures/wall-flat-1.json', import.meta.url), 'utf8')) as [number, number][]).map(([x, y]) => P(x, y)),
} as const;
const WIDTHS = stripWidths(tableView().table('walls').row('era.default'));

/** The exact lines of a trace at a width, sorted by the side of the trace they lie on. */
function linesOf(trace: readonly LatticePoint[], w: number, joins: 'round' | 'miter' = 'round'): { inner: LatticePoint[][]; outer: LatticePoint[][] } {
  const b = buffer([[...trace, trace[0]]], w, joins, 'round', { by: 'exact' });
  if (!b.ok) throw new Error(`exact-lines.test: ${b.code} ${b.detail}`);
  const rings = b.value.map((r) => [...r]);
  return { inner: rings.filter((r) => insideRing(trace, r[0])), outer: rings.filter((r) => !insideRing(trace, r[0])) };
}

const turn = (a: Pt, b: Pt, c: Pt): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));

/** What is wrong with the lines of `trace` at width `w`, in words; empty when nothing is. */
function faults(trace: readonly LatticePoint[], w: number, lines: { inner: readonly LatticePoint[][]; outer: readonly LatticePoint[][] }): string[] {
  const out: string[] = [];
  for (const [side, rings] of Object.entries(lines)) {
    rings.forEach((ring, r) => {
      const at = `${side} ${String(r)}`;
      const n = ring.length;
      if (ring.some((q) => insideRing(trace, q) !== (side === 'inner'))) out.push(`${at}: a point across the wall`);
      const off = Math.max(...ring.map((q) => Math.abs(ringDist(q, trace) - w)));
      if (off > 3) out.push(`${at}: a point ${off.toFixed(1)} cm off the width`);
      for (let i = 0; i < n; i += 1) {
        for (let j = i + 2; j < n; j += 1) {
          if (i === 0 && j === n - 1) continue;
          const [a, b, c, d] = [ring[i], ring[i + 1], ring[j], ring[(j + 1) % n]];
          if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) out.push(`${at}: sides ${String(i)} and ${String(j)} cross`);
        }
      }
    });
  }
  return out;
}

/** How many rings lie on each side: [inner line at the inner width, outer lines at the outer width]. */
const COUNTS: Record<keyof typeof TRACES, readonly [number, number]> = { square: [1, 1], notch: [1, 1], sharp: [1, 1], waist: [2, 1], pocket: [1, 1], bay: [1, 2], city: [1, 1] };

describe('the exact setback lines (C-0650): every ring simple, every point within 3 cm of the width, on its own side of the wall', () => {
  it('the widths are the era row\'s: 8 m inside, 15 m outside', () => {
    expect(WIDTHS).toEqual({ inner: 800, outer: 1500 });
  });

  for (const [name, trace] of Object.entries(TRACES)) {
    it(`${name}: both lines, at both widths`, () => {
      expect(area2(trace)).toBeGreaterThan(0);
      for (const w of [WIDTHS.inner, WIDTHS.outer]) {
        const l = linesOf(trace, w);
        expect(l.inner.length).toBeGreaterThan(0);
        expect(l.outer.length).toBeGreaterThan(0);
        expect(faults(trace, w, l)).toEqual([]);
      }
      expect([linesOf(trace, WIDTHS.inner).inner.length, linesOf(trace, WIDTHS.outer).outer.length]).toEqual(COUNTS[name as keyof typeof TRACES]);
    });
  }

  it('a pocket no wider than twice the strip is gone from the lines, one wider stands as a ring of its own beside the outer line', () => {
    const inPocket = (q: Pt): boolean => Math.abs(q.x) < 1200 && q.y > 13000 && q.y < 15000;
    // 24 m by 20 m: gone at 15 m, a ring of its own at 8 m.
    expect(linesOf(TRACES.pocket, WIDTHS.outer).outer.flat().filter(inPocket)).toEqual([]);
    const small = linesOf(TRACES.pocket, WIDTHS.inner).outer;
    expect(small).toHaveLength(2);
    expect(small.filter((r) => r.every(inPocket))).toHaveLength(1);
    // 120 m by 100 m: a ring of its own at 15 m, 90 m by 70 m.
    const own = linesOf(TRACES.bay, WIDTHS.outer).outer.filter((r) => r.every((q) => Math.abs(q.x) < 6000 && q.y > 5000 && q.y < 15000));
    expect(own).toHaveLength(1);
    expect(Math.abs(area2(own[0])) / 2).toBeGreaterThan(9000 * 7000 * 0.99);
    // The notch, 10 m wide, holds no line at either width.
    for (const w of [WIDTHS.inner, WIDTHS.outer]) expect(linesOf(TRACES.notch, w).outer.flat().filter((q) => Math.abs(q.x) < 500 && q.y < 20000 && q.y > 15000)).toEqual([]);
  });
});

describe('the checks see a planted fault', () => {
  it('a width 5 cm off', () => {
    for (const [name, trace] of Object.entries(TRACES)) expect(faults(trace, WIDTHS.outer, linesOf(trace, WIDTHS.outer + 5)).join('\n'), name).toMatch(/off the width/);
  });

  it('mitred corners for round ones', () => {
    expect(faults(TRACES.square, WIDTHS.outer, linesOf(TRACES.square, WIDTHS.outer, 'miter')).join('\n')).toMatch(/off the width/);
  });

  it('a pocket kept, and a line that crosses itself', () => {
    const l = linesOf(TRACES.pocket, WIDTHS.outer);
    const kept = metres([[-11, 131], [11, 131], [11, 149], [-11, 149]]);
    expect(faults(TRACES.pocket, WIDTHS.outer, { ...l, outer: [...l.outer, kept] }).join('\n')).toMatch(/off the width/);
    const eight = metres([[0, 0], [10, 10], [10, 0], [0, 10]]);
    expect(faults(TRACES.square, WIDTHS.outer, { inner: [eight], outer: [] }).join('\n')).toMatch(/sides 0 and 2 cross/);
  });
});
