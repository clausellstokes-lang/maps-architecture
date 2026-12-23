// The tiers' budgets (M0-t-00; §13.8, §12.1; C-0027, C-0088, C-0097 (1), C-0103, C-0121), through M0-f-02a's runner —
// never a second copy of its batching, its 30 s idle or its drift re-run:
//   tier:pr        the GATING figure in the runner's batched mode (each declared unit a ≤ 60 s batch after 30 s idle,
//                  calibrate before and after within 5 %, a drifting batch re-run at most twice then `throttled`, a unit
//                  over 60 s `long-batch`, the batches' wall-clock summed with the CPU time beside it), then ONE whole run
//                  reported beside it (§13.8's literal figure). Each run's TierReport is written whole to
//                  $PLAT_BENCH_OUT/timing-phase/tiers/ (pr-batched.json, pr-whole.json), its sha256 in the record;
//   tier:nightly,  NEVER RUN HERE (hardening round S3, the session's ruling D6, which supersedes C-0097 (2)): each would
//   tier:milestone keep the owner's machine for days, and neither gates at M0 (C-0027). Their figures are projected from
//                  the receipts of their jobs in docs/build/summaries/M0-f-02b.json (receipts.ts), on tier.cores cores.
// A harness job's status is asked through the phase's own `probe` (Q262): this process is a bundle run by plain node,
// which cannot import a harness's source, so each index was asked once in a short child before the phase began.
// The detector samples every 30 s through every run (this script's own sampler beside the runner's, so every record
// holds its samples; the runs' child processes are the phase's own, C-0103), a job pending at T is listed with its
// reason and never run or timed (C-0121), and no tier runs the timing phase (C-0088: the runner refuses such a unit, and
// a projected manifest is held to the same rule here; the record says whether a manifest held one).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CALIBRATE_VERSION } from '../calibrate/index.js';
import { readReferenceScore, REFERENCE_SCORE_PATH } from '../host/index.js';
import { manifestDigest, SUMMARY_FILE } from '../tier-jobs/cli.js';
import { manifest as realManifest } from '../tier-jobs/index.js';
import { spawnExecutor } from '../tiers/exec.js';
import { nestedTierCall, runTier as realRunTier, type RunTierOptions } from '../tiers/runner.js';
import { deriveStatus, type HarnessProbe } from '../tiers/status.js';
import type { BatchRecord, BudgetRecord, Executor, PendingRecord, TierManifest, TierMode, TierName, TierReport, Unit } from '../tiers/types.js';
import { DRIFT_LIMIT, judgeContention, type MachineSample } from '../timing/contention.js';
import { IDLE_MS, MAX_BATCH_MS } from '../timing/harness.js';
import { SAMPLE_EVERY_MS, startSampler, type Sampler } from '../timing/sampler.js';
import { childProbe, onceProbe } from './preflight.js';
import { expectedParts, projectSection, readSection, unmeasuredProjection, type ExpectedTier, type Reference, type SectionReading, type TierProjection } from './receipts.js';
import { writeAtomic } from './record.js';

/** One detector sample as a record keeps it. */
export interface DetectorSample {
  readonly at: string;
  readonly authority: 'authoritative' | 'contended';
  readonly reasons: readonly string[];
  readonly loadAverage: number;
  readonly power: string;
  readonly processes: number;
}
/** One run of a tier. */
export interface TierRunRecord {
  readonly mode: TierMode;
  readonly wallMs: number;
  readonly cpuMs: number;
  readonly elapsedMs: number;
  readonly calibration: TierReport['calibration'];
  readonly authority: TierReport['authority'];
  readonly readings: TierReport['readings'];
  readonly reasons: readonly string[];
  readonly normalisation: number | null;
  readonly budget: BudgetRecord;
  readonly verdict: TierReport['verdict'];
  readonly batches: readonly BatchRecord[];
  /** Batches over 60 s not flagged `long-batch`, and drifting batches not flagged `throttled` (both 0 by the runner). */
  readonly batchChecks: { readonly longUnflagged: number; readonly driftUnflagged: number; readonly longBatches: number; readonly throttledBatches: number };
  readonly failed: readonly string[];
  /** The detector's samples through the run (every SAMPLE_EVERY_MS). */
  readonly samples: readonly DetectorSample[];
  readonly sampleEveryMs: number;
}

