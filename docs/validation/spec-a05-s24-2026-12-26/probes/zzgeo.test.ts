// PROBE (child HR): the standing arena before each refused chain, as plain data (vertices, edges, one-rings, the decimated chain).
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { ins } from './shapeOracle.js';
import { tx, wideArena } from './support.js';
import { certifyChain, cutText } from './certifyChain.js';
import { dumpVE, dumpArena, replay } from './zzlib.js';
const OUT = process.env.ZZ_OUT as string;
type P2 = [number, number];
const KEYS = (process.env.ZZ_KEYS ?? '').split(';').filter((k) => k !== '');
const SETS = (process.env.ZZ_SETS ?? '').split(';').filter((k) => k !== '');
for (const key of KEYS) it(key, () => {
  const [seed, prop, n, way] = key.split('/');
  let hit = false;
  replay(prop, Number(seed), Number(n), (p, s) => {
    if (hit) return;
    const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
    if (s.entity === way) {
      hit = true;
      const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, o);
      const dec = d.ok ? { points: d.value.points.map((q) => [q.x, q.y]), runs: d.value.runs } : null;
      appendFileSync(OUT, `${JSON.stringify({ key, level: s.level, cls: s.cls, closed: s.closed, role: s.role, points: s.points, dec, arena: dumpArena(p), cert: cutText(certifyChain(p, s.level, s.cls, s.points as P2[], o)) })}\n`);
    }
    ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o);
  });
}, 600_000);
const SET = (JSON.parse(readFileSync(new URL('./register/s15-routerset.json', import.meta.url), 'utf8')) as { cases: { id: string; gridCellCm: number; frame: P2[]; segments: P2[][] }[] }).cases;
for (const id of SETS) it(id, () => {
  const c = SET.find((x) => x.id === id) as (typeof SET)[number];
  const p = wideArena(c.gridCellCm);
  ins(tx(p, 0), c.frame, [{ role: 'invisible', entity: 'arr:frame' }], 'mandatory', { closed: true });
  c.segments.forEach((seg, i) => {
    if (i === c.segments.length - 1) appendFileSync(OUT, `${JSON.stringify({ key: id, level: 0, cls: 'mandatory', closed: false, role: 'invisible', points: seg, dec: { points: seg, runs: [{ closed: false, vertices: [0, 1] }] }, arena: { ...dumpVE(p), faces: [] }, cert: cutText(certifyChain(p, 0, 'mandatory', seg, {})) })}\n`);
    ins(tx(p, 0), seg, [{ role: 'invisible', entity: `arr:s${i}` }], 'mandatory');
  });
}, 600_000);
