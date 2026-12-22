// REFUTER 3 PROBE (review-3): what the KERNEL's own committed multi-run chains look like — the retrace judge of
// zzverify.test.ts `buildChain` (degree parity against run ends) and the branch count (degree > 2) on every chain the
// kernel inserts ok while replaying census cases. Reads nothing of the joint search.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { chainEdges } from './fidelity.js';
import { ins, tx } from './support.js';
import { replay, type Step } from './zzlib.js';

const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
describe('zz ref3 c', () => {
  it('judges the kernel own commits', () => {
    const IN = process.env.R3_IN ?? '';
    if (IN === '' || process.env.R3_C !== '1') return;
    const OUT = process.env.R3_OUT as string;
    const max = Number(process.env.R3_MAX ?? 60);
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step });
    const seen = new Set<string>();
    let n = 0;
    for (const rec of rows) {
      const ck = `${rec.seed}/${rec.property}/${rec.case}`;
      if (seen.has(ck)) continue;
      seen.add(ck);
      if (n++ >= max) break;
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
          const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          if (!r.ok || !d.ok) { appendFileSync(OUT, `${JSON.stringify({ key: `${ck}/${s.entity}`, ok: false, code: r.ok ? 'step1' : r.code, npts: s.points.length })}\n`); return; }
          const dec = d.value;
          const deg = new Map<string, number>();
          for (const [x1, y1, x2, y2] of chainEdges(p, s.entity)) for (const k of [`${x1},${y1}`, `${x2},${y2}`]) deg.set(k, (deg.get(k) ?? 0) + 1);
          const landed = new Map<number, number>();
          dec.of.forEach((j, i) => { landed.set(j, r.value.placed[i]); });
          const runEnds = new Map<string, number>();
          let openRuns = 0;
          for (const run of dec.runs) {
            if (run.closed) continue;
            openRuns += 1;
            for (const i of [run.vertices[0], run.vertices[run.vertices.length - 1]]) {
              const v = landed.get(i);
              if (v === undefined) continue;
              const k = `${p.vertices.x[v]},${p.vertices.y[v]}`;
              runEnds.set(k, (runEnds.get(k) ?? 0) + 1);
            }
          }
          let retrace = 0;
          for (const k of new Set([...deg.keys(), ...runEnds.keys()])) if (((deg.get(k) ?? 0) % 2) !== ((runEnds.get(k) ?? 0) % 2)) retrace += 1;
          const branch = [...deg.values()].filter((x) => x > 2).length;
          const odd3 = [...deg.values()].filter((x) => x % 2 === 1 && x > 2).length;
          appendFileSync(OUT, `${JSON.stringify({ key: `${ck}/${s.entity}`, ok: true, role: s.role, npts: s.points.length, runs: dec.runs.length, openRuns, edges: deg.size, retrace, branch, odd3 })}\n`);
        });
      } catch (e) {
        appendFileSync(OUT, `${JSON.stringify({ key: ck, error: String(e).slice(0, 200) })}\n`);
      }
    }
  }, 36_000_000);
});
