// What the timing phase needs before its first act (M0-t-00 hardening round S3; Q255, Q262): the reference machine as the
// tests pin it, the legs its bars run, a tree the Mac's own steps alone have changed, harnesses that load, and a machine
// that stays awake. Every point is found at once and each names its cure: the phase is started by a person who only
// starts it, and a missing browser or a system update would otherwise be found hours after the start. Nothing here
// measures, and nothing here writes.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planCrossHostLeg, type CrossHostLegPlan } from '@plat/testkit';
import type { HostRecord } from '../host/index.js';
import { deriveStatus, type HarnessProbe } from '../tiers/status.js';
import type { TierManifest } from '../tiers/types.js';
import { LINE_CAP } from '../timing/output.js';
import type { BarId } from './bars.js';
import { PROBE_MARK } from './probeMark.js';
import type { RefusalPoint } from './record.js';
import { ownScoreProblems } from './scoreFile.js';

/**
 * The reference machine: the values bench/test/host/host.test.ts and bench/test/calibrate/calibrate.test.ts pin, once in
 * the sources (preflight.test.ts reads both files as text and is red when they differ). Another machine's score would be
 * written as the reference for good.
 */
export const REFERENCE_MACHINE = Object.freeze({
  cpu: 'Apple M1',
  cores: 8,
  performanceCores: 4,
  efficiencyCores: 4,
  memoryGib: 16,
  os: Object.freeze({ name: 'macOS', version: '14.7.8', build: '23H730' }),
  node: 'v24.12.0',
  arch: 'arm64',
});

/** The cures, one text each (pinned verbatim by preflight.test.ts). */
export const CURES = Object.freeze({
  machine: 'this script runs on the reference Mac only',
  macos: 'an update cannot be taken back here: send this line to the session; the pins move by a round before the night',
  node: 'install Node v24.12.0 with the macOS installer of nodejs.org, which holds the arm64 and the x86_64 half, and open a new terminal window',
  rosetta: 'softwareupdate --install-rosetta, then install Node v24.12.0 with the macOS installer of nodejs.org, which holds the arm64 and the x86_64 half, and open a new terminal window',
  browser: 'restore the named folder of ~/Library/Caches/ms-playwright from a backup; without one, tell the session: nothing is downloaded without its ruling (C-0028)',
  tree: 'send this list to the session; do not delete, restore or stash anything',
  line: 'send this line to the session',
});

const errText = (e: unknown): string => (e instanceof Error ? e.message : String(e));

// ---------------------------------------------------------------------------------------------------------------------
// (1) the machine

