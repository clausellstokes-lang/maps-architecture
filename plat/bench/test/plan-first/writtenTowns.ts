// The town cases of round S12: a plan written by the source's loader against the oracle of the write, the arena's own doors
// (fabric.ts `CHAINS`), at each district's turn as the arena's ladder cuts and in groups with every switch on: one map, one
// output of S8. What a grouped run handed on is held to its plans as well, for the two grouped runs are runs of one stage. And line 3: the seed of a piece whose edge was read again is the pole of the finished part. The second grouped run
// does not settle, which moves no cut: its pieces are those of the first as they stopped, one for one.
import { isDeepStrictEqual } from 'node:util';
import { expect, it } from 'vitest';
import type { Seam } from '@plat/model';
import type { WrittenPlan } from '../../../packages/layout/src/infill/plan/groups.js';
import type { Rings } from '../../../packages/layout/src/infill/plan/edge.js';
import { AS_THE_ARENA, AT_THE_SWITCH, type PlanHow } from '../../../packages/layout/src/infill/plan/ladder.js';
import { poleOf } from '../../../packages/layout/src/infill/plan/judge.js';
import type { Writer } from '../../../packages/layout/src/infill/plan/write.js';
import type { RunKind } from '../../src/fusion/runs.js';
import { TEST_SIZE } from '../fusion/support.js';
import { askedTown, CHAINS, derived, firstPlans, groupedFabric, LOADER, planFabric, type Asked, type Handed } from './fabric.js';
import { finishedParts } from './finished.js';
import { differences } from './same.js';

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);
const at = (q: { readonly x: number; readonly y: number }): string => `(${String(q.x)}, ${String(q.y)})`;

/** The portals of some seams, each as its seam and its id. */
const portalsIn = (seams: readonly Seam[]): string[] => seams.flatMap((s) => s.portals.map((q) => `${s.id} ${q.id}`)).sort();

