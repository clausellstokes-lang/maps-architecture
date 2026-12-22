// REFUTER 3 PROBE (review-3): THE SOUNDNESS SIDE of the two new certificate rules — every chain the KERNEL inserts ok while
// replaying census cases: the arena BEFORE the insert, the certificate on each of its segments with the two rules on
// (zzcert2 as measured). A 'cut' here is a segment the kernel routed: the rule (or the base) closes what a lawful mesh uses.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins, tx } from './support.js';
import { certify2 } from './zzcert2.js';
import { segmentsOf } from './zzjoint.js';
import { dumpArena, replay, type Step } from './zzlib.js';

type P2 = [number, number];
const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
describe('zz ref3 d', () => {
  it('reads the two rules on the kernel own commits', () => {
    const IN = process.env.R3_IN ?? '';
    if (IN === '' || process.env.R3_D !== '1') return;
    const OUT = process.env.R3_OUT as string;
    const from = Number(process.env.R3_FROM ?? 0);
    const max = Number(process.env.R3_MAX ?? 40);
    const maxSegs = Number(process.env.R3_MAXSEGS ?? 12);
    const t00 = Date.now();
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step });
    const seen = new Set<string>();
    let n = 0;
    for (const rec of rows) {
      const ck = `${rec.seed}/${rec.property}/${rec.case}`;
      if (seen.has(ck)) continue;
      seen.add(ck);
      if (n++ < from) continue;
      if (n > from + max || Date.now() - t00 > Number(process.env.R3_MS ?? 780000)) break;
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          const arena = dumpArena(p);
          const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
          const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          if (!r.ok || !d.ok) return;
          const segs = segmentsOf(d.value.runs, d.value.points).filter((g) => g.pa[0] !== g.pb[0] || g.pa[1] !== g.pb[1]);
          if (segs.length > maxSegs || arena.edges.length < 6) { appendFileSync(OUT, `${JSON.stringify({ key: `${ck}/${s.entity}`, skipped: true, segs: segs.length, edges: arena.edges.length })}\n`); return; }
          const wide = segs.map((g) => [g.pa, g.pb] as [P2, P2]);
          const res: unknown[] = [];
          let tightPairs = 0; let triples = 0; let shadowed = 0;
          segs.forEach((g, i) => {
            const otherRuns = segs.filter((h) => h.run !== g.run).map((h) => [h.pa, h.pb] as [P2, P2]);
            const small = d.value.runs[g.run].closed && d.value.runs[g.run].vertices.length <= 3;
            const v1 = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide, shadow: true, triples: !small, otherRuns });
            tightPairs += v1.tightPairs ?? 0; triples += (v1.triples ?? []).length; shadowed += v1.shadowed ?? 0;
            if (v1.verdict === 'cut') {
              const base = certify2(arena, s.level, g.pa, g.pb, { pair: true, wide });
              res.push({ i, seg: [g.pa, g.pb], base: base.verdict, both: v1.verdict, shadowed: v1.shadowed, tightPairs: v1.tightPairs, triples: v1.triples, walls: v1.walls.slice(0, 6) });
            }
          });
          appendFileSync(OUT, `${JSON.stringify({ key: `${ck}/${s.entity}`, segs: segs.length, edges: arena.edges.length, tightPairs, triples, shadowed, cuts: res })}\n`);
        });
      } catch (e) {
        appendFileSync(OUT, `${JSON.stringify({ key: ck, error: String(e).slice(0, 200) })}\n`);
      }
    }
  }, 36_000_000);
});
