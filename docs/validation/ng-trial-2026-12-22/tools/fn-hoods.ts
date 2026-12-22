// FN_P=<prosperity> tsx fn-hoods.ts <out.json> <seeds> : fusion-ng phase b's hood runs with the blocks kept; src/fusion-ng/hoods-fn.ts is hoods.ts with its prosperity read from FN_P
import { writeFileSync } from 'node:fs';
import { loadNgFacesFile } from '@plat/testkit';
import { runHood } from './src/fusion-ng/hoods-fn.js';
const [out, n] = process.argv.slice(2); const ng = loadNgFacesFile('packages/testkit/baselines/ng-faces.json'); const rows: unknown[] = [];
for (let s = 0; s < Number(n); s += 1) for (const hood of [...ng.hoods].sort((a, b) => a.id - b.id)) { const r = runHood({ hood, seed: 1, seedIndex: s, size: { frameHa: null, walledHa: null } }); rows.push({ hood: r.hood, template: r.template, seedIndex: s, setup: r.setup, refused: r.refused, outline: r.outline, blocks: r.blocks, lanes: r.lanes }); }
writeFileSync(out, JSON.stringify(rows)); console.log('hood runs', rows.length);
