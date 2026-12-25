// tsx fn-fillet.ts <out.json> <seeds> <share k/n> : bentcut-ng phase b's own runs with every cut's fillet inputs kept
import { writeFileSync } from 'node:fs';
import { loadNgFacesFile } from '@plat/testkit';
import { runNgTask } from './src/bentcut-ng/index.js';
const [out, n, part] = process.argv.slice(2); const [k, m] = part.split('/').map(Number); const ng = loadNgFacesFile('packages/testkit/baselines/ng-faces.json'); const rows: unknown[] = [];
for (let s = 0; s < Number(n); s += 1) for (const face of ng.faces) if (face.id % m === k) { const r = runNgTask({ face, seed: 1, seedIndex: s, bars: false }); rows.push({ face: face.id, hood: face.hood, template: face.template, s, cuts: r.cuts }); }
writeFileSync(out, JSON.stringify(rows)); console.log('runs', rows.length);
