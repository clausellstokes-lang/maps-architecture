// a whole town, then the stage-end rows on its finished arena, each timed: town.mts <plat dir> <kind> <seed> [river]
import { appendFileSync } from 'node:fs';
const [W, kind, seed, river] = process.argv.slice(2);
const A = await import(`${W}/packages/kernel/src/arena/index.ts`); const I = await import(`${W}/packages/kernel/src/invariants/index.ts`);
const { derive } = await import(`${W}/bench/src/fusion/runs.ts`);
const t0 = performance.now(); const d: any = derive(kind as any, Number(seed), river ? { river: true } : {}); const t1 = performance.now();
const plats = d.model?.plats ?? d.run?.model?.plats ?? (d.plat ? [['ground', d.plat]] : []);
for (const [name, p] of plats) for (let i = 0; i < 2; i++) {
  const s0 = performance.now(); const rows = I.checkStageEnd(p); const s1 = performance.now(); const ci = I.checkCI(p); const s2 = performance.now();
  const bad = [...rows, ...ci].filter((r: any) => r.class === 'hard' && !r.holds).map((r: any) => `${r.name}: ${r.problems.length} ${r.problems[0]?.slice(0, 120)}`);
  const line = JSON.stringify({ kind, seed, river: !!river, plat: String(name), pairs: p.slots.pair.live, records: [0, 1, 2, 3, 4].map((l) => p.slots.face[l].live), deriveS: Math.round((t1 - t0) / 1000), stageEndMs: Math.round(s1 - s0), ciMs: Math.round(s2 - s1), rows: rows.map((r: any) => `${r.name} ${r.holds}`), bad });
  console.log(line); appendFileSync('/home/user/maps-scratch/q230/out/towns.jsonl', line + '\n');
}
if (!plats.length) console.log('keys', Object.keys(d));
