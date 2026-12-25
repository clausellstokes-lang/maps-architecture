// M0-x-04 (hardening round S4; queue row Q39's watcher, M0-x-02's notes 31 and 33): the base's `onBatch` sees both ways a
// stage has to the kernel — the façade's `tx` and the runner's batch door `ctx.batch` (PipelineContext.batch) — and
// reports each batch once, with the same fields. No M0 stage calls the door on this tree (S8's district batches take it in
// M0-b-03 S9), so S8's ITEM is replaced by one that does: `s8Stage` is mocked (as guard.test.ts mocks `s6Takes`), never
// the registered stage, so the base's own adapter `stageS8` and the context it hands on are the ones under test.
import { ok, opInsertChain, stageText, STAGES, type KernelOp, type KernelResult, type KernelTx, type LatticePoint, type Level, type Overlay } from '@plat/kernel';
import { canonicalText } from '@plat/model';
import { describe, expect, it, vi } from 'vitest';
import type { S8Input } from '../../../src/infill/stage.js';
import type { PipelineContext } from '../../../src/pipeline/registry.js';

/** The item S8 runs in this file: its op form and its run, set by each test. */
const item = vi.hoisted(() => ({ form: 'callback' as 'callback' | 'declared', run: null as unknown }));

vi.mock('../../../src/infill/stage.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../../src/infill/stage.js')>();
  return {
    ...orig,
    s8Stage: (opts?: never) => ({
      ...orig.s8Stage(opts),
      txForm: item.form,
      run: (input: unknown, ctx: unknown) => (item.run as (i: unknown, c: unknown) => unknown)(input, ctx),
    }),
  };
});

const { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, run } = await import('../../../src/index.js');
type BaseBatch = import('../../../src/index.js').BaseBatch;
type PipelineStage = import('../../../src/index.js').PipelineStage;

const BP = { ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 900 }, walledHa: 30 };
const GROUND = { layer: 'ground', part: 0 } as const;
const DISTRICT = { kind: 'district', id: 'district:a' } as const;
const COUNTER = 'cut.kernelCalls';
/** A limit no batch of this file reaches, and one that every writing batch passes. */
const AMPLE = 1_000_000;
const SHORT = 1;

type Fn = (o: Overlay) => KernelResult<unknown>;
type Route = 'door' | 'façade';
type Outcome = 'committed' | 'empty' | string;

/** One batch of S8's shape by `route`: through the runner's door, or through the façade the item was handed. */
function send(route: Route, input: S8Input, ctx: PipelineContext, level: Level, workLimit: number, by: { fn: Fn } | { ops: KernelOp[] }): Outcome {
  const fn = 'fn' in by ? by.fn : undefined;
  const ops = 'ops' in by ? by.ops : undefined;
  const tx: KernelTx = { key: GROUND, level, ops: ops ?? [], expect: [], onFail: 'reject', batch: DISTRICT, stage: STAGES.S8, rederivesFrom: STAGES.S8, workLimit };
  const r = route === 'door' ? ctx.batch({ key: GROUND, level, ...(ops === undefined ? {} : { ops }), counter: COUNTER, counts: {}, onFail: 'reject', batch: DISTRICT, workLimit }, fn) : input.kernel.tx(tx, fn);
  return r.ok ? (r.value.record === null ? 'empty' : 'committed') : r.code;
}

/** A closed 20 m square in the frame's corner, clear of the town: the n-th along the frame's south side. */
function square(input: S8Input, n: number): LatticePoint[] {
  const f = input.kernel.plat(GROUND).frame;
  const [x, y] = [3000 + n * 4000 - f.widthCm / 2, 3000 - f.heightCm / 2];
  return [[x, y], [x + 2000, y], [x + 2000, y + 2000], [x, y + 2000]].map(([a, b]) => ({ x: a, y: b }) as LatticePoint);
}
const label = (n: number) => [{ role: 'way' as const, entity: `way:probe.${String(n)}` }];

