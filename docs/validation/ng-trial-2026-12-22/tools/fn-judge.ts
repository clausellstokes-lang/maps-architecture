// tsx fn-judge.ts <hoods.json> ... : the harness's own verdicts (KS, four-arm share) on saved hood runs -> <file>.judge
import { readFileSync, writeFileSync } from 'node:fs';
import { H128 } from '@plat/kernel';
import { measureSeeds, readBaselines } from '@plat/testkit';
import { clausesOf, gateB, hoodDocs, judged, oursB } from './src/fusion-ng/index.js';
const text = readFileSync('packages/testkit/baselines/baselines.json'); const b = readBaselines(text.toString('utf8'), 'b');
for (const f of process.argv.slice(2)) { const docs = hoodDocs(JSON.parse(readFileSync(f, 'utf8')), 5); const o = oursB(docs, { date: '2026-10-04', seed: 1 }); const c = clausesOf(judged(b.rows, H128(text), o, b.info), o, b.rows, gateB); const n = measureSeeds(docs, ['block.countTemplate']); writeFileSync(`${f}.judge`, JSON.stringify({ ...Object.fromEntries(c.map((x) => [x.id, x.ours])), ...Object.fromEntries(n.map((x) => [`${x.metric}/${x.key}`, x])) })); }
