// PROBE (child HR): the census cases S18's evidence lists (moved-cases.tsv, residual-cases.tsv: every chain a gate route moved or left
// refused), replayed; per chain that reaches the fifth pass: the work of each attempt, the outcome, the judges, the certificate of a refusal.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { ins, dissolvableProblems } from './shapeOracle.js';
import { countedRefusal } from './caps.js';
import { certifyChain, cutText } from './certifyChain.js';
import { fidelityProblems } from './fidelity.js';
import { allProblems, contentPrint, tx } from './support.js';
import { createHash } from 'node:crypto';
import { replay } from './zzlib.js';
const [SH, OF] = (process.env.ZZ_SHARD ?? '0/1').split('/').map(Number);
const OUT = process.env.ZZ_OUT as string;
const dir = new URL('../../../../../docs/build/checks/M0-a-05-s18-evidence/', import.meta.url);
const keys = new Set<string>();
for (const l of readFileSync(new URL('moved-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c.length > 3 && /^-?[0-9]+$/.test(c[0])) keys.add(`${c[0]}/${c[1]}/${c[2]}`); }
for (const l of readFileSync(new URL('residual-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c[0] === 'kernel') keys.add(`${c[1]}/${c[2]}/${c[3]}`); }
for (const k of [...keys]) if (!/^-?[0-9]+\/(random|constructive|mandatory|fidelity)\/[0-9]+$/.test(k)) keys.delete(k);
it('census', () => {
  let i = 0;
  const done = new Set<string>();
  try { for (const l of readFileSync(OUT, 'utf8').split('\n')) if (l !== '') done.add((JSON.parse(l) as { c: string }).c); } catch { /* none yet */ }
  const until = Date.now() + Number(process.env.ZZ_MS ?? 85000);
  for (const c of [...keys].sort()) {
    if (i++ % OF !== SH || done.has(c)) continue;
    if (Date.now() > until) break;
    const [seed, prop, n] = c.split('/');
    const rows: unknown[] = [];
    const t0 = Date.now();
    let chain = 0;
    replay(prop, Number(seed), Number(n), (p, s) => {
      const att: Record<string, unknown>[] = [];
      (globalThis as { __att?: unknown[] }).__att = att;
      const t = tx(p, s.level);
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
      const long = s.points.length > 40;
      const before = process.env.ZZ_CERT === '2' && !long ? certifyChain(p, s.level, s.cls, s.points, o) : null;
      const r = ins(t, s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
      (globalThis as { __att?: unknown[] }).__att = undefined;
      const print = createHash('sha256').update(contentPrint(p).split('\n').sort().join('\n')).digest('hex').slice(0, 12);
      if (att.length === 0) { rows.push({ chain, way: s.entity, ok: r.ok, print, long, cut: before !== null }); chain += 1; return; }
      const bad = r.ok ? [...allProblems(p), ...dissolvableProblems(p), ...fidelityProblems(p, s.level, s.cls, s.points, o, r.value.placed, s.entity)] : [];
      rows.push({ chain, way: s.entity, long, cut: before !== null, cls: s.cls, npts: s.points.length, ...att[0], work: t.work.total, ok: r.ok, code: r.ok ? 'ok' : r.code, counted: !r.ok && countedRefusal(r.code, r.detail), bad: bad.slice(0, 2), print,
        cert: !r.ok && countedRefusal(r.code, r.detail) && process.env.ZZ_CERT === '1' ? cutText(certifyChain(p, s.level, s.cls, s.points, o)).slice(0, 160) : '' });
      chain += 1;
    });
    appendFileSync(OUT, `${JSON.stringify({ c, ms: Date.now() - t0, rows })}\n`);
  }
}, 3_600_000);