/** One tier's record. */
export interface TierRecord {
  readonly tier: TierName;
  readonly projected: boolean;
  readonly budgetMs: number;
  readonly cores: number;
  /** PR: the batched run then the whole run; nightly and milestone: none, they are never run here (S3). */
  readonly runs: readonly TierRunRecord[];
  /** False since hardening round S3: no tier is repeated here (a drifting batch of tier:pr carries its own flag). */
  readonly throttled: boolean;
  /** tier:pr's two TierReports as the runner gave them, whole, under PLAT_BENCH_OUT (S3). */
  readonly reports?: readonly { readonly mode: TierMode; readonly file: string; readonly sha256: string }[];
  /** A projected tier's figure from its jobs' receipts (S3). */
  readonly projection?: TierProjection;
  /** Pending jobs (after-M-1, C-0121): listed with their reason, in no batch, never timed. */
  readonly pending: readonly PendingRecord[];
  readonly notBuilt: readonly { readonly name: string; readonly status: string }[];
  /** What the gating figure covers (C-0121: the sum over the built jobs, pending ones named). */
  readonly covers: string;
  /** Whether any job of the tier would run the timing phase or a tier (C-0088): such a unit is refused by the runner. */
  readonly timingPhaseInside: boolean;
  readonly refusedJobs: readonly string[];
}

/** What the tiers need from the script. */
export interface TierContext {
  readonly root: string;
  readonly out: string;
  readonly manifest?: (tier: TierName, root: string) => TierManifest;
  readonly runTier?: (m: TierManifest, opts: RunTierOptions) => Promise<TierReport>;
  /** The runner's seams (the tests' executor and readings); the script itself passes none of the readings. */
  readonly options?: Partial<RunTierOptions>;
  readonly sleep: (ms: number) => Promise<void>;
  readonly watch?: (everyMs: number) => Promise<Sampler>;
  readonly referenceScorePath?: string;
  readonly log?: (line: string) => void;
  /** Whether a harness index exports `run` (default: each asked once in a short child; the script hands in its preflight's answers). */
  readonly probe?: HarnessProbe;
  /** The receipts' summary file (default docs/build/summaries/M0-f-02b.json under `root`). */
  readonly receiptsPath?: string;
  /** The projected tiers as read before the first act (default: read when they are timed). */
  readonly receipts?: ReadonlyMap<TierName, TierReceipts>;
}

/** A projected tier as the current tree and its section of the receipts give it, read before the first act. */
export interface TierReceipts {
  readonly manifest: TierManifest;
  readonly expected: ExpectedTier;
  readonly pending: readonly PendingRecord[];
  readonly notBuilt: readonly { readonly name: string; readonly status: string }[];
  readonly covers: string;
  readonly refusedJobs: readonly string[];
  readonly reading: SectionReading;
}

/** The tiers in the order they are timed. */
export const TIERS: readonly TierName[] = ['pr', 'nightly', 'milestone'];

function judged(s: MachineSample, own: readonly number[], referenceScore: number | null): DetectorSample {
  const r = judgeContention(s, { ownPids: own, referenceScore, checkLoad: false, readings: 'measured' });
  return { at: s.at, authority: r.authority, reasons: r.reasons, loadAverage: s.loadAverage, power: s.power, processes: s.processes.length };
}

/** The reference score the tiers are normalised by; nulls when the file cannot be read. */
function referenceOf(c: TierContext): Reference {
  try {
    const r = readReferenceScore(c.referenceScorePath ?? REFERENCE_SCORE_PATH);
    return { score: r.score, calibrateVersion: r.calibrateVersion };
  } catch {
    return { score: null, calibrateVersion: null };
  }
}

