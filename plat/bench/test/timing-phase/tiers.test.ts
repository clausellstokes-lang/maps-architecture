// M0-t-00's tier tests over a FIXTURE manifest with planted unit durations and a planted drift (C-0097, C-0103, C-0105,
// C-0121; C-0088): the PR tier's record holds the batched figure — every batch ≤ 60 s or flagged long-batch, each with
// two calibrate scores within 5 % or flagged throttled after two re-runs — and the whole-run figure with its two scores;
// the detector's 30 s samples are in every run; a pending job is listed with its reason, in no batch, and the gating sum
// excludes it and says so; no record invokes bench:timing-phase inside a tier. Nothing is spawned (the spied-runner test
// proves it with a logging 'fixture' executable first on PATH; note 1 of the first check). Hardening round S3: the
// nightly and the milestone are never run, their figures come from planted receipts (receipts.test.ts holds the reader
// and the arithmetic); the tiers bar follows its gating figure alone; and the REAL tier:pr manifest is planned inside a
// bundle of the phase's own recipe run by plain node, with a planted executor (Q262: four of its jobs could not load).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { NO_REFERENCE_SCORE, writeReferenceScore } from '../../src/host/index.js';
import { reportProblems } from '../../src/tier-jobs/cli.js';
import { manifest } from '../../src/tier-jobs/index.js';
import { manifestProblems, runTier, type RunTierOptions } from '../../src/tiers/runner.js';
import type { TierManifest, TierName, TierReport } from '../../src/tiers/types.js';
import { IDLE_MS } from '../../src/timing/harness.js';
import { SAMPLE_EVERY_MS } from '../../src/timing/sampler.js';
import { buildPhaseBundle } from '../../src/timing-phase/bundle.js';
import { PLAT_ROOT, runPhase, timeTiers, timingPhase, type PhaseContext, type TierContext, type TierRecord, type TimingsRecord } from '../../src/timing-phase/index.js';
import { fixtureContext, fixtureManifest, fixtureReceipts, HOST, job, piece, receiptsFile, removeScratch, row, scoreCopy, scratch, section, sha256, sleeper, tierSeams, watcher } from './fixtures.js';

afterAll(() => removeScratch());

/** A planted reference score of 200 ms, written through the writer. */
function scoreFile(): string {
  const path = scoreCopy(scratch());
  writeReferenceScore({ scores: [200, 200], calibrateVersion: 1, host: HOST, stamp: { readings: 'measured', reasons: [NO_REFERENCE_SCORE] } }, { writtenBy: 'test', path });
  return path;
}

async function tiersWith(drift?: (unit: string, n: number) => number | null, extra: Parameters<typeof tierSeams>[1] = [], watchLog: string[] = [], sleeps: number[] = []): Promise<{ records: TierRecord[]; units: string[] }> {
  const s = tierSeams(drift, extra);
  const c: TierContext = { root: s.tiers.root as string, out: scratch(), ...s.tiers, sleep: sleeper(sleeps), watch: watcher(watchLog), referenceScorePath: scoreFile(), receiptsPath: await fixtureReceipts() };
  const records = await timeTiers(c);
  return { records, units: s.calls.map((u) => u.name) };
}

const byTier = (rs: TierRecord[], t: TierName): TierRecord => {
  const r = rs.find((x) => x.tier === t);
  if (r === undefined) throw new Error(`no ${t}`);
  return r;
};

