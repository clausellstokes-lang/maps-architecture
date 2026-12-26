import { town, digest } from './town.mts';
const o = JSON.parse(process.argv[2]);
const t = town(o);
const s = t.slice ?? t.bare;
console.log(JSON.stringify(o), t.bugs, t.centre, t.ms + ' ms', s ? digest(s) : '-');
if (s) { console.log(JSON.stringify(s.site.land), JSON.stringify(s.report.river), 'n', s.n, 'gates', s.gates.length, 'edge', s.lattice.graph.n);
 console.log(JSON.stringify(s.report.gateRungs), JSON.stringify(s.report.unserved), 'work', s.report.work['route.nodes']);
 const c = t.commit; if (c) console.log('course', JSON.stringify(c.traced.report.course), 'water gates', c.waterGates.length);
 const s4 = [...t.out.model.data.keys()]; const ways = t.out.model.data.get('s4') ?? {}; console.log(s4.join(' ')); if (ways.report) console.log(JSON.stringify(ways.report.unserved), JSON.stringify(ways.report.rungs)); }
