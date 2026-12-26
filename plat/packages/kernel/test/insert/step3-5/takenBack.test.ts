// Round S22, LINE 4 (Q332): a chain taken back leaves no write of its own in the batch's index log. `rollback` puts the
// arena back and enters every index item written since the mark again as the arena then stands; the writes of an item that
// does not live then — a coarser record the re-walk made for the refused chain, among them — cancel out and leave the log,
// so the batch's end (§3.10's index levels and freshness row, `checkIndexBatch`) does not read them as writes of the batch.
// The live items' writes stay, in their order: tx/frames.ts takes a batch given up back write by write, from the log's end.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Plat } from '../../../src/arena/index.js';
import { checkIndexState, indexOf } from '../../../src/index/index.js';
import type { InsertTx } from '../../../src/insert/classes.js';
import { decodeArena, encodeArena } from '../../../src/io/index.js';
import { tx, type Overlay } from '../../../src/tx/index.js';
import type { Level } from '../../../src/types/index.js';
import { network } from '../../arr/bands/support.js';
import { ladderNetwork, Population } from '../../arr/bands/population.js';
import { allProblems, bits, commit, framed, ins, must, spec, state } from '../../tx/support.js';
import { FUZZ_PARAMS } from './caps.js';
import { genChain } from './gen.js';
import { generator, intIn, TIMEOUT } from './support.js';

type P2 = [number, number];
const way = (o: Overlay, pts: P2[], entity: string): ReturnType<typeof ins> => ins(o, pts, [{ role: 'way', entity }]);
const LEAVES_THE_MAP = (n: number): string => `E_LEVEL a new edge of an L${n} batch lies outside every L0 face: no parent holds its faces (§2.2 rule 2)`;
const said = (r: { readonly ok: true } | { readonly ok: false; readonly code: string; readonly detail: string }): string => (r.ok ? 'ok' : `${r.code} ${r.detail}`);

/** The frame of 4000, an L1 way across its middle, an L2 way from that way's (1000, 2000) up to the frame. */
function standing(): Plat {
  const p = framed(4000);
  commit(p, 1, (o) => way(o, [[0, 2000], [4000, 2000]], 'way:1'));
  commit(p, 2, (o) => way(o, [[1000, 2000], [1000, 4000]], 'way:2'));
  return p;
}
/** A copy through its saved bytes: its index is packed, every item in a static partition. */
function packed(p: Plat): Plat {
  const cells = p.index?.levels.map((l) => l.dynamic.cellCm) as [number, number, number, number, number];
  return must(decodeArena(encodeArena(p), p.key, { index: { gridCellCm: cells } }));
}
const whole = (p: Plat): string => `${bits(p)}\n${state(p)}`;
const GIVEN_UP = { ok: false, code: 'E_INVARIANT', detail: 'given up' } as const;

