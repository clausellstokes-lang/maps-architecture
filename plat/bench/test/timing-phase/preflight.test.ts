// What the timing phase asks before its first act (M0-t-00 hardening round S3; Q255, Q262), read from its PRINTED lines:
// each point alone and all together, each with its cure; the tree the Mac's own steps may leave and the one they may
// not; `--check`, which needs no token and measures nothing; what an `--only` run asks; the tree and the partial record a
// run keeps; `caffeinate`, started by the launcher on macOS and bound to its pid. The machine, the legs, the two Node
// starts, git's answers and the harnesses are planted: no test opens a browser, reads the real tree's git, or runs a bar.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planCrossHostLeg, type CrossHostLegPlan } from '@plat/testkit';
import { afterAll, describe, expect, it } from 'vitest';
import { NO_REFERENCE_SCORE, writeReferenceScore, type HostRecord } from '../../src/host/index.js';
import { LINE_CAP } from '../../src/timing/output.js';
import { IDLE_MS } from '../../src/timing/harness.js';
import { BAR_IDS, PLAT_ROOT, run, runPhase, timingPhase, type DetectOptions, type PhaseContext, type Refusal, type TimingsRecord } from '../../src/timing-phase/index.js';
import { AWAKE_VAR, awakeProblem, childProbe, CURES, machinePoints, readTree, REFERENCE_MACHINE, type PhaseLeg, type TreeReading } from '../../src/timing-phase/preflight.js';
import { ownScoreProblems, SCORE_WRITTEN_BY } from '../../src/timing-phase/scoreFile.js';
import { NULL_SCORE_TEXT } from './scoreStates.js';
import { CLEAN_TREE, COMMIT, detector, fixtureContext, fixtureManifest, HOST, job, MAC, machine, macLegs, macNode, planted, PYTHON3, removeScratch, scoreCopy, scratch, sha256, tree } from './fixtures.js';

afterAll(() => removeScratch());

const END = 'timing-phase: this is an answer, not a crash (pnpm adds a line with exit code 3); cure the points and run corepack pnpm bench:timing-phase --check again';
const head = (n: number): string => `timing-phase: REFUSE (not-ready): ${String(n)} point${n === 1 ? '' : 's'}; nothing was measured and nothing in the tree was written`;

const C = {
  machine: 'this script runs on the reference Mac only',
  macos: 'an update cannot be taken back here: send this line to the session; the pins move by a round before the night',
  node: 'install Node v24.12.0 with the macOS installer of nodejs.org, which holds the arm64 and the x86_64 half, and open a new terminal window',
  rosetta: 'softwareupdate --install-rosetta, then install Node v24.12.0 with the macOS installer of nodejs.org, which holds the arm64 and the x86_64 half, and open a new terminal window',
  browser: 'restore the named folder of ~/Library/Caches/ms-playwright from a backup; without one, tell the session: nothing is downloaded without its ruling (C-0028)',
  tree: 'send this list to the session; do not delete, restore or stash anything',
  line: 'send this line to the session',
};

/** This script's own whole record, as its first act writes it. */
function ownScore(): Buffer {
  const path = scoreCopy(scratch());
  writeReferenceScore({ scores: [15.843, 15.831], calibrateVersion: 1, host: MAC, stamp: { readings: 'measured', reasons: [NO_REFERENCE_SCORE] } }, { writtenBy: `${SCORE_WRITTEN_BY}, PLAT_TIMING_TOKEN tok-1`, path });
  return readFileSync(path);
}

const treeOf = (...files: [status: string, file: string, bytes?: Buffer | string | null][]): (() => TreeReading) => () => ({
  commit: COMMIT,
  files: files.map(([status, file, bytes]) => ({ status, file, bytes: bytes === undefined || bytes === null ? null : Buffer.from(bytes) })),
});

const SCORE = 'bench/src/host/reference-score.json';
const absent = (leg: PhaseLeg): Promise<CrossHostLegPlan> =>
  leg === 'firefox' ? Promise.resolve({ leg, runnable: false, reason: "firefox's pinned build is not in the Playwright cache: no /cache/firefox-1522/firefox; never downloaded (C-0028) — on the reference Mac: corepack pnpm browsers:check" }) : macLegs(leg);
const mac = (extra: Partial<HostRecord>): (() => HostRecord) => () => ({ ...MAC, ...extra });

/** A harness job over an index in the fixture tree, and the root holding it. */
const withHarness = (): NonNullable<PhaseContext['tiers']> => {
  const root = tree({ 'scripts/ok.mjs': '', 'bench/src/broken/index.ts': 'export {};\n' });
  const c = fixtureContext();
  return { ...c.tiers, root, manifest: (t) => fixtureManifest(t, t === 'pr' ? [job('spike', ['u'], { kind: 'harness', source: 'bench/src/broken/' })] : []) };
};

