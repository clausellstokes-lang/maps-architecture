// A pick that would be dropped is drawn again on the land side (§4.2 S3 (7), F-WALL; C-0085; Q370, Q320, Q350; src/siting/slice.ts
// `freshPlaces`, `drawAfresh`; M0-c-01 S21 LINE 5): a town stands with the gates it asks for, none beside another, no road back in the stage.
import { describe, expect, it } from 'vitest';
import { gatesOnBoundary, pickCandidates, RIVER_BLUEPRINT, s3Slice, type S3Slice, type Site } from '../../src/index.js';
import type { XY } from '../../src/siting/geom.js';
import { made, straight, town, type Ground } from './riverside.js';
import { derived, digestOf, P } from './support.js';

const APART = 10_000;
const cm = (p: XY, q: XY): number => Math.hypot(p.x - q.x, p.y - q.y);
/** The gates where the slice's own solve set them, before the wall's course slid them. */
const solvedGates = (s: S3Slice): XY[] => gatesOnBoundary(s.routes, s.levelSet.t, s.levelSet).flatMap((g) => (g === null ? [] : [g.at]));
/** The gates whose road comes back into the stage after it has left it. */
function comeBack(s: S3Slice): number[] {
  const sel = s.levelSet.selected;
  return s.routes.filter(({ nodes }) => nodes.slice(nodes.findIndex((v, i) => sel[v] === 1 && sel[nodes[i + 1]] === 0) + 1).some((v) => sel[v] === 1)).map((r) => r.ordinal);
}
const freshOf = (s: S3Slice): S3Slice['report']['gateRungs'] => s.report.gateRungs.filter((r) => r.rung === 'redraw' && !(s.picks.find((p) => p.ordinal === r.ordinal)?.ranked.includes(r.to) ?? true));

