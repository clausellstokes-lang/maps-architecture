// manifest.mts <plat> — the two long tiers' manifests as the tree has them now: digest, budget, jobs with the number of their units.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const load = (p: string): Promise<any> => import(pathToFileURL(join(process.argv[2], p)).href);
const { manifest } = await load('bench/src/tier-jobs/index.ts');
const { manifestDigest } = await load('bench/src/tier-jobs/cli.ts');
const out: any = {};
for (const tier of ['nightly', 'milestone']) {
  const m = manifest(tier, process.argv[2]);
  out[tier] = { digest: await manifestDigest(m), budget: m.budget, jobs: m.jobs.map((j: any) => ({ name: j.name, item: j.item, size: j.size?.n ?? null })) };
}
console.log(JSON.stringify(out));
process.exit(0);
