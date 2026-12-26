import re
R='/home/user/maps-architecture/plat/'
f='packages/layout/test/infill/fabric/holedStars.test.ts'
s=open(R+f).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
sub("""// One star of the draw (281) showed a face the ladder left unresolved, on no refused plan: it is held by a test of its own.
""","""// One star of the draw (281) showed a face the ladder left unresolved, on no refused plan: its case is held by a test of its own.
""")
sub("import type { S8Input } from '../../../src/index.js';\nimport { starFixture } from './star.js';\nimport { runFixture } from './support.js';","import { STAGES, type KernelTx } from '@plat/kernel';\nimport type { S8Input } from '../../../src/index.js';\nimport { starFixture } from './star.js';\nimport { fixture, GROUND, P, runFixture, type Fixture } from './support.js';")
sub("import { describe, expect, it, vi } from 'vitest';\nimport { STAGES, type KernelTx } from '@plat/kernel';","import { STAGES, type KernelTx } from '@plat/kernel';\nimport { describe, expect, it, vi } from 'vitest';")
sub("function starRun(n: number, preset?: S8Input['preset']) {\n  const f = starFixture(n);\n","function starRun(n: number, preset?: S8Input['preset']) {\n  return run(starFixture(n), preset);\n}\n\nfunction run(f: Fixture, preset?: S8Input['preset']) {\n")
sub("/** The fixed set: stars whose faces meet both refusals, cut by both contexts; and 281, below. */\nconst STARS = [10, 23, 57, 76, 78, 81, 89, 124, 138, 175, 281];","/** The fixed set: stars whose faces meet the two refusals between them, in both contexts (drawn again at the depths of M0-s-02 S2, round S13). */\nconst STARS = [23, 33, 68, 76, 89, 124, 138, 144, 407, 708, 961];")
sub("  // Star 281 under the MFCG preset: a slit","  // The case was star 281's under the MFCG preset, at the depths before M0-s-02 S2: a slit")
sub("  // district's bound. Before this round the face stood 'unresolved'.\n","""  // district's bound. Before round S9 the face stood 'unresolved'. At the depths of S2 no star of the first 10 000 meets the case, so a
  // hand face holds it (round S13): a field with a rough edge, whose short sides hold no square end, and a narrow arm 124 m long, whose
  // side is the longest run and no foot of which leaves a child of the floor's width.
""")
sub("  it('star 281: every","  it('a rough field with a narrow arm: every")
sub("    const { report, hows } = starRun(281, 'MFCG');","    const { report, hows } = run(ARMED);")
pts="[[6200,100],[7300,2200],[7900,4050],[4200,5750],[5050,6550],[1900,7350],[500,7150],[-1600,6600],[-2700,7750],[-4800,8500],[-6500,5550],[-7850,4150],[-7550,1800],[-8050,-50],[-8400,-450],[-7500,-2800],[-7350,-5200],[-4550,-5700],[-3350,-7550],[-3050,-9300],[-2350,-8050],[1100,-7450],[2350,-10050],[5350,-8000],[5350,-6150],[6050,-3150],[7350,-2900],[6200,-100],[18650,-100],[18650,100]]".replace(',',', ').replace('],  [','], [')
i=s.index("describe('a face no foot of the slide")
s=s[:i]+"""const ROUGH: readonly (readonly [number, number])[] = %s;
const SPEC: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 }, stage: STAGES.S5, rederivesFrom: STAGES.S5, workLimit: 100_000_000 };
/** The rough field with its arm, as a one-face district bounded by no way. */
const ARMED: Fixture = fixture(60_000, [], [{ seeds: [P(0, 0)], prosperity: 0.3, density: 0.5 }], {
  seed: 736,
  extraL1: (k) => {
    const r = k.tx(SPEC, (o) => k.geom.insertChain(o, ROUGH.map(([x, y]) => P(x, y)), [{ role: 'district_bound', entity: 'district_bound:field' }], 'mandatory', { closed: true }));
    if (!r.ok) throw new Error(`the field: ${r.code} ${r.detail}`);
  },
});

"""%pts+s[i:]
open(R+f,'w').write(s)
f='packages/layout/test/infill/plan/ladder.test.ts'
s=open(R+f).read()
sub("cost at most one call a face, where the swapped children cost 19 and 87'","cost at most one call a face, where the swapped children cost 35 and 87'")
sub("    for (const [n, today] of [[281, 19], [340, 87]] as const) {\n      const f = starFixture(n);\n      const patch = { preset: 'MFCG' as const, bands: f.districts[0].bands };","    // The two stars meet the swap at the plot depths the row was found with (the table before M0-s-02 S2), handed to both ladders.\n    const bands: GranularityBands = { frontageM: [6.779907975460123, 10.299846625766872], depthM: [19.819785276073618, 32.59969325153374] };\n    for (const [n, today] of [[281, 35], [340, 87]] as const) {\n      const f = starFixture(n);\n      const patch = { preset: 'MFCG' as const, bands };")
sub("      const arena = runFixture(starFixture(n), { ...ARENA, faults: { kerbRead: exactEdge }, preset: 'MFCG' });","      const own = starFixture(n);\n      const arena = runFixture(own, { ...ARENA, faults: { kerbRead: exactEdge }, preset: 'MFCG', districts: own.input.districts.map((d) => ({ ...d, bands })) });")
sub("      // The figure of the arena's ladder rests on the table's depths; that it is over the bar of 6 is what is held.\n","      // That the arena's ladder is over the bar of 6 is what is held.\n")
open(R+f,'w').write(s)
