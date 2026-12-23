// The per-stage work blocks in the fit's reader (session round S2, Q118): where a run of M0-c-06 or a group of M0-e-06
// carries `stageWork[stage][counter]` = { stage, unit, units, unitsTotal, perUnit, charged } (bench/src/fusion/report.ts and
// bench/src/site/report.ts `stageWorkOf`), its blocks are read from there — every stage, every counter — and the older
// `work` (one stage per counter) gives none, so no counter is read twice; where it is absent the older read stands, row for
// row. The rows' batch and hit counts never come from `stageWork`. A block whose stage is not its key, a unit departing
// from the table's row, a stage the run or the group does not have: each a FitError, its text pinned. The inputs are the
// frozen copies (support.ts summaries()) with `stageWork` planted: M0-c-06's committed summary carries none yet. The
// committed M0-e-06, which does, is read by live.test.ts.
import { describe, expect, it } from 'vitest';
import { C06_RUN_STAGES, FitError, fitWorkLimits, KERNEL_COUNTERS, STAGE_CHARGES, stageGroups, type HitRateRow, type SummaryId, type WorkLimitCoefficientReport, type WorkQuantiles } from '../../src/worklimits/index.js';
import { at, objAt, summaries, v2Table } from './support.js';

type Summaries = ReturnType<typeof summaries>;
type Block = { stage: string; unit: string; units: WorkQuantiles; unitsTotal: number; perUnit: WorkQuantiles; charged: number };

const KERNEL = [...KERNEL_COUNTERS];
/** The samples of a stage's planted blocks: another count at every stage (S5's above `work`'s 3 000 growth records). */
const SAMPLES: Readonly<Record<string, number>> = { S1: 2000, S3: 3000, S4: 1000, S5: 9000, S6: 1000, S8: 31000 };
const STAGES = Object.keys(SAMPLES);

/** A planted block's work per unit: another quantile set for every (stage, counter), its largest value far under any limit. */
function perUnitOf(stage: string, counter: string): WorkQuantiles {
  const k = (1 + STAGES.indexOf(stage)) / 64 + (STAGE_CHARGES.get(stage) ?? []).indexOf(counter) / 1024;
  return { n: SAMPLES[stage], p50: k, p99: k + 1 / 4096, p999: k + 2 / 4096, max: k + 3 / 4096 };
}

function unitsOf(stage: string): WorkQuantiles {
  const u = 100 * (1 + STAGES.indexOf(stage));
  return { n: SAMPLES[stage], p50: u, p99: u + 1, p999: u + 2, max: u + 3 };
}

/** A whole `stageWork`: every counter STAGE_CHARGES gives each of the stages. */
function stageWork(stages: readonly string[]): Record<string, Record<string, Block>> {
  const table = v2Table();
  return Object.fromEntries(
    stages.map((stage) => [
      stage,
      Object.fromEntries((STAGE_CHARGES.get(stage) ?? []).map((c) => [c, { stage, unit: table.law(c).unit, units: unitsOf(stage), unitsTotal: SAMPLES[stage] * unitsOf(stage).p50, perUnit: perUnitOf(stage, c), charged: SAMPLES[stage] }])),
    ]),
  );
}

const FUSION_STAGES = C06_RUN_STAGES.get('fusion') ?? [];
const SITE_STAGES = ['S1', 'S3', 'S4', 'S5', 'S6'];

/** The frozen summaries, M0-c-06's fusion run and M0-e-06's first group carrying `stageWork`; the other run and groups not. */
function planted(): Summaries {
  const s = summaries();
  objAt(s['M0-c-06'], 'runs/0')['stageWork'] = stageWork(FUSION_STAGES);
  objAt(s['M0-e-06'], 'groups/0')['stageWork'] = stageWork(SITE_STAGES);
  return s;
}

function fit(s: Summaries): WorkLimitCoefficientReport {
  return fitWorkLimits(v2Table(), s, '2026-10-27');
}

