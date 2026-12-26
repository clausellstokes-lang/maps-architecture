// The water of an unwalled stage (`levelSet`'s `spanReachCm`; §4.4 S5a *Boundary*; C-0602; M0-c-01): water stays chosen only
// between two of the stage's own banks, so its edge does not run up a river, and a lake inside the town makes no hole. No
// stage asks for it yet. The town: 100 ha about the plaza in a 900 ha frame, a straight river east of it with one bridge.
import { describe, expect, it } from 'vitest';
import { insideRing, levelSet, ringIsSimple, s3Slice, type LevelSet, type S3Slice, type Site } from '../../src/index.js';
import type { Field, Lattice } from '../../src/siting/types.js';
import { EVEN, P, sliceOf, smallSite } from './support.js';

const REACH = 15_000;
// One wall about all of it: a first wall of two would hold no real piece of land beyond some of these rivers and stop at them (Q339).
const TOWN = { frameAreaHa: 900, walledHa: 100, rings: { walls: 1 } } as const;

const town = (water: Site['water'], seed = 3): S3Slice => s3Slice(smallSite(seed, { ...TOWN, water, tables: EVEN }), { requestedN: 3 });

/** A river from the frame's south to its north, its west bank at `x0`, bridged at the plaza's height. */
const river = (x0: number, width: number): Site['water'] => ({
  faces: [[P(x0, -200_000), P(x0 + width, -200_000), P(x0 + width, 200_000), P(x0, 200_000)]],
  decks: [{ id: 'bridge:0', a: P(x0, 0), b: P(x0 + width, 0) }],
});

/** Does the wet node `i` stand between two chosen banks at most twice the reach apart on one of the lattice's axes? */
function between(L: Lattice, chosen: Uint8Array, i: number): boolean {
  const bank = (d: number): number => {
    let v = i;
    do v = L.adjacency[6 * v + d];
    while (v !== -1 && L.water[v] === 1);
    return v !== -1 && L.interior[v] === 1 && chosen[v] === 1 ? v : -1;
  };
  return [0, 1, 2].some((d) => {
    const [p, q] = [bank(d), bank(d + 3)];
    return p !== -1 && q !== -1 && Math.hypot(L.points[p].x - L.points[q].x, L.points[p].y - L.points[q].y) <= 2 * REACH;
  });
}

/** Is at least half of the land within the reach of `i` chosen, a node at distance d weighing the reach's square less d²? */
function halfChosen(L: Lattice, chosen: Uint8Array, i: number): boolean {
  let all = 0;
  let mine = 0;
  L.points.forEach((p, j) => {
    const w = REACH ** 2 - (p.x - L.points[i].x) ** 2 - (p.y - L.points[i].y) ** 2;
    if (w <= 0 || L.interior[j] !== 1 || L.water[j] === 1) return;
    all += w;
    if (chosen[j] === 1) mine += w;
  });
  return all > 0 && 2 * mine >= all;
}

const wetNodes = (L: Lattice, selected: Uint8Array): number[] => L.points.map((_, i) => i).filter((i) => L.water[i] === 1 && selected[i] === 1);

/** How often the contour goes from one bank to the other, its vertices over the water passed over. */
function crossings(set: LevelSet, x0: number, x1: number): number {
  const banks = set.contour.filter((p) => p.x < x0 || p.x > x1).map((p) => p.x < x0);
  return banks.filter((b, k) => b !== banks[(k + banks.length - 1) % banks.length]).length;
}

const wetIn = (L: Lattice, selected: Uint8Array): number => selected.reduce((n, s, i) => n + (s === 1 && L.water[i] === 1 ? 1 : 0), 0);

