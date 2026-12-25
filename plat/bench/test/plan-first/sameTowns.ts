// The town cases of line 1 of rounds S11 and S12: one test a town, and one over the twelve that something was there to compare. Every
// record of every district is compared — blocks, ways, junctions, seams, portals, the report with its rungs, its three work
// counters, L_ref and warnings —, S8's output as the model holds it, the live list among it, and the map by S8's root, on the exact
// edge, in lineage order, every switch off, the plan written by the loader (same.ts).
import { expect, it } from 'vitest';
import type { RunKind } from '../../src/fusion/runs.js';
import { nothingMet, sameTown, told, type Met } from './same.js';

const SEEDS = Array.from({ length: 12 }, (_, i) => i + 1);

export function sameTowns(kind: RunKind, river: boolean): void {
  const met = nothingMet();
  it.each(SEEDS)('seed %i', { timeout: 1_800_000 }, (seed) => {
    const districts = met.districts;
    expect(sameTown(kind, seed, river, met)).toEqual([]);
    expect(met.districts).toBeGreaterThan(districts);
  });
  it('none of it empty', () => {
    console.log(`plan-first, the ladder, ${kind}${river ? ' river' : ''}: ${told(met)}`);
    expect(met.refused).toBe(0);
    for (const k of ['blocks', 'lanes', 'spines', 'tries', 'live', ...(kind === 'integrated' ? ['portals'] : [])] as (keyof Met)[]) expect(met[k], k).toBeGreaterThan(0);
    for (const why of ['width', 'contact', 'kerb-arrival', 'landing']) expect(met.why.get(why) ?? 0, why).toBeGreaterThan(0);
  });
}
