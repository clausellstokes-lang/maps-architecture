// longrun-fusion.mts <from> <n> <workers> <out.json> <city|test> — seeds from … from + n − 1 of the fusion bench, both runs,
// through the harness's own task pool, written as SeedRecords (plain data: a concatenation of chunks folds once to the
// monolithic run's report). Copied into the tree's plat/ by longrun.sh; the `test` size is a smoke of the script.
import { renameSync, writeFileSync } from 'node:fs';
import { RUN_KINDS, runTasks, tasksOf } from './bench/src/fusion/index.ts';
const [fromS, nS, workersS, out, size] = process.argv.slice(2);
const from = Number(fromS), n = Number(nS), workers = Number(workersS);
if (!Number.isInteger(from) || !Number.isInteger(n) || from < 1 || n < 1 || out === undefined) throw new Error('usage: longrun-fusion.mts <from> <n> <workers> <out.json> <city|test>');
const small = size === 'test';
const sizes = { from, seeds: n, runs: [...RUN_KINDS], frameHa: small ? 900 : null, walledHa: small ? 30 : null } as const;
const t0 = Date.now();
const records = await runTasks(tasksOf(sizes), workers, (d, t) => { console.log(`${String(d)}/${String(t)} runs, ${((Date.now() - t0) / 60000).toFixed(1)} min`); });
writeFileSync(`${out}.tmp`, JSON.stringify({ ...sizes, records }));
renameSync(`${out}.tmp`, out);