/** Each planted fault alone: its point and its cure as printed. */
const ALONE: Record<string, [plant: () => Partial<PhaseContext>, point: string, cure: string]> = {
  'another processor': [() => ({ versions: mac({ cpu: 'Apple M2' }) }), 'the processor is Apple M2, not Apple M1', C.machine],
  'other cores': [() => ({ versions: mac({ cores: 10, performanceCores: 8, efficiencyCores: 2 }) }), 'it has 10 cores (8 performance, 2 efficiency), not 8 cores (4 performance, 4 efficiency)', C.machine],
  'another memory size': [() => ({ versions: mac({ memoryBytes: 8 * 1024 ** 3 }) }), 'it has 8.0 GiB of memory, not 16', C.machine],
  'a system update': [() => ({ versions: mac({ os: { name: 'macOS', version: '14.8.1', build: '23J30' } }) }), 'the system is macOS 14.8.1 build 23J30, not macOS 14.7.8 build 23H730', C.macos],
  'the build alone': [() => ({ versions: mac({ os: { name: 'macOS', version: '14.7.8', build: '23H999' } }) }), 'the system is macOS 14.7.8 build 23H999, not macOS 14.7.8 build 23H730', C.macos],
  'another Node': [() => ({ versions: mac({ node: 'v24.13.0' }) }), 'Node is v24.13.0, not v24.12.0', C.node],
  'the x86_64 half of Node': [() => ({ versions: mac({ arch: 'x64', kind: 'rosetta' }) }), 'Node runs as x64, not as arm64', C.node],
  'a machine that cannot be read': [() => ({ versions: () => { throw new Error('host: sysctl gave nothing'); } }), 'the machine cannot be read: host: sysctl gave nothing', C.machine],
  'a missing browser': [() => ({ legs: absent }), "the leg firefox cannot run: firefox's pinned build is not in the Playwright cache: no /cache/firefox-1522/firefox", C.browser],
  'a Node with one half': [() => ({ startNode: (c, a) => (a[0] === '-x86_64' ? 'arm64\n' : macNode(c, a)) }), 'the leg node-x64-rosetta answers "arm64", not x64 (arch -x86_64 /usr/local/bin/node -p process.arch)', C.rosetta],
  'no Rosetta': [() => ({ startNode: (c, a) => { if (a[0] === '-x86_64') throw new Error('Command failed: arch\narch: Bad CPU type in executable'); return macNode(c, a); } }), 'the leg node-x64-rosetta does not start (arch -x86_64 /usr/local/bin/node -p process.arch): Command failed: arch', C.rosetta],
  'an arm64 half that does not answer': [() => ({ startNode: (c, a) => (a[0] === '-arm64' ? '' : macNode(c, a)) }), 'the leg node-arm64 answers "", not arm64 (arch -arm64 /usr/local/bin/node -p process.arch)', C.node],
  'a foreign changed file': [() => ({ tree: treeOf([' M', 'packages/kernel/src/index.ts']) }), 'the tree: packages/kernel/src/index.ts is changed, and no step of the evening writes it', C.tree],
  'an untracked file': [() => ({ tree: treeOf(['??', 'notes; mine.txt']) }), 'the tree: notes; mine.txt is untracked, and no step of the evening writes it', C.tree],
  'another summary': [() => ({ tree: treeOf([' M', 'docs/build/summaries/M0-f-02b.json']) }), 'the tree: docs/build/summaries/M0-f-02b.json is changed, and no step of the evening writes it', C.tree],
  'a deleted summary': [() => ({ tree: treeOf([' D', 'docs/build/summaries/M0-d-06.json']) }), 'the tree: docs/build/summaries/M0-d-06.json is deleted, and no step of the evening writes it', C.tree],
  'a half-edited score': [() => ({ tree: treeOf([' M', SCORE, ownScore().toString().replace('"score": 15.837', '"score": 15.9')]) }), `the tree: ${SCORE} is changed and is no whole record of this script (score: not the mean of its two calibrate scores)`, C.tree],
  "another writer's score": [() => ({ tree: treeOf([' M', SCORE, ownScore().toString().replace('M0-t-01 through', 'me through')]) }), `the tree: ${SCORE} is changed and is no whole record of this script (writtenBy: not this script)`, C.tree],
  'a null form with another comment': [() => ({ tree: treeOf([' M', SCORE, NULL_SCORE_TEXT]) }), `the tree: ${SCORE} is changed and is no whole record of this script (score: null, and the file is changed)`, C.tree],
  'no git': [() => ({ tree: () => { throw new Error('spawnSync git ENOENT'); } }), 'the tree cannot be read: spawnSync git ENOENT', C.tree],
  'a harness that does not load': [() => ({ tiers: withHarness(), probe: () => Promise.reject(new Error("Cannot find package '@plat/kernel'")) }), "the harness bench/src/broken/ does not load, and tier:pr spike needs it: Cannot find package '@plat/kernel'", C.line],
  'a caffeinate that does not start': [() => ({ caffeinate: () => 'spawn /usr/bin/caffeinate ENOENT' }), 'caffeinate does not start, so the machine may sleep during the run: spawn /usr/bin/caffeinate ENOENT', C.line],
};