describe('LINE 4 (round S22, Q332): a refused chain\'s dead writes leave the batch\'s index log', () => {
  // The L3 chain down to (2000, −300) leaves the map: the re-walk makes an L2 record for the L1 face it splits, then refuses.
  const OUT: P2[] = [[2000, 1000], [2000, -300]];

  it('(a) a refused chain that made a coarser record, then a lawful one: the batch commits, and the log after the refusal is as long as before it', () => {
    const p = standing();
    let log: number[] = [];
    const r = tx(p, spec(3), (o) => {
      const writes = (): number => indexOf(p).log?.writes.length ?? -1;
      const before = writes();
      expect(said(way(o, OUT, 'way:3'))).toBe(LEAVES_THE_MAP(3));
      log = [before, writes()];
      return way(o, [[2000, 2000], [2000, 4000]], 'way:4');
    });
    expect(said(r)).toBe('ok');
    expect(log[0]).toBeGreaterThanOrEqual(0);
    expect(log[1]).toBe(log[0]);
    expect([allProblems(p), checkIndexState(p)]).toEqual([[], []]);
  });

  it('(b) the same batch given up after the refused chain: arena, index and version bit for bit as before it', () => {
    const p = standing();
    const before = whole(p);
    const r = tx(p, spec(3), (o) => {
      expect(said(way(o, OUT, 'way:3'))).toBe(LEAVES_THE_MAP(3));
      return GIVEN_UP;
    });
    expect(said(r)).toBe('E_INVARIANT given up');
    expect(whole(p)).toBe(before);
  });

  it('(c) the bands\' network 7 988 at seed 20261112: corridorUnion and bandUnion commit, nothing refused', () => {
    const input: Parameters<typeof network>[0] = [
      { a: 14264, b: 28, hw: 7, knots: null, ends: 'square' },
      { a: 6867, b: 8319, hw: 446, knots: [473, 377], ends: 'square' },
      { a: 9600, b: 12, hw: 442, knots: [227, 559], ends: 'square' },
    ];
    const acc = new Population();
    ladderNetwork(() => network(input), input, 7988, acc);
    expect(acc.refused).toEqual([]);
    expect(acc.ops.reduce((s, k) => s + k, 0)).toBe(2);
    expect(acc.problems).toEqual([]);
  }, TIMEOUT);

  // The L1 chain starts at the L2 way's foot on the L1 way, which it promotes, and leaves the map: the vertex lives on, its
  // index entries moved from its static partition and back. Only a packed index says anything here.
  const PROMOTES: P2[] = [[1000, 2000], [1000, 500], [1000, -300]];

  it('(d) a refused chain with a live item among its writes, on a packed index, then the batch given up: bit for bit', () => {
    const p = packed(standing());
    const before = whole(p);
    let live = 0;
    const r = tx(p, spec(1), (o) => {
      const writes = indexOf(p).log?.writes ?? [];
      const n0 = writes.length;
      expect(said(way(o, PROMOTES, 'way:3'))).toBe(LEAVES_THE_MAP(1));
      live = writes.length - n0;
      return GIVEN_UP;
    });
    expect(said(r)).toBe('E_INVARIANT given up');
    expect(live).toBeGreaterThan(0);
    expect(whole(p)).toBe(before);
  });

  it('(d) the same with a lawful chain after it: the batch commits', () => {
    const p = packed(standing());
    const r = tx(p, spec(1), (o) => {
      expect(said(way(o, PROMOTES, 'way:3'))).toBe(LEAVES_THE_MAP(1));
      return way(o, [[3000, 0], [3000, 2000]], 'way:4');
    });
    expect(said(r)).toBe('ok');
    expect([allProblems(p), checkIndexState(p)]).toEqual([[], []]);
  });

  // The same over drawn batches: two to five of gen.ts's chains in one batch, about a third led out of the map, on an index
  // packed or not. Each batch is made twice: given up, and committed as far as its chains stand.
  it('drawn batches with refused chains: given up, bit for bit; committed, never refused for a coarser level\'s index', () => {
    const seen = { batches: 0, refused: 0, afterARefusal: 0 };
    fc.assert(fc.property(fc.integer({ min: 1, max: 0x7fffffff }), (seed) => {
      const build = (keep: boolean): void => {
        const rnd = generator(seed);
        let p = framed(4000);
        const chain = (o: InsertTx, q: Plat, n: Level, i: string): boolean => {
          const g = genChain(q, rnd, 4000, n);
          const points = g.points.map(([x, y]): P2 => [x, y]);
          if (i.startsWith('x') && rnd() < 0.35) points[points.length - 1] = [intIn(rnd, 200, 3800), -intIn(rnd, 100, 900)];
          return ins(o, points, [{ role: 'invisible', entity: `way:${i}` }], g.cls, { closed: g.closed }).ok;
        };
        for (let i = intIn(rnd, 1, 4), n = 0; i > 0; i--, n = Math.min(3, n + intIn(rnd, 0, 1))) {
          const lv = n as Level;
          tx(p, spec(lv), (o) => (chain(o, p, lv, `b${i}`) ? { ok: true, value: null, warnings: [] } : GIVEN_UP));
        }
        if (rnd() < 0.5) p = packed(p);
        const before = whole(p);
        const n = intIn(rnd, 1, 4) as Level;
        let stood = 0;
        let refused = 0;
        const r = tx(p, spec(n), (o) => {
          for (let i = intIn(rnd, 2, 5); i > 0; i--) {
            if (chain(o, p, n, `x${i}`)) stood += 1;
            else refused += 1;
          }
          return keep ? { ok: true, value: null, warnings: [] } : GIVEN_UP;
        });
        if (!keep) {
          expect(said(r)).toBe('E_INVARIANT given up');
          expect(whole(p)).toBe(before);
          return;
        }
        expect(said(r)).not.toContain('outside its promotions and demotions');
        if (r.ok) expect([allProblems(p), checkIndexState(p)]).toEqual([[], []]);
        seen.batches += 1;
        seen.refused += refused;
        if (refused > 0 && stood > 0 && r.ok) seen.afterARefusal += 1;
      };
      build(false);
      build(true);
    }), { ...FUZZ_PARAMS, numRuns: Math.max(100, Math.ceil((fc.readConfigureGlobal().numRuns ?? 10_000) / 5)) });
    console.log(`LINE 4: ${seen.batches} batches, ${seen.refused} chains refused in them, ${seen.afterARefusal} batches committed with both a refused chain and one that stood`);
    expect(seen.afterARefusal).toBeGreaterThan(seen.batches / 10);
  }, TIMEOUT);
});