describe('an unwalled stage takes the water between its own banks and no other (C-0602)', () => {
  // Of the towns on the widest river 9 is the first with water between its banks that has under half the land about it chosen.
  for (const [width, x0, seed] of [
    [6_000, 5_000, 3],
    [10_000, 22_000, 4],
    [20_000, 14_000, 9],
  ] as const) {
    it(`a river ${String(width / 100)} m wide, the town on both banks: one ring that crosses it once at each end, the far bank's land inside`, () => {
      const { field, lattice: L, threshold } = town(river(x0, width), seed);
      const plain = levelSet(field, threshold.t);
      const set = levelSet(field, threshold.t, { spanReachCm: REACH });
      // Of the water chosen without the option, what stands between the banks with half the land about it: no more, no less.
      const wet = wetNodes(L, plain.selected);
      const spanned = wet.filter((i) => between(L, plain.selected, i));
      const want = spanned.filter((i) => halfChosen(L, plain.selected, i));
      expect(wetNodes(L, set.selected)).toEqual(want);
      expect(wet.length).toBeGreaterThan(spanned.length);
      if (width > 6_000) expect(spanned.length).toBeGreaterThan(want.length);
      expect(wetIn(L, set.selected)).toBeGreaterThan(20);
      expect(wetIn(L, set.selected)).toBeLessThan(wetIn(L, plain.selected));
      expect(set.rings).toBe(1);
      expect(ringIsSimple(set.outline)).toBe(true);
      expect(crossings(set, x0, x0 + width)).toBe(2);
      let far = 0;
      for (let i = 0; i < L.points.length; i += 1) {
        // The land is T's, on both banks, every node of it inside the outline.
        if (L.water[i] === 1) continue;
        expect(set.selected[i]).toBe(plain.selected[i]);
        if (set.selected[i] !== 1) continue;
        expect(insideRing(set.outline, L.points[i])).toBe(true);
        if (L.points[i].x > x0 + width) far += 1;
      }
      expect(far).toBeGreaterThan(50);
      expect(set.landCm2).toBe(threshold.landCm2);
    });
  }

  it('a town on one bank takes none of the river, however near its share comes to one', () => {
    const { field, lattice: L, threshold } = town(river(5_000, 20_000));
    const plain = levelSet(field, threshold.t);
    const set = levelSet(field, threshold.t, { spanReachCm: REACH });
    expect(L.points.some((p, i) => plain.selected[i] === 1 && p.x > 25_000)).toBe(false);
    expect(wetIn(L, plain.selected)).toBeGreaterThan(100);
    expect(wetIn(L, set.selected)).toBe(0);
    expect(set.rings).toBe(1);
  });

  it('a lake 200 m wide inside the town leaves one ring, whether the reach spans it or not', () => {
    const lake = [P(10_000, -10_000), P(30_000, -10_000), P(30_000, 10_000), P(10_000, 10_000)];
    const { field, lattice: L, threshold } = town({ faces: [lake], decks: [] });
    for (const spanReachCm of [REACH, 6_000]) {
      const set = levelSet(field, threshold.t, { spanReachCm });
      expect(set.rings).toBe(1);
      expect(set.landCm2).toBe(threshold.landCm2);
      L.points.forEach((p, i) => {
        if (L.water[i] === 1) expect(set.selected[i], `(${String(p.x)}, ${String(p.y)})`).toBe(1);
      });
      // Wider than twice the reach its middle is not spanned: it comes back as a pocket, each node counted once.
      if (spanReachCm === 6_000) expect(set.filled).toBeGreaterThan(5);
      expect(set.filled).toBeLessThanOrEqual(wetIn(L, set.selected));
    }
  });

  it('a lake whose middle the town had not reached counts each filled node once, not a pocket of both fills', () => {
    const lake = [P(10_000, -10_000), P(30_000, -10_000), P(30_000, 10_000), P(10_000, 10_000)];
    const { field, lattice: L, threshold } = town({ faces: [lake], decks: [] });
    // The town reaches the lake's shore 30 m before its threshold: it takes the water that near and encloses the rest.
    const f: Field = { ...field, T: Float64Array.from(field.T, (c, i) => (Math.hypot(L.points[i].x - 20_000, L.points[i].y) < 25_000 && c < threshold.t ? Math.max(c, threshold.t - 3_000) : c)) };
    const wet = wetIn(L, L.interior);
    const plain = levelSet(f, threshold.t);
    expect(plain.filled).toBeGreaterThan(wet / 2);
    expect(plain.filled).toBeLessThan(wet);
    // Within 60 m no node is spanned but in the lake's corners: all else goes and comes back, the pockets among it.
    const set = levelSet(f, threshold.t, { spanReachCm: 6_000 });
    expect(wetIn(L, set.selected)).toBe(wet);
    expect(set.filled).toBeGreaterThanOrEqual(plain.filled);
    expect(set.filled).toBeLessThanOrEqual(wet);
  });

  it('water at T = 0, the enclosure\'s, stays: a stage held on one bank keeps the water it held', () => {
    const { field, lattice: L, threshold } = town(river(5_000, 20_000));
    // The enclosure before: a disc of 150 m about the bank, land and water, T at 0 on it.
    const held = L.points.map((p) => Math.hypot(p.x - 5_000, p.y - 10_000) < 15_000);
    const f: Field = { ...field, T: Float64Array.from(field.T, (c, i) => (held[i] ? 0 : c)) };
    const set = levelSet(f, threshold.t, { spanReachCm: REACH });
    const wet = L.points.map((_, i) => i).filter((i) => L.water[i] === 1);
    expect(wet.filter((i) => held[i]).length).toBeGreaterThan(20);
    for (const i of wet) expect(set.selected[i]).toBe(held[i] ? 1 : 0);
  });

  it('the triangles near a ring kept clear stay, over water too', () => {
    const { field, lattice: L, threshold } = town(river(5_000, 20_000));
    const near = L.points.findIndex((p, i) => L.water[i] === 1 && L.water[L.adjacency[6 * i + 3]] === 0 && Math.abs(p.y - 10_000) < 2_000);
    const c = L.points[near];
    const ring = [P(c.x - 50, c.y - 30), P(c.x + 50, c.y - 30), P(c.x, c.y + 60)];
    const set = levelSet(field, threshold.t, { spanReachCm: REACH, keepClear: [ring] });
    for (const q of ring) expect(insideRing(set.outline, q)).toBe(true);
    for (const i of [near, ...L.adjacency.subarray(6 * near, 6 * near + 6)]) expect(set.selected[i]).toBe(1);
    expect(set.rings).toBe(1);
  });

  it('a dry field is the same, byte for byte, with the reach given', () => {
    for (const s of [sliceOf(1), s3Slice(smallSite(3))]) {
      const at = (f: Field, spanReachCm?: number): Omit<LevelSet, 'field'> => {
        const { field: _, ...rest } = levelSet({ ...f, T: Float64Array.from(f.T) }, s.threshold.t, { keepClear: [s.plaza.ring], spanReachCm });
        return rest;
      };
      expect(at(s.field, REACH)).toEqual(at(s.field));
    }
  });
});