const refusalFile = (c: { out: string }): Refusal => JSON.parse(readFileSync(join(c.out, 'timing-phase', 'refusal.json'), 'utf8')) as Refusal;

describe('the third refusal, not-ready: before the idle, the detector and the first act; all its points at once', () => {
  it.each(Object.entries(ALONE))('%s alone: one point, its cure below it, exit 3; nothing written but refusal.json', async (_name, [plant, point, cure]) => {
    const runs: string[] = [];
    const sleeps: number[] = [];
    const seen: DetectOptions[] = [];
    let calibrated = 0;
    const c = fixtureContext({ runs, sleeps, detect: detector(() => machine(), seen), calibrate: () => (calibrated += 1), ...plant() });
    const score = sha256(c.scorePath);
    expect(await runPhase([], c)).toBe(3);
    expect(c.lines).toEqual([head(1), `timing-phase: ${point}`, `timing-phase:   what to do: ${cure}`, END]);
    const r = refusalFile(c);
    expect(r).toMatchObject({ refused: 'not-ready', kind: 'unlawful-state' });
    expect(r.points).toHaveLength(1);
    expect(r.points?.[0].point.startsWith(point)).toBe(true);
    expect(r.points?.[0].cure).toBe(cure);
    expect([runs, sleeps, seen, calibrated]).toEqual([[], [], [], 0]);
    expect(sha256(c.scorePath)).toBe(score);
    expect(existsSync(c.recordPath)).toBe(false);
    expect(existsSync(join(c.out, 'timing-phase', 'M0-timings.partial.json'))).toBe(false);
  });

  it('all together: every point in one list, the machine first; no line passes the cap; the whole reason stands in refusal.json', async () => {
    const long = `docs/${'x'.repeat(500)}.md`;
    const c = fixtureContext({
      versions: mac({ cpu: 'Apple M2', node: 'v22.0.0', os: { name: 'macOS', version: '15.0', build: '24A1' } }),
      legs: absent,
      startNode: () => 'arm64\n',
      tree: treeOf([' M', 'a.ts'], ['??', long], [' M', SCORE, '{']),
      tiers: withHarness(),
      probe: () => Promise.reject(new Error('no\nloader')),
      caffeinate: () => 'gone',
    });
    expect(await runPhase([], c)).toBe(3);
    const points = c.lines.slice(1, -1).filter((_, i) => i % 2 === 0);
    expect(c.lines[0]).toBe(head(10));
    expect(c.lines.at(-1)).toBe(END);
    expect(points.map((l) => l.slice('timing-phase: '.length, 'timing-phase: '.length + 24))).toEqual([
      'the processor is Apple M', 'the system is macOS 15.0', 'Node is v22.0.0, not v24', 'the leg node-x64-rosetta', 'the leg firefox cannot r',
      'the tree: a.ts is change', 'the tree: docs/xxxxxxxxx', 'the tree: bench/src/host', 'the harness bench/src/br', 'caffeinate does not star',
    ]);
    for (const l of c.lines) expect(l.length).toBeLessThanOrEqual(LINE_CAP);
    for (const l of c.lines) expect(l).not.toContain('\n');
    const r = refusalFile(c);
    expect(r.points).toHaveLength(10);
    expect(r.points?.[4].point).toContain('; never downloaded (C-0028) — on the reference Mac: corepack pnpm browsers:check');
    expect(r.points?.[6].point).toContain(long);
  });

  it('another machine is a point too: this container by its real host record, and a machine that differs in every field', () => {
    if (HOST.cpu !== 'Apple M1') expect(machinePoints(() => HOST).map((p) => p.cure)).toContain(C.machine);
    const other: HostRecord = { ...MAC, cpu: 'AMD', cores: 4, performanceCores: null, efficiencyCores: null, memoryBytes: 1024 ** 3, os: { name: 'linux', version: '6.1', build: '' }, node: 'v20.0.0', arch: 'x64', kind: 'native-x64' };
    expect(machinePoints(() => other).map((p) => p.cure)).toEqual([C.machine, C.machine, C.machine, C.machine, C.node, C.machine]);
    expect(machinePoints(() => MAC)).toEqual([]);
  });

  it('the cures are these texts', () => {
    expect(CURES).toEqual(C);
  });

  it('the order of a start: the arguments, the token, the points, the 30 s idle, the detector, the first act', async () => {
    const events: string[] = [];
    const log = <T>(name: string, value: T): T => (events.push(name), value);
    const read = detector();
    const c = fixtureContext({
      versions: () => log('points', MAC),
      sleep: (ms) => log(`sleep ${String(ms)}`, Promise.resolve()),
      detect: (o) => log('detect', read(o)),
      calibrate: () => log('calibrate', 100),
    });
    expect(await runPhase(['--fast'], c)).toBe(64);
    expect(await runPhase([], { ...c, env: {} })).toBe(3);
    expect(events).toEqual([]);
    expect((await timingPhase([], c)).kind).toBe('ran');
    expect(events.slice(0, 7)).toEqual(['points', `sleep ${String(IDLE_MS)}`, 'detect', `sleep ${String(IDLE_MS)}`, 'detect', 'calibrate', 'calibrate']);
  });
});

