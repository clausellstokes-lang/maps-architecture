// M0-c-02 hardening round S10, lines 2 and 5 (C-0650) — the kernel as the enceinte calls it, '@plat/kernel' replaced by
// itself with a counter and a switch. Line 2: every call of `buffer` and `booleans` from enceinte/ is seen, and hands
// no engine (M0-a-08 S7 left one, the exact one), over a CITY town's S3 and its stage 2's S5a and over the hand case that reaches the union (the functions are
// imports, so a wrapped `Kernel` would see none of them). Line 5 (J264): a refusal keeps its own words — 'empty' is said
// of an empty region and of nothing else, 'collapsed' of an empty region or side of the strips, and a refusal of the
// simplify, which the trace goes on without, stands in the report.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ok, stageText, type Kernel, type KernelResult, type LatticePoint, type Seed } from '@plat/kernel';
import type { GateSite, WaterSet } from '@plat/model';
import { baseArena, commitOuterRing, commitS3Slice, createRegistry, FLAT_BLUEPRINT, growthStart, layStrips, mainRoadsStep, mainRoadStream, registerBase, run, s3Slice, siteContext, traceBase, traceStep, unionOuter, type S3Commit, type S3Slice, type S4Output } from '../../src/index.js';
import { bentSlot, closedChain, densify, edgesWith, GROUND, kernelFor, P, smallSite, WALL } from './support.js';

type Op = 'buffer' | 'booleans' | 'simplify';
/** The calls seen (from enceinte/ alone, by the calling file), and the answers planted, one a call, the oldest first. */
const seen: { op: Op; by: unknown }[] = [];
const planted: { op: Op; answer: KernelResult<never[]> }[] = [];
afterEach(() => {
  expect(planted).toEqual([]);
  planted.length = 0;
});

vi.mock('@plat/kernel', async (importOriginal) => {
  const real = await importOriginal<typeof import('@plat/kernel')>();
  const watched = (op: Op, byAt: number) => (...args: unknown[]): unknown => {
    // The caller's file: the first frame of the stack beyond this one.
    const from = (new Error('stack').stack ?? '').split('\n')[2] ?? '';
    if (from.includes('/enceinte/')) {
      seen.push({ op, by: (args[byAt] as { by?: unknown } | undefined)?.by });
      if (planted[0]?.op === op) return (planted.shift() as (typeof planted)[number]).answer;
    }
    return (real[op] as (...a: unknown[]) => unknown)(...args);
  };
  return { ...real, buffer: watched('buffer', 4), booleans: watched('booleans', 4), simplify: watched('simplify', 9) };
});

const NO_WATER: WaterSet = { bodies: [], bridges: [] };
const OWN = { ok: false, code: 'E_WORK_LIMIT', detail: 'planted: the engine' } as const;
const EMPTY = { ok: false, code: 'E_DEGENERATE', detail: 'empty' } as const;
const callsOf = (op: Op): unknown[] => seen.filter((c) => c.op === op).map((c) => c.by);

/** `traceBase` on a hand boundary (gates on three sides, and at the points of `more`). */
function edge(boundary: LatticePoint[], more: readonly LatticePoint[] = []) {
  const site = smallSite(2);
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const gates: GateSite[] = [P(-30000, 0), P(30000, 0), P(0, -30000), ...more].map((at, ordinal) => ({ ordinal, at, bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false }));
  return { plat, r: traceBase(boundary, gates, [], site.terrain, NO_WATER, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k) };
}

