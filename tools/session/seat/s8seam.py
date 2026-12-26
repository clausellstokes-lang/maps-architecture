"""python3 s8seam.py <worktree> : M0-e-06's receipts and report read a ribbon town as M0-e-04 S8 makes it (the session's seam of that round)"""
import sys
W=sys.argv[1]+'/plat/bench/'
def ed(p,prs):
    f=W+p; t=open(f,encoding='utf-8').read()
    for a,b in prs:
        assert t.count(a)==1,(p,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t); print('ok',p,len(prs))
ed('src/site/receipts.ts',[
("""export interface DistrictReceipt {
  readonly landHa: number;
  readonly nd: number;
  readonly districts: number;
  readonly countLaw: boolean;
""","""export interface DistrictReceipt {
  /** The count law's land (ha) and N_d: in a ribbon town the land inside its last wall. */
  readonly landHa: number;
  readonly nd: number;
  /** Every district, and how many of them stand outside a ribbon town's last wall, beside N_d (`S6Report.apart`). */
  readonly districts: number;
  readonly apart: number;
  readonly countLaw: boolean;
"""),
("""  readonly samplesInDistricts: number;
  readonly wards: number;
  /** Median areas (ha) of the gate and bridgehead wards and of every district; null when none. */
  readonly wardMedianHa: number | null;
  readonly townMedianHa: number;
  readonly wardsBelow: boolean | null;
""","""  readonly samplesInDistricts: number;
  /** Points on a scrap of a ribbon town's land, the hinterland's by rule (`S6Report.leftOpen`): no sample. */
  readonly samplesOpen: number;
  readonly wards: number;
  /** Median areas (ha): the gate and bridgehead wards' (null when none), the districts' N_d counts, every district's. */
  readonly wardMedianHa: number | null;
  readonly insideMedianHa: number;
  readonly townMedianHa: number;
  /** The wards' median against that of the districts N_d counts. */
  readonly wardsBelow: boolean | null;
"""),
("""  // reservation, the wall strips, water) — never in an unowned face, an S1 land component's face or the hinterland.
""","""  // reservation, the wall strips, water) — never in an unowned face, an S1 land component's face or the hinterland, but
  // for the scraps a ribbon town leaves to it: a face of its no larger than all of them together is no sample.
"""),
("""  let inDistrict = 0;
  for (let x""","""  let inDistrict = 0;
  let open = 0;
  const left = s6.report.leftOpen;
  for (let x"""),
("""      if (loc.on !== 'face') continue;
      samples += 1;
      const h = p.faces[loc.level].owner[loc.face];
      const owner = h >= 0 ? idOf(p, h) : null;
      if (owner""","""      if (loc.on !== 'face') continue;
      const h = p.faces[loc.level].owner[loc.face];
      const owner = h >= 0 ? idOf(p, h) : null;
      if (owner === s6.hinterland && left.parts > 0 && ringsCm2(faceRings(p, loc.level, loc.face)) <= left.areaCm2) {
        open += 1;
        continue;
      }
      samples += 1;
      if (owner"""),
("""  const town = alive.map((d) => d.areaCm2 / 1e8);
  const wm = wards.length === 0 ? null : median(wards);
""","""  const town = alive.map((d) => d.areaCm2 / 1e8);
  const apart = new Set(s6.report.apart);
  const inside = median(alive.filter((d) => !apart.has(d.seed.order)).map((d) => d.areaCm2 / 1e8));
  const wm = wards.length === 0 ? null : median(wards);
"""),
("""    districts: s6.districts.length,
    countLaw: Math.abs(s6.districts.length - s6.report.nd) <= 1,
""","""    districts: s6.districts.length,
    apart: apart.size,
    countLaw: Math.abs(s6.districts.length - apart.size - s6.report.nd) <= 1,
"""),
("""    samplesInDistricts: inDistrict,
    wards: wards.length,
    wardMedianHa: wm,
    townMedianHa: median(town),
    wardsBelow: wm === null ? null : wm < median(town),
""","""    samplesInDistricts: inDistrict,
    samplesOpen: open,
    wards: wards.length,
    wardMedianHa: wm,
    insideMedianHa: inside,
    townMedianHa: median(town),
    wardsBelow: wm === null ? null : wm < inside,
"""),
("""/** §4.5's bars on one run: containment, the count law (± 1), the gate and bridgehead wards against the town. */
""","""/** The area (cm²) of a face given by its rings, its holes taken off. */
function ringsCm2(rings: readonly (readonly LatticePoint[])[]): number {
  let twice = 0;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) twice += ring[j].x * ring[i].y - ring[i].x * ring[j].y;
  return Math.abs(twice) / 2;
}

/** §4.5's bars on one run: containment, the count law (± 1), the gate and bridgehead wards against the town inside its last wall. */
"""),
])
ed('src/site/report.ts',[
("""    samplesInDistricts: ds.reduce((s, r) => s + D(r).samplesInDistricts, 0),
""","""    samplesInDistricts: ds.reduce((s, r) => s + D(r).samplesInDistricts, 0),
    samplesOpen: ds.reduce((s, r) => s + D(r).samplesOpen, 0),
"""),
("""  const offBy = ds.map((r) => D(r).districts - D(r).nd);
""","""  // a ribbon town's districts outside its last wall stand beside N_d
  const inside = (r: RunRecord): number => D(r).districts - D(r).apart;
  const offBy = ds.map((r) => inside(r) - D(r).nd);
"""),
("""    medianDistricts: ds.length === 0 ? null : quantiles(ds.map((r) => D(r).districts)).p50,
""","""    medianDistricts: ds.length === 0 ? null : quantiles(ds.map(inside)).p50,
    medianApart: ds.length === 0 ? null : quantiles(ds.map((r) => D(r).apart)).p50,
"""),
])
f=W+'src/site/report.ts'; t=open(f,encoding='utf-8').read(); i=t.index('medianTownHa:'); j=t.index('.p50',i)+4; old=t[i:j]; new=old.replace('medianTownHa','medianInsideHa').replace('townMedianHa','insideMedianHa'); assert old!=new and 'insideMedianHa' in new
t=t[:i]+new+', '+old+t[j:]; open(f,'w',encoding='utf-8').write(t); print(t[i-60:i+len(new)+len(old)+20])
ed('test/site/fold.test.ts',[
("districts: { landHa: 100, nd: 11, districts: 12, countLaw: true,","districts: { landHa: 100, nd: 11, districts: 12, apart: 0, countLaw: true,"),
("samplesInDistricts: 44, wards: 4, wardMedianHa: 3, townMedianHa: 5,","samplesInDistricts: 44, samplesOpen: 0, wards: 4, wardMedianHa: 3, insideMedianHa: 5, townMedianHa: 5,"),
("""  const grown = (kind: string, ha: number, merged = -1) => ({ seed: { kind }, faces: []""","""  const grown = (order: number, kind: string, ha: number, merged = -1) => ({ seed: { kind, order }, faces: []"""),
("""  const s6 = (nd: number, kinds: [string, number, number?][]): S6Output =>
""","""  const s6 = (nd: number, kinds: [string, number, number?][], apart: number[] = []): S6Output =>
"""),
("report: { landHa: 100, nd, unowned: 0, leftovers: 1, belowFloor: 2, merges: 3 },","report: { landHa: 100, nd, unowned: 0, leftovers: 1, belowFloor: 2, merges: 3, apart, leftOpen: { parts: 0, areaCm2: 0 } },"),
("grow: { grown: kinds.map(([kind, ha, m]) => grown(kind, ha, m)) },","grow: { grown: kinds.map(([kind, ha, m], i) => grown(i, kind, ha, m)) },"),
("""    // a riverbank or market seed is no ward
""","""    // a riverbank or market seed is no ward; a ribbon town's districts outside its last wall are none of those N_d counts
    const out: [string, number][] = [['gate', 3], ['market', 5], ['remainder', 7], ['leftover', 1], ['leftover', 1.5], ['leftover', 2]];
    const rib = districtReceipt(k, plat, s6(3, out, [3, 4, 5]));
    expect([rib.districts, rib.apart, rib.countLaw]).toEqual([6, 3, true]);
    expect([rib.wardMedianHa, rib.insideMedianHa, rib.townMedianHa, rib.wardsBelow]).toEqual([3, 5, 2.5, true]);
    expect(districtReceipt(k, plat, s6(6, out, [3, 4, 5])).countLaw).toBe(false);
"""),
("""  it('gateWards: 9 of 10 below the town passes""","""  it('countLaw reports the districts N_d counts, those outside a ribbon town\\'s last wall beside them', () => {
    const recs = SEEDS.map((s) => good(s, { districts: { ...(good(s).districts as NonNullable<RunRecord['districts']>), districts: 19, apart: 7, nd: 11, insideMedianHa: 9 } }));
    const g = foldGroup('relief-60', 'default', recs);
    expect(g.bars.countLaw.numbers).toMatchObject({ minOffBy: 1, maxOffBy: 1, medianDistricts: 12, medianApart: 7, medianNd: 11 });
    expect(g.bars.gateWards.numbers).toMatchObject({ medianWardHa: 3, medianInsideHa: 9, medianTownHa: 5 });
  });

  it('gateWards: 9 of 10 below the town passes"""),
])
ed('test/site/compose.test.ts',[
("""    expect(wide.samplesContained).toBeLessThan(wide.samples);
""","""    expect(wide.samplesContained).toBeLessThan(wide.samples);
    // a scrap of a ribbon town's land is no sample: only where the stage left one, and no face larger than all of them
    const read = (parts: number, areaCm2: number) => districtReceipt(d.model.kernel, p, { ...s6, perimeter: [...frame], report: { ...s6.report, leftOpen: { parts, areaCm2 } } });
    const all = read(1, Infinity);
    expect([all.samplesContained, all.samples + all.samplesOpen]).toEqual([all.samples, wide.samples + wide.samplesOpen]);
    expect(all.samplesOpen).toBeGreaterThan(wide.samplesOpen);
    for (const none of [read(0, Infinity), read(1, 1)]) expect([none.samplesOpen, none.samples]).toEqual([0, all.samples + all.samplesOpen]);
"""),
])
ed('test/site/spike.test.ts',[("leftovers: 0, belowFloor: 0, merges: 0 }, grow: { grown: [] } }","leftovers: 0, belowFloor: 0, merges: 0, apart: [], leftOpen: { parts: 0, areaCm2: 0 } }, grow: { grown: [] } }")])
