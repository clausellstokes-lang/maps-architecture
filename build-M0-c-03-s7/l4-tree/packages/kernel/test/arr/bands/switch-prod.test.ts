// M0-a-09 hardening round S22, LINE 4 (iv) (shadow-prod.test.ts's form of round S20, which this file replaces: the shadow it
// pinned — `setExactShadow` and its `anyBuild` option — left the kernel with arr/kerbExact.ts): the round's debug hooks in a
// PRODUCTION build. With invariants/debug.js mocked to DEBUG_BUILD false (what a production bundle's `define` makes it),
// `setServedMode` returns false and changes nothing, no ladder diagnostic opens and no lay hook installs; no option forces any
// of them.
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/invariants/debug.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/invariants/debug.js')>();
  return { ...real, DEBUG_BUILD: false };
});

import { setLayHook } from '../../../src/arr/bandUnion.js';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import * as Kerb from '../../../src/arr/kerb.js';
import { kerb, ladderLog, openLadderLog, readKerb, setServedMode } from '../../../src/arr/kerb.js';
import { DEBUG_BUILD } from '../../../src/invariants/debug.js';
import { bits } from '../../tx/support.js';
import { AT_S9, commit, network, readIn, widthsOf } from './support.js';

const CHORDS = [{ a: 11_451, b: 6011, hw: 54, knots: [74, 526], ends: 'square' }, { a: 12_296, b: 4704, hw: 469, knots: [562, 404], ends: 'round' }] as const;

describe('LINE 1 (v): the shadow of round S20 left with arr/kerbExact.ts', () => {
  it('arr/kerb.ts exports no setExactShadow', () => {
    expect(Object.keys(Kerb).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).filter((n) => /shadow/i.test(n))).toEqual(['setReadShadow']);
  });
});

describe('LINE 4 (iv): no debug hook of the round is honoured in a production build', () => {
  it('setServedMode returns false and the arena is served the construction, reads and commit; no diagnostic, no lay hook', () => {
    expect(DEBUG_BUILD).toBe(false);
    const serve = (switched: boolean): string => {
      const { p, faces, table } = network(CHORDS as never);
      const ws = widthsOf(table);
      if (switched) {
        expect(setServedMode(p, 'ladder')).toBe(false);
        expect(setServedMode(p, null)).toBe(false);
        expect(setServedMode(p, 'ladder', { layRefuses: () => true })).toBe(false);
        // S20's option that forced its shadow in any build is gone, and names nothing here
        expect(setServedMode(p, 'ladder', { anyBuild: true } as never)).toBe(false);
        expect(openLadderLog(p)).toBe(null);
        expect(setLayHook(() => undefined)).toBe(false);
      }
      const reads = readIn(p, 1, (o) => faces.map((f) => {
        const k = kerb(o, f, ws);
        const r = readKerb(o, f, ws);
        expect(k).toEqual(r.ok ? { ok: true, value: r.value.kerb, warnings: r.value.warnings } : { ok: false, code: r.code, detail: r.detail });
        return k;
      }));
      commit(p, 2, (o) => corridorUnion(o, faces, ws), AT_S9);
      expect(ladderLog(p)).toBe(null);
      return JSON.stringify([reads, bits(p)]);
    };
    expect(serve(true)).toBe(serve(false));
  });
});
