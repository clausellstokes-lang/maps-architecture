import { town } from '../probe/town.mts';
const t = town({ fix: 'river', seed: 51, centre: [60, 300], widthM: 110, upTo: 'S5' } as any);
console.log(JSON.stringify({ bugs: t.out.report.bugs, reportKeys: Object.keys(t.out.report), refusals: (t.out.report as any).refusals ?? null, stages: (t.out.report as any).stages ?? null }, null, 1).slice(0, 3000));
