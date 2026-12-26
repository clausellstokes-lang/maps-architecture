exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
sub('packages/model/test/digest/leaf-snapshot.json',[('bd44817dffc93be5b06b7d7faa1d0a71','c42ddebce9deef6d44f8c9ed8393020e')])
sub('packages/layout/test/fields/cuts.test.ts',[("    expect([placeInOrder(0, 'd:7', order, H), last]).toEqual([2 / 22, 20 / 22]);","    expect(placeInOrder(0, 'd:7', order, H)).toBeCloseTo(2 / 22, 14);\n    expect(last).toBeCloseTo(20 / 22, 14);")])
sub('packages/layout/test/pipeline/base/table.test.ts',[
("    const fields = { prosperity: named('prosperity', [['district:1', 2, 0.2], ['district:2', 1, 0.9], ['district:3', 0, 0.5]]), density:","    const { bands } = input.fields.prosperity;\n    const fields = { prosperity: { ...named('prosperity', [['district:1', 2, 0.2], ['district:2', 1, 0.9], ['district:3', 0, 0.5]]), bands }, density:")])
