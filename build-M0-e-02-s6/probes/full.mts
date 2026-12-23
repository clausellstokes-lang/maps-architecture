import { deriveSpike } from 'TREE/bench/src/site/compose.ts';
import { fixtureNamed } from 'TREE/bench/src/site/fixtures.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
const [out, ...ids] = process.argv.slice(2); const done = existsSync(out) ? readFileSync(out, 'utf8') : '';
for (const id of ids) { if (done.includes(`"${id}"`)) continue; const [f, c, s] = id.split(' '); const d: any = deriveSpike(fixtureNamed(f)!, Number(s), c as any, 'city'); const r = d.model.data.get('s1')?.report; appendFileSync(out, JSON.stringify({ id, refusals: [...d.model.refusals], fallbacks: r?.fallbacks, dropped: r?.dropped, stageMs: [...d.capture.stageMs].map(([k, v]: any) => [k, Math.round(v)]) }) + '\n'); }
