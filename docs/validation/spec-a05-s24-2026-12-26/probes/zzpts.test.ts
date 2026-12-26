// PROBE (child HR): the 79 inputs as step 1 leaves them (points and runs), for selfcross.py.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins, tx } from './support.js';
import { replay } from './zzlib.js';
it('pts', () => {
  for (const key of readFileSync(process.env.ZZ_KEYS as string, 'utf8').split('\n').filter((l) => l !== '')) {
    const [seed, prop, n, way] = key.split('/'); let hit = false;
    replay(prop, Number(seed), Number(n), (p, s) => {
      if (hit) return; const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      if (s.entity === way) { hit = true; const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, o); appendFileSync(process.env.ZZ_OUT as string, `${JSON.stringify({ key, cls: s.cls, closed: s.closed, given: s.points, points: d.ok ? d.value.points.map((q) => [q.x, q.y]) : [], of: d.ok ? d.value.of : [], runs: d.ok ? d.value.runs : [], why: d.ok ? '' : d.detail })}\n`); return; }
      ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
    });
  }
}, 600_000);
