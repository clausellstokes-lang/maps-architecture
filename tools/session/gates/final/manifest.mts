// manifest.mts <plat> — the two long tiers' manifests as the tree has them now: digest, jobs with their units' names, the edge suite's built fixtures.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const load = (p: string): Promise<any> => import(pathToFileURL(join(process.argv[2], p)).href);
const { manifest } = await load('bench/src/tier-jobs/index.ts');
const { EDGE_FIXTURES } = await load('packages/testkit/src/edge/index.ts');
const fixtures = EDGE_FIXTURES.filter((f: any) => f.milestone === undefined).length;
const { manifestDigest } = await load('bench/src/tier-jobs/cli.ts');
const out: any = {};
for (const tier of ['nightly', 'milestone']) {
  const m = manifest(tier, process.argv[2]);
  const jobs: any[] = [];
  for (const j of m.jobs) {
    let units: string[] = [];
    try {
      units = (await j.units(j.size?.n)).map((u: any) => u.name);
    } catch {
      units = []; // a job not built yet has none
    }
    jobs.push({ name: j.name, item: j.item, units, fixtures });
  }
  out[tier] = { digest: await manifestDigest(m), jobs };
}
console.log(JSON.stringify(out));
process.exit(0);
