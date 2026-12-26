import { T, TX, put, problems, run, digest } from './lib.mts';
const AL = [[200, 2000], [3800, 2000]], V = [2000, 2000], X40 = [V, [2766, 2643]];
const show = (name: string, chains: any[], gone: string[], L = 1) => { const p = T.framed(); for (const [pts, e, l] of chains) { const r = put(p, pts, e, l); if (!r.ok) console.log(name, 'laying', e, r.detail); } console.log(name, T.contentPrint(p).split('\n').filter((l: string) => l.startsWith('v') && !/ (0|4000),(0|4000)/.test(l)).join('  ')); const r = run(p, L, (o: any) => { let z: any; for (const g of gone) { z = TX.removeEdges(o, { role: 'invisible', entity: g }); if (!z.ok) return z; } return z; }); console.log('  =>', r.ok ? 'ok ' + r.record.moved.map((v: number) => [p.vertices.x[v], p.vertices.y[v]]).join(';') : r.detail, problems(p).join()); };
// a stranger that stands in a coarser run (m, L2) and beside A: f, L3, ends on m near m's end on X
show('steiner', [[AL, 'A', 1], [X40, 'X', 1], [[[2040, 2034], [1500, 2060]], 'm', 2], [[[1760, 2700], [1760, 2047]], 'f', 3]], ['X']);
// another chain's vertex in the way of the swept edge
show('triangle', [[AL, 'A', 1], [[V, [3000, 2300]], 'X', 1], [[[2058, 2017], [1000, 2060]], 'f', 3], [[[1500, 2000], [1500, 2015]], 'w', 3]], ['X']);
show('beside', [[AL, 'A', 1], [[V, [3000, 2300]], 'X', 1], [[[2058, 2017], [1000, 2300]], 'f', 3], [[[1700, 2000], [1700, 2082]], 'w', 3]], ['X']);
show('beside2', [[AL, 'A', 1], [[V, [3000, 2300]], 'X', 1], [[[2058, 2017], [1000, 2300]], 'f', 3], [[[1960, 2000], [1960, 1500]], 'w', 1]], ['X']);
show('self', [[AL, 'A', 1], [[V, [3000, 2300]], 'X', 1], [[[1500, 2000], [1700, 2000], [1700, 2400], [2058, 2017], [2100, 2700]], 'f', 3]], ['X']);
show('selfEdge', [[AL, 'A', 1], [[V, [3000, 2300]], 'X', 1], [[[200, 2000], [3800, 2000], [3700, 2600], [2058, 2017]], 'f', 3]], ['X']);
console.log('---');
for (const g of [[[1609, 2111], [1629, 2134], [1635, 2104]], [[1605, 2111], [1629, 2134], [1639, 2103]], [[1611, 2110], [1629, 2134], [1637, 2104]], [[1609, 2108], [1629, 2134], [1637, 2101]]]) show('undone', [[AL, 'A', 1], [[V, [3000, 2300]], 'X', 1], [[[2058, 2017], [1200, 2250]], 'f', 3], [g, 'g', 4]], ['X']);