export function writtenTowns(kind: RunKind, river: boolean): void {
  const met = { districts: 0, lanes: 0, groups: 0, late: 0, pieces: 0, moved: 0, seeds: 0, since: 0, minted: 0, seams: 0, portals: 0, warned: 0 };
  it.each(SEEDS)('seed %i', { timeout: 1_800_000 }, (seed) => {
    const size = { ...TEST_SIZE, river };
    // At each district's turn.
    const [a, b] = [LOADER, CHAINS].map((write) => derived(kind, seed, size, planFabric(AS_THE_ARENA, undefined, {}, write)));
    expect(a.results.map((r) => r.ok)).toEqual(a.results.map(() => true));
    expect(differences(a.out, b.out)).toEqual([]);
    expect(a.root).toBe(b.root);

    // In groups.
    const asked = askedTown(kind, seed, size);
    const run = (how: PlanHow, write: Writer): ReturnType<typeof derived> & { planned: WrittenPlan<Asked>[]; handed: Handed } => {
      let planned: WrittenPlan<Asked>[] = [];
      let handed: Handed = { told: {}, live: [], seams: [] };
      const r = derived(kind, seed, size, groupedFabric(asked, how, (x, h) => {
        planned = firstPlans(x);
        handed = h;
      }, { laneFallsToAlley: seed % 2 === 1 }, write));
      return { ...r, planned, handed };
    };
    const town = run(AT_THE_SWITCH, LOADER);
    const twin = run({ ...AT_THE_SWITCH, settled: false }, CHAINS);
    expect(town.root).toBe(twin.root);
    const { blockFaces: _a, ...rest } = town.out.infill;
    const { blockFaces: _b, ...also } = twin.out.infill;
    expect(differences({ ...town.out, infill: rest }, { ...twin.out, infill: also })).toEqual([]);

    // S8's live list and its seams: what the stage was handed, and beside it all the plans minted and every portal of their lanes, each once.
    const { live, seams } = town.out.infill;
    // The list grows as the districts are written: group by group, and in a group in lineage order.
    const minted = town.planned.slice().sort((x, y) => x.group - y.group).flatMap((x) => x.plan.minted);
    expect(live).toEqual([...town.handed.live, ...minted]);
    expect(new Set(live.map((e) => e.id)).size).toBe(live.length);
    const portals = town.planned.flatMap(({ plan }) =>
      plan.lanes.flatMap((l) => l.on.ends.flatMap((end, e) => (end.portal === null ? [] : [`${plan.town.seams[end.portal.seam].id} ${String(l.portals[e])}`]))));
    expect(portalsIn(seams)).toEqual([...portalsIn(town.handed.seams), ...portals].sort());
    // The report's sink was told every warning of every plan, each once.
    const warned: Record<string, number> = {};
    for (const x of town.planned) {
      const own = { ...x.plan.report.warnings };
      if (x.lost > 0) own['W_BLOCK_SEED_LOST'] = (own['W_BLOCK_SEED_LOST'] ?? 0) + x.lost;
      if (Object.keys(own).length > 0) met.warned += 1;
      for (const [code, n] of Object.entries(own)) warned[code] = (warned[code] ?? 0) + n;
    }
    expect(town.handed.told).toEqual(warned);
    met.minted += minted.length;
    met.seams += seams.length;
    met.portals += portals.length;

    // Each district's result has its faces as the stage's end left them.
    expect(town.out.infill.blockFaces).toEqual(town.planned.flatMap((x) => x.plan.blockFaces));

    // Line 3.
    const finished = finishedParts(town.run);
    const wrong: string[] = [];
    town.planned.forEach(({ plan }, i) => {
      const before = twin.planned[i].plan.stopped;
      expect(plan.stopped).toHaveLength(before.length);
      plan.stopped.forEach((s, k) => {
        met.pieces += 1;
        const was = before[k];
        const { block, seeds, land } = plan.blockFaces[s.block];
        const recorded = s.land < 0 ? seeds[0] : land[s.land].seed;
        const hold = (part: Rings, what: string): void => {
          const pole = poleOf(part);
          if (pole === null || pole.x !== recorded.x || pole.y !== recorded.y) wrong.push(`${block}: the seed ${at(recorded)}, the pole of ${what} ${pole === null ? 'none' : at(pole)}`);
        };
        // Of every piece: the seed is the pole of the edge recorded beside it.
        hold(s.rings, 'the recorded part');
        if (isDeepStrictEqual(was.rings, s.rings)) return;
        // Read again, and changed: of the finished part that holds the old seed. A later group's lane can have moved that part
        // since, by its rounded end and at none of the piece's corners; such a piece is counted.
        met.moved += 1;
        if (recorded.x !== was.seed.x || recorded.y !== was.seed.y) met.seeds += 1;
        const now = finished(was.seed);
        if (isDeepStrictEqual(now, s.rings)) hold(now, 'the finished part');
        else met.since += 1;
      });
      met.lanes += plan.lanes.length;
    });
    expect(wrong).toEqual([]);
    met.districts += town.planned.length;
    met.groups = Math.max(met.groups, ...town.planned.map((x) => x.group + 1));
    met.late += town.planned.filter((x) => x.group > 0).length;
  });
  it('none of it empty', () => {
    console.log(`plan-first, written, ${kind}${river ? ' river' : ''}: ${JSON.stringify(met)}`);
    // How many pieces changed hangs on where the lanes run: it is told, and the hand case of ladder.test.ts holds it.
    for (const k of ['lanes', 'late', 'pieces', 'minted', 'warned'] as const) expect(met[k], k).toBeGreaterThan(0);
    // The fusion towns hand S8 no seam.
    expect([met.seams > 0, met.portals > 0]).toEqual([kind === 'integrated', kind === 'integrated']);
    expect(met.groups).toBeGreaterThan(2);
  });
}
