import { derive } from '/home/user/wt-join/plat/bench/src/fusion/runs.ts';
const [kind, seed] = process.argv.slice(2); const t = performance.now(); let err = ''; let r: any; try { r = derive(kind as never, Number(seed), {} as never); } catch (e: any) { err = String(e?.message ?? e).slice(0, 200); }
console.log(kind, seed, 'whole', Math.round((performance.now() - t) / 1000), 's', err, JSON.stringify([...(r?.model?.refusals ?? [])].map(([k, v]: any) => [k, v.code])).slice(0, 200));
