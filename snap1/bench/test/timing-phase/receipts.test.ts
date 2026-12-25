// The projected tiers' receipts (M0-t-00 hardening round S3, the session's ruling D6): the reader and the arithmetic, on
// planted sections in the form the fold writes. The figure by hand, a job in several pieces, every unknown answered by
// its reason and never by a throw, a lower bound that never says `inside`, the drift counted and the range by hand; and
// what the tree's REAL projected manifests expect of a section. No tier and no job runs here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EDGE_FIXTURES } from '@plat/testkit';
import { afterAll, describe, expect, it } from 'vitest';
import { NO_REFERENCE_SCORE, writeReferenceScore } from '../../src/host/index.js';
import { manifestDigest } from '../../src/tier-jobs/cli.js';
import { EDGE_NIGHTLY_SEEDS, manifest } from '../../src/tier-jobs/index.js';
import type { Job, TierManifest } from '../../src/tiers/types.js';
import { foldBar, PLAT_ROOT, readTimingBars, resolveBars, timeTiers, type FigureRecord, type TierRecord } from '../../src/timing-phase/index.js';
import { expectedParts, type JobsReceipt, type ReceiptJob, type ReceiptPiece, type TierProjection } from '../../src/timing-phase/receipts.js';
import { readTierReceipts } from '../../src/timing-phase/tiers.js';
import { COMMIT, HOST, job, piece, receiptsFile, removeScratch, row, scoreCopy, scratch, section, sleeper, tree, watcher } from './fixtures.js';

afterAll(() => removeScratch());

const HOUR = 3_600_000;

/** A nightly manifest of the jobs given. */
const nightly = (...jobs: Job[]): TierManifest => ({ tier: 'nightly', budget: { ms: 4 * HOUR, cores: 16, projected: true }, jobs });
/** Two jobs of one unit each. */
const AB = nightly(job('A', ['a']), job('B', ['b']));

function score(value: number | null): string {
  const path = scoreCopy(scratch());
  if (value !== null) writeReferenceScore({ scores: [value, value], calibrateVersion: 1, host: HOST, stamp: { readings: 'measured', reasons: [NO_REFERENCE_SCORE] } }, { writtenBy: 'test', path });
  return path;
}

/** Times the nightly from the summary file at `path`: its record, and its figure as the bar folds it. */
async function figured(m: TierManifest, path: string, ref: number | null = 200): Promise<{ record: TierRecord; p: TierProjection; figure: FigureRecord }> {
  const root = tree({ 'scripts/ok.mjs': 'process.exit(0);\n' });
  const never = (): Promise<never> => Promise.reject(new Error('the runner was asked for a projected tier'));
  const [record] = await timeTiers({ root, out: scratch(), manifest: () => m, runTier: never, receiptsPath: path, referenceScorePath: score(ref), sleep: sleeper(), watch: watcher(), probe: never }, ['nightly']);
  if (record.projection === undefined) throw new Error('no projection');
  const rb = resolveBars(readTimingBars()).find((r) => r.id === 'tiers');
  if (rb === undefined) throw new Error('no tiers bar');
  const figure = foldBar(rb, new Map(), [record]).figures.find((f) => f.key === 'tiers:nightly');
  if (figure === undefined) throw new Error('no figure');
  return { record, p: record.projection, figure };
}

const withJobs = async (m: TierManifest, jobs: readonly ReceiptJob[], extra: Record<string, unknown> = {}, ref: number | null = 200): ReturnType<typeof figured> => figured(m, receiptsFile({ nightly: await section(m, jobs, extra) }), ref);

const calibrate = (before: number, after = before): Pick<ReceiptPiece, 'calibrate'> => ({ calibrate: { before, after } });

