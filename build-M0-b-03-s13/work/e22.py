exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
T='packages/testkit/test/layout/infill-fabric/'
sub(T+'support.ts',[
("import { granularityBands, localThickness, spineWidthsOf, type S8District, type S8Input } from '@plat/layout';","import { BENT_CUT, BentCutFabric, granularityBands, localThickness, spineWidthsOf, type S8District, type S8Input } from '@plat/layout';"),
('''export const GROUND: PlatKey = { layer: 'ground', part: 0 };
''','''export const GROUND: PlatKey = { layer: 'ground', part: 0 };

/**
 * S8's input with the ladder on the arena in the place of its registered fabric (M0-b-03, hardening round S13): for a test of that
 * ladder's own paths (its faults, a face re-walked by an undo) or of its count of kernel calls.
 */
export const ARENA: Pick<S8Input, 'fabrics'> = { fabrics: new Map([[BENT_CUT, BentCutFabric]]) };
'''),
])
sub(T+'squared.test.ts',[
('''// leaves it square), so the face is cut. Pinned on six of the 59, drawn and built as M0-b-04's bench draws them, the
// ladder at depth 0 alone (the bench's F-CUT run: `cut.recursionDepth` fixed at 1, no deep factor reached).
''','''// leaves it square), so the face is cut. Pinned on six faces of that family, drawn and built as M0-b-04's bench draws them, the
// ladder at depth 0 alone (the bench's F-CUT run: `cut.recursionDepth` fixed at 1, no deep factor reached). At the plot depths of
// M0-s-02 S2 four of the first six (#106, #748, #1361, #2015) stop or are cut by an earlier rung; the first four others of the
// family that meet the case stand in their place (M0-b-03, hardening round S13).
'''),
('''/**
 * The blocks the six faces get after round S7 (C-0426 (2)'s DECLARED shift; recorded in round S8 from the tree as S7
 * landed it, closing check S7's Q65): the one lane''','''/**
 * The blocks the six faces get (C-0426 (2)'s DECLARED shift, first recorded in round S8; recorded again in round S13, at the
 * depths and the flattened bend of M0-s-02 S2, C-0780): the one lane'''),
("  for (const i of [106, 748, 1274, 1361, 1920, 2015]) {\n    it(`F-CUT concave #${String(i)} (seed 1; before: unresolved, every rung refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square`","  for (const i of [309, 1274, 1920, 2123, 4144, 4259]) {\n    it(`F-CUT concave #${String(i)} (seed 1; every straight foot of the slide refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square`"),
("      expect(cut.map((x) => x.rung)).toEqual(['c']);\n","      expect(cut.map((x) => x.rung)).toEqual(['c']);\n      // Every foot before it was refused, for its arrival at the least once: what the squared ends are for.\n      const straight = rep.rungs.filter((x) => x.face === top?.face && x.rung === 'c' && x.outcome === 'refused');\n      expect(straight.length).toBeGreaterThan(100);\n      expect(straight.some((x) => x.why === 'kerb-arrival')).toBe(true);\n"),
("  it('a face within (d)’s bound (x05/round-joined #25, M0-x-05’s cut/court face): (c)’s straight foot refused, the court of (d) as before, no squared end tried', { timeout: 300_000 }, () => {\n    const s = seedFamily('x05/round-joined', 25);\n    const [face] = fc.sample(arb.faceSet('round-joined', ","  it('a face within (d)’s bound (x05/curved #5, M0-x-05’s cut/court face): (c)’s straight foot refused, the court of (d) as before, no squared end tried', { timeout: 300_000 }, () => {\n    const s = seedFamily('x05/curved', 5);\n    const [face] = fc.sample(arb.faceSet('curved', "),
])
sub(T+'abandon.test.ts',[
("// The paths after a refusal that re-walked the face, held by fault injection on the faces F-CUT found them on (holed\n// #330 and #464 at seed 1; C-0243; the check's notes N-16, N-17, N-19; C-0426).","// The paths after a refusal that re-walked the face, held by fault injection on two of F-CUT's holed faces (seed 1; C-0243; the\n// check's notes N-16, N-17, N-19; C-0426). They are the ladder's on the arena, and so are its faults and these runs (`ARENA`): the\n// planned form undoes a lane on its copy. F-CUT found them on #330 and #464; at the depths of M0-s-02 S2 those meet no refused\n// child, and #185 and #207 do (M0-b-03, hardening round S13)."),
("import { districtCase, GROUND, twoCase } from './support.js';","import { ARENA, districtCase, GROUND, twoCase } from './support.js';"),
("  for (const i of [330, 464]) {","  for (const i of [185, 207]) {"),
("runS8({ ...c.input, faults: { endRowsFailAt: 1 } }","runS8({ ...c.input, ...ARENA, faults: { endRowsFailAt: 1 } }"),
("runS8({ kernel: made.k, key: GROUND, seedKey: seedKey(c.seed), rung","runS8({ ...ARENA, kernel: made.k, key: GROUND, seedKey: seedKey(c.seed), rung"),
("    it(`F-CUT holed #330 with","    it(`F-CUT holed #185 with"),
("      const c = fcutHoled(330);","      const c = fcutHoled(185);"),
("runS8({ ...c.input, faults: fault }","runS8({ ...c.input, ...ARENA, faults: fault }"),
])
sub(T+'derivation-unit.test.ts',[
("// The derivation unit (§6.3: \"the cell for S8 blocks and lanes\";","// The derivation unit (§6.3: \"the cell for S8 blocks and lanes\"; since M0-b-03's round S13 the face of the cell's cutting tree, Q241;"),
("harness (fresh, again, the slots reversed, the slots randomly renumbered), every lane and block is keyed by its cell,","harness (fresh, again, the slots reversed, the slots randomly renumbered), every lane and block is keyed by its place in its cell's tree,"),
("describe('blocks and lanes keyed by the cell (§6.3)', () => {\n  it('every lane, block and S8 junction’s address is its kind’s token of a lineage whose unit is one of the district’s cells'","describe('blocks and lanes keyed by the face of the cutting tree, from the cell down (§6.3; Q241)', () => {\n  it('every lane, block and S8 junction’s address is its kind’s token of a face of the tree over one of the district’s cells: a block its face, a lane and its junctions the places 0, 3 and 4 of the face they cut'"),
('''    const r = runS8({ kernel: made.k, key: GROUND, seedKey: seedKey(c.seed), rung: 'CITY', districts: c.districts, ways: c.ways, seams: c.seams, widths: made.widths }, { report: undefined } as never);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    for (const d of c.districts) {
      // The cells: the district's coarse faces in canonical order before S8 (a fresh arena), each lineage
      // (district, S6, ordinal) — the unit of everything S8 makes in it.
''','''    const r = runS8({ kernel: made.k, key: GROUND, seedKey: seedKey(c.seed), rung: 'CITY', districts: c.districts, ways: c.ways, seams: c.seams, widths: made.widths }, { report: undefined } as never);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const named = new Set<Id>();
    for (const d of c.districts) {
      // The cells: the district's coarse faces in canonical order before S8 (a fresh arena), each lineage
      // (district, S6, ordinal). A cell's first face is its index 0; a face's children are its indices 1 and 2, a further
      // part of a stopped one 7 and up.
'''),
('''      const expected = new Map<Id, string>();
      for (const h of cellHashes) {
        for (let i = 0; i < 2_000; i += 1) {
          const lh = lineageHash({ arena: GROUND, unit: h, stage: STAGES.S8, epoch: 0, index: i, reroll: 0 });
          for (const kind of ['way', 'block', 'junction']) expected.set(addressOf(kind, lh, GROUND), kind);
        }
      }
''','''      const expected = new Map<Id, string>();
      const at = (unit: LineageHash, index: number): LineageHash => lineageHash({ arena: GROUND, unit, stage: STAGES.S8, epoch: 0, index, reroll: 0 });
      const reached = new Set(r.value.infill.report.districts.find((x) => x.district === d.district.id)?.faces.map((x) => x.face));
      const walk = (face: LineageHash): void => {
        if (!reached.has(addressOf('face', face, GROUND))) return;
        expected.set(addressOf('block', face, GROUND), 'block');
        expected.set(addressOf('way', at(face, 0), GROUND), 'way');
        for (const i of [3, 4]) expected.set(addressOf('junction', at(face, i), GROUND), 'junction');
        for (const i of [1, 2, 7, 8, 9]) walk(at(face, i));
      };
      for (const h of cellHashes) walk(at(h, 0));
      expect([...expected.values()].filter((kind) => kind === 'block')).toHaveLength(reached.size);
      for (const [id, kind] of expected) if (kind === 'junction') named.add(id);
'''),
("    for (const j of r.value.infill.junctions) expect(j.id.startsWith('junction:')).toBe(true);","    expect(r.value.infill.junctions.length).toBeGreaterThan(0);\n    for (const j of r.value.infill.junctions) expect(named.has(j.id), j.id).toBe(true);"),
("import { seedKey, STAGES, type Plat } from '@plat/kernel';","import { seedKey, STAGES, type LineageHash, type Plat } from '@plat/kernel';"),
("import { addressOf, lineageHash, type Id }","import { addressOf, lineageHash, type Id }"),
])
