// bars.mts <out.jsonl> <first> <last>: the item's bar read seed by seed (test/growth/s5ab/bar.ts: `grow(flatFixture(seed))`, `violations`),
// with ROOT's own checks.ts on ROOT's own town: every violation's text, so that the kinds can be counted on the tree and on the base.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
const ROOT = process.env.ROOT ?? '/home/user/maps-scratch/waves/check-M0-c-04/s16/mirror';
const L: any = await import(`${ROOT}/packages/layout/src/index.ts`);
const C: any = await import(`${ROOT}/packages/layout/test/growth/s5ab/checks.ts`);
const S: any = await import(`${ROOT}/packages/layout/test/growth/s5ab/support.ts`);
const [,, out, first, last] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).seed) : []);
for (let seed = Number(first); seed <= Number(last); seed += 1) {
  if (done.has(seed)) continue;
  const rec: any = { seed }; const t0 = Date.now();
  try {
    const g = S.grow(L.flatFixture(seed));
    rec.bad = C.violations(g);
    for (const x of g.growth.stages) if (x.trace !== null && x.trace.traced.report.course?.laid !== true) rec.bad.push(`seed ${String(seed)}: stage ${String(x.k)}: not on its course: ${String(x.trace.traced.report.course?.why)}`);
    rec.stages = g.growth.stages.map((x: any) => ({ k: x.k, walled: x.walled, n: x.count.n, c: x.crossings.length, roads: x.roads.length, unserved: x.unserved.map((u: any) => u.why), short: x.short, shared: x.shared ? [x.shared.stretches.map((q: any) => Math.round(q.lengthCm / 100)), x.shared.why] : null }));
    rec.rings = g.site.land.stagesHa;
  } catch (e) { rec.threw = String(e).slice(0, 600); }
  rec.ms = Date.now() - t0;
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
