// the cost's parts on one town, each read 15 times warm and once cold: node cost.mjs kind:seed...
import { stageText, checkStageEnd, resolve, idOf } from '@plat/kernel';
import { baseArena, createRegistry, registerBase, run } from '@plat/layout';
import { fixtureBlueprint } from 'PLAT/bench/src/fusion/runs.ts';
import { fixtureNamed, sized } from 'PLAT/bench/src/site/fixtures.ts';
const G = globalThis as any; G.__arms = () => {};
const med = (f: () => void): number[] => { const x: number[] = []; for (let i = 0; i < 16; i++) { const a = performance.now(); f(); x.push(performance.now() - a); } const c = x[0]; x.shift(); x.sort((a, b) => a - b); return [+c.toFixed(1), +x[7].toFixed(1)]; };
for (const spec of process.argv.slice(2)) { const [kind, seed] = spec.split(':'); const registry = createRegistry(); registerBase(registry); const product = registry.products.get('base') as any;
  product.stages.splice(0, product.stages.length, ...product.stages.map((s: any) => stageText(s.id) !== 'S8' ? s : { ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }));
  const bp: any = kind === 'integrated' ? fixtureBlueprint({}) : sized(fixtureNamed(kind)!.blueprint, 'city');
  G.__rows = (h: any) => { const p = h.arenas[0]; let rows: any; const all = med(() => { rows = h.stageEndRows(h.arenas, h.all.values()); }); let sr: any; const walk = med(() => { sr = h.storedRefs(h.all.values()); });
    const refs = sr.refs; const isLive = (i: string) => sr.live.has(i);
    console.log(spec, h.name, 'cold/warm ms  all', all, 'walk', walk, 'bare', med(() => checkStageEnd(p)), '+refs', med(() => checkStageEnd(p, { refs })), '+live', med(() => checkStageEnd(p, { isLive })), 'resolve', med(() => { for (const r of refs) resolve(p, r, p.key); })); return rows; };
  run(registry, { ...bp, seed: Number(seed) } as any, { kind: 'all' } as any, { arenas: () => [baseArena(bp)] } as any); }
void idOf;
