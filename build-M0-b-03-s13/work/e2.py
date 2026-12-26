exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
sub('bench/src/fusion/runs.ts',[
('''    // The integrated run's districts are grouped by the town's recorded prosperity bands (FieldBands, §4.5; C-0270 (4)).
''','''    // The integrated run's districts are grouped by the band S8 reads each in (§4.5; C-0270 (4)).
'''),
('''/** The integrated run's band of a district: its pass-1 prosperity (M0-x-04's `districtValue`) cut by the town's FieldBands. */
function bandOfDistrict(fields: FieldsPass1, id: Id): string {
  const { order = [], hysteresis } = fields.prosperity.bands;
  const mean = districtValue(fields.prosperity, id);
  const over = (q: (typeof order)[number]): number => (q.district === id ? 0.5 : Math.max(0, Math.min(1, (mean - q.mean + hysteresis) / (2 * hysteresis))));
  const land = order.reduce((n, q) => n + q.land, 0);
  return bandOf(order.reduce((n, q) => n + q.land * over(q), 0) / land, defaultBandCuts());
}
''','''/**
 * The integrated run's band of a district: that of its place in the order of the town's quarters, between the default cuts, as
 * S8 reads it. The place is worked out here again from the recorded order: the share of the quarters' land that is poorer, a
 * mean within the hysteresis of its own in part, its own land by half.
 */
function bandOfDistrict(fields: FieldsPass1, id: Id): string {
  const { order, hysteresis } = fields.prosperity.bands;
  if (order === undefined) throw new RangeError('fusion: the prosperity bands hold no order of the quarters');
  const mean = districtValue(fields.prosperity, id);
  let [poorer, land] = [0, 0];
  for (const q of order) {
    const gap = mean - q.mean;
    let share = 0.5;
    if (q.district !== id && Math.abs(gap) >= hysteresis) share = gap > 0 ? 1 : gap < 0 ? 0 : 0.5;
    else if (q.district !== id) share = 0.5 + gap / (2 * hysteresis);
    poorer += share * q.land;
    land += q.land;
  }
  return bandOf(land > 0 ? poorer / land : 0.5, defaultBandCuts());
}
'''),
])
