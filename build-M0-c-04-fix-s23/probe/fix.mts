import { pathToFileURL } from 'node:url';
const ROOT = process.cwd();
const im = (p: string): Promise<any> => import(pathToFileURL(`${ROOT}/${p}`).href);
const { flatFixture, HA_CM2 } = await im('packages/layout/src/index.ts');
const { insideRing } = await im('packages/layout/src/siting/geom.ts');
const { baseRun } = await im('packages/layout/test/growth/s5ab/support.ts');
const mr = await im('packages/layout/src/growth/mainRoads.ts');
const TWO = { rings: { walls: 2, growth: 1.6 } };
const ha = (n: number) => +(n / HA_CM2).toFixed(2);
const C: [string, number, any][] = [['900/90 s1', 1, { frameAreaHa: 900, walledHa: 90, ...TWO }], ['400/60 s1', 1, { frameAreaHa: 400, walledHa: 60, ...TWO }], ['400/60 s1 one', 1, { frameAreaHa: 400, walledHa: 60 }], ['400/60 s2', 2, { frameAreaHa: 400, walledHa: 60, ...TWO }], ['CITY s2', 2, TWO], ['240/200 s2', 2, { frameAreaHa: 240, walledHa: 200, ...TWO }], ['900 s1', 1, { frameAreaHa: 900, ...TWO }]];
for (const [n, s, o] of C) {
  const b = baseRun(flatFixture(s, o));
  const g = mr.runS5ab({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
  if (!g.ok) { console.log(n, 'REFUSED', g.code, g.detail); continue; }
  const l = b.slice.lattice; const walls = g.value.stages.filter((x: any) => x.wall).map((x: any) => x.wall);
  const inW = walls.map((w: any) => { let c = 0; for (let i = 0; i < l.points.length; i += 1) if (l.interior[i] === 1 && l.water[i] === 0 && insideRing(w, l.points[i])) c += 1; return ha(c * l.cellAreaCm2); });
  console.log(n, 'asked', b.slice.site.land.stagesHa.map((h: number) => +h.toFixed(1)), 'in walls', inW);
  for (const x of g.value.stages) console.log('   k', x.k, x.walled, x.boundary && ['asked', ha(x.boundary.askedCm2), 'land', ha(x.boundary.landCm2), 'encl', ha(x.boundary.enclosureCm2), 'folded', x.boundary.folded], x.shared ? JSON.stringify({ len: x.shared.stretches.map((q: any) => Math.round(q.lengthCm / 100)), why: x.shared.why, added: ha(x.shared.land.addedCm2) }) : '', x.foldedInto, 'roads', x.roads.length, 'n', x.count.n);
}
