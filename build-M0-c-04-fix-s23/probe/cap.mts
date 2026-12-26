import { pathToFileURL } from 'node:url';
const ROOT = process.cwd();
const im = (p: string): Promise<any> => import(pathToFileURL(`${ROOT}/${p}`).href);
const L = await im('packages/layout/src/index.ts'); const { HA_CM2 } = L;
const { deriveThroughS5, RELIEF_60 } = await im('packages/layout/test/growth/s5ab/sitefix.ts');
const FAM: any = { r60: RELIEF_60, r60d: { ...RELIEF_60, rings: 'drawn' }, flat: L.FLAT_BLUEPRINT, riverd: { ...L.RIVER_BLUEPRINT, rings: 'drawn' }, flatd: { ...L.FLAT_BLUEPRINT, rings: 'drawn' } };
const ha = (n: number) => +(n / HA_CM2).toFixed(2);
for (const t of process.argv.slice(2)) {
  const [f, s] = t.split(':'); const { growth: g, bugs } = deriveThroughS5(FAM[f], Number(s), 'default');
  console.log(t, bugs.length, 'asked', g.slice.site.land.stagesHa.map((h: number) => +h.toFixed(1)));
  for (const x of g.stages) console.log('  k', x.k, x.walled, x.boundary && [ha(x.boundary.askedCm2), ha(x.boundary.landCm2), ha(x.boundary.enclosureCm2), ha(x.boundary.looseCm2 ?? 0)], x.shared ? JSON.stringify({ n: x.shared.stretches.length, w: x.shared.why, l: x.shared.land }) : '');
  for (const key of Object.keys(g)) if (/cap|s5d|streets/i.test(key)) console.log('  ', key);
  const c = (g as any).capacity ?? (g as any).growth?.capacity;
  if (c) for (const d of c) console.log('  cap', d.k, d.topUp, ha(d.check.demandCm2), ha(d.check.shortfallCm2), ha(d.check.landCm2), ha(d.check.builtCm2));
}
