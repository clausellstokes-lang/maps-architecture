// B-FUZZ's kind `own-point` (gen.ts `genOwnPoint`; M0-a-05's hardening round S21, LINE 4; C-0711): chains with points of
// their own on each other's runs, and then what takes the chains away again — removals whole and by a stretch, a rekey, a warp
// step, `clearFiner` —, one step a batch through M0-a-06's transaction. No other family of this item removes a chain, so none
// reached the class: a point of a chain that still stands dissolved with the chain it stood on (queue rows Q79, Q195).
//
// After every commit the arena passes `allProblems` and the oracles of the `shape` row (shapeOracle.ts): no point that is due a
// row lacks it, no own point is gone while its chain runs there, no row guards nothing and, while the ledger is exact, no
// row is one too many; and the arena encodes and decodes (a row coarser than its vertex passes every other check and does
// not load). At a sequence's end the whole invariant suite passes. A step that is refused leaves the arena as it was.
//
// THE KNOWN DEFECTS of the removal (LINE 4): Q230 (a coarse chain removed under finer ones) is closed on this base by
// M0-a-06's round S14, so nothing is left out for it; Q236 is closed by this round and drawn. Q237 — a removal refused for
// clearance — is counted, never a failure; so is a batch refused because it would take a vertex out of a level coarser than
// its own (N-s11-5; M0-a-06's round S13). One key at two levels is no case of the kernel (Q232 (b)) and is drawn nowhere.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { setOwner, clearFiner, removeEdges, retypeEdges, tx } from '../../../src/tx/index.js';
import { insertChain, type ChainInsert } from '../../../src/insert/insertChain.js';
import { checkCI, hardProblems } from '../../../src/invariants/index.js';
import { decodeArena, encodeArena } from '../../../src/io/index.js';
import type { KernelResult } from '../../../src/num/index.js';
import type { Level } from '../../../src/types/index.js';
import type { Plat } from '../../../src/arena/index.js';
import { faceAt } from '../../faces/support.js';
import { commit, spec, state } from '../../tx/support.js';
import { box, brush, warpBatch } from '../../warp/support.js';
import { FUZZ_PARAMS } from './caps.js';
import { genOwnPoint, type OwnSequence, type OwnStep } from './gen.js';
import { renamed, restarted, shapeProblems, watchInsertion } from './shapeOracle.js';
import { allProblems, framed, generator, intIn, pt, TIMEOUT } from './support.js';

const SIDE = 4000;
const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
/** The refusals of an insertion that are no defect of this family: the codes B-FUZZ knows (bfuzz.test.ts counts and caps them). */
const INSERT_CODES = new Set(['E_INVARIANT', 'E_KEPT', 'E_LEVEL', 'E_DEGENERATE', 'E_BELOW_MIN_EDGE']);
/** The refusals of a removal, a cut or a rekey that are counted: the defects of M0-a-06 named above, and a stretch that is none. */
const COUNTED: readonly (readonly [string, RegExp])[] = [
  ['clearance (Q237)', /minEdge|clearance/],
  ['a vertex of a coarser level (N-s11-5)', /^E_INVARIANT an L\d batch wrote the L\d index .* outside its promotions and demotions$/],
  ['no stretch', /^E_DEGENERATE /],
];

const fresh = { rederivesFrom: 0 as never };
type Result = KernelResult<unknown>;