describe('the figure by hand: each piece ÷ its own normalisation, summed, ÷ 16 cores', () => {
  it('reference 200 ms; A 3 600 000 ms at 400 and 400, B 7 200 000 ms at 300 and 300: 412 500 ms = 0.1146 h (upside down it would be 0.3125 h)', async () => {
    const { p, figure } = await withJobs(AB, [row('A', ['a', 1, [piece({ cpuMs: 3_600_000, ...calibrate(400) })]]), row('B', ['b', 1, [piece({ cpuMs: 7_200_000, ...calibrate(300), commit: 'f'.repeat(40) })]])]);
    expect(p).toMatchObject({ from: 'projected from receipts', state: 'whole', reason: null, cores: 16, referenceScore: 200, driftOver: 0, incomplete: [] });
    expect(p.figureMs).toBeCloseTo(412_500, 6);
    expect(figure.value).toBeCloseTo(0.114_583_333, 8);
    expect(figure).toMatchObject({ verdict: 'reported', exceeds: false, n: 2, unit: 'h', budget: 4 });
    expect(figure.atLeast).toBeUndefined();
    // what stands beside it in the record: each job's share, the commits, the fold, the digest
    expect(p.jobs.map((j) => [j.name, j.pieces, j.cpuMs, Math.round(j.ms)])).toEqual([['A', 1, 3_600_000, 112_500], ['B', 1, 7_200_000, 300_000]]);
    expect(p.jobs.map((j) => j.share).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(p.jobs[0].share).toBeCloseTo(112_500 / 412_500, 12);
    expect(p.commits).toEqual([COMMIT, 'f'.repeat(40)].sort());
    expect(p).toMatchObject({ foldedAt: '2026-12-28T12:00:00.000Z', foldSha256: 'b'.repeat(64), manifestDigest: await manifestDigest(AB) });
    expect(p.sizesTaken).toEqual([{ job: 'A', part: 'a', size: 1 }, { job: 'B', part: 'b', size: 1 }]);
  });

  it('a job in two pieces with different scores, given out of order: each piece by its own (1 000 ms at 100 + 1 000 ms at 400 = 2 500 ms ÷ 16)', async () => {
    const m = nightly(job('A', ['a']));
    const { p, figure } = await withJobs(m, [row('A', ['a', 10, [piece({ first: 6, count: 4, ...calibrate(400) }), piece({ first: 0, count: 6, ...calibrate(100) })]])]);
    expect(p.figureMs).toBeCloseTo((2_000 + 500) / 16, 9);
    expect(figure.n).toBe(2);
    expect(p.state).toBe('whole');
  });

  it('a drift over 5 % voids nothing: the piece keeps its mean, its drift is recorded and counted, the range is every piece at its larger and at its smaller normalisation; exactly 5 % is not over', async () => {
    const { p, figure } = await withJobs(AB, [row('A', ['a', 1, [piece({ cpuMs: 16_000, ...calibrate(200, 240) })]]), row('B', ['b', 1, [piece({ cpuMs: 32_000, ...calibrate(210, 200) })]])]);
    expect(p.state).toBe('whole');
    expect(p.pieces.map((x) => x.drift)).toEqual([expect.closeTo(0.2, 12), expect.closeTo(0.05, 12)]);
    expect(p.driftOver).toBe(1);
    expect(p.figureMs).toBeCloseTo(1_000 / 1.1 + 2_000 / 1.025, 9);
    expect(p.range?.lowMs).toBeCloseTo(1_000 / 1.2 + 2_000 / 1.05, 9);
    expect(p.range?.highMs).toBeCloseTo(1_000 + 2_000, 9);
    expect(figure.range?.low).toBeCloseTo((1_000 / 1.2 + 2_000 / 1.05) / HOUR, 15);
    expect(figure.range?.high).toBeCloseTo(3_000 / HOUR, 15);
  });
});

describe('what is not known is said: the tier is unmeasured with its reason, and nothing throws', () => {
  /** The reason the nightly is unmeasured for; its figure must say the same. */
  const reasonOf = async (r: ReturnType<typeof figured>): Promise<string> => {
    const { p, figure } = await r;
    expect(p).toMatchObject({ state: 'unmeasured', figureMs: null, range: null });
    expect(figure).toMatchObject({ verdict: 'unmeasured', value: null, exceeds: null, why: p.reason });
    return p.reason ?? '';
  };
  const A = nightly(job('A', ['a']));
  const oneA = (...pieces: ReceiptPiece[]): ReceiptJob => row('A', ['a', pieces.length === 0 ? 1 : 10, pieces]);

  it('a file that is absent, a folder, broken, or holds anything but a summary', async () => {
    const dir = scratch();
    const file = (text: string): string => {
      const p = join(dir, 'x.json');
      writeFileSync(p, text);
      return p;
    };
    expect(await reasonOf(figured(A, join(dir, 'none.json')))).toBe(`${join(dir, 'none.json')} cannot be read (ENOENT)`);
    mkdirSync(join(dir, 'folder'));
    expect(await reasonOf(figured(A, join(dir, 'folder')))).toMatch(/cannot be read \(EISDIR\)$/);
    expect(await reasonOf(figured(A, file('{ "tiers": ')))).toMatch(/x\.json is not JSON$/);
    for (const text of ['null', '7', '[]', '"jobs"', '{}', '{"tiers":null}', '{"tiers":[]}', '{"tiers":{}}', '{"tiers":{"nightly":null}}']) {
      expect(await reasonOf(figured(A, file(text))), text).toBe('no section for tier:nightly');
    }
  });

  it('a section of another form: the runner\'s whole receipt of today, and a field of each level that is not the contract\'s', async () => {
    expect(await reasonOf(figured(A, receiptsFile({ nightly: { receipt: 'whole', jobs: [] } })))).toMatch(/^a section of another form \(receipt "whole", not a "jobs" section/);
    for (const s of [7, 'x', [], {}, { receipt: 'jobs' }]) expect(await reasonOf(figured(A, receiptsFile({ nightly: s }))), JSON.stringify(s)).toMatch(/^a section of another form/);
    for (const extra of [{ jobs: null }, { foldedAt: undefined }, { foldSha256: 3 }]) expect(await reasonOf(withJobs(A, [], extra)), JSON.stringify(extra)).toMatch(/^a section of another form/);
    for (const jobs of [[null], [{}], [{ name: 'A', item: 'M0-zz-01' }], [{ name: 'A', item: 'M0-zz-01', parts: [null] }], [{ name: 'A', item: 'M0-zz-01', parts: [{ part: 'a', size: 0, pieces: [] }] }]]) {
      expect(await reasonOf(withJobs(A, [], { jobs })), JSON.stringify(jobs)).toMatch(/^a section of another form/);
    }
    const bad: [Record<string, unknown>, RegExp][] = [
      [{ first: -1 }, /first is -1/],
      [{ count: 1.5 }, /count is 1\.5/],
      [{ exit: null }, /exit is null/],
      [{ missing: 'chromium' }, /missing is "chromium"/],
      [{ commit: '' }, /commit is ""/],
      [{ host: null }, /host is null/],
    ];
    for (const [f, re] of bad) {
      const r = await reasonOf(withJobs(A, [oneA({ ...piece({ count: 10 }), ...f } as ReceiptPiece)]));
      expect(r).toMatch(/^a section of another form: job "A", part "a", the piece at .* \(run "final-a"\): /);
      expect(r).toMatch(re);
    }
    expect(await reasonOf(withJobs(A, [{ ...row('A'), parts: [{ part: 'a', size: 1, pieces: [null as unknown as ReceiptPiece] }] }]))).toMatch(/^a section of another form: job "A", part "a", .*: it is null/);
  });

  it("a manifest digest that is not the current manifest's", async () => {
    expect(await reasonOf(withJobs(A, [oneA(piece({ count: 10 }))], { manifestDigest: 'c'.repeat(64) }))).toBe(`its manifest digest "${'c'.repeat(64)}" is not the current manifest's ${await manifestDigest(A)}`);
  });

  it('a job twice, a job the manifest does not have, a job not built here, a built job without a row, a part unknown, twice or missing', async () => {
    const good = oneA(piece({ count: 10 }));
    expect(await reasonOf(withJobs(A, [good, good]))).toBe('job "A" twice');
    expect(await reasonOf(withJobs(A, [good, row('Z', ['z', 1, [piece()]])]))).toBe('job "Z": the manifest has no such job');
    expect(await reasonOf(withJobs(nightly(job('A', ['a']), job('later', ['l'], { stagedTo: 'M1' })), [good, row('later', ['l', 1, [piece()]])]))).toBe('job "later": not a built job here, and the section lists the built jobs only');
    expect(await reasonOf(withJobs(AB, [good]))).toBe('job "B": built, and the section has no row for it');
    expect(await reasonOf(withJobs(A, [row('A', ['A', 1, [piece()]])]))).toBe('job "A": no part "A" (the parts: "a"); and 1 more');
    expect(await reasonOf(withJobs(A, [row('A', ['a', 1, [piece()]], ['a', 1, [piece()]])]))).toBe('job "A": the part "a" twice');
    expect(await reasonOf(withJobs(nightly(job('A', ['a', 'b'])), [row('A', ['a', 1, [piece()]])]))).toBe('job "A": the part "b" is missing');
  });

  it('a part whose pieces leave a gap or overlap, at the start, inside, at the end, or past its size', async () => {
    const at = (first: number, count: number): ReceiptPiece => piece({ first, count, run: `r${String(first)}` });
    expect(await reasonOf(withJobs(A, [oneA(at(2, 8))]))).toBe('job "A", part "a", the piece at 2 (run "r2"): a gap, nothing holds 0 … 1 of 10');
    expect(await reasonOf(withJobs(A, [oneA(at(0, 4), at(6, 4))]))).toBe('job "A", part "a", the piece at 6 (run "r6"): a gap, nothing holds 4 … 5 of 10');
    expect(await reasonOf(withJobs(A, [oneA(at(0, 9))]))).toBe('job "A", part "a": a gap, nothing holds 9 … 9 of 10');
    expect(await reasonOf(withJobs(A, [oneA(at(0, 6), at(5, 5))]))).toBe('job "A", part "a", the piece at 5 (run "r5"): an overlap, 5 … 5 is held twice');
    expect(await reasonOf(withJobs(A, [oneA(at(0, 11))]))).toBe('job "A", part "a", the piece at 0 (run "r0"): it ends at 11, past the part\'s size 10');
    expect(await reasonOf(withJobs(A, [row('A', ['a', 1, []])]))).toBe('job "A", part "a": a gap, nothing holds 0 … 0 of 1');
  });

  it('a piece without both scores, a score or a processor time that is no finite number above 0 (0 is not read, never free), a score by another calibrate version', async () => {
    const of = (extra: Record<string, unknown>): Promise<string> => reasonOf(withJobs(A, [oneA({ ...piece({ count: 10 }), ...extra } as ReceiptPiece)]));
    const at = 'job "A", part "a", the piece at 0 (run "final-a"): ';
    expect(await of({ calibrate: null })).toBe(`${at}without both calibrate scores (null)`);
    expect(await of({ calibrate: { before: 200 } })).toBe(`${at}without both calibrate scores ({"before":200})`);
    expect(await of({ calibrate: { before: 200, after: null } })).toBe(`${at}without both calibrate scores ({"before":200,"after":null})`);
    for (const after of [0, -1, '200']) expect(await of({ calibrate: { before: 200, after } })).toBe(`${at}a calibrate score is no finite number above 0 (${JSON.stringify({ before: 200, after })})`);
    for (const cpuMs of [0, -5, null, '9']) expect(await of({ cpuMs })).toBe(`${at}its processor time was not read (cpuMs ${JSON.stringify(cpuMs)}; 0 means not read, never free)`);
    expect(await of({ calibrateVersion: 2 })).toBe(`${at}scored by calibrate version 2, the reference score by 1`);
    expect(await of({ calibrateVersion: null })).toBe(`${at}scored by calibrate version null, the reference score by 1`);
  });

  it('no reference score: unmeasured, the section named all the same', async () => {
    const r = withJobs(A, [oneA(piece({ count: 10 }))], {}, null);
    expect(await reasonOf(r)).toBe('no reference score, so no normalisation (C-0075)');
    expect((await r).p.commits).toEqual([COMMIT]);
  });

  it('a job whose units cannot be listed', async () => {
    const m = nightly(job('A', [], { units: () => Promise.reject(new Error('no tsconfig')) }));
    expect(await reasonOf(withJobs(m, [row('A', ['a', 1, [piece()]])]))).toBe('job "A": its units cannot be listed: no tsconfig');
  });
});

describe('a lower bound: a piece that failed, was stopped or ran in part keeps the time that was read', () => {
  const m = nightly(job('A', ['a']));
  const budgetCpu = 4 * HOUR * 16; // the budget exactly, at normalisation 1

  it('a failed piece, a stopped one and one with legs missing are listed with exit and missing; `atLeast`, and `exceeds` null, never false', async () => {
    for (const [extra, missing] of [[{ exit: 1 }, []], [{ exit: 124 }, []], [{ exit: 3, missing: ['chromium', 'node-arm64'] }, ['chromium', 'node-arm64']], [{ exit: 0, missing: ['webkit'] }, ['webkit']]] as const) {
      const { p, figure } = await withJobs(m, [row('A', ['a', 2, [piece(), piece({ first: 1, ...extra })]])]);
      expect(p.state).toBe('partial');
      expect(p.figureMs).toBeCloseTo(2_000 / 16, 9);
      expect(p.incomplete).toEqual([{ job: 'A', part: 'a', first: 1, count: 1, run: 'final-a', exit: extra.exit, missing: [...missing] }]);
      expect(figure).toMatchObject({ atLeast: true, exceeds: null, verdict: 'reported', n: 2 });
    }
  });

  it('a bound already over the budget exceeds it; at the budget exactly nothing is known', async () => {
    const of = async (cpuMs: number): Promise<FigureRecord> => (await withJobs(m, [row('A', ['a', 1, [piece({ cpuMs, exit: 3, missing: ['webkit'] })]])])).figure;
    expect(await of(budgetCpu * 1.01)).toMatchObject({ atLeast: true, exceeds: true });
    expect(await of(budgetCpu)).toMatchObject({ atLeast: true, exceeds: null, factor: 1 });
  });
});

describe("what the tree's real projected manifests expect of a section", () => {
  it('every built job of tier:nightly and tier:milestone by its parts: B-FUZZ a primitive each at 10⁶, the spikes by their seeds, determinism, the edge suite and the ladder bench by the number their sources hold', async () => {
    const built = EDGE_FIXTURES.filter((f) => f.milestone === undefined).length;
    const probe = (): Promise<boolean> => Promise.resolve(true);
    for (const tier of ['nightly', 'milestone'] as const) {
      const r = await readTierReceipts({ root: PLAT_ROOT, out: scratch(), sleep: sleeper(), receiptsPath: receiptsFile({}) }, tier, probe);
      const parts = new Map(r.expected.built.map((b) => [b.name, b.parts]));
      const fuzz = parts.get('B-FUZZ (10⁶ per primitive)') ?? [];
      expect(fuzz.filter((p) => p.size === 1_000_000).length).toBe(fuzz.length - 1);
      expect(fuzz.filter((p) => p.size === null).map((p) => p.part)).toEqual(['constructive set']);
      const whole = (name: string): unknown => parts.get(name)?.map((p) => [p.part, p.size]);
      expect(whole('fusion spike (full seed set)')).toEqual([['fusion spike (full seed set)', 1_000]]);
      expect(whole('site spike (full seed set)')).toEqual([['site spike (full seed set)', 200]]);
      expect(whole('determinism spike')).toEqual([['determinism spike', 100]]);
      expect(whole('edge-suite (1 000 seeds)')).toEqual([['edge-suite (1 000 seeds)', built * EDGE_NIGHTLY_SEEDS]]);
      expect(whole('ladder-coverage bench')).toEqual([['ladder-coverage bench', 1]]);
      expect(whole('cross-host run')).toEqual([['kernel fixture, five legs, workers off and on', null]]);
      if (tier === 'milestone') expect(whole('F-CUT (10⁵ faces)')).toEqual([['F-CUT on 10⁵ random concave and holed faces', null]]);
      expect(r.refusedJobs).toEqual([]);
      expect(r.reading).toEqual({ ok: false, reason: `no section for tier:${tier}` });
    }
    expect(built * EDGE_NIGHTLY_SEEDS).toBeGreaterThanOrEqual(72_000); // the size the receipts' contract was written at
  });

  it('a size that is not the one stated is refused, naming what states it', async () => {
    const m = nightly(job('S', [], { size: { kind: 'seeds', n: 200 }, units: () => [{ name: 'seeds 1–10', argv: ['x'] }] }));
    const { p } = await withJobs(m, [row('S', ['S', 199, [piece({ count: 199 })]])]);
    expect(p.reason).toBe('job "S", part "S": size 199, and the manifest\'s size is 200');
    const f = expectedParts(job('F', [], { size: { kind: 'fuzz', n: 50 } }), [{ name: 'snap', argv: ['x', '--primitive', 'snap'] }, { name: 'constructive set', argv: ['x'] }]);
    expect(f.map((x) => x.size)).toEqual([50, null]);
  });

  it("the projected manifests' command lines hold no absolute path: the digest folded in a container is the owner's machine's", async () => {
    for (const tier of ['nightly', 'milestone'] as const) {
      for (const j of manifest(tier, PLAT_ROOT).jobs.filter((x) => x.stagedTo === undefined)) {
        for (const u of await j.units(j.size?.n ?? null)) for (const a of u.argv) expect(a.startsWith('/'), `${j.name}: ${a}`).toBe(false);
      }
    }
  });

  it('a section in the contract\'s form is typed as such', () => {
    const s: JobsReceipt = { receipt: 'jobs', manifestDigest: 'd', foldedAt: 't', foldSha256: 'f', jobs: [row('A', ['a', 1, [piece()]])] };
    expect(Object.keys(s.jobs[0].parts[0].pieces[0]).sort()).toEqual(['at', 'calibrate', 'calibrateVersion', 'commit', 'count', 'cpuMs', 'exit', 'first', 'host', 'logSha256', 'missing', 'run', 'wallMs']);
  });
});
