// M0-c-02 hardening round S6 — Q88 with Q46, F-WALL's part (J637 RL2; C-0474): the wall's share of the S5 refusals,
// seed by seed, each classed by F-WALL's rung (§5.2 F-WALL's Trace ladder: re-offset → union-simplify, M0's (C-0085);
// anchor open ends by attraction onto the nearest barrier edge or enceinte → divert → posterns → cut, M1's).
// * MAKE-IT-SUCCEED (the M0 steps; OUR OWN INTERMEDIATE — the pull's offsets crossing at a sharp bend, or two kept
//   points of the water splice closer than the attraction distance): Q46's `runBase` seeds — RIVER 900 ha / 30 ha walled
//   8 and 14 (S5 E_SELF_INTERSECT before) and 12 (S3 E_INVARIANT "gate:2 not on the committed trace" in N-33's first
//   part; it commits on this tree), RIVER_BLUEPRINT 3 and 4 (S5) and 5 (S3) — the relief-60 site spike's seed 2 (N-33;
//   Q88) and its coarse seed 1 (Q88's seed 1 under R12-5's switch: a graze's two shore points 19 cm apart): each now
//   commits through S5.
// * The later rungs' class is EMPTY over the derivations measured (C-0567): round S6 pinned seven refusals here as M1's;
//   all seven commit since M0-c-04 S5's held enclosure (C-0475 (2); Q202) — relief-60 default seeds 1 (Q88) and 31, coarse
//   20, 44 and 67, RIVER from the north 900 ha seeds 1 and 6 (KI-10, R-30). The one left, relief-60 default seed 42, was
//   ours as well: its stage-2 boundary is simple and clear of the core, and the ring touched itself at a corner cut 32 cm
//   from its tip; so the describe that pinned the refusal is gone. The message itself stays pinned verbatim by
//   fwall.test.ts's two hand cases. With it, round S8's other town: relief-60
//   coarse seed 239, whose bank route walked back over the shore the wall already followed.
// ROUND S10 (C-0650) takes out the retries that held four of these towns on the edge as it falls (relief-60 default 1 and 42,
// coarse 1 and 239): their second wall commits once its edge is rounded and its course is asked for, M0-c-04 S9's part of the
// same change, and not before. It adds the towns the course was measured on: relief-3000 307, relief-60 coarse 305, 307,
// 330, 343 and 197, default 156, and the small river frame's seed 6, a fixture.
// THE COST: 27 derivations, each through S5 15 s – 12 min at one worker on this machine (relief-60's S1 and S5 the most).
// All run where PLAT_SITE_SEEDS is `full` (N-72); else the RIVER 900 ha cell's three and the small frame's one, the others registered as skipped.
import { describe, expect, it } from 'vitest';
import { stageText, STAGES, type Cm, type KernelResult, type Seed } from '@plat/kernel';
import type { Scope } from '@plat/model';
import { riverStrategy, type RiverStrategy } from '@plat/site';
import { loadWorkLimits, type BaseRung } from '@plat/tables';
import { baseArena, createRegistry, registerBase, RIVER_BLUEPRINT, run, type BaseBlueprint, type ModelView, type PipelineContext, type PipelineStage } from '../../src/index.js';
import { hydroCellsLimit } from '../../src/pipeline/base.js';
import { siteSeeds } from './support.js';

/** Every cell, or those marked `reduced` (support.ts). */
const FULL = siteSeeds() === 'full';

const RIVER900: BaseBlueprint = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, rings: { walls: 2, growth: 1.6 } } as BaseBlueprint;
const RIVER_N: BaseBlueprint = { ...RIVER900, site: { ...RIVER_BLUEPRINT.site, river: { inflowBearingCdeg: 0, mouth: 'none' } } } as BaseBlueprint;
const RELIEF_60: BaseBlueprint = { ...RIVER_BLUEPRINT, site: { relief: 'rolling', river: RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base', rings: { walls: 2, growth: 1.6 } } as BaseBlueprint;

const RELIEF_3000: BaseBlueprint = {
  ...RIVER_BLUEPRINT,
  site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0 as Cm, y: 0 as Cm }, radiusM: 1200, heightM: 3000 }], river: RIVER_BLUEPRINT.site.river ?? null },
  terrain: 'base',
} as BaseBlueprint;
const SMALL_RIVER = { size: { rung: 'CITY', aspect: 1, areaHa: 30 }, site: { relief: 'plain', river: { inflowBearingCdeg: 27_000, mouth: 'none' } }, terrain: 'base', walledHa: 6 } as unknown as BaseBlueprint;

/** The base registered through S5 (later stages dropped) at `seed`, with S5's own refusal (code and detail); `coarse` the
 * e-06 harness's R12-5 configuration (its RiverStrategy with `hydroCoarsen` on). */