function rowsOf(r: WorkLimitCoefficientReport, summary: SummaryId, prefix: string): HitRateRow[] {
  return r.hitRate.rows.filter((x) => x.summary === summary && x.at.startsWith(prefix));
}

const HOLDERS: readonly [SummaryId, string, readonly string[]][] = [
  ['M0-c-06', 'runs/0', FUSION_STAGES],
  ['M0-e-06', 'groups/0', SITE_STAGES],
];

describe('a run or a group that carries stageWork is read from it (Q118)', () => {
  it.each(HOLDERS)('%s %s: every stage it names, every counter of the stage once, each block with its own quantiles; no row unbounded', (summary, path, stages) => {
    const s = planted();
    const groups = stageGroups(v2Table(), s).filter((g) => g.summary === summary && g.at.startsWith(`${path} `));
    expect(groups.map((g) => g.stage)).toEqual(stages);
    for (const g of groups) {
      expect(g.blocks.map((b) => b.counter).sort(), g.stage).toEqual([...(STAGE_CHARGES.get(g.stage) ?? [])].sort());
      for (const b of g.blocks) {
        const where = `${g.stage} ${b.counter}`;
        expect([b.summary, b.at, b.stage], where).toEqual([summary, g.at, g.stage]);
        expect(b.perUnit, where).toEqual(perUnitOf(g.stage, b.counter));
        expect(b.units, where).toEqual(unitsOf(g.stage));
      }
    }
    // route.nodes, one counter at several stages: a block at S3 and one at S4, never one for the other.
    const nodes = (stage: string): WorkQuantiles | undefined => groups.find((g) => g.stage === stage)?.blocks.find((b) => b.counter === 'route.nodes')?.perUnit;
    expect(nodes('S3')).toEqual({ n: 3000, p50: 2 / 64 + 5 / 1024, p99: 2 / 64 + 5 / 1024 + 1 / 4096, p999: 2 / 64 + 5 / 1024 + 2 / 4096, max: 2 / 64 + 5 / 1024 + 3 / 4096 });
    expect(nodes('S4')).toEqual({ n: 1000, p50: 3 / 64 + 5 / 1024, p99: 3 / 64 + 5 / 1024 + 1 / 4096, p999: 3 / 64 + 5 / 1024 + 2 / 4096, max: 3 / 64 + 5 / 1024 + 3 / 4096 });
    const rows = rowsOf(fit(s), summary, `${path} `);
    expect(rows.map((r) => [r.stage, r.unbounded, r.after, r.afterExact])).toEqual(stages.map((st) => [st, [], 0, true]));
  });

  it('the fit reads each block once: a counter’s sources are one per stage of the run or group that charges it, and the older blocks are not among them', () => {
    const r = fit(planted());
    const sources = (c: string, summary: SummaryId, path: string): [string, number, number][] =>
      (r.counters.find((f) => f.counter === c)?.sources ?? []).filter((b) => b.summary === summary && b.at.startsWith(`${path} `)).map((b) => [b.stage, b.n, b.p999]);
    for (const [summary, path, stages] of HOLDERS) {
      for (const c of new Set(stages.flatMap((st) => [...(STAGE_CHARGES.get(st) ?? [])]))) {
        const charging = stages.filter((st) => STAGE_CHARGES.get(st)?.includes(c));
        expect(sources(c, summary, path), `${summary} ${c}`).toEqual(charging.map((st) => [st, SAMPLES[st], perUnitOf(st, c).p999]));
      }
    }
    // A value of the older block alone, far over every other, moves nothing.
    const t = planted();
    for (const p of ['runs/0/work/cut.candidates/perUnit']) Object.assign(objAt(t['M0-c-06'], p), { p999: 1e6, max: 1e6 });
    for (const p of ['groups/0/work/route.nodes/perUnit', 'groups/0/work/field.cells/perUnit']) Object.assign(objAt(t['M0-e-06'], p), { p999: 1e6, max: 1e6 });
    expect(fit(t)).toEqual(r);
  });

  it('the batch and hit counts come from where they came: M0-e-06’s batches and E_WORK_LIMIT refusals, M0-c-06’s work batches and limitHits, null hits where nothing records them', () => {
    const s = planted();
    objAt(s['M0-c-06'], 'runs/0/work/cut.candidates')['limitHits'] = 2;
    objAt(s['M0-c-06'], 'runs/0/work/growth.proposals')['limitHits'] = 3;
    objAt(s['M0-e-06'], 'groups/0/stages/S3/refused')['E_WORK_LIMIT'] = 4;
    // M0-e-06's row states every stage's count. M0-c-06's `work` states S5's (3 000 growth records) and S8's; a stage it
    // states none at counts its blocks' largest sample (StageGroup.batches' law), as does S5, whose kernel batches are more.
    objAt(s['M0-e-06'], 'groups/0')['batches'] = Object.fromEntries(SITE_STAGES.map((st) => [st, { committed: 10_000, refused: 7, maxShare: 0 }]));
    const r = fit(s);
    expect(rowsOf(r, 'M0-c-06', 'runs/0 ').map((x) => [x.stage, x.batches, x.before])).toEqual([
      ['S1', 2000, null],
      ['S3', 3000, null],
      ['S4', 1000, null],
      ['S5', 9000, 3],
      ['S8', 31780, 2],
    ]);
    expect(rowsOf(r, 'M0-e-06', 'groups/0 ').map((x) => [x.stage, x.batches, x.before])).toEqual([
      ['S1', 10_007, 0],
      ['S3', 10_007, 4],
      ['S4', 10_007, 0],
      ['S5', 10_007, 0],
      ['S6', 10_007, 0],
    ]);
  });

  it('the fixed row’s block is dropped unread there too (C-0301 (3)); a charged counter stageWork lacks at a stage is unbounded there, whatever the older block holds', () => {
    const s = planted();
    objAt(s['M0-c-06'], 'runs/0/stageWork/S8')['warp.halvings'] = 'not a block';
    expect(fit(s)).toEqual(fit(planted()));
    delete objAt(s['M0-c-06'], 'runs/0/stageWork/S8')['cut.candidates'];
    const row = rowsOf(fit(s), 'M0-c-06', 'runs/0 ').find((x) => x.stage === 'S8');
    expect([row?.unbounded, row?.after]).toEqual([['cut.candidates'], null]);
  });

  // The older `work` still names the counters at that stage, with a lawful block each: a reader that turned to it for what
  // `stageWork` lacks would call the row bounded and hide a summary's gap (C-0446, C-0546 (1)).
  const CUT = ['cut.kernelCalls', 'cut.recursionDepth', 'cut.candidates'];
  const S6 = [...KERNEL, 'grower.turns', 'field.cells'];
  const lacks: [string, SummaryId, string, string, (stages: Record<string, unknown>) => void, string[], string[]][] = [
    ['M0-c-06: the stage missing', 'M0-c-06', 'runs/0', 'S8', (w) => delete w['S8'], CUT, CUT],
    ['M0-c-06: the stage named without a counter', 'M0-c-06', 'runs/0', 'S8', (w) => (w['S8'] = {}), CUT, CUT],
    ['M0-e-06: the stage missing', 'M0-e-06', 'groups/0', 'S6', (w) => delete w['S6'], S6, ['grower.turns', 'field.cells']],
    ['M0-e-06: the stage named without a counter', 'M0-e-06', 'groups/0', 'S6', (w) => (w['S6'] = {}), S6, ['grower.turns', 'field.cells']],
    ['M0-e-06: one counter missing at the stage', 'M0-e-06', 'groups/0', 'S6', (w) => delete objAt(w, 'S6')['field.cells'], ['field.cells'], ['field.cells']],
  ];
  it.each(lacks)('what stageWork lacks is unbounded, never taken from the older work — %s', (_what, summary, path, stage, wreck, missing, older) => {
    const s = planted();
    const whole = rowsOf(fit(s), summary, `${path} `);
    for (const c of older) expect([at(s[summary], `${path}/work/${c}/stage`), at(s[summary], `${path}/work/${c}/perUnit/n`)], c).toEqual([stage, expect.any(Number)]);
    wreck(objAt(s[summary], `${path}/stageWork`));
    const rows = rowsOf(fit(s), summary, `${path} `);
    expect(rows.map((r) => r.stage)).toEqual(whole.map((r) => r.stage));
    for (const r of rows) expect([r.unbounded, r.after], r.stage).toEqual(r.stage === stage ? [missing, null] : [[], 0]);
  });
});

