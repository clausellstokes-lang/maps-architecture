import { appendFileSync } from 'node:fs';
import { derive } from './bench/src/fusion/runs.ts';
const [kind, seedS, riverS, out] = process.argv.slice(2);
const C = ((globalThis as any).__a07s4 ??= { cuts: 0, a: 0, aThrow: 0, b: 0, c: 0, rec: 0, notes: [], net: {} });
const t0 = Date.now();
let roots = ''; let errText = '';
try {
  const d = derive(kind as any, Number(seedS), riverS === '1' ? { river: true } : {});
  const hex = (h: any) => (h === undefined ? '-' : typeof h === 'string' ? h : Array.from(h as any, (x: any) => Number(x).toString(16)).join('.'));
  roots = [...d.model.stageRoots].map(([n, h]) => n + '=' + hex(h)).join(' ') + ' root=' + hex(d.model.root);
} catch (e) { errText = String((e as Error).message).slice(0, 300); }
appendFileSync(out, JSON.stringify({ kind, seed: Number(seedS), river: riverS === '1', ms: Date.now() - t0, cuts: C.cuts, a: C.a, aThrow: C.aThrow, b: C.b, c: C.c, rec: C.rec, notes: C.notes.slice(0, 60), net: C.net, err: errText, roots }) + '\n');
