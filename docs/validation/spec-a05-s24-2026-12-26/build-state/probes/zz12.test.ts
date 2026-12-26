// PROBE (child HR): the twelve lawful inputs of Q216, each replayed on the source as it stands: outcome, work, certificate.
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ins } from './shapeOracle.js';
import { tx, wideArena, allProblems } from './support.js';
import { fidelityProblems } from './fidelity.js';
import { replay, type Step } from './zzlib.js';
const OUT = process.env.ZZ_OUT as string;
const KEYS = (process.env.ZZ_KEYS ?? '-7817/constructive/223/way:2;6301/constructive/9792/way:5;-7817/constructive/9463/way:5;7703/mandatory/9354/way:m;-5203/constructive/7689/way:6;-5801/constructive/5498/way:5;-6803/constructive/1466/way:5;5101/constructive/528/way:6').split(';').filter((k) => k !== '');
const SETS = (process.env.ZZ_SETS ?? 'integrated-73;integrated-243;site-relief-3000-default-77;flat-9').split(';').filter((k) => k !== '');
class Done extends Error {}
type P2 = [number, number];
const out = (o: unknown): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`);
for (const key of KEYS) it(key, () => {
  const [seed, prop, n, way] = key.split('/');
  try {
    replay(prop, Number(seed), Number(n), (p, s) => {
      const t = tx(p, s.level);
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      const t0 = Date.now();
      const r = ins(t, s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      if (s.entity !== way) return;
      const bad = r.ok ? [...allProblems(p), ...fidelityProblems(p, s.level, s.cls, s.points as P2[], o, r.value.placed, s.entity)] : [];
      out({ key, level: s.level, cls: s.cls, closed: s.closed, npts: s.points.length, points: s.points, ok: r.ok, detail: r.ok ? r.warnings.map((w) => `${w.code}×${w.count}`) : `${r.code} ${r.detail}`, bad: bad.slice(0, 3), work: t.work.total, ms: Date.now() - t0 });
      throw new Done();
    });
  } catch (e) { if (!(e instanceof Done) && !String(e).includes('Done')) throw e; }
}, 600_000);
const SET = (JSON.parse(readFileSync(new URL('./register/s15-routerset.json', import.meta.url), 'utf8')) as { cases: { id: string; gridCellCm: number; frame: P2[]; segments: P2[][] }[] }).cases;
for (const id of SETS) it(id, () => {
  const c = SET.find((x) => x.id === id) as (typeof SET)[number];
  const p = wideArena(c.gridCellCm);
  ins(tx(p, 0), c.frame, [{ role: 'invisible', entity: 'arr:frame' }], 'mandatory', { closed: true });
  c.segments.forEach((seg, i) => {
    const t = tx(p, 0);
    const t0 = Date.now();
    const r = ins(t, seg, [{ role: 'invisible', entity: `arr:s${i}` }], 'mandatory');
    if (i === c.segments.length - 1 || !r.ok) out({ key: id, i, of: c.segments.length, points: seg, ok: r.ok, detail: r.ok ? r.warnings.map((w) => `${w.code}×${w.count}`) : `${r.code} ${r.detail}`, bad: r.ok ? allProblems(p).slice(0, 3) : [], work: t.work.total, ms: Date.now() - t0 });
  });
}, 600_000);