describe('every call of the enceinte goes to the one engine and names none (C-0650 line 2; M0-a-08 S7)', () => {
  it('a CITY town\'s S3 and its stage 2\'s wall: `buffer`, from both of its places', () => {
    seen.length = 0;
    const registry = createRegistry();
    registerBase(registry);
    const product = registry.products.get('base');
    if (product === undefined) throw new Error('words.test: no base product');
    const stages = product.stages.map((s) => (['S1', 'S2', 'S3', 'S4'].includes(stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ok({}) })));
    product.stages.splice(0, product.stages.length, ...stages);
    const out = run(registry, { ...FLAT_BLUEPRINT, seed: 1 as Seed }, { kind: 'all' }, { arenas: () => [baseArena(FLAT_BLUEPRINT)] });
    expect(out.report.bugs).toEqual([]);
    const first = callsOf('buffer').length;
    // One call a gate's corridor at the least, and the two lines.
    const slice = out.model.data.get('s3.slice') as S3Slice;
    expect(first).toBeGreaterThanOrEqual(slice.gates.length + 2);
    const state = growthStart({ slice, commit: out.model.data.get('s3.commit') as S3Commit, s4: out.model.data.get('s4') as S4Output, kernel: out.model.kernel, water: out.model.data.get('water') as WaterSet });
    expect(mainRoadsStep(state, 2, mainRoadStream(state.slice)).ok).toBe(true);
    const t = traceStep(state, 2);
    expect(t.ok && t.value.trace !== null).toBe(true);
    expect(callsOf('buffer').length).toBeGreaterThanOrEqual(first + 4);
    expect([...new Set([...callsOf('buffer'), ...callsOf('booleans')])]).toEqual([undefined]);
  }, 300_000);

  it('the bent slot: `booleans`, once', () => {
    seen.length = 0;
    expect(edge(bentSlot()).r.ok).toBe(true);
    expect(callsOf('booleans')).toEqual([undefined]);
    expect(callsOf('buffer')).toEqual([]);
  });
});

