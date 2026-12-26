// PROBE (S24 build): every counted refusal of the 195 census cases: its verdict, the landed certificate's, and the leak mutant's.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { countedRefusal, refusalClassOf } from './caps.js';
import { certifyChain, cutText, verdictOf } from './certifyChain.js';
import { ins } from './shapeOracle.js';
import { tx } from './support.js';
import { replay } from './zzlib.js';
const [SH, OF] = (process.env.ZZ_SHARD ?? '0/1').split('/').map(Number);
const OUT = process.env.ZZ_OUT as string;
const OLD = { shadow: false, reach: false, landing: false, leakRim: false };
const dir = new URL('../../../../../docs/build/checks/M0-a-05-s18-evidence/', import.meta.url);
const keys = new Set<string>();
for (const l of readFileSync(new URL('residual-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c[0] === 'kernel') keys.add(`${c[1]}/${c[2]}/${c[3]}`); }
it('cert', () => {
  const done = new Set<string>();
  try { for (const l of readFileSync(OUT, 'utf8').split('\n')) if (l !== '') done.add((JSON.parse(l) as { c: string }).c); } catch { /* none */ }
  let i = 0;
  for (const c of [...keys].sort()) {
    if (!/^-?[0-9]+\/(random|constructive|mandatory|fidelity)\/[0-9]+$/.test(c)) continue;
    if (i++ % OF !== SH || done.has(c)) continue;
    const [seed, prop, n] = c.split('/');
    const rows: unknown[] = [];
    replay(prop, Number(seed), Number(n), (p, s) => {
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      if (r.ok || !countedRefusal(r.code, r.detail)) return;
      const v = verdictOf(p, s.level, s.cls, s.points, o);
      const cut = (rules: Parameters<typeof certifyChain>[5]): boolean => certifyChain(p, s.level, s.cls, s.points, o, rules) !== null;
      rows.push({ way: s.entity, npts: s.points.length, cls: refusalClassOf(r.detail), verdict: v.verdict, text: cutText(v).slice(0, 400), old: cut(OLD), noLeak: v.verdict === 'certified' ? null : cut({ leak: false }) });
    });
    appendFileSync(OUT, `${JSON.stringify({ c, rows })}\n`);
  }
}, 7_200_000);
