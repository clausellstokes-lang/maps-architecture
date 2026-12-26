// M0-a-06, hardening round S15: what the commit's seats (tx/seats.ts) cost and leave behind where they do nothing.
//
//   THE WORK — a batch that removed no edge and restored no vertex (an insertion, a warp) asks nothing for seats: its index
//              queries, counted one by one, are as many as of the same batch committed without `seatFiner`;
//   THE UNDO — a seat that was written and cannot stand whole is taken back whole: vertices, half-edges, rows, faces, index,
//              journals, warnings and the batch's log are what they were before it.
import { describe, expect, it, vi } from 'vitest';
import type { Plat } from '../../src/arena/index.js';
import { chainJournal, insertChain } from '../../src/insert/index.js';
import { removeEdges, tx } from '../../src/tx/index.js';
import { seatFiner } from '../../src/tx/seats.js';
import type { OpenTx } from '../../src/tx/state.js';
import type { Level } from '../../src/types/index.js';
import { warp } from '../../src/warp/index.js';
import { bits, framed, pt, spec } from './support.js';

const asked = vi.hoisted(() => ({ queries: 0, seats: true }));
vi.mock('../../src/index/index.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/index/index.js')>();
  const query: typeof real.query = (...a) => ((asked.queries += 1), real.query(...a));
  return { ...real, query };
});
// `seats` false: the commit as it was before the round, without the call.
vi.mock('../../src/tx/seats.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/tx/seats.js')>();
  const seatFiner: typeof real.seatFiner = (t) => (asked.seats ? real.seatFiner(t) : undefined);
  return { ...real, seatFiner };
});

type XY = readonly [number, number];
type Chain = readonly [points: readonly XY[], entity: string, level: Level];
const ROLE = 'invisible';
const FROM = { rederivesFrom: 0 as never };

/** One chain a batch; the index queries each batch asked, from its first op to its commit. */
function lay(p: Plat, chains: readonly Chain[]): number[] {
  return chains.map(([points, entity, level]) => {
    asked.queries = 0;
    const r = tx(p, spec(level, FROM), (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role: ROLE, entity }], 'mandatory'));
    expect(r, entity).toMatchObject({ ok: true });
    return asked.queries;
  });
}

const A: Chain = [[[200, 2000], [3800, 2000]], 'A', 1];
const X: Chain = [[[2000, 2000], [3000, 2300]], 'X', 1];
const P: XY = [2058, 2017];

/** Every array, map and count of the batch a seat may write, as text. */
const logged = (t: OpenTx): string => JSON.stringify([t.log, t.journal, chainJournal(t), t.warnings], (_, v: unknown) => (v instanceof Map || v instanceof Set ? [...(v as Iterable<unknown>)] : v));

describe('the commit of a batch that removed no edge and restored no vertex', () => {
  /** The index queries of five insertions and a warp of f, whose end is joined to A by X alone: what a removal would seat stands there. */
  const work = (seats: boolean): number[] => {
    asked.seats = seats;
    const p = framed();
    const laid = lay(p, [A, X, [[P, [1900, 2400]], 'f', 2], [[P, [2100, 2700]], 'g', 3], [[[1500, 1700], [1500, 2030]], 'h', 4]]);
    asked.queries = 0;
    const r = tx(p, spec(2, FROM), (o) => warp(o, { displacement: () => ({ x: 0, y: 4 }) }, 2, [pt(1890, 2390), pt(1910, 2390), pt(1910, 2410), pt(1890, 2410)]));
    expect(r.ok && r.value.record?.moved.length).toBe(1);
    const warped = asked.queries;
    // The same arena, X gone: here the seats do ask.
    asked.queries = 0;
    tx(p, spec(1, FROM), (o) => removeEdges(o, { role: ROLE, entity: 'X' }));
    asked.seats = true;
    return [...laid, warped, asked.queries];
  };

  it('asks the index as often as without the seats, batch by batch; the removal after them asks more', () => {
    const [without, withSeats] = [work(false), work(true)];
    expect(withSeats.slice(0, -1)).toEqual(without.slice(0, -1));
    expect(Math.min(...without)).toBeGreaterThan(0);
    expect(withSeats[6]).toBeGreaterThan(without[6]);
  });
});

describe('a seat that cannot be written whole', () => {
  const undone: readonly (readonly [string, readonly Chain[]])[] = [
    ['what stands on the moved edge would come beside a finer vertex', [A, X, [[P, [1200, 2250]], 'f', 2], [[[1700, 2900], [1629, 2134]], 'g', 3], [[[1500, 1700], [1629, 2100]], 'o', 4]]],
    ['what stands on the moved edge has no place on its new line', [A, X, [[P, [1200, 2250]], 'f', 3], [[[1609, 2108], [1629, 2134], [1637, 2101]], 'g', 4]]],
  ];
  it.each(undone)('%s: the arena bit for bit, its index, the journals, the warnings and the log are what they were', (_, chains) => {
    const read = (some: readonly Chain[]): { same: boolean; written: number } => {
      const p = framed();
      lay(p, some);
      let out = { same: false, written: 0 };
      tx(p, spec(1, FROM), (o) => {
        const r = removeEdges(o, { role: ROLE, entity: 'X' });
        const t = o as OpenTx;
        const [arena, log] = [bits(p), logged(t)];
        seatFiner(t);
        out = { same: bits(p) === arena && logged(t) === log, written: t.log.moved.length };
        return r;
      });
      return out;
    };
    // Without the finest chain the seat stands: with it, the same seat is written and taken back.
    expect(read(chains.slice(0, -1))).toEqual({ same: false, written: expect.any(Number) as number });
    expect(read(chains)).toEqual({ same: true, written: 0 });
  });
});
