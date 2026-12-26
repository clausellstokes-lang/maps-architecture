// S8's district batches through the runner's batch door (queue row Q39, the fabric half; RL3, J734; §3.3's transaction and
// kept content, §5.4's report): under the pipeline each district's batch is sent through the context's door, so the
// report counts its block-floor row, its kernel work and a work-limit hit, and its faces carry S8's rank; with no door in
// the context it goes to the façade as before, and the map is the same. Read through the runner itself (`run`): the
// two-district fixture's arena and S8's own declaration behind a stage that only writes a data key; route 'plain' hands
// the item the runner's context less its door.
import { readFileSync } from 'node:fs';
import { err, isFaceLive, ok, STAGES, type CommitRecord, type Kernel, type KernelTx, type Overlay, type Plat } from '@plat/kernel';
import { canonicalText } from '@plat/model';
import { parseWorkLimits, type WorkLimitsTable } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { blockDepthRange, createRegistry, districtCells, districtCounts, districtTxLimit, FLAT_BLUEPRINT, register, run, runBase, runS8, s8Stage, spineWidthsOf, type PipelineContext, type PipelineStage, type RunOptions, type S8Input, type S8Output } from '../../../src/index.js';
import { ARENA, GROUND, twoDistricts, type Fixture } from './support.js';

type Floors = NonNullable<NonNullable<RunOptions['env']>['floors']>;
/** A floor for `block` that every face meets, and one no face does. */
const MET: Floors = (c) => (c === 'block' ? {} : undefined);
const UNMET: Floors = (c) => (c === 'block' ? { minAreaCm2: 1e12 } : undefined);

/** S8's declaration with some of its parts replaced. */
const stageOf = (patch: object): PipelineStage => ({ ...s8Stage(), ...patch }) as unknown as PipelineStage;

/** The rank of every live L1 face, in slot order. */
function l1Ranks(p: Plat): number[] {
  const out: number[] = [];
  for (let g = 0; g < p.slots.face[1].top; g += 1) if (isFaceLive(p, 1, g)) out.push(p.faces[1].stage[g]);
  return out;
}

/** Each district's own work limit (§3.3): the kernel counters' laws over its land, as the arena stands. */
function limitsOf(f: Fixture, wl?: WorkLimitsTable): number[] {
  return f.districts.map((d) => {
    if (d.bands === undefined) throw new Error('the fixture gives no bands');
    return districtTxLimit(districtCounts(f.plat, districtCells(f.plat, d.district.id), blockDepthRange(d.bands)[0] * 100), d.district.id, wl);
  });
}

/**
 * S8's two forms, with the batches each asks for a district whose every batch is refused: the ladder on the arena one, the
 * registered fabric its plan's (each district of the fixture is a group of its own) and then the ladder's.
 */
const FORMS = [['the registered fabric', {}, 2], ['the ladder on the arena', ARENA, 1]] as const;

/** The fixture's S8 under the runner, by `route`. */
function underRunner(route: 'door' | 'plain', opts: { floors?: Floors; workLimits?: WorkLimitsTable; form?: Pick<S8Input, 'fabrics'> } = {}) {
  const f = twoDistricts();
  const input: S8Input = { ...f.input, ...opts.form, ...(opts.workLimits === undefined ? {} : { tables: { workLimits: opts.workLimits } }) };
  const registry = createRegistry();
  register(registry, stageOf({ id: STAGES.S6, inputs: [], outputs: ['districts'], invariants: [], batch: { kind: 'stage', stage: STAGES.S6 }, inputsOf: () => null, run: () => ok({ districts: f.input.districts }) }));
  register(registry, stageOf({
    inputs: ['districts'],
    inputsOf: () => null,
    run: (_: null, ctx: PipelineContext) => {
      const { batch: _door, ...plain } = ctx;
      return runS8({ ...input, kernel: ctx.kernel }, (route === 'door' ? ctx : plain) as never);
    },
  }));
  const commits: CommitRecord[] = [];
  const before = { ranks: l1Ranks(f.plat), limits: limitsOf(f, opts.workLimits), widths: [...f.widths], version: f.plat.version };
  const { model, report } = run(registry, { seed: 7, size: { rung: 'CITY' } }, { kind: 'all' }, {
    arenas: () => [f.plat],
    spineWidths: spineWidthsOf(f.widths),
    observe: (stage, rec) => {
      if (stage === 'S8') commits.push(rec);
    },
    ...(opts.floors === undefined ? {} : { env: { floors: opts.floors } }),
  });
  expect(report.bugs).toEqual([]);
  const s8 = report.stages.find((s) => s.name === 'S8');
  if (s8 === undefined) throw new Error('S8 did not run');
  const out = { lanes: model.data.get('lanes'), blocks: model.data.get('blocks'), infill: model.data.get('infill') } as S8Output;
  return { f, model, report, s8, commits, before, out, floor: s8.invariants.find((r) => r.name === 'block-floor') };
}

