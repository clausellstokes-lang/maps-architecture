// The receipts a PROJECTED tier is figured from (M0-t-00 hardening round S3, the session's ruling D6; it supersedes
// C-0097 (2)): tier:nightly and tier:milestone are never run by the timing phase. Their jobs run in slices on several
// machines, and tools/session/gates/final/ folds the slices into a section of docs/build/summaries/M0-f-02b.json: a list
// of PIECES (`JobsReceipt`, that contract word for word). The figure is the sum over all pieces of a piece's processor
// time divided by the piece's own normalisation (the mean of its two calibrate scores ÷ the reference score: a score is
// a TIME, larger on a slower machine), divided by the tier's cores.
// The reader answers with the section or with a reason and NEVER THROWS, whatever the file holds: the tiers are timed
// last and the record is written after them. What is not known is said: 0 means `not read`, never `free`; a piece that
// failed, was stopped or ran in part keeps the time that was read and makes the figure a LOWER BOUND.
import { readFileSync } from 'node:fs';
import { EDGE_FIXTURES } from '@plat/testkit';
import { scoreDrift } from '../calibrate/index.js';
import { DEFAULTS as DETERMINISM_DEFAULTS } from '../determinism/runner.js';
import { EDGE_FOLDER, EDGE_NIGHTLY_SEEDS } from '../tier-jobs/index.js';
import type { Job, TierName, Unit } from '../tiers/types.js';
import { DRIFT_LIMIT } from '../timing/contention.js';

/** One run of a stretch of a part: `count` of it from `first` on (counted from 0). */
export interface ReceiptPiece {
  readonly first: number;
  readonly count: number;
  /** The run's name, and when it started. */
  readonly run: string;
  readonly at: string;
  /** The machine it ran on (a name, or a host record). */
  readonly host: unknown;
  readonly commit: string;
  /** The piece's own exit code, 3 (ran in part) included. */
  readonly exit: number;
  /** What the piece could not run on its machine; else empty. */
  readonly missing: readonly string[];
  readonly calibrateVersion: number | null;
  /** The calibrate scores taken right before and right after it, on its machine. */
  readonly calibrate: { readonly before: number | null; readonly after: number | null } | null;
  /** User plus system time of the piece's whole process tree (bench/src/tiers/exec.ts's measure); null: not read. */
  readonly cpuMs: number | null;
  readonly wallMs: number | null;
  readonly logSha256: string;
}

/**
 * A part of a job: a unit name of the manifest, or the job's own name where the runs cut the job otherwise than its units
 * do — fusion, site and determinism by seeds (seed s stands at `first` = s − 1), the edge suite by fixtures (one part,
 * `first` = the fixture's index × 1 000 plus the seed's offset), the ladder-coverage job as one part of size 1. `size` is
 * how much the part holds in that counting: the part is covered when its pieces tile [0, size).
 */
export interface ReceiptPart {
  readonly part: string;
  readonly size: number;
  readonly pieces: readonly ReceiptPiece[];
}

export interface ReceiptJob {
  readonly name: string;
  readonly item: string;
  readonly parts: readonly ReceiptPart[];
}

/** A tier's section of M0-f-02b.json as the receipts give it (the built jobs only). */
export interface JobsReceipt {
  readonly receipt: 'jobs';
  readonly manifestDigest: string;
  readonly foldedAt: string;
  readonly foldSha256: string;
  readonly jobs: readonly ReceiptJob[];
}

/** A part a built job must have, and its size where something in the tree states it (`source` names what does). */
export interface ExpectedPart {
  readonly part: string;
  readonly size: number | null;
  readonly source: string | null;
}

/** What the current tree says a tier's section must hold. */
export interface ExpectedTier {
  readonly tier: TierName;
  readonly manifestDigest: string;
  /** Every job name of the manifest. */
  readonly names: readonly string[];
  readonly built: readonly { readonly name: string; readonly parts: readonly ExpectedPart[] }[];
}