/** The base run at seed 1 with the item above, its S8's runner context kept; `watch` registers an `onBatch`. */
function baseRun(watch: boolean, form: 'callback' | 'declared', body: (input: S8Input, ctx: PipelineContext) => void) {
  const seen: { runner: PipelineContext | null; item: PipelineContext | null } = { runner: null, item: null };
  item.form = form;
  item.run = (input: S8Input, ctx: PipelineContext) => {
    seen.item = ctx;
    body(input, ctx);
    // the stage-end row S8 declares, reported so the stage stands (C-0316)
    ctx.report.invariant('seam-portals', true);
    return ok({});
  };
  const batches: BaseBatch[] = [];
  const registry = createRegistry();
  registerBase(registry, watch ? { onBatch: (b) => batches.push(b) } : {});
  const stages = registry.products.get('base')?.stages ?? [];
  const at = stages.findIndex((s) => stageText(s.id) === 'S8');
  const s8 = stages[at];
  stages[at] = {
    ...s8,
    run: (input: unknown, ctx: PipelineContext) => {
      seen.runner = ctx;
      return s8.run(input, ctx);
    },
  } as PipelineStage;
  const r = run(registry, { ...BP, seed: 1 } as never, { kind: 'all' }, { arenas: () => [baseArena(BP)] });
  return { ...r, seen, batches: batches.filter((b) => b.stage === 'S8') };
}

describe("the base's `onBatch` sees the runner's batch door as it sees the façade (Q39; M0-x-02 notes 31, 33)", () => {
  /** Three batches by each route, the door first: one that commits, one the kernel refuses, one that writes nothing. */
  const six = (out: Outcome[]) => (input: S8Input, ctx: PipelineContext) => {
    (['door', 'façade'] as const).forEach((route, n) => out.push(send(route, input, ctx, 1, AMPLE, { fn: (o) => ctx.kernel.geom.insertChain(o, square(input, n), label(n), 'mandatory', { closed: true }) })));
    (['door', 'façade'] as const).forEach((route, n) => out.push(send(route, input, ctx, 1, SHORT, { fn: (o) => ctx.kernel.geom.insertChain(o, square(input, n + 2), label(n + 2), 'mandatory', { closed: true }) })));
    for (const route of ['door', 'façade'] as const) out.push(send(route, input, ctx, 2, AMPLE, { fn: () => ok(null) }));
  };
  const OUTCOMES = ['committed', 'committed', 'E_WORK_LIMIT', 'E_WORK_LIMIT', 'empty', 'empty'];

  it('a batch through the door and one through the façade are listed once each, in order, with equal fields; a refused batch and one that wrote nothing read committed false by either way', { timeout: 900_000 }, () => {
    const out: Outcome[] = [];
    const r = baseRun(true, 'callback', six(out));
    expect(r.report.bugs).toEqual([]);
    expect(out).toEqual(OUTCOMES);
    const s8 = { stage: 'S8', sub: 'S8', k: 0, form: 'callback', txStage: 'S8' };
    expect(r.batches).toEqual([
      { ...s8, level: 1, committed: true },
      { ...s8, level: 1, committed: true },
      { ...s8, level: 1, committed: false },
      { ...s8, level: 1, committed: false },
      { ...s8, level: 2, committed: false },
      { ...s8, level: 2, committed: false },
    ]);
    // the item was handed the runner's context, the door alone wrapped
    const { runner, item: handed } = r.seen;
    if (runner === null || handed === null) throw new Error('S8 did not run');
    expect(Object.keys(handed)).toEqual(Object.keys(runner));
    for (const k of Object.keys(runner) as (keyof PipelineContext)[]) if (k !== 'batch') expect(handed[k], k).toBe(runner[k]);

    // with no watcher the context is handed on as it is, and the run is the same: the door's reading is the runner's
    const quiet: Outcome[] = [];
    const q = baseRun(false, 'callback', six(quiet));
    expect(q.seen.item).not.toBeNull();
    expect(q.seen.item).toBe(q.seen.runner);
    expect(quiet).toEqual(OUTCOMES);
    expect(q.model.root).toEqual(r.model.root);
    expect(canonicalText(q.report)).toBe(canonicalText(r.report));
    // the runner charged the door's committed batch and its hit, never the façade's
    const line = r.report.stages.find((s) => s.name === 'S8');
    expect(line?.work[COUNTER]).toBeGreaterThan(0);
    expect(r.report.kernel.workLimitHits).toBe(1);
  });

  it('a declared batch (an ops list) reads the form declared through the door as through the façade', { timeout: 900_000 }, () => {
    const out: Outcome[] = [];
    const r = baseRun(true, 'declared', (input, ctx) => {
      (['door', 'façade'] as const).forEach((route, n) => out.push(send(route, input, ctx, 1, AMPLE, { ops: [opInsertChain([90 + n, 0], 0, square(input, n), label(n), 'mandatory', { closed: true })] })));
    });
    expect(r.report.bugs).toEqual([]);
    expect(out).toEqual(['committed', 'committed']);
    const want = { stage: 'S8', sub: 'S8', k: 0, form: 'declared', level: 1, txStage: 'S8', committed: true };
    expect(r.batches).toEqual([want, want]);
  });
});