describe("the PR tier (C-0097 (1)): the batched gating figure and one whole run, over the fixture manifest's planted durations", () => {
  it('every batch ≤ 60 s or flagged long-batch; two calibrate scores within 5 % or flagged throttled after two re-runs; the sums with the CPU beside', async () => {
    const { records, units } = await tiersWith((u) => (u === 'drifty-unit' ? 110 : null));
    const pr = byTier(records, 'pr');
    expect(pr.projected).toBe(false);
    expect(pr.runs.map((r) => r.mode)).toEqual(['batched', 'whole']);
    const b = pr.runs[0];
    expect(b.batches.map((x) => `${x.job}/${x.unit}`)).toEqual(['lint/kernel', 'lint/model', 'long/long-unit', 'drifty/drifty-unit']);
    for (const x of b.batches) {
      const long = x.wallMs > 60_000;
      expect(x.flags.includes('long-batch'), x.unit).toBe(long);
      const drifted = x.calibration.drift > 0.05;
      expect(x.flags.includes('throttled'), x.unit).toBe(drifted);
      expect(x.calibration.attempts, x.unit).toBe(drifted ? 3 : 1);
      expect(typeof x.calibration.before).toBe('number');
      expect(typeof x.calibration.after).toBe('number');
    }
    expect(b.batches.find((x) => x.unit === 'long-unit')).toMatchObject({ wallMs: 75_000, flags: ['long-batch'] });
    expect(b.batches.find((x) => x.unit === 'drifty-unit')).toMatchObject({ flags: ['throttled'], calibration: { before: 100, after: 110, attempts: 3 } });
    expect(b.batchChecks).toEqual({ longUnflagged: 0, driftUnflagged: 0, longBatches: 1, throttledBatches: 1 });
    expect(units.filter((u) => u === 'drifty-unit')).toHaveLength(3 + 1); // three batched attempts, one whole run
    expect(b.budget).toMatchObject({ figureMs: 115_000, basis: 'wall-clock', ms: 900_000, cores: 8 });
    expect(b.wallMs).toBe(115_000);
    expect(b.cpuMs).toBe(175_000);
    // the whole run: reported with its two scores (a drift is reported, never repeated: the PR tier gates on its batches)
    const w = pr.runs[1];
    expect(w.calibration).toMatchObject({ before: 100, after: 110 });
    expect(w.calibration?.drift).toBeCloseTo(0.1, 12);
    expect(w.wallMs).toBe(115_000);
    expect(pr.runs).toHaveLength(2);
    expect(pr.throttled).toBe(false);
  });

  it('a pending job (after-M-1 with its reviewer) is listed with its reason, in no batch, never run; the gating sum excludes it and says so (C-0121)', async () => {
    const { records, units } = await tiersWith();
    const pr = byTier(records, 'pr');
    expect(pr.pending).toHaveLength(1);
    expect(pr.pending[0]).toMatchObject({ name: 'deny-list scan', file: 'packages/testkit/baselines/denylist.json', reason: 'packages/testkit/baselines/denylist.json absent (C-0069)' });
    expect(units).not.toContain('scan');
    for (const r of pr.runs) expect(r.batches.some((x) => x.job === 'deny-list scan')).toBe(false);
    expect(pr.covers).toBe('the sum over the 3 built job(s); pending, never run or timed: deny-list scan (after-M-1: denylist.json)');
    expect(pr.runs[0].budget.figureMs).toBe(115_000);
  });

  it('with the list present and its review pending, the job stays listed pending with the reviewer named', async () => {
    const s = tierSeams();
    const { writeFileSync, mkdirSync } = await import('node:fs');
    mkdirSync(`${s.tiers.root as string}/packages/testkit/baselines`, { recursive: true });
    writeFileSync(`${s.tiers.root as string}/packages/testkit/baselines/denylist.json`, '{}\n');
    const recs = await timeTiers({ root: s.tiers.root as string, out: scratch(), ...s.tiers, sleep: sleeper(), watch: watcher() }, ['pr']);
    expect(recs[0].pending[0]).toMatchObject({ status: 'after-M-1: denylist.json (review pending: M0-k-07)', reviewPending: ['M0-k-07'] });
    expect(s.calls.map((u) => u.name)).not.toContain('scan');
  });
});