/**
 * The parts of a built job and the sizes the tree states: the manifest's own (`job.size.n`: B-FUZZ for each primitive,
 * the two spikes' seeds); for determinism and the edge suite, whose sizes the manifest does not state, the number their
 * own sources hold.
 */
export function expectedParts(job: Job, units: readonly Unit[]): ExpectedPart[] {
  const whole = (size: number, source: string): ExpectedPart[] => [{ part: job.name, size, source }];
  if (job.size?.kind === 'seeds') return whole(job.size.n, "the manifest's size");
  if (job.source === 'bench/src/determinism/') return whole(DETERMINISM_DEFAULTS.seeds, 'bench/src/determinism/runner.ts DEFAULTS.seeds');
  if (job.source === EDGE_FOLDER) return whole(EDGE_FIXTURES.filter((f) => f.milestone === undefined).length * EDGE_NIGHTLY_SEEDS, "@plat/testkit's built EDGE_FIXTURES × bench/src/tier-jobs/index.ts EDGE_NIGHTLY_SEEDS");
  if (job.source === 'bench/src/ladder-coverage/') return whole(1, 'one run');
  const fuzz = job.size?.kind === 'fuzz' ? job.size.n : null;
  return units.map((u) => (fuzz !== null && u.argv.includes('--primitive') ? { part: u.name, size: fuzz, source: "the manifest's size" } : { part: u.name, size: null, source: null }));
}

/** A section read: the section, or why there is none to figure from. */
export type SectionReading = { readonly ok: true; readonly section: JobsReceipt } | { readonly ok: false; readonly reason: string };

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isText = (x: unknown): x is string => typeof x === 'string' && x !== '';
const isWhole = (x: unknown, min: number): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= min;
const isTime = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0;
/** A value as a reason shows it: short, whatever the file holds. */
const show = (x: unknown): string => {
  const s = JSON.stringify(x) ?? 'undefined';
  return s.length > 80 ? `${s.slice(0, 79)}…` : s;
};

/** Where a piece stands, as every reason names it. */
const placeOf = (job: string, part: string, p: { readonly first?: unknown; readonly run?: unknown }): string => `job ${show(job)}, part ${show(part)}, the piece at ${show(p.first)} (run ${show(p.run)})`;

/** What keeps a value from being a piece at all. */
function pieceForm(p: Record<string, unknown>): string | null {
  if (!isWhole(p['first'], 0)) return `first is ${show(p['first'])}`;
  if (!isWhole(p['count'], 1)) return `count is ${show(p['count'])}`;
  for (const k of ['run', 'at', 'commit', 'logSha256']) if (!isText(p[k])) return `${k} is ${show(p[k])}`;
  if (!isText(p['host']) && !isObject(p['host'])) return `host is ${show(p['host'])}`;
  if (typeof p['exit'] !== 'number' || !Number.isInteger(p['exit'])) return `exit is ${show(p['exit'])}`;
  if (!Array.isArray(p['missing']) || !p['missing'].every(isText)) return `missing is ${show(p['missing'])}`;
  return null;
}

/** What is not known of a well-formed piece: its two scores and its processor time. */
function pieceUnknown(p: Record<string, unknown>): string | null {
  const c = p['calibrate'];
  const scores = isObject(c) ? [c['before'], c['after']] : [undefined, undefined];
  if (scores.some((s) => s === undefined || s === null)) return `without both calibrate scores (${show(c)})`;
  if (!scores.every(isTime)) return `a calibrate score is no finite number above 0 (${show(c)})`;
  if (!isTime(p['cpuMs'])) return `its processor time was not read (cpuMs ${show(p['cpuMs'])}; 0 means not read, never free)`;
  return null;
}

