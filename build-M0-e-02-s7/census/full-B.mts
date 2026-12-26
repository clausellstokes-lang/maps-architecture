// Whole towns S1 to S6, one JSON line each: node full-<tag>.mjs <out.jsonl> <part> <parts> <list>
import { baseArena, createRegistry, registerBase, run, RIVER_BLUEPRINT } from '@plat/layout';
import { stageText } from '@plat/kernel';
import { riverStrategy } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/packages/site/src/hydro/index.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '/home/user/maps-scratch/waves/build-M0-e-02-s7/mB/plat/bench/src/site/fixtures.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
const [out, partS, partsS, list] = process.argv.slice(2);
const done = new Set<string>(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
readFileSync(list, 'utf8').trim().split('\n').forEach((l, i) => {
  if (i % Number(partsS) !== Number(partS)) return;
  const [kind, seed] = l.trim().split(/\s+/); const id = `${kind}-${seed}`; if (done.has(id)) return;
  const base: any = kind === 'river' ? RIVER_BLUEPRINT : riverOn(kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000);
  const registry = createRegistry(); registerBase(registry);
  if (kind.endsWith('c')) registry.river.set('base', riverStrategy({ hydroCoarsen: true }) as never);
  const stages = registry.products.get('base')!.stages as any[]; const rec: any = { id, stages: {} };
  stages.forEach((s, k) => {
    const name = stageText(s.id);
    if (!['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].includes(name)) { stages[k] = { ...s, inputsOf: () => null, run: () => ({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'enough', warnings: [] }) }; return; }
    stages[k] = { ...s, run: (inp: any, ctx: any) => { const r = s.run(inp, ctx); rec.stages[name] = r.ok ? 'ok' : `${r.code} ${r.detail}`.slice(0, 160); if (name === 'S4' && r.ok) { rec.bridges = r.value.bridges.filter((b: any) => b.state === 'built').length; rec.sites = r.value.bridges.length; rec.ways = r.value.ways.length; } return r; } };
  });
  try { run(registry, { ...base, seed: Number(seed) } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }); } catch (e) { rec.end = String((e as Error).message).slice(0, 160); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
});
