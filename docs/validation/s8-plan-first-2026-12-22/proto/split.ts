// node split.mjs --run fusion --seed 3 : S3, S4 and S5 of one town, each split by exclusive wall time into
//   geometry (outside every batch) / in-batch (the caller's own code inside a batch) / commit (the transaction's own work) / write (insertChain,
//   splitThrough, setOwner ... that stood) / refused (writes refused, and whole batches rejected) / overlay (buffers, unions in a scratch arena).
import type { S8Input } from '@plat/layout';
import { derive, type RunKind } from '../fusion/runs.js';
import { FAST_X } from './geo2.js';
import { loader } from './load.js';
import { inWaves } from './par.js';
import { plantS5 } from './s5.js';
import { newTimes } from './stage.js';
const G = globalThis as any; const A = process.argv.slice(2); const get = (n: string, d: string): string => { const i = A.indexOf(n); return i < 0 ? d : A[i + 1]; };
G.__eyS8 = (input: S8Input, ctx: never) => inWaves(input, ctx, newTimes(), FAST_X, loader({ map: null }), null, true); // S8 in its fast form: this file is about the stages before it
type M = Map<string, { ms: number; n: number }>; const out = new Map<string, M>(); let stack: { m: M; cat: string }[] = []; let last = 0; let sub = '';
const add = (m: M, k: string, ms: number, n: number): void => { const q = m.get(k); if (q === undefined) m.set(k, { ms, n }); else { q.ms += ms; q.n += n; } };
const tick = (): void => { const t = performance.now(); if (stack.length > 0) { const f = stack[stack.length - 1]; add(f.m, f.cat, t - last, 0); } last = t; };
G.__mark = (s: string): void => { tick(); if (stack.length > 0) { const m = stack[0].m; const o = out.get(sub) ?? new Map(); for (const [k, v] of m) add(o, k, v.ms, v.n); out.set(sub, o); } stack = s.endsWith(' end') ? [] : [{ m: new Map(), cat: 'geometry' }]; sub = s; last = performance.now(); };
const REF = (k: string): string => (k === 'overlay' ? k : 'refused');
G.__sp = (cat: string, f: (...a: any[]) => any, a: any[]): any => {
  if (stack.length === 0 || stack[stack.length - 1].cat === 'overlay') return f(...a); tick(); const top = stack[stack.length - 1]; const nested = top.cat === cat && cat !== 'tx'; const fr = { m: new Map() as M, cat: cat === 'tx' ? 'commit' : cat }; stack.push(fr);
  if (cat === 'tx' && typeof a[2] === 'function') { const fn = a[2]; a = a.slice(); a[2] = (o: unknown) => { tick(); stack.push({ m: fr.m, cat: 'in-batch' }); try { return fn(o); } finally { tick(); stack.pop(); } }; }
  let r: any; try { r = f(...a); } finally { tick(); stack.pop(); } const bad = r !== undefined && r !== null && r.ok === false && cat !== 'overlay';
  for (const [k, v] of fr.m) add(top.m, bad ? REF(k) : k, v.ms, v.n); if (!nested) add(top.m, bad ? (cat === 'tx' ? 'refused batch' : 'refused') : fr.cat, 0, 1); return r;
};
plantS5(A.includes('--union'), A.includes('--locate'), false);
const size = A.includes('--test-size') ? { frameHa: 900, walledHa: 30 } : {}; const reps = Number(get('--warm', '0'));
for (let i = reps; i >= 0; i -= 1) { out.clear(); const d = derive(get('--run', 'fusion') as RunKind, Number(get('--seed', '3')) + 10 * i, size); if (i === 0) console.log('stamps', JSON.stringify(Object.fromEntries(d.ins.stamps))); }
for (const [s, m] of out) { let t = 0; for (const v of m.values()) t += v.ms; console.log(s.padEnd(4), t.toFixed(0).padStart(6), 'ms |', [...m].sort((x, y) => y[1].ms - x[1].ms).map(([k, v]) => `${k} ${v.ms.toFixed(1)}${v.n > 0 ? ` (${v.n})` : ''}`).join(' | ')); }
