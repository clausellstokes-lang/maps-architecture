// longrun-edge.mts <fixture index> <from> <n> <out.json> — the edge suite's own runner (testkit/test/edge/support.ts
// runFixture: every run judged against the home's stated outcome, every lawful-input refusal named) over seeds
// from … from + n − 1 of one built fixture's family. Copied into the tree's plat/ by longrun.sh.
import { renameSync, writeFileSync } from 'node:fs';
import { EDGE_FIXTURES, edgeSeed } from './packages/testkit/src/edge/index.ts';
import { runFixture } from './packages/testkit/test/edge/support.ts';
const [iS, fromS, nS, out] = process.argv.slice(2);
const built = EDGE_FIXTURES.filter((f) => f.milestone === undefined);
const i = Number(iS), from = Number(fromS), n = Number(nS);
if (out === undefined || !Number.isInteger(i) || !Number.isInteger(from) || !Number.isInteger(n) || n < 1) throw new Error('usage: longrun-edge.mts <fixture index> <from> <n> <out.json>');
if (i >= built.length) { console.log(`no fixture ${String(i)}: ${String(built.length)} are built`); writeFileSync(out, JSON.stringify({ index: i, none: true })); process.exit(0); }
const seeds = Array.from({ length: n }, (_, k) => edgeSeed(built[i].id, from + k));
const t0 = Date.now();
const run = runFixture(built[i], n, seeds);
writeFileSync(`${out}.tmp`, JSON.stringify({ index: i, built: built.length, from, ms: Date.now() - t0, ...run }));
renameSync(`${out}.tmp`, out);
