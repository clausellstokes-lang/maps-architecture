import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, type BaseBlueprint } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { coarseRiverStrategy } from '../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../src/site/fixtures.ts';
/** A town S1 to `last`; `site`: S3's site before the slice is made (the hook of s3Slice's caller is not there, so the site is caught from the slice). */
export function town(kind: string, seed: number, ha?: string, last = 'S4'): any {
  const base0: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : kind === 'flat' ? FLAT_BLUEPRINT : { ...riverOn(kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000), ...(kind.endsWith('c') ? { river: 'coarse' } : {}) };
  const HA = (ha ?? '').split(':').map(Number); const base: any = HA.length === 2 ? { ...base0, size: { ...base0.size, areaHa: HA[0] }, walledHa: HA[1] } : base0;
  const registry = createRegistry(); registerBase(registry); if (kind.endsWith('c')) registry.river.set('coarse', coarseRiverStrategy({} as never));
  const stages = registry.products.get('base')?.stages ?? []; const order = ['S0', 'S1', 'S3', 'S4', 'S5', 'S6', 'S8']; const log: string[] = [];
  stages.forEach((s: any, i) => { const id = stageText(s.id); if (order.indexOf(id) > order.indexOf(last)) stages[i] = { ...s, inputsOf: () => null } as never; else { const f = s.run; stages[i] = { ...s, run: (a: any, b: any) => { const o = f(a, b); if (!o.ok) log.push(`${id} ${o.code} ${o.detail}`); return o; } } as never; } });
  const { model, report } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }) as any;
  return { slice: model.data.get('s3.slice'), s4: model.data.get('s4'), model, report, log };
}
