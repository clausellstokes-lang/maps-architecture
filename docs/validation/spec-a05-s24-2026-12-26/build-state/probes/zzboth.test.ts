// PROBE (S24 build): the 195 census cases replayed on the round's base and on the tree, chain by chain.
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as BA from '/home/user/maps-scratch/waves/s24-build/base/plat/packages/kernel/test/insert/step3-5/support.js';
import { replay as replayB } from '/home/user/maps-scratch/waves/s24-build/base/plat/packages/kernel/test/insert/step3-5/zzlib.js';
import { bits as bitsB } from '/home/user/maps-scratch/waves/s24-build/base/plat/packages/kernel/test/tx/support.js';
import { bits as bitsT } from '../../tx/support.js';
import { dissolvableProblems, ins as insT } from './shapeOracle.js';
import { ins as insB } from '/home/user/maps-scratch/waves/s24-build/base/plat/packages/kernel/test/insert/step3-5/shapeOracle.js';
import { countedRefusal } from './caps.js';
import { fidelityProblems } from './fidelity.js';
import { walkProblems } from './walk.js';
import * as TR from './support.js';
import { replay as replayT } from './zzlib.js';
const [SH, OF] = (process.env.ZZ_SHARD ?? '0/1').split('/').map(Number);
const OUT = process.env.ZZ_OUT as string;
const dir = new URL('../../../../../docs/build/checks/M0-a-05-s18-evidence/', import.meta.url);
const keys = new Set<string>();
for (const l of readFileSync(new URL('moved-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c.length > 3 && /^-?[0-9]+$/.test(c[0])) keys.add(`${c[0]}/${c[1]}/${c[2]}`); }
for (const l of readFileSync(new URL('residual-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c[0] === 'kernel') keys.add(`${c[1]}/${c[2]}/${c[3]}`); }
for (const k of [...keys]) if (!/^-?[0-9]+\/(random|constructive|mandatory|fidelity)\/[0-9]+$/.test(k)) keys.delete(k);
const list = process.env.ZZ_KEYS === undefined ? [...keys].sort() : process.env.ZZ_KEYS.split(';');
const h = (s: string): string => createHash('sha256').update(s).digest('hex').slice(0, 16);
it('both', () => {
  const done = new Set<string>();
  try { for (const l of readFileSync(OUT, 'utf8').split('\n')) if (l !== '') done.add((JSON.parse(l) as { c: string }).c); } catch { /* none yet */ }
  let i = 0;
  for (const c of list) {
    if (i++ % OF !== SH || done.has(c)) continue;
    const [seed, prop, n] = c.split('/');
    const run = (S: typeof TR, replay: typeof replayT, bits: typeof bitsT, judge: boolean): Record<string, unknown>[] => {
      const rows: Record<string, unknown>[] = [];
      replay(prop, Number(seed), Number(n), (p, s) => {
        const t = S.tx(p, s.level);
        const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
        const att: Record<string, unknown>[] = [];
        (globalThis as { __att?: unknown[] }).__att = att;
        const r = (judge ? insT : insB as never as typeof insT)(t, s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
        (globalThis as { __att?: unknown[] }).__att = undefined;
        const print = h(S.contentPrint(p));
        const dig = h(JSON.stringify(S.snapshot(p)));
        const bad = judge && r.ok && att.length > 0 ? [...TR.allProblems(p), ...dissolvableProblems(p), ...fidelityProblems(p, s.level, s.cls, s.points, o, r.value.placed, s.entity)] : [];
        const walk = judge && r.ok && att.length > 0 ? walkProblems(p, s.level, s.cls, s.points, o, r.value.placed, s.entity) : [];
        rows.push({ way: s.entity, ok: r.ok, code: r.ok ? 'ok' : `${r.code} ${r.detail}`, counted: !r.ok && countedRefusal(r.code, r.detail), print, dig, bits: h(bits(p)), top: h(JSON.stringify(p.slots)), ...(process.env.ZZ_FULL === undefined ? {} : { full: bits(p) }), journal: h(JSON.stringify(t.journal)),
          placed: r.ok ? h(JSON.stringify(r.value.placed.map((v) => [v, p.vertices.x[v], p.vertices.y[v]]))) : '', warn: h(JSON.stringify([r.ok ? r.warnings : [], t.warnings])), work: t.work.total, counts: h(JSON.stringify(t.work)), bad: bad.slice(0, 2), walk, ...(att[0] ?? {}) });
      });
      return rows;
    };
    appendFileSync(OUT, `${JSON.stringify({ c, base: run(BA as never, replayB as never, bitsB as never, false), tree: run(TR, replayT, bitsT, true) })}\n`);
  }
}, 7_200_000);
