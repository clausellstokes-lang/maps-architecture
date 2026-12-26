import { L, town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const MR: any = await import(`${ROOT}/packages/layout/src/growth/mainRoads.ts`);
for (const a of process.argv.slice(2)) {
  const o = JSON.parse(a); const t = town({ ...o, upTo: 'S4' }); const d = t.out.model.data; console.log(a, t.bugs.join());
  const g = L.growthStart({ slice: d.get('s3.slice'), commit: d.get('s3.commit'), s4: d.get('s4'), kernel: t.out.model.kernel, water: d.get('water') });
  const s = L.mainRoadStream(g.slice); const m = L.mainRoadsStep(g, 2, s); if (!m.ok) { console.log(m.code, m.detail); continue; }
  console.log(' picks', m.value.picks.map((p: any) => p.at), 'crossings', m.value.crossings.map((x: any) => [x.way, x.at]));
  const tr = L.traceStep(g, 2); console.log(' ', tr.ok ? JSON.stringify([tr.value.shared, tr.value.trace.traced.report.course]) : `${tr.code} ${tr.detail}`);
}
