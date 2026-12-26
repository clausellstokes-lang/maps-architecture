// PLAT_BENCH_OUT=<dir> tsx fn-phasea.ts <towns dir> <seeds> : fusion-ng phase a through its own entry, each seed's record and doc read from fn-town.ts's dump (made by the same derive, statsDoc and measure)
import { readFileSync } from 'node:fs';
import { run } from './src/fusion-ng/index.js';
const [dir, n] = process.argv.slice(2);
const nan = (o: Record<string, unknown>): void => { for (const k of ['p5', 'median', 'share4']) if (o[k] === null) o[k] = Number.NaN; };
const code = await run(['--phase', 'a', '--seeds', n], { out: process.env.PLAT_BENCH_OUT as string, runSeed: (s) => { const j = JSON.parse(readFileSync(`${dir}/integrated-${String(s)}.json`, 'utf8')); nan(j.record.junction); return { record: j.record, doc: j.doc }; } });
console.log('exit', code);