describe('a pick that would be dropped is drawn again (S21 LINE 5)', () => {
  it('as many gates as asked, no two within 100 m, no road back in the stage', { timeout: 420_000 }, () => {
    const towns: [Ground, number, number][] = [['river', 62, 5], ['river', 67, 8], ['river', 96, 7], ['relief-60', 62, 5], ['relief-60', 67, 7], ['relief-3000', 11, 8], ['relief-3000', 2, 8], ['relief-3000', 22, 8]];
    for (const [ground, seed, n] of towns) {
      const { s } = town(ground, seed);
      expect([ground, seed, s.n, s.gates.length, s.report.gatesDropped]).toEqual([ground, seed, n, n, 0]);
      const at = solvedGates(s);
      expect(at).toHaveLength(n);
      expect(Math.min(...at.flatMap((p, i) => at.slice(0, i).map((q) => cm(p, q))))).toBeGreaterThan(APART);
      expect(comeBack(s)).toEqual([]);
      const fresh = freshOf(s);
      expect(fresh.length).toBeGreaterThan(0);
      // The attempts are counted on, and no pick has more than five such places.
      for (const r of fresh) {
        const mine = s.report.gateRungs.filter((q) => q.rung === 'redraw' && q.ordinal === r.ordinal);
        expect(mine.map((q) => q.attempt)).toEqual(mine.map((_, i) => i + 1));
        expect(fresh.filter((q) => q.ordinal === r.ordinal).length).toBeLessThanOrEqual(5);
        // Such a place stands farther than 100 m from every one the pick had before it.
        const been = mine.slice(0, mine.indexOf(r) + 1).map((q) => s.lattice.points[q.from]);
        expect(Math.min(...been.map((q) => cm(q, s.lattice.points[r.to])))).toBeGreaterThan(APART);
      }
    }
  });

  it('a place whose road leaves the stage beside a gate, or that no way leads round the stage from, is passed over, not taken and drawn away from again', { timeout: 120_000 }, () => {
    // With the exit not asked, or the way back not asked, river CITY 62 needs 8 re-draws and `coarse` CITY 44 ten.
    for (const [ground, seed, redraws] of [['river', 62, 6], ['coarse', 44, 5]] as const) {
      const { s } = town(ground, seed);
      expect([ground, seed, s.report.gateRungs.filter((r) => r.rung === 'redraw').length, s.report.gateRungs.filter((r) => r.rung === 'reroute'), comeBack(s)]).toEqual([ground, seed, redraws, [], []]);
    }
  });

  it('of the places that do, the first whose gate keeps half the even spacing from every other is taken', { timeout: 60_000 }, () => {
    // relief-3000 CITY 29, five gates: 36 degrees; with the first that does the rest two of them stand 23 degrees apart.
    const { s } = town('relief-3000', 29);
    expect([s.n, s.gates.length, freshOf(s).length]).toEqual([5, 5, 1]);
    const at = solvedGates(s).map((p) => (Math.atan2(p.y - s.site.centre.y, p.x - s.site.centre.x) * 180) / Math.PI);
    const [fresh] = freshOf(s);
    const k = s.gates.findIndex((g) => g.ordinal === fresh.ordinal);
    for (const [i, b] of at.entries()) if (i !== k) expect(180 - Math.abs(Math.abs(b - at[k]) - 180)).toBeGreaterThanOrEqual(36);
  });

  it('a gate whose road comes back into the stage, and that no way leads round it from, is drawn again: none comes back', { timeout: 60_000 }, () => {
    // River CITY 208 with its decks cut short in mid-river, so that no bridge's gate stands: gate 3's road ran back through the town.
    const cut = (site: Site): Site => ({ ...site, water: { ...site.water, decks: site.water.decks.map((d) => ({ ...d, b: P(Math.round(d.a.x + 0.4 * (d.b.x - d.a.x)), Math.round(d.a.y + 0.4 * (d.b.y - d.a.y))) })) } });
    const s = derived(RIVER_BLUEPRINT, 208, { site: cut }).slice as S3Slice;
    expect([s.report.river?.rivers[0].role, s.report.river?.gates?.bridge]).toEqual(['first', 'none']);
    const at = s.report.gateRungs.findIndex((r) => r.rung === 'reroute' && r.to === -1);
    const [none, next] = s.report.gateRungs.slice(at, at + 2);
    expect(next).toMatchObject({ rung: 'redraw', ordinal: none.ordinal, with: -1, attempt: 4 });
    expect([s.n, s.gates.length, comeBack(s)]).toEqual([4, 4, []]);
  });

  it('a town that dropped no pick is the one without the round to the byte', { timeout: 120_000 }, () => {
    for (const [ground, seed, digest] of [['relief-60', 1, 'a0f652f84ad9e1c7'], ['relief-60', 2, 'ccb77486f245696c'], ['relief-3000', 1, '1c09e8c9422278d2'], ['relief-3000', 3, '74a38be0e359ea91']] as const) {
      const { s } = town(ground, seed);
      expect([ground, seed, digestOf(s), freshOf(s)]).toEqual([ground, seed, digest, []]);
    }
  });

  it('a town of 30 ha between two rivers 200 m apart asked for four gates, one place left on the land side: it is taken', { timeout: 60_000 }, () => {
    const site = made({ seed: 3, ha: 30, frameHa: 400, faces: [straight(10_000, 6_000), straight(-16_000, 6_000)], decks: [] });
    const s = s3Slice(site, { requestedN: 4 });
    const at = solvedGates(s);
    expect([s.gates.length, s.report.gatesDropped]).toEqual([4, 0]);
    expect(Math.min(...at.flatMap((p, i) => at.slice(0, i).map((q) => cm(p, q))))).toBeGreaterThan(APART);
    const [last] = freshOf(s);
    const pick = s.picks.find((p) => p.ordinal === last.ordinal) as S3Slice['picks'][number];
    const others = s.gates.flatMap((g, i) => (g.ordinal === last.ordinal ? [] : [at[i]]));
    const been = pick.ranked.map((v) => s.lattice.points[v]);
    // What was left: the contour's places farther than 100 m from every gate and from the places already offered.
    const left = pickCandidates(s.pickSet, APART).filter((v) => [...others, ...been].every((q) => cm(s.lattice.points[v], q) > APART));
    expect(left).toContain(pick.node);
    expect(left.every((v) => cm(s.lattice.points[v], pick.at) <= APART)).toBe(true);
    // Given picks are not drawn again (C-0085): the later of two that leave together is dropped.
    const two = s3Slice(site, { picks: [{ ...pick, ordinal: 0 }, { ...pick, ordinal: 1, ranked: [pick.node] }] });
    expect([two.gates.length, two.report.gateRungs.map((r) => r.rung)]).toEqual([1, ['drop']]);
  });
});