/** One run of a tier: the idle wait (whole mode), the watch, the runner, the samples. */
async function runOnce(c: TierContext, m: TierManifest, mode: TierMode, n: number, probe: HarnessProbe): Promise<{ record: TierRunRecord; report: TierReport }> {
  const own: number[] = [];
  const base: Executor = c.options?.exec ?? spawnExecutor;
  const exec: Executor = (unit, ctx) =>
    base(unit, {
      ...ctx,
      onSpawn: (pid) => {
        own.push(pid);
        ctx.onSpawn?.(pid);
      },
    });
  // the batched mode's batches each wait their own 30 s inside timeBatch; a whole run waits once before it (§12.1)
  if (mode === 'whole') await c.sleep(IDLE_MS);
  const watch = await (c.watch ?? ((ms: number) => startSampler({ everyMs: ms })))(SAMPLE_EVERY_MS);
  let report: TierReport;
  try {
    report = await (c.runTier ?? realRunTier)(m, { ...c.options, probe, root: c.root, out: join(c.out, 'tiers', m.tier, `${mode}-${String(n)}`), mode, exec, log: c.log });
  } catch (e) {
    await watch.stop().catch(() => undefined);
    throw e;
  }
  const raw = await watch.stop();
  const ref = referenceOf(c).score;
  const samples = raw.map((s) => judged(s, own, ref));
  const longBatches = report.batches.filter((b) => b.flags.includes('long-batch')).length;
  const record: TierRunRecord = {
    mode,
    wallMs: report.wallMs,
    cpuMs: report.cpuMs,
    elapsedMs: report.elapsedMs,
    calibration: report.calibration,
    authority: report.authority,
    readings: report.readings,
    reasons: report.reasons,
    normalisation: report.normalisation,
    budget: report.budget,
    verdict: report.verdict,
    batches: report.batches,
    batchChecks: {
      longUnflagged: report.batches.filter((b) => b.wallMs > MAX_BATCH_MS && !b.flags.includes('long-batch')).length,
      driftUnflagged: report.batches.filter((b) => b.calibration.drift > DRIFT_LIMIT && !b.flags.includes('throttled')).length,
      longBatches,
      throttledBatches: report.batches.filter((b) => b.flags.includes('throttled')).length,
    },
    failed: report.jobs.filter((j) => j.outcome === 'fail').map((j) => `${j.name}: ${j.reason ?? ''}`),
    samples,
    sampleEveryMs: SAMPLE_EVERY_MS,
  };
  return { record, report };
}

/** A job folder no tier may run (C-0088). */
const NESTED_SOURCE = /^bench\/src\/(timing-phase|tiers)\//;

