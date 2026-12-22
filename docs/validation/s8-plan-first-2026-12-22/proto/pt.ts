// node pt.mjs file : pinch on the exact rings of a --why --rings dump (debug)
import { readFileSync } from 'node:fs'; import { pinch } from './pinch.js';
for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) if (l.startsWith('{')) { const d = JSON.parse(l); console.log(JSON.stringify(pinch(d.exact).map((r) => r.map((p) => [p.x, p.y])))); }
