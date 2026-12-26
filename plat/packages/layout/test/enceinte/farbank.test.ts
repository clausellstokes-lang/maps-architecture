// M0-c-02 hardening round S20, LINE 1 (Q378; §4.4 S5a *Trace*): a wall whose edge winds with a small river takes a real piece of the far bank or
// stays on its own side. A piece under 7 ha, or nowhere 100 m from the water, and under a tenth of the walled land is left out (our own three
// numbers), the least first and as many as a course holds without. An input without `wallsApartCm` is not asked.
import { describe, expect, it, vi } from 'vitest';
import type { CourseInput } from '../../src/enceinte/course.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { crossWater, smallPieces, withoutPiece } from '../../src/enceinte/water.js';
import { gap, laid, made, west, type Pt } from './courses.js';
import { deepest, LAW, nearestTo, text, town20, winding } from './sites20.js';

vi.setConfig({ testTimeout: 120_000 });

/** A square of 2h m side beside a winding river. */
const site = (h: number, x0: number, am: number, la: number, half = 2500): CourseInput => made(h, 150, [west(h)], { waters: [winding(x0, am, la, half)] });
const pieces = (i: CourseInput, home: Pt | null = null) => smallPieces(crossWater(i.edge, new Set(), i.waters, i.near, { ring: i.edge, bandCm: i.bandCm }), i.waters, home);
const ha = (i: CourseInput): number[] => pieces(i).map((p) => Math.round(p.cm2 / 1e7) / 10);

describe('a square of 800 m beside a river 20 m wide that winds about its east side', () => {
  it.each([
    [25, 300],
    [35, 400],
    [60, 500],
    [150, 700],
  ])('by %i m over %i m: it crosses today, and keeps to its own bank with the law', (am, la) => {
    const i = site(400, 400, am, la, 1500);
    expect(laid(i).crossings).toHaveLength(am === 150 ? 2 : 4);
    const c = laid({ ...i, ...LAW });
    expect(c.crossings).toEqual([]);
    expect(c.held).toEqual([]);
    expect(deepest(c, i)).toBeLessThanOrEqual(2);
  });

  it('a river that lies straight at x 300: the 6.3 ha beyond it are a tenth of the 62, and the wall keeps them to the byte', () => {
    const i = site(400, 300, 20, 100_000, 1500);
    expect(ha(i)).toEqual([]);
    expect(laid(i).crossings).toHaveLength(2);
    expect(text({ ...i, wallsApartCm: LAW.wallsApartCm })).toBe(text(i));
  });

  it('a small piece no course holds without stays: the bytes of today', () => {
    const i = site(400, 380, 200, 900, 1500);
    expect(ha(i)).toEqual([5.5]);
    expect(laid(i).crossings).toHaveLength(2);
    expect(text({ ...i, wallsApartCm: LAW.wallsApartCm })).toBe(text(i));
  });
});

