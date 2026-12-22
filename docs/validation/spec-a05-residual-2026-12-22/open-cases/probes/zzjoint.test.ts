// PROBE (spec child's worktree only): the open cases, each through THE JOINT SEARCH (zzjoint.ts) and, where it plans a
// chain, the plan written with the kernel's raw writers and judged (zzverify.test.ts `buildChain` and its judges) and
// each run walked (a simple path or ring, no vertex met twice).
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { fidelityProblems } from './fidelity.js';
import { allProblems, dissolvableProblems, ins, tx, wideArena } from './support.js';
import { crossGroups, jointPlan, segmentsOf } from './zzjoint.js';
import { dumpArena, replay, type Step } from './zzlib.js';
import { buildChain } from './zzverify.test.js';

class Done extends Error {}
type P2 = [number, number];
const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });

export function jointCase(p: Parameters<typeof dumpArena>[0], s: Step): Record<string, unknown> {
  const arena = dumpArena(p);
  const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
  if (!d.ok) return { final: 'STEP1', why: `${d.code} ${d.detail}` };
  const segs = segmentsOf(d.value.runs, d.value.points);
  const env = (k: string, dflt: number): number => (process.env[k] === undefined ? dflt : Number(process.env[k]));
  const plan = jointPlan(arena, s.level, s.cls, segs, d.value.runs.length, { maxAlts: env('ZJ_ALTS', 5), budget: env('ZJ_BUDGET', 800), window: env('ZJ_WINDOW', 6), msBudget: env('ZJ_MS', 240000), closeOwnVertices: process.env.ZJ_OPENOWN !== '1', disc: process.env.ZJ_DISC === '1' });
  const base = { level: s.level, cls: s.cls, closed: s.closed, npts: s.points.length, runs: d.value.runs.length, segs: segs.length, plan: { ok: plan.ok, why: plan.why ?? null, calls: plan.routeCalls, backtracks: plan.backtracks, deepest: plan.deepest, altsUsed: plan.alts.map((a, i) => [i, a - 1]).filter(([, a]) => a > 0), failSeg: plan.failSeg ?? null, failDebug: plan.failDebug ?? null, ms: plan.ms } };
  if (!plan.ok) return { ...base, final: 'NOPLAN', groups: plan.failSeg === undefined ? null : crossGroups(arena, s.level, plan.failSeg[0], plan.failSeg[1]) };
  // the walk: each run's vertices in order, none met twice (a ring's first met again only as its last)
  const walk: string[] = [];
  d.value.runs.forEach((run, r) => {
    const seq: string[] = [];
    segs.forEach((sg, i) => {
      if (sg.run !== r) return;
      const path = plan.paths[i];
      if (path === null || path === undefined) return;
      for (const q of path) {
        const k = `${q.x},${q.y}`;
        if (seq[seq.length - 1] !== k) seq.push(k);
      }
    });
    const ring = run.closed && seq.length > 1 && seq[0] === seq[seq.length - 1];
    const body = ring ? seq.slice(0, -1) : seq;
    if (new Set(body).size !== body.length) walk.push(`run ${r}: a vertex met twice`);
    if (run.closed && !ring && seq.length > 1) walk.push(`run ${r}: a closed run not closed`);
  });
  const built = buildChain(p, s, arena.faces, plan.paths);
  let judges: Record<string, unknown> | null = null;
  let final = 'BADBUILD';
  if (built.ok && built.placed !== undefined) {
    const fid = fidelityProblems(p, s.level, s.cls, s.points.map(([x, y]) => [x, y] as P2), optsOf(s), built.placed, s.entity);
    const all = allProblems(p);
    const dis = dissolvableProblems(p);
    judges = { fidelity: fid.slice(0, 4), all: all.slice(0, 4), dissolvable: dis.slice(0, 4), walk };
    final = fid.length === 0 && all.length === 0 && dis.length === 0 && walk.length === 0 ? 'ROUTE' : 'BADBUILD';
  }
  return { ...base, final, built: { ok: built.ok, why: built.why ?? null, ms: built.ms }, judges, routes: plan.paths.map((path, i) => ({ i, seg: [segs[i].pa, segs[i].pb], path })).filter((x) => x.path !== null && ((x.path as unknown[]).length > 2 || (x.path as { kind: string }[]).some((q) => q.kind !== 'free'))).slice(0, 60) };
}

