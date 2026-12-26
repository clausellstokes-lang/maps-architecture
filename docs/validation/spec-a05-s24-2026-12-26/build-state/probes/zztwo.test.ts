// PROBE (child HR), Q297 with N-s14c-2: one key at two levels at the insertion's door.
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { insertChain } from '../../../src/insert/insertChain.js';
import { checkCI, hardProblems } from '../../../src/invariants/index.js';
import { encodeArena } from '../../../src/io/index.js';
import { tx } from '../../../src/tx/index.js';
import { spec, state } from '../../tx/support.js';
import { framed, pt } from './support.js';
import type { Level } from '../../../src/types/index.js';
type P2 = [number, number];
const run = (name: string, steps: { level: Level; entity: string; role?: string; closed?: boolean; points: P2[] }[]): void => {
  it(name, () => {
    const p = framed(4000);
    const out: string[] = [];
    for (const s of steps) {
      const before = state(p);
      const r = tx(p, spec(s.level, { rederivesFrom: 0 as never }), (o) => insertChain(o, s.points.map(([x, y]) => pt(x, y)), [{ role: (s.role ?? 'invisible') as never, entity: s.entity }], 'mandatory', { closed: s.closed === true }));
      let after = '';
      if (r.ok) { try { encodeArena(p); } catch (e) { after = ` | ENCODE THROWS ${String(e).slice(0, 110)}`; } const h = hardProblems(checkCI(p)); if (h.length > 0) after += ` | SUITE ${JSON.stringify(h[0]).slice(0, 160)}`; }
      out.push(`L${s.level} ${s.entity}: ${r.ok ? 'ok' : `${r.code} ${r.detail}${state(p) === before ? ' (nothing written)' : ' WROTE'}`}${after}`);
    }
    appendFileSync(process.env.ZZ_OUT as string, `${name}\n  ${out.join('\n  ')}\n`);
  });
};
const c = { level: 1 as Level, entity: 'c', closed: true, points: [[1040, 1040], [2960, 1040], [2960, 1680], [1040, 1680]] as P2[] };
run('N-s14c-2: coarser over its own finer run', [c, { level: 3, entity: 'x', closed: true, points: [[1040, 1680], [1680, 1680], [1680, 2960], [1040, 2960]] }, { level: 2, entity: 'x', points: [[2960, 1680], [1040, 1680]] }]);
run('finer beside its own coarser run, apart', [{ level: 1, entity: 'x', points: [[500, 500], [1500, 500]] }, { level: 3, entity: 'x', points: [[500, 3000], [1500, 3000]] }]);
run('the same level again', [{ level: 2, entity: 'x', points: [[500, 500], [1500, 500]] }, { level: 2, entity: 'x', points: [[500, 3000], [1500, 3000]] }]);
run('another role of the entity at another level', [{ level: 2, entity: 'x', points: [[500, 500], [1500, 500]] }, { level: 3, entity: 'x', role: 'kerb', points: [[500, 3000], [1500, 3000]] }]);
