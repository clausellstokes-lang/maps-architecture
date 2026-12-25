// S6 takes a lawful boundary with exactly collinear vertices (M0-e-04 session fix round S2; N-56 (2); docs/M0-FIX-QUEUE.md
// Q21; C-0305; C-0122: it reads testkit's chain, so it lies here): on the M0-x-06 checker's seed 1165799859 S5's last
// boundary (34 points) is given M0-x-06's `collinear` kind (46 points, still simple and counter-clockwise) before S6
// reads it; before the round S6 refused it E_INVARIANT ("the overlay's outer ring is not the boundary's offset (the sum
// check failed)") with no batch — a town with no districts. Now S6 commits, and its perimeter is the unplanted run's,
// byte for byte. Since M0-e-04 round S8 that boundary, a ribbon's outside a wall, is the perimeter itself: no offset is made,
// so no overlay or buffer is asked; its collinear vertices go all the same, and a ring that is none is still never taken.
import type { LatticePoint } from '@plat/kernel';
import { mergeCollinear, simpleCcw, type S6Output } from '@plat/layout';
import { describe, expect, it } from 'vitest';
import { edgeChain, SMALL_FLAT } from '../../../src/edge/chain.js';
import { degenerateRing } from '../../../src/edge/kinds.js';

const SEED = 1165799859;

describe('S6 on a boundary with collinear vertices (N-56 (2))', () => {
  it('seed 1165799859: the collinear kind is taken — S6 commits the clean outline’s perimeter', { timeout: 300_000 }, () => {
    const clean = edgeChain(SEED, { blueprint: SMALL_FLAT, upTo: 'S6' });
    let sizes: [number, number] | null = null;
    let simple = false;
    const planted = edgeChain(SEED, {
      blueprint: SMALL_FLAT,
      upTo: 'S6',
      s5: {
        after: (state) => {
          const b = state.stages[state.lastWithLand - 1]?.boundary;
          if (b === null || b === undefined) return;
          const before = b.set.outline.length;
          (b.set as { outline: unknown }).outline = degenerateRing(b.set.outline, 'collinear');
          sizes = [before, b.set.outline.length];
          simple = simpleCcw(b.set.outline as LatticePoint[]);
        },
      },
    });
    expect(sizes).toEqual([34, 46]);
    expect(simple).toBe(true);
    for (const run of [clean, planted]) {
      const ref = run.refusals.get('S6');
      expect(ref === undefined ? 'none' : `${ref.code} ${ref.detail}`).toBe('none');
      expect(run.ran).toContain('S6');
    }
    const a = clean.model.data.get('s6') as S6Output | undefined;
    const b = planted.model.data.get('s6') as S6Output | undefined;
    expect(a !== undefined && b !== undefined).toBe(true);
    if (a === undefined || b === undefined) return;
    expect(b.perimeter).toEqual(a.perimeter);
    expect(b.districts.length).toBe(a.districts.length);
    expect(b.districts.length).toBeGreaterThan(0);
  });

  it('a natural outline with two collinear vertices (seed 322): S6 commits the merged outline', { timeout: 300_000 }, () => {
    // Of the SMALL_FLAT seeds 1–400, all of which reach S6, only seed 322's last boundary carries exactly collinear
    // vertices (two). Every outline without one is unchanged (the 100 count-law seeds' digest in collinear.test.ts).
    let coll = -1;
    let edge: LatticePoint[] = [];
    const natural = edgeChain(322, {
      blueprint: SMALL_FLAT,
      upTo: 'S6',
      s5: {
        after: (state) => {
          const b = state.stages[state.lastWithLand - 1]?.boundary;
          if (b === null || b === undefined) return;
          edge = mergeCollinear(b.set.outline as LatticePoint[]);
          coll = b.set.outline.length - edge.length;
        },
      },
    });
    const merged = edgeChain(322, {
      blueprint: SMALL_FLAT,
      upTo: 'S6',
      s5: {
        after: (state) => {
          const b = state.stages[state.lastWithLand - 1]?.boundary;
          if (b === null || b === undefined) return;
          (b.set as { outline: unknown }).outline = mergeCollinear(b.set.outline as LatticePoint[]);
        },
      },
    });
    expect(coll).toBe(2);
    const a = natural.model.data.get('s6') as S6Output | undefined;
    const b = merged.model.data.get('s6') as S6Output | undefined;
    expect(a !== undefined && b !== undefined).toBe(true);
    if (a === undefined || b === undefined) return;
    expect(a.perimeter).toEqual(b.perimeter);
    expect(a.perimeter).toEqual(edge);
  });

  it('self-touching 2191303060 absorbed: the ring walks round its two lobes; coincident 2708765650 (the ring given twice) absorbed as the ring once', { timeout: 300_000 }, () => {
    // N-56 (2) read the ruling's two other cells as lawful refusals of non-simple rings; rounds S2 and S4 (C-0458) made S6
    // commit them. Read here with no offset: 2191303060's ring, a 5 m loop at its first vertex, is two pieces of land that
    // meet at a point, and the perimeter is the boundary as it stands, which walks round each once; the coincident ring is
    // its one lobe. EP-01's 'absorbed' outcome both.
    const plant = (seed: number, kind: 'self-touching' | 'coincident'): { run: ReturnType<typeof edgeChain>; simple: boolean; coll: number; edge: LatticePoint[]; clean: LatticePoint[] } => {
      let edge: LatticePoint[] = [];
      let clean: LatticePoint[] = [];
      let simple = true;
      let coll = -1;
      const run = edgeChain(seed, {
        blueprint: SMALL_FLAT,
        upTo: 'S6',
        s5: {
          after: (state) => {
            const b = state.stages[state.lastWithLand - 1]?.boundary;
            if (b === null || b === undefined) return;
            clean = mergeCollinear(b.set.outline as LatticePoint[]);
            coll = b.set.outline.length - clean.length;
            edge = degenerateRing(b.set.outline, kind);
            (b.set as { outline: unknown }).outline = edge;
            simple = simpleCcw(b.set.outline as LatticePoint[]);
          },
        },
      });
      return { run, simple, coll, edge, clean };
    };
    const st = plant(2191303060, 'self-touching');
    expect([st.coll, st.simple]).toEqual([0, false]);
    const ref = st.run.refusals.get('S6');
    expect(ref === undefined ? 'none' : `${ref.code} ${ref.detail}`).toBe('none');
    const o = st.run.model.data.get('s6') as S6Output | undefined;
    expect(o).toBeDefined();
    if (o === undefined) return;
    expect(o.perimeter).toEqual(st.edge);
    expect(o.report.unowned).toBe(0);
    expect(o.districts.length).toBeGreaterThan(0);
    const co = plant(2708765650, 'coincident');
    expect([co.coll, co.simple]).toEqual([0, false]);
    const cref = co.run.refusals.get('S6');
    expect(cref === undefined ? 'none' : `${cref.code} ${cref.detail}`).toBe('none');
    const c = co.run.model.data.get('s6') as S6Output | undefined;
    expect(c).toBeDefined();
    if (c === undefined) return;
    expect(c.perimeter).toEqual(co.clean);
    expect(c.report.unowned).toBe(0);
    expect(c.districts.length).toBeGreaterThan(0);
  });
});
