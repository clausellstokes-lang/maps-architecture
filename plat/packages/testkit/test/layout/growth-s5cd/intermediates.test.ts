// The refusal census's R-36 (J290 / N-58: our own intermediate, verdict (a); queue Q55, Q276) on the registered plain seeds
// that meet it — 6, 20 and 43 of the flat fixture (`flatFixture(seed)`, defaults; the bar's seeds): on each, one street's
// walk stops on a last point the insertion laid elsewhere — back on the way it had just crossed (43), or on the wall's
// setback line (6, 20, where the next step is F-NUM's `E_BELOW_MIN_EDGE`, re-proposed and rejected, §5.2). S5 absorbs it:
// it runs whole (`fixtureRun` throws on any refusal of S3, S4 or S5), no S5c record, no rim and no prune reports a refusal
// or an unmarked end, F-NUM's rungs stand on their proposal in `rungs`, and the street ends on the vertex its last point was
// laid on — in the T its crossing has become, or on an `end` junction of its own (`bar.ts` reads every street of the family).
import { describe, expect, it } from 'vitest';
import type { S5cRecord } from '@plat/layout';
import { fixtureRun, vertexOf } from './support.js';

/** The seeds and what the walk meets on each (the census's harvest, c-05 c1 N-c1-4; re-measured by this round). */
const SEEDS: readonly { readonly seed: number; readonly fnum: boolean }[] = [
  { seed: 43, fnum: false },
  { seed: 6, fnum: true },
  { seed: 20, fnum: true },
];

describe('S5c absorbs its own intermediates on the registered plain seeds (census R-36)', () => {
  const tally = { crossing: 0, wall: 0, unmarked: 0, rejects: 0 };
  for (const { seed, fnum } of SEEDS) {
    it(`plain seed ${String(seed)}: the stage succeeds; the moved end is named${fnum ? ', F-NUM rejects on its proposal' : ''}, never a refusal`, { timeout: 300_000 }, () => {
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
      expect(moved.length).toBe(1);
      const [s] = moved;
      const j = r.run.state.junctions.find((q) => s.way.to.kind === 'junction' && q.id === s.way.to.id);
      expect([s.ends, j?.kind, j?.arms]).toEqual(fnum ? ['dead', 'end', [s.way.id]] : ['T', 'T', [s.meets, s.way.id]]);
      // F-NUM (§5.2): re-proposed from the next attempt stream, then rejected with its report line — on the proposal
      // whose street ends there.
      const rungs = recs.flatMap((g) => g.rungs).flatMap((x) => (x.cause === 'F-NUM' ? [`${x.rung} ${x.code} ${String(x.proposal === s.proposal)}`] : []));
      expect(rungs).toEqual(fnum ? ['re_propose E_BELOW_MIN_EDGE true', 'reject E_BELOW_MIN_EDGE true'] : []);
      tally[fnum ? 'wall' : 'crossing'] += moved.length;
      tally.unmarked += recs.reduce((n, g) => n + (g.intermediates['W_END_UNMARKED'] ?? 0), 0);
      tally.rejects += rungs.filter((x) => x.startsWith('reject')).length;
    });
  }
  it('over the three seeds: one end on its own crossing, two on the setback line, none unmarked, two F-NUM rejects, every run whole', () => {
    expect(tally).toEqual({ crossing: 1, wall: 2, unmarked: 0, rejects: 2 });
  });
});
