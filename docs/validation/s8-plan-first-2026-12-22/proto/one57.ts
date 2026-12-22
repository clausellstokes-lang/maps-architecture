// refuter probe: the stress face `curved 57` of seed 13 — what the plan holds near the vertex the kernel's commit names
import { err, ok, recomputeLevelDigest, type FaceId, type Overlay } from '@plat/kernel';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8 } from '@plat/layout';
import { faceDistrict } from '../bentcut/district.js';
import { faceAt } from '../bentcut/faces.js';
import { districtSeed } from '../bentcut/runs.js';
import { planProblems } from '../ey/check.js';
import { FAST_X } from '../ey/geo2.js';
import { loader } from '../ey/load.js';
import { newTimes, serial } from '../ey/stage.js';
import { writeChains } from '../ey/write1.js';
const A = process.argv.slice(2); const kind = (A[0] ?? 'curved') as never; const i = Number(A[1] ?? '57'); const seed = Number(A[2] ?? '13'); const vx = Number(A[3] ?? '186495'); const vy = Number(A[4] ?? '203418');
const G = globalThis as any; const X = (o: Overlay, f: FaceId, w: never): unknown => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
const hex = (h: Iterable<number>): string => [...h].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('').slice(0, 16); const NO = { report: undefined } as never;
const face = faceAt(kind, i, seed); const mk = () => faceDistrict(face.polygon, districtSeed(kind, seed, i), {});
const a = mk(); G.__eyKerb = X; const ra = runS8(a.input, NO); G.__eyKerb = undefined; console.log('arena ladder on the exact edge:', ra.ok ? `${ra.value.blocks.length} blocks, ${ra.value.lanes.length} lanes, refused ${ra.value.infill.report.refused.length}` : ra.code, 'digest', hex(recomputeLevelDigest(a.plat, 1)));
const t0 = mk(); const rt = runS8(t0.input, NO); console.log("today's code (the kernel's kerb):", rt.ok ? `${rt.value.blocks.length} blocks, ${rt.value.lanes.length} lanes, refused ${rt.value.infill.report.refused.length}` : rt.code);
for (const [name, W] of [['plan + loader', loader({ map: null })], ['plan + insertChain', writeChains]] as const) {
  const b = mk(); const T = newTimes(); let first = true;
  const W2 = ((k: any, key: any, d: any, w: any, plan: any, ids: any) => { const r = (W as any)(k, key, d, w, plan, ids); if (!r.ok) console.log(name, '| the writer refuses:', JSON.stringify(r.refused).slice(0, 700)); return r; }); const rb = serial(b.input, NO, T, FAST_X, W2 as never, (w, plan) => { if (!first) return; first = false; const pr = planProblems(w, plan); console.log(name, '| first plan:', plan.lanes.length, 'lanes', plan.blocks.length, 'blocks | the proof (check.ts) reports', pr.length, 'problems');
    plan.lanes.forEach((l, li) => { for (let q = 0; q + 3 < l.pts.length; q += 2) { const ax = l.pts[q]; const ay = l.pts[q + 1]; const bx = l.pts[q + 2]; const by = l.pts[q + 3]; const ux = bx - ax; const uy = by - ay; const l2 = ux * ux + uy * uy; let t = l2 > 0 ? ((vx - ax) * ux + (vy - ay) * uy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(ax + t * ux - vx, ay + t * uy - vy); if (d < 60) console.log(`   lane ${li} (index ${l.index}, ${l.cls}) segment (${ax}, ${ay})–(${bx}, ${by}) passes ${d.toFixed(1)} cm from (${vx}, ${vy}); its ends ${JSON.stringify([l.pts.slice(0, 2), l.pts.slice(-2)])}`); } });
    for (let v = 0; v < w.vx.length; v += 1) if (Math.hypot(w.vx[v] - vx, w.vy[v] - vy) < 60) console.log(`   plan vertex ${v} at (${w.vx[v]}, ${w.vy[v]}), arena vertex ${w.av[v]}, ${w.vout[v].length} spokes`); });
  console.log(name, '| stage', rb.ok ? `${rb.value.blocks.length} blocks, ${rb.value.lanes.length} lanes` : rb.code, '| refused', JSON.stringify(T.refused).slice(0, 300), '| commit rung', JSON.stringify(T.handled ?? []), '| digest', hex(recomputeLevelDigest(b.plat, 1)));
}
