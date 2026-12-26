// The square on dry ground (§4.2 S3 (2); Q380, Q385; src/siting/plaza.ts `onDryGround`, bank.ts `squareClearCm`, `deckClearCm`,
// `wallClearCm`; M0-c-01 S21 LINE 1): the drawn square stands whole, 25 m or more from any water and 38 m from a river 100 m wide or
// wider, or it is moved the shortest way to where it does, 75 m from every bridge site; what it falls back to where no place is so good.
import { describe, expect, it } from 'vitest';
import { CONCERNS, type LatticePoint } from '@plat/kernel';
import { insideRing, plaza, RIVER_BLUEPRINT, s3Slice, type DeckSegment, type Plaza, type S3Slice, type Site } from '../../src/index.js';
import { deckClearCm, squareClearCm, wallClearCm } from '../../src/siting/bank.js';
import type { XY } from '../../src/siting/geom.js';
import { onDryGround } from '../../src/siting/plaza.js';
import { box, deck, gap, HIGH, made, offWater, straight, streetTo, town } from './riverside.js';
import { derived, P, RELIEF_60, riverOf } from './support.js';

/** The square as `s3Slice` draws it, before it asks about the water. */
const drawnOf = (site: Site): Plaza => plaza(site.centre, site.stream(CONCERNS['reserve.plaza']), { rung: site.rung });
/** How far the first corner has moved, and that every other moved with it. */
function movedBy(from: Plaza, to: Plaza): XY {
  const by = { x: to.ring[0].x - from.ring[0].x, y: to.ring[0].y - from.ring[0].y };
  expect(to.ring).toEqual(from.ring.map((p) => ({ x: p.x + by.x, y: p.y + by.y })));
  expect([to.areaCm2, to.compactness, to.vertices]).toEqual([from.areaCm2, from.compactness, from.vertices]);
  return by;
}
const shifted = (ring: readonly XY[], x: number, y: number): XY[] => ring.map((p) => ({ x: p.x + x, y: p.y + y }));
/** Does the ring keep `cm` from the river that runs from `x0` to `x1`, and 75 m from its deck? */
const clearOf = (ring: readonly XY[], x0: number, x1: number, cm: number, deckAt: readonly XY[]): boolean =>
  (ring.every((p) => p.x <= x0 - cm) || ring.every((p) => p.x >= x1 + cm)) && gap(ring, deckAt) >= 7_500;

