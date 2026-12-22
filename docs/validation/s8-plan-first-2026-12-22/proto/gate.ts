// node gate.mjs --s8 base|x|plan2x|plan2|wave|wavex --run fusion --seed 3 [--test-size] : the fusion gate's own record of one town (bench/src/fusion/measure.ts
// `measure`): block areas, lane lengths, junctions, turns, lanes in wall strips, and S8 against S9's committed blocks.
import { err, ok, type FaceId, type Overlay } from '@plat/kernel';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8, type S8Input } from '@plat/layout';
import { measure } from '../fusion/measure.js';
import { derive, type RunKind } from '../fusion/runs.js';
import { FAST, FAST_X } from './geo2.js';
import { loader } from './load.js';
import { inWaves } from './par.js';
import { newTimes, serial } from './stage.js';
const G = globalThis as any; const A = process.argv.slice(2); const get = (n: string, d: string): string => { const i = A.indexOf(n); return i < 0 ? d : A[i + 1]; }; const mode = get('--s8', 'base');
if (mode === 'x') G.__eyKerb = (o: Overlay, f: FaceId, w: never) => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
G.__eyS8 = (input: S8Input, ctx: never) => (mode === 'base' || mode === 'x' ? runS8(input, ctx) : mode.startsWith('wave') ? inWaves(input, ctx, newTimes(), mode === 'wavex' ? FAST_X : FAST, loader({ map: null }), null, true) : serial(input, ctx, newTimes(), mode === 'plan2x' ? FAST_X : FAST, loader({ map: null })));
const d = derive(get('--run', 'fusion') as RunKind, Number(get('--seed', '3')), A.includes('--test-size') ? { frameHa: 900, walledHa: 30 } : {}); const m = measure(d);
const q = (a: readonly number[]): Record<string, number> => { const s = a.slice().sort((x, y) => x - y); const at = (f: number): number => +s[Math.min(s.length - 1, Math.floor(f * s.length))].toFixed(1); return { n: s.length, p5: at(0.05), p25: at(0.25), p50: at(0.5), p75: at(0.75), p95: at(0.95) }; };
const areas = Object.values(m.bands).flatMap((b) => b.blockAreasM2); const cuts = Object.values(m.bands).flatMap((b) => b.cutLengthsM); const h = m.hausdorff;
console.log(JSON.stringify({ mode, run: d.kind, seed: d.seed, faces: m.faces, blockM2: q(areas), laneM: q(cuts), junction: { ...m.junction, gaps: undefined }, turnCliff: m.turns.cliff, lanesInStrips: m.strips.crossings, bugs: m.bugs.length, s8s9: { compared: h.compared, zero: h.zero, beyond: h.beyond, maxCm: +h.maxCm.toFixed(1), drifted: h.drifted, driftSliverMaxCm: +h.driftSliverMaxCm.toFixed(1), driftBeyond: h.driftBeyond, s9Refused: h.s9Refused, kerbReads: h.kerbReads }, misses: h.misses.filter((x) => x.beyond).slice(0, 3) }));