describe('zz joint', () => {
  it('plans and builds', () => {
    const IN = process.env.ZJ_IN ?? '';
    if (IN === '') return;
    const OUT = process.env.ZJ_OUT as string;
    const [SH, OF] = (process.env.ZJ_SHARD ?? '0/1').split('/').map(Number);
    const only = new Set((process.env.ZJ_ONLY ?? '').split(';').filter((x) => x !== ''));
    const keysFile = process.env.ZJ_KEYS ?? '';
    if (keysFile !== '') for (const k of readFileSync(keysFile, 'utf8').split('\n')) if (k !== '') only.add(k);
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step; detail: string });
    let i = 0;
    for (const rec of rows) {
      const key = `${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}`;
      if (only.size > 0 && !only.has(key)) continue;
      if (i++ % OF !== SH) continue;
      let out: Record<string, unknown> | null = null;
      let done = false;
      const t0 = Date.now();
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          if (done) throw new Done();
          if (s.entity !== rec.step.entity) {
            ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
            return;
          }
          done = true;
          const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          try {
            out = { kernel: r.ok ? 'ok' : `${r.code}`, ...jointCase(p, s) };
          } catch (e) {
            out = { final: 'ERROR', error: String(e instanceof Error ? e.stack : e).slice(0, 1500) };
          }
          throw new Done();
        });
      } catch (e) {
        if (!done) throw e;
      }
      appendFileSync(OUT, `${JSON.stringify({ key, ...(out ?? { final: 'NOTREACHED' }), totalMs: Date.now() - t0 })}\n`);
    }
  }, 36_000_000);
});

// The four set inputs (the register's { id, frame, segments }): the chains before the refused one inserted by the
// kernel, the refused chain through the joint search. ZJ_SET the file, ZJ_ONLY the ids.
describe('zz joint set', () => {
  it('plans and builds the logged inputs', () => {
    const file = process.env.ZJ_SET ?? '';
    if (file === '') return;
    const OUT = process.env.ZJ_OUT as string;
    const only = new Set((process.env.ZJ_ONLY ?? '').split(';').filter((x) => x !== ''));
    for (const l of readFileSync(file, 'utf8').split('\n')) {
      if (l === '') continue;
      const c = JSON.parse(l) as { id: string; gridCellCm?: number; frame?: P2[]; segments?: P2[][]; log?: { level: number; cls: 'mandatory' | 'optional'; closed: boolean; points: P2[]; role: string; entity: string }[] };
      if (only.size > 0 && !only.has(c.id)) continue;
      const log = c.log ?? [{ level: 0, cls: 'mandatory' as const, closed: true, points: c.frame as P2[], role: 'invisible', entity: 'arr:frame' }, ...(c.segments as P2[][]).map((seg, i) => ({ level: 0, cls: 'mandatory' as const, closed: false, points: seg, role: 'invisible', entity: `arr:s${i}` }))];
      const p = wideArena(c.gridCellCm ?? 4096);
      const t0 = Date.now();
      let out: Record<string, unknown> = { final: 'NOTREACHED' };
      log.forEach((st, i) => {
        const s = { level: st.level, cls: st.cls, closed: st.closed, points: st.points, entity: st.entity, role: st.role } as unknown as Step;
        const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
        if (i < log.length - 1) return;
        try {
          out = { kernel: r.ok ? 'ok' : `${r.code}`, ...jointCase(p, s) };
        } catch (e) {
          out = { final: 'ERROR', error: String(e instanceof Error ? e.stack : e).slice(0, 1500) };
        }
      });
      appendFileSync(OUT, `${JSON.stringify({ key: c.id, ...out, totalMs: Date.now() - t0 })}\n`);
    }
  }, 36_000_000);
});
