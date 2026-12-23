// node gate.mjs --s8 base|x|plan2x|plan2|wave|wavex --run fusion --seed 3 [--test-size] : the fusion gate's own record of one town (bench/src/fusion/measure.ts
// `measure`): block areas, lane lengths, junctions, turns, lanes in wall strips, and S8 against S9's committed blocks.
import { err, faceRings, kerb, ok, pointLocate, STAGES, type FaceId, type LatticePoint, type Overlay, type StageId } from '@plat/kernel';
import { spineWidthsOf } from '@plat/layout';
import { GROUND } from './dump.js';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8, type S8Input } from '@plat/layout';
import { measure, widthMap } from '../fusion/measure.js';
import { derive, type RunKind } from '../fusion/runs.js';
import { geoNamed, nameOf } from './geo2.js';
import { loader } from './load.js';
import { inWaves } from './par.js';
import { plantS5 } from './s5.js';
import { newTimes, serial } from './stage.js';
const G = globalThis as any; const A = process.argv.slice(2); const get = (n: string, d: string): string => { const i = A.indexOf(n); return i < 0 ? d : A[i + 1]; }; { const z = get('--steady', '').split(','); (globalThis as any).__eySteady = { path: z.includes('path'), side: z.includes('side'), axis: z.includes('axis'), start: z.includes('start') }; }
const mode = get('--s8', 'base');
if (mode === 'x') G.__eyKerb = (o: Overlay, f: FaceId, w: never) => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
G.__eyS8 = (input: S8Input, ctx: never) => (mode === 'base' || mode === 'x' ? runS8(input, ctx) : mode.startsWith('wave') ? inWaves(input, ctx, newTimes(), geoNamed(nameOf(mode)), loader({ map: null }), null, true) : serial(input, ctx, newTimes(), geoNamed(nameOf(mode)), loader({ map: null })));
plantS5(A.includes('--union'), A.includes('--locate'), false);
const d = derive(get('--run', 'fusion') as RunKind, Number(get('--seed', '3')), A.includes('--test-size') ? { frameHa: 900, walledHa: 30 } : {}); if (A.includes('--why')) { // for given points: the exact road edge against the kernel's construction, on the finished arena
  const p = d.model.kernel.plat(GROUND); const W = spineWidthsOf(widthMap(d)); const ar = (r: readonly { x: number; y: number }[]): number => { let a = 0; for (let i = 0; i < r.length; i += 1) { const q = r[(i + 1) % r.length]; a += r[i].x * q.y - q.x * r[i].y; } return a / 20000; };
  for (const xy of get('--why', '').split(';')) { const [x, y] = xy.split(',').map(Number); const at = pointLocate(p, GROUND, 1, { x, y } as LatticePoint); if (at.on !== 'face') { console.log(xy, at.on); continue; } const e = exactRegionOfFace(p, at.face, W);
    d.model.kernel.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S8 as StageId }, stage: STAGES.S8 as StageId, rederivesFrom: STAGES.S8 as StageId, workLimit: 1e9 }, (o) => { const c = kerb(o, at.face, W); console.log(xy, 'face m2', faceRings(p, 1, at.face).map(ar).map((v) => +v.toFixed(1)), 'exact', e.ok ? e.value.region.map((r) => [r.length, +ar(r).toFixed(2)]) : e.code, 'construction', c.ok ? c.value.map((r) => [r.length, +ar(r).toFixed(2)]) : c.code); if (A.includes('--rings')) console.log(JSON.stringify({ face: faceRings(p, 1, at.face), exact: e.ok ? e.value.region : null, cons: c.ok ? c.value : null, ways: faceRings(p, 1, at.face).length })); return ok(null); }); }
  process.exit(0);
}
const m = measure(d);
const q = (a: readonly number[]): Record<string, number> => { const s = a.slice().sort((x, y) => x - y); const at = (f: number): number => +s[Math.min(s.length - 1, Math.floor(f * s.length))].toFixed(1); return { n: s.length, p5: at(0.05), p25: at(0.25), p50: at(0.5), p75: at(0.75), p95: at(0.95) }; };
const areas = Object.values(m.bands).flatMap((b) => b.blockAreasM2); const cuts = Object.values(m.bands).flatMap((b) => b.cutLengthsM); const h = m.hausdorff;
console.log(JSON.stringify({ mode, run: d.kind, seed: d.seed, faces: m.faces, blockM2: q(areas), laneM: q(cuts), junction: { ...m.junction, gaps: undefined }, turnCliff: m.turns.cliff, lanesInStrips: m.strips.crossings, bugs: m.bugs.length, s8s9: { compared: h.compared, zero: h.zero, beyond: h.beyond, maxCm: +h.maxCm.toFixed(1), drifted: h.drifted, driftSliverMaxCm: +h.driftSliverMaxCm.toFixed(1), driftBeyond: h.driftBeyond, s9Refused: h.s9Refused, kerbReads: h.kerbReads }, misses: h.misses.filter((x) => x.beyond).slice(0, 3) }));
