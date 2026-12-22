// M0-t-00's rule tests on FIXTURE bars: the ±15 % rule between the Node and the Chromium-worker figure (C-0082); R12-4's
// rows each with a p50 reported against its §12.4 figure (C-0084); a kernel bar's miss naming C-0098's next step; the
// S11 row naming M0-k-04's workload file and its per-plot call list (C-0107); the protocol — a contended batch re-queued
// and never recorded as a result, the bound, the normalisation — and the bar list read from M0-work.json, its budgets
// parsed from the rows' own text (no bar written twice).
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import {
  BAR_DEFS,
  crossEngine,
  foldFigure,
  ladderOf,
  MAX_REQUEUES,
  nextBlockSize,
  quantile,
  readTimingBars,
  resolveBars,
  runGroup,
  runPhase,
  S11_WORKLOAD_FILE,
  timingPhase,
  WORK_PATH,
  type BarRecord,
  type BatchHarness,
  type Exclusion,
  type FigureSpec,
  type Group,
  type Leg,
  type Samples,
  type TimingsRecord,
} from '../../src/timing-phase/index.js';
import { fixtureContext, fixtureGroups, planted, PROD_LEG, removeScratch, S11_CALLS, stamp, type Plants } from './fixtures.js';

afterAll(() => removeScratch());

const barsOf = async (plants: Partial<Plants>, args: string[] = []): Promise<Map<string, BarRecord>> => {
  const c = fixtureContext({ plants });
  const o = await timingPhase(args, c);
  if (o.kind !== 'ran') throw new Error(`expected a run, got ${o.kind}`);
  const r = JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord;
  return new Map((args.length === 0 ? r.bars : r.rerun[0].bars).map((b) => [b.id, b]));
};

