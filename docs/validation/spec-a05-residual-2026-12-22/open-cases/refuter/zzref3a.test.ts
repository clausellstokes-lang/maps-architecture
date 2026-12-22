// REFUTER 3 PROBE (review-3): the 48 ROUTE rows planned again with their recorded settings, EVERY path written out, the
// arena before and after dumped, both fidelity judges (the tree's and the Q226 groups draft), and buildChain's retrace judge.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { fidelityProblems } from './fidelity.js';
import { allProblems, dissolvableProblems, ins, tx } from './support.js';
import { jointPlan, segmentsOf } from './zzjoint.js';
import { dumpArena, replay, type Step } from './zzlib.js';
import { buildChain } from './zzverify.test.js';

class Done extends Error {}
type P2 = [number, number];
const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });

describe('zz ref3 a', () => {
  it('re-plans and dumps', () => {
    const IN = process.env.R3_IN ?? '';
    if (IN === '') return;
    const OUT = process.env.R3_OUT as string;
    const settings = JSON.parse(readFileSync(process.env.R3_SET as string, 'utf8')) as Record<string, { budget: number; alts: number; window: number; disc: boolean; fan?: boolean }>;
    const [SH, OF] = (process.env.R3_SHARD ?? '0/1').split('/').map(Number);
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step });
    let i = 0;
    for (const rec of rows) {
      const key = `${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}`;
      const st = settings[key];
      if (st === undefined) continue;
      if (i++ % OF !== SH) continue;
      let out: Record<string, unknown> = { final: 'NOTREACHED' };
      let done = false;
      const t0 = Date.now();
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          if (done) throw new Done();
          const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          if (s.entity !== rec.step.entity) return;
          done = true;
          try {
            const before = dumpArena(p);
            const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
            if (!d.ok) { out = { final: 'STEP1' }; throw new Done(); }
            const segs = segmentsOf(d.value.runs, d.value.points);
            const plan = jointPlan(before, s.level, s.cls, segs, d.value.runs.length, { maxAlts: st.alts, budget: st.budget, window: st.window, msBudget: Number(process.env.R3_MS ?? 600000), disc: st.disc, ...(st.fan === false ? { fan: false } : {}) });
            out = { kernel: r.ok ? 'ok' : r.code, kdetail: r.ok ? '' : r.detail.slice(0, 160), role: s.role, level: s.level, cls: s.cls, closed: s.closed, input: s.points, runs: d.value.runs.map((q) => ({ closed: q.closed, n: q.vertices.length })), segs: segs.map((g) => ({ run: g.run, pa: g.pa, pb: g.pb, ia: g.ia, ib: g.ib })), plan: { ok: plan.ok, why: plan.why ?? null, calls: plan.routeCalls, backtracks: plan.backtracks, ms: plan.ms } };
            if (!plan.ok) { out.final = 'NOPLAN'; out.plan = { ...(out.plan as object), deepest: plan.deepest, failSeg: plan.failSeg ?? null, failDebug: (plan.failDebug ?? '').slice(0, 300) }; throw new Done(); }
            if (process.env.R3_LIGHT === '1') { out.final = 'PLANNED'; delete out.input; throw new Done(); }
            out.paths = plan.paths;
            const built = buildChain(p, s, before.faces, plan.paths);
            out.built = { ok: built.ok, why: built.why ?? null, retrace: (built as unknown as { retrace?: string[] }).retrace ?? null };
            if (built.ok && built.placed !== undefined) {
              process.env.ZZ_FID_LOG = `${OUT}.fid`;
              const fid = fidelityProblems(p, s.level, s.cls, s.points.map(([x, y]) => [x, y] as P2), optsOf(s), built.placed, s.entity);
              delete process.env.ZZ_FID_LOG;
              const all = allProblems(p);
              const dis = dissolvableProblems(p);
              out.judges = { fidelity: fid.slice(0, 4), all: all.slice(0, 4), dissolvable: dis.slice(0, 4) };
              out.final = fid.length === 0 && all.length === 0 && dis.length === 0 ? 'ROUTE?' : 'BADBUILD';
              const after = dumpArena(p);
              out.before = { verts: before.verts, edges: before.edges };
              out.after = { verts: after.verts, edges: after.edges };
              out.placed = built.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]);
            } else out.final = 'BADBUILD';
          } catch (e) {
            if (e instanceof Done) throw e;
            out = { ...out, final: 'ERROR', error: String(e instanceof Error ? e.stack : e).slice(0, 1500) };
          }
          throw new Done();
        });
      } catch (e) {
        if (!done) throw e;
      }
      appendFileSync(OUT, `${JSON.stringify({ key, ...out, totalMs: Date.now() - t0 })}\n`);
    }
  }, 36_000_000);
});
