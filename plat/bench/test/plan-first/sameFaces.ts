// The stress cases of round S11's line 1: one-face districts of every kind of the stress set, 500 a kind at full strength, with
// S8's own work limits or with one of the three set low (same.ts). A kind is a test; the last asks that the case was met.
import fc from 'fast-check';
import { loadWorkLimits, type WorkLimitsTable } from '@plat/tables';
import { expect, it } from 'vitest';
import { FCUT_KINDS, M0B_KINDS } from '../../src/bentcut/faces.js';
import { nothingMet, sameFace, told } from './same.js';

const KINDS = [...new Set([...M0B_KINDS, ...FCUT_KINDS])];
/** 500 faces a kind at the PR size, fewer under a reduced fuzz size, never under 20. */
const FACES = Math.max(20, Math.min(500, Math.ceil((fc.readConfigureGlobal().numRuns ?? 10_000) / 20)));
type Counter = 'cut.kernelCalls' | 'cut.recursionDepth' | 'cut.candidates';

/** The shipped laws with one counter's limit fixed. */
function limited(counter: Counter, floor: number): WorkLimitsTable {
  const shipped = loadWorkLimits();
  const law: WorkLimitsTable['law'] = (c) => (c === counter ? { ...shipped.law(c), unit: 'fixed', perUnit: 0, floor } : shipped.law(c));
  return { ...shipped, table: shipped.table, laws: shipped.laws, has: (c: string) => shipped.has(c as never), law } as WorkLimitsTable;
}

export function sameFaces(limit?: readonly [Counter, number]): void {
  const met = nothingMet();
  let taken = 0;
  it.each(KINDS)('%s', { timeout: 3_600_000 }, (kind) => {
    const limits = limit === undefined ? undefined : limited(...limit);
    const wrong: string[] = [];
    for (let i = 0; i < FACES; i += 1) {
      const d = sameFace(kind, i, 1, met, limits);
      if (d === null) continue;
      taken += 1;
      wrong.push(...d);
    }
    expect(wrong.slice(0, 8)).toEqual([]);
  });
  it('none of it empty', () => {
    console.log(`plan-first, the ladder, ${String(FACES)} faces a kind${limit === undefined ? '' : `, ${limit[0]} ${String(limit[1])}`}: ${told(met)}`);
    expect(taken).toBeGreaterThan(0.95 * KINDS.length * FACES);
    expect(met.refused).toBe(0);
    expect(met.holed).toBeGreaterThan(0);
    if (limit !== undefined) expect(met.stopped, 'districts the limit stopped').toBeGreaterThan(taken / 10);
    else for (const [k, n] of Object.entries({ slits: met.slits, courts: met.courts, spines: met.spines, needles: met.why.get('needle') ?? 0, angles: met.why.get('angle') ?? 0 })) expect(n, k).toBeGreaterThan(0);
  });
}
