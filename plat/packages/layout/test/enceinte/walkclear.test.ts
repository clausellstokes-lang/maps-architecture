// M0-c-02 hardening round S20, LINE 8: the two tests round S18 lacked (N-172, N-173), on what its LINE 1 built (C-0900). No source changed for them.
import { describe, expect, it, vi } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import type { CourseInput } from '../../src/enceinte/course.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { crossWater, isLong, riverWidth } from '../../src/enceinte/water.js';
import { DEG, gap, laid, made, point, slant, square, west } from './courses.js';
import { nearestTo } from './sites20.js';
import { P } from './support.js';

vi.setConfig({ testTimeout: 60_000 });

/** slant.test.ts's river: straight, `wide` m wide through (400, 0), 12 degrees off the square's east side. */
function riverAt12(wide: number): LatticePoint[] {
  const c = Math.sin(12 * DEG);
  const s = Math.cos(12 * DEG);
  const bank = (side: 1 | -1): LatticePoint[] => Array.from({ length: 121 }, (_, i) => -1500 + 25 * i).map((t) => point(100 * (400 + t * c + side * (wide / 2) * s), 100 * (t * s - side * (wide / 2) * c)));
  return [...bank(1), ...bank(-1).reverse()];
}

describe('the walk to a squared crossing keeps the frame\'s clearance too (N-172)', () => {
  it('the frame 21 m outside the east side, 15 m of clearance: the crossing is 44.0 m, and no point of the wall stands nearer to the frame', () => {
    const ring = square(421, 0.01).filter((_, i) => i % 13 === 0);
    const frame: CourseInput['frame'] = { ring, clearanceCm: 1500 };
    const c = laid(made(400, 150, [slant(400, 300, 0), west(400)], { waters: [{ body: 'w', ring: riverAt12(30) }], frame }));
    const east = c.crossings.filter((x) => x.entry.x > 0 && Math.abs(x.entry.y) < 20_000);
    expect(east).toHaveLength(1);
    expect(Math.abs(gap(east[0].entry, east[0].exit) / 100 - 44)).toBeLessThanOrEqual(0.1);
    expect(c.held).toEqual([]);
    expect(nearestTo(c.line, ring)).toBeGreaterThanOrEqual(1500);
    expect(Math.min(...c.line.map((p) => distToRing(p, ring)))).toBeGreaterThanOrEqual(1500);
  });
});

describe('a crossing whose course keeps the edge\'s own points between its banks is never long (N-173)', () => {
  it('the river of 30 m at 12 degrees, an island down its whole middle, so that no chord crosses it in the band: laid once, the crossing as found, not told', () => {
    const whole = square(400, 150);
    // The east side runs from the square's last arc to its first: with two points of its own in the river.
    const edge = [...whole, P(40_000, -8000), P(40_250, -1500), P(40_250, 1500), P(40_000, 8000)];
    const c12 = Math.sin(12 * DEG);
    const s12 = Math.cos(12 * DEG);
    const at = (t: number, off: number): LatticePoint => point(100 * (400 + t * c12 + off * s12), 100 * (t * s12 - off * c12));
    const island = [at(-600, 1), at(600, 1), at(600, -1), at(-600, -1)];
    const waters = [{ body: 'w', ring: riverAt12(30), holes: [island] }];
    const i: CourseInput = { ...made(400, 150, [slant(400, 230, 0), west(400)], { waters, crossingSlideCm: 0 }), edge };
    const found = crossWater(edge, new Set(), waters, i.near, { ring: edge, bandCm: i.bandCm }).crossings;
    const k = found.findIndex((x) => x.entry.x > 0 && Math.abs(x.entry.y) < 20_000);
    expect(found[k].chord).toBe(false);
    expect(gap(found[k].entry, found[k].exit)).toBeGreaterThan(1.5 * riverWidth(waters[0], found[k].entry, found[k].exit));
    expect(isLong(waters, found[k])).toBe(false);
    expect(isLong(waters, { ...found[k], chord: true })).toBe(true);
    const c = laid(i);
    expect(c.crossings).toEqual(found);
    expect(c.held.filter((h) => h.why === 'slant')).toEqual([]);
    expect(c.counts.layings.map((l) => l.pass)).toEqual([0, 1]);
  });
});
