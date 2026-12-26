import { pathToFileURL } from 'node:url';
const ROOT = process.cwd(); const im = (p: string): Promise<any> => import(pathToFileURL(`${ROOT}/${p}`).href);
const L = await im('packages/layout/src/index.ts'); const F = await im('packages/layout/test/growth/s5ab/sitefix.ts'); const K = await im('packages/kernel/src/index.ts');
const FAM: any = { flat: [L.FLAT_BLUEPRINT], river: [L.RIVER_BLUEPRINT], r60: [F.RELIEF_60], r60c: [F.RELIEF_60, 'coarse'], r3000: [F.RELIEF_3000] };
const { riverStrategy } = await im('packages/site/src/index.ts'); const { loadWorkLimits } = await im('packages/tables/src/index.ts');
for (const t of process.argv.slice(2)) {
  const [f, s] = t.split(':'); const registry = L.createRegistry(); L.registerBase(registry); let bp = { ...FAM[f][0], rings: 'drawn' };
  if (FAM[f][1] === 'coarse') { const wl = loadWorkLimits(); registry.river.set('coarse', Object.freeze({ rivers(b: any, terrain: any, water: any, ctx: any, k: any) { const limit = L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl); return riverStrategy({ hydroCoarsen: true, hydroCellsLimit: limit }).rivers(b, terrain, water, ctx, k); } })); bp = { ...bp, river: 'coarse' }; }
  const t0 = Date.now(); const out = L.run(registry, { ...bp, seed: Number(s) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const g = out.model.data.get('s5.growth'); const b = g?.stages.at(-1); const cl = (b?.outside?.clusters.clusters ?? []).reduce((x: number, c: any) => x + c.landCm2, 0);
  console.log(t, Date.now() - t0, 'ms bugs', JSON.stringify(out.report.bugs.map((x: any) => `${K.stageText(x.stage)} ${x.cls} ${String(x.detail ?? '').slice(0, 160)}`)), 'cells off', b?.boundary && ((b.boundary.landCm2 + cl - b.boundary.askedCm2) / g.slice.lattice.cellAreaCm2).toFixed(2));
}
