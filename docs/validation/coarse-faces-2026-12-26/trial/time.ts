// S5's milliseconds on one town, wall and CPU: the first run of a fresh process, and the median of the three after it. args: <kind> <seed> [opts]
import { stageText } from '@plat/kernel';
import { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, RIVER_BLUEPRINT, run } from '../src/index.js';
import { RELIEF_60, RELIEF_3000 } from '../test/growth/s5ab/sitefix.js';
const [kind, seed] = process.argv.slice(2);
const bp: any = ({ flat: FLAT_BLUEPRINT, river: RIVER_BLUEPRINT, relief60: RELIEF_60, relief3000: RELIEF_3000 } as any)[kind];
const w: number[] = [], c: number[] = [];
for (let i = 0; i < 4; i += 1) {
  const registry = createRegistry(); registerBase(registry);
  const product = registry.products.get('base') as any;
  product.stages.splice(product.stages.findIndex((s: any) => stageText(s.id) === 'S6'));
  const at = product.stages.findIndex((s: any) => stageText(s.id) === 'S5'), st = product.stages[at];
  product.stages[at] = Object.freeze({ ...st, run: (a: any, b: any) => { const u = process.cpuUsage(), t = process.hrtime.bigint(); const r = st.run(a, b); w.push(Number(process.hrtime.bigint() - t) / 1e6); const v = process.cpuUsage(u); c.push((v.user + v.system) / 1000); return r; } });
  run(registry, { ...bp, seed: Number(seed) }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
}
const med = (l: number[]): number => l.slice(1).sort((a, b) => a - b)[1];
console.log(kind, seed, 'first', w[0].toFixed(0), c[0].toFixed(0), 'later', med(w).toFixed(0), med(c).toFixed(0));
