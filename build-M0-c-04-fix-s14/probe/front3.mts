// how many of the last stage's roads would leave onto the quay, were the refusal the walled stage's alone (ROOT = a mirror so patched)
import { readFileSync } from 'node:fs';
import { L, town } from './town.mts';
let towns = 0, roads = 0, quay = 0, all = 0;
for (const o of JSON.parse(readFileSync(process.argv[2], 'utf8'))) { const t = town({ ...o, upTo: 'S4' }); const dd = t.out.model.data; if (!t.slice || !dd.get('s4') || !t.slice.bankLater) continue;
  const g = L.growthStart({ slice: t.slice, commit: t.commit, s4: dd.get('s4'), kernel: t.out.model.kernel, water: dd.get('water') }); const s = L.mainRoadStream(g.slice); const K = g.slice.site.land.stagesHa.length; let ok = true;
  for (let k = 2; k <= K && ok; k += 1) { const m = L.mainRoadsStep(g, k, s); ok = m.ok && L.traceStep(g, k).ok; }
  if (!ok) continue; const st = g.stages[K - 1]; if (!st.boundary) continue; const room = st.boundary.set.field.lattice.room; const q = st.roads.filter((r: any) => room[r.pick.edge[1]] <= 0).length; towns += 1; roads += st.roads.length; quay += q; if (q) all += 1; }
console.log({ towns, roads, quay, townsWith: all });
