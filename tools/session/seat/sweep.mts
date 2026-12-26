// sweep.mts <kind> <areaHa> <walledHa> <seeds> <out.jsonl>: S1 to S6 with the rings drawn, one JSON line a town
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
import { RELIEF_60, RELIEF_3000, riverOn } from '../src/site/fixtures.ts';
const [kind, area, walled, seeds, out] = process.argv.slice(2);
const b0: any = kind === 'river' ? RIVER_BLUEPRINT : kind === 'flat' ? FLAT_BLUEPRINT : riverOn(kind === 'relief-60' ? RELIEF_60 : RELIEF_3000);
const base: any = { ...b0, size: { ...b0.size, areaHa: Number(area) }, walledHa: Number(walled), rings: 'drawn' };
for (const seed of seeds.split(',').map(Number)) {
  const log: string[] = []; const ms: Record<string, number> = {}; const t0 = performance.now(); let th = ''; let m: any;
  try {
    const registry = createRegistry(); registerBase(registry); const stages: any = registry.products.get('base')?.stages ?? [];
    stages.forEach((s: any, i: number) => { const id = stageText(s.id); if (id === 'S8' || id === 'S9') { stages[i] = { ...s, inputsOf: () => null }; return; } const f = s.run; stages[i] = { ...s, run: (inp: any, ctx: any) => { const a = performance.now(); const o = f(inp, ctx); ms[id] = Math.round((ms[id] ?? 0) + performance.now() - a); if (!o.ok) log.push(`${id} ${o.code} ${String(o.detail).slice(0, 300)}`); return o; } }; });
    ({ model: m } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] } as never) as any);
  } catch (e) { th = String((e as Error).stack).split('\n').slice(0, 4).join(' ').slice(0, 400); }
  const n = (k: string): number => (m?.data?.get(k) ?? []).length;
  const g = m?.data?.get('s5.growth');
  appendFileSync(out, JSON.stringify({ kind, seed, area: Number(area), walled: Number(walled), walls: n('enceintes'), gates: n('gates'), ways: n('ways'), districts: n('districts'), stages: (g?.stages ?? []).map((s: any) => [s.k, s.walled, Math.round((s.boundary?.areaCm2 ?? 0) / 1e8)]), ms, sum: Math.round(performance.now() - t0), log, th }) + '\n');
}
