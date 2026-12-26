// one240.mts <kind> <areaHa> <walledHa | 0> <seeds>: S1 to S6 with the rings drawn; one line a town
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
const [kind, area, walled, seeds] = process.argv.slice(2);
const b0: any = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
const base: any = { ...b0, size: { ...b0.size, areaHa: Number(area) }, ...(Number(walled) > 0 ? { walledHa: Number(walled) } : {}), rings: 'drawn' };
for (const seed of seeds.split(',').map(Number)) {
  const registry = createRegistry(); registerBase(registry); const log: string[] = []; const t0 = performance.now();
  const stages: any = registry.products.get('base')?.stages ?? [];
  stages.forEach((s: any, i: number) => { const id = stageText(s.id); if (id === 'S8' || id === 'S9') { stages[i] = { ...s, inputsOf: () => null }; return; } const f = s.run; stages[i] = { ...s, run: (inp: any, ctx: any) => { const o = f(inp, ctx); if (!o.ok) log.push(`${id} ${o.code} ${String(o.detail).slice(0, 260)}`); return o; } }; });
  let th = ''; let m: any; try { ({ model: m } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] } as never) as any); } catch (e) { th = String((e as Error).stack).split('\n').slice(0, 4).join(' ').slice(0, 500); }
  console.log(kind, seed, area, walled, 'walls', (m?.data?.get('enceintes') ?? []).length, 'ways', (m?.data?.get('ways') ?? []).length, 'gates', (m?.data?.get('gates') ?? []).length, Math.round(performance.now() - t0) + ' ms', log.join(' ; '), th);
}