describe('the projected tiers (hardening round S3; C-0097 (2) superseded): figured from receipts, never run', () => {
  it('no run, no batch and no idle: the runner is asked for tier:pr only, and each projected record carries its projection', async () => {
    const sleeps: number[] = [];
    const { records, units } = await tiersWith(undefined, [], [], sleeps);
    for (const t of ['nightly', 'milestone'] as const) {
      const r = byTier(records, t);
      expect(r).toMatchObject({ projected: true, runs: [], throttled: false, cores: 16, timingPhaseInside: false, refusedJobs: [], covers: 'the sum over the 1 built job(s)', pending: [], notBuilt: [] });
      expect(r.projection).toMatchObject({ from: 'projected from receipts', state: 'whole', reason: null });
      expect(r.reports).toBeUndefined();
    }
    expect(units).not.toContain('a');
    expect(units).not.toContain('b');
    expect(sleeps).toEqual([IDLE_MS]); // tier:pr's one whole run
    expect(byTier(records, 'pr').projection).toBeUndefined();
  });

  it('a nested unit in a projected manifest is refused and named: the tier unmeasured, whatever its receipts say', async () => {
    const s = tierSeams();
    const bad = job('sneaky', ['timing'], { units: () => [{ name: 'timing', argv: ['corepack', 'pnpm', 'bench:timing-phase'] }] });
    const withBad = (tier: TierName): TierManifest => fixtureManifest(tier, tier === 'nightly' ? [bad] : []);
    const nightly = await section(withBad('nightly'), [row('nightly work', ['a', 1, [piece()]], ['b', 1, [piece()]]), row('sneaky', ['timing', 1, [piece()]])]);
    const recs = await timeTiers({ ...s.tiers, root: s.tiers.root as string, out: scratch(), manifest: withBad, receiptsPath: receiptsFile({ nightly }), referenceScorePath: scoreFile(), sleep: sleeper(), watch: watcher() }, ['nightly']);
    expect(recs[0]).toMatchObject({ timingPhaseInside: true, refusedJobs: ['sneaky'], runs: [] });
    expect(recs[0].projection).toMatchObject({ state: 'unmeasured', figureMs: null, reason: 'refused: job "sneaky" would run a tier or the timing phase inside a tier (C-0088)' });
    expect(s.calls).toEqual([]);
  });

  it('a pending job and one not built are listed as tier:pr lists its own, and need no row', async () => {
    const s = tierSeams();
    const extra = [job('parity', ['p'], { inputs: ['absent.json'], item: 'M0-k-05' }), job('later', ['l'], { stagedTo: 'M1' })];
    const m = (tier: TierName): TierManifest => fixtureManifest(tier, extra);
    const nightly = await section(m('nightly'), [row('nightly work', ['a', 1, [piece()]], ['b', 1, [piece()]])]);
    const [r] = await timeTiers({ ...s.tiers, root: s.tiers.root as string, out: scratch(), manifest: m, receiptsPath: receiptsFile({ nightly }), referenceScorePath: scoreFile(), sleep: sleeper(), watch: watcher() }, ['nightly']);
    expect(r.projection?.state).toBe('whole');
    expect(r.pending).toMatchObject([{ name: 'parity', item: 'M0-k-05', file: 'absent.json', reason: 'absent.json absent (C-0069)' }]);
    expect(r.notBuilt).toEqual([{ name: 'later', status: 'not-built: M1' }]);
    expect(r.covers).toBe('the sum over the 1 built job(s); pending, never run or timed: parity (after-M-1: absent.json); not built: later (not-built: M1)');
  });
});

describe("the detector's 30 s samples in every record (C-0103)", () => {
  it('every run of every tier carries its samples, its sampler started at 30 s and stopped', async () => {
    const log: string[] = [];
    const { records } = await tiersWith(undefined, [], log);
    const runs = records.flatMap((r) => r.runs);
    expect(runs).toHaveLength(2); // tier:pr's two; the projected tiers have none
    for (const r of runs) {
      expect(r.sampleEveryMs).toBe(30_000);
      expect(r.samples).toHaveLength(2);
      expect(r.samples[0]).toMatchObject({ authority: 'authoritative', reasons: [], power: 'ac', processes: 1 });
    }
    expect(SAMPLE_EVERY_MS).toBe(30_000);
    expect(log).toEqual(Array.from({ length: 2 }, () => ['start 30000', 'stop']).flat());
  });

  it("a tier job's own processes (the runs' children) are the phase's own in its samples", async () => {
    const s = tierSeams();
    const { machine } = await import('./fixtures.js');
    const child = { pid: 4_100_000, ppid: process.pid, pcpu: 80, comm: 'node' };
    const stranger = { pid: 4_200_000, ppid: 1, pcpu: 0, comm: 'node' };
    const recs = await timeTiers({ root: s.tiers.root as string, out: scratch(), ...s.tiers, sleep: sleeper(), watch: watcher([], [machine([child, stranger])]), referenceScorePath: scoreCopy(scratch()) }, ['pr']);
    const reasons = recs[0].runs[0].samples[0].reasons;
    expect(reasons).toContain('process: node (node, pid 4200000)');
    expect(reasons.some((r) => r.includes('4100000'))).toBe(false);
  });
});

