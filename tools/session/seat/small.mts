// small.mts <kind> <areaHa> <walledHa> <seeds> <out.jsonl>: S1 to S5; ways by class and stage, one JSON line a town (Q315)
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
const [kind, area, walled, seeds, out] = process.argv.slice(2);
const b0: any = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
const base: any = { ...b0, size: { ...b0.size, areaHa: Number(area) }, walledHa: Number(walled) };
for (const seed of seeds.split(',').map(Number)) {
  const log: string[] = []; let th = ''; let m: any; const t0 = performance.now();
  try {
    const registry = createRegistry(); registerBase(registry); const stages: any = registry.products.get('base')?.stages ?? [];
    stages.forEach((s: any, i: number) => { const id = stageText(s.id); if (['S6', 'S7', 'S8', 'S9'].includes(id)) { stages[i] = { ...s, inputsOf: () => null }; return; } const f = s.run; stages[i] = { ...s, run: (inp: any, ctx: any) => { const o = f(inp, ctx); if (!o.ok) log.push(`${id} ${o.code} ${String(o.detail).slice(0, 200)}`); return o; } }; });
    ({ model: m } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] } as never) as any);
  } catch (e) { th = String((e as Error).stack).split('\n').slice(0, 3).join(' ').slice(0, 300); }
  const h: Record<string, number> = {}; const ws: any[] = m?.data?.get('ways') ?? [];
  for (const w of ws) { const k = `${w.class ?? w.kind}@${w.growthStage ?? '?'}`; h[k] = (h[k] ?? 0) + 1; }
  const g = m?.data?.get('s5.growth');
  appendFileSync(out, JSON.stringify({ kind, seed, area: Number(area), walled: Number(walled), walls: (m?.data?.get('enceintes') ?? []).length, h, keys: seed === 1 ? Object.keys(ws[ws.length - 1] ?? {}) : undefined, stages: (g?.stages ?? []).map((s: any) => [s.k, s.walled, s.c ? undefined : Object.fromEntries(Object.entries(s).filter(([k, v]: any) => typeof v !== 'object' || Array.isArray(v)).map(([k, v]: any) => [k, Array.isArray(v) ? 'len ' + v.length : v]))]), sum: Math.round(performance.now() - t0), log, th }) + '\n');
}