describe('the square on dry ground (S21 LINE 1)', () => {
  it('the distances: 25 m from a river, 38 m from one 100 m wide at the deck nearest the nucleus or that no deck leads over, 75 m from a deck', { timeout: 60_000 }, () => {
    const at = (w: number): number[] => squareClearCm(made({ w }));
    expect([wallClearCm(made()), deckClearCm(made())]).toEqual([3_800, 7_500]);
    expect([at(6_000), at(9_999), at(10_000)]).toEqual([[2_500], [2_500], [3_800]]);
    expect(squareClearCm(made({ decks: [] }))).toEqual([3_800]);
    // One number a face, and of a face's decks the nearest to the nucleus alone, whichever stands first in the plan.
    const wide = [P(20_000, -HIGH), P(26_000, -HIGH), P(26_000, 50_000), P(34_000, 60_000), P(34_000, HIGH), P(20_000, HIGH)];
    const decks = [deck(0, P(20_000, 80_000), P(34_000, 80_000)), deck(1, P(20_000, 0), P(26_000, 0)), deck(2, P(-21_000, 0), P(-9_000, 0))];
    for (const plan of [decks, [...decks].reverse()]) expect(squareClearCm(made({ faces: [wide, straight(-21_000, 12_000)], decks: plan }))).toEqual([2_500, 3_800]);
  });

  it('a square whose river runs 30 or 50 m east of the nucleus goes the shortest way to 25 m from the river and 75 m from the deck, its shape its own', { timeout: 120_000 }, () => {
    for (const x of [3_000, 5_000]) {
      for (let seed = 1; seed <= 6; seed += 1) {
        const site = made({ seed, x });
        const drawn = drawnOf(site);
        const s = s3Slice(site);
        const deckAt = [P(x, 0), P(x + 6_000, 0)];
        const by = movedBy(drawn, s.plaza);
        expect([Math.abs(by.x) % 100, Math.abs(by.y) % 100]).toEqual([0, 0]);
        expect(offWater(s)).toBeGreaterThanOrEqual(2_500);
        expect(gap(s.plaza.ring, deckAt)).toBeGreaterThanOrEqual(7_500);
        // The test's own search: no whole-metre move is shorter, nor as short and farther south, nor as far south and farther west.
        const [mx, my] = [by.x / 100, by.y / 100];
        const r = Math.floor(Math.hypot(mx, my));
        for (let j = -r; j <= r; j += 1) {
          for (let i = -r; i <= r; i += 1) {
            const less = i * i + j * j - mx * mx - my * my;
            if (less > 0 || (less === 0 && (j > my || (j === my && i >= mx)))) continue;
            if (clearOf(shifted(drawn.ring, i * 100, j * 100), x, x + 6_000, 2_500, deckAt)) throw new Error(`river at ${String(x)}, seed ${String(seed)}: moved ${String(mx)}, ${String(my)} m, and ${String(i)}, ${String(j)} would do`);
          }
        }
        expect(s.lattice.costs.reservations[0].ring).toBe(s.plaza.ring);
      }
    }
  });

  it('38 m from a river 100.00 m wide, which then bounds the town; 25 m from one of 99.99 m', { timeout: 60_000 }, () => {
    for (const [w, cm, role] of [[10_000, 3_800, 'wide'], [9_999, 2_500, 'near']] as const) {
      // Its deck far up the river, so that it is the river the square goes from.
      const s = s3Slice(made({ x: 3_000, w, decks: [deck(0, P(3_000, 60_000), P(3_000 + w, 60_000))] }));
      expect(offWater(s)).toBeGreaterThanOrEqual(cm);
      expect(offWater(s)).toBeLessThan(cm + 200);
      expect([s.report.river?.rivers[0].role, s.bank === null]).toEqual([role, role === 'near']);
    }
  });

  it('a square at its distance or farther stands as drawn: the very object, no deck asked about; a centimetre nearer it is moved', { timeout: 60_000 }, () => {
    const site = made();
    const drawn = drawnOf(site);
    const east = Math.max(...drawn.ring.map((p) => p.x));
    const over = (x: number): DeckSegment[] => [deck(0, P(x, 0), P(x + 6_000, 0))];
    for (const [near, stands] of [[2_500, true], [9_000, true], [2_499, false]] as const) {
      const out = onDryGround(drawn, { faces: [straight(east + near, 6_000)], decks: over(east + near) }, site.frameRing, [2_500], 7_500);
      expect(out === drawn).toBe(stands);
    }
    // A town whose river stands off has the square of the town without water.
    expect(s3Slice(made({ x: 15_000 })).plaza).toEqual(drawn);
  });

  it('a pond that lies wholly inside the drawn square moves it, and so does one that holds it whole, however far its sides', { timeout: 60_000 }, () => {
    const site = made();
    const drawn = drawnOf(site);
    const inner = box(-250, -250, 250, 250);
    const s = s3Slice(made({ faces: [inner], decks: [] }));
    movedBy(drawn, s.plaza);
    expect(offWater(s)).toBeGreaterThanOrEqual(3_800);
    // No side of either comes near one of the square's: the corners alone tell.
    for (const face of [inner, box(-20_000, -20_000, 20_000, 20_000)]) {
      expect(gap(drawn.ring, face)).toBeGreaterThan(1_000);
      const out = onDryGround(drawn, { faces: [face], decks: [] }, site.frameRing, [1_000], 7_500);
      const by = movedBy(drawn, out);
      expect(Math.hypot(by.x, by.y)).toBeGreaterThan(3_000);
      expect(gap(out.ring, face)).toBeGreaterThanOrEqual(1_000);
      expect(out.ring.some((p) => insideRing(face, p, true)) || face.some((p) => insideRing(out.ring, p, true))).toBe(false);
    }
  });

  it('with water all round for 300 m it stands as drawn', { timeout: 60_000 }, () => {
    const site = made();
    const drawn = drawnOf(site);
    expect(onDryGround(drawn, { faces: [box(-60_000, -60_000, 60_000, 60_000)], decks: [] }, site.frameRing, [2_500], 7_500)).toBe(drawn);
  });

  it('on a dry strip too narrow for its distances it stands on the strip and not in the river, by the shortest move that is dry', { timeout: 60_000 }, () => {
    const square = { ...drawnOf(made()), ring: box(-3_000, -3_000, 3_000, 3_000) };
    // 80 m of dry ground from 60 m west of the nucleus to 20 m east of it: 60 m and twice 25 want 110.
    const faces = [box(2_000, -HIGH, 90_000, HIGH), box(-90_000, -HIGH, -6_000, HIGH)];
    const out = onDryGround(square, { faces, decks: [] }, made().frameRing, [2_500, 2_500], 7_500);
    expect(movedBy(square, out)).toEqual({ x: -1_100, y: 0 });
    expect(Math.min(...faces.map((f) => gap(out.ring, f)))).toBe(100);
    // Its corners stay inside the frame: the whole dry ground west of a river lies 200 m beyond it.
    const frame = box(-3_500, -HIGH, HIGH, HIGH);
    expect(onDryGround(square, { faces: [box(2_000, -HIGH, 90_000, HIGH)], decks: [] }, frame, [2_500], 7_500)).toBe(square);
  });

  it("with a bridge site in every place's way it keeps its 25 m from the river all the same", { timeout: 60_000 }, () => {
    const square = { ...drawnOf(made()), ring: box(-3_000, -3_000, 3_000, 3_000) };
    const decks = Array.from({ length: 90 }, (_, i) => deck(i, P(3_500, -45_000 + i * 1_000), P(9_000, -45_000 + i * 1_000)));
    const out = onDryGround(square, { faces: [straight(3_500, 5_500)], decks }, made().frameRing, [2_500], 45_000);
    expect(movedBy(square, out)).toEqual({ x: -2_000, y: 0 });
  });

  it('of two moves as short the one farther south, then the one farther west', { timeout: 60_000 }, () => {
    const square = { ...drawnOf(made()), ring: box(-3_000, -3_000, 3_000, 3_000) };
    const dry = (face: LatticePoint[]): XY => movedBy(square, onDryGround(square, { faces: [face], decks: [] }, made().frameRing, [2_500], 7_500));
    // A pond 20 m square at the nucleus: 65 m south, north, east or west.
    expect(dry(box(-1_000, -1_000, 1_000, 1_000))).toEqual({ x: 0, y: -6_500 });
    // A canal from south to north: east or west.
    expect(dry(box(-1_000, -HIGH, 1_000, HIGH))).toEqual({ x: -6_500, y: 0 });
  });

  it('the towns whose square stood in the river or on its edge: on its distance, and S4 lays every street', { timeout: 300_000 }, () => {
    for (const [ground, seed] of [['river', 38], ['relief-60', 23], ['relief-60', 38], ['coarse', 23]] as const) {
      const { s, s4 } = town(ground, seed, true);
      const cm = offWater(s);
      expect([ground, seed, cm >= 2_500 && cm < 2_700]).toEqual([ground, seed, true]);
      expect(Math.min(...s.site.water.decks.map((d) => gap(s.plaza.ring, [d.a, d.b])))).toBeGreaterThanOrEqual(7_500);
      expect([s4.report.unserved, s.gates.filter((g) => !streetTo(s, s4, g.ordinal).joined)]).toEqual([[], []]);
    }
  });

  it("river CITY 47: eight gates, the four on the west bank each with a main street to the square over a bridge inside the wall", { timeout: 120_000 }, () => {
    const { s, s4 } = town('river', 47, true);
    expect([offWater(s) >= 2_500, s.n, s.gates.length, s4.report.unserved]).toEqual([true, 8, 8, []]);
    const wall = s.levelSet.outline;
    const over = s.gates.map((g) => ({ gate: g.ordinal, ...streetTo(s, s4, g.ordinal) }));
    expect(over.every((r) => r.joined)).toBe(true);
    const west = over.filter((r) => r.bridges.length > 0);
    expect(west.map((r) => r.gate).sort((a, b) => a - b)).toEqual([0, 3, 4, 7]);
    for (const id of new Set(west.flatMap((r) => r.bridges))) {
      const d = s.site.water.decks.find((q) => q.id === id) as DeckSegment;
      expect([insideRing(wall, d.a), insideRing(wall, d.b)]).toEqual([true, true]);
    }
  });

  it('a river 110 m wide beside the centre bounds the town, and its wall is not led over it (Q385)', { timeout: 240_000 }, () => {
    const pins = [['river', RIVER_BLUEPRINT, 51, P(-140_034, 97_171)], ['relief-60', RELIEF_60, 25, P(-133_956, 32_449)], ['relief-60', RELIEF_60, 59, P(-48_615, -100_379)]] as const;
    for (const [name, bp, seed, centre] of pins) {
      const { bugs, slice } = derived(bp, seed, { tables: riverOf(110), site: (site) => ({ ...site, centre }) });
      expect([name, seed, bugs]).toEqual([name, seed, []]);
      const s = slice as S3Slice;
      expect(offWater(s)).toBeGreaterThanOrEqual(3_800);
      expect([s.bank === null, s.report.river?.rivers.map((r) => r.role)]).toEqual([false, ['wide']]);
    }
  });
});
