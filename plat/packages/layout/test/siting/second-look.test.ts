// A bounded town with no road over its river looks a second time (§4.2 S3 (4), (5); Q377; src/siting/bank.ts `bridgeOf`, slice.ts
// `bridgeGate`; M0-c-01 S21 LINE 3): over any ground outside the stage, at six places of the last wall's front, and at a deck that begins
// within 150 m of a wall that stands back from the quay; never over a way 150 m longer than the straight one.
import { describe, expect, it } from 'vitest';
import { s3Slice, type DeckSegment, type S3Slice } from '../../src/index.js';
import { deck, made, straight, town, type Ground } from './riverside.js';
import { digestOf, P } from './support.js';

/** The bridge's road from its pick to the middle of its deck, and the straight way between the two (cm). */
function wayToDeck(s: S3Slice): { road: number; line: number } {
  const d = s.lattice.costs.water.decks.find((q) => q.id === s.report.river?.gates?.bridge) as DeckSegment;
  const mid = { x: (d.a.x + d.b.x) / 2, y: (d.a.y + d.b.y) / 2 };
  const r = s.routes.find((q) => q.ordinal === 0) as S3Slice['routes'][number];
  const pts = r.nodes.slice(r.pickAt).map((v) => s.lattice.points[v]);
  const off = pts.map((p) => Math.hypot(p.x - mid.x, p.y - mid.y));
  const at = off.indexOf(Math.min(...off));
  let road = 0;
  for (let i = 0; i < at; i += 1) road += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
  return { road, line: off[0] };
}

describe('the second look for the bridge (S21 LINE 3)', () => {
  it('towns the first look left without a road over: gate 0 on the bridge, no way round to it, S4 lays it, N as before', { timeout: 300_000 }, () => {
    const towns: [Ground, number, string, number][] = [['river', 151, 'bridge:20', 4], ['river', 208, 'bridge:19', 4], ['relief-60', 13, 'bridge:23', 5], ['relief-60', 16, 'bridge:18', 5], ['coarse', 16, 'bridge:18', 5]];
    for (const [ground, seed, bridge, n] of towns) {
      const { s, s4 } = town(ground, seed, true);
      expect([ground, seed, s.report.river?.gates?.bridge, s.n, s.gates.map((g) => g.ordinal)]).toEqual([ground, seed, bridge, n, Array.from({ length: n }, (_, i) => i)]);
      const { road, line } = wayToDeck(s);
      expect(road - line).toBeLessThan(15_000);
      expect(s4.report.unserved).toEqual([]);
      expect(s4.routes.find((r) => r.id === 'gate:0/out')?.spans.map((x) => x.bridge)).toContain(bridge);
      expect(s4.bridges.find((b) => b.id === bridge)?.state).toBe('built');
    }
  });

  /** A town whose first wall stands back from a river of 30 m that bounds it alone, its one deck `y` cm up the river. */
  const stoodBack = (y: number): S3Slice => s3Slice(made({ seed: 2, x: 66_000, w: 3_000, limit: 40, ha: 220, growth: 2.5, faces: [straight(66_000, 3_000)], decks: [deck(0, P(66_000, y), P(69_000, y))] }));
  /** From its pick contour to the deck's near end (cm). */
  const toDeck = (s: S3Slice): number => Math.min(...s.pickSet.contourEdges.map(([u]) => Math.hypot(s.pickSet.field.lattice.points[u].x - s.lattice.costs.water.decks[0].a.x, s.pickSet.field.lattice.points[u].y - s.lattice.costs.water.decks[0].a.y)));

  it('a deck that begins 140 m from the first wall is the town\'s bridge; at 170 m there is none, and the slice is the one without the round', { timeout: 60_000 }, () => {
    const near = stoodBack(25_900);
    expect(near.report.river?.rivers.map((r) => r.role)).toEqual(['first']);
    expect([near.bank === null, near.bankLater]).toEqual([false, null]);
    expect(Math.round(toDeck(near) / 100)).toBe(141);
    expect(near.report.river?.gates?.bridge).toBe('bridge:0');
    const { road, line } = wayToDeck(near);
    expect(road - line).toBeLessThan(15_000);
    const far = stoodBack(29_700);
    expect([Math.round(toDeck(far) / 100), far.report.river?.gates?.bridge, digestOf(far)]).toEqual([170, 'none', 'da08f81d1a9712ed']);
  });

  it('a town that has its bridge at the first look is the one without the round to the byte, the nodes its searches read too', { timeout: 240_000 }, () => {
    const recorded = [[9, 'bridge:18', '22311d1c9539889b'], [13, 'bridge:22', 'dbd6e7bea44742fb'], [16, 'bridge:18', '029b32191f1dea51'], [20, 'bridge:19', '2c71c0042d935558'], [23, 'bridge:22', 'ac0319acd0b3d9f1'], [25, undefined, 'b34effe923f9a423']] as const;
    for (const [seed, bridge, digest] of recorded) {
      const { s } = town('river', seed);
      expect([seed, s.report.river?.gates?.bridge, digestOf(s)]).toEqual([seed, bridge, digest]);
    }
  });
});
