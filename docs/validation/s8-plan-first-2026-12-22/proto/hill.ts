// node gate.mjs --s8 base|x|plan2x|plan2|wave|wavex --run fusion --seed 3 [--test-size] : the fusion gate's own record of one town (bench/src/fusion/measure.ts
// `measure`): block areas, lane lengths, junctions, turns, lanes in wall strips, and S8 against S9's committed blocks.
import { err, faceRings, ok, pointLocate, type FaceId, type LatticePoint, type Overlay } from '@plat/kernel';
import { spineWidthsOf } from '@plat/layout';
import { GROUND } from './dump.js';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8, type S8Input } from '@plat/layout';
import { measure, widthMap } from '../fusion/measure.js';
import { instrument, newInstruments, runRegistry } from '../fusion/index.js';
import { ownedFaces } from '../fusion/runs.js';
import { baseArena, run } from '@plat/layout';
import { fixtureNamed, sized } from '../site/fixtures.js';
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
const name = get('--fixture', 'relief-3000'); const seed = Number(get('--seed', '1')); const bp = { ...sized((fixtureNamed(name) as unknown as { blueprint: never }).blueprint, 'city'), seed } as never;
const ins = newInstruments(); const reg = runRegistry('integrated', ins, {});
instrument(reg, ins, (n: string, v: unknown, ctx: any) => { if (n === 'S6') { const p = ctx.kernel.plat(GROUND); ins.districtFaces = ((v as { districts?: { id: never }[] }).districts ?? []).flatMap((q) => ownedFaces(p, q.id)); } });
const log: any[] = []; { let on: string | null = null; G.__eyCut = (dd: string, h: unknown, i: number, a: number, r: any, kf: any) => { const g = kf.rings[0]; let c = false; for (let p = 0, z = g.length - 1; p < g.length; z = p++) if (g[p].y > -63493 !== g[z].y > -63493 && -28379 < ((g[z].x - g[p].x) * (-63493 - g[p].y)) / (g[z].y - g[p].y) + g[p].x) c = !c; if (c) { on = String(h); const v = r.ok ? r.value : r.partial; let A = 0; g.forEach((q: any, k: number) => { const n = g[(k + 1) % g.length]; A += q.x * n.y - n.x * q.y; }); log.push(['plan', i, a, 'm2', Math.round(A / 20000), r.ok ? 'ok' : `${r.code} ${JSON.stringify(r.detail ?? '').slice(0, 200)}`, v?.kind, Math.round(v?.minorCm ?? 0), Math.round(v?.stop?.tauCm ?? 0)]); } }; G.__eyTry = (dd: string, i: number, c: any, why: string, h: unknown) => { if (String(h) === on) log.push(['try', i, c.rung, why, [c.chain[0].x, c.chain[0].y], [c.chain[c.chain.length - 1].x, c.chain[c.chain.length - 1].y]]); }; }
const { model, report } = run(reg, bp, { kind: 'all' }, { arenas: () => [baseArena(bp)] } as never); const d = { kind: 'integrated', seed, model, report, ins, registered: ['S1', 'S3', 'S4', 'S5', 'S6', 'S8'] } as any;
const inf = model.data.get('infill') as any; const bl = model.data.get('blocks') as any[]; const p0 = (model as any).kernel.plat(GROUND);
for (const l of log.slice(-40)) console.log('LOG', JSON.stringify(l));
const m = measure(d);
console.log(JSON.stringify({ mode, S5: (measure as any) && (m as any).rootS5, blocks: bl.length, refused: inf.report.refused, unresolved: inf.blockFaces.filter((b: any) => b.how === 'unresolved').length, beyond: m.hausdorff.beyond, driftBeyond: m.hausdorff.driftBeyond, s9Refused: m.hausdorff.s9Refused, misses: m.hausdorff.misses.filter((x) => x.beyond) }));
for (const xy of get('--at', '').split(';').filter(Boolean)) { const [x, y] = xy.split(',').map(Number); const at = pointLocate(p0, GROUND, 1, { x, y } as LatticePoint); const f = at.on === 'face' ? (at as any).face : -1; const hits = inf.blockFaces.map((b: any, i: number) => [b, i]).filter(([b]: any) => { const k = b.kerb; let c = false; for (let a = 0, z = k.length - 1; a < k.length; z = a++) if (k[a].y > y !== k[z].y > y && x < ((k[z].x - k[a].x) * (y - k[a].y)) / (k[z].y - k[a].y) + k[a].x) c = !c; return c; }); const W = spineWidthsOf(widthMap(d)); const ar = (r: readonly any[]): number => { let a = 0; r.forEach((q, i) => { const n = r[(i + 1) % r.length]; a += q.x * n.y - n.x * q.y; }); return +(a / 20000).toFixed(1); }; const e = f >= 0 ? exactRegionOfFace(p0, f, W) : null; if (f >= 0) { const g = globalThis as any; g.__hillFace = f; } if (e !== null && e.ok) console.log('RING', JSON.stringify(e.value.region.map((r) => r.map((q) => [q.x, q.y]))), 'FACE', JSON.stringify(faceRings(p0, 1, f).map((r) => r.map((q) => [q.x, q.y])))); console.log('RUNGS', JSON.stringify(inf.report.districts.flatMap((r: any) => r.district === bl[hits[0]?.[1]]?.district ? r.rungs.slice(-1) : []))); console.log('AT', xy, at.on, 'face m2', f >= 0 ? faceRings(p0, 1, f).map(ar) : '', 'exact', e === null ? '' : e.ok ? e.value.region.map((r) => [r.length, ar(r)]) : e.code, 'blocks', JSON.stringify(hits.map(([b, i]: any) => [bl[i].id, bl[i].interior, b.how, ar(b.kerb), b.seeds]))); }
