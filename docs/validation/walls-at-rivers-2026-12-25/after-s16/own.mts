import { appendFileSync } from 'node:fs';
import { town } from '/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/probe/town.mts';
const [,, out, me, of] = process.argv;
const jobs: any[] = []; for (let s = 1; s <= 220; s += 1) jobs.push({ fix: 'river', seed: s }); for (let s = 1; s <= 130; s += 1) jobs.push({ fix: 'relief', seed: s });
for (let i = Number(me); i < jobs.length; i += Number(of)) {
  const o = jobs[i]; let rec: any = { o };
  try {
    let t = town({ ...o, upTo: 'S4' }); const s = t.slice; if (!s) { rec.bugs = t.bugs; } else {
      rec.bounded = s.bank !== null; rec.later = s.bankLater !== null; rec.bridge = s.report.river?.gates?.bridge ?? null; rec.stages = s.site.land.stagesHa.length;
      const over4 = (t.s4.get('s4')?.routes ?? []).filter((r: any) => JSON.stringify(r).includes('"bridge:')).length; rec.over4 = over4;
      if (rec.later && over4 === 0) { t = town({ ...o, upTo: 'S5' }); const g = t.s4.get('s5.growth'); const g5 = g?.slice ?? s; rec.bugs = t.bugs;
        rec.over5 = (g?.stages ?? []).map((x: any) => x.roads.filter((r: any) => r.way.bridge !== undefined || JSON.stringify(r.way).includes('"bridge:') || r.nodes.some((v: number) => g5.bankLater.own[v] === 0)).length); } }
  } catch (e) { rec.threw = String(e).slice(0, 300); }
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
