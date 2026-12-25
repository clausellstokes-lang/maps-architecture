// M0-x-04 (J868 (5), J873): S3's commit may move the gates (the wall's own line, M0-c-02), so it hands back the slice its
// wall was laid for, and every later stage reads THAT one. A stage given the slice S3 cut first is not refused: it builds
// a town whose main roads miss their gates. Here the commit hands back a slice of its own identity (the module replaced);
// the model's `s3.slice` and S4's input must be that object.
import { describe, expect, it, vi } from 'vitest';
import { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, run, type S3Commit, type S3Slice } from '../../../src/index.js';

const handed: S3Slice[] = [];
vi.mock('../../../src/enceinte/commit.js', async (original) => {
  const real = await original<typeof import('../../../src/enceinte/commit.js')>();
  return {
    ...real,
    commitS3Slice: (...args: Parameters<typeof real.commitS3Slice>): ReturnType<typeof real.commitS3Slice> => {
      const r = real.commitS3Slice(...args);
      if (!r.ok) return r;
      const slice = { ...r.value.slice };
      handed.push(slice);
      return { ...r, value: { ...r.value, slice } };
    },
  };
});

describe('S4 and every later stage read the slice S3\'s commit hands back', () => {
  it('the model holds the commit\'s slice, not the one the commit was given', { timeout: 120_000 }, () => {
    const registry = createRegistry();
    registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    const at = stages.findIndex((s) => (s.outputs as readonly string[]).includes('s4'));
    const seen: unknown[] = [];
    const s4 = stages[at];
    stages[at] = { ...s4, run: (input: unknown, ctx: never) => (seen.push((input as { slice: unknown }).slice), s4.run(input as never, ctx)) } as never;
    for (let i = at + 1; i < stages.length; i += 1) stages[i] = { ...stages[i], inputsOf: () => null } as never;
    const bp = { ...FLAT_BLUEPRINT, seed: 2 };
    const { model } = run(registry, bp as never, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    expect(handed).toHaveLength(1);
    expect(model.data.get('s3.slice')).toBe(handed[0]);
    expect((model.data.get('s3.commit') as S3Commit).slice).toBe(handed[0]);
    expect(seen).toEqual([handed[0]]);
    expect(seen[0]).toBe(handed[0]);
  });
});
