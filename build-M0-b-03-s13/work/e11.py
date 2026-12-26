exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
D='packages/layout/test/infill/'
sub(D+'planner/corner.test.ts',[
("import { describe, expect, it } from 'vitest';\nimport { cutCells","import { loadTable } from '@plat/tables';\nimport { describe, expect, it } from 'vitest';\nimport { cutCells"),
('''    // |A–foot| well over 50 × cut.flattenM: the share governs; heights between the two must flatten.
    const { flattenCm } = cutCells();
''','''    // A face so deep that |A–foot| ≈ 13 000 is over 50 × cut.flattenM: the share governs; heights between the two must flatten.
    const { flattenCm } = cutCells();
    const deep = { rings: [ring([[0, 0], [20_000, 0], [20_000, 14_000], [0, 12_500]])] };
    expect(0.02 * 12_500).toBeGreaterThan(flattenCm);
'''),
("      const p = asCut(planCut(lean(900), CTX, streamsFor(seed)));\n      if (p.far === null) continue;\n      if (p.cut.heightCm >= flattenCm","      const p = asCut(planCut(deep, CTX, streamsFor(seed)));\n      if (p.far === null) continue;\n      if (p.cut.heightCm >= flattenCm"),
])
sub(D+'plan/ground.test.ts',[
('''    // A bent sliver 6 m wide: its box is 20 m wide.
    const hook = [P(0, 0), P(600, 0), P(600, 1400), P(2000, 1400), P(2000, 2000), P(0, 2000)];
''','''    // A bent sliver 5 m wide: its box is far over the floor.
    const hook = [P(0, 0), P(500, 0), P(500, 1500), P(2000, 1500), P(2000, 2000), P(0, 2000)];
'''),
('''    const first = (p: DistrictPlan): unknown[] => p.report.rungs.filter((r) => r.face === p.report.faces[0].face).map((r) => [r.rung, r.attempt, r.outcome, r.why]);
    expect(first(off)).toEqual([['pre', 0, 'refused', 'contact'], ['a', 0, 'cut', undefined]]);
    expect(first(on)).toEqual([['pre', 0, 'refused', 'contact'], ['a', 0, 'refused', 'floor'], ['a', 1, 'cut', undefined]]);
''','''    const face = on.report.rungs.find((r) => r.why === 'floor')?.face;
    const there = (p: DistrictPlan): unknown[] => p.report.rungs.filter((r) => r.face === face).map((r) => [r.rung, r.attempt, r.outcome, r.why]);
    expect(there(off)).toEqual([['pre', 0, 'refused', 'contact'], ['a', 0, 'cut', undefined]]);
    expect(there(on)).toEqual([['pre', 0, 'refused', 'contact'], ['a', 0, 'refused', 'floor'], ['a', 1, 'cut', undefined]]);
'''),
('''  const HOW: Partial<PlanHow> = { spines: fromV, settled: true };
''','''  const HOW: Partial<PlanHow> = { spines: fromV, settled: true };
  /** The west field's own back lane is refused, which is warned of too. */
  const REFUSED = { W_DEEP_SPINE_REFUSED: 1 };
'''),
("[{ read: good.counts.settled.read, moved: 1, lost: 0 }, {}]);","[{ read: 1, moved: 1, lost: 0 }, REFUSED]);"),
("    const again = good.counts.settled.read;\n    expect(again).toBeGreaterThan(0);\n",""),
("[{ read: again, moved: 0, lost: again }, { W_BLOCK_SEED_LOST: again }]","[{ read: 1, moved: 0, lost: 1 }, { ...REFUSED, W_BLOCK_SEED_LOST: 1 }]"),
("      expect(p.blockFaces, why).toEqual(one(PARTS, { ...HOW, settled: false }).blockFaces.map((b, i) => ({ ...b, land: p.blockFaces[i].land })));\n    }\n    expect(again, 'the west field alone').toBe(1);\n","      const west = (x: DistrictPlan): unknown => x.blockFaces.find((b) => b.seeds.length === 1);\n      expect(west(p), why).toEqual(west(before));\n    }\n"),
("expect([good.told, good.lost, good.report]).toEqual([[], [0, 0], {}]);","expect([good.told, good.lost, good.report]).toEqual([[['W_DEEP_SPINE_REFUSED', 1]], [0, 0], REFUSED]);"),
("expect(x.told, end).toEqual([['W_BLOCK_SEED_LOST', 1]]);","expect(x.told, end).toEqual([['W_DEEP_SPINE_REFUSED', 1], ['W_BLOCK_SEED_LOST', 1]]);"),
("      expect(x.lost.map((n, i) => (i === x.at ? n : -n))).toEqual(x.lost.map((_, i) => (i === x.at ? 1 : -0)));\n      expect([x.report, x.list]).toEqual([{ W_BLOCK_SEED_LOST: 1 }, [['W_BLOCK_SEED_LOST', 1]]]);","      expect(x.lost).toEqual(x.lost.map((_, i) => (i === x.at ? 1 : 0)));\n      expect([x.report, x.list]).toEqual([{ ...REFUSED, W_BLOCK_SEED_LOST: 1 }, [['W_BLOCK_SEED_LOST', 1], ['W_DEEP_SPINE_REFUSED', 1]]]);"),
(", at: planned.indexOf(west), sum: results.flatMap((x) => (x.ok ? [x.value.report.warnings] : [])) };",", at: planned.indexOf(west) };"),
])
