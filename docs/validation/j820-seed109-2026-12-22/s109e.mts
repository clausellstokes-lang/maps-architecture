import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.cwd();
const at = (p: string) => pathToFileURL(join(root, p)).href;
const S: any = await import(at('bench/src/site/index.ts'));
const [fx, cfg, ...seeds] = process.argv.slice(2);
(globalThis as any).zzCut = (x: any) => console.log('cut', JSON.stringify(x));
(globalThis as any).zzBranch = { push: (b: any) => console.log('branch', b.entity, JSON.stringify(b.bad)) };
for (const s of seeds) {
  const t = performance.now();
  const d = S.deriveSpike(S.fixtureNamed(fx), Number(s), cfg);
  console.log(JSON.stringify({ fx, cfg, seed: Number(s), s: ((performance.now() - t) / 1000).toFixed(1), bugs: d.report.bugs, stages: [...d.capture.stageMs.keys()], batches: d.capture.batches.map((b: any) => [b.stage, b.committed, b.code]) }).slice(0, 3000));
}
