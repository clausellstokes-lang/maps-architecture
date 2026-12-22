import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { chainEdges, fidelityProblems, routedSegments } from './fidelity.js';
import { ins, tx } from './support.js';
import { replay } from './zzlib.js';
describe('zz q226', () => {
  it('replays', () => {
    const out: unknown[] = [];
    replay('mandatory', 1816164111, 60, (p, s) => {
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      const rec: Record<string, unknown> = { entity: s.entity, level: s.level, cls: s.cls, closed: s.closed, points: s.points, ok: r.ok, res: r.ok ? r.warnings : `${r.code} ${r.detail}` };
      if (r.ok) {
        const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, o);
        rec.placed = r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]);
        if (d.ok) { rec.dec = d.value.points.map((q) => [q.x, q.y]); rec.of = d.value.of; rec.runs = d.value.runs; }
        rec.segs = routedSegments(p, s.level, s.cls, s.points, o, r.value.placed);
        rec.fid = fidelityProblems(p, s.level, s.cls, s.points, o, r.value.placed, s.entity);
        rec.edges = chainEdges(p, s.entity);
      }
      out.push(rec);
    });
    writeFileSync('/home/user/maps-scratch/a05r/res/q226.json', JSON.stringify(out));
  });
});
