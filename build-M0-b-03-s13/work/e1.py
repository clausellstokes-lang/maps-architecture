R='/home/user/maps-architecture/plat/'
def sub(f,pairs):
    p=R+f; t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:80])
        t=t.replace(a,b)
    open(p,'w').write(t)
p=R+'packages/layout/src/fields/cuts.ts'
t=open(p).read()
i=t.index('/**\n * The town\'s quarters as its cuts were taken')
t=t[:i]+'''/** The town's quarters in order (`FieldBands.order`, §2.5). */
type QuarterOrder = NonNullable<FieldBands['order']>;

/**
 * The record of the town's quarters beside the cuts they were taken with: each district's mean and its land in cells, in
 * the order the districts are handed in (S6's, by lineage). A district that owns no face of the field is left out: S8
 * refuses such a town before it reads a value (C-0443 (3)).
 */
export function quarterOrder(field: Pick<ScalarField, 'field' | 'faces'>, districts: readonly { readonly id: Id }[]): QuarterOrder {
  const out: QuarterOrder = [];
  for (const { id } of districts) {
    const own = field.faces.filter((fv) => fv.owner === id);
    if (own.length > 0) out.push({ district: id, mean: districtValue(field, id), land: own.reduce((n, fv) => n + fv.cells, 0) });
  }
  return out;
}

/** Lifts a quotient's two sides over `ratio`'s floor; a power of two, so that no digit of either changes. */
const LIFT = 2 ** 40;

/**
 * A quarter's place in the order of its town's quarters (§4.5), in [0, 1]: the share of the quarters' land that is poorer than it.
 * Another quarter's land counts by a linear ramp over the difference of the two means, 0 at −`hysteresis` and 1 at
 * +`hysteresis`; its own counts by half. So p = Σ land · clamp(difference + h, 0, 2h) / (2h · Σ land), its own difference 0; with
 * h = 0 the ramp is a step, a half at equal means. `mean` is the quarter's mean as it is now, `order` the recorded others.
 * The bands' default cuts are the shares of the land below each band, so a row is read at p between them. A half where
 * no quarter has land.
 */
export function placeInOrder(mean: number, district: Id, order: Readonly<QuarterOrder>, hysteresis: number): number {
  const over = (d: number): number => (hysteresis > 0 ? Math.max(0, Math.min(2 * hysteresis, d + hysteresis)) : d > 0 ? 1 : d < 0 ? 0 : 0.5);
  const whole = hysteresis > 0 ? 2 * hysteresis : 1;
  let poorer = 0;
  let land = 0;
  for (const q of order) {
    poorer += q.land * over(q.district === district ? 0 : mean - q.mean);
    land += q.land;
  }
  const p = ratio(poorer * LIFT, whole * land * LIFT, 'count');
  return p.ok ? Math.min(1, p.value) : 0.5;
}
'''
t=t.replace('''// default cuts of bands.json stand (`from: 'default'`).
import''','''// default cuts of bands.json stand (`from: 'default'`).
//
// A QUARTER'S OWN READING (M0-b-03, hardening round S13; J866). A quarter's mean lies further in than the cells it is made of, so
// a town's quarters read by their means come out almost alike and none is ever rich. S8 reads a quarter at its place in the
// order of the town's quarters instead (`placeInOrder`), between the bands' default cuts; the order is recorded beside the cuts
// (`quarterOrder`), on the prosperity record alone.
import''')
open(p,'w').write(t)
sub('packages/layout/src/fields/pass1.ts',[
('import { cutPoints, fieldBands, quartersInOrder }','import { cutPoints, fieldBands, quarterOrder }'),
('''    const cutBands: FieldBands = fieldBands(fc.field, cut, cells.bands, cells.shares, cells.hysteresis, opts.epoch ?? 0);
    // the quarters' order stands beside the cuts it was taken with (§4.5)
    const bands: FieldBands = fc.field === 'prosperity' ? { ...cutBands, order: quartersInOrder({ field: fc.field, faces }, districts.districts) } : cutBands;
''','''    const bands: FieldBands = fieldBands(fc.field, cut, cells.bands, cells.shares, cells.hysteresis, opts.epoch ?? 0);
    // the prosperity record alone holds the order of the town's quarters, taken with its cuts
    if (fc.field === 'prosperity') bands.order = quarterOrder({ field: fc.field, faces }, districts.districts);
'''),
('''    b.f64(f.bands.order?.length ?? 0);
    for (const q of f.bands.order ?? []) {
      b.text(q.district);
      b.f64(q.mean);
      b.f64(q.land);
    }
''','''    if (f.bands.order === undefined) continue;
    b.f64(f.bands.order.length);
    for (const q of f.bands.order) {
      b.text(q.district);
      b.f64(q.mean);
      b.f64(q.land);
    }
'''),
])
sub('packages/model/src/records/districts.ts',[
('''  /** The prosperity record's alone (§4.5): the town's quarters as the cuts were taken, in lineage order: each its mean value and its land in cells. */
''','''  /**
   * On the prosperity record alone: the town's quarters as the cuts were taken, in lineage order, each with its mean value
   * and its land in cells of the field. S8 reads a quarter's band by its place among them (§4.5, §4.6). Absent elsewhere.
   */
'''),
])
sub('packages/layout/src/pipeline/base.ts',[
('export { districtValue };\n','/** A district\'s mean of a field (fields/cuts.ts). */\nexport { districtValue };\n'),
('''  if (order === undefined) throw new Error('S8: the town has no order of its quarters (§4.5)');
''','''  if (order === undefined) throw new Error('S8: the prosperity bands hold no order of the quarters (FieldBands.order)');
'''),
('      prosperity: placeInOrder(','      // its place among the town\'s quarters, not its mean: the rows are read there between the bands\' default cuts\n      prosperity: placeInOrder('),
])
