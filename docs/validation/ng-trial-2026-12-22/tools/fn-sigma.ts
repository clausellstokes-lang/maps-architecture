// tsx fn-sigma.ts <out.json> <kinds> <seedFrom> <seeds> <perKind> : the signature faces' raw cuts (start, first-frame start, attempt, fillet, bends, corner, length)
import { writeFileSync } from 'node:fs';
import { runTask, signatureTasks, type FullRecord } from './src/bentcut/index.js';
const [out, kinds, from, n, per] = process.argv.slice(2); const K = kinds.split(','); const rows: unknown[] = [];
for (let s = Number(from); s < Number(from) + Number(n); s += 1) for (const t of signatureTasks(Number(per), s)) { if (!K.includes(t.kind)) continue; const r = runTask(t) as FullRecord; rows.push({ kind: r.kind, i: r.i, seed: s, setup: r.setup, refused: r.refused, blocks: r.counts?.blocks ?? null, missed: r.counts?.missed ?? null, cuts: r.cuts }); }
writeFileSync(out, JSON.stringify(rows)); console.log('faces', rows.length);