describe('the ±15 % rule (§12.1; C-0082): the fusion and site bars carry a Node and a Chromium-worker figure and the checked one', () => {
  it('a planted 20 % gap checks the Chromium figure; a 10 % gap the Node one; both are reported', async () => {
    const wide = await barsOf({ fusionGate: 80, fusionCall: 100, fusionChromiumCall: 120, siteGate: 40, siteCall: 100, siteChromiumCall: 80 }, ['--only', 'fusion,site']);
    const f = wide.get('fusion')?.figures[0];
    expect(f?.crossEngine).toMatchObject({ node: 80, gap: 0.2, checked: 'chromium-worker' });
    expect(f?.crossEngine?.chromium).toBeCloseTo(96, 9);
    expect(f?.value).toBeCloseTo(96, 9);
    const s = wide.get('site')?.figures ?? [];
    expect(s).toHaveLength(2);
    for (const x of s) {
      expect(x.crossEngine).toMatchObject({ node: 40, checked: 'chromium-worker' });
      expect(x.crossEngine?.gap).toBeCloseTo(0.2, 12);
      expect(x.value).toBeCloseTo(32, 9);
    }
    const near = await barsOf({ fusionGate: 80, fusionCall: 100, fusionChromiumCall: 110, siteGate: 40, siteCall: 100, siteChromiumCall: 90 }, ['--only', 'fusion,site']);
    const g = near.get('fusion')?.figures[0];
    expect(g?.crossEngine).toMatchObject({ node: 80, checked: 'node' });
    expect(g?.crossEngine?.chromium).toBeCloseTo(88, 9);
    expect(g?.value).toBe(80);
    for (const x of near.get('site')?.figures ?? []) expect(x.value).toBe(40);
  });

  it('the boundary: exactly 15 % apart checks Node; just past it checks Chromium (either side)', () => {
    expect(crossEngine(50, 100, 115).checked).toBe('node');
    expect(crossEngine(50, 100, 85).checked).toBe('node');
    expect(crossEngine(50, 100, 115.01).checked).toBe('chromium-worker');
    expect(crossEngine(50, 100, 84.99).checked).toBe('chromium-worker');
  });

  it('the checked figure is the one judged: a Chromium figure over the budget is a miss although Node passes', async () => {
    const b = await barsOf({ fusionGate: 90, fusionCall: 100, fusionChromiumCall: 125 }, ['--only', 'fusion']);
    const fusion = b.get('fusion');
    expect(fusion?.figures[0].crossEngine?.node).toBe(90);
    expect(fusion?.verdict).toBe('miss');
    expect(fusion?.factor).toBeCloseTo(1.125, 9);
    expect(fusion?.fallback).toContain('extramural growth stops at secondary');
    expect(fusion?.ladder).toBeNull(); // not a kernel bar
  });

  it('one seed excluded on one leg only: the record holds the two call counts and the rule text prints them; the same seeds on both legs, the text and the figure as without the counts', async () => {
    // seeds 1, 2 and 3 of the fusion run, the call 100, 110 and 130 ms in Node and 5 ms more in Chromium's worker
    const calls = new Map([[1, 100], [2, 110], [3, 130]]);
    const leg = (name: Leg, out: number | null): Group => {
      const kept = [...calls].filter(([seed]) => seed !== out).map(([, ms]) => ms);
      // the first kept seed's call ran but the run did not reach the gate: nNode counts the call's pool, not the gate's
      const samples: Samples = name === 'node' ? { 'fusion:gate': kept.slice(1).map(() => 80), 'fusion:call': kept } : { 'fusion:call': kept.map((ms) => ms + 5) };
      const excluded: Exclusion[] = out === null ? [] : [{ seed: out, keys: Object.keys(samples), reached: null, missing: [], code: 'threw', message: 'planted' }];
      return { id: `fusion:${name}`, plans: [{ label: `fusion ${name}`, leg: name, run: () => Promise.resolve({ stamp: stamp(), samples, excluded, ...(name === 'node' ? {} : { build: PROD_LEG }) }) }] };
    };
    const figureOf = async (nodeOut: number | null, chromiumOut: number | null) => {
      const c = fixtureContext();
      const groups = { ...fixtureGroups(), 'fusion:node': leg('node', nodeOut), 'fusion:chromium': leg('chromium-worker', chromiumOut) };
      const o = await timingPhase(['--only', 'fusion'], { ...c, groups });
      if (o.kind !== 'ran') throw new Error(o.kind);
      return (JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord).rerun[0].bars[0].figures[0];
    };
    const text = (gap: string, side: string, checked: string): string => `the two legs differ by ${gap} % (${side} ± 15 %): the ${checked} figure is checked, both reported (§12.1; C-0082)`;

    const whole = await figureOf(null, null);
    expect(whole.excluded).toBeUndefined();
    expect(whole.value).toBe(80);
    expect(whole.crossEngine).toEqual({ node: 80, chromium: 80 * (115 / 110), gap: 5 / 110, checked: 'node', nNode: 3, nChromium: 3, rule: text('4.5', 'within', 'Node') });

    // seed 1 lost in the worker: its median is seed 2's, as Node's; seed 1 lost in Node: Node's still seed 2's
    const worker = await figureOf(null, 1);
    expect(worker.excluded?.map((x) => [x.leg, x.seed])).toEqual([['chromium-worker', 1]]);
    expect(worker.crossEngine).toEqual({ ...whole.crossEngine, nNode: 3, nChromium: 2, rule: `${text('4.5', 'within', 'Node')}; the legs' call medians stand on different seeds: Node n 3, Chromium worker n 2` });
    const node = await figureOf(1, null);
    expect(node.excluded?.map((x) => [x.leg, x.seed])).toEqual([['node', 1]]);
    expect(node.crossEngine).toEqual({ ...whole.crossEngine, nNode: 2, nChromium: 3, rule: `${text('4.5', 'within', 'Node')}; the legs' call medians stand on different seeds: Node n 2, Chromium worker n 3` });

    // the same seed lost on both legs: like with like, nothing to print
    const both = await figureOf(3, 3);
    expect(both.excluded).toHaveLength(2);
    expect(both.crossEngine).toMatchObject({ nNode: 2, nChromium: 2, gap: 5 / 100, rule: text('5.0', 'within', 'Node') });
  });

  it('a missing Chromium leg leaves the gate unmeasured (never judged on Node alone)', async () => {
    const c = fixtureContext();
    const groups = fixtureGroups();
    groups['fusion:chromium'] = planted('fusion:chromium', [{ samples: {}, leg: 'chromium-worker' }]);
    const o = await timingPhase(['--only', 'fusion'], { ...c, groups });
    if (o.kind !== 'ran') throw new Error(o.kind);
    expect(o.bars[0].verdict).toBe('unmeasured');
    expect(o.bars[0].figures[0].why).toMatch(/both legs/);
    expect(o.code).toBe(1);
  });
});