/** Whether pieces tile [0, size): the first gap or overlap, naming the piece it stands at. */
function tiling(job: string, part: string, size: number, pieces: readonly ReceiptPiece[]): string | null {
  let at = 0;
  for (const p of [...pieces].sort((a, b) => a.first - b.first || a.count - b.count)) {
    if (p.first > at) return `${placeOf(job, part, p)}: a gap, nothing holds ${String(at)} … ${String(p.first - 1)} of ${String(size)}`;
    if (p.first < at) return `${placeOf(job, part, p)}: an overlap, ${String(p.first)} … ${String(Math.min(at, p.first + p.count) - 1)} is held twice`;
    at = p.first + p.count;
    if (at > size) return `${placeOf(job, part, p)}: it ends at ${String(at)}, past the part's size ${String(size)}`;
  }
  return at < size ? `job ${show(job)}, part ${show(part)}: a gap, nothing holds ${String(at)} … ${String(size - 1)} of ${String(size)}` : null;
}

/** Everything that is wrong with one job's row, in order. */
function jobProblems(row: Record<string, unknown>, name: string, expected: readonly ExpectedPart[]): string[] {
  const out: string[] = [];
  const parts = row['parts'];
  if (!isText(row['item']) || !Array.isArray(parts)) return [`a section of another form: job ${show(name)} has no item or no list of parts`];
  const seen = new Set<string>();
  for (const x of parts as unknown[]) {
    if (!isObject(x) || !isText(x['part']) || !isWhole(x['size'], 1) || !Array.isArray(x['pieces'])) {
      out.push(`a section of another form: job ${show(name)} has a part ${show(isObject(x) ? { part: x['part'], size: x['size'] } : x)}`);
      continue;
    }
    const part = x['part'];
    const want = expected.find((e) => e.part === part);
    if (want === undefined) {
      out.push(`job ${show(name)}: no part ${show(part)} (the parts: ${show(expected.map((e) => e.part).join(', '))})`);
      continue;
    }
    if (seen.has(part)) {
      out.push(`job ${show(name)}: the part ${show(part)} twice`);
      continue;
    }
    seen.add(part);
    if (want.size !== null && x['size'] !== want.size) out.push(`job ${show(name)}, part ${show(part)}: size ${String(x['size'])}, and ${want.source ?? ''} is ${String(want.size)}`);
    const pieces = x['pieces'] as unknown[];
    let whole = true;
    for (const p of pieces) {
      const bad = isObject(p) ? pieceForm(p) : `it is ${show(p)}`;
      if (bad !== null) {
        whole = false;
        out.push(`a section of another form: ${placeOf(name, part, isObject(p) ? p : {})}: ${bad}`);
        continue;
      }
      const unknown = pieceUnknown(p as Record<string, unknown>);
      if (unknown !== null) out.push(`${placeOf(name, part, p as Record<string, unknown>)}: ${unknown}`);
    }
    const t = whole ? tiling(name, part, x['size'], pieces as ReceiptPiece[]) : null;
    if (t !== null) out.push(t);
  }
  for (const e of expected) if (!seen.has(e.part) && !out.some((p) => p.startsWith('a section of another form'))) out.push(`job ${show(name)}: the part ${show(e.part)} is missing`);
  return out;
}

/** Everything that keeps a section from being figured from, in order; [] when nothing does. */
function sectionProblems(s: unknown, want: ExpectedTier): string[] {
  if (s === undefined || s === null) return [`no section for tier:${want.tier}`];
  if (!isObject(s) || s['receipt'] !== 'jobs' || !Array.isArray(s['jobs']) || !isText(s['manifestDigest']) || !isText(s['foldedAt']) || !isText(s['foldSha256'])) {
    return [`a section of another form (receipt ${show(isObject(s) ? s['receipt'] : s)}, not a "jobs" section with its digest, its fold and its jobs)`];
  }
  if (s['manifestDigest'] !== want.manifestDigest) return [`its manifest digest ${show(s['manifestDigest'])} is not the current manifest's ${want.manifestDigest}`];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const row of s['jobs'] as unknown[]) {
    if (!isObject(row) || !isText(row['name'])) {
      out.push(`a section of another form: a job without a name (${show(row)})`);
      continue;
    }
    const name = row['name'];
    const built = want.built.find((b) => b.name === name);
    if (seen.has(name)) out.push(`job ${show(name)} twice`);
    else if (!want.names.includes(name)) out.push(`job ${show(name)}: the manifest has no such job`);
    else if (built === undefined) out.push(`job ${show(name)}: not a built job here, and the section lists the built jobs only`);
    else out.push(...jobProblems(row, name, built.parts));
    seen.add(name);
  }
  for (const b of want.built) if (!seen.has(b.name)) out.push(`job ${show(b.name)}: built, and the section has no row for it`);
  return out;
}