const nestedOf = (r: TierReport): string[] => r.jobs.filter((j) => /\(C-0088/.test(j.reason ?? '') || NESTED_SOURCE.test(j.source)).map((j) => j.name);

/** Where tier:pr's two reports go (C-0067: under PLAT_BENCH_OUT, never plat/). */
export const reportsDir = (out: string): string => join(out, 'timing-phase', 'tiers');

function keepReport(c: TierContext, m: TierManifest, report: TierReport, mode: TierMode): { mode: TierMode; file: string; sha256: string } {
  const file = join(reportsDir(c.out), `${m.tier}-${mode}.json`);
  writeAtomic(file, report);
  return { mode, file, sha256: createHash('sha256').update(readFileSync(file)).digest('hex') };
}

/**
 * A projected tier read before the first act: every job's status, what the section must hold, and the section. Never
 * throws: a job whose units cannot be listed leaves the tier unmeasured with that reason.
 */
export async function readTierReceipts(c: TierContext, tier: TierName, probe: HarnessProbe): Promise<TierReceipts> {
  const m = (c.manifest ?? realManifest)(tier, c.root);
  const pending: PendingRecord[] = [];
  const notBuilt: { name: string; status: string }[] = [];
  const built: { name: string; parts: ReturnType<typeof expectedParts> }[] = [];
  const refusedJobs: string[] = [];
  let unlisted: string | null = null;
  for (const j of m.jobs) {
    const d = await deriveStatus(j, c.root, probe);
    if (d.state === 'after-M-1') {
      const by = d.reviewPending ?? [];
      const file = d.file ?? '';
      pending.push({ name: j.name, item: j.item, status: d.status, file, reviewPending: by, reason: by.length > 0 ? `${file} present, review pending: ${by.join(', ')} (C-0121)` : `${file} absent (C-0069)` });
      continue;
    }
    if (d.state === 'not-built') {
      notBuilt.push({ name: j.name, status: d.status });
      continue;
    }
    let units: Unit[] = [];
    try {
      units = await j.units(j.size?.n ?? null);
    } catch (e) {
      unlisted ??= `job ${JSON.stringify(j.name)}: its units cannot be listed: ${e instanceof Error ? e.message : String(e)}`;
    }
    if (NESTED_SOURCE.test(j.source) || units.some(nestedTierCall)) refusedJobs.push(j.name);
    built.push({ name: j.name, parts: expectedParts(j, units) });
  }
  const expected: ExpectedTier = { tier, manifestDigest: await manifestDigest(m), names: m.jobs.map((j) => j.name), built };
  const reading: SectionReading =
    refusedJobs.length > 0
      ? { ok: false, reason: `refused: ${refusedJobs.map((n) => `job ${JSON.stringify(n)}`).join(', ')} would run a tier or the timing phase inside a tier (C-0088)` }
      : unlisted !== null
        ? { ok: false, reason: unlisted }
        : readSection(c.receiptsPath ?? join(c.root, SUMMARY_FILE), expected);
  const covers =
    `the sum over the ${String(built.length)} built job(s)` +
    (pending.length > 0 ? `; pending, never run or timed: ${pending.map((x) => `${x.name} (${x.status})`).join(', ')}` : '') +
    (notBuilt.length > 0 ? `; not built: ${notBuilt.map((x) => `${x.name} (${x.status})`).join(', ')}` : '');
  return { manifest: m, expected, pending, notBuilt, covers, refusedJobs, reading };
}

/** The projected tiers' receipts, read before the first act so that a wrong table is seen then. */
export async function readAllReceipts(c: TierContext, probe: HarnessProbe): Promise<Map<TierName, TierReceipts>> {
  const out = new Map<TierName, TierReceipts>();
  for (const tier of TIERS) if ((c.manifest ?? realManifest)(tier, c.root).budget.projected) out.set(tier, await readTierReceipts(c, tier, probe));
  return out;
}

/** One line a projected tier for the evening: what its figure will stand on, or why there will be none. */
export function receiptLines(receipts: ReadonlyMap<TierName, TierReceipts>, stored: Reference): string[] {
  // before the first act there is no score: the section is held to the version that act will write
  const ref: Reference = stored.score === null ? { score: 1, calibrateVersion: CALIBRATE_VERSION } : stored;
  return [...receipts].map(([tier, r]) => {
    const p = projectSection(r.reading, r.expected, ref, r.manifest.budget.cores);
    if (p.state === 'unmeasured') return `timing-phase: the receipts of tier:${tier}: NOT USABLE, its figure will be unmeasured: ${p.reason ?? ''}`;
    return `timing-phase: the receipts of tier:${tier}: ${String(p.jobs.length)} job(s) in ${String(p.pieces.length)} piece(s), ${String(p.driftOver)} over 5 % drift, ${p.incomplete.length === 0 ? 'every piece whole' : `${String(p.incomplete.length)} incomplete, so its figure will be a lower bound`}; folded ${p.foldedAt ?? ''}`;
  });
}

/** A projected tier's record: its figure from the receipts, no run. */
function projectedRecord(r: TierReceipts, ref: Reference): TierRecord {
  const b = r.manifest.budget;
  let projection: TierProjection;
  try {
    projection = projectSection(r.reading, r.expected, ref, b.cores);
  } catch (e) {
    projection = unmeasuredProjection(`the section cannot be figured: ${e instanceof Error ? e.message : String(e)}`, b.cores, ref.score);
  }
  return {
    tier: r.expected.tier,
    projected: true,
    budgetMs: b.ms,
    cores: b.cores,
    runs: [],
    throttled: false,
    projection,
    pending: r.pending,
    notBuilt: r.notBuilt,
    covers: r.covers,
    timingPhaseInside: r.refusedJobs.length > 0,
    refusedJobs: r.refusedJobs,
  };
}

/** Times tier:pr by C-0097 (1)'s protocol and projects the other two from their receipts (or the tiers asked for). */
export async function timeTiers(c: TierContext, tiers: readonly TierName[] = TIERS): Promise<TierRecord[]> {
  const out: TierRecord[] = [];
  const probe = c.probe ?? onceProbe(childProbe(c.root));
  for (const tier of tiers) {
    const m = (c.manifest ?? realManifest)(tier, c.root);
    if (m.budget.projected) {
      out.push(projectedRecord(c.receipts?.get(tier) ?? (await readTierReceipts(c, tier, probe)), referenceOf(c)));
      continue;
    }
    // the gating figure: the batched run; then one whole run, reported (C-0097 (1))
    const batched = await runOnce(c, m, 'batched', 1, probe);
    const reports = [keepReport(c, m, batched.report, 'batched')];
    const whole = await runOnce(c, m, 'whole', 1, probe);
    reports.push(keepReport(c, m, whole.report, 'whole'));
    const refused = [...new Set([batched, whole].flatMap((r) => nestedOf(r.report)))];
    out.push({
      tier,
      projected: false,
      budgetMs: m.budget.ms,
      cores: m.budget.cores,
      runs: [batched.record, whole.record],
      throttled: false,
      reports,
      pending: batched.report.pending,
      notBuilt: batched.report.notBuilt,
      covers: batched.report.covers,
      timingPhaseInside: refused.length > 0,
      refusedJobs: refused,
    });
  }
  return out;
}
