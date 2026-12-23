// One harness index's answer, asked in a short child under the loader the tier's units themselves run under (M0-t-00
// hardening round S3, Q262): does it export `run`, or how does it fail to load? The timing phase's measuring process is
// a bundle run by plain node, which cannot resolve a harness's source index.ts, so the phase never imports one there.
//   corepack pnpm exec tsx --conditions=plat-source bench/src/timing-phase/harnessProbe.ts <index.ts>
// prints one marked line (whatever else the harness prints as it loads) and exits 0; preflight.ts reads the line.
import { pathToFileURL } from 'node:url';
import { PROBE_MARK } from './probeMark.js';

const index = process.argv[2] ?? '';
let answer: { readonly run: boolean } | { readonly error: string };
try {
  const mod = (await import(pathToFileURL(index).href)) as Record<string, unknown>;
  answer = { run: typeof mod['run'] === 'function' };
} catch (e) {
  answer = { error: e instanceof Error ? e.message : String(e) };
}
process.stdout.write(`\n${PROBE_MARK}${JSON.stringify(answer)}\n`, () => process.exit(0));
