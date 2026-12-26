import { T, put, run, TX } from './lib.mts';
const c: any[] = JSON.parse(process.argv[3]); const gone: string[][] = JSON.parse(process.argv[4]);
const p = T.framed(), q = T.framed(); for (const [a, e, l, z] of c) { put(p, a, e, l, 'invisible', z); if (l === 1) put(q, a, e, l); }
const show = (z: any) => T.contentPrint(z).split('\n').filter((l: string) => /^[ev]/.test(l) && !/^[ev] (0|4000),(0|4000)/.test(l)).join('\n'); console.log(show(p)); for (const g of gone) { const f = (o: any) => { let y: any; for (const e of g) y = TX.removeEdges(o, { role: 'invisible', entity: e }); return y; }; const a = run(p, 1, f), b = run(q, 1, f); console.log('---', g, a.ok, a.detail, b.ok, b.detail); console.log(show(p)); console.log('-- without'); console.log(show(q)); }
