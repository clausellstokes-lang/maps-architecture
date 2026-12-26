exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
T='packages/testkit/test/layout/infill-fabric/'
sub(T+'abandon.test.ts',[
("child, and #185 and #207 do (M0-b-03, hardening round S13).","child, and #185 and #1305 do (M0-b-03, hardening round S13)."),
("  for (const i of [185, 207]) {","  for (const i of [185, 1305]) {"),
])
sub(T+'relocate.test.ts',[
("import { districtCase, faceAt } from './support.js';","import { ARENA, districtCase, faceAt } from './support.js';"),
('''// the live face. Pinned here: both faces, drawn exactly as F-CUT draws them (M0-k-01's `arb.faceSet('holed')` at the
// seed H32("bentcut/holed/1/<i>"), the district built the bench's way), and a property over random holed districts:
''','''// the live face. Pinned here: two such faces, drawn exactly as F-CUT draws them (M0-k-01's `arb.faceSet('holed')` at the
// seed H32("bentcut/holed/1/<i>"), the district built the bench's way), on that ladder (`ARENA`: the planned form undoes a
// lane on its copy, where a face keeps its number), and a property over random holed districts by S8's registered fabric:
'''),
('''  // #330: a0 'contact', a1 'floor' (the lane taken out: the face under a new slot), a2 'width', then rung (b) cuts.
  // #464: a0, a1 'width', a2 'floor', (b) 'width', then rung (c) cuts. Both threw at that last kernel call before.
  for (const [i, rung] of [
    [330, 'b'],
    [464, 'c'],
  ] as const) {''','''  // #194: a0 'floor' (the lane taken out: the face under a new slot), then the turned frame cuts. #185: a0, a1 'width', a2 'floor',
  // (b) 'width', then rung (c) cuts. They stand for #330 and #464, which threw at that last kernel call before C-0243 and meet no
  // refused child at the depths of M0-s-02 S2; of the first 2 900 faces none has rung (b) cut after one.
  for (const [i, rung] of [
    [194, 'a'],
    [185, 'c'],
  ] as const) {'''),
("      const r = runS8(c.input, { report: undefined } as never);\n      expect(r.ok).toBe(true);\n      if (!r.ok) return;\n      expect(r.value.infill.report.refused).toEqual([]);","      const r = runS8({ ...c.input, ...ARENA }, { report: undefined } as never);\n      expect(r.ok).toBe(true);\n      if (!r.ok) return;\n      expect(r.value.infill.report.refused).toEqual([]);"),
])
sub(T+'squared.test.ts',[
("a face within (d)’s bound (x05/curved #5, M0-x-05’s cut/court face)","a face within (d)’s bound (x05/curved #47)"),
("seedFamily('x05/curved', 5)","seedFamily('x05/curved', 47)"),
("      expect(chainOf(c.plat, lane.id)).toEqual(SQUARED[i].chain);","      console.log('SQ', i, JSON.stringify(chainOf(c.plat, lane.id)), lane.width);\n      expect(chainOf(c.plat, lane.id)).toEqual(SQUARED[i]?.chain);"),
])
