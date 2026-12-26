import { pathToFileURL } from 'node:url';
const im = (p: string): Promise<any> => import(pathToFileURL(`${process.cwd()}/${p}`).href);
const L = await im('packages/layout/src/index.ts');
const { RELIEF_60 } = await im('packages/layout/test/growth/s5ab/sitefix.ts');
const { edgesWith, GROUND } = await im('packages/layout/test/enceinte/support.ts');
const { stageText } = await im('packages/kernel/src/index.ts');
const F: any = { river: L.RIVER_BLUEPRINT, r60: RELIEF_60 };
for (const t of process.argv.slice(2)) {
  const [f, s] = t.split(':'); const registry = L.createRegistry(); L.registerBase(registry);
  const pr = registry.products.get('base'); const kept = pr.stages.filter((x: any) => ['S1', 'S3', 'S4', 'S5', 'S6'].includes(stageText(x.id))); pr.stages.splice(0, pr.stages.length, ...kept);
  const bp = { ...F[f], rings: 'drawn' };
  const r = L.run(registry, { ...bp, seed: Number(s) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  const plat = r.model.kernel.plat(GROUND);
  const w = (r.model.data.get('gates') as any[]).filter((x) => x.kind === 'water');
  console.log(t, 'bugs', r.report.bugs.length, 'districts', (r.model.data.get('districts') as any[])?.length, w.map((x) => { const e = edgesWith(plat, 'wall_gate', x.id); return `${x.id} ${x.enceinte} edges ${e.length}${e.some((q: any) => q.rows.filter((y: any) => y.role === 'wall').length > 1) ? ' SHARED' : ''}`; }).join('; '));
}