describe('a run or a group without stageWork is read as before, row for row', () => {
  it('the planted summaries with stageWork taken out give exactly the frozen summaries’ report; the run and the groups never planted keep their rows', () => {
    const plain = fit(summaries());
    const s = planted();
    delete objAt(s['M0-c-06'], 'runs/0')['stageWork'];
    delete objAt(s['M0-e-06'], 'groups/0')['stageWork'];
    expect(fit(s)).toEqual(plain);
    const mixed = fit(planted());
    const rest = (r: WorkLimitCoefficientReport): unknown[] => [...rowsOf(r, 'M0-c-06', 'runs/1 '), ...['groups/1 ', 'groups/2 ', 'groups/3 '].flatMap((p) => rowsOf(r, 'M0-e-06', p))].map((x) => [x.at, x.stage, x.batches, x.before, x.unbounded, x.counters.map((c) => [c.counter, c.n, c.p999, c.max])]);
    expect(rest(mixed)).toEqual(rest(plain));
    expect(rest(plain)).toHaveLength(6 + 15);
  });

  it('those rows, by hand: the fusion run’s five and the first group’s five', () => {
    const r = fit(summaries());
    const line = (x: HitRateRow): unknown[] => [x.stage, x.batches, x.before, x.unbounded, x.after, x.counters.map((c) => [c.counter, c.n])];
    expect(rowsOf(r, 'M0-c-06', 'runs/0 ').map(line)).toEqual([
      ['S1', null, null, [...KERNEL, 'hydro.cells'], null, []],
      ['S3', null, null, [...KERNEL, 'route.nodes'], null, []],
      ['S4', null, null, [...KERNEL, 'route.nodes'], null, []],
      ['S5', 3000, 0, [...KERNEL, 'route.nodes'], null, [['growth.candidates', 3000], ['growth.proposals', 3000]]],
      ['S8', 31780, 0, [], 0, [['cut.candidates', 31780], ['cut.kernelCalls', 31780], ['cut.recursionDepth', 31780]]],
    ]);
    const n = (c: string): number => at(summaries()['M0-e-06'], `groups/0/work/${c}/perUnit/n`) as number;
    expect(rowsOf(r, 'M0-e-06', 'groups/0 ').map(line)).toEqual([
      ['S1', 400, 0, KERNEL, null, [['hydro.cells', n('hydro.cells')]]],
      ['S3', 535, 0, [...KERNEL, 'route.nodes'], null, []],
      ['S4', 167, 0, KERNEL, null, [['route.nodes', 50]]],
      ['S5', 1291, 0, [...KERNEL, 'growth.proposals', 'growth.candidates', 'route.nodes'], null, []],
      ['S6', at(summaries()['M0-e-06'], 'groups/0/batches/S6/committed'), 0, KERNEL, null, [['field.cells', n('field.cells')], ['grower.turns', n('grower.turns')]]],
    ]);
  });
});