/** Carries one step out in a batch of its own; the sequence and the oracles' ledger follow a commit. */
function run(p: Plat, s: OwnStep, seq: OwnSequence): Result {
  const chain = 'entity' in s ? seq.chains.find((c) => c.entity === s.entity) : undefined;
  switch (s.op) {
    case 'insert': {
      const rows = [{ role: s.role, entity: s.entity }];
      const note = watchInsertion(p, s.level, rows);
      const r = tx(p, spec(s.level, fresh), (o) => insertChain(o, s.points.map(([x, y]) => pt(x, y)), rows, 'mandatory'));
      if (!r.ok) return r;
      note((r.value.value as ChainInsert).placed);
      if (chain === undefined) seq.chains.push({ entity: s.entity, roles: new Set([s.role]), level: s.level });
      else chain.roles.add(s.role);
      return r;
    }
    case 'remove': {
      if (chain === undefined) return { ok: true, value: null, warnings: [] };
      const r = tx(p, spec(chain.level, fresh), (o): Result => {
        for (const role of [...chain.roles].slice(1)) {
          const q = removeEdges(o, { role, entity: s.entity });
          if (!q.ok) return q;
        }
        return removeEdges(o, { role: [...chain.roles][0], entity: s.entity });
      });
      if (r.ok) seq.chains.splice(seq.chains.indexOf(chain), 1);
      return r;
    }
    case 'stretch':
      if (chain === undefined) return { ok: true, value: null, warnings: [] };
      return tx(p, spec(chain.level, fresh), (o) => removeEdges(o, { chain: { role: [...chain.roles][0], entity: s.entity }, from: pt(...s.from), to: pt(...s.to) }));
    case 'rekey': {
      if (chain === undefined) return { ok: true, value: null, warnings: [] };
      const r = tx(p, spec(chain.level, fresh), (o): Result => {
        for (const role of [...chain.roles].slice(1)) {
          const q = retypeEdges(o, { role, entity: s.entity }, [], [], { from: s.entity, to: s.to });
          if (!q.ok) return q;
        }
        return retypeEdges(o, { role: [...chain.roles][0], entity: s.entity }, [], [], { from: s.entity, to: s.to });
      });
      if (!r.ok) return r;
      renamed(p, s.entity, s.to);
      chain.entity = s.to;
      return r;
    }
    case 'warp': {
      const [x, y] = s.at;
      const r = warpBatch(p, 1, brush('displace', x, y, s.reach, 1, s.by[0], s.by[1]), box(x - s.reach, y - s.reach, x + s.reach, y + s.reach));
      if (r.ok) restarted(p);
      return r;
    }
    case 'clearFiner': {
      const r = tx(p, spec(1, fresh), (o) => clearFiner(o, { owner: 'block:c', level: 1 }, 1));
      if (r.ok) restarted(p);
      return r;
    }
  }
}

describe('B-FUZZ insertChain: the kind own-point (round S21, LINE 4)', () => {
  it('own points on another chain\'s run, then the chains taken away in random order: every own point keeps its row while it is due one, no row stands idle, the arena valid', () => {
    const kinds = new Map<string, number>();
    const refused = new Map<string, number>();
    const add = (m: Map<string, number>, k: string): void => void m.set(k, (m.get(k) ?? 0) + 1);
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 0x7fffffff }), (seed) => {
        const rnd = generator(seed);
        const p = framed(SIDE);
        // Half of the sequences beside an L1 line whose lower side is a block, for clearFiner.
        if (rnd() < 0.5) {
          const lane = [{ role: 'way', entity: 'own:lane' }];
          const note = watchInsertion(p, 1, lane);
          note((commit(p, 1, (o) => insertChain(o, [pt(0, 2000), pt(SIDE, 2000)], lane, 'mandatory'), fresh).value as ChainInsert).placed);
          commit(p, 1, (o) => setOwner(o, [faceAt(p, 1, 2000, 500)], 'block:c'), fresh);
        }
        const seq: OwnSequence = { chains: [], then: [], next: 0 };
        for (let steps = intIn(rnd, 4, 10); steps > 0 || seq.then.length > 0; steps--) {
          const s = genOwnPoint(p, rnd, SIDE, seq);
          const before = state(p);
          const r = run(p, s, seq);
          const text = JSON.stringify(s);
          if (!r.ok) {
            expect(state(p), text).toBe(before);
            const why = `${r.code} ${r.detail}`;
            if (s.op === 'insert') {
              expect(INSERT_CODES.has(r.code), `${text}: ${why}`).toBe(true);
              add(refused, `insert ${r.code}`);
              continue;
            }
            const known = COUNTED.find(([, re]) => re.test(why));
            expect(known?.[0], `${text}: ${why}`).toBeDefined();
            add(refused, `${s.op}: ${known?.[0]}`);
            continue;
          }
          add(kinds, s.what);
          expect(allProblems(p), text).toEqual([]);
          expect(shapeProblems(p), text).toEqual([]);
          const back = decodeArena(encodeArena(p), p.key);
          expect(back.ok ? '' : `${back.code} ${back.detail}`, text).toBe('');
        }
        expect(hardProblems(checkCI(p))).toEqual([]);
      }),
      FUZZ_PARAMS,
    );
    const list = (m: Map<string, number>): string => [...m].sort().map(([k, n]) => `${k} ${n}`).join(', ');
    console.log(`B-FUZZ insertChain own-point: ${list(kinds)}; refused: ${list(refused)}`);
  }, Math.max(TIMEOUT, RUNS * 100));
});
