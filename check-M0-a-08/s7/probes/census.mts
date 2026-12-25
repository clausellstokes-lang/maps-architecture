// P8: the runner's family of one primitive on one tree. usage: tsx census.mts <root> <primitive> <n> <out.json>
import { writeFileSync } from 'node:fs';
const [root, name, nS, out] = process.argv.slice(2);
const tk = await import(`${root}/packages/testkit/src/index.ts`);
await tk.loadOracles();
const t0 = Date.now();
const r = tk.runFuzz(name, Number(nS));
writeFileSync(out, JSON.stringify({ name, n: Number(nS), runs: r.runs, ok: r.ok, skipped: r.skipped, refused: r.refused, crashes: r.crashes, hangs: r.hangs, invalid: r.invalid, bugs: r.bugs.length, notes: r.notes, oracle: r.oracle, warnings: r.warnings, failures: (r.failures ?? []).slice(0, 12), ms: Date.now() - t0 }));
console.log(name, JSON.stringify({ ok: r.ok, skipped: r.skipped, refused: r.refused, crashes: r.crashes, hangs: r.hangs, invalid: r.invalid, notes: r.notes, oracle: r.oracle }));
