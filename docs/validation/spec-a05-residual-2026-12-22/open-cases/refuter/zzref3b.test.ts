// REFUTER 3 PROBE (review-3): the 12 CUT rows — the arena and the chain's segments dumped, and the certificate read again
// on every segment: as measured (zzcert2), and by the copy zzref3cert.ts with every lattice seat enumerated and with a
// margin on the two new rules' distance tests.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins, tx } from './support.js';
import { certify2 } from './zzcert2.js';
import { certify2 as certify3 } from './zzref3cert.js';
import { segmentsOf } from './zzjoint.js';
import { dumpArena, replay, type Step } from './zzlib.js';

class Done extends Error {}
type P2 = [number, number];
const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
describe('zz ref3 b', () => {
  it('reads the certificate again', () => {
    const IN = process.env.R3_IN ?? '';
    if (IN === '' || process.env.R3_KEYS === undefined) return;
    const OUT = process.env.R3_OUT as string;
    const only = new Set(readFileSync(process.env.R3_KEYS, 'utf8').split('\n').filter((k) => k !== ''));
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step });
    const G = globalThis as { __ref3?: Record<string, unknown> };
    for (const rec of rows) {
      const key = `${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}`;
      if (!only.has(key)) continue;
      let done = false;
      let out: Record<string, unknown> = {};
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          if (done) throw new Done();
          const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          if (s.entity !== rec.step.entity) return;
          done = true;
          const arena = dumpArena(p);
          const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
          if (!d.ok) { out = { error: 'step 1' }; throw new Done(); }
          const all = segmentsOf(d.value.runs, d.value.points);
          const segs = all.filter((g) => g.pa[0] !== g.pb[0] || g.pa[1] !== g.pb[1]);
          const wide = segs.map((g) => [g.pa, g.pb] as [P2, P2]);
          const res: unknown[] = [];
          segs.forEach((g, i) => {
            const otherRuns = segs.filter((h) => h.run !== g.run).map((h) => [h.pa, h.pb] as [P2, P2]);
            const small = d.value.runs[g.run].closed && d.value.runs[g.run].vertices.length <= 3;
            const o = { pair: true, wide, shadow: true, triples: !small, otherRuns };
            const t0 = Date.now();
            const base = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide });
            const v1 = certify2(arena, s.level, g.pa, g.pb, o);
            const row: Record<string, unknown> = { i, run: g.run, seg: [g.pa, g.pb], small, base: base.verdict, v1: v1.verdict, shadowed: v1.shadowed, tightPairs: v1.tightPairs, triples: v1.triples, walls: v1.walls.slice(0, 8) };
            if (v1.verdict === 'cut' && base.verdict !== 'cut') {
              const run3 = (k: Record<string, unknown>, opt: Record<string, unknown>): Record<string, unknown> => { G.__ref3 = k; const c = certify3(arena, s.level, g.pa, g.pb, opt); delete G.__ref3; return { v: c.verdict, shadowed: c.shadowed, tightPairs: c.tightPairs, triples: (c.triples ?? []).length }; };
              row.v2same = run3({}, o);
              row.x_full = run3({ hotExact: true, full: true, fullBase: true }, o);
              row.x_m2 = run3({ hotExact: true, full: true, fullBase: true, shm: 2, tm: 2 }, o);
              if (process.env.R3_XONLY === '1') { row.ms = Date.now() - t0; res.push(row); return; }
              row.v3fullWide = run3({ full: true }, o);
              row.v3fullBoth = run3({ full: true, fullBase: true }, o);
              row.v4m1 = run3({ full: true, fullBase: true, shm: 1, tm: 1 }, o);
              row.v4m2 = run3({ full: true, fullBase: true, shm: 2, tm: 2 }, o);
              row.v4m3 = run3({ full: true, fullBase: true, shm: 3, tm: 3 }, o);
              row.onlyShadow = run3({}, { pair: true, wide, shadow: true });
              row.onlyTriples = run3({}, { pair: true, wide, triples: !small, otherRuns });
              row.noH = run3({}, { ...o, rules: 'UVPNC' });
            }
            row.ms = Date.now() - t0;
            res.push(row);
          });
          out = { kernel: r.ok ? 'ok' : r.detail.slice(0, 200), level: s.level, cls: s.cls, closed: s.closed, input: s.points, runs: d.value.runs.map((q) => ({ closed: q.closed, n: q.vertices.length })), segs: segs.map((g) => ({ run: g.run, pa: g.pa, pb: g.pb })), verts: arena.verts, edges: arena.edges, res };
          throw new Done();
        });
      } catch (e) {
        if (!done) throw e;
      }
      appendFileSync(OUT, `${JSON.stringify({ key, ...out })}\n`);
    }
  }, 36_000_000);
});
