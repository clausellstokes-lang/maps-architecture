// M0-c-02 hardening round S20 — whole towns through S3 (their first wall and its strips), as the site spike and the small river frame derive them. No
// test stands here.
import { stageText, STAGES, type Cm, type Kernel, type KernelResult, type LatticePoint, type Seed } from '@plat/kernel';
import { baseArena, commitS3Slice, createRegistry, registerBase, RIVER_BLUEPRINT, run, s3Slice, type BaseBlueprint, type PipelineContext, type PipelineStage, type S3Commit } from '../../src/index.js';
import { baseSite, waterPlanOf } from '../../src/pipeline/base.js';
import { GROUND } from './support.js';

const river = RIVER_BLUEPRINT.site.river ?? null;
export const RELIEF_60: BaseBlueprint = { ...RIVER_BLUEPRINT, site: { relief: 'rolling', river }, terrain: 'base' } as BaseBlueprint;
export const RELIEF_3000: BaseBlueprint = {
  ...RIVER_BLUEPRINT,
  site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0 as Cm, y: 0 as Cm }, radiusM: 1200, heightM: 3000 }], river },
  terrain: 'base',
} as BaseBlueprint;
/** The river blueprint on a frame of 30 ha, 6 ha of them walled. */
export const SMALL_RIVER: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 30 }, walledHa: 6 } as BaseBlueprint;

export interface Town {
  /** What S3 committed; null where it refused. */
  readonly commit: S3Commit | null;
  /** The refusal, its code and words. */
  readonly refused: string | null;
  readonly kernel: Kernel;
}

/** A town through S3; `centre`: with its centre moved there. */
export function throughS3(bp: BaseBlueprint, seed: number, centre?: LatticePoint): Town {
  const registry = createRegistry();
  registerBase(registry);
  const product = registry.products.get('base');
  if (product === undefined) throw new Error('towns20: no base product');
  let refused: string | null = null;
  const moved = (input: unknown, ctx: PipelineContext): KernelResult<unknown> => {
    const { bp: b, terrain, water } = input as { bp: Parameters<typeof baseSite>[0]; terrain: Parameters<typeof baseSite>[1]; water: Parameters<typeof waterPlanOf>[1] };
    const plan = waterPlanOf(ctx.kernel, water);
    if (!plan.ok) return plan;
    const commit = commitS3Slice(s3Slice({ ...baseSite(b, terrain, plan.value, ctx), ...(centre === undefined ? {} : { centre }) }), ctx.kernel, { outerRing: 'present', water, key: GROUND });
    if (!commit.ok) return commit;
    const { slice, plaza, enceinte, gates } = commit.value;
    return { ok: true, value: { s3: { site: slice.site }, 's3.slice': slice, 's3.commit': commit.value, reservations: [plaza], enceintes: [enceinte], gates: [...gates] }, warnings: [] };
  };
  // Every stage stays, for the arena's batches take their ranks from the list; those after S3 are handed nothing.
  const stages = product.stages.map((s): PipelineStage => {
    const own = centre !== undefined && stageText(s.id) === 'S3' ? moved : (input: unknown, ctx: PipelineContext): KernelResult<unknown> => s.run(input, ctx);
    return Object.freeze({
      ...s,
      ...((s.id as number) > (STAGES.S3 as number) ? { inputsOf: () => null } : {}),
      run: (input: unknown, ctx: PipelineContext): KernelResult<unknown> => {
        const r = own(input, ctx);
        if (!r.ok && refused === null) refused = `${stageText(s.id)} ${r.code} ${r.detail}`;
        return r;
      },
    });
  });
  product.stages.length = 0;
  product.stages.push(...stages);
  const { model } = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  return { commit: (model.data.get('s3.commit') as S3Commit | undefined) ?? null, refused, kernel: model.kernel };
}