describe('a refusal keeps its own words (C-0650 line 5)', () => {
  /** S3 on the small site, its boundary the slot or its own, the course refused where `noCourse`. */
  const s3 = (boundary?: LatticePoint[]) => {
    const own = s3Slice(smallSite(2));
    const slice = boundary === undefined ? own : ({ ...own, levelSet: { ...own.levelSet, outline: boundary }, gates: [], gateSites: [], routes: [], destinations: [] } as S3Slice);
    const { plat, k } = kernelFor(slice.site);
    // The first wall handed to the insertion is refused, so that the stage is traced on its edge.
    let walls = 0;
    const spy: Kernel = boundary === undefined ? k : { ...k, geom: { ...k.geom, insertChain: (o, pts, roles, cls, opts) => (roles.some((r) => r.role === 'wall') && (walls += 1) === 1 ? OWN : k.geom.insertChain(o, pts, roles, cls, opts)) } };
    const r = commitS3Slice(slice, spy);
    return { r, walls: edgesWith(plat, 'wall').length };
  };

  it('the union: the engine\'s refusal comes out of S3 with its code and text; nothing of the wall stands', () => {
    planted.push({ op: 'booleans', answer: OWN });
    const t = s3(bentSlot());
    expect(t.r).toMatchObject(OWN);
    expect(t.walls).toBe(0);
  });

  it('an empty region, and it alone, is \'empty\' under the rung', () => {
    const line = bentSlot();
    planted.push({ op: 'booleans', answer: EMPTY });
    expect(unionOuter(line, [], [])).toMatchObject(EMPTY);
    planted.push({ op: 'booleans', answer: ok([]) as KernelResult<never[]> });
    expect(unionOuter(line, [], [])).toMatchObject(EMPTY);
    planted.push({ op: 'booleans', answer: OWN });
    expect(unionOuter(line, [], [])).toMatchObject(OWN);
    planted.push({ op: 'booleans', answer: EMPTY });
    const e = edge(line);
    expect(e.r).toMatchObject({ ok: false, code: 'E_SELF_INTERSECT', detail: "F-WALL: the trace touches itself after the union-simplify rung on the smoothed boundary (empty); the later rungs are notBuilt('M1') (§5.2; C-0085)" });
  });

  it('a union whose outer line leaves a gate out is \'pin_lost\', not \'empty\' (N-102)', () => {
    // The gate stands at the slot's end: where the slot's two walls cross, that end is a hole of the region.
    const at = P(700, 20000);
    const line = bentSlot();
    expect(line).toContainEqual(at);
    const e = edge(line, [at]);
    expect(e.r).toMatchObject({ ok: false, code: 'E_SELF_INTERSECT', detail: "F-WALL: the trace touches itself after the union-simplify rung on the smoothed boundary (pin_lost); the later rungs are notBuilt('M1') (§5.2; C-0085)" });
  });

  it('the strips: the engine\'s refusal of either line comes out of S3 with its code and text', () => {
    for (const nth of [0, 1]) {
      const site = smallSite(2);
      const { k } = kernelFor(site);
      expect(commitOuterRing(site, k).ok).toBe(true);
      const line = densify([[-30000, -30000], [30000, -30000], [30000, 30000], [-30000, 30000]]);
      const t = traceBase(line, [], [], site.terrain, NO_WATER, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k);
      if (!t.ok) throw new Error(t.detail);
      const strips = () => layStrips(t.value, site.tables.table('walls').row('era.default'), k, { stops: [] });
      const ring = (d: number, turn: 1 | -1): LatticePoint[] => ([[-d, -d], [d, -d], [d, d], [-d, d]] as const).map(([x, y]) => P(x, y))[turn === 1 ? 'slice' : 'reverse']() as LatticePoint[];
      const both = ok([ring(30800, 1), ring(29200, -1)]) as unknown as KernelResult<never[]>;
      const refuse = (answer: KernelResult<never[]>): ReturnType<typeof layStrips> => {
        if (nth === 1) planted.push({ op: 'buffer', answer: both });
        planted.push({ op: 'buffer', answer });
        return strips();
      };
      expect(refuse(OWN)).toMatchObject(OWN);
      expect(refuse(EMPTY)).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'collapsed' });
      // The side a width is read for, empty: the inner line's inner side, the outer line's outer side.
      planted.push({ op: 'buffer', answer: nth === 0 ? (ok([ring(30800, 1)]) as unknown as KernelResult<never[]>) : both }, { op: 'buffer', answer: nth === 0 ? both : (ok([ring(28500, -1)]) as unknown as KernelResult<never[]>) });
      expect(strips()).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'collapsed' });
      expect(edgesWith(k.plat(GROUND), 'setback')).toEqual([]);
      expect(strips().ok).toBe(true);
    }
  });

  it('through S3: the course\'s strips refused by the engine, the reason told; the traced line\'s refused as well, S3\'s own answer', () => {
    planted.push({ op: 'buffer', answer: OWN });
    const once = s3();
    expect(once.r.ok && once.r.value.traced.report.course).toMatchObject({ laid: false, why: 'E_WORK_LIMIT planted: the engine' });
    planted.push({ op: 'buffer', answer: OWN }, { op: 'buffer', answer: OWN });
    const twice = s3();
    expect(twice.r).toMatchObject(OWN);
    expect(twice.walls).toBe(0);
  });

  it('the simplify: refused, the line goes on as it was, the refusal\'s code and text beside `skipped`, or beside the rung it ran in', () => {
    const line = densify([[-30000, -30000], [30000, -30000], [30000, 30000], [-30000, 30000]]);
    planted.push({ op: 'simplify', answer: OWN });
    const a = edge(line);
    expect(a.r.ok && a.r.value.traced.report.simplify).toMatchObject({ skipped: true, refused: 'E_WORK_LIMIT planted: the engine' });
    expect(a.r.ok && a.r.value.traced.line.length).toBeGreaterThan(200);
    const b = edge(line);
    expect(b.r.ok && b.r.value.traced.report.simplify.skipped).toBe(false);
    expect(b.r.ok && b.r.value.traced.report.simplify).not.toHaveProperty('refused');
    planted.push({ op: 'simplify', answer: OWN });
    const c = edge(bentSlot());
    expect(c.r.ok ? 'ok' : c.r.detail).toBe('ok');
    expect(c.r.ok && c.r.value.traced.report.rungs).toEqual([{ rung: 'union_simplify', cause: 'self_touch', radiusCm: 0, held: true, simplifyRefused: 'E_WORK_LIMIT planted: the engine' }]);
    expect(closedChain(c.plat, WALL).length).toBeGreaterThan(3);
  });
});
