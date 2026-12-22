// piece.mts <kind> <plat> <out.json> <spec json> — one piece of a final run, through the tree's own bench and nothing else.
// Run from plat/ with tsx and --conditions=plat-source; the bench is imported by path from <plat>, so the script stands outside
// the tree. One thread: the driver (run.py) runs as many pieces side by side as it has workers.
//   fusion       { seeds, size }            both runs of each seed: the harness's SeedRecords, plus the work of S8's batches, which
//                                           the harness does not watch (G12 needs it: their limits come from the table too)
//   site         { seeds, size }            both fixtures, both configurations: { record, times } a derivation, times kept raw (G2)
//   edge         { index, from, n }         one built fixture of the edge suite at n seeds of its own family
//   determinism  { seed, pair, check, legs, size }   the cross-host runs' cells and the in-process checks, before any verdict (G6)
import { renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [kind, plat, out, specText] = process.argv.slice(2);
if (specText === undefined) throw new Error('usage: piece.mts <kind> <plat> <out.json> <spec json>');
const spec = JSON.parse(specText);
const load = (p: string): Promise<any> => import(pathToFileURL(join(plat, p)).href);
const done = (value: unknown): void => {
  writeFileSync(`${out}.tmp`, JSON.stringify(value));
  renameSync(`${out}.tmp`, out);
};
const small = spec.size === 'test';

if (kind === 'fusion') {
  const { derive, measure, RUN_KINDS } = await load('bench/src/fusion/index.ts');
  const records: unknown[] = [];
  const s8: unknown[] = [];
  const size = small ? { frameHa: 900, walledHa: 30 } : {};
  for (const seed of spec.seeds) {
    for (const run of RUN_KINDS) {
      const batches: unknown[] = [];
      // the harness's own hook over the registry, used only to look: S8's kernel façade with every batch's limit and work noted
      const plant = (registry: any): void => {
        const product = registry.products.get('base');
        product.stages.forEach((s: any, i: number) => {
          if (!s.outputs.includes('infill')) return;
          product.stages[i] = Object.freeze({
            ...s,
            run(input: unknown, ctx: any) {
              const tx = (t: any, fn?: any): any => {
                let seen: any = null;
                const r = fn === undefined ? ctx.kernel.tx(t) : ctx.kernel.tx(t, (o: any) => {
                  seen = o;
                  return fn(o);
                });
                // the overlay keeps what was charged even where nothing was committed; null: not known
                batches.push({ level: t.level, limit: t.workLimit, work: seen?.work.total ?? (r.ok ? r.value.record?.work : undefined) ?? (t.ops.length === 0 && fn === undefined ? 0 : null), code: r.ok ? null : r.code });
                return r;
              };
              return s.run(input, { ...ctx, kernel: Object.freeze({ ...ctx.kernel, tx }) });
            },
          });
        });
      };
      // pool.ts's runTask, with the hook
      records.push(measure(derive(run, seed, { ...size, watch: true, plant })));
      s8.push({ seed, run, batches });
    }
  }
  done({ records, s8 });
} else if (kind === 'site') {
  const { spikeTasks, runSpikeTasks, SITE_FIXTURES } = await load('bench/src/site/index.ts');
  const a = { seeds: 1, fixtures: SITE_FIXTURES.map((f: any) => f.name), configs: ['default', 'coarse'], size: small ? 'test' : 'city' };
  const results: unknown[] = [];
  for (const seed of spec.seeds) results.push(...(await runSpikeTasks(spikeTasks({ ...a, first: seed }), 1)));
  done({ results });
} else if (kind === 'edge') {
  const { EDGE_FIXTURES, edgeSeed } = await load('packages/testkit/src/edge/index.ts');
  const { runFixture } = await load('packages/testkit/test/edge/support.ts');
  const built = EDGE_FIXTURES.filter((f: any) => f.milestone === undefined);
  const f = built[spec.index];
  if (f === undefined) throw new Error(`no fixture ${spec.index}: ${built.length} are built`);
  const t0 = performance.now();
  const run = runFixture(f, spec.n, Array.from({ length: spec.n }, (_, k) => edgeSeed(f.id, spec.from + k)));
  done({ index: spec.index, built: built.length, from: spec.from, ms: Math.round(performance.now() - t0), ...run });
} else if (kind === 'determinism') {
  const d = await load('bench/src/determinism/index.ts');
  const cfg = { ...d.defaultConfig(), seeds: [spec.seed], pairs: spec.pair ? 1 : 0, checks: spec.check ? 1 : 0, legs: spec.legs, size: spec.size, jobs: 1, timing: false };
  const crosshost = await d.runCrossHostSharded(cfg);
  const seeds = await d.runSeedTasks(cfg);
  done({ cfg, crosshost, seeds, report: d.buildReport(cfg, crosshost, seeds) });
} else throw new Error(`no kind ${kind}`);
process.exit(0);
