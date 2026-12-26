// PROBE (child HR): the nine proved inputs and the three routed ones, the certificate whole and with each new rule off.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { ins } from './support.js';
import { tx, wideArena } from './support.js';
import { certifyChain } from './certifyChain.js';
import type { Rules } from './certificate.js';
import { replay } from './zzlib.js';
type P2 = [number, number];
const OFF: [string, Rules][] = [['whole', {}], ['shadow', { shadow: false }], ['reach', { reach: false }], ['landing', { landing: false }], ['with step 2', { exact: true }], ['leakRim', { leakRim: false }], ['all four', { shadow: false, reach: false, landing: false, leakRim: false }]];
const say = (key: string, f: (r: Rules) => unknown): void => appendFileSync(process.env.ZZ_OUT as string, `${key}\t${OFF.map(([n, r]) => `${n} ${f(r) === null ? 'open' : 'cut'}`).join('\t')}\n`);
for (const key of (process.env.ZZ_KEYS as string).split(';')) it(key, () => {
  const [seed, prop, n, way] = key.split('/'); let hit = false;
  replay(prop, Number(seed), Number(n), (p, s) => {
    if (hit) return; const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
    if (s.entity === way) { hit = true; say(key, (r) => certifyChain(p, s.level, s.cls, s.points as P2[], o, r)); return; }
    ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
  });
}, 300_000);
const SET = (JSON.parse(readFileSync(new URL('./register/s15-routerset.json', import.meta.url), 'utf8')) as { cases: { id: string; gridCellCm: number; frame: P2[]; segments: P2[][] }[] }).cases;
for (const id of ['integrated-73', 'integrated-243', 'site-relief-3000-default-77', 'flat-9', 'integrated-751']) it(id, () => {
  const c = SET.find((x) => x.id === id) as (typeof SET)[number]; const p = wideArena(c.gridCellCm);
  ins(tx(p, 0), c.frame, [{ role: 'invisible', entity: 'arr:frame' }], 'mandatory', { closed: true });
  c.segments.forEach((seg, i) => { if (i === c.segments.length - 1) say(id, (r) => certifyChain(p, 0, 'mandatory', seg, {}, r)); else ins(tx(p, 0), seg, [{ role: 'invisible', entity: `arr:s${i}` }], 'mandatory'); });
}, 300_000);
