import { readFileSync } from 'node:fs';
import { L, town } from './town.mts';
export function start(o: any): any { const t = town({ ...o, upTo: 'S4' }); const d = t.out.model.data; if (!t.slice || !d.get('s4')) return null; return L.growthStart({ slice: t.slice, commit: t.commit, s4: d.get('s4'), kernel: t.out.model.kernel, water: d.get('water') }); }
const jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
for (const o of jobs) { const g = start(o); if (g === null) { console.log(JSON.stringify(o), 'before S5'); continue; }
  const s = L.mainRoadStream(g.slice); const K = g.slice.site.land.stagesHa.length; let msg = 'ok';
  for (let k = 2; k <= K; k += 1) { const m = L.mainRoadsStep(g, k, s); if (!m.ok) { msg = `roads ${k} ${m.code} ${m.detail}`; break; } const t = L.traceStep(g, k); if (!t.ok) { msg = `trace ${k} ${t.code} ${t.detail}`; break; } }
  console.log(JSON.stringify(o), msg.slice(0, 300)); }
