import { T, put, run, TX, digest } from './lib.mts';
// 6 #1373, L3 view against the arena without the L4 chain
const c: any[] = [[[[0,2315],[4000,2578]],"A",1],[[[1543,2416],[3253,0]],"x:0",1],[[[1625,2422],[0,1672]],"x:1",1],[[[1380,2279],[1562,2389],[950,2134]],"f:0",3],[[[1578,2400],[1043,2280],[1567,2842]],"f:2",3],[[[1581,2649],[1588,2352],[1513,2526]],"f:3",4]];
const p = T.framed(), q = T.framed(); for (const [a, e, l] of c) { put(p, a, e, l); if (l < 4) put(q, a, e, l); } const f = (o: any) => { TX.removeEdges(o, { role: 'invisible', entity: 'x:0' }); return TX.removeEdges(o, { role: 'invisible', entity: 'x:1' }); };
const show = (z: any) => T.contentPrint(z).split('\n').filter((l: string) => /^[ev]/.test(l) && !/ (0|4000),(0|4000)/.test(l)).join('\n'); console.log(show(p), '\n---'); run(p, 1, f); run(q, 1, f); console.log(show(p), '\n--- without'); console.log(show(q));
