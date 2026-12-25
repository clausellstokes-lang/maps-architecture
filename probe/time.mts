import { load } from './lib.mts';
const { slice, river, relief60 } = await load(process.argv[2]);
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
for (const [n, bp, seed] of [['river', river, 9], ['rivert', test(river), 1], ['relief60t', test(relief60), 1], ['relief60t', test(relief60), 5], ['relief60', relief60, 1]] as any) { const t = performance.now(); const { s, bugs } = slice(bp, seed); console.log(n, seed, Math.round(performance.now() - t), s.gates.length, bugs); }
