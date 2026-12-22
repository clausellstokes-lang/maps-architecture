// PROBE: the arena round a point, as text (ZS_KEY, ZS_AT "x,y", ZS_R).
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins, tx } from './support.js';
import { segmentsOf } from './zzjoint.js';
import { dumpArena, replay, type Step } from './zzlib.js';

class Done extends Error {}
const optsOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
describe('zz spot', () => {
  it('dumps', () => {
    const KEY = process.env.ZS_KEY ?? '';
    if (KEY === '') return;
    const spots = (process.env.ZS_AT ?? '').split(';').filter((x) => x !== '').map((x) => x.split(',').map(Number));
    const R = Number(process.env.ZS_R ?? 110);
    const rows = readFileSync(process.env.ZJ_IN as string, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step; detail: string });
    for (const rec of rows) {
      if (`${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}` !== KEY) continue;
      let done = false;
      let out: Record<string, unknown> = {};
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          if (done) throw new Done();
          const before = s.entity === rec.step.entity ? dumpArena(p) : null;
          const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          if (before === null) return;
          done = true;
          const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
          const segs = d.ok ? segmentsOf(d.value.runs, d.value.points).map((g) => [g.run, g.pa, g.pb]) : [];
          const local = spots.map(([cx, cy]) => {
            const near = (x: number, y: number): boolean => Math.abs(x - cx) <= R && Math.abs(y - cy) <= R;
            const dist = (x1: number, y1: number, x2: number, y2: number): number => {
              const dx = x2 - x1; const dy = y2 - y1; const l2 = dx * dx + dy * dy;
              const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((cx - x1) * dx + (cy - y1) * dy) / l2));
              return Math.hypot(x1 + t * dx - cx, y1 + t * dy - cy);
            };
            return {
              at: [cx, cy],
              verts: before.verts.map((v, i) => [i, ...v]).filter((v) => near(v[1], v[2])),
              edges: before.edges.map(([u, w, l]) => ({ u, w, a: before.verts[u].slice(0, 2), b: before.verts[w].slice(0, 2), l, d: Math.round(dist(before.verts[u][0], before.verts[u][1], before.verts[w][0], before.verts[w][1]) * 10) / 10 })).filter((e) => e.d <= R),
            };
          });
          out = { kernel: r.ok ? 'ok' : r.detail, level: s.level, cls: s.cls, closed: s.closed, points: s.points, segs, local };
          throw new Done();
        });
      } catch (e) {
        if (!done) throw e;
      }
      appendFileSync(process.env.ZJ_OUT as string, `${JSON.stringify({ key: KEY, ...out })}\n`);
    }
  }, 3_600_000);
});
