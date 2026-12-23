// M0-a-03: the dynamic uniform grid (§3.3 *Spatial indexes* (b)) — O(1) insert and delete (an item entered in at most
// MAX_ITEM_CELLS cells, a larger one in the level's large set), replacement by key, and candidates that are exactly
// the entries whose boxes meet the query box, each once — against a model on random operations; the marks a call answers
// each key once by (no set and no cell array a call; one array per kind, by slot, grown as slots grow; Q127, Q69 (c));
// and the index's grids taking their cells per level.
import { describe, expect, it } from 'vitest';
import { attachIndex, boxesMeet, createGrid, gridCandidates, ITEM_EDGE, ITEM_FACE, ITEM_VERTEX, itemKey, MAX_ITEM_CELLS, type Box } from '../../src/index/index.js';
import { gridPut, gridTake } from '../../src/index/grid.js';
import { buildArena, CELLS, generator, intIn, QUARTERS } from './support.js';

function randomBox(rnd: () => number): Box {
  const x = intIn(rnd, -5000, 5000) + (rnd() < 0.3 ? 0.71 : 0);
  const y = intIn(rnd, -5000, 5000) - (rnd() < 0.3 ? 0.71 : 0);
  const big = rnd() < 0.1;
  return { minX: x, minY: y, maxX: x + intIn(rnd, 0, big ? 8000 : 300), maxY: y + intIn(rnd, 0, big ? 8000 : 300) };
}

/** A box over sixteen cells of 100 cm: four by four. */
const SIXTEEN: Box = { minX: 0, minY: 0, maxX: 350, maxY: 350 };

/** Runs `fn` with `globalThis.Set` and `Array.prototype.push` replaced by counting stand-ins, put back afterwards. */
function counted<T>(fn: () => T): { result: T; sets: number; pushes: number } {
  const RealSet = globalThis.Set;
  const push = Object.getOwnPropertyDescriptor(Array.prototype, 'push');
  if (push === undefined) throw new Error('no Array.prototype.push');
  const realPush = push.value as (...xs: unknown[]) => number;
  let sets = 0;
  let pushes = 0;
  class CountingSet<E> extends RealSet<E> {
    constructor(xs?: Iterable<E> | null) {
      super(xs);
      sets++;
    }
  }
  function countingPush(this: unknown[], ...xs: unknown[]): number {
    pushes++;
    return Reflect.apply(realPush, this, xs);
  }
  try {
    globalThis.Set = CountingSet as unknown as SetConstructor;
    Object.defineProperty(Array.prototype, 'push', { ...push, value: countingPush });
    const result = fn();
    return { result, sets, pushes };
  } finally {
    globalThis.Set = RealSet;
    Object.defineProperty(Array.prototype, 'push', push);
  }
}

describe('the dynamic uniform grid (§3.3)', () => {
  it('agrees with a model under 20 000 random puts, takes and replacements; candidates exact and each once', () => {
    for (const cell of [1, 37, 100, 2500]) {
      const rnd = generator(cell);
      const g = createGrid(cell);
      const model = new Map<number, { partition: number; box: Box }>();
      for (let i = 0; i < 20_000; i++) {
        const r = rnd();
        const key = intIn(rnd, 0, 400) + (rnd() < 0.5 ? 2 ** 32 : 0);
        if (r < 0.55) {
          const box = randomBox(rnd);
          const partition = intIn(rnd, 0, 9);
          const old = gridPut(g, key, partition, box);
          expect(old?.partition).toBe(model.get(key)?.partition);
          model.set(key, { partition, box });
        } else if (r < 0.85) {
          expect(gridTake(g, key)?.key).toBe(model.has(key) ? key : undefined);
          model.delete(key);
        } else {
          const q = randomBox(rnd);
          const got = gridCandidates(g, q).sort((a, b) => a - b);
          const want = [...model].filter(([, e]) => boxesMeet(e.box, q)).map(([k]) => k).sort((a, b) => a - b);
          expect(got).toEqual(want);
        }
      }
      expect(g.entries.size).toBe(model.size);
      for (const e of g.entries.values()) {
        if (e.cells === null) expect(g.large.has(e.key)).toBe(true);
        else expect(e.cells.length).toBeLessThanOrEqual(MAX_ITEM_CELLS);
      }
      // every cell holds only entered keys; no empty cell is kept
      for (const [, s] of g.cells) {
        expect(s.size).toBeGreaterThan(0);
        for (const k of s) expect(g.entries.get(k)?.cells).not.toBeNull();
      }
    }
  }, 120_000);

  it('a call that reads sixteen cells of forty items builds no set and no cell array: forty pushes, its answers (Q127)', () => {
    const g = createGrid(100);
    const keys = Array.from({ length: 40 }, (_, i) => itemKey(ITEM_EDGE, i));
    for (const k of keys) expect(gridPut(g, k, 0, SIXTEEN)).toBeUndefined();
    for (const e of g.entries.values()) expect(e.cells).toHaveLength(16); // each item is met sixteen times
    // The stand-ins do count: two sets and two pushes.
    expect(counted(() => [1, 2].forEach((x) => [...new Set([x])].push(x)))).toMatchObject({ sets: 2, pushes: 2 });
    const { result, sets, pushes } = counted(() => gridCandidates(g, SIXTEEN));
    expect([sets, pushes]).toEqual([0, 40]);
    expect(result.sort((a, b) => a - b)).toEqual(keys);
  });

  // The marks are module state, grown by slot and never released: no other test of this file enters a slot of 1024 or
  // more, so here every kind's marks start at their first length (1024) and grow inside the first call.
  it('one slot under all three kinds, two grids in turn, slots at and past the marks’ lengths: each key once, none lost', () => {
    const slots = [7, 1023, 1024, 2047, 2048, 2049];
    const keys = ([ITEM_VERTEX, ITEM_EDGE, ITEM_FACE] as const).flatMap((kind) => [...slots, 5000 + 3000 * kind].map((slot) => itemKey(kind, slot)));
    const a = createGrid(100);
    const b = createGrid(100);
    for (const g of [a, b]) {
      for (const k of keys) gridPut(g, k, 0, SIXTEEN);
      expect(g.entries.size).toBeGreaterThanOrEqual(16); // the cells are read, not every entry
    }
    for (const g of [a, b, a, a, b]) expect(gridCandidates(g, SIXTEEN).sort((x, y) => x - y)).toEqual(keys);
  });

  it('an empty grid answers nothing; a cell is a whole number of centimetres', () => {
    expect(gridCandidates(createGrid(100), { minX: 0, minY: 0, maxX: 1e6, maxY: 1e6 })).toEqual([]);
    expect(() => createGrid(0)).toThrow(/whole number of centimetres/);
    expect(() => createGrid(2.5)).toThrow(/whole number of centimetres/);
    // the index's grids take their cells per level (`gridCellCm`: one number for every level, or five; arena/plat's `five`)
    expect(attachIndex(buildArena(QUARTERS).plat, { gridCellCm: CELLS }).levels.map((l) => l.dynamic.cellCm)).toEqual(CELLS);
    expect(attachIndex(buildArena(QUARTERS).plat, { gridCellCm: 300 }).levels.map((l) => l.dynamic.cellCm)).toEqual([300, 300, 300, 300, 300]);
  });
});
