// REFUTER's probe: LINE 2's condition against the base's outcomes (frame families: L0 = the 4 000 cm square), and T2's committed route.
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins, tx } from './support.js';
import { replay } from './zzlib.js';
it('line2', () => {
  const out = process.env.REF_OUT ?? '';
  if (out === '' || process.env.REF_FAM === undefined) return;
  const [fam, seed, max] = process.env.REF_FAM.split(':');
  const tally: Record<string, number> = {}; const ex: Record<string, string> = {};
  const t0 = Date.now(); let i = 0;
  for (; i < Number(max) && Date.now() - t0 < 500_000; i++) replay(fam, Number(seed), i, (p, s) => {
    const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
    const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, o);
    const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
    if (!d.ok || s.level < 1) return;
    const far = d.value.points.some((q) => Math.hypot(Math.max(0, -q.x, q.x - 4000), Math.max(0, -q.y, q.y - 4000)) ** 2 > 5408.0001);
    if (!far) return;
    const code = `${s.cls} ${r.ok ? 'COMMITS' : r.code}${!r.ok && r.detail.includes('(N-43)') ? ' N-43' : ''}`;
    tally[code] = (tally[code] ?? 0) + 1;
    ex[code] ??= `${seed}/${fam}/${i}/${s.entity} ${r.ok ? '' : r.detail.slice(0, 160)}`;
  });
  appendFileSync(out, `${JSON.stringify({ fam, seed, cases: i, tally, ex })}\n`);
}, 900_000);