function throughS5(bp0: BaseBlueprint, seed: number, coarse = false): ReturnType<typeof run> & { refusal: { code: string; detail: string } | null } {
  const registry = createRegistry();
  registerBase(registry);
  if (coarse) {
    const wl = loadWorkLimits();
    registry.river.set('coarse', Object.freeze({
      rivers(b: Parameters<RiverStrategy['rivers']>[0], terrain: Parameters<RiverStrategy['rivers']>[1], water: Parameters<RiverStrategy['rivers']>[2], ctx: Parameters<RiverStrategy['rivers']>[3], k: Parameters<RiverStrategy['rivers']>[4]) {
        return riverStrategy({ hydroCoarsen: true, hydroCellsLimit: hydroCellsLimit(terrain, ctx.tables, (ctx as unknown as { rung: { rung: BaseRung } }).rung.rung, wl) }).rivers(b, terrain, water, ctx, k);
      },
    } satisfies RiverStrategy));
  }
  const bp: BaseBlueprint = coarse ? ({ ...bp0, river: 'coarse' } as BaseBlueprint) : bp0;
  const product = registry.products.get('base');
  if (product === undefined) throw new Error('no base product');
  let refusal: { code: string; detail: string } | null = null;
  const kept = product.stages
    .filter((s) => (s.id as number) <= (STAGES.S5 as number))
    .map((s) =>
      stageText(s.id) !== 'S5'
        ? s
        : (Object.freeze({
            ...s,
            inputsOf: (model: ModelView, scope: Scope): unknown => s.inputsOf(model, scope),
            run: (input: unknown, ctx: PipelineContext): KernelResult<unknown> => {
              const r = s.run(input, ctx);
              if (!r.ok) refusal = { code: r.code, detail: r.detail };
              return r;
            },
          }) as PipelineStage),
    );
  product.stages.length = 0;
  product.stages.push(...kept);
  const out = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  return { ...out, refusal };
}

const COMMITS: readonly { name: string; bp: BaseBlueprint; seeds: readonly number[]; reduced: boolean; coarse?: boolean }[] = [
  { name: 'RIVER 900 ha / 30 ha walled (Q46: 8, 14 S5 F-WALL; 12 S3 gate:2)', bp: RIVER900, seeds: [8, 12, 14], reduced: true },
  { name: 'RIVER_BLUEPRINT (Q46: 3, 4 S5 F-WALL; 5 S3 F-WALL)', bp: RIVER_BLUEPRINT, seeds: [3, 4, 5], reduced: false },
  { name: 'the relief-60 site spike, default (N-33, Q88: seed 2)', bp: RELIEF_60, seeds: [2], reduced: false },
  { name: 'the relief-60 site spike, coarse (Q88: seed 1; e-06 S5 F-WALL)', bp: RELIEF_60, seeds: [1], reduced: false, coarse: true },
  // Round S6's later-rung refusals, commits since M0-c-04 S5 (C-0475 (2); Q202).
  { name: 'the relief-60 site spike, default (Q202: S5 F-WALL, later rungs, until C-0475 (2))', bp: RELIEF_60, seeds: [1, 31], reduced: false },
  { name: 'the relief-60 site spike, coarse (Q202: S5 F-WALL, later rungs, until C-0475 (2))', bp: RELIEF_60, seeds: [20, 44, 67], reduced: false, coarse: true },
  { name: 'RIVER from the north 900 ha (KI-10, R-30; Q202: S5 F-WALL, later rungs, until C-0475 (2))', bp: RIVER_N, seeds: [1, 6], reduced: false },
  // Round S8's (C-0567).
  { name: 'the relief-60 site spike, default (the S7 census, its one F-WALL refusal, an acute corner)', bp: RELIEF_60, seeds: [42], reduced: false },
  { name: 'the relief-60 site spike, coarse (the site runs of 2026-12-22: S5 F-WALL, a walk back over followed shore)', bp: RELIEF_60, seeds: [239], reduced: false, coarse: true },
  // Round S10's (C-0650).
  { name: 'the small river frame (testkit\'s SMALL_RIVER; S5 F-WALL, the core)', bp: SMALL_RIVER, seeds: [6], reduced: true },
  { name: 'the relief-3000 site spike, default (S5 `branches`)', bp: RELIEF_3000, seeds: [307], reduced: false },
  { name: 'the relief-3000 site spike, coarse (S5 `branches`)', bp: RELIEF_3000, seeds: [307], reduced: false, coarse: true },
  { name: 'the relief-60 site spike, coarse (S3 F-WALL: 305; S5 `water`: 343; 307, 330, 197)', bp: RELIEF_60, seeds: [305, 343, 307, 330, 197], reduced: false, coarse: true },
  { name: 'the relief-60 site spike, default (S5 F-WALL, the core)', bp: RELIEF_60, seeds: [156], reduced: false },
];

describe('F-WALL\'s M0 steps: the S5 sources that commit (Q46, N-33; C-0474)', () => {
  for (const cell of COMMITS) {
    for (const seed of cell.seeds) {
      it.runIf(FULL || cell.reduced)(`${cell.name} — seed ${String(seed)}: S1 – S5 commit, no bug`, () => {
        const out = throughS5(cell.bp, seed, cell.coarse === true);
        expect(out.refusal).toBeNull();
        expect(out.report.bugs).toEqual([]);
        const v = out.model.kernel.view({ layer: 'ground', part: 0 }, 1);
        const owners = new Set(v.faces().map((f) => v.owner(f) ?? ''));
        for (const o of ['wall_strip:1-inner', 'wall_strip:1-outer']) expect(owners.has(o), o).toBe(true);
      }, 1_800_000);
    }
  }
});
