// PROBE (child HR), Q216: the 79 chains of several runs. Each ALONE in the empty frame, through tx/ with its own key (`way`, one chain per
// entity): the commit must refuse it for its own shape, whatever a router finds among other chains. Then the same with a key that allows branches.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { insertChain } from '../../../src/insert/insertChain.js';
import { tx } from '../../../src/tx/index.js';
import { spec, state } from '../../tx/support.js';
import { certifyChain, cutText } from './certifyChain.js';
import { framed, ins, tx as shell } from './support.js';
import { replay, type Step } from './zzlib.js';
const [SH, OF] = (process.env.ZZ_SHARD ?? '0/1').split('/').map(Number);
it('self', () => {
  readFileSync(process.env.ZZ_KEYS as string, 'utf8').split('\n').filter((l) => l !== '').forEach((key, i) => {
    if (i % OF !== SH) return;
    const [seed, prop, n, way] = key.split('/');
    let step: Step | null = null;
    replay(prop, Number(seed), Number(n), (p, s) => {
      if (step !== null) return;
      if (s.entity === way) step = s;
      else ins(shell(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
    });
    const s = step as Step | null;
    if (s === null) { appendFileSync(process.env.ZZ_OUT as string, `${key}\tNOT REACHED\n`); return; }
    const own = process.env.ZZ_OWN === '1';
    const say = (role: string, cls: Step['cls'] = s.cls, alone = true): string => {
      let p = framed(4000);
      if (!alone) replay(prop, Number(seed), Number(n), (q, u) => { if (done) return; if (u.entity === way) { done = true; p = q; return; } ins(shell(q, u.level), u.points, [{ role: u.role, entity: u.entity }], u.cls, { closed: u.closed, ...(u.pinned === undefined ? {} : { pinned: u.pinned }) }); });
      const cut = alone ? '' : ` | ${cutText(certifyChain(p, s.level, s.cls, s.points, { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) })).slice(0, 90)}`;
      const before = state(p);
      const r = tx(p, spec(s.level, { rederivesFrom: 0 as never }), (o) => insertChain(o, s.points.map(([x, y]) => ({ x, y })), [{ role: role as never, entity: way }], cls, { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) }));
      return (r.ok ? 'COMMITS' : `${r.code} ${r.detail.slice(0, 120)}${state(p) === before ? '' : ' WROTE'}`) + cut;
    };
    let done = false;
    if (own) appendFileSync(process.env.ZZ_OUT as string, [key, s.level, s.cls, s.closed ? 'ring' : 'open', s.points.length, say('way', 'mandatory'), process.env.ZZ_ALONE === '1' ? '' : say('way', s.cls, false)].join('\t') + '\n');
    else appendFileSync(process.env.ZZ_OUT as string, `${key}\t${say('way')}\t${say('invisible')}\n`);
  });
}, 600_000);
