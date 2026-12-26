import { T, put, drop } from './lib.mts';
const p = T.framed(); put(p, [[200,2000],[3800,2000]], 'A', 1); put(p, [[2000,2000],[3000,2300]], 'X', 1); put(p, [[2058,2017],[1900,2400]], 'f', 3); put(p, [[2058,2017],[2095,2000]], 'l', 4);
for (const [e, l] of [['X',1],['l',4],['f',3],['l',4]] as any) { const r = drop(p, e, l); console.log(e, r.ok, r.detail); }