describe('a stageWork the fit cannot read is refused by name', () => {
  const C = 'M0-c-06';
  const E = 'M0-e-06';
  const cases: [string, (s: Summaries) => void, string][] = [
    ['c-06: a block whose stage is not its key', (s) => (objAt(s[C], 'runs/0/stageWork/S3/route.nodes')['stage'] = 'S4'), "M0-c-06/runs/0/stageWork/S3/route.nodes/stage: the block names stage 'S4', its key is 'S3'"],
    ['e-06: a block whose stage is not its key', (s) => (objAt(s[E], 'groups/0/stageWork/S5/insert.points')['stage'] = 'S6'), "M0-e-06/groups/0/stageWork/S5/insert.points/stage: the block names stage 'S6', its key is 'S5'"],
    ['a block that names no stage', (s) => delete objAt(s[C], 'runs/0/stageWork/S1/hydro.cells')['stage'], 'M0-c-06/runs/0/stageWork/S1/hydro.cells/stage: not a name'],
    ['c-06: a counter with another unit', (s) => (objAt(s[C], 'runs/0/stageWork/S4/route.nodes')['unit'] = 'vertices'), "M0-c-06/runs/0/stageWork/S4/route.nodes: unit 'vertices' departs from the row's 'latticeNodes'"],
    ['e-06: a counter with another unit', (s) => (objAt(s[E], 'groups/0/stageWork/S6/tx.facesWalked')['unit'] = 'vertices'), "M0-e-06/groups/0/stageWork/S6/tx.facesWalked: unit 'vertices' departs from the row's 'faces'"],
    ['a log2 form departing from the row', (s) => (objAt(s[C], 'runs/0/stageWork/S8/cut.recursionDepth')['log2'] = false), "M0-c-06/runs/0/stageWork/S8/cut.recursionDepth: log2 false departs from the row's true"],
    ['c-06: a stage the run does not drive (the fusion run has no S6)', (s) => (objAt(s[C], 'runs/0/stageWork')['S6'] = stageWork(['S6'])['S6']), 'M0-c-06/runs/0/stageWork/S6: the fusion run carries work blocks at S6, which C06_RUN_STAGES does not give it'],
    ['c-06: such a stage without a counter', (s) => (objAt(s[C], 'runs/0/stageWork')['S6'] = {}), 'M0-c-06/runs/0/stageWork/S6: the fusion run carries work blocks at S6, which C06_RUN_STAGES does not give it'],
    ['e-06: a stage the group’s stage table lacks', (s) => (objAt(s[E], 'groups/0/stageWork')['S8'] = stageWork(['S8'])['S8']), 'M0-e-06/groups/0/stages/S8: not an object'],
    ['e-06: such a stage without a counter', (s) => (objAt(s[E], 'groups/0/stageWork')['S8'] = {}), 'M0-e-06/groups/0/stages/S8: not an object'],
    ['quantiles out of order', (s) => (objAt(s[E], 'groups/0/stageWork/S3/route.nodes/perUnit')['max'] = 0), 'M0-e-06/groups/0/stageWork/S3/route.nodes/perUnit: the quantiles are not in order (p50 ≤ p99 ≤ p999 ≤ max)'],
    ['units that are no quantiles', (s) => delete objAt(s[C], 'runs/0/stageWork/S3/route.nodes')['units'], 'M0-c-06/runs/0/stageWork/S3/route.nodes/units: not an object'],
    ['a counter without a row (C-0021)', (s) => (objAt(s[C], 'runs/0/stageWork/S3')['plan.pieces'] = {}), "M0-c-06/runs/0/stageWork/S3/plan.pieces: counter 'plan.pieces' has no row in workLimits.json — a new row in M0-f-03a's form and an amendment of M0-work.json's counter list come first (C-0021)"],
    ['c-06: stageWork that is no object (never read as absent)', (s) => (objAt(s[C], 'runs/0')['stageWork'] = null), 'M0-c-06/runs/0/stageWork: not an object'],
    ['e-06: a stage row that is no object', (s) => (objAt(s[E], 'groups/0/stageWork')['S4'] = []), 'M0-e-06/groups/0/stageWork/S4: not an object'],
  ];
  it.each(cases)('%s', (_what, wreck, text) => {
    const s = planted();
    expect(() => fit(s), 'control').not.toThrow();
    wreck(s);
    let e: unknown = null;
    try {
      fit(s);
    } catch (x) {
      e = x;
    }
    expect(e).toBeInstanceOf(FitError);
    expect((e as Error).message).toBe(text);
  });
});