describe('no record invokes bench:timing-phase inside a tier (C-0088, C-0097)', () => {
  it('the fixture tiers: none; a planted job calling it is refused by the runner and named', async () => {
    const clean = await tiersWith();
    for (const r of clean.records) {
      expect(r.timingPhaseInside).toBe(false);
      expect(r.refusedJobs).toEqual([]);
    }
    const bad = job('sneaky', ['timing'], { units: () => [{ name: 'timing', argv: ['corepack', 'pnpm', 'bench:timing-phase'] }] });
    const { records, units } = await tiersWith(undefined, [bad]);
    const pr = byTier(records, 'pr');
    expect(pr.timingPhaseInside).toBe(true);
    expect(pr.refusedJobs).toEqual(['sneaky']);
    expect(units).not.toContain('timing');
  });

  it("M0's real manifests hold no job that runs a tier or the timing phase (read, never run)", () => {
    for (const t of ['pr', 'nightly', 'milestone'] as const) {
      const m: TierManifest = manifest(t, PLAT_ROOT);
      expect(manifestProblems(m).filter((p) => /C-0088/.test(p))).toEqual([]);
      expect(m.jobs.filter((j) => j.source.startsWith('bench/src/timing-phase/'))).toEqual([]);
    }
  });
});

describe('the script passes the runner none of its own readings: the 30 s idle, the 60 s cap, the re-runs and the sampling stay the protocol\'s', () => {
  it('a spied runner sees tier:pr only, and only the mode, the tree, the output, the executor, the probe and the log; the whole run waits 30 s first; nothing is spawned', async () => {
    const s = tierSeams();
    const seen: Partial<RunTierOptions>[] = [];
    const tiers: TierName[] = [];
    const planted = s.tiers.options as Partial<RunTierOptions>;
    // the planted options spread LAST, so the planted executor runs and the real spawnExecutor (which runOnce wraps
    // when the script passes no options) never does (note 1)
    const spy = (m: TierManifest, opts: RunTierOptions): Promise<TierReport> => {
      seen.push(opts);
      tiers.push(m.tier);
      return runTier(m, { ...opts, ...planted });
    };
    // a logging 'fixture' executable first on PATH: a spawn of a fixture unit would run it and leave its marker
    const bin = scratch();
    const marker = join(bin, 'fixture-ran.log');
    writeFileSync(join(bin, 'fixture'), `#!/bin/sh\necho "$@" >> '${marker}'\n`, { mode: 0o755 });
    const path = process.env['PATH'];
    process.env['PATH'] = `${bin}:${path ?? ''}`;
    const sleeps: number[] = [];
    try {
      await timeTiers({ root: s.tiers.root as string, out: scratch(), manifest: s.tiers.manifest, runTier: spy, sleep: sleeper(sleeps), watch: watcher(), referenceScorePath: scoreFile(), receiptsPath: await fixtureReceipts() });
    } finally {
      process.env['PATH'] = path;
    }
    expect(tiers).toEqual(['pr', 'pr']);
    expect(seen.map((o) => o.mode)).toEqual(['batched', 'whole']);
    for (const o of seen) expect(Object.keys(o).sort()).toEqual(['exec', 'log', 'mode', 'out', 'probe', 'root']);
    expect(sleeps).toEqual([IDLE_MS]);
    expect(existsSync(marker), 'a fixture unit was spawned').toBe(false);
    expect(s.calls.map((u) => u.name)).toEqual(['kernel', 'model', 'long-unit', 'drifty-unit', 'kernel', 'model', 'long-unit', 'drifty-unit']);
  });
});

