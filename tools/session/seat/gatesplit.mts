import { RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
const KEY = { layer: 'ground', part: 0 } as const;
for (const L3 of [0, 1]) for (const upto of ['S5', 'S6']) {
  (globalThis as any).__L3 = L3; const registry = createRegistry(); registerBase(registry); const stages: any[] = registry.products.get('base')!.stages as any;
  stages.forEach((s: any, i) => { const id = stageText(s.id); if (id === 'S8' || (upto === 'S5' && id === 'S6')) stages[i] = { ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }; });
  const { model } = run(registry, { ...RIVER_BLUEPRINT, seed: Number(process.argv[2]) } as never, { kind: 'all' } as never, { arenas: () => [baseArena(RIVER_BLUEPRINT)] } as never) as any;
  const p: any = model.kernel.plat(KEY);
  for (const e of model.data.get('enceintes')) { const q = model.kernel.resolve(e.trace, KEY); const hs = q.runs.flat(); const vs = hs.map((h: number) => p.halfEdges.origin[h]);
    const gs = model.data.get('gates').filter((g: any) => g.enceinte === e.id && g.kind !== 'main');
    for (const g of gs) { const b = g.banks.flatMap((r: any) => model.kernel.resolve(r, KEY).vertices ?? []); const [i, j] = b.map((v: number) => vs.indexOf(v)); const xy = (v: number) => [p.vertices.x[v], p.vertices.y[v]];
      const lo = Math.min(i, j), hi = Math.max(i, j); const mid = hi - lo < vs.length / 2 ? vs.slice(lo + 1, hi) : [...vs.slice(hi + 1), ...vs.slice(0, lo)];
      console.log('L3', L3, upto, e.id, g.id, 'banks', b.map(xy), 'between', mid.length, JSON.stringify(mid.slice(0, 4).map(xy)), 'levels', hs.slice(lo, lo + 2).map((h: number) => p.halfEdges.level[h])); } }
}