describe('the pins of the machine stand once in the sources, equal to the two tests that pin them', () => {
  const text = (rel: string): string => readFileSync(join(PLAT_ROOT, rel), 'utf8');
  const one = (s: string, re: RegExp): string => {
    const m = re.exec(s);
    if (m === null) throw new Error(`no ${String(re)}`);
    return m[1];
  };

  it('host.test.ts: every field its expectations name', () => {
    const t = text('bench/test/host/host.test.ts');
    const m = REFERENCE_MACHINE;
    expect(one(t, /expect\(h\.cpu\)\.toBe\('([^']+)'\)/)).toBe(m.cpu);
    expect(Number(one(t, /expect\(h\.cores\)\.toBe\((\d+)\)/))).toBe(m.cores);
    expect(Number(one(t, /expect\(h\.performanceCores\)\.toBe\((\d+)\)/))).toBe(m.performanceCores);
    expect(Number(one(t, /expect\(h\.efficiencyCores\)\.toBe\((\d+)\)/))).toBe(m.efficiencyCores);
    expect(Number(one(t, /expect\(h\.memoryBytes\)\.toBe\((\d+) \* GIB\)/))).toBe(m.memoryGib);
    for (const k of ['name', 'version', 'build'] as const) expect(one(t, new RegExp(`expect\\(h\\.os\\.${k}\\)\\.toBe\\('([^']+)'\\)`))).toBe(m.os[k]);
    expect(one(t, /expect\(h\.node\)\.toBe\('([^']+)'\)/)).toBe(m.node);
    expect(one(t, /expect\(h\.arch\)\.toBe\('([^']+)'\)/)).toBe(m.arch);
  });

  it("calibrate.test.ts: its processor and its printed host line", () => {
    const t = text('bench/test/calibrate/calibrate.test.ts');
    const m = REFERENCE_MACHINE;
    expect(one(t, /host\.cpu\)\.toBe\('([^']+)'\)/)).toBe(m.cpu);
    expect(one(t, /startsWith\('calibrate: host ([^']+)'\)/)).toBe(`${m.cpu}, ${String(m.cores)} cores (${String(m.performanceCores)}P + ${String(m.efficiencyCores)}E), ${String(m.memoryGib)} GiB, ${m.os.name} ${m.os.version}`);
  });
});

describe("the tree: what the evening's own steps write passes and is named in the record", () => {
  it('the three files and a score this script wrote: the run goes on; the record and every rerun block name the commit and the changed files; the tree is read once', async () => {
    const score = ownScore();
    let reads = 0;
    const files = treeOf([' M', 'docs/build/summaries/M0-d-06.json', '{"a":1}\n'], [' M', 'docs/build/summaries/M0-d-09.json', 'x'], ['??', 'docs/build/M0-timings.json', 'y'], [' M', SCORE, score]);
    const c = fixtureContext({ tree: () => ((reads += 1), files()) });
    expect((await timingPhase([], c)).kind).toBe('ran');
    expect(reads).toBe(1);
    expect((await timingPhase(['--only', 'insert'], { ...c, tree: () => ({ ...CLEAN_TREE, commit: 'f'.repeat(40) }) })).kind).toBe('ran');
    const r = JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord;
    expect(r.tree?.commit).toBe(COMMIT);
    expect(r.tree?.changed.map((f) => f.file)).toEqual(['docs/build/summaries/M0-d-06.json', 'docs/build/summaries/M0-d-09.json', 'docs/build/M0-timings.json', SCORE]);
    const p = join(scratch(), 'x');
    writeFileSync(p, score);
    expect(r.tree?.changed[3].sha256).toBe(sha256(p));
    expect(r.rerun[0].tree).toEqual({ commit: 'f'.repeat(40), changed: [] });
    expect(r.seams).toEqual(expect.arrayContaining(['versions', 'legs', 'startNode', 'tree', 'probe', 'caffeinate']));
  });

  it('each planted reading of the preflight alone makes a record `built`', async () => {
    const c = fixtureContext();
    const only = (seam: Partial<PhaseContext>): PhaseContext => ({ ...c, ...seam });
    const r = await timingPhase(['--only', 'insert'], only({}));
    expect(r.kind === 'ran' && r.record.readings).toBe('built');
    const src = readFileSync(join(PLAT_ROOT, 'bench', 'src', 'timing-phase', 'index.ts'), 'utf8');
    expect(src).toMatch(/builtSeams = seams\.filter\(\(s\) => !\['rows', 'referenceScorePath', 'recordPath', 'env'\]\.includes\(s\)\)/);
  });

  it("a whole record of this script is one; the script signs what it writes so", async () => {
    expect(ownScoreProblems(ownScore().toString())).toEqual([]);
    const c = fixtureContext();
    await timingPhase([], c);
    expect(ownScoreProblems(readFileSync(c.scorePath, 'utf8'))).toEqual([]);
  });

  /** Runs `f` with a planted `git` first on PATH: it logs its arguments and answers from `answers`, or fails. */
  function withGit<T>(answers: { commit?: string; prefix?: string; status?: string; fail?: string }, f: (log: () => string[]) => T): T {
    const bin = scratch();
    writeFileSync(join(bin, 'status'), answers.status ?? '');
    writeFileSync(
      join(bin, 'git'),
      `#!/bin/sh\necho "$*" >> '${bin}/log'\n${answers.fail === undefined ? '' : `echo '${answers.fail}' >&2; exit 128\n`}case "$*" in\n*'rev-parse HEAD') echo '${answers.commit ?? COMMIT}';;\n*--show-prefix) echo '${answers.prefix ?? 'plat/'}';;\n*status*) cat '${bin}/status';;\n*) exit 64;;\nesac\n`,
      { mode: 0o755 },
    );
    const path = process.env['PATH'];
    process.env['PATH'] = `${bin}${delimiter}${path ?? ''}`;
    try {
      return f(() => readFileSync(join(bin, 'log'), 'utf8').trim().split('\n'));
    } finally {
      process.env['PATH'] = path;
    }
  }

  it("the reader asks git for the commit and the porcelain status of plat/, takes no lock, and reads the excepted files' bytes only", () => {
    const root = tree({ 'docs/build/M0-timings.json': 'T', [SCORE]: 'S', 'a b.ts': 'A' });
    const status = [' M plat/a b.ts', `M  plat/${SCORE}`, '?? plat/docs/build/M0-timings.json', ' D plat/docs/build/summaries/M0-d-06.json', ''].join('\0');
    withGit({ status }, (log) => {
      const t = readTree(root);
      expect(t.commit).toBe(COMMIT);
      expect(t.files.map((f) => [f.status, f.file, f.bytes?.toString() ?? null])).toEqual([
        [' M', 'a b.ts', null],
        ['M ', SCORE, 'S'],
        ['??', 'docs/build/M0-timings.json', 'T'],
        [' D', 'docs/build/summaries/M0-d-06.json', null],
      ]);
      expect(log()).toEqual(['--no-optional-locks rev-parse HEAD', '--no-optional-locks rev-parse --show-prefix', '--no-optional-locks status --porcelain --untracked-files=all --no-renames -z -- .']);
    });
    withGit({ status: '', prefix: '' }, () => expect(readTree(root).files).toEqual([]));
  });

  it('a git that fails, answers no commit, or answers a line of another form is never a clean tree', () => {
    const root = scratch();
    withGit({ fail: 'fatal: not a git repository' }, () => expect(() => readTree(root)).toThrow(/not a git repository/));
    withGit({ commit: 'HEAD' }, () => expect(() => readTree(root)).toThrow(/rev-parse HEAD answers/));
    withGit({ status: 'garbage\0' }, () => expect(() => readTree(root)).toThrow(/another form/));
    withGit({ status: '?? elsewhere/x\0' }, () => expect(() => readTree(root)).toThrow(/another form/));
  });

  it('the script itself reads plat/ through it: git failing is a point, with what git said', async () => {
    const c = fixtureContext({ tree: undefined });
    let code = 0;
    const bin = scratch();
    writeFileSync(join(bin, 'git'), "#!/bin/sh\necho 'fatal: not a git repository' >&2; exit 128\n", { mode: 0o755 });
    const path = process.env['PATH'];
    process.env['PATH'] = `${bin}${delimiter}${path ?? ''}`;
    try {
      code = await runPhase([], c);
    } finally {
      process.env['PATH'] = path;
    }
    expect(code).toBe(3);
    expect(c.lines[1]).toBe('timing-phase: the tree cannot be read: Command failed: git --no-optional-locks rev-parse HEAD fatal: not a git repository');
  });
});

describe('--check: the order of a start without the token and without the first act (S3)', () => {
  const asked = (extra: Partial<PhaseContext> = {}) => {
    const sleeps: number[] = [];
    const seen: DetectOptions[] = [];
    const runs: string[] = [];
    let calibrated = 0;
    const c = fixtureContext({ env: {}, sleeps, runs, detect: detector(() => machine(), seen), calibrate: () => (calibrated += 1), ...extra });
    return { c, sleeps, seen, runs, calibrated: () => calibrated };
  };

  it('a ready machine: no token needed, one idle, the detector asked with the load, `ready`, exit 0; no calibrate, no bar, nothing written', async () => {
    const a = asked();
    const before = sha256(a.c.scorePath);
    expect(await runPhase(['--check'], a.c)).toBe(0);
    expect(a.c.lines.at(-1)).toBe('timing-phase: ready');
    expect(a.c.lines[0]).toBe('timing-phase: the machine and the tree are ready; the browsers are present; that they start is shown by corepack pnpm bench -- crosshost run kernel');
    expect(a.c.lines).toContain('timing-phase: the detector names nothing: no other process, no load, AC power');
    // the two receipt sections last, a note that decides nothing (the fixture tree has none)
    expect(a.c.lines.slice(-3, -1).map((l) => l.slice(0, 66))).toEqual(['timing-phase: the receipts of tier:nightly: NOT USABLE, its figure ', 'timing-phase: the receipts of tier:milestone: NOT USABLE, its figur'].map((l) => l.slice(0, 66)));
    expect(a.sleeps).toEqual([IDLE_MS]);
    expect(a.seen).toEqual([{ ownPids: [], checkLoad: true }]);
    expect([a.runs, a.calibrated()]).toEqual([[], 0]);
    expect(sha256(a.c.scorePath)).toBe(before);
    expect(existsSync(a.c.recordPath)).toBe(false);
    expect(existsSync(join(a.c.out, 'timing-phase', 'refusal.json'))).toBe(false);
  });

  it('it does not stop at the first list: the points, then after the idle what the detector names, battery and load among it; exit 3', async () => {
    const a = asked({ versions: mac({ node: 'v24.13.0' }), detect: detector(() => machine([PYTHON3], { power: 'battery', loadAverage: 3 })) });
    expect(await runPhase(['--check'], a.c)).toBe(3);
    const at = (l: string): number => a.c.lines.indexOf(l);
    expect(a.c.lines.slice(0, 4)).toEqual([head(1), 'timing-phase: Node is v24.13.0, not v24.12.0', `timing-phase:   what to do: ${C.node}`, END]);
    expect(at('timing-phase: REFUSE (contended-machine): the detector names 3 thing(s) on the machine (C-0103)')).toBeGreaterThan(3);
    for (const l of ['load average 3.00 > 1.5', `process: python3 (python3, pid ${String(PYTHON3.pid)})`, 'power: battery']) expect(at(`timing-phase:   ${l}`), l).toBeGreaterThan(4);
    expect(a.c.lines).not.toContain('timing-phase: ready');
    expect(a.sleeps).toEqual([IDLE_MS]);
    expect(refusalFile(a.c)).toMatchObject({ refused: 'not-ready', reasons: expect.arrayContaining(['power: battery']) });
  });

  it('battery alone: exit 3, contended-machine', async () => {
    const a = asked({ detect: detector(() => machine([], { power: 'battery' })) });
    expect(await runPhase(['--check'], a.c)).toBe(3);
    expect(refusalFile(a.c)).toMatchObject({ refused: 'contended-machine', reasons: ['power: battery'] });
  });

  it('--check --only asks what those bars need; --check with --list, and a bad bar, are usage errors (64), in the launcher too', async () => {
    const a = asked({ legs: absent });
    expect(await runPhase(['--check', '--only', 'insert'], a.c)).toBe(0);
    expect(a.c.lines.some((l) => l.includes('receipts'))).toBe(false);
    expect(await runPhase(['--check', '--only', 'tiers'], a.c)).toBe(3);
    for (const args of [['--check', '--list'], ['--list', '--check'], ['--check', '--only', 'nope']]) {
      expect(await runPhase(args, asked().c)).toBe(64);
      expect(await run(args, asked().c)).toBe(64);
    }
  });
});

describe('what an --only run asks', () => {
  it('the machine, the versions and the tree always; Chromium for fusion and site; every leg and the harnesses for tiers', async () => {
    const needs: Record<string, [legs: string[], harnesses: boolean]> = Object.fromEntries(BAR_IDS.map((id) => [id, [[], false]]));
    needs['fusion'] = needs['site'] = [['chromium'], false];
    needs['tiers'] = [['node-arm64', 'node-x64-rosetta', 'chromium', 'firefox', 'webkit'], true];
    for (const id of BAR_IDS) {
      const legs: string[] = [];
      const probed: string[] = [];
      const always: string[] = [];
      const c = fixtureContext({
        legs: (l) => (legs.push(l), macLegs(l)),
        versions: () => (always.push('machine'), MAC),
        tree: () => (always.push('tree'), CLEAN_TREE),
        tiers: withHarness(),
        probe: (i) => (probed.push(i), Promise.resolve(true)),
      });
      expect((await timingPhase(['--only', id], c)).kind, id).toBe('ran');
      expect([legs, probed.length === 1, always.sort()], id).toEqual([...needs[id], ['machine', 'tree']]);
    }
  });

  it('each harness is asked ONCE for the whole run: the preflight, both runs of tier:pr and the projected tiers share the answer', async () => {
    const probed: string[] = [];
    const tiers = withHarness();
    const harness = job('spike', ['u'], { kind: 'harness', source: 'bench/src/broken/' });
    const c = fixtureContext({ tiers: { ...tiers, manifest: (t) => fixtureManifest(t, [harness]) }, probe: (i) => (probed.push(i), Promise.resolve(true)) });
    const o = await timingPhase(['--only', 'tiers'], c);
    expect(o.kind === 'ran' && o.bars[0].tiers?.[0].covers).toMatch(/^the sum over the 4 built job\(s\)/);
    expect(probed).toEqual([join(tiers.root as string, 'bench', 'src', 'broken', 'index.ts')]);
  });
});

describe("the harness probe's child (the units' own loader)", () => {
  it('says whether an index exports `run`, whatever it prints as it loads, and gives the load error of one that fails', async () => {
    const dir = scratch();
    const index = (name: string, text: string): string => {
      mkdirSync(join(dir, name), { recursive: true });
      writeFileSync(join(dir, name, 'index.mts'), text);
      return join(dir, name, 'index.mts');
    };
    const ask = childProbe(PLAT_ROOT);
    expect(await ask(index('yes', "console.log('loading');\nexport const run = (): number => 0;\n"))).toBe(true);
    expect(await ask(index('no', 'export const other = 1;\n'))).toBe(false);
    await expect(ask(index('bad', "import './none.js';\nexport const run = 1;\n"))).rejects.toThrow(/none\.js/);
    await expect(ask(index('exits', 'process.exit(5);\n'))).rejects.toThrow(/the child that asks it failed/);
  }, 120_000);
});

describe('the partial record: after every bar, under PLAT_BENCH_OUT, never in docs/build/', () => {
  it('a run cut short after its first bars leaves what it measured, finishedAt null; the record file is written once, at the end', async () => {
    const c = fixtureContext();
    const partial = join(c.out, 'timing-phase', 'M0-timings.partial.json');
    const seen: { bars: string[]; finishedAt: string | null; record: boolean }[] = [];
    const look = (): void => {
      const r = existsSync(partial) ? (JSON.parse(readFileSync(partial, 'utf8')) as TimingsRecord) : null;
      seen.push({ bars: r?.bars.map((b) => b.id) ?? [], finishedAt: r === null ? 'none' : r.finishedAt, record: existsSync(c.recordPath) });
    };
    const groups = { ...c.groups };
    for (const id of ['insert', 'splitFace', 'corridorUnion']) {
      const g = groups[id];
      groups[id] = { ...g, plans: g.plans?.map((p) => ({ ...p, run: (h) => (look(), p.run(h)) })) };
    }
    expect((await timingPhase([], { ...c, groups })).kind).toBe('ran');
    expect(seen).toEqual([
      { bars: [], finishedAt: 'none', record: false },
      { bars: ['insert'], finishedAt: null, record: false },
      { bars: ['insert', 'splitFace'], finishedAt: null, record: false },
    ]);
    const last = JSON.parse(readFileSync(partial, 'utf8')) as TimingsRecord;
    const record = JSON.parse(readFileSync(c.recordPath, 'utf8')) as TimingsRecord;
    expect(last).toEqual({ ...record, finishedAt: null });
    expect(record.finishedAt).not.toBeNull();
    expect(existsSync(join(PLAT_ROOT, 'docs', 'build', 'M0-timings.partial.json'))).toBe(false);
  });

  it('an --only run keeps its bars in a rerun block there too', async () => {
    const c = fixtureContext({ groups: { ...fixtureContext().groups, digest: planted('digest', []) } });
    expect((await timingPhase(['--only', 'insert,digest'], c)).kind).toBe('ran');
    const p = JSON.parse(readFileSync(join(c.out, 'timing-phase', 'M0-timings.partial.json'), 'utf8')) as TimingsRecord;
    expect(p.rerun.map((b) => b.bars.map((x) => x.id))).toEqual([['insert', 'digest']]);
    expect(p).toMatchObject({ finishedAt: null, bars: [] });
  });
});

describe('the machine stays awake: caffeinate, started by the launcher on macOS, bound to its pid', () => {
  const AWAKE_LINE = 'timing-phase: the machine is kept awake until the run ends; leave the lid open and the power cable in';
  const launcher = (platform: string, problem: string | null = null) => {
    const events: string[] = [];
    let env: Readonly<Record<string, string | undefined>> = {};
    const c = fixtureContext({
      env: { PLAT_TIMING_TOKEN: 't', [AWAKE_VAR]: 'stale' },
      launch: {
        platform,
        bundle: (outfile) => (events.push('bundle'), Promise.resolve({ outfile, errors: 0, warnings: 0, bytes: 1, sha256: '', keepNames: 0, debugFlagLeft: false })),
        caffeinate: (command, args) => (events.push([command, ...args].join(' ')), Promise.resolve(problem)),
        spawn: (argv, e) => ((env = e), events.push(`child ${argv.slice(1).join(' ')}`), Promise.resolve(0)),
      },
    });
    return { c, events, env: () => env };
  };

  it('macOS: the exact command before the one child, whose arguments stay [bundle, ...args]; the line printed; the child told', async () => {
    for (const args of [[], ['--check'], ['--only', 'insert']]) {
      const l = launcher('darwin');
      expect(await run(args, l.c)).toBe(0);
      expect(l.events).toEqual(['bundle', `/usr/bin/caffeinate -i -s -w ${String(process.pid)}`, `child ${args.join(' ')}`]);
      expect(l.c.lines.filter((x) => x === AWAKE_LINE)).toHaveLength(1);
      expect(l.env()[AWAKE_VAR]).toBe('started');
    }
  });

  it('another system starts none and says none; nor do --list and a usage error on macOS', async () => {
    const l = launcher('linux');
    expect(await run([], l.c)).toBe(0);
    expect(l.events).toEqual(['bundle', 'child ']);
    expect(l.env()[AWAKE_VAR]).toBeUndefined();
    expect(l.c.lines).not.toContain(AWAKE_LINE);
    for (const args of [['--list'], ['--fast'], ['--check', '--list']]) {
      const m = launcher('darwin');
      await run(args, m.c);
      expect(m.events).toEqual([]);
    }
  });

  it('a start that fails is told to the child, which lists it with its other points', async () => {
    const l = launcher('darwin', 'spawn /usr/bin/caffeinate ENOENT');
    await run([], l.c);
    expect(l.env()[AWAKE_VAR]).toBe('spawn /usr/bin/caffeinate ENOENT');
    expect(l.c.lines).not.toContain(AWAKE_LINE);
    expect(awakeProblem(l.env(), 'darwin')).toBe('spawn /usr/bin/caffeinate ENOENT');
    expect(awakeProblem({}, 'darwin')).toBe('the launcher started none');
    expect(awakeProblem({ [AWAKE_VAR]: 'started' }, 'darwin')).toBeNull();
    expect(awakeProblem({}, 'linux')).toBeNull();
  });

  it.runIf(process.platform !== 'darwin')('the real start, on a machine without the command: what went wrong, never a throw', async () => {
    const l = launcher('darwin');
    await run([], { ...l.c, launch: { ...l.c.launch, caffeinate: undefined } });
    expect(l.env()[AWAKE_VAR]).toMatch(/ENOENT/);
  });
});

describe("the script's own readings of the legs", () => {
  it("are M0-d-06's plans (planCrossHostLeg), and the child script asks harnesses from plat/", () => {
    const src = readFileSync(join(PLAT_ROOT, 'bench', 'src', 'timing-phase', 'preflight.ts'), 'utf8');
    expect(src).toContain('realLegPlan: LegPlanner = (leg) => planCrossHostLeg(leg)');
    expect(typeof planCrossHostLeg).toBe('function');
    expect(existsSync(fileURLToPath(new URL('../../src/timing-phase/harnessProbe.ts', import.meta.url)))).toBe(true);
  });
});
