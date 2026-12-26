import { town } from './town.mts';
for (const a of process.argv.slice(2)) { const o = JSON.parse(a); const t = town({ ...o, upTo: 'S5' }); console.log(a, JSON.stringify(t.out.report.bugs).slice(0, 700)); const g = t.out.model.data.get('s5.growth'); }
