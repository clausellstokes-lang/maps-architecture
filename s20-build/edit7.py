D='/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/'
s=open(D+'bank-town.ts').read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("import { flatFixture, growthStart","import { expect } from 'vitest';\nimport type { Stream } from '@plat/kernel';\nimport { flatFixture, growthStart")
r("""/** Stage k's S5a and S5b, and its wall; a refusal throws. */
export function stage(state: GrowthState, k: number): GrowthStage & { boundary: StageBoundary } {
  const m = mainRoadsStep(state, k, STREAMS.get(state) ?? STREAMS.set(state, mainRoadStream(state.slice)).get(state)!);
  if (!m.ok) throw new Error(`later-bank.test: stage ${String(k)}: ${m.code} ${m.detail}`);
  const t = traceStep(state, k);
  if (!t.ok) throw new Error(`later-bank.test: the wall""","""/** Stage k's S5a and S5b, and its wall; a refusal throws. `weight`: the numbers the land outside the last wall is shared by, in place of the town's. */
export function stage(state: GrowthState, k: number, weight?: Stream): GrowthStage & { boundary: StageBoundary } {
  const m = mainRoadsStep(state, k, STREAMS.get(state) ?? STREAMS.set(state, mainRoadStream(state.slice)).get(state)!, weight);
  if (!m.ok) throw new Error(`bank-town: stage ${String(k)}: ${m.code} ${m.detail}`);
  const t = traceStep(state, k);
  if (!t.ok) throw new Error(`bank-town: the wall""")
s+='''
/** The numbers a last stage reads first: 0.5 for the town's fall, `roads` by a road's place in the list, then 0.5 wherever it asks. */
export function drawn(roads: readonly number[]): Stream {
  let i = 0;
  const next = (): number => [0.5, ...roads][i++] ?? 0.5;
  return { float01: next } as unknown as Stream;
}
'''
open(D+'bank-town.ts','w').write(s)
