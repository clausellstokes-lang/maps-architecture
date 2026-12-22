// The stress population: random one-face districts (every kind of the F-CUT generator, holes and concave shapes among them), and towns of many
// seeds. Each is cut by today's ladder on the exact kerb and by the plan with the loader; the arenas are compared by their level digest.
import { err, ok, recomputeLevelDigest, type FaceId, type Overlay } from '@plat/kernel';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { checkCI } from '../../../packages/kernel/src/invariants/whole.js';
import { checkIndexState } from '../../../packages/kernel/src/index/fresh.js';
import { runS8, type S8Input } from '@plat/layout';
import { loadWorkLimits, type WorkLimitsTable } from '@plat/tables';
import { faceDistrict } from '../bentcut/district.js';
import { faceAt, M0B_KINDS } from '../bentcut/faces.js';
import { districtSeed } from '../bentcut/runs.js';
import { derive, type RunKind } from '../fusion/runs.js';
import { guarded, planProblems } from './check.js';
import { GROUND } from './dump.js';
import { FAST, FAST_X } from './geo2.js';
import { loader } from './load.js';
import { inWaves, parallelOneThread } from './par.js';
import { Planner } from './plan1.js';
import { newTimes, serial } from './stage.js';
import { writeChains } from './write1.js';
const A = process.argv.slice(2); const get = (n: string, d: string): string => { const i = A.indexOf(n); return i < 0 ? d : A[i + 1]; };
const G = globalThis as any; const X = (o: Overlay, f: FaceId, w: never): unknown => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
const hex = (h: Iterable<number>): string => [...h].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join(''); const NO = { report: undefined } as never;
const bump = (m: Record<string, number>, k: string): void => { m[k] = (m[k] ?? 0) + 1; };
if (get('--what', 'faces') === 'faces') {
  const n = Number(get('--n', '100')); const from = Number(get('--from', '0')); const seed = Number(get('--seed', '1')); const tight = Number(get('--limit', '0')); const wl0 = loadWorkLimits(); const wl: WorkLimitsTable | undefined = tight > 0 ? { ...wl0, table: wl0.table, laws: wl0.laws, has: (c: string) => wl0.has(c), law: (c: string) => (c === get('--counter', 'cut.kernelCalls') ? { counter: c, unit: 'fixed', perUnit: 0, floor: tight } : wl0.law(c)) } as WorkLimitsTable : undefined;
  const R: Record<string, number> = {}; let blocks = 0; let lanes = 0; const bad: string[] = [];
  for (const kind of [...M0B_KINDS, 'concave'] as const) for (let i = from; i < from + n; i += 1) {
    const face = faceAt(kind, i, seed); const mk = (): ReturnType<typeof faceDistrict> | null => { try { return faceDistrict(face.polygon, districtSeed(kind, seed, i), wl === undefined ? {} : { workLimits: wl }); } catch { return null; } };
    const a = mk(); if (a === null) { bump(R, 'setup refused'); continue; } bump(R, face.polygon.length > 1 ? 'faces with holes' : 'faces plain'); G.__eyKerb = X; const ra = runS8(a.input, NO); G.__eyKerb = undefined; const da = hex(recomputeLevelDigest(a.plat, 1)); const xr = ra.ok ? ra.value.infill.report.refused.length : -1; if (xr !== 0) bump(R, 'arena ladder refused');
    for (const [name, geo, load] of [['plan+load', FAST_X, true], ['plan+insertChain', FAST_X, false], ['short edge+load', FAST, true]] as const) {
      const b = mk(); if (b === null) continue; const T = newTimes(); let probs: string[] = [];
      try { const rb = serial(b.input, NO, T, geo, guarded(load ? loader({ map: null }) : writeChains), (w, plan) => { if (name === 'plan+load') { probs = planProblems(w, plan); blocks += plan.blocks.length; lanes += plan.lanes.length; if (plan.workCut.length > 0) bump(R, 'work-limit exits'); if (plan.lanes.some((l) => l.slit)) bump(R, 'districts with a slit'); if (plan.blocks.some((q) => q.how === 'court')) bump(R, 'districts with a court'); if (plan.blocks.some((q) => q.how === 'unresolved')) bump(R, 'districts unresolved'); } }); const db = hex(recomputeLevelDigest(b.plat, 1)); const st = !rb.ok ? `stage ${rb.code}` : T.refused.length > 0 ? `write refused ${T.refused[0].code}` : db === da ? 'same arena' : 'other arena'; bump(R, `${name}: ${st}`); if ((st !== 'same arena' && name !== 'short edge+load') || st.startsWith('write') || st.startsWith('stage')) bad.push(`${name} ${kind} ${i}: ${st} ${T.refused[0]?.detail ?? ''}`.slice(0, 260)); if (load && T.refused.length === 0) { const ci = checkCI(b.plat).filter((q) => !(q as { holds: boolean }).holds && (q as unknown as { class: string }).class === 'hard'); const ix = checkIndexState(b.plat); if (ci.length + ix.length > 0) bad.push(`${name} ${kind} ${i}: checks ${JSON.stringify(ci).slice(0, 160)} ${ix.slice(0, 2)}`); } } catch (e) { bump(R, `${name}: threw`); bad.push(`${name} ${kind} ${i}: threw ${String(e).slice(0, 200)}`); }
      if (probs.length > 0) { bump(R, 'plan problems'); bad.push(`${name} ${kind} ${i}: ${probs.slice(0, 2).join('; ')}`); }
    }
  }
  console.log(JSON.stringify({ seed, from, n, tight, blocks, lanes, ...R }, null, 0)); for (const b of bad.slice(0, 14)) console.log('  ', b); console.log('  bad', bad.length);
} else {
  const from = Number(get('--from', '3')); const n = Number(get('--n', '4')); const kinds = get('--runs', 'fusion,integrated').split(',') as RunKind[]; const river = A.includes('--river'); const size = { frameHa: Number(get('--frame-ha', '900')), walledHa: Number(get('--walled-ha', '30')), ...(river ? { river: true } : {}) };
  for (let s = from; s < from + n; s += 1) for (const run of kinds) {
    const row: string[] = []; let root = ''; const note: string[] = [];
    for (const m of ['x', 'plan', 'short', 'par', 'wave', 'waveshort'] as const) {
      const T = newTimes(); let probs = 0; let how = ''; G.__eyKerb = m === 'x' ? X : undefined; G.__eyS8 = (input: S8Input, ctx: never) => { try { const r = m === 'x' ? runS8(input, ctx) : m === 'plan' || m === 'short' ? serial(input, ctx, T, m === 'plan' ? FAST_X : FAST, loader({ map: null }), (w, p) => { const q = planProblems(w, p); probs += q.length; if (q.length > 0) note.push(q[0]); }) : m === 'par' ? parallelOneThread(input, ctx, T, FAST_X, loader({ map: null })) : inWaves(input, ctx, T, m === 'wave' ? FAST_X : FAST, loader({ map: null }), null, true); if (!r.ok) how = `${r.code} ${r.detail}`.slice(0, 120); else if (m === 'x') how = `${r.value.blocks.length} blocks ${r.value.infill.report.refused.length} refused`; else how = `${r.value.blocks.length}b`; return r; } catch (e) { how = `threw ${String(e).slice(0, 160)}`; return err('E_INVARIANT', how); } };
      const d = derive(run, s, size); const h = hex((d.model.stageRoots.get('S8') ?? []) as Iterable<number>).slice(0, 8); if (m === 'x') root = h; const ci = m === 'x' ? 0 : checkCI(d.model.kernel.plat(GROUND)).filter((q) => !(q as { holds: boolean }).holds && (q as unknown as { class: string }).class === 'hard').length; row.push(`${m} ${h === root ? 'SAME' : h} ${how}${T.refused.length > 0 ? ` REFUSED ${T.refused.length} ${T.refused[0].detail.slice(0, 90)}` : ''}${T.replans > 0 ? ` replans ${T.replans}` : ''}${probs > 0 ? ` PROBLEMS ${probs}` : ''}${ci > 0 ? ` CI ${ci}` : ''}${T.why !== undefined && Object.keys(T.why).some((q) => q.startsWith('wave')) ? ` ${JSON.stringify(T.why)}` : ''}`);
    }
    console.log(`${run}${river ? ' river' : ''} ${s} | ${row.join(' | ')}${note.length > 0 ? ` NOTE ${note.slice(0, 2).join('; ')}` : ''}`);
  }
}
