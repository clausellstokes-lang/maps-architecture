// Round S24, LINE 4 (Q297, the rest of Q233, N-s14-1, N-s14c-2; ruled unlawful input, J843, J892): a key — role, entity,
// ordinal — stands at one level (§3.4). insertChain refuses a chain that would give its key a second level, by name, before
// anything is read, charged or written: before the round the case committed, the suite's level-consistency row failed on it
// and encodeArena threw, and a later rekey or removal of a stretch threw. Another role of the entity at another level
// and the key again at its own level stay lawful.
import { describe, expect, it } from 'vitest';
import type { Plat } from '../../../src/arena/index.js';
import { insertChain } from '../../../src/insert/insertChain.js';
import { checkCI, hardProblems, suiteEnv, suiteReport } from '../../../src/invariants/index.js';
import { encodeArena } from '../../../src/io/index.js';
import { tx as door } from '../../../src/tx/index.js';
import type { Level } from '../../../src/types/index.js';
import { bits, spec, state } from '../../tx/support.js';
import { dissolvableProblems, ins } from './shapeOracle.js';
import { allProblems, framed, pt, tx } from './support.js';

type P2 = readonly [number, number];
interface Put {
  readonly level: Level;
  readonly role?: string;
  readonly entity: string;
  readonly closed?: boolean;
  readonly points: readonly P2[];
}
const rowOf = (s: Put): { role: string; entity: string } => ({ role: s.role ?? 'invisible', entity: s.entity });
/** One chain in a batch of its own through the door of tx/, the invariant suite wired in: 'ok', or the refusal. */
function put(p: Plat, s: Put): string {
  const r = door(p, spec(s.level, { rederivesFrom: 0 as never }), (o) => insertChain(o, s.points.map(([x, y]) => pt(x, y)), [rowOf(s)], 'mandatory', { closed: s.closed === true }), suiteEnv({ report: suiteReport() }));
  return r.ok ? 'ok' : `${r.code} ${r.detail}`;
}
const text = (role: string, entity: string, stands: Level, batch: Level): string => `E_LEVEL (${role}, ${entity}) stands at L${stands}: an L${batch} batch gives no key a second level (§3.4)`;
/** The arena is sound: every judge of the folder, the suite over the whole arena, and it encodes. */
function sound(p: Plat): void {
  expect(allProblems(p)).toEqual([]);
  expect(dissolvableProblems(p)).toEqual([]);
  expect(hardProblems(checkCI(p))).toEqual([]);
  expect(() => encodeArena(p)).not.toThrow();
}

const LEFT: readonly P2[] = [[500, 500], [1500, 500]];
const APART: readonly P2[] = [[500, 3000], [1500, 3000]];

describe('LINE 4 (round S24): a chain that would give its key a second level is refused by name before the first write (§3.4)', () => {
  it('Q297: an L2 chain over its own key\'s finer ring, along a coarser ring of another key', () => {
    const p = framed(4000);
    expect(put(p, { level: 1, entity: 'c', closed: true, points: [[1040, 1040], [2960, 1040], [2960, 1680], [1040, 1680]] })).toBe('ok');
    expect(put(p, { level: 3, entity: 'x', closed: true, points: [[1040, 1680], [1680, 1680], [1680, 2960], [1040, 2960]] })).toBe('ok');
    const [before, all] = [state(p), bits(p)];
    expect(put(p, { level: 2, entity: 'x', points: [[2960, 1680], [1040, 1680]] })).toBe(text('invisible', 'x', 3, 2));
    expect([state(p), bits(p)]).toEqual([before, all]);
    sound(p);
  });

  for (const [first, second] of [[3, 2], [2, 3], [1, 4], [4, 1], [0, 1], [1, 0]] as const) {
    it(`the two chains apart, L${first} then L${second}: refused with the key's text; arena, index and version as before, nothing charged`, () => {
      const p = framed(4000);
      expect(put(p, { level: first, entity: 'x', points: LEFT })).toBe('ok');
      const [before, all] = [state(p), bits(p)];
      expect(put(p, { level: second, entity: 'x', points: APART })).toBe(text('invisible', 'x', first, second));
      expect([state(p), bits(p)]).toEqual([before, all]);
      // the op's own answer, on a shell: no work, no warning, no journal entry
      const t = tx(p, second);
      const fresh = JSON.stringify([t.work, t.warnings, t.journal]);
      const r = ins(t, APART, [{ role: 'invisible', entity: 'x' }]);
      expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe(text('invisible', 'x', first, second));
      expect(JSON.stringify([t.work, t.warnings, t.journal])).toBe(fresh);
      expect(bits(p)).toBe(all);
      sound(p);
    });
  }

  it('one row of several: the chain is refused for the key that stands elsewhere, whichever row names it', () => {
    const p = framed(4000);
    expect(put(p, { level: 1, entity: 'x', points: LEFT })).toBe('ok');
    const all = bits(p);
    const r = ins(tx(p, 2), APART, [{ role: 'invisible', entity: 'y' }, { role: 'invisible', entity: 'x' }]);
    expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe(text('invisible', 'x', 1, 2));
    expect(bits(p)).toBe(all);
  });

  it('the lawful neighbours commit: the key again at its level, another role of the entity at another level, another entity', () => {
    const p = framed(4000);
    expect(put(p, { level: 1, role: 'way', entity: 'x', points: [[2500, 1500], [3500, 1500]] })).toBe('ok');
    expect(put(p, { level: 2, entity: 'x', points: LEFT })).toBe('ok');
    expect(put(p, { level: 2, entity: 'x', points: APART })).toBe('ok');
    expect(put(p, { level: 3, role: 'kerb', entity: 'x', points: [[2500, 500], [3500, 500]] })).toBe('ok');
    expect(put(p, { level: 3, entity: 'y', points: [[2500, 3000], [3500, 3000]] })).toBe('ok');
    sound(p);
  });
});