/** Reads a tier's section of the summary file and judges it against the current tree. Never throws. */
export function readSection(path: string, want: ExpectedTier): SectionReading {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    return { ok: false, reason: e instanceof SyntaxError ? `${path} is not JSON` : `${path} cannot be read (${(e as { code?: string }).code ?? 'unknown'})` };
  }
  try {
    const tiers = isObject(raw) ? raw['tiers'] : undefined;
    const s = isObject(tiers) && Object.hasOwn(tiers, want.tier) ? tiers[want.tier] : undefined;
    const problems = sectionProblems(s, want);
    if (problems.length > 0) return { ok: false, reason: `${problems[0]}${problems.length === 1 ? '' : `; and ${String(problems.length - 1)} more`}` };
    return { ok: true, section: s as JobsReceipt };
  } catch (e) {
    return { ok: false, reason: `the section cannot be judged: ${e instanceof Error ? e.message : String(e)}` };
  }
}

/** The words every projected figure carries. */
export const PROJECTED_WORDS = 'projected from receipts';

/** One piece as the record keeps it. */
export interface PieceShare {
  readonly job: string;
  readonly part: string;
  readonly first: number;
  readonly count: number;
  readonly run: string;
  readonly commit: string;
  readonly cpuMs: number;
  /** The mean of its two scores ÷ the reference score. */
  readonly normalisation: number;
  /** |before − after| ÷ the smaller: recorded, never a reason to drop the piece. */
  readonly drift: number;
  /** Its processor time ÷ its normalisation ÷ the tier's cores. */
  readonly ms: number;
}

/** A piece that failed, was stopped or ran in part. */
export interface IncompletePiece {
  readonly job: string;
  readonly part: string;
  readonly first: number;
  readonly count: number;
  readonly run: string;
  readonly exit: number;
  readonly missing: readonly string[];
}

/** A projected tier's figure and what it stands on. */
export interface TierProjection {
  readonly from: typeof PROJECTED_WORDS;
  /** `whole`; `partial`: a LOWER BOUND, some pieces incomplete; `unmeasured`: `reason` says why. */
  readonly state: 'whole' | 'partial' | 'unmeasured';
  readonly reason: string | null;
  /** The figure in ms, and its range: every piece at its larger normalisation (low), at its smaller one (high). */
  readonly figureMs: number | null;
  readonly range: { readonly lowMs: number; readonly highMs: number } | null;
  readonly cores: number;
  readonly referenceScore: number | null;
  readonly manifestDigest: string | null;
  readonly foldedAt: string | null;
  readonly foldSha256: string | null;
  /** The commits the pieces name: listed, never judged (the receipts are always older than the tree that holds them). */
  readonly commits: readonly string[];
  readonly jobs: readonly { readonly name: string; readonly item: string; readonly pieces: number; readonly cpuMs: number; readonly ms: number; readonly share: number }[];
  readonly pieces: readonly PieceShare[];
  /** The pieces whose two scores stand more than 5 % apart. */
  readonly driftOver: number;
  readonly incomplete: readonly IncompletePiece[];
  /** The parts whose size nothing in the tree states: taken as the receipt gives it. */
  readonly sizesTaken: readonly { readonly job: string; readonly part: string; readonly size: number }[];
}

