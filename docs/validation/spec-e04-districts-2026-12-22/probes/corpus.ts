import { readdirSync } from 'node:fs';
import { skeletonCorpus } from '../../skeleton/index.js';
import { load } from './load.js'; import { compartments } from './seeds2.js';
const dir = process.argv[2]; const T: any = {}; const eg: string[] = [];
for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) { const t = load(dir + '/' + f); if (!t || t.d.cfg !== 'default') continue; const g = t.g, V = g.plat.vertices, O = g.plat.halfEdges.origin; const fl = t.d.report.bandHa[0] * 1e8;
  for (const c of compartments(g, t.claimable)) { const a = c.reduce((s: number, i: number) => s + g.faces[i].areaCm2, 0); const s = new Set(c);
    let open = false; for (const i of c) for (const [j, l] of g.links[i]) if (t.claimable[j] && !s.has(j) && (l.barriers & 256) === 0 && (l.barriers & 4) === 0) open = true;
    for (const i of c) { const poly = g.rings[i].map((r: any) => r.map((h: number) => ({ x: V.x[O[h]], y: V.y[O[h]] }))); const r: any = skeletonCorpus([poly] as any, 'roof'); const w = 2 * g.faces[i].areaCm2 / g.faces[i].perimeterCm / 100;
      const k = t.d.fx + ' ' + (a >= fl ? 'big' : open ? (w < 20 ? 'small thin' : 'small wide') : w < 20 ? 'pocket' : 'isolated wide'); const e = (T[k] ??= { faces: 0, down: 0, sharp: 0, notSimple: 0, other: 0 }); e.faces++; if (r.downgrades) { e.down++; e.sharp += r.causes.contract.sharpCorner; e.notSimple += r.causes.contract.notSimple; e.other += 1 - r.causes.contract.sharpCorner - r.causes.contract.notSimple; } } } }
for (const k of Object.keys(T).sort()) console.log(k, JSON.stringify(T[k]));