/** A fixture context whose runner gives tier:pr's batched run a gating budget with this verdict (as a real run's would). */
function gatingContext(verdict: 'over budget' | 'pass', extra: Partial<NonNullable<PhaseContext['tiers']>> = {}, change: (r: TierReport) => TierReport = (r) => r): ReturnType<typeof fixtureContext> {
  const c = fixtureContext();
  const spy = async (m: TierManifest, opts: RunTierOptions): Promise<TierReport> => {
    const r = await runTier(m, { ...opts, ...(c.tiers?.options ?? {}) });
    return change(m.tier === 'pr' && opts.mode === 'batched' ? { ...r, budget: { ...r.budget, gating: true, verdict } } : r);
  };
  return { ...c, tiers: { ...c.tiers, runTier: spy, ...extra } };
}

describe("the tiers bar in the script's record: it follows its gating figure alone (S3)", () => {
  it("a gating PR figure takes the runner's verdict (its 10 % rule): over budget is a miss, else a pass; the projected tiers are reported", async () => {
    for (const verdict of ['over budget', 'pass'] as const) {
      const o = await timingPhase(['--only', 'tiers'], gatingContext(verdict, { receiptsPath: await fixtureReceipts() }));
      if (o.kind !== 'ran') throw new Error(o.kind);
      const t = o.bars[0];
      expect(t.figures[0].verdict).toBe(verdict === 'pass' ? 'pass' : 'miss');
      expect(t.figures[0].value).toBeCloseTo(114_427.86 / 60_000, 4);
      expect(t.verdict).toBe(verdict === 'pass' ? 'pass' : 'miss');
      expect(t.fallback).toBe(verdict === 'pass' ? null : "§13.8's fallback: B-CITY-lite 25 seeds (the spike runs at M0) and random fuzz 5 × 10³ per primitive, the constructive set never cut");
      expect(t.ladder).toBeNull();
      expect(o.code).toBe(verdict === 'pass' ? 0 : 1);
    }
  });

  it('tier:pr passing with no section at all: the bar passes, exit 0; both projected figures unmeasured, each printed by name with its reason', async () => {
    const c = gatingContext('pass', { receiptsPath: receiptsFile({}) });
    expect(await runPhase([], c)).toBe(0);
    const r = JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord;
    const t = r.bars.find((b) => b.id === 'tiers');
    expect(t?.verdict).toBe('pass');
    expect(r.verdict.unmeasured).toEqual([]);
    expect(t?.figures.map((f) => [f.name, f.verdict, f.why])).toEqual([
      ['PR batched sum (gating)', 'pass', undefined],
      ['PR whole run', 'reported', undefined],
      ['nightly (projected, CPU ÷ 16)', 'unmeasured', 'no section for tier:nightly'],
      ['milestone (projected, CPU ÷ 16)', 'unmeasured', 'no section for tier:milestone'],
    ]);
    expect(c.lines).toContain('timing-phase: tiers: nightly (projected, CPU ÷ 16): unmeasured — no section for tier:nightly');
    expect(c.lines).toContain('timing-phase: tiers: milestone (projected, CPU ÷ 16): unmeasured — no section for tier:milestone');
    // seen in the evening: the state of both sections printed before the first act
    const at = (start: string): number => c.lines.findIndex((l) => l.startsWith(start));
    expect(at('timing-phase: the receipts of tier:nightly: NOT USABLE, its figure will be unmeasured: no section for tier:nightly')).toBeGreaterThanOrEqual(0);
    expect(at('timing-phase: the receipts of tier:milestone: NOT USABLE')).toBeLessThan(at('timing-phase: reference score written'));
  });

  it('a lower bound is printed as one: `at least`, the range, the drift count, and each incomplete piece by its exit and what it is missing', async () => {
    const nightly = await section(fixtureManifest('nightly'), [row('nightly work', ['a', 1, [piece({ cpuMs: 57_600_000, calibrate: { before: 201, after: 201 } })]], ['b', 1, [piece({ cpuMs: 57_600_000, calibrate: { before: 201, after: 221.1 }, exit: 3, missing: ['chromium', 'webkit'] })]])]);
    const c = gatingContext('pass', { receiptsPath: receiptsFile({ nightly }) });
    expect(await runPhase([], c)).toBe(0);
    // 16 core-hours a piece, 1 h on 16 cores: ÷ 2 (201 over the first act's 100.5 ms) and ÷ 2.1, the second ÷ 2 … 2.2 in the range
    expect(c.lines.find((l) => l.startsWith('timing-phase: tiers: pass'))).toContain('nightly (projected, CPU ÷ 16) at least 0.9762 h (≤ 4)');
    expect(c.lines).toContain('timing-phase: tiers: tier:nightly projected from receipts: 2 piece(s) of 1 commit(s), 1 over 5 % drift, the range 0.9545 to 1.000 h; a lower bound, 1 piece(s) incomplete');
    expect(c.lines).toContain('timing-phase:   nightly work, b, the piece at 0: exit 3, missing chromium, webkit');
    expect(c.lines).toContain('timing-phase: the receipts of tier:nightly: 1 job(s) in 2 piece(s), 1 over 5 % drift, 1 incomplete, so its figure will be a lower bound; folded 2026-12-28T12:00:00.000Z');
  });

  it("a failed job of tier:pr leaves the gating figure and the bar unmeasured, exit 1, the job named", async () => {
    const fail = (r: TierReport): TierReport => ({ ...r, jobs: r.jobs.map((j) => (j.name === 'lint' ? { ...j, outcome: 'fail', reason: 'unit kernel exit 1' } : j)) });
    const c = gatingContext('pass', { receiptsPath: await fixtureReceipts() }, fail);
    expect(await runPhase([], c)).toBe(1);
    const t = (JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord).bars.find((b) => b.id === 'tiers');
    expect(t?.verdict).toBe('unmeasured');
    expect(t?.figures[0]).toMatchObject({ verdict: 'unmeasured', why: 'a job failed, so the tier is not timed: lint: unit kernel exit 1' });
  });

  it('the bar carries the three tier records; built readings never gate (C-0047): the PR figure is unmeasured as a verdict, saying why; the projected ones stand on their receipts', async () => {
    const c = fixtureContext();
    const o = await timingPhase([], { ...c, tiers: { ...c.tiers, receiptsPath: await fixtureReceipts() } });
    if (o.kind !== 'ran') throw new Error(o.kind);
    const t = o.bars.find((b) => b.id === 'tiers');
    expect(t?.tiers?.map((x) => x.tier)).toEqual(['pr', 'nightly', 'milestone']);
    expect(t?.figures[0]).toMatchObject({ verdict: 'unmeasured', budget: 15, unit: 'min' });
    expect(t?.figures[0].why).toMatch(/^measured 1\.91 min, not gating: 114\.4 s normalised \(wall-clock\) against 900 s on 8 cores \+ 10 % — not gating \(built readings, C-0047\)$/);
    // two pieces of 1 000 ms, each scored 200 ms against the 100.5 ms the first act wrote, on 16 cores
    expect(t?.figures[2]).toMatchObject({ verdict: 'reported', unit: 'h', budget: 4, n: 2, exceeds: false });
    expect(t?.figures[2].value).toBeCloseTo((2 * 1_000 * 100.5) / 200 / 16 / 3_600_000, 15);
    expect(t?.verdict).toBe('unmeasured');
  });
});

