// M0-b-03, hardening round S11, line 4: every call the plan makes to its judgements over twelve towns, beside the original it
// stands for, bit for bit; the readings of queue rows Q290 and Q291 off, as in the comparison with the arena.
import { createRng, obb, type LatticePoint } from '@plat/kernel';
import { deepInterior, localThickness } from '@plat/layout';
import { describe, expect, it, vi } from 'vitest';
import { judge, needleSuspect } from '../../../packages/layout/src/infill/ladder.js';
import type * as judgements from '../../../packages/layout/src/infill/plan/judge.js';
import { TEST_SIZE } from '../fusion/support.js';
import { derived, planFabric } from './fabric.js';

type Judgements = typeof judgements;
const calls = vi.hoisted(() => ({ n: {} as Record<string, number>, wrong: [] as string[], hold: null as ((name: string, args: readonly unknown[], got: unknown) => void) | null }));

vi.mock('../../../packages/layout/src/infill/plan/judge.js', async (original) => {
  const real = await original<Judgements>();
  const watched = <F extends (...args: never[]) => unknown>(name: string, f: F): F => ((...args: never[]) => {
    const got = f(...args);
    calls.hold?.(name, args, got);
    return got;
  }) as F;
  return { ...real, poleOf: watched('poleOf', real.poleOf), underFloor: watched('underFloor', real.underFloor), judgeCut: watched('judgeCut', real.judgeCut), needleSuspected: watched('needleSuspected', real.needleSuspected), interiorOf: watched('interiorOf', real.interiorOf) };
});

describe('every judgement of twelve towns is its original to the bit', () => {
  /** The original's answer to a call; a stream is drawn from already, so an interior is held by its circle and its rule on fresh draws. */
  const original = (name: string, args: readonly unknown[], got: unknown): unknown => {
    type Rings = readonly (readonly LatticePoint[])[];
    if (name === 'poleOf') {
      const [rings, floor = 0] = args as [Rings, number?];
      if (rings.length === 0) return null;
      const { thicknessCm, centre } = localThickness(rings);
      return !(thicknessCm > 0) || thicknessCm < floor ? null : { x: Math.round(centre.x), y: Math.round(centre.y) };
    }
    if (name === 'underFloor') {
      const [rings, minWidthCm, ground] = args as Parameters<Judgements['underFloor']>;
      const box = obb(rings[0]);
      return ground ? 'the reading is on' : !((box.ok ? box.value.minorCm : 0) >= minWidthCm);
    }
    if (name === 'judgeCut') {
      const [rings, chain, floor, extra, onLeft] = args as Parameters<Judgements['judgeCut']>;
      return onLeft ? 'the reading is on' : judge(rings, chain, floor, extra);
    }
    if (name === 'needleSuspected') return needleSuspect(...(args as unknown as Parameters<typeof needleSuspect>));
    const { uniforms } = got as ReturnType<Judgements['interiorOf']>;
    const left = [...(uniforms ?? [])];
    return deepInterior({ rings: args[0] as Rings }, args[1] as Parameters<typeof deepInterior>[1], { ...createRng(), float01: () => left.shift() ?? NaN } as never);
  };
  calls.hold = (name, args, got) => {
    calls.n[name] = (calls.n[name] ?? 0) + 1;
    const want = original(name, args, got);
    if (JSON.stringify(got) !== JSON.stringify(want) && calls.wrong.length < 5) calls.wrong.push(`${name} ${JSON.stringify(got)} | ${JSON.stringify(want)}`);
  };
  const towns = (['fusion', 'integrated'] as const).flatMap((kind) => [1, 2, 3, 4, 5, 6].map((seed) => ({ kind, seed })));
  it.each(towns)('$kind $seed', { timeout: 1_800_000 }, ({ kind, seed }) => {
    const before = calls.n.judgeCut ?? 0;
    derived(kind, seed, TEST_SIZE, planFabric());
    expect(calls.wrong).toEqual([]);
    expect(calls.n.judgeCut).toBeGreaterThan(before);
  });
  it('all five asked', () => {
    console.log(`plan-first, the judge on towns: ${JSON.stringify(calls.n)}`);
    for (const k of ['poleOf', 'underFloor', 'judgeCut', 'needleSuspected', 'interiorOf']) expect(calls.n[k] ?? 0, k).toBeGreaterThan(100);
  });
});
