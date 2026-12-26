import { T, put, run, TX, problems, drop } from './lib.mts';
const [c, seq] = JSON.parse(process.argv[3]);
const p = T.framed(); for (const [a, e, l, z] of c) { const r = put(p, a, e, l, 'invisible', z); if (!r.ok) console.log(e, r.detail); }
const show = (z: any) => T.contentPrint(z).split('\n').filter((l: string) => /^[ev]/.test(l) && !/^[ev] (0|4000),(0|4000)-(0|4000),(0|4000)/.test(l)).join('\n'); console.log(show(p)); for (const g of seq) { const r = run(p, 1, (o: any) => { let y: any; for (const e of g) { y = TX.removeEdges(o, { role: 'invisible', entity: e }); if (!y.ok) return y; } return y; }); console.log('---', g, r.ok, r.detail, JSON.stringify(r.record?.warnings), problems(p)); console.log(show(p)); }
