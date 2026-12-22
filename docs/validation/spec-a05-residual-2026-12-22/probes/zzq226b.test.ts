import { appendFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fidelityProblems } from './fidelity.js';
import { ins, tx } from './support.js';
import { replay } from './zzlib.js';
describe('zz q226 pins', () => {
  it('judges', () => {
    replay('mandatory', 1816164111, 60, (p, s) => {
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      if (s.entity !== 'way:m' || !r.ok) return;
      const lit = fidelityProblems(p, s.level, s.cls, s.points, o, r.value.placed, s.entity);
      appendFileSync(process.env.ZZ_OUT as string, 'literal ' + JSON.stringify(lit) + '\n');
      for (const dx of [-10, -15, -20, -30, -40]) {
        const pts = s.points.map(([x, y], i) => (i < 2 ? [x + dx, y] : [x, y]) as [number, number]);
        appendFileSync(process.env.ZZ_OUT as string, 'planted ' + dx + ' ' + JSON.stringify(fidelityProblems(p, s.level, s.cls, pts, o, r.value.placed, s.entity)) + '\n');
      }
      expect(true).toBe(true);
    });
  });
});