describe("tier:pr's two reports are kept whole for the session (S3)", () => {
  it('pr-batched.json and pr-whole.json under PLAT_BENCH_OUT/timing-phase/tiers/, both in the record with their sha256, named by the last printed lines; an over-long report is not cut', async () => {
    const long = 'x'.repeat(400_000);
    const c = gatingContext('pass', { receiptsPath: await fixtureReceipts() }, (r) => ({ ...r, reasons: [...r.reasons, long] }));
    expect(await runPhase(['--only', 'tiers'], c)).toBe(0);
    const reports = (JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord).rerun[0].bars[0].tiers?.[0].reports ?? [];
    const dir = join(c.out, 'timing-phase', 'tiers');
    expect(reports.map((r) => [r.mode, r.file])).toEqual([
      ['batched', join(dir, 'pr-batched.json')],
      ['whole', join(dir, 'pr-whole.json')],
    ]);
    for (const r of reports) {
      expect(r.sha256).toBe(sha256(r.file));
      expect((JSON.parse(readFileSync(r.file, 'utf8')) as TierReport).reasons).toContain(long);
      expect((JSON.parse(readFileSync(r.file, 'utf8')) as TierReport).mode).toBe(r.mode);
    }
    expect(c.lines.slice(-2)).toEqual(reports.map((r) => `timing-phase: send this file with M0-timings.json: ${r.file} (sha256 ${r.sha256})`));
  });
});

