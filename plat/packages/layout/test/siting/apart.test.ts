// No twin gates (§4.2 S3 (7); C-0603; M0-c-01): two gates of stage 1 stand more than walls.json's `gateLaw.apartM`, 100 m, apart,
// read where the routes leave the stage's region. The later of two nearer ones is drawn again, or dropped and reported; where no
// two stand so near, nothing moves. (The order of the re-draw and its caps: fwall.test.ts.)
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { angularGap, bearingCdeg, flatFixture, pickCandidates, RIVER_BLUEPRINT, s3Slice, type GatePick, type S3Slice, type Site } from '../../src/index.js';
import { derived, digestOf, EVEN, EVEN_GROUND, onGround, smallSite, tablesWith, tilted, unbounded } from './support.js';

/** The least distance (cm) between two gates. */
function least(s: S3Slice): number {
  let d = Infinity;
  s.gates.forEach((g, i) => {
    for (const h of s.gates.slice(0, i)) d = Math.min(d, Math.hypot(g.at.x - h.at.x, g.at.y - h.at.y));
  });
  return d;
}
const AT_ONE_POINT = tablesWith({ ...EVEN_GROUND, 'walls/gateLaw/apartM': 0 });

describe('no two gates at most 100 m apart (§4.2 S3 (7); C-0603)', () => {
  it('the distance is the table\'s: 100 m as shipped', () => {
    expect(EVEN.table('walls').num('gateLaw', 'apartM')).toBe(100);
  });

  it('a made valley that two routes leave by: two gates well apart, or one gate and a drop', () => {
    // Level ground but east of the plaza, where a valley 40 or 80 m wide runs out between steep sides: a pick on either side of it
    // goes out along its floor, for the way along its own radius costs far more than 2.5 times as much.
    for (const [seed, half] of [[1, 4_000], [3, 2_000], [5, 4_000], [6, 2_000]] as const) {
      const valley = (tables = EVEN): Site => onGround(smallSite(seed, { tables }), (x, y) => (x > 10_000 ? Math.max(0, Math.abs(y) - half) * Math.min(1, (x - 10_000) / 5_000) : 0));
      const plain = s3Slice(valley(AT_ONE_POINT));
      const pts = plain.lattice.points;
      const at = (degrees: number, skip = 0): number => {
        const off = (c: number): number => angularGap(bearingCdeg(pts[c].x, pts[c].y), degrees * 100);
        return pickCandidates(plain.pickSet).sort((a, b) => off(a) - off(b))[skip];
      };
      const pick = (ordinal: number, ranked: number[]): GatePick => ({ ordinal, node: ranked[0], at: pts[ranked[0]], ranked, forced: false });
      const near = [at(100), at(100, 1), at(100, 2)];
      const picks = [pick(0, [at(80)]), pick(1, near)];
      // With the cell at 0 both stand, a few metres apart.
      const twins = s3Slice(valley(AT_ONE_POINT), { requestedN: 2, picks });
      expect(twins.gates).toHaveLength(2);
      expect(least(twins)).toBeLessThan(5_000);
      // Every place of the later pick leads into the valley: it is offered each once, then dropped, and the stage says so.
      const one = s3Slice(valley(), { requestedN: 2, picks });
      expect(one.gates.map((g) => g.ordinal)).toEqual([0]);
      expect(one.report.gateRungs.map((r) => [r.rung, r.ordinal, r.to])).toEqual([['redraw', 1, near[1]], ['redraw', 1, near[2]], ['drop', 1, -1]]);
      expect(one.report.gatesDropped).toBe(1);
      // With a place across the town in its list the later pick goes there at once.
      const two = s3Slice(valley(), { requestedN: 2, picks: [picks[0], pick(1, [...near, at(270)])] });
      expect(two.report.gateRungs.map((r) => [r.rung, r.ordinal, r.to])).toEqual([['redraw', 1, at(270)]]);
      expect(two.gates).toHaveLength(2);
      expect(least(two)).toBeGreaterThan(10_000);
    }
  });

  it('over random small sites, flat and tilted, no two gates of a slice stand at most 100 m apart', { timeout: 120_000 }, () => {
    let redrawn = 0;
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100_000 }), fc.integer({ min: 0, max: 40 }), fc.integer({ min: 0, max: 40 }), fc.integer({ min: 3, max: 8 }), (seed, east, north, n) => {
        const s = s3Slice(tilted(smallSite(seed, { tables: EVEN }), east / 100, north / 100), { requestedN: n });
        expect(least(s)).toBeGreaterThan(10_000);
        expect(s.gates.length + s.report.gatesDropped).toBe(n);
        if (s.report.gateRungs.some((r) => r.rung === 'redraw')) redrawn += 1;
      }),
      { numRuns: 60, examples: [[34, 15, 40, 7], [35, 15, 40, 5], [36, 15, 40, 7], [40, 15, 40, 7], [39, 30, 0, 7], [1, 0, 0, 3]] },
    );
    expect(redrawn).toBeGreaterThan(3);
  });
});

describe('where no two gates stand so near the rule moves nothing (C-0603)', () => {
  /** The towns whose slice is the same with the cell at 0 and at 100, of those that hold no twins at 0. */
  function same(site: (cell0: boolean) => Site): boolean {
    const at0 = s3Slice(site(true));
    if (least(at0) <= 10_000) return false;
    expect(digestOf(s3Slice(site(false)))).toBe(digestOf(at0));
    return true;
  }

  it('flat CITY 1 to 20: byte-identical with the cell at 0 and at 100', { timeout: 600_000 }, () => {
    let compared = 0;
    for (let seed = 1; seed <= 20; seed += 1) if (same((cell0) => flatFixture(seed, { tables: cell0 ? AT_ONE_POINT : EVEN, rings: { walls: 2, growth: 1.6 } }))) compared += 1;
    expect(compared).toBe(20);
  });

  it('river CITY 1 to 20: the same', { timeout: 900_000 }, () => {
    let compared = 0;
    for (let seed = 1; seed <= 20; seed += 1) {
      const { slice } = derived(RIVER_BLUEPRINT, seed);
      if (slice === undefined) throw new Error(`river ${String(seed)}: no slice`);
      // The run's own streams go on from call to call: each slice here starts them afresh.
      const site = unbounded({ ...slice.site, stream: flatFixture(seed).stream });
      if (same((cell0) => (cell0 ? { ...site, tables: tablesWith({ 'walls/gateLaw/apartM': 0 }, site.tables) } : site))) compared += 1;
    }
    expect(compared).toBe(20);
  });
});