describe('S8’s district batches go through the runner’s batch door (queue row Q39, RL3)', () => {
  it.each(FORMS)('with a floor for `block` injected the row reads pass, counted once per committed district batch; the batches’ kernel work is charged under cut.kernelCalls: %s', { timeout: 300_000 }, (_, form) => {
    const r = underRunner('door', { floors: MET, form });
    expect(r.out.infill.report.refused).toEqual([]);
    expect(r.commits).toHaveLength(2);
    expect(r.floor).toEqual({ name: 'block-floor', scope: 'batch', pass: true, count: 2 });
    expect(r.s8.work['cut.kernelCalls']).toBe(r.commits.reduce((s, c) => s + c.work, 0));
    // The transactions' kernel work, not the count of cuts the district reports keep under the same word.
    expect(r.s8.work['cut.kernelCalls']).toBeGreaterThan(r.out.infill.report.districts.reduce((s, d) => s + d.work.kernelCalls, 0));
    // Without an injected floor (every base run) the kernel evaluates no such row: an honest 0 (M0-x-02's note 28).
    expect(underRunner('door', { form }).floor).toEqual({ name: 'block-floor', scope: 'batch', pass: true, count: 0 });
  });

  it.each(FORMS)('with a floor no block meets every district is refused with the kernel’s code, nothing of it committed, and the row reads failed (M0-x-02’s note 32): %s', { timeout: 300_000 }, (_, form, batches) => {
    const r = underRunner('door', { floors: UNMET, form });
    const { refused } = r.out.infill.report;
    expect(refused.map((x) => x.district).sort()).toEqual(r.f.districts.map((d) => d.district.id).sort());
    for (const x of refused) {
      expect(x.code).toBe('E_BELOW_MIN_AREA');
      expect(x.detail.startsWith('block-floor: ')).toBe(true);
    }
    expect(r.floor).toEqual({ name: 'block-floor', scope: 'batch', pass: false, count: 2 * batches });
    expect([r.out.lanes, r.out.blocks, r.out.infill.blockFaces, r.commits]).toEqual([[], [], [], []]);
    expect(r.f.plat.version).toBe(r.before.version);
    expect(l1Ranks(r.f.plat)).toEqual(r.before.ranks);
    expect([...r.f.widths]).toEqual(r.before.widths);
  });

  it('the map is the one the façade gives: equal roots, lanes, blocks, portals and records; the door’s faces alone carry S8’s rank', { timeout: 300_000 }, () => {
    const door = underRunner('door');
    const plain = underRunner('plain');
    expect(plain.commits).toEqual([]);
    expect(plain.s8.work['cut.kernelCalls']).toBe(0);
    expect(door.out.lanes.length).toBeGreaterThan(5);
    expect(door.out.infill.seams.flatMap((s) => s.portals).length).toBeGreaterThan(0);
    expect(canonicalText(door.out)).toBe(canonicalText(plain.out));
    expect([...door.model.root]).toEqual([...plain.model.root]);
    expect([...door.model.stageRoots.values()].map((h) => [...h])).toEqual([...plain.model.stageRoots.values()].map((h) => [...h]));
    // §3.3's kept content: a face carries the rank of the stage whose batch created it — S8's, 1 of this order.
    const rank = door.model.ranks.get('S8') as number;
    expect(rank).toBe(1);
    const created = new Set(door.commits.flatMap((c) => c.faces.flatMap((lv) => (lv.level === 1 ? lv.created : []))));
    const p = door.f.plat;
    const wrong: number[] = [];
    let live = 0;
    for (const g of created) {
      if (!isFaceLive(p, 1, g)) continue;
      live += 1;
      if (p.faces[1].stage[g] !== rank) wrong.push(g);
    }
    expect(live).toBeGreaterThan(10);
    expect(wrong).toEqual([]);
    // By the façade the same faces inherit the rank of the face they were split from.
    expect(plain.before.ranks).toEqual(door.before.ranks);
    expect(new Set(l1Ranks(plain.f.plat))).toEqual(new Set(plain.before.ranks));
    expect(new Set(l1Ranks(plain.f.plat)).has(rank)).toBe(false);
  });

  it.each(FORMS)('the batch keeps its own work limit through the door, and passing it is counted as S8’s work-limit hit: %s', { timeout: 300_000 }, (_, form, batches) => {
    // The kernel counters' laws cut to a fixed 1: each district's limit is their sum, 5, under every batch's work.
    const raw = JSON.parse(readFileSync(new URL('../../../../tables/data/workLimits.json', import.meta.url), 'utf8')) as { rows: Record<string, Record<string, { value: unknown }>> };
    for (const c of ['insert.points', 'insert.attractQueries', 'insert.placementCandidates', 'insert.crossings', 'tx.facesWalked']) {
      raw.rows[c].floor.value = 1;
      raw.rows[c].perUnit.value = 0;
    }
    const r = underRunner('door', { workLimits: parseWorkLimits(raw), form });
    expect(r.before.limits).toEqual([5, 5]);
    expect(r.out.infill.report.refused.map((x) => x.code)).toEqual(['E_WORK_LIMIT', 'E_WORK_LIMIT']);
    expect(r.report.kernel.workLimitHits).toBe(2 * batches);
    expect(r.s8.work['cut.kernelCalls']).toBe(10 * batches);
  });

  it('the base run: S8’s blocks carry S8’s rank and every committed district batch counts one evaluation of the row', { timeout: 600_000 }, () => {
    const bp = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };
    let commits = 0;
    const { model, report } = runBase(bp, 1, { kind: 'all' }, { env: { floors: MET }, observe: (stage) => { if (stage === 'S8') commits += 1; } });
    expect(report.bugs).toEqual([]);
    expect(commits).toBeGreaterThan(0);
    expect(report.stages.find((s) => s.name === 'S8')?.invariants.find((r) => r.name === 'block-floor')).toEqual({ name: 'block-floor', scope: 'batch', pass: true, count: commits });
    const p = model.plats.get('ground/0') as Plat;
    expect(l1Ranks(p).filter((x) => x === model.ranks.get('S8')).length).toBeGreaterThan(100);
  });
});

