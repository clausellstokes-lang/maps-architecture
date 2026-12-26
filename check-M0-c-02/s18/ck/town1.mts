// town1.mts <family> <seed> <out dir>: one town S1 to S5 by the session's town.mts, and every layCourse call of it dumped.
// family: river | rivers (30 ha, 6 walled; run with HA=30:6) | relief-60 | relief-60c | relief-3000
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const [family, seed, out] = process.argv.slice(2);
const kind = family === 'rivers' ? 'river' : family;
const sink: unknown[] = [];
(globalThis as { __CK_DUMP?: unknown[] }).__CK_DUMP = sink;
const line = `${out}/${family}-${seed}.jsonl`;
writeFileSync(line, '');
process.argv = [process.argv[0], process.argv[1], kind, seed, '0', line];
await import('./town.mts');
writeFileSync(`${out}/${family}-${seed}.dump.json.gz`, gzipSync(JSON.stringify(sink), { level: 4 }));
