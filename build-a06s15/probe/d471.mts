import { T, put, run, TX, problems, drop } from './lib.mts';
const c: any[] = [[[[0,2179],[1578,2116],[4000,2625]],"A",1,false],[[[1578,2116],[2895,0]],"x:0",1,false],[[[1578,2116],[3764,0]],"x:2",1,false],[[[1612,2062],[1238,2224]],"f:0",2,false],[[[1603,2121],[1550,1688],[1452,1626]],"f:3",3,true]];
const p = T.framed(); for (const [a, e, l, z] of c) { const r = put(p, a, e, l, 'invisible', z); if (!r.ok) console.log(e, r.detail); }
const show = (z: any) => T.contentPrint(z).split('\n').filter((l: string) => !/^[ev] (0|4000),(0|4000)/.test(l)).join('\n'); console.log(show(p), '\n---'); const r = drop(p, 'x:0', 1); console.log(r.ok, r.detail, problems(p)); console.log(show(p));