/** A projection that gives no figure, with its reason. */
export function unmeasuredProjection(reason: string, cores: number, referenceScore: number | null = null, s: JobsReceipt | null = null): TierProjection {
  return {
    from: PROJECTED_WORDS,
    state: 'unmeasured',
    reason,
    figureMs: null,
    range: null,
    cores,
    referenceScore,
    manifestDigest: s?.manifestDigest ?? null,
    foldedAt: s?.foldedAt ?? null,
    foldSha256: s?.foldSha256 ?? null,
    commits: s === null ? [] : commitsOf(s),
    jobs: [],
    pieces: [],
    driftOver: 0,
    incomplete: [],
    sizesTaken: [],
  };
}

const commitsOf = (s: JobsReceipt): string[] => [...new Set(s.jobs.flatMap((j) => j.parts.flatMap((p) => p.pieces.map((x) => x.commit))))].sort();

/** The reference score a projection divides by. */
export interface Reference {
  readonly score: number | null;
  readonly calibrateVersion: number | null;
}

/** The figure of a tier's section (see the head). Never throws on a section `readSection` accepted. */
export function projectSection(reading: SectionReading, want: ExpectedTier, reference: Reference, cores: number): TierProjection {
  if (!reading.ok) return unmeasuredProjection(reading.reason, cores, reference.score);
  const s = reading.section;
  const ref = reference.score;
  if (ref === null || !(ref > 0)) return unmeasuredProjection('no reference score, so no normalisation (C-0075)', cores, null, s);
  const pieces: PieceShare[] = [];
  const incomplete: IncompletePiece[] = [];
  const sizesTaken: { job: string; part: string; size: number }[] = [];
  const jobs: { name: string; item: string; pieces: number; cpuMs: number; ms: number }[] = [];
  let sum = 0;
  let low = 0;
  let high = 0;
  let driftOver = 0;
  for (const j of s.jobs) {
    const row = { name: j.name, item: j.item, pieces: 0, cpuMs: 0, ms: 0 };
    for (const part of j.parts) {
      if (want.built.find((b) => b.name === j.name)?.parts.find((e) => e.part === part.part)?.size === null) sizesTaken.push({ job: j.name, part: part.part, size: part.size });
      for (const p of part.pieces) {
        if (p.calibrateVersion !== reference.calibrateVersion) {
          return unmeasuredProjection(`${placeOf(j.name, part.part, p)}: scored by calibrate version ${show(p.calibrateVersion)}, the reference score by ${show(reference.calibrateVersion)}`, cores, ref, s);
        }
        const { before, after } = p.calibrate as { before: number; after: number };
        const cpuMs = p.cpuMs as number;
        const normalisation = (before + after) / 2 / ref;
        const drift = scoreDrift(before, after);
        const ms = cpuMs / normalisation / cores;
        sum += ms;
        low += cpuMs / (Math.max(before, after) / ref) / cores;
        high += cpuMs / (Math.min(before, after) / ref) / cores;
        if (drift > DRIFT_LIMIT) driftOver += 1;
        if (p.exit !== 0 || p.missing.length > 0) incomplete.push({ job: j.name, part: part.part, first: p.first, count: p.count, run: p.run, exit: p.exit, missing: p.missing });
        pieces.push({ job: j.name, part: part.part, first: p.first, count: p.count, run: p.run, commit: p.commit, cpuMs, normalisation, drift, ms });
        row.pieces += 1;
        row.cpuMs += cpuMs;
        row.ms += ms;
      }
    }
    jobs.push(row);
  }
  if (pieces.length === 0 || !Number.isFinite(sum) || !Number.isFinite(high)) return unmeasuredProjection(pieces.length === 0 ? 'no built job, so no piece' : 'the sum is no finite number', cores, ref, s);
  return {
    from: PROJECTED_WORDS,
    state: incomplete.length > 0 ? 'partial' : 'whole',
    reason: null,
    figureMs: sum,
    range: { lowMs: low, highMs: high },
    cores,
    referenceScore: ref,
    manifestDigest: s.manifestDigest,
    foldedAt: s.foldedAt,
    foldSha256: s.foldSha256,
    commits: commitsOf(s),
    jobs: jobs.map((j) => ({ ...j, share: j.ms / sum })),
    pieces,
    driftOver,
    incomplete,
    sizesTaken,
  };
}
