import { writeFileSync, existsSync } from 'node:fs';
import { deriveSpike, fixtureNamed, districtReceipt, corpusReceipt } from '../site/index.js';
const [, , out, fx, cfg, first, count] = process.argv;
for (let seed = Number(first); seed < Number(first) + Number(count); seed += 1) {
  const f = `${out}/${fx}-${cfg}-${seed}.json`;
  if (existsSync(f)) continue;
  const t0 = Date.now();
  (globalThis as any).__ex = null;
  const d = deriveSpike(fixtureNamed(fx)!, seed, cfg as never);
  const s6 = (d.model.data.get('s6') as any);
  const S = s6?.s6 ?? s6;
  const ex = (globalThis as any).__ex;
  if (!S?.grow || !ex) { writeFileSync(f, JSON.stringify({ seed, fx, cfg, none: true, keys: [...d.model.data.keys()], ex })); console.log(fx, cfg, seed, 'NONE'); continue; }
  const k = d.model.kernel as any;
  const p = k.plat({ layer: 'ground', part: 0 });
  const water = d.model.data.get('water') as any;
  const grown = S.grow.grown as any[];
  const doc: any = {
    seed, fx, cfg, ms: Date.now() - t0, receipt: districtReceipt(k, p, S), report: S.report, ex, owner: [...S.grow.owner],
    grown: grown.map((q) => ({ o: q.seed.order, kind: q.seed.kind, face: q.seed.face, rate: q.seed.rate, a: q.areaCm2, faces: q.faces, m: q.mergedInto, feature: q.seed.feature })),
    merges: S.grow.merges, kinds: S.districts.map((x: any) => x.kind), quarters: S.quarters.filter((q: any) => q.cityCut).length, stages: Object.fromEntries(d.capture.stageMs),
  };
  try { doc.corpus = corpusReceipt(p, S, water); } catch (e) { doc.corpusErr = String(e); }
  writeFileSync(f, JSON.stringify(doc));
  console.log(fx, cfg, seed, Date.now() - t0, 'ms', S.report.districts, S.report.nd);
}
console.log('done', fx, cfg, first, count);
