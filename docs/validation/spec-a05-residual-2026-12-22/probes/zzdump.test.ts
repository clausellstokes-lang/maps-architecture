// PROBE (spec child's worktree only): replays the census residual's cases and dumps each counted refusal.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { insertTx } from '../../../src/insert/classes.js';
import { countedRefusal } from './caps.js';
import { ins, tx } from './support.js';
import { dumpArena, replay } from './zzlib.js';

const LIST = process.env.ZZ_LIST ?? '';
const OUT = process.env.ZZ_OUT ?? '';
const [SH, OF] = (process.env.ZZ_SHARD ?? '0/1').split('/').map(Number);

describe('zz dump', () => {
  it('dumps', () => {
    const rows = readFileSync(LIST, 'utf8').split('\n').slice(1).filter((l) => l !== '').map((l) => l.split('\t'));
    const cases = new Map<string, string[][]>();
    for (const r of rows) {
      if (r[0] !== 'kernel') continue;
      const k = `${r[1]}\t${r[2]}\t${r[3]}`;
      cases.set(k, [...(cases.get(k) ?? []), r]);
    }
    let i = 0;
    let found = 0;
    for (const [k, want] of cases) {
      if (i++ % OF !== SH) continue;
      const [seed, property, n] = k.split('\t');
      const got: string[] = [];
      replay(property, Number(seed), Number(n), (p, s) => {
        const arena = dumpArena(p);
        const sink: unknown[] = [];
        (globalThis as { __zzRef?: unknown[] }).__zzRef = sink;
        (globalThis as { __zzP5?: unknown }).__zzP5 = undefined;
        const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
        (globalThis as { __zzRef?: unknown[] }).__zzRef = undefined;
        if (r.ok || !countedRefusal(r.code, r.detail)) return;
        const d = decimate(insertTx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
        const dec = d.ok ? { points: d.value.points.map((q) => [q.x, q.y]), runs: d.value.runs.map((u) => ({ closed: u.closed, vertices: u.vertices })), of: d.value.of } : null;
        got.push(`${s.entity}\t${r.detail}`);
        appendFileSync(OUT, `${JSON.stringify({ seed: Number(seed), property, case: Number(n), step: s, code: r.code, detail: r.detail, p5: (globalThis as { __zzP5?: unknown }).__zzP5 ?? null, refusals: sink, dec, arena })}\n`);
        found += 1;
      });
      for (const w of want) expect(got, `${k} ${w[4]}`).toContain(`${w[4]}\t${w[7]}`);
      expect(got.length, k).toBe(want.length);
    }
    console.log(`zz dump shard ${SH}/${OF}: ${found} refusals`);
  }, 3_600_000);
});
