// node run.mjs --run fusion|integrated --seed N --s8 base|x --out file [--test-size]
import { writeFileSync } from 'node:fs';
import { err, ok, type Overlay, type FaceId } from '@plat/kernel';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8, type S8Input } from '@plat/layout';
import { derive, type RunKind } from '../fusion/runs.js';
import { dumpS8 } from './dump.js';
import { Planner } from './plan1.js';
import { newTimes, serial } from './stage.js';
import { BASE_GEO } from './geo1.js';
import { isMainThread, workerData } from 'node:worker_threads';
import { Pool, workerMain } from './pool.js';
import { parallelOneThread, parallelWorkers, inWaves } from './par.js';
import { loader } from './load.js';
import { checkIndexState } from '../../../packages/kernel/src/index/fresh.js';
import { checkCI } from '../../../packages/kernel/src/invariants/whole.js';
import { guarded, guardStats } from './check.js';
import { plantS5, s5Stats } from './s5.js';
import { writeChains } from './write1.js';
import { FAST, FAST_X, geoNamed, nameOf } from './geo2.js';
import { bothGeo, bothStats } from './fast2.js';
import { kerbExactBoth, slowCheck } from './slowkerb.js';
import { kerbBoth, kerbCheck, kerbFastOr, kerbStats } from './fastkerb.js';
async function main(): Promise<void> {
const A = process.argv.slice(2);
const get = (n: string, d?: string): string => { const i = A.indexOf(n); if (i < 0) { if (d === undefined) throw new Error(n); return d; } return A[i + 1]; };
{ const z = get('--steady', '').split(','); (globalThis as any).__eySteady = { path: z.includes('path'), side: z.includes('side'), axis: z.includes('axis'), start: z.includes('start') }; }
const mode = get('--s8', 'base');
const G = globalThis as any;
const nw = Number(get('--workers', '0')); const pool = nw > 0 ? new Pool(nw, process.argv[1], nameOf(mode)) : null; if (pool !== null) await pool.ready();
if (mode === 'x') G.__eyKerb = (o: Overlay, f: FaceId, w: never) => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
if (A.includes('--dbg')) G.__dbg = get('--dbg').split(',').map(Number);
plantS5(A.includes('--union'), A.includes('--locate'), A.includes('--s5check'));
G.__eyLog = A.includes('--log');
if (A.includes('--no26')) Planner.no26 = true;
if (A.includes('--corner')) G.__corner = {};
let ms = 0; let rec: Record<string, unknown> = {};
G.__eyS8 = (input: S8Input, ctx: never) => { const t = performance.now(); const T = newTimes(); const geo = mode === 'plank' ? { ...BASE_GEO, kerb: kerbBoth } : mode === 'plan2x' ? FAST_X : mode === 'plan2' || mode === 'plan2p' || mode === 'plan2xp' ? geoNamed(nameOf(mode)) : mode === 'plan2b' ? bothGeo(FAST_X) : mode === 'plans' ? { ...BASE_GEO, kerb: kerbExactBoth } : mode === 'planf' ? { ...BASE_GEO, kerb: kerbFastOr } : BASE_GEO; const W0 = A.includes('--load') ? loader({ map: null }) : writeChains; const W = A.includes('--guard') ? guarded(W0) : W0; const r = mode.startsWith('wave') ? inWaves(input, ctx, T, geoNamed(nameOf(mode)), W, pool, A.includes('--one')) : mode.startsWith('par') && pool !== null ? parallelWorkers(input, ctx, T, geoNamed(nameOf(mode)), W, pool, Number(get('--repeat', '1'))) : mode.startsWith('par') ? parallelOneThread(input, ctx, T, geoNamed(nameOf(mode)), W, Number(get('--repeat', '1'))) : mode.startsWith('plan') ? serial(input, ctx, T, geo, W, undefined) : runS8(input, ctx); if (mode.startsWith('wav') || mode.startsWith('pla') || mode.startsWith('par')) console.log(JSON.stringify({ ...T, perPlan: undefined }), JSON.stringify(kerbStats), JSON.stringify(kerbCheck), JSON.stringify(slowCheck), JSON.stringify(bothStats)); ms = performance.now() - t; if (r.ok) rec = dumpS8(r.value, input.kernel); else rec = { failed: r.code, detail: r.detail }; return r; };
const size = { ...(A.includes('--test-size') ? { frameHa: Number(get('--frame-ha', '60')), walledHa: Number(get('--walled-ha', '8')) } : {}), ...(A.includes('--river') ? { river: true } : {}) };
for (let i = Number(get('--warm', '0')); i > 0; i -= 1) derive(get('--run') as RunKind, Number(get('--seed')) + 10 * i, size);
const d = derive(get('--run') as RunKind, Number(get('--seed')), size);
const hex = (h: Iterable<number> | undefined): string => (h === undefined ? '' : [...h].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('')); const roots: Record<string, string> = {}; for (const [k2, v2] of d.model.stageRoots) roots[String(k2)] = hex(v2 as Iterable<number>); console.log('ROOTS', JSON.stringify(roots));
if (A.includes('--check')) { const pl = d.model.kernel.plat({ layer: 'ground', part: 0 } as never); const a = checkIndexState(pl); const b = checkCI(pl).filter((q) => !(q as { holds: boolean }).holds); console.log('CHECK index problems', a.length, a.slice(0, 3), 'whole-arena failures', b.length, JSON.stringify(b).slice(0, 600)); }
const st = Object.fromEntries(d.ins.stamps);
if (G.__corner !== undefined) for (const [k, v] of Object.entries(G.__corner as Record<string, number>).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(v, k);
writeFileSync(get('--out'), JSON.stringify({ mode, ms, stamps: st, ...rec }));
if (A.includes('--guard')) console.log('GUARD', JSON.stringify(guardStats));
console.log(mode, get('--run'), get('--seed'), 'S8 ms', ms.toFixed(0), 'stamps', JSON.stringify(st), 'blocks', (rec.blocks as unknown[])?.length, 'lanes', (rec.lanes as unknown[])?.length, JSON.stringify(rec.rungs), 'refused', JSON.stringify(rec.refused), 'districts', (rec.districts as unknown[])?.length, 'portals', rec.portals);
if (s5Stats.unions + s5Stats.locators > 0) console.log('S5', JSON.stringify(s5Stats));
if (pool !== null) await pool.close();
}
if (!isMainThread && (workerData as { ey?: boolean } | null)?.ey === true) { workerMain(); (await import('node:worker_threads')).parentPort?.postMessage('ready'); } else await main();
