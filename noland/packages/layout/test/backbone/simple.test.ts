// M0-c-03 (c-03 S5; Q187 (b)): no committed S4 way meets itself except at its ends — over the folder's own generators
// (the small flat site, and the base chain on the small flat, the EP-20 and the small river frames of spines.test.ts and
// frame.test.ts, at any seed), and at full strength on the town that showed the defect: the site bench's relief-3000
// seed 109 at CITY, whose `gate:6/in` the parallel fold laid across its own course, so S4 refused the whole town
// (`(way, way:13) branches`) in both of the bench's configurations.
// THE COARSE CELL is not the bench's whole `coarse` configuration (c-03 S6; N-s5c-6): it registers the bench's coarse
// RiverStrategy and runs the base's S6, where the bench also coarsens the fields of S6's second half
// (`composedS6Run(true)`); S4 reads nothing of S6, so its input is the bench's.
// THE COST: a town at relief-3000 is 60 – 90 s to S4 and several minutes to S6 on the build machine, so its two cells
// run at full strength only (PLAT_FUZZ_RUNS unset; the pattern of enceinte/s5seeds.test.ts), each a test of its own.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { ok, stageText, STAGES, type Cm, type KernelResult, type Seed } from '@plat/kernel';
import { riverStrategy, type RiverStrategy } from '@plat/site';
import { loadWorkLimits, type BaseRung } from '@plat/tables';
import { baseArena, createRegistry, registerBase, RIVER_BLUEPRINT, run, type BaseBlueprint, type PipelineStage, type S4Output } from '../../src/index.js';
import { hydroCellsLimit } from '../../src/pipeline/base.js';
import { edgesWith, key, runSite, selfContacts, smallSite, wayEdges, wayLine, type Run } from './support.js';

const FULL = process.env.PLAT_FUZZ_RUNS === undefined;

const SMALL_FLAT = Object.freeze({ size: Object.freeze({ rung: 'CITY', aspect: 1, areaHa: 30 }), site: Object.freeze({ relief: 'plain' as const, river: null }), terrain: 'flat', walledHa: 6 }) as BaseBlueprint;
const EP20 = Object.freeze({ ...SMALL_FLAT, size: Object.freeze({ rung: 'CITY', aspect: 1, areaHa: 12 }), walledHa: 220 }) as BaseBlueprint;
const SMALL_RIVER = Object.freeze({ ...SMALL_FLAT, site: Object.freeze({ relief: 'plain' as const, river: Object.freeze({ inflowBearingCdeg: 27_000, mouth: 'none' as const }) }), terrain: 'base' }) as BaseBlueprint;
/** The site bench's relief-3000 fixture (bench/src/site/fixtures.ts), restated: a layout test reads only its own package. */
const RELIEF_3000 = Object.freeze({
  ...RIVER_BLUEPRINT,
  site: Object.freeze({ relief: 'hilly' as const, primitives: Object.freeze([Object.freeze({ kind: 'hill' as const, at: Object.freeze({ x: 0 as Cm, y: 0 as Cm }), radiusM: 1200, heightM: 3000 })]), river: RIVER_BLUEPRINT.site.river ?? null }),
  terrain: 'base',
}) as BaseBlueprint;

interface Derived {
  readonly s4: S4Output | undefined;
  readonly plat: Parameters<typeof wayEdges>[0] | undefined;
  readonly bugs: readonly string[];
  /** Each stage's refusal, by name. */
  readonly refused: Readonly<Record<string, string>>;
  /** The stages that ran and returned ok, in order. */
  readonly committed: readonly string[];
}

/** The base chain through stage `upTo` at `seed` (S5 idle when it is S4; later stages dropped); `coarse` the site bench's river configuration. */
function derive(bp0: BaseBlueprint, seed: number, upTo: 'S4' | 'S6', coarse = false): Derived {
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
  const refused: Record<string, string> = {};
  const committed: string[] = [];
  const idleS5 = upTo === 'S4';
  const last = (idleS5 ? STAGES.S5 : STAGES.S6) as number;
  const kept = product.stages
    .filter((s) => (s.id as number) <= last)
    .map((s) => Object.freeze({
      ...s,
      run: (input: unknown, ctx: Parameters<PipelineStage['run']>[1]): KernelResult<unknown> => {
        if (idleS5 && (s.id as number) === STAGES.S5) return ok({});
        const r = s.run(input, ctx);
        if (r.ok) committed.push(stageText(s.id));
        else refused[stageText(s.id)] = `${r.code}: ${r.detail}`;
        return r;
      },
    }) as PipelineStage);
  product.stages.length = 0;
  product.stages.push(...kept);
  const { model, report } = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  return { s4: model.data.get('s4') as S4Output | undefined, plat: model.plats.get('ground/0'), bugs: report.bugs.map((b) => b.key), refused, committed };
}