describe('a district the door refuses leaves the shared width map as it was (notes N-19, on the door’s way)', () => {
  it.each(FORMS)('a door that runs the batch’s callback and then refuses: every width of the refused run gone, the entries and their order kept: %s', { timeout: 300_000 }, (_, form, batches) => {
    const f = twoDistricts();
    f.widths.set('way:a-foreign-way', 450);
    const before = [...f.widths];
    const asked: { spec: object; ran: number; ok: boolean }[] = [];
    const batch = (spec: Pick<KernelTx, 'key' | 'level' | 'onFail' | 'batch' | 'workLimit'>, fn: (o: Overlay) => ReturnType<Kernel['tx']>): ReturnType<Kernel['tx']> =>
      f.k.tx({ key: spec.key, level: spec.level, ops: [], expect: [], onFail: spec.onFail, batch: spec.batch, stage: STAGES.S8, rederivesFrom: STAGES.S8, workLimit: spec.workLimit }, (o) => {
        const r = fn(o);
        asked.push({ spec, ran: f.widths.size - before.length, ok: r.ok });
        return err('E_INVARIANT', 'the door refuses');
      });
    const limits = limitsOf(f);
    const r = runS8({ ...f.input, ...form }, { report: undefined, batch } as never);
    if (!r.ok) throw new Error(`S8 refused: ${r.code} ${r.detail}`);
    expect(r.value.infill.report.refused.map((x) => [x.code, x.detail])).toEqual([['E_INVARIANT', 'the door refuses'], ['E_INVARIANT', 'the door refuses']]);
    // Each batch was asked as S8's own — its scope and its limit. The arena's ladder, each district's last, had written lanes' widths when
    // it was refused; a plan writes none before its batch stands.
    const order = r.value.infill.report.refused.map((x) => x.district);
    expect(asked.map((x) => x.spec)).toEqual(order.flatMap((id) => Array.from({ length: batches }, () => id)).map((id) => ({ key: GROUND, level: 1, counter: 'cut.kernelCalls', counts: {}, onFail: 'reject', batch: { kind: 'district', id }, workLimit: limits[f.districts.findIndex((d) => d.district.id === id)] })));
    expect(asked.every((x) => x.ok)).toBe(true);
    asked.forEach((x, i) => ((i + 1) % batches === 0 ? expect(x.ran).toBeGreaterThan(0) : expect(x.ran).toBe(0)));
    expect([...f.widths]).toEqual(before);
  });
});
