// PROBE: per open case and per segment of its chain — the corrected certificate (pair join; chain-wide gates), the verdict
// with each class of joins left out, and a witness of the connection.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins, tx } from './support.js';
import { certify2 } from './zzcert2.js';
import { segmentsOf } from './zzjoint.js';
import { dumpArena, replay, type Step } from './zzlib.js';

class Done extends Error {}
type P2 = [number, number];
const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
describe('zz witness', () => {
  it('reads the certificate join by join', () => {
    const IN = process.env.ZJ_IN ?? '';
    if (IN === '') return;
    const OUT = process.env.ZJ_OUT as string;
    const only = new Set<string>();
    for (const k of readFileSync(process.env.ZJ_KEYS as string, 'utf8').split('\n')) if (k !== '') only.add(k);
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step; detail: string });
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
          const segs = segmentsOf(d.value.runs, d.value.points).filter((g) => g.pa[0] !== g.pb[0] || g.pa[1] !== g.pb[1]);
          const wide = segs.map((g) => [g.pa, g.pb] as [P2, P2]);
          const res: unknown[] = [];
          const limit = Number(process.env.ZJ_MAXSEG ?? 400);
          segs.slice(0, limit).forEach((g, i) => {
            const alone = certify2(arena, s.level, g.pa, g.pb, { pair: true });
            const c = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide });
            const otherRuns = segs.filter((h) => h.run !== g.run).map((h) => [h.pa, h.pb] as [P2, P2]);
            const small = d.value.runs[g.run].closed && d.value.runs[g.run].vertices.length <= 3;
            const sh = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true });
            const tr = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true, triples: !small, otherRuns: process.env.ZJ_NOGUARD === '1' ? [] : otherRuns, ...(process.env.ZJ_RULES === undefined ? {} : { rules: process.env.ZJ_RULES }) });
            const fn = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true, triples: !small, fans: !small, otherRuns: process.env.ZJ_NOGUARD === '1' ? [] : otherRuns });
            if (process.env.ZJ_WIT === '1') { const w = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true, triples: !small, otherRuns, witness: true }); res.push({ i, seg: [g.pa, g.pb], v: w.verdict, witness: w.witness, by: w.by, tagCount: w.tagCount, shadowed: w.shadowed, tightPairs: w.tightPairs, triples: w.triples, conflicts: w.conflicts, unsplittable: w.unsplittable, gates: w.gates }); }
            if (alone.verdict === 'cut' || c.verdict === 'cut' || sh.verdict === 'cut' || tr.verdict === 'cut' || fn.verdict === 'cut' || (fn.fans ?? []).length > 0 || (fn.fanCapped ?? 0) > 0 || process.env.ZJ_FANDBG === '1') res.push({ i, run: g.run, seg: [g.pa, g.pb], alone: alone.verdict, wide: c.verdict, shadow: sh.verdict, both: tr.verdict, fan: fn.verdict, fans: (fn.fans ?? []).slice(0, 4), fanVisited: fn.fanVisited, fanCapped: fn.fanCapped, fanDbg: (fn as unknown as { fanDbg: string[] }).fanDbg, shadowed: sh.shadowed, tightPairs: tr.tightPairs, triples: (tr.triples ?? []).slice(0, 4), walls: (tr.verdict === 'cut' ? tr.walls : alone.walls).slice(0, 6), conflicts: tr.conflicts, unsplittable: tr.unsplittable });
          });
          out = { kernel: r.ok ? 'ok' : r.detail.slice(0, 200), level: s.level, cls: s.cls, runs: d.value.runs.length, segs: segs.length, res };
          throw new Done();
        });
      } catch (e) {
        if (!done) throw e;
      }
      appendFileSync(OUT, `${JSON.stringify({ key, ...out })}\n`);
    }
  }, 36_000_000);
});

// The set inputs (the register's { id, frame, segments }): the same certificate readings on the refused chain's segments.
import { wideArena } from './support.js';
describe('zz witness set', () => {
  it('reads the certificate on the logged inputs', () => {
    const file = process.env.ZJ_SET ?? '';
    if (file === '') return;
    const OUT = process.env.ZJ_OUT as string;
    const only = new Set((process.env.ZJ_ONLY ?? '').split(';').filter((x) => x !== ''));
    for (const l of readFileSync(file, 'utf8').split('\n')) {
      if (l === '') continue;
      const c = JSON.parse(l) as { id: string; gridCellCm?: number; frame?: P2[]; segments?: P2[][] };
      if (only.size > 0 && !only.has(c.id)) continue;
      const log = [{ level: 0, cls: 'mandatory' as const, closed: true, points: c.frame as P2[], role: 'invisible', entity: 'arr:frame' }, ...(c.segments as P2[][]).map((seg, i) => ({ level: 0, cls: 'mandatory' as const, closed: false, points: seg, role: 'invisible', entity: `arr:s${i}` }))];
      const p = wideArena(c.gridCellCm ?? 4096);
      const res: unknown[] = [];
      log.forEach((st, i) => {
        const s = { level: st.level, cls: st.cls, closed: st.closed, points: st.points, entity: st.entity, role: st.role } as unknown as Step;
        const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
        if (i < log.length - 1) return;
        const arena = dumpArena(p);
        const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
        if (!d.ok) return;
        const segs = segmentsOf(d.value.runs, d.value.points).filter((g) => g.pa[0] !== g.pb[0] || g.pa[1] !== g.pb[1]);
        const wide = segs.map((g) => [g.pa, g.pb] as [P2, P2]);
        segs.forEach((g, k) => {
          const otherRuns = segs.filter((h) => h.run !== g.run).map((h) => [h.pa, h.pb] as [P2, P2]);
          const base = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide });
          const tr = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true, triples: true, otherRuns });
          const fn = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true, triples: true, fans: true, otherRuns });
          res.push({ i: k, seg: [g.pa, g.pb], kernel: r.ok ? 'ok' : r.code, wide: base.verdict, both: tr.verdict, fan: fn.verdict, shadowed: tr.shadowed, tightPairs: tr.tightPairs, triples: tr.triples, fans: fn.fans, fanVisited: fn.fanVisited, fanCapped: fn.fanCapped, fanDbg: (fn as unknown as { fanDbg: string[] }).fanDbg, walls: fn.walls.slice(0, 6) });
        });
      });
      appendFileSync(OUT, `${JSON.stringify({ key: c.id, res })}\n`);
    }
  }, 36_000_000);
});
