import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as S from './support.js';
import * as O from './shapeOracle.js';
import * as B from '/home/user/maps-scratch/base0-wt/plat/packages/kernel/test/insert/step3-5/support.js';
import { fidelityProblems } from './fidelity.js';
import { walkProblems } from './walk.js';
import { replay } from './zzlib.js';
const out = (o: unknown): void => appendFileSync(process.env.ZZ_OUT as string, JSON.stringify(o) + '\n');
const dir = new URL('../../../../../docs/build/checks/M0-a-05-s18-evidence/', import.meta.url);
const keys = new Set<string>();
for (const l of readFileSync(new URL('moved-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c.length > 3 && /^-?[0-9]+$/.test(c[0])) keys.add(`${c[0]}/${c[1]}/${c[2]}`); }
for (const l of readFileSync(new URL('residual-cases.tsv', dir), 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c[0] === 'kernel') keys.add(`${c[1]}/${c[2]}/${c[3]}`); }
it('both', () => {
  const until = Date.now() + Number(process.env.Z_MS ?? 80000);
  const fresh = process.env.Z_FRESH; const n: Record<string, number> = {}; const c = (k: string, d = 1): void => { n[k] = (n[k] ?? 0) + d; };
  const list = fresh === undefined ? [...keys].filter((k) => /^-?[0-9]+\/(random|constructive|mandatory|fidelity)\/[0-9]+$/.test(k)).sort() : null;
  let last = 0;
  for (let i = Number(process.env.Z_FROM ?? 0); Date.now() < until && (list === null || i < list.length); i++) {
    last = i;
    const [seed, prop, k] = list !== null ? list[i].split('/') : [fresh as string, ['constructive', 'mandatory', 'random'][i % 3], String(Math.floor(i / 3))];
    c('cases'); let q = B.framed(4000); let div = false;
    replay(prop, Number(seed), Number(k), (p, s) => {
      const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) }; const roles = [{ role: s.role, entity: s.entity }];
      if (div) { S.ins(S.tx(p, s.level), s.points, roles, s.cls, o); return; }
      const g = globalThis as any; g.__loop = { hit: 0, wrong: 0 }; const att: any[] = []; g.__att = att;
      const s0 = JSON.stringify(S.snapshot(p));
      const t = S.tx(p, s.level); const tb = B.tx(q, s.level);
      const r = S.ins(t, s.points, roles, s.cls, o); g.__att = undefined;
      const rb = B.ins(tb, s.points, roles, s.cls, o);
      c('chains'); const id = `${seed}/${prop}/${k}/${s.entity}`;
      if (g.__loop.hit > 0) { c('loopChains'); c(rb.ok ? 'loopBaseOk' : 'loopBaseNo'); } if (g.__loop.wrong > 0) out({ bug: 'LOOP', id });
      if (att.length > 0) { c('fifth'); if (!att[0].ok1) c('second'); if (rb.ok) c('fifthBaseOk'); }
      const pr = S.contentPrint(p).split('\n').sort().join(); const same = pr === B.contentPrint(q).split('\n').sort().join();
      if (rb.ok) {
        if (!r.ok) { c('LOST'); out({ bug: 'LOST', id, d: r.detail }); div = true; return; }
        if (!same || JSON.stringify(r.warnings) !== JSON.stringify(rb.warnings) || JSON.stringify(r.value.placed) !== JSON.stringify(rb.value.placed)) { c('MOVED'); out({ bug: 'MOVED', id }); div = true; return; }
        if (t.work.total !== tb.work.total) { c('WORK'); out({ bug: 'WORK', id, w: [t.work.total, tb.work.total], loop: g.__loop.hit }); }
      } else if (r.ok) {
        c('newly'); const bad = [...S.allProblems(p), ...O.dissolvableProblems(p), ...fidelityProblems(p, s.level, s.cls, s.points as never, o, r.value.placed, s.entity), ...walkProblems(p, s.level, s.cls, s.points as never, o, r.value.placed, s.entity)];
        out({ note: 'NEWLY', id, bad: bad.slice(0, 3), work: t.work.total }); div = true;
      } else {
        if (r.code !== rb.code || r.detail !== rb.detail) { c('DETAIL'); out({ note: 'DETAIL', id, a: r.code + ' ' + r.detail, b: rb.code + ' ' + rb.detail }); }
        if (JSON.stringify(S.snapshot(p)) !== s0) { c('UNDO'); out({ bug: 'UNDO', id }); }
      }
    });
  }
  out({ last, of: list?.length, ...n });
}, 3_600_000);