describe('a square of 1 200 m: which pieces go, and in what order', () => {
  it('two small ones, 0.9 and 5.9 ha: both go', () => {
    const i = site(600, 600, 220, 900);
    expect(ha(i)).toEqual([0.9, 5.9]);
    expect(laid(i).crossings).toHaveLength(4);
    const c = laid({ ...i, ...LAW });
    expect(c.crossings).toEqual([]);
    expect(deepest(c, i)).toBeLessThanOrEqual(2);
  });

  it('no course without both: the less goes, the greater stays', () => {
    const i = site(600, 600, 200, 700);
    expect(ha(i)).toEqual([2.9, 4.1]);
    expect(laid(i).crossings).toHaveLength(4);
    const c = laid({ ...i, ...LAW });
    expect(c.crossings.map((x) => x.entry.y / 100)).toEqual([-355.5, -4.52]);
    expect(deepest(c, i)).toBeLessThanOrEqual(2);
  });

  it('a piece of 9.8 ha whose straight side stands 231 m from the water is none of them, though no corner of the edge there is 100 m off', () => {
    const i = site(600, 500, 180, 900);
    expect(ha(i)).toEqual([2.5]);
    expect(laid(i).crossings).toHaveLength(4);
    expect(laid({ ...i, ...LAW }).crossings.map((x) => x.entry.y / 100)).toEqual([-525, 75]);
  });

  it('read anew once the least is out: the one left has the crossings of the other, and the bank walked joins the shores', () => {
    const i = site(600, 600, 220, 900);
    const all = crossWater(i.edge, new Set(), i.waters, i.near, { ring: i.edge, bandCm: i.bandCm });
    const [least] = smallPieces(all, i.waters, null);
    const one = withoutPiece(all, least);
    expect(least.from).toBe(3);
    expect(one.crossings).toEqual([all.crossings[1], all.crossings[2]]);
    expect(one.shores).toHaveLength(all.shores.length + 1);
    expect(one.shores[one.shores.length - 1]).toEqual(least.bank);
    // The walk stands on the bank, from the first crossing's entry to the second's exit.
    expect(least.bank[0]).toEqual(all.crossings[3].entry);
    expect(least.bank[least.bank.length - 1]).toEqual(all.crossings[0].exit);
    for (const p of least.bank) expect(distToRing(p, i.waters[0].ring)).toBeLessThanOrEqual(1);
    expect(smallPieces(one, i.waters, null).map((p) => Math.round(p.cm2 / 1e7) / 10)).toEqual([5.9]);
  });

  it('land that holds the plaza is never such a piece', () => {
    const i = site(600, 600, 220, 900);
    const on = { x: 57_000, y: -22_500 };
    expect(pieces(i, on).map((p) => p.from)).toEqual([3]);
    expect(pieces(i, { x: 0, y: 0 }).map((p) => p.from)).toEqual([3, 1]);
    const core = [[on, { x: 57_500, y: -22_500 }, { x: 57_500, y: -22_000 }]] as CourseInput['core'];
    expect(laid({ ...i, ...LAW, core }).crossings).toHaveLength(2);
  });
});

describe('a square of 1 800 m: the depth', () => {
  it('7.8 ha that are nowhere 100 m from the river go; seven metres deeper they stay', () => {
    expect(ha(site(900, 845, 50, 3000))).toEqual([7.8]);
    expect(laid(site(900, 845, 50, 3000)).crossings).toHaveLength(2);
    expect(laid({ ...site(900, 845, 50, 3000), ...LAW }).crossings).toEqual([]);
    expect(ha(site(900, 838, 50, 3000))).toEqual([]);
    expect(laid({ ...site(900, 838, 50, 3000), ...LAW }).crossings).toHaveLength(2);
  });
});

describe('relief-60 `coarse` 20, second wall', () => {
  const i = town20('relief-60-coarse-20-wall2');
  const c = laid(i);
  it('six crossings today, two with the law: the piece of 5.9 ha stays, for the walk past it comes nearer to the first wall than the edge does', () => {
    expect(laid(town20('relief-60-coarse-20-wall2', true)).crossings).toHaveLength(6);
    expect(c.crossings).toHaveLength(2);
    // Read on the edge: the greatest is 5.9 ha on the wall as it was laid.
    expect(ha(i)).toEqual([0, 0.6, 6.3]);
    // The two left stand more than 400 m of wall apart, either way round.
    const at = c.crossings.map((x) => [c.line.findIndex((p) => p.x === x.entry.x && p.y === x.entry.y), c.line.findIndex((p) => p.x === x.exit.x && p.y === x.exit.y)]);
    const run = (from: number, to: number): number => {
      let s = 0;
      for (let k = from; k !== to; k = (k + 1) % c.line.length) s += gap(c.line[k], c.line[(k + 1) % c.line.length]);
      return s;
    };
    expect(run(at[0][1], at[1][0])).toBeGreaterThan(40_000);
    expect(run(at[1][1], at[0][0])).toBeGreaterThan(40_000);
  });
  it('dry between its crossings, no gate left, and as far from the first wall as the edge allows', () => {
    expect(deepest(c, i)).toBeLessThanOrEqual(2);
    expect(c.held.filter((h) => h.why === 'missed' || h.why === 'far')).toEqual([]);
    // Nearer than the edge by the longer of the two crossings and 50 cm at the most.
    const first = i.core[1];
    expect(nearestTo(c.line, first)).toBeGreaterThanOrEqual(nearestTo(i.edge, first) - 2250);
  });
  it('an input that hands in no `wallsApartCm` is laid as before', () => {
    expect(laid({ ...town20('relief-60-coarse-20-wall2', true), gateAngleCdeg: LAW.gateAngleCdeg }).crossings).toHaveLength(6);
  });
});