describe('the REAL tier:pr manifest inside the measuring process (Q262): a bundle of the phase\'s own recipe, run by plain node, with a planted executor', () => {
  it('no job fails to load; every unit of every built job is asked for in both runs; reportProblems finds nothing wrong with pr-whole.json', async () => {
    const dir = scratch();
    const score = scoreFile();
    const answer = join(dir, 'answer.json');
    // the phase's own tiers.ts with its own default probe; only the executor and the readings are planted
    const entry = `import { writeFileSync } from 'node:fs';
import { PLAT_ROOT } from '../tiers/index.ts';
import { timeTiers } from './tiers.ts';
const asked = [];
const reading = () => ({ at: '2026-12-22T00:00:00.000Z', loadAverage: 0.2, power: 'ac', selfPid: process.pid, processes: [] });
const sampler = () => Promise.resolve({ stop: () => Promise.resolve([]) });
const host = ${JSON.stringify(HOST)};
const options = { exec: (u) => { asked.push(u.name); return Promise.resolve({ code: 0, wallMs: 10, cpuMs: 30 }); }, calibrate: () => 200, referenceScore: 200, machine: reading, sampler, host, idleMs: 0 };
const records = await timeTiers({ root: PLAT_ROOT, out: ${JSON.stringify(dir)}, options, sleep: () => Promise.resolve(), watch: sampler, referenceScorePath: ${JSON.stringify(score)} }, ['pr']);
writeFileSync(${JSON.stringify(answer)}, JSON.stringify({ asked, records }));
process.exit(0);
`;
    const b = await buildPhaseBundle(join(dir, 'bundle', 'real-pr.mjs'), entry);
    expect(b).toMatchObject({ errors: 0, keepNames: 0, debugFlagLeft: false });
    const r = spawnSync(process.execPath, [b.outfile], { cwd: dir, encoding: 'utf8', env: { ...process.env, PLAT_BENCH_OUT: dir } });
    expect(r.status, r.stderr).toBe(0);
    const { asked, records } = JSON.parse(readFileSync(answer, 'utf8')) as { asked: string[]; records: TierRecord[] };
    const m = manifest('pr', PLAT_ROOT);
    const whole = JSON.parse(readFileSync(join(dir, 'timing-phase', 'tiers', 'pr-whole.json'), 'utf8')) as TierReport;
    const built = whole.jobs.filter((j) => j.status === 'built');
    const units = (await Promise.all(m.jobs.filter((j) => built.some((x) => x.name === j.name)).map((j) => j.units(j.size?.n ?? null)))).flat().map((u) => u.name);
    expect(records[0].runs.map((x) => x.failed)).toEqual([[], []]);
    expect(built.map((j) => j.name)).toEqual(expect.arrayContaining(m.jobs.filter((j) => j.kind === 'harness' && j.inputs.length === 0).map((j) => j.name)));
    expect(asked).toEqual([...units, ...units]);
    expect(await reportProblems(whole, m)).toEqual([]);
    process.stdout.write(`tiers.test: the real tier:pr manifest inside the bundle: ${String(built.length)} built job(s), ${String(units.length)} unit(s) a run\n`);
  }, 300_000);
});
