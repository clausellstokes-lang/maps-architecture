// M0-a-08's vacuity guard pinned (§13.1: "the harness … drawing ≥ 10⁵ unattracted cases per operation"; C-0196 (7);
// the spec note N-14): the agreement test asserts min(10⁵, ⌈⅒ × runs⌉) unattracted draws per operation, so the nightly
// 10⁶ run asserts §13.1's 10⁵ exactly and the PR's 10⁴ a floor of 1 000. This file holds the guard's arithmetic, which
// the agreement test reads but cannot check by itself, and that every judged draw is one it counts.
import type { Cm, LatticePoint } from '@plat/kernel';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadOracles, UNATTRACTED_DRAW_MIN } from '../../../src/oracles/index.js';
import { guardFor, judgeBoolean, MIN_UNATTRACTED_SHARE, newHarness } from './support.js';

beforeAll(async () => {
  await loadOracles();
});

const pt = (x: number, y: number): LatticePoint => ({ x: x as Cm, y: y as Cm });

describe('the vacuity guard (§13.1, C-0196 (7))', () => {
  it('asserts 10⁵ unattracted draws at the nightly 10⁶ and a tenth of the draws below it', () => {
    expect(UNATTRACTED_DRAW_MIN).toBe(100_000);
    expect(MIN_UNATTRACTED_SHARE).toBe(0.1);
    expect(guardFor(1_000_000, UNATTRACTED_DRAW_MIN)).toBe(100_000);
    expect(guardFor(10_000_000, UNATTRACTED_DRAW_MIN)).toBe(100_000);
    expect(guardFor(999_990, UNATTRACTED_DRAW_MIN)).toBe(99_999);
    expect(guardFor(10_000, UNATTRACTED_DRAW_MIN)).toBe(1_000);
    expect(guardFor(9_991, UNATTRACTED_DRAW_MIN)).toBe(1_000);
    expect(guardFor(1, UNATTRACTED_DRAW_MIN)).toBe(1);
  });

  it('every judged draw is one the guard counts: a result thinner than the attraction distance among them, an empty one too (hardening round S7)', () => {
    const h = newHarness();
    const square = [pt(0, 0), pt(1000, 0), pt(1000, 1000), pt(0, 1000)];
    for (const x of [990, 2000]) judgeBoolean(h, { op: 'intersection', fill: 'nonzero', a: [square], b: [square.map((q) => pt(q.x + x, q.y))], source: 'guard' });
    expect(h.report.line('intersection')).toMatchObject({ draws: 2, unattracted: 2, attracted: 0, unattractedPass: 2 });
    expect([h.failures, h.invalid]).toEqual([[], []]);
  });
});
