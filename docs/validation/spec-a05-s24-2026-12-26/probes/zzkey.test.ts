// PROBE (child HR), seams for M0-a-06: a key at two levels met by a rekey and by the removal of a stretch (N-s14-1, the rest of Q233).
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { insertChain } from '../../../src/insert/insertChain.js';
import { removeEdges, retypeEdges, tx } from '../../../src/tx/index.js';
import { spec, state } from '../../tx/support.js';
import { framed, pt } from './support.js';
import type { Level } from '../../../src/types/index.js';
type P2 = [number, number];
const F = { rederivesFrom: 0 as never };
const out = (s: string): void => appendFileSync(process.env.ZZ_OUT as string, `${s}\n`);
const sq = (x: number, y: number, a: number): P2[] => [[x, y], [x + a, y], [x + a, y + a], [x, y + a]];
for (const [lo, hi] of [[1, 4], [2, 3], [1, 2]] as [Level, Level][]) for (const at of [lo, hi]) for (const op of ['rekey', 'rekey onto', 'stretch', 'whole'] as const) it(`L${lo}+L${hi} ${op} at L${at}`, () => {
  const p = framed(4000);
  const put = (l: Level, e: string, pts: P2[]): void => { const r = tx(p, spec(l, F), (o) => insertChain(o, pts.map(([x, y]) => pt(x, y)), [{ role: 'invisible' as never, entity: e }], 'mandatory', { closed: true })); if (!r.ok) out(`put ${r.code} ${r.detail}`); };
  put(lo, 'x', sq(1000, 2900, 640)); if (op === 'rekey onto') put(lo, 'k', sq(2600, 600, 300)); put(hi, op === 'rekey onto' ? 'k' : 'x', sq(600, 1200, 300));
  const before = state(p); let say = '';
  try {
    const r = tx(p, spec(at, F), (o) => (op === 'rekey' || op === 'rekey onto' ? retypeEdges(o, { role: 'invisible', entity: 'x' } as never, [], [], { from: 'x', to: 'k' } as never) as never
      : op === 'whole' ? removeEdges(o, { role: 'invisible', entity: 'x' } as never) as never
      : removeEdges(o, { chain: { role: 'invisible', entity: 'x' }, from: pt(1000, 2900), to: pt(1640, 2900) } as never) as never));
    say = r.ok ? 'ok' : `${r.code} ${r.detail}`;
  } catch (e) { say = `THROWS ${String(e).slice(0, 170)}`; }
  out(`L${lo}+L${hi} ${op} at L${at}: ${say} | ${state(p) === before ? 'arena as before' : 'arena changed'}`);
});
