// census8.mts <out.jsonl> <jobs.json>: the base registration whole (S1 … S8), one record a town: the run's bugs, what S5 shared, and what the later stages hold.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { town } from './town.mts';
const [,, out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
for (const o of JSON.parse(readFileSync(jobs, 'utf8'))) {
  if (done.has(JSON.stringify(o))) continue;
  let rec: any; const t0 = Date.now();
  try {
    const t = town({ ...o, upTo: 'S8' }); const g = t.out.model.data.get('s5.growth');
    const data = t.out.model.data;
    rec = { o, bugs: t.bugs, warnings: (t.out.report.warnings ?? []).length, keys: [...data.keys()].sort().map((k: string) => { const v: any = data.get(k); return [k, Array.isArray(v) ? v.length : typeof v === 'object' && v !== null ? Object.keys(v).length : typeof v]; }),
      shared: g?.stages?.[1]?.shared ? { st: g.stages[1].shared.stretches.map((x: any) => Math.round(x.lengthCm / 100)), why: g.stages[1].shared.why } : null };
  } catch (e) { rec = { o, threw: String((e as Error).stack).slice(0, 1500) }; }
  rec.ms = Date.now() - t0;
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
