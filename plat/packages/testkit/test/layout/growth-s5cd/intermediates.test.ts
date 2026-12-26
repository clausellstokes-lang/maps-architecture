// The refusal census's R-36 (J290 / N-58: our own intermediate, verdict (a); queue Q55, Q276) on the registered plain seeds
// that meet it — 6, 20 and 43 of the flat fixture (`flatFixture(seed)`, defaults; the bar's seeds): on each, one street's
// walk stops on a last point the insertion laid elsewhere — back on the way it had just crossed (43), or on the wall's
// setback line (6, 20, where the next step was F-NUM's `E_BELOW_MIN_EDGE` until S11 (C-1080): the street ends where it stands and
// the kernel is asked nothing). The walls and roads of 20 and 43 have moved since: they meet no such end now. S5 absorbs it:
// it runs whole (`fixtureRun` throws on any refusal of S3, S4 or S5), no S5c record, no rim and no prune reports a refusal
// or an unmarked end, no F-NUM rung is written, and the street ends on the vertex its last point was
// laid on — in the T its crossing has become, or on an `end` junction of its own (`bar.ts` reads every street of the family).
import { describe, expect, it } from 'vitest';
import type { S5cRecord } from '@plat/layout';
import { fixtureRun, vertexOf } from './support.js';

/** The seeds and what the walk meets on each (the census's harvest, c-05 c1 N-c1-4; `ends`: the streets whose walk stops so, re-measured on S11's tree). */
const SEEDS: readonly { readonly seed: number; readonly wall: boolean; readonly ends: number }[] = [
  { seed: 43, wall: false, ends: 0 },
  { seed: 6, wall: true, ends: 1 },
  { seed: 20, wall: true, ends: 0 },
];

describe('S5c absorbs its own intermediates on the registered plain seeds (census R-36)', () => {
  const tally = { crossing: 0, wall: 0, unmarked: 0, rejects: 0 };
  for (const { seed, wall, ends } of SEEDS) {
    it(`plain seed ${String(seed)}: the stage succeeds; ${String(ends)} moved end, named, no F-NUM rung, never a refusal`, { timeout: 300_000 }, () => {
      const r = fixtureRun(seed);
      const recs: S5cRecord[] = [...r.run.growth, ...r.run.capacity.flatMap((d) => (d.rim === null ? [] : [d.rim]))];
      // The stage succeeds: no step refused by the kernel, no batch refused, no prune or trim refusal, no end unmarked.
      for (const g of recs) {
        expect(g.refused, `stage ${String(g.k)}'s refused`).toEqual({});
        expect(g.batchRefused).toBeUndefined();
        expect(g.intermediates).toEqual({});
      }
      for (const p of r.run.prune) expect(p.refused).toEqual({});
      // The one street whose walk stopped on a point laid elsewhere: its `to` stands there, a T on the way it had crossed
      // or an `end` of its own on the setback line.
      const moved = recs.flatMap((g) => g.streets).filter((s) => {
        const at = vertexOf(r.k, s.way.to);
        const last = s.points[s.points.length - 1];
        return (s.ends === 'dead' || (s.ends === 'T' && s.endVia === undefined)) && (at?.x !== last.x || at.y !== last.y);
      });
      expect(moved.length).toBe(ends);
      for (const s of moved) {
        const j = r.run.state.junctions.find((q) => s.way.to.kind === 'junction' && q.id === s.way.to.id);
        expect([s.ends, j?.kind, j?.arms]).toEqual(wall ? ['dead', 'end', [s.way.id]] : ['T', 'T', [s.meets, s.way.id]]);
      }
      // A street that stands on the line that stops it asks the kernel for no step (S11): no F-NUM rung (§5.2).
      const rungs = recs.flatMap((g) => g.rungs).flatMap((x) => (x.cause === 'F-NUM' ? [`${x.rung} ${x.code}`] : []));
      expect(rungs).toEqual([]);
      tally[wall ? 'wall' : 'crossing'] += moved.length;
      tally.unmarked += recs.reduce((n, g) => n + (g.intermediates['W_END_UNMARKED'] ?? 0), 0);
      tally.rejects += rungs.filter((x) => x.startsWith('reject')).length;
    });
  }
  it('over the three seeds: one end on the setback line, none on its own crossing, none unmarked, no F-NUM reject, every run whole', () => {
    expect(tally).toEqual({ crossing: 0, wall: 1, unmarked: 0, rejects: 0 });
  });
});
