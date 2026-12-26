// The town cases of the round: one test a town, and one over the twelve that something was there to compare.
import { expect, it } from 'vitest';
import type { RunKind } from '../../src/fusion/runs.js';
import { newOutcome, watchTown, type Tally } from './support.js';

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);

export function townTests(kind: RunKind, river: boolean): void {
  const all = newOutcome();
  it.each(SEEDS)('seed %i', { timeout: 1_800_000 }, (seed) => {
    const out = watchTown(kind, seed, river);
    for (const k of Object.keys(out.tally) as (keyof Tally)[]) all.tally[k] += out.tally[k];
    all.stopped.push(...out.stopped.map((s) => `${String(seed)}: ${s}`));
    expect(out.wrong.slice(0, 5)).toEqual([]);
    expect(out.tally.districts).toBeGreaterThan(0);
    // Every district was gone through whole: none stopped at a cut the net refuses and the map makes. The two kinds left (queue
    // row Q284) are told by name and district.
    expect(out.stopped).toEqual([]);
    expect(out.tally.replayed).toBe(out.tally.districts);
  });
  it('none of it empty', () => {
    console.log(`plan-first ${kind}${river ? ' river' : ''}: ${JSON.stringify(all.tally)}; stopped ${JSON.stringify(all.stopped)}`);
    const { tally } = all;
    for (const k of ['faces', 'lines', 'ends', 'junctionEnds', 'junctionRows', 'lanes', 'sequenceCuts', 'sequenceArms'] as const) expect(tally[k], k).toBeGreaterThan(0);
    // The fusion run has no seams (its districts stand in for S6's).
    for (const k of ['seams', 'portals', 'runPortals', 'lanePortals', 'twoSeamLines', 'seamByFarSide'] as const) if (kind === 'integrated') expect(tally[k], k).toBeGreaterThan(0);
    expect(tally.sequences).toBeGreaterThanOrEqual(1000);
    expect(all.stopped).toEqual([]);
  });
}