/** A point for every pinned field this machine does not have. */
export function machinePoints(read: () => HostRecord): RefusalPoint[] {
  const m = REFERENCE_MACHINE;
  let h: HostRecord;
  try {
    h = read();
  } catch (e) {
    return [{ point: `the machine cannot be read: ${errText(e)}`, cure: CURES.machine }];
  }
  const out: RefusalPoint[] = [];
  const cores = (n: number | null, p: number | null, e: number | null): string => `${String(n)} cores (${p === null ? 'unknown' : String(p)} performance, ${e === null ? 'unknown' : String(e)} efficiency)`;
  const gib = h.memoryBytes / 1024 ** 3;
  const other = h.cpu !== m.cpu || h.os.name !== m.os.name;
  if (h.cpu !== m.cpu) out.push({ point: `the processor is ${h.cpu}, not ${m.cpu}`, cure: CURES.machine });
  if (h.cores !== m.cores || h.performanceCores !== m.performanceCores || h.efficiencyCores !== m.efficiencyCores) {
    out.push({ point: `it has ${cores(h.cores, h.performanceCores, h.efficiencyCores)}, not ${cores(m.cores, m.performanceCores, m.efficiencyCores)}`, cure: CURES.machine });
  }
  if (gib !== m.memoryGib) out.push({ point: `it has ${gib.toFixed(1)} GiB of memory, not ${String(m.memoryGib)}`, cure: CURES.machine });
  if (h.os.name !== m.os.name || h.os.version !== m.os.version || h.os.build !== m.os.build) {
    out.push({ point: `the system is ${h.os.name} ${h.os.version} build ${h.os.build || 'none'}, not ${m.os.name} ${m.os.version} build ${m.os.build}`, cure: h.os.name === m.os.name ? CURES.macos : CURES.machine });
  }
  if (h.node !== m.node) out.push({ point: `Node is ${h.node}, not ${m.node}`, cure: CURES.node });
  // the x86_64 half of Node on the reference Mac is a wrong Node, never another machine
  if (h.arch !== m.arch) out.push({ point: `Node runs as ${h.arch}, not as ${m.arch}`, cure: other ? CURES.machine : CURES.node });
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// (2) the legs

/** The legs the phase plans: M0-d-06's five. */
export type PhaseLeg = CrossHostLegPlan['leg'];
export type LegPlanner = (leg: PhaseLeg) => Promise<CrossHostLegPlan>;
/** Starts a Node leg's command with `args` and returns what it printed; throws when it does not start. */
export type NodeStart = (command: string, args: readonly string[]) => string;

export const realLegPlan: LegPlanner = (leg) => planCrossHostLeg(leg);

const START_TIMEOUT_MS = 120_000;
export const realNodeStart: NodeStart = (command, args) => execFileSync(command, [...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: START_TIMEOUT_MS });

const NODE_LEGS: Readonly<Record<string, { readonly arch: string; readonly cure: string }>> = {
  'node-arm64': { arch: 'arm64', cure: CURES.node },
  'node-x64-rosetta': { arch: 'x64', cure: CURES.rosetta },
};

/** What `present` proves of a browser (printed with a clean answer). */
export const BROWSERS_PROVE = 'present; that they start is shown by corepack pnpm bench -- crosshost run kernel';

/** The points of the legs asked for; the two Node legs are STARTED, a browser is looked up by its plan. */
export async function legPoints(legs: readonly PhaseLeg[], plan: LegPlanner, start: NodeStart): Promise<RefusalPoint[]> {
  const out: RefusalPoint[] = [];
  for (const leg of legs) {
    const node = NODE_LEGS[leg];
    const cure = node?.cure ?? CURES.browser;
    let p: CrossHostLegPlan;
    try {
      p = await plan(leg);
    } catch (e) {
      out.push({ point: `the leg ${leg} cannot be planned: ${errText(e)}`, cure });
      continue;
    }
    if (!p.runnable) {
      out.push({ point: `the leg ${leg} cannot run: ${p.reason}`, cure });
      continue;
    }
    if (p.kind !== 'node') continue;
    const command = [p.command, ...p.args, '-p', 'process.arch'];
    let said: string;
    try {
      said = start(p.command, [...p.args, '-p', 'process.arch']).trim();
    } catch (e) {
      out.push({ point: `the leg ${leg} does not start (${command.join(' ')}): ${errText(e).split('\n')[0]}`, cure });
      continue;
    }
    if (said !== node?.arch) out.push({ point: `the leg ${leg} answers ${JSON.stringify(said.slice(0, 80))}, not ${String(node?.arch)} (${command.join(' ')})`, cure });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// (3) the tree

/** The reference-score file, relative to plat/. */
export const SCORE_FILE = 'bench/src/host/reference-score.json';
/** The files the Mac's own steps write, relative to plat/; the score besides, when it is this script's whole record. */
export const MAC_WRITES: readonly string[] = ['docs/build/summaries/M0-d-06.json', 'docs/build/summaries/M0-d-09.json', 'docs/build/M0-timings.json'];

/** The tree as git gave it once, before the first act: the commit, and every changed or untracked file under plat/. */
export interface TreeReading {
  readonly commit: string;
  readonly files: readonly {
    /** git's two status letters (`??`: untracked). */
    readonly status: string;
    /** The path relative to plat/. */
    readonly file: string;
    /** The file's bytes, read for the excepted files only (null: another file, or one that is not there). */
    readonly bytes: Buffer | null;
  }[];
}
export type TreeReader = () => TreeReading;

/** The tree a record was made on. */
export interface TreeBlock {
  readonly commit: string;
  readonly changed: readonly { readonly file: string; readonly sha256: string }[];
}

/**
 * Reads the tree at `root` (plat/) with git: the commit, and `git status --porcelain --untracked-files=all` over it. It
 * takes no lock and refreshes no index (nothing in the tree is written), and a rename is its two files. Throws when
 * there is no git, no work tree, or a command fails: never a clean answer for a tree that was not read.
 */
export function readTree(root: string): TreeReading {
  const env: NodeJS.ProcessEnv = { ...process.env, LC_ALL: 'C' };
  // a caller's own repository (a hook's, say) must not be read in place of the tree's
  for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX']) delete env[k];
  const git = (...args: string[]): string => execFileSync('git', ['--no-optional-locks', ...args], { cwd: root, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
  const commit = git('rev-parse', 'HEAD').trim();
  if (!/^[0-9a-f]{40,64}$/.test(commit)) throw new Error(`git rev-parse HEAD answers ${JSON.stringify(commit.slice(0, 80))}`);
  const prefix = git('rev-parse', '--show-prefix').replace(/\n$/, '');
  const files = git('status', '--porcelain', '--untracked-files=all', '--no-renames', '-z', '--', '.')
    .split('\0')
    .filter((e) => e !== '')
    .map((e) => {
      if (e.length < 4 || e[2] !== ' ' || !e.startsWith(prefix, 3)) throw new Error(`git status answers a line of another form: ${JSON.stringify(e.slice(0, 80))}`);
      const file = e.slice(3 + prefix.length);
      let bytes: Buffer | null = null;
      if (file === SCORE_FILE || MAC_WRITES.includes(file)) {
        try {
          bytes = readFileSync(join(root, file));
        } catch {
          bytes = null;
        }
      }
      return { status: e.slice(0, 2), file, bytes };
    });
  return { commit, files };
}

/** The points of the tree, and the block the record names it by (null when it cannot be read). */
export function treePoints(read: TreeReader): { readonly points: RefusalPoint[]; readonly tree: TreeBlock | null } {
  let t: TreeReading;
  try {
    t = read();
  } catch (e) {
    return { points: [{ point: `the tree cannot be read: ${errText(e).trim().split('\n').slice(0, 2).join(' ')}`, cure: CURES.tree }], tree: null };
  }
  const points: RefusalPoint[] = [];
  const changed: { file: string; sha256: string }[] = [];
  for (const f of t.files) {
    const what = `${f.file} is ${f.status === '??' ? 'untracked' : f.bytes === null && f.status.includes('D') ? 'deleted' : 'changed'}`;
    if (f.bytes !== null && MAC_WRITES.includes(f.file)) changed.push({ file: f.file, sha256: sha(f.bytes) });
    else if (f.bytes !== null && f.file === SCORE_FILE) {
      const wrong = ownScoreProblems(f.bytes.toString('utf8'));
      if (wrong.length === 0) changed.push({ file: f.file, sha256: sha(f.bytes) });
      else points.push({ point: `the tree: ${what} and is no whole record of this script (${wrong.join('; ')})`, cure: CURES.tree });
    } else points.push({ point: `the tree: ${what}, and no step of the evening writes it`, cure: CURES.tree });
  }
  return { points, tree: { commit: t.commit, changed } };
}

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');

// ---------------------------------------------------------------------------------------------------------------------
// (4) the harnesses

const PROBE_SCRIPT = fileURLToPath(new URL('./harnessProbe.ts', import.meta.url));

/** Asks one harness index in a short child under the units' own loader; throws its load error. */
export function childProbe(root: string): HarnessProbe {
  return (index) => {
    let out: string;
    try {
      out = execFileSync('corepack', ['pnpm', 'exec', 'tsx', '--conditions=plat-source', PROBE_SCRIPT, index], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: START_TIMEOUT_MS, maxBuffer: 64 * 1024 * 1024 });
    } catch (e) {
      return Promise.reject(new Error(`the child that asks it failed: ${errText(e).trim().split('\n').slice(0, 2).join(' ')}`));
    }
    const line = out.split('\n').filter((l) => l.startsWith(PROBE_MARK)).at(-1);
    if (line === undefined) return Promise.reject(new Error('the child that asks it gave no answer'));
    const a = JSON.parse(line.slice(PROBE_MARK.length)) as { run?: boolean; error?: string };
    return a.error !== undefined ? Promise.reject(new Error(a.error)) : Promise.resolve(a.run === true);
  };
}

/** A probe that asks each index ONCE and gives the same answer, or the same load error, ever after. */
export function onceProbe(ask: HarnessProbe): HarnessProbe {
  const answers = new Map<string, Promise<boolean>>();
  return (index) => {
    let a = answers.get(index);
    if (a === undefined) {
      a = Promise.resolve().then(() => ask(index));
      a.catch(() => undefined); // the caller's to handle; a kept rejection is never an unhandled one
      answers.set(index, a);
    }
    return a;
  };
}

/** A point for every harness that does not load, named with the jobs that would run it. */
export async function harnessPoints(manifests: readonly TierManifest[], root: string, probe: HarnessProbe): Promise<RefusalPoint[]> {
  const failed = new Map<string, { error: string; jobs: string[] }>();
  for (const m of manifests) {
    for (const j of m.jobs) {
      if (j.kind !== 'harness') continue;
      const s = await deriveStatus(j, root, probe);
      if (s.loadError === undefined) continue;
      const f = failed.get(j.source) ?? { error: s.loadError, jobs: [] };
      f.jobs.push(`tier:${m.tier} ${j.name}`);
      failed.set(j.source, f);
    }
  }
  return [...failed].map(([source, f]) => ({ point: `the harness ${source} does not load, and ${f.jobs.join(', ')} needs it: ${f.error}`, cure: CURES.line }));
}

// ---------------------------------------------------------------------------------------------------------------------
// (5) the machine stays awake

/** The variable the launcher tells its child by how `caffeinate` started: `started`, or what went wrong. */
export const AWAKE_VAR = 'PLAT_TIMING_AWAKE';
export const AWAKE = 'started';

/** What keeps the machine from staying awake through the run; null when nothing does (or on another system). */
export function awakeProblem(env: Readonly<Record<string, string | undefined>>, platform: string = process.platform): string | null {
  if (platform !== 'darwin') return null;
  const v = env[AWAKE_VAR];
  return v === AWAKE ? null : (v ?? 'the launcher started none');
}

// ---------------------------------------------------------------------------------------------------------------------
// all together

/** What a selection of bars needs beside the machine, the versions and the tree, which every run needs. */
export function needsOf(ids: readonly BarId[]): { readonly legs: readonly PhaseLeg[]; readonly harnesses: boolean } {
  if (ids.includes('tiers')) return { legs: ['node-arm64', 'node-x64-rosetta', 'chromium', 'firefox', 'webkit'], harnesses: true };
  return { legs: ids.includes('fusion') || ids.includes('site') ? ['chromium'] : [], harnesses: false };
}

/** The readings of the preflight (the script's own, or a test's planted ones). */
export interface PreflightReadings {
  readonly versions: () => HostRecord;
  readonly legs: LegPlanner;
  readonly startNode: NodeStart;
  readonly tree: TreeReader;
  readonly probe: HarnessProbe;
  readonly awake: () => string | null;
}

/** Every point at once, in the order of the head, and the tree as it was read. */
export async function preflight(ids: readonly BarId[], r: PreflightReadings, manifests: () => readonly TierManifest[], root: string): Promise<{ readonly points: RefusalPoint[]; readonly tree: TreeBlock | null }> {
  const needs = needsOf(ids);
  const t = treePoints(r.tree);
  const awake = r.awake();
  const points = [
    ...machinePoints(r.versions),
    ...(await legPoints(needs.legs, r.legs, r.startNode)),
    ...t.points,
    ...(needs.harnesses ? await harnessPoints(manifests(), root, r.probe) : []),
    ...(awake === null ? [] : [{ point: `caffeinate does not start, so the machine may sleep during the run: ${awake}`, cure: CURES.line }]),
  ];
  return { points, tree: t.tree };
}

/** The last line of the list (verbatim). */
export const NOT_READY_END = 'timing-phase: this is an answer, not a crash (pnpm adds a line with exit code 3); cure the points and run corepack pnpm bench:timing-phase --check again';

const capped = (line: string): string => {
  const one = line.replace(/\s*\n\s*/g, ' ');
  return one.length > LINE_CAP ? `${one.slice(0, LINE_CAP - 1)}…` : one;
};

/**
 * The printed list: a head, two lines a point, a last line. A leg's reason is printed up to its first semicolon; every
 * point stands whole in refusal.json. No line passes LINE_CAP.
 */
export function notReadyLines(points: readonly RefusalPoint[]): string[] {
  const short = (p: string): string => (p.startsWith('the leg ') ? p.split(';')[0] : p);
  return [
    `timing-phase: REFUSE (not-ready): ${String(points.length)} point${points.length === 1 ? '' : 's'}; nothing was measured and nothing in the tree was written`,
    ...points.flatMap((p) => [capped(`timing-phase: ${short(p.point)}`), capped(`timing-phase:   what to do: ${p.cure}`)]),
    NOT_READY_END,
  ];
}
