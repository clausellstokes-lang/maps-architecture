// @ts-nocheck
import { appendFileSync } from 'node:fs';
const [plat, out, fam, ha, walled, ...seeds] = process.argv.slice(2);
const L = await import(plat + '/packages/layout/src/index.ts'); const K = await import(plat + '/packages/kernel/src/index.ts');
const b0 = fam === 'flat' ? L.FLAT_BLUEPRINT : L.RIVER_BLUEPRINT; const bp = { ...b0, size: { ...b0.size, areaHa: +ha }, walledHa: +walled };
for (const q of seeds) { const reg = L.createRegistry(); L.registerBase(reg); const p = reg.products.get('base');
 p.stages.splice(0, p.stages.length, ...p.stages.map((s) => (['S1','S3','S4','S5'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) }))));
 const r = L.run(reg, { ...bp, seed: +q }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); const s5 = r.model.data.get('s5');
 appendFileSync(out, JSON.stringify({ fam, seed: +q, bugs: r.report.bugs.map((x) => x.stage + x.cls), streets: s5 ? s5.growth.map((g) => g.streets.length) : null }) + '\n'); }
