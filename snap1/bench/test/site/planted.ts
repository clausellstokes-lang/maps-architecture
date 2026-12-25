// A spike derivation with ONE stage's refusal planted by the test (M0-e-06 S5; queue row Q187 (e)): the tests that read a
// refused run take it from here, so no stage fix can turn their refusal into a commit.
//
// The seam is the harness's own exported `spikeRegistry` (compose.ts): it returns the registry `deriveSpike` runs, whose
// base product's stage list is a plain array the test may wrap a stage of — as the package's fusion tests plant a reader
// inside S6 (`test/fusion/stagework.test.ts`). The registry is then run as `deriveSpike` runs it (M0-x-02's `run`, the
// blueprint sized, the base's arena) under the default configuration. No source of the harness is changed.
//
// The chosen point is the stage's END: its own run is called first, so it has read its inputs and committed its batches on
// the arena, and its result — whatever it is — is then replaced by the planted refusal. The runner refuses the stage and
// rolls the arena back to what the stage before it left (the stage image, N-55 (6)), as on a refusal of the stage's own.
import { err, stageText, type KernelError, type Seed } from '@plat/kernel';
import { baseArena, run, type PipelineContext, type PipelineStage } from '@plat/layout';
import type { RiverReport } from '@plat/site';
import { sized, spikeRegistry, type RunCapture, type SiteFixture, type SpikeDerivation, type SpikeSize } from '../../src/site/index.js';

/** The refusal a test plants: the stage, the typed code and the stated detail. */
export interface PlantedRefusal {
  readonly stage: string;
  readonly code: KernelError;
  readonly detail: string;
}

/** Derives `fixture` at `seed` (default configuration) with `plant.stage` refusing `plant.code` / `plant.detail` at its end. */
export function derivePlanted(fixture: SiteFixture, seed: number, plant: PlantedRefusal, size: SpikeSize = 'test'): SpikeDerivation {
  const capture: RunCapture = { preHeights: null, terrainWarnings: [], river: null, stageMs: new Map(), batches: [], s6Faces: 0, commits: new Map() };
  const registry = spikeRegistry({ config: 'default' }, capture);
  const stages = registry.products.get('base')?.stages ?? [];
  const at = stages.findIndex((s) => stageText(s.id) === plant.stage);
  if (at < 0) throw new Error(`planted: the spike's registry holds no stage ${plant.stage}`);
  const own = stages[at];
  stages[at] = Object.freeze({
    ...own,
    run(input: unknown, ctx: PipelineContext) {
      own.run(input, ctx);
      return err(plant.code, plant.detail);
    },
  }) as PipelineStage;
  const blueprint = sized(fixture.blueprint, size);
  const out = run(registry, { ...blueprint, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(blueprint)] });
  capture.river = (out.model.data.get('s1') as { river: RiverReport | null } | undefined)?.river ?? null;
  return { fixture: fixture.name, config: 'default', seed, size, blueprint, model: out.model, report: out.report, capture };
}
