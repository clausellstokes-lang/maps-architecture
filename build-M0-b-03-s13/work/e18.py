exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
F='bench/test/fusion/'
sub(F+'derive.test.ts',[
("import { stageOneReach, districtValue,","import { stageOneReach, districtValue,"),
("import { beforeAll, describe, expect, it } from 'vitest';\nimport { derive,","import { beforeAll, describe, expect, it } from 'vitest';\nimport { placeInOrder } from '../../../packages/layout/src/fields/cuts.js';\nimport { derive,"),
("their ramp bands (C-0034; C-0270 (2)), the integrated run's bands (C-0270 (4)),","their ramp bands (C-0034; C-0270 (2)), the integrated run's bands (C-0270 (4); M0-b-03 S13 LINE 5: by place in the order),"),
("  it('banded by the district’s pass-1 prosperity cut by the town’s FieldBands; the corpus on S6’s faces, before S8', () => {","  it('banded by the district’s place in the order of the town’s quarters, between the default cuts, as S8 reads it; the corpus on S6’s faces, before S8', () => {"),
("    for (const x of districts) expect(d.ins.bandOf.get(x.id)).toBe(bandOf(districtValue(fields.prosperity, x.id), fields.prosperity.bands));\n","    const { order = [], hysteresis } = fields.prosperity.bands;\n    expect(order.map((q) => q.district)).toEqual(districts.map((x) => x.id));\n    for (const x of districts) expect(d.ins.bandOf.get(x.id), x.id).toBe(bandOf(placeInOrder(districtValue(fields.prosperity, x.id), x.id, order, hysteresis), defaultBandCuts()));\n    // Which is not the band of its mean, by the town's cuts or by the default ones.\n    expect(districts.some((x) => d.ins.bandOf.get(x.id) !== bandOf(districtValue(fields.prosperity, x.id), fields.prosperity.bands))).toBe(true);\n    expect(districts.some((x) => d.ins.bandOf.get(x.id) !== bandOf(districtValue(fields.prosperity, x.id), defaultBandCuts()))).toBe(true);\n"),
])
sub(F+'hausdorff.test.ts',[
("    expect(base.driftMaxCm).toBeGreaterThan(1);\n    expect(base.driftMaxCm).toBeLessThanOrEqual(S8S9_BOUND_CM);\n","    // The largest distance is reported, no clause: at a sharp tip the exact edge S8 records and the served one end metres apart (M0-a-09 S23).\n    expect(base.driftMaxCm).toBeGreaterThan(1);\n    expect(base.driftBeyond).toBe(0);\n"),
("the stop kerb’s drift within it, the exact share","the recorded edge’s sliver within it, the exact share"),
("        expect(h.driftMaxCm, at).toBeLessThanOrEqual(S8S9_BOUND_CM + 1e-9);\n","        expect(h.driftSliverMaxCm, at).toBeLessThanOrEqual(S8S9_BOUND_CM + 1e-9);\n"),
])
sub(F+'drift.test.ts',[
(" * self-check, C-0439 (3)): a split block is one of more than one seed, every seed compared once; drifted, drift beyond and\n"," * self-check, C-0439 (3)): a split block is one of more than one seed, every seed compared once, and every further part of a\n * block that lists its land with an edge of its own (M0-b-03 S13 LINE 6); drifted, drift beyond and\n"),
("  const blockFaces = (d.model.data.get('infill') as { blockFaces: { block: string; kerb: Pt[]; seeds: Pt[] }[] }).blockFaces;\n  const lanes = laneBands(d);\n  const rows = blockFaces.map((b) => blockDrift(stopKerb(b as never), working.get(b.block) ?? [], lanes, b.seeds));\n",
"""  const { blockFaces } = d.model.data.get('infill') as S8Output['infill'];
  /** Each piece of a block against the edge recorded for it, by itself. */
  const rows = blockFaces.map((b) => {
    const halves = (b.land ?? []).filter((x) => x.kind === 'half');
    const further = (b.land ?? []).filter((x) => x.kind === 'further');
    const edges = [...(halves.length > 0 ? halves.map((x) => x.kerb) : b.seeds.map(() => stopKerb(b))), ...further.map((x) => x.kerb)];
    expect((working.get(b.block) ?? []).length).toBe(edges.length);
    const each = (working.get(b.block) ?? []).map((w, i) => blockDrift(edges[i], [w], []));
    return { rows: each.flatMap((x) => x.rows), seedless: 0, pieces: edges.length };
  });
"""),
("    compared: blockFaces.reduce((n, b) => n + b.seeds.length, 0),\n","    compared: rows.reduce((n, r) => n + r.pieces, 0),\n"),
("import { describe, expect, it } from 'vitest';\nimport {\n  bandPolygon,","import type { S8Output } from '@plat/layout';\nimport { describe, expect, it } from 'vitest';\nimport {\n  bandPolygon,"),
])
sub('bench/test/bentcut/fcut.test.ts',[
("  it('the bounded run’s depth-0 ladder is the whole run’s: the same rungs, kernel calls, outcome and faces left', { timeout: 600_000 }, () => {\n    let compared = 0;\n    for (const kind of ['concave', 'holed'] as const) {\n      for (let i = 0; i < 4; i += 1) {",
"  it('the bounded run’s depth-0 ladder is the whole run’s: the same rungs, kernel calls, outcome and faces left', { timeout: 600_000 }, () => {\n    let compared = 0;\n    for (const kind of ['concave', 'holed'] as const) {\n      for (let i = 0; i < 12; i += 1) {"),
("        expect(db.rungs.filter((r) => r.face === addr)).toEqual(dw.rungs.filter((r) => r.face === addr));\n","        // A face that stops draws its interior in the whole run alone (the bounded one's deep factor): a spine is no rung of the ladder.\n        expect(db.rungs.filter((r) => r.face === addr)).toEqual(dw.rungs.filter((r) => r.face === addr && r.rung !== 'deep'));\n"),
("        if (top?.outcome === 'cut' || top?.outcome === 'slit') compared += 1;\n      }\n    }\n    expect(compared).toBeGreaterThan(2);","        if (top?.outcome === 'cut' || top?.outcome === 'slit') compared += 1;\n      }\n    }\n    expect(compared).toBeGreaterThan(6);"),
("""    let deeper = 0;
    // holed #28 of seed 5: a ladder below depth 0 costs more kernel calls (2) than the face's own (1).
""","""    let deeper = 0;
    // The arena's ladder, whose count of a face is above one: holed #28 of seed 5 has a ladder below depth 0 that costs more
    // kernel calls than the face's own. The registered fabric counts the one lane it writes.
"""),
("      const r = runFull(t);\n      const fd = faceDistrict(faceAt(t.kind, t.i, t.seed).polygon, districtSeed(t.kind, t.seed, t.i));\n      const own = runS8(fd.input, NO_REPORT);","      for (const form of [{}, ARENA]) {\n      const r = runFull(t, { s8: (input, ctx) => runS8({ ...input, ...form }, ctx) });\n      const fd = faceDistrict(faceAt(t.kind, t.i, t.seed).polygon, districtSeed(t.kind, t.seed, t.i));\n      const own = runS8({ ...fd.input, ...form }, NO_REPORT);"),
("      if (faces.some((f) => f.depth > 0 && f.kernelCalls > top)) deeper += 1;\n    }","      if (faces.some((f) => f.depth > 0 && f.kernelCalls > top)) deeper += 1;\n      if (form !== ARENA) expect(r.ladders.maxCalls).toBeLessThanOrEqual(1);\n      }\n    }"),
])
