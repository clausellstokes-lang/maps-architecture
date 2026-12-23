// the stage roots of the tree as it is: node r0.mjs <out> <last> towns...
import { appendFileSync } from 'node:fs';
import { stageText } from '@plat/kernel';
import { baseArena, createRegistry, registerBase, run } from '@plat/layout';
import { fixtureBlueprint } from 'PLAT/bench/src/fusion/runs.ts';
import { fixtureNamed, sized } from 'PLAT/bench/src/site/fixtures.ts';
const [out, last, ...towns] = process.argv.slice(2);
for (const spec of towns) {
  const [kind, seedS, size = 'city'] = spec.split(':'); const t = size === 'test'; const registry = createRegistry(); registerBase(registry); const product = registry.products.get('base') as any;
  const LIST = ['S1', 'S3', 'S4', 'S5', 'S6', 'S8'], keep = LIST.slice(0, LIST.indexOf(last) + 1);
  product.stages.splice(0, product.stages.length, ...product.stages.map((s: any) => keep.includes(stageText(s.id)) ? s : { ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }));
  const bp: any = kind === 'integrated' || kind === 'river' ? fixtureBlueprint({ ...(t ? { frameHa: 900, walledHa: 30 } : {}), ...(kind === 'river' ? { river: true } : {}) }) : sized(fixtureNamed(kind)!.blueprint, t ? 'test' : 'city');
  const o: any = run(registry, { ...bp, seed: Number(seedS) } as any, { kind: 'all' } as any, { arenas: () => [baseArena(bp)] } as any);
  const hx = (h: any) => [...h].map((x: any) => (x >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 16);
  const s6: any = o.model.data.get('s6'); const named = s6 === undefined ? null : s6.seams.some((s: any) => s.edges.some((e: any) => e.chain.entity === s6.hinterland));
  appendFileSync(out, JSON.stringify({ town: spec, roots: Object.fromEntries([...o.model.stageRoots].map(([k, v]: any) => [k, hx(v)])), hinterlandNamedByASeam: named, bugs: o.report.bugs.map((b: any) => b.stage + ':' + b.cls), lines: o.report.stages.flatMap((s: any) => s.invariants.map((i: any) => `${s.name} ${i.name}:${i.pass}:${i.count}`)) }) + '\n');
}
