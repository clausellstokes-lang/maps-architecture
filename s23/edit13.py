D='/home/user/maps-architecture/plat/packages/testkit/test/kernel/arr-bands/'
def ed(f,subs):
    s=open(D+f).read()
    for a,b,n in subs:
        assert s.count(a)==n,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('support.ts',[
("import { arb, fuzzRuns } from","import { arb, fuzzParams, fuzzRuns } from",1),
("""/** A run's hard timeout (0 hangs)""","""/** The agreement properties of the band operations, each with a seed family of its own (`bandParams`). */
export const BAND_OPS = ['corridorUnion', 'deadEnd', 'widened', 'tileRings'] as const;

/**
 * A run's fast-check parameters (L10 (ii); the form of arr-booleans-buffers' `agreementParams`, L18): its size, and its seed —
 * PLAT_FUZZ_SEED's when set (the replay, C-0057), else the fixed H32 seed of `arr-bands/agreement/<op>` — so a run at one size
 * draws the same cases every time.
 */
export function bandParams(op: (typeof BAND_OPS)[number], numRuns: number = RUNS): { numRuns: number; seed: number } {
  return { numRuns, seed: fuzzParams(`arr-bands/agreement/${op}`).seed };
}

/** A run's hard timeout (0 hangs)""",1),
])
ed('agreement-tilerings.test.ts',[("{ numRuns: RUNS },","bandParams('tileRings'),",1),("import { judgeTile, newHarness, RUNS, tileCaseArb,","import { bandParams, judgeTile, newHarness, tileCaseArb,",1)])
s=open(D+'agreement-corridor.test.ts').read()
assert s.count("{ numRuns: RUNS },")==1 and s.count("{ numRuns: runs },")==2
s=s.replace("{ numRuns: RUNS },","bandParams('corridorUnion'),")
i=s.index("{ numRuns: runs },"); s=s[:i]+"bandParams('deadEnd', runs),"+s[i+len("{ numRuns: runs },"):]
s=s.replace("{ numRuns: runs },","bandParams('widened', runs),")
s=s.replace("import { corridorCaseArb,","import { bandParams, corridorCaseArb,")
open(D+'agreement-corridor.test.ts','w').write(s)
s=open(D+'harness.test.ts').read()
s=s.replace("import { judge, judgeTileResult, newHarness, partsWithinAttract, verdict, type TileCase } from './support.js';","import { readFileSync } from 'node:fs';\nimport fc from 'fast-check';\nimport { seedFamily } from '../../../src/fuzz/index.js';\nimport { replaySeed } from '../../../src/oracles/refusal.js';\nimport { BAND_OPS, bandParams, judge, judgeTileResult, newHarness, partsWithinAttract, RUNS, verdict, type TileCase } from './support.js';")
s=s.rstrip()+"""

describe('L10 (ii): every agreement property of the folder draws the same cases every time', () => {
  /** Each property's fixed H32 seed, `arr-bands/agreement/<op>` (M0-k-01's seedFamily, read as fast-check's 32-bit integer). */
  const FIXED: Record<(typeof BAND_OPS)[number], number> = { corridorUnion: 0, deadEnd: 0, widened: 0, tileRings: 0 };

  it('each seed: PLAT_FUZZ_SEED\\'s when set, else its fixed one; the size as given', () => {
    const was = fc.readConfigureGlobal();
    for (const op of BAND_OPS) {
      expect(seedFamily(`arr-bands/agreement/${op}`, 0) | 0, op).toBe(FIXED[op]);
      expect(bandParams(op), op).toEqual({ numRuns: RUNS, seed: replaySeed() ?? FIXED[op] });
      try {
        fc.configureGlobal({ ...was, seed: 1595 });
        expect(bandParams(op, 7), op).toEqual({ numRuns: 7, seed: 1595 });
      } finally {
        fc.configureGlobal(was);
      }
    }
    expect(new Set(BAND_OPS.map((op) => FIXED[op])).size).toBe(BAND_OPS.length);
  });

  it('no property of the folder is handed a size without a seed', () => {
    const calls = (file: string): string[] => {
      const text = readFileSync(new URL(file, import.meta.url), 'utf8');
      const params = [...text.matchAll(/^    \\);$/gm)].map((m) => text.slice(0, m.index).trimEnd().split('\\n').pop()?.trim() ?? '');
      expect(params.length, file).toBe(text.split('fc.assert(').length - 1);
      return params;
    };
    expect([...calls('./agreement-corridor.test.ts'), ...calls('./agreement-tilerings.test.ts')]).toEqual(["bandParams('corridorUnion'),", "bandParams('deadEnd', runs),", "bandParams('widened', runs),", "bandParams('tileRings'),"]);
  });
});
"""
open(D+'harness.test.ts','w').write(s)
