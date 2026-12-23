// node fil.mjs --run fusion --from 1 --n 5 : today's kerb against the exact one ("x"), bend by bend: every bend drawn, paired by its uniform (the same
// face, the same attempt, the same draw), and the kept lanes' sharp corners by turn and leg.
import { err, ok, type FaceId, type Overlay } from '@plat/kernel';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8, type S8Input } from '@plat/layout';
import { derive, type RunKind } from '../fusion/runs.js';
const G = globalThis as any; const A = process.argv.slice(2); const get = (n: string, d: string): string => { const i = A.indexOf(n); return i < 0 ? d : A[i + 1]; }; type B = { u: number; filleted: boolean; why: string | null; p: number; cos: number; ls: number; ll: number; h: number };
const X = (o: Overlay, f: FaceId, w: never): unknown => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
for (let s = Number(get('--from', '1')), e = s + Number(get('--n', '1')); s < e; s += 1) for (const run of ['fusion', 'integrated'] as RunKind[]) { const out: Record<string, B[]> = {};
  for (const m of ['base', 'x']) { const L: B[] = (out[m] = []); G.__eyKerb = m === 'x' ? X : undefined; G.__eyS8 = (i: S8Input, c: never) => { G.__eyFl = (f: any, legs: { x: number; y: number }[], h: number) => { const a = Math.hypot(legs[1].x - legs[0].x, legs[1].y - legs[0].y); const b = Math.hypot(legs[2].x - legs[1].x, legs[2].y - legs[1].y); L.push({ u: f.u, filleted: f.filleted, why: f.sharpBecause, p: f.pSharp, cos: f.cosDelta, ls: Math.min(a, b), ll: Math.max(a, b), h }); }; const r = runS8(i, c); G.__eyFl = undefined; return r; }; derive(run, s, { frameHa: 900, walledHa: 30 }); }
  console.log(JSON.stringify({ run, seed: s, ...out })); }