/** No way meets itself but at its ends: in the arena, on the courses as inserted and on the graph's lattice courses. */
function simpleWays(s4: S4Output, plat: Parameters<typeof wayEdges>[0]): void {
  const ways = wayEdges(plat);
  expect([...ways.keys()].sort()).toEqual(s4.network.ways.map((w) => w.id).sort());
  for (const [id, edges] of ways) {
    const line = wayLine(edges); // throws on a branch, a ring or a second piece
    expect(new Set(line.map(key)).size, `${id} visits a vertex twice`).toBe(line.length);
    expect(selfContacts(line), `${id} meets itself`).toEqual([]);
  }
  for (const r of s4.graph.routes) expect(selfContacts(r.points.map((p) => p.at)), `${r.id}'s course in the graph`).toEqual([]);
  s4.spines.forEach((x, i) => expect(selfContacts(x), `chain ${String(i)} as inserted`).toEqual([]));
}

describe('no committed S4 way meets itself except at its ends (c-03 S5)', () => {
  it('at any seed of the small sites and frames; and S4 refuses none of them for a way that branches', { timeout: 600_000 }, () => {
    let through = 0;
    fc.assert(
      fc.property(fc.constantFrom('small', 'flat', 'ep20', 'river'), fc.integer({ min: 1, max: 0xffff_ffff }), (kind, seed) => {
        if (kind === 'small') {
          let r: Run;
          try {
            r = runSite(smallSite(seed));
          } catch (e) {
            // A stage's refusal (runSite's own text); any other throw is a failure.
            expect(String(e)).toMatch(/support: S3's commits were refused|support: S4 was refused/);
            expect(String(e)).not.toMatch(/branches/);
            return;
          }
          simpleWays(r.s4, r.plat);
          through += 1;
          return;
        }
        const d = derive(kind === 'flat' ? SMALL_FLAT : kind === 'ep20' ? EP20 : SMALL_RIVER, seed, 'S4');
        expect(d.refused.S4 ?? '').not.toMatch(/branches/);
        if (d.s4 === undefined || d.plat === undefined) return;
        simpleWays(d.s4, d.plat);
        through += 1;
      }),
      { numRuns: FULL ? 60 : 12 },
    );
    expect(through).toBeGreaterThan(0);
  });

  for (const coarse of FULL ? [false, true] : []) {
    it(`relief-3000 seed 109 at CITY, ${coarse ? 'coarse' : 'default'}: S4, S5 and S6 commit, no bug; gate:6/in's street simple`, { timeout: 1_800_000 }, () => {
      const d = derive(RELIEF_3000, 109, 'S6', coarse);
      expect(d.refused).toEqual({});
      for (const s of ['S4', 'S5', 'S6']) expect(d.committed).toContain(s);
      expect(d.bugs).toEqual([]);
      const s4 = d.s4;
      expect(s4).toBeDefined();
      if (s4 === undefined || d.plat === undefined) return;
      // The fold that crossed the kept course is taken, its loop cut.
      expect(s4.report.folds.filter((f) => f.route === 'gate:6/in' && f.onto === 'gate:3/in').map((f) => [key(f.from), key(f.to)])).toContainEqual(['-14047,28070', '-12720,30471']);
      const course = (s4.graph.routes.find((r) => r.id === 'gate:6/in')?.points ?? []).map((p) => key(p.at));
      expect(course[course.indexOf('-18278,32425') + 1]).toBe('-12088,34479');
      for (const gone of ['-10823,32321', '-13899,32039']) expect(course).not.toContain(gone);
      for (const r of s4.graph.routes) expect(selfContacts(r.points.map((p) => p.at)), r.id).toEqual([]);
      s4.spines.forEach((x, i) => expect(selfContacts(x), `chain ${String(i)}`).toEqual([]));
      expect(edgesWith(d.plat, 'way').length).toBeGreaterThan(0);
    });
  }
});
