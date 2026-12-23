// time.mts <fixture> <config> <seed> <round> <tree>: S1 of one town, stopped after S1; the town is derived twice in one process and the second is timed
import { baseArena, run } from 'TREE/packages/layout/src/index.ts';
import { stageText } from 'TREE/packages/kernel/src/index.ts';
import { spikeRegistry } from 'TREE/bench/src/site/compose.ts';
import { fixtureNamed } from 'TREE/bench/src/site/fixtures.ts';
const [f, c, s, r, v] = process.argv.slice(2); const fx = fixtureNamed(f)!; let all = 0, stage = 0; class Stop extends Error {}
for (let q = 0; q < 2; q += 1) { const cap: any = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() }; const reg: any = spikeRegistry({ config: c as any }, cap); const p = reg.products.get('base');
  p.stages.splice(0, p.stages.length, ...p.stages.map((z: any) => Object.freeze({ ...z, run(i: any, x: any) { if (stageText(z.id) !== 'S1') throw new Stop(); const t = performance.now(); const o = z.run(i, x); stage = performance.now() - t; return o; } })));
  const bp: any = c === 'coarse' ? { ...fx.blueprint, river: 'coarse' } : fx.blueprint; const t0 = performance.now(); try { run(reg, { ...bp, seed: Number(s) }, { kind: 'all' }, { arenas: () => [baseArena(bp)] }); } catch (e) { if (!(e instanceof Stop)) throw e; } all = performance.now() - t0; }
console.log(JSON.stringify({ id: `${f} ${c} ${s}`, r: Number(r), v, all: Math.round(all), stage: Math.round(stage) }));