describe("R12-4's rows (C-0084): every §12.4 row of M0's stages has a p50 in the record, reported against its figure", () => {
  it('S1, the S3 slice (the 16 ms row quoted), S4, S5, S6 + fields and S8 — each a p50, reported, an exceeding row flagged', async () => {
    const b = await barsOf({ fusionStages: { S1: 4, S3: 12, S4: 8, S5: 35, S8: 18 }, siteStages: { S1: 20, S3: 10, S4: 11, S6: 15 } });
    const r = b.get('r12-4');
    expect(r?.role).toBe('reported');
    expect(r?.verdict).toBe('reported');
    const want: [string, number, number, boolean][] = [
      ['S1 (site relief-60)', 20, 25, false],
      ['S1 (site relief-3000)', 20, 25, false],
      ['the S3 slice (fusion)', 12, 11, true],
      ['the S3 slice (site relief-60)', 10, 11, false],
      ['the S3 slice (site relief-3000)', 10, 11, false],
      ['S4 (fusion)', 8, 10, false],
      ['S4 (site relief-60)', 11, 10, true],
      ['S4 (site relief-3000)', 11, 10, true],
      ['S5 (fusion)', 35, 40, false],
      ['S6 + fields (site relief-60)', 15, 17, false],
      ['S6 + fields (site relief-3000)', 15, 17, false],
      ['S8 (fusion)', 18, 20, false],
    ];
    expect(r?.figures.map((f) => [f.name, f.value, f.budget, f.exceeds])).toEqual(want);
    for (const f of r?.figures ?? []) {
      expect(f.reduce).toBe('p50');
      expect(f.verdict).toBe('reported');
    }
    expect(r?.figures.filter((f) => f.name.startsWith('the S3 slice')).every((f) => f.quoted === "the S2 / S3 row's 16 ms")).toBe(true);
    expect(r?.fallback).toContain('restated at the measured value by M0-x-01');
  });

  it('every R12-4 figure, and the gates, carry their stamp scope (RL10 (b)): S3 names stage 1\'s trace and strips, S5 S5a-S5d and ≈ 5 000 proposals, each the stage-end rebuild; printed', async () => {
    const c = fixtureContext();
    await runPhase(['--only', 'r12-4,fusion,site'], c);
    const bars = new Map((JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord).rerun[0].bars.map((b) => [b.id, b]));
    const r = bars.get('r12-4')?.figures ?? [];
    expect(r).toHaveLength(12);
    for (const f of r) {
      expect(f.scope, f.name).toMatch(/^the stamp times the registered stage's run \(stage\.run\), by the harness: /);
      expect(f.scope, f.name).toContain("the runner's stage-end index rebuild and stage root (layout/src/pipeline/runner.ts:409-410) lie outside the window");
      expect(f.verdict).toBe('reported');
    }
    for (const f of r.filter((x) => x.name.startsWith('the S3 slice'))) {
      expect(f.scope).toContain("then stage 1's trace and strips, S5a's at k = 1 (layout/src/pipeline/base.ts:12-13, C-0226 (2))");
      expect(f.scope).toContain('≈ 75 % trace and strips in prod');
      expect(f.scope).toContain("§12.4's ≈ 11 ms costs the slice components of the S2 / S3 row (ARCHITECTURE.md:18329)");
    }
    const s5 = r.find((x) => x.name === 'S5 (fusion)');
    expect(s5?.scope).toContain('S5a-S5d for every k (layout/src/pipeline/base.ts:15-16)');
    expect(s5?.scope).toContain("'≤ 8 µs per insertion … ≈ 5 000 proposals' (ARCHITECTURE.md:18331)");
    expect(s5?.scope).toContain('the CITY seeds make 321-367 proposals');
    for (const id of ['fusion', 'site'] as const) {
      for (const f of bars.get(id)?.figures ?? []) expect(f.scope, `${id} ${f.name}`).toContain("the runner's stage-end index rebuild");
    }
    expect(bars.get('fusion')?.figures[0].scope).toContain("S5's stamp is S5a-S5d for every k against §12.4's S5c insertions");
    // a statement, never a judged figure: the values and verdicts are R12-4's as before
    expect(r.map((f) => f.value)).toEqual([20, 20, 9, 10, 10, 8, 8, 8, 35, 15, 15, 18]);
    // printed: each scope once per bar, one clause a line
    expect(c.lines).toContain('timing-phase: r12-4: scope of S5 (fusion):');
    expect(c.lines).toContain("timing-phase:   §12.4's S5 row costs S5c's insertions only — '≤ 8 µs per insertion … ≈ 5 000 proposals' (ARCHITECTURE.md:18331) — while the CITY seeds make 321-367 proposals and S5a / S5b / S5d (≈ 85-90 % of S5) have no allowance of their own (checks/profile-city-stages.md §2.2, §2.3)");
    expect(c.lines).toContain('timing-phase: r12-4: scope of the S3 slice (fusion), the S3 slice (site relief-60), the S3 slice (site relief-3000):');
    expect(c.lines.filter((l) => l.startsWith('timing-phase:   ')).every((l) => l.length <= 400)).toBe(true);
  });

  it('--only r12-4 runs the two gates\' Node legs only (the same runs\' stamps), never their Chromium legs', async () => {
    const runs: string[] = [];
    const c = fixtureContext({ runs });
    await timingPhase(['--only', 'r12-4'], c);
    expect(runs).toEqual(['fusion:node#0', 'site:node#0']);
  });
});

describe("C-0098: every kernel bar's miss row names the ladder's next step", () => {
  it('insert (2×), splitFace (2.5×), corridorUnion, S11 and the skeleton: miss by factor, the fallback and the ladder', async () => {
    const b = await barsOf({ insert: 16, splitFace: 30, district: 4.5, s11: [9, 9, 9], roof: 21 });
    const check = (id: string, factor: number, branch: RegExp, third: RegExp): void => {
      const x = b.get(id);
      expect(x?.verdict, id).toBe('miss');
      expect(x?.kernel, id).toBe(true);
      expect(x?.factor, id).toBeCloseTo(factor, 9);
      expect(x?.ladder?.rule).toBe('C-0098');
      expect(x?.ladder?.next).toMatch(/^one optimisation pass — a T-fix round of the owning item, re-measured in T2 \(C-0080\); then /);
      expect(x?.ladder?.next).toMatch(branch);
      expect(x?.ladder?.steps[2]).toMatch(third);
      // the row's own miss rule is the ladder on every kernel bar: §3.8's downgrades as the default paths answer a miss
      // of the corpus rates, never of the skeleton's median (C-0530)
      expect(x?.fallback).toMatch(/^C-0098's ladder/);
      expect(x?.appliedBy).toBe(x?.code);
    };
    check('insert', 2, /≤ 2×: the measured cost carried into its §12\.4 row/, /D-18/);
    check('splitFace', 2.5, /> 2×: the WebAssembly accelerator/, /D-18/);
    check('corridorUnion', 1.5, /≤ 2×/, /Clipper2 compiled to WebAssembly as the only engine/);
    check('s11', 3, /> 2×/, /Clipper2/);
    check('skeleton', 1.05, /≤ 2×/, /D-18/);
    expect(b.get('corridorUnion')?.ladder?.steps).toHaveLength(4);
    expect(b.get('insert')?.ladder?.steps).toHaveLength(3);
    // a passing kernel bar names no step; a non-kernel miss takes its own fallback, not the ladder
    const ok = await barsOf({ streamKey: 0.3 });
    expect(ok.get('insert')?.ladder).toBeNull();
    expect(ok.get('streamKey')?.verdict).toBe('miss');
    expect(ok.get('streamKey')?.ladder).toBeNull();
    expect(ok.get('streamKey')?.fallback).toBe('the vectorised batch derivation (§6.1; output-neutral)');
  });

  it('the ladder by factor: exactly 2× is the amendment branch, past 2× the accelerator', () => {
    expect(ladderOf({ arrangement: false }, 2).steps[1]).toMatch(/^≤ 2×/);
    expect(ladderOf({ arrangement: false }, 2.0001).steps[1]).toMatch(/^> 2×/);
  });
});

describe('the S11 row (C-0107) names M0-k-04\'s workload file and its per-plot call list', () => {
  it('the bar\'s workload and entry name bench/src/fuzz-bar/s11Workload.ts; the call list is the workload\'s', async () => {
    const b = await barsOf({}, ['--only', 's11']);
    const s = b.get('s11');
    expect(S11_WORKLOAD_FILE).toBe('bench/src/fuzz-bar/s11Workload.ts');
    expect(s?.workload).toContain(S11_WORKLOAD_FILE);
    expect(s?.entry).toContain(S11_WORKLOAD_FILE);
    expect(s?.workload).toMatch(/one offsetFace, one obb and one lir fit, the yard splits, one L4 insertChain/);
    expect(s?.extras[0]).toMatchObject({ workloadFile: S11_WORKLOAD_FILE, callList: S11_CALLS });
    expect(s?.figures[0]).toMatchObject({ value: 2, budget: 3, verdict: 'pass' }); // the median of the per-plot samples
  });
});

describe('the protocol (C-0047, C-0097): a contended batch is re-queued, never recorded as a result', () => {
  const h: BatchHarness = { timeBatch: () => Promise.reject(new Error('unused')), options: {}, own: () => undefined };

  it('a contended batch re-queued behind the others and re-run; its samples never pooled; the accepted ones normalised', async () => {
    const runs: string[] = [];
    const g = planted(
      'x',
      [
        [{ samples: { k: [999] }, stamp: { authority: 'contended', reasons: ['process: node (node, pid 7)'] } }, { samples: { k: [10] }, stamp: { normalisation: 2 } }],
        { samples: { k: [6] } },
      ],
      runs,
    );
    const r = await runGroup(g, h);
    expect(runs).toEqual(['x#0', 'x#1', 'x#0']);
    expect(r.requeued).toBe(1);
    expect(r.dropped).toBe(0);
    expect(r.batches.map((b) => b.fate)).toEqual(['requeued', 'accepted', 'accepted']);
    expect(r.pools.get('k')).toEqual([{ raw: 6, norm: 1 }, { raw: 10, norm: 2 }]);
    const spec: FigureSpec = { name: 'k', key: 'k', unit: 'ms', budget: 8, comparator: '≤', reduce: 'p50', normalise: true, role: 'gating' };
    expect(foldFigure(spec, r.pools, true)).toMatchObject({ value: 5, verdict: 'pass', n: 2 });
    expect(foldFigure({ ...spec, normalise: false }, r.pools, true)).toMatchObject({ value: 6 });
  });

  it('at most MAX_REQUEUES re-queues, then dropped: the bar unmeasured, exit 1 (re-run it with --only)', async () => {
    expect(MAX_REQUEUES).toBe(2);
    const runs: string[] = [];
    const contended = { samples: { insert: [1] }, stamp: { authority: 'contended' as const, reasons: ['load average 3.00 > 1.5'] } };
    const c = fixtureContext({ runs });
    const groups = { ...fixtureGroups(), insert: planted('insert', [[contended, contended, contended, { samples: { insert: [5] } }]], runs) };
    const o = await timingPhase(['--only', 'insert'], { ...c, groups });
    if (o.kind !== 'ran') throw new Error(o.kind);
    expect(runs).toEqual(['insert#0', 'insert#0', 'insert#0']);
    expect(o.bars[0].verdict).toBe('unmeasured');
    expect(o.bars[0].figures[0].value).toBeNull();
    expect(o.bars[0].dropped).toBe(1);
    expect(o.bars[0].requeued).toBe(2);
    expect(o.code).toBe(1);
  });

  it('a bar whose group dropped one batch is unmeasured though another batch was accepted: never judged on part of its work', async () => {
    const contended = { samples: { insert: [1] }, stamp: { authority: 'contended' as const, reasons: ['process: node (node, pid 7)'] } };
    const c = fixtureContext();
    const groups = { ...fixtureGroups(), insert: planted('insert', [{ samples: { insert: [5] } }, [contended, contended, contended]]) };
    const o = await timingPhase(['--only', 'insert'], { ...c, groups });
    if (o.kind !== 'ran') throw new Error(o.kind);
    expect(o.bars[0].batches.map((b) => b.fate)).toEqual(['accepted', 'requeued', 'requeued', 'dropped']);
    expect(o.bars[0].figures[0]).toMatchObject({ value: null, verdict: 'unmeasured', n: 1 });
    expect(o.bars[0].figures[0].why).toMatch(/a batch of its group was dropped/);
    expect(o.bars[0].verdict).toBe('unmeasured');
    expect(o.code).toBe(1);
  });

  it('built readings, or no normalisation, are never a result either', async () => {
    for (const s of [{ readings: 'built' as const }, { normalisation: null }]) {
      const r = await runGroup(planted('y', [[{ samples: { k: [1] }, stamp: s }]]), h);
      expect(r.batches.map((b) => b.fate)).toEqual(['requeued', 'requeued', 'dropped']);
      expect(r.pools.size).toBe(0);
    }
  });

  it('a batch that throws is dropped naming its error; the group goes on', async () => {
    const g = { id: 'z', plans: [{ label: 'boom', run: () => Promise.reject(new Error('the leg did not run')) }, { label: 'ok', run: () => Promise.resolve({ stamp: stamp(), samples: { k: [3] } }) }] };
    const r = await runGroup(g, h);
    expect(r.dropped).toBe(1);
    expect(r.batches[0]).toMatchObject({ fate: 'dropped', error: 'the leg did not run' });
    expect(r.pools.get('k')).toEqual([{ raw: 3, norm: 1 }]);
  });

  it('adaptive blocks: the first block is one item, the next sized to ≈ 40 s at the last rate, a re-queued block behind the fresh ones', async () => {
    const blocks: number[][] = [];
    let n = 0;
    const g = {
      id: 'b',
      blocks: {
        items: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        make: (block: readonly number[]) => ({
          label: `block ${block.join(',')}`,
          run: () => {
            blocks.push([...block]);
            n += 1;
            return Promise.resolve({ stamp: stamp({ wallMs: block.length * 8_000, ...(n === 2 ? { authority: 'contended' as const } : {}) }), samples: { k: block.map(() => 1) } });
          },
        }),
      },
    };
    const r = await runGroup(g, h);
    expect(blocks).toEqual([[1], [2, 3, 4, 5, 6], [7, 8, 9, 10, 11], [12], [2, 3, 4, 5, 6]]);
    expect(r.pools.get('k')).toHaveLength(12);
    expect(nextBlockSize(null, 0, 10)).toBe(1);
    expect(nextBlockSize(60_000, 1, 10)).toBe(1);
    expect(nextBlockSize(1_000, 1, 10)).toBe(10);
    expect(nextBlockSize(1_000, 1, 0)).toBe(0);
  });

  it('the quantiles are nearest-rank: the p50 the lower middle of an even count, the p95 near the top', () => {
    expect(quantile([4, 1, 3, 2], 0.5)).toBe(2);
    expect(quantile([5], 0.95)).toBe(5);
    expect(quantile(Array.from({ length: 100 }, (_, i) => i + 1), 0.95)).toBe(95);
    expect(quantile([], 0.5)).toBeNull();
  });
});

describe("the bar list is M0-work.json's timingBars (no bar written twice): ids, budgets parsed from the rows' text", () => {
  const rows = readTimingBars();

  it('each row resolves to exactly one bar; a budget changed in the row changes the judged figure', () => {
    const r = resolveBars(rows);
    expect(r.map((x) => x.row)).toEqual(rows);
    const budgets = Object.fromEntries(r.map((x) => [x.id, x.figures.map((f) => f.budget)]));
    expect(budgets).toEqual({
      insert: [8],
      splitFace: [12],
      corridorUnion: [3, 25],
      s11: [3],
      skeleton: [20, 20],
      streamKey: [0.1],
      digest: [5, 5, 150],
      matching: [2, 20, 2, 20],
      fusion: [100, 100],
      site: [50, 50],
      hydrology: [16, 16],
      tiers: [15, 15, 4, 12],
      'r12-4': [25, 25, 11, 11, 11, 10, 10, 10, 40, 17, 17, 20],
    });
    const edited = rows.map((x) => (x.bar.startsWith('insert') ? { ...x, bar: x.bar.replace('≤ 8 µs', '≤ 9.5 µs') } : x));
    expect(resolveBars(edited)[0].figures[0].budget).toBe(9.5);
  });

  it('a row no bar recognises, a row twice, a bar without its row, or a row that states no budget is refused before anything runs', () => {
    expect(() => resolveBars([...rows, { ...rows[0], bar: 'a new bar ≤ 1 ms' }])).toThrow(/recognised by no bar/);
    expect(() => resolveBars([...rows, rows[0]])).toThrow(/two timingBars rows are the bar insert/);
    expect(() => resolveBars(rows.slice(1))).toThrow(/no timingBars row for insert/);
    expect(() => resolveBars(rows.map((x, i) => (i === 0 ? { ...x, bar: 'insert + snap + attract + re-walk per growth proposal' } : x)))).toThrow(/states no per-proposal budget/);
    expect(BAR_DEFS).toHaveLength(rows.length);
  });

  it('the file read is the work file; the rows hold every field the record copies', () => {
    const raw = JSON.parse(readFileSync(WORK_PATH, 'utf8')) as { timingBars: unknown[] };
    expect(rows).toEqual(raw.timingBars);
  });
});
