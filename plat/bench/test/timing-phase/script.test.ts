// M0-t-00's script tests on FIXTURE bars (C-0103, C-0075, C-0080, C-0115): two of the three designed refusals (the
// third, a machine or tree that is not ready, is preflight.test.ts's) — no
// PLAT_TIMING_TOKEN, and the detector naming another process (a planted python3 and a planted Chromium outside
// `ownPids`, and a real python3 child read by the real detector) — the token recorded; every timingBars row of
// M0-work.json in the record exactly once; the first act writing reference-score.json once (a scratch copy under
// PLAT_BENCH_OUT, never the committed file) and a second run leaving it unchanged; `--only` running exactly the named
// bars and never rewriting the score. No test runs a real bar, a real tier or the browser.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { afterAll, describe, expect, it } from 'vitest';
import { REFERENCE_SCORE_PATH } from '../../src/host/index.js';
import { ancestors, baseName, sampleMachine, type MachineSample, type ProcessRow } from '../../src/timing/contention.js';
import { IDLE_MS } from '../../src/timing/harness.js';
import { BAR_IDS, readTimingBars, runPhase, timingPhase, WORK_PATH, type DetectOptions, type PhaseContext, type TimingsRecord } from '../../src/timing-phase/index.js';
import { CHROMIUM_ROW, detector, fixtureContext, HOST, machine, PYTHON3, removeScratch, sha256 } from './fixtures.js';

/**
 * The script's own launch on a real start (the checker's B1, ps snapshots on this machine): the `corepack pnpm` node
 * process an ANCESTOR of this process, and the tsx loader's esbuild service a CHILD of it — both at ≥ 10 % CPU while
 * the start-up transpile runs (`hot`), both idle 30 s later. M0-f-01's detector exempts them from the kind clause only
 * (C-0138), so a reading taken at start-up names them by the CPU clause.
 */
const ANCESTOR_PID = 4_000_010;
const LOADER_PID = 4_000_011;
function launch(hot: boolean, rows: ProcessRow[] = []): MachineSample {
  return machine([], {
    processes: [
      { pid: ANCESTOR_PID, ppid: 1, pcpu: hot ? 13.8 : 0.4, comm: 'node' },
      { pid: process.pid, ppid: ANCESTOR_PID, pcpu: hot ? 76.6 : 0.2, comm: 'node' },
      { pid: LOADER_PID, ppid: process.pid, pcpu: hot ? 77 : 1.2, comm: '/p/node_modules/@esbuild/linux-x64/bin/esbuild' },
      ...rows,
    ],
  });
}

/** A context whose detector reads the start-up machine until §12.1's 30 s idle has been waited, then `after`. */
function startUp(after: ProcessRow[] = []): { c: ReturnType<typeof fixtureContext>; events: string[]; seen: DetectOptions[] } {
  const events: string[] = [];
  const seen: DetectOptions[] = [];
  let idled = false;
  const read = detector(() => launch(!idled, after), seen);
  const c = fixtureContext({
    // the machine is quiet only once the wait has ELAPSED (resolved), so a wait not awaited reads the start-up machine
    sleep: (ms) => {
      events.push(`sleep ${String(ms)}`);
      return Promise.resolve().then(() => {
        if (ms >= IDLE_MS) idled = true;
      });
    },
    detect: (o) => {
      events.push('detect');
      return read(o);
    },
  });
  return { c, events, seen };
}

/** The live-table test's timeout; its one wait, the poll for the child's row, is bounded by half of it. */
const REAL_TEST_MS = 30_000;
/** The two lawful forms of a named process's reason (C-0103), each capturing the pid: a listed kind, the CPU clause. */
const KIND_REASON = /^process: (?:chrome|chromium|edge|brave|arc|opera|vivaldi|firefox|safari|webkit|node|python3?|bench|tsc|vitest|esbuild) \(.+, pid (\d+)\)$/;
const CPU_REASON = /^process: .+ \(pid (\d+)\) at ≥ 10 % CPU$/;

/** One process name per kind `processKind` can return, by its kind: the kinds `KIND_REASON` has to name. */
const KIND_ROWS: Readonly<Record<string, string>> = {
  chrome: '/opt/google/chrome/chrome',
  chromium: '/usr/bin/chromium-browser',
  edge: '/opt/microsoft/msedge/msedge',
  brave: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  arc: '/Applications/Arc.app/Contents/MacOS/Arc',
  opera: '/Applications/Opera.app/Contents/MacOS/Opera',
  vivaldi: '/Applications/Vivaldi.app/Contents/MacOS/Vivaldi',
  firefox: '/usr/lib/firefox/firefox',
  safari: '/Applications/Safari.app/Contents/MacOS/Safari',
  webkit: '/usr/libexec/webkit2gtk-4.1/WebKitWebProcess',
  node: '/usr/local/bin/node',
  python3: '/usr/bin/python3.12',
  python: '/usr/bin/python2.7',
  bench: 'bench',
  tsc: 'tsc',
  vitest: 'vitest',
  esbuild: '/x/node_modules/@esbuild/linux-x64/bin/esbuild',
};

const CONTENTION_SRC = fileURLToPath(new URL('../../src/timing/contention.ts', import.meta.url));

/**
 * The kinds the text of contention.ts lets `processKind` return, sorted, each once: a returned literal; `kind`, the
 * second member of each BROWSER_BUNDLES row; `base` where its `if` compares it with literals. A return of any other
 * form throws: a kind this reading cannot see would make the list incomplete.
 */
function kindsReturned(text: string): string[] {
  const sf = ts.createSourceFile('contention.ts', text, ts.ScriptTarget.ES2022, true);
  const bundles: string[] = [];
  let fn: ts.FunctionDeclaration | undefined;
  for (const s of sf.statements) {
    if (ts.isFunctionDeclaration(s) && s.name?.text === 'processKind') fn = s;
    if (!ts.isVariableStatement(s)) continue;
    for (const d of s.declarationList.declarations) {
      if (d.name.getText(sf) !== 'BROWSER_BUNDLES' || d.initializer === undefined || !ts.isArrayLiteralExpression(d.initializer)) continue;
      for (const row of d.initializer.elements) {
        const kind = ts.isArrayLiteralExpression(row) ? row.elements[1] : undefined;
        if (kind === undefined || !ts.isStringLiteral(kind)) throw new Error(`a BROWSER_BUNDLES row of no literal kind: ${row.getText(sf)}`);
        bundles.push(kind.text);
      }
    }
  }
  if (fn?.body === undefined || bundles.length === 0) throw new Error('contention.ts holds no processKind, or no BROWSER_BUNDLES rows');
  /** The literals `base` is compared with in a condition of `base === '…'` joined by `||`. */
  const compared = (e: ts.Expression): string[] => {
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.BarBarToken) return [...compared(e.left), ...compared(e.right)];
    if (ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken && e.left.getText(sf) === 'base' && ts.isStringLiteral(e.right)) return [e.right.text];
    throw new Error(`processKind returns \`base\` under a condition of another form: ${e.getText(sf)}`);
  };
  const kinds = new Set<string>();
  const visit = (n: ts.Node): void => {
    if (ts.isReturnStatement(n)) {
      const e = n.expression;
      const over = ts.findAncestor(n, ts.isForOfStatement);
      if (e !== undefined && ts.isStringLiteral(e)) kinds.add(e.text);
      else if (e?.getText(sf) === 'kind' && over?.expression.getText(sf) === 'BROWSER_BUNDLES') for (const k of bundles) kinds.add(k);
      else if (e?.getText(sf) === 'base' && ts.isIfStatement(n.parent)) for (const k of compared(n.parent.expression)) kinds.add(k);
      else if (e?.kind !== ts.SyntaxKind.NullKeyword) throw new Error(`processKind returns a kind this reading does not know: ${n.getText(sf)}`);
    }
    ts.forEachChild(n, visit);
  };
  visit(fn.body);
  return [...kinds].sort();
}

const COMMITTED_SCORE = sha256(REFERENCE_SCORE_PATH);
afterAll(() => {
  removeScratch();
  // no test writes the committed reference-score.json (C-0105, C-0115)
  expect(sha256(REFERENCE_SCORE_PATH)).toBe(COMMITTED_SCORE);
});

const recordOf = (path: string): TimingsRecord => JSON.parse(readFileSync(path, 'utf8')) as TimingsRecord;

describe('the token (C-0103): the script refuses to start without PLAT_TIMING_TOKEN, and records it', () => {
  it('no token (absent, empty, blank): REFUSE no-token naming the alternative; nothing measured, nothing written', async () => {
    for (const env of [{}, { PLAT_TIMING_TOKEN: '' }, { PLAT_TIMING_TOKEN: '   ' }]) {
      const runs: string[] = [];
      const sleeps: number[] = [];
      const c = fixtureContext({ env, runs, sleeps });
      const before = sha256(c.scorePath);
      const o = await timingPhase([], c);
      expect(o.kind).toBe('refused');
      if (o.kind !== 'refused') continue;
      expect(o.refusal.refused).toBe('no-token');
      expect(o.refusal.kind).toBe('unlawful-state');
      expect(o.refusal.message).toContain('PLAT_TIMING_TOKEN');
      expect(o.refusal.alternative).toMatch(/^set PLAT_TIMING_TOKEN=/);
      expect(runs).toEqual([]);
      expect(sleeps).toEqual([]);
      expect(sha256(c.scorePath)).toBe(before);
      expect(existsSync(c.recordPath)).toBe(false);
    }
  });

  it('the command exits 3 on the refusal and writes the typed refusal to PLAT_BENCH_OUT', async () => {
    const c = fixtureContext({ env: {} });
    expect(await runPhase([], c)).toBe(3);
    const r = JSON.parse(readFileSync(join(c.out, 'timing-phase', 'refusal.json'), 'utf8')) as { refused: string };
    expect(r.refused).toBe('no-token');
    expect(c.lines.some((l) => l.startsWith('timing-phase: REFUSE (no-token)'))).toBe(true);
    expect(c.lines.some((l) => l.includes('the alternative: set PLAT_TIMING_TOKEN='))).toBe(true);
  });

  it('with a token it runs and the record keeps the token (the full record and an --only re-run block)', async () => {
    const c = fixtureContext({ env: { PLAT_TIMING_TOKEN: 'tok-2026-10-27-a' } });
    const o = await timingPhase([], c);
    expect(o.kind).toBe('ran');
    expect(recordOf(c.recordPath).token).toBe('tok-2026-10-27-a');
    const o2 = await timingPhase(['--only', 'insert'], { ...c, env: { PLAT_TIMING_TOKEN: ' tok-T2 ' } });
    expect(o2.kind).toBe('ran');
    const r = recordOf(c.recordPath);
    expect(r.token).toBe('tok-2026-10-27-a');
    expect(r.rerun.map((b) => b.token)).toEqual(['tok-T2']);
  });
});

describe('the detector (C-0103): the script refuses while another process of the listed kinds or at ≥ 10 % CPU runs outside ownPids', () => {
  const refusedBy = async (rows: Parameters<typeof machine>[0]): Promise<{ reasons: readonly string[]; message: string } | null> => {
    const runs: string[] = [];
    const events: string[] = [];
    const read = detector(() => machine(rows));
    const c = fixtureContext({
      detect: (o) => {
        events.push('detect');
        return read(o);
      },
      sleep: (ms) => {
        events.push(`sleep ${String(ms)}`);
        return Promise.resolve();
      },
      runs,
    });
    const before = sha256(c.scorePath);
    const o = await timingPhase([], c);
    // the preflight's reading is taken after §12.1's 30 s idle (C-0440 (10), B1), and refuses on what it reads then
    expect(events.slice(0, 2)).toEqual([`sleep ${String(IDLE_MS)}`, 'detect']);
    if (o.kind !== 'refused') return null;
    // refused by the PREFLIGHT itself: one idle, one reading, nothing after it (never left to the first act's attempts)
    expect(events).toEqual([`sleep ${String(IDLE_MS)}`, 'detect']);
    expect(o.refusal.refused).toBe('contended-machine');
    expect(o.refusal.alternative).toMatch(/^stop the processes named/);
    expect(runs).toEqual([]);
    expect(sha256(c.scorePath)).toBe(before);
    expect(existsSync(c.recordPath)).toBe(false);
    return { reasons: o.refusal.reasons, message: o.refusal.message };
  };

  it('a planted python3 outside ownPids: REFUSE contended-machine naming it', async () => {
    const r = await refusedBy([PYTHON3]);
    expect(r).not.toBeNull();
    expect(r?.reasons).toEqual([`process: python3 (python3, pid ${String(PYTHON3.pid)})`]);
    expect(r?.message).toContain(`names 1 other process(es) on the machine (C-0103): python3 (pid ${String(PYTHON3.pid)})`);
  });

  it("the refusal's three printed lines, verbatim (note 3; J263 Q6): REFUSE (<class>): <message>, the alternative, the reasons", async () => {
    const c = fixtureContext({ detect: detector(() => machine([PYTHON3, { pid: 4_000_004, ppid: 1, pcpu: 12.5, comm: '/usr/bin/yes' }])) });
    expect(await runPhase([], c)).toBe(3);
    expect(c.lines).toEqual([
      `timing-phase: REFUSE (contended-machine): timing-phase: the detector names 2 other process(es) on the machine (C-0103): python3 (pid ${String(PYTHON3.pid)}); yes (pid 4000004, 12.5 % CPU)`,
      'timing-phase: the alternative: stop the processes named (quit every browser; end every other node, python, bench, tsc, vitest or esbuild process and anything at ≥ 10 % CPU), then run again',
      `timing-phase: reasons: process: python3 (python3, pid ${String(PYTHON3.pid)}); process: yes (pid 4000004) at ≥ 10 % CPU`,
    ]);
    const r = JSON.parse(readFileSync(join(c.out, 'timing-phase', 'refusal.json'), 'utf8')) as { refused: string; reasons: string[] };
    expect(r.reasons).toEqual([`process: python3 (python3, pid ${String(PYTHON3.pid)})`, 'process: yes (pid 4000004) at ≥ 10 % CPU']);
  });

  it('a planted Chromium of the Playwright cache outside ownPids: REFUSE naming it', async () => {
    const r = await refusedBy([CHROMIUM_ROW]);
    expect(r?.reasons).toEqual([`process: chromium (Chromium, pid ${String(CHROMIUM_ROW.pid)})`]);
  });

  it('an unlisted process at ≥ 10 % CPU refuses; at 9.9 % it does not (C-0103\'s CPU clause)', async () => {
    expect((await refusedBy([{ pid: 4_000_003, ppid: 1, pcpu: 10, comm: '/usr/bin/yes' }]))?.reasons).toEqual(['process: yes (pid 4000003) at ≥ 10 % CPU']);
    expect(await refusedBy([{ pid: 4_000_003, ppid: 1, pcpu: 9.9, comm: '/usr/bin/yes' }])).toBeNull();
  });

  it('a quiet machine (the reference score null is no offender) runs; the preflight passes no own process', async () => {
    const seen: DetectOptions[] = [];
    const c = fixtureContext({ detect: detector(() => machine(), seen) });
    const o = await timingPhase([], c);
    expect(o.kind).toBe('ran');
    expect(seen[0].ownPids).toEqual([]);
  });

  it('the start-up reading (an ancestor node and this process\'s esbuild child, each ≥ 10 % CPU) refuses; the preflight reads after the 30 s idle, finds the launch quiet, and the script runs (B1)', async () => {
    // the fixture's precondition: at start-up M0-f-01's detector names exactly the launch chain, by the CPU clause
    const hot = detector(() => launch(true))({ ownPids: [], checkLoad: false });
    expect(hot.offenders.map((o) => [o.pid, o.name, o.clause])).toEqual([
      [ANCESTOR_PID, 'node', 'cpu'],
      [LOADER_PID, 'esbuild', 'cpu'],
    ]);
    expect(detector(() => launch(false))({ ownPids: [], checkLoad: false }).offenders).toEqual([]);
    const { c, events, seen } = startUp();
    const o = await timingPhase([], c);
    expect(o.kind).toBe('ran');
    // the preflight's reading came after the idle: the first wait is §12.1's 30 s, the first reading follows it
    expect(events.slice(0, 2)).toEqual([`sleep ${String(IDLE_MS)}`, 'detect']);
    expect(seen[0]).toEqual({ ownPids: [], checkLoad: false });
    // the same on the --only re-run (the stored score read, no first-act idle): one idle, then the preflight
    const r = startUp();
    expect((await timingPhase(['--only', 'insert'], r.c)).kind).toBe('ran');
    expect(r.events.slice(0, 2)).toEqual([`sleep ${String(IDLE_MS)}`, 'detect']);
    expect(r.events.filter((e) => e.startsWith('sleep'))).toEqual([`sleep ${String(IDLE_MS)}`]);
  });

  it('after the idle a planted python3 or Chromium outside the tree still refuses, naming exactly it (never the quiet launch chain)', async () => {
    for (const row of [PYTHON3, CHROMIUM_ROW]) {
      const { c, events } = startUp([row]);
      const o = await timingPhase([], c);
      expect(events.slice(0, 2)).toEqual([`sleep ${String(IDLE_MS)}`, 'detect']);
      expect(o.kind).toBe('refused');
      if (o.kind !== 'refused') continue;
      expect(o.refusal.refused).toBe('contended-machine');
      const kind = row === PYTHON3 ? 'python3 (python3' : 'chromium (Chromium';
      expect(o.refusal.reasons).toEqual([`process: ${kind}, pid ${String(row.pid)})`]);
      expect(o.refusal.message).toContain('names 1 other process(es)');
      expect(events).toEqual([`sleep ${String(IDLE_MS)}`, 'detect']); // the preflight's own refusal
      expect(existsSync(c.recordPath)).toBe(false);
    }
  });

  it('a supplied table of the child, the launch chain and one stranger: exactly the child named while the stranger is quiet, and the stranger too, by the CPU clause, once it is busy (Q209)', async () => {
    // the strict claim "nothing else is named" is held HERE, on rows the test supplies, never on the live machine
    const child: ProcessRow = { pid: PYTHON3.pid, ppid: process.pid, pcpu: 0, comm: PYTHON3.comm };
    const stranger = { pid: 4_000_020, ppid: 1, comm: 'MainThread' }; // a sibling test worker, as Linux's ps names node
    const table = async (pcpu: number): Promise<{ reasons: readonly string[]; message: string }> => {
      const o = await timingPhase([], fixtureContext({ detect: detector(() => launch(false, [child, { ...stranger, pcpu }])) }));
      if (o.kind !== 'refused') throw new Error('the script ran beside a planted python3');
      return { reasons: o.refusal.reasons, message: o.refusal.message };
    };
    const itself = `process: python3 (python3, pid ${String(child.pid)})`;
    const quiet = await table(9.9);
    expect(quiet.reasons).toEqual([itself]);
    expect(quiet.message).toContain('names 1 other process(es)');
    expect((await table(37.8)).reasons).toEqual([itself, `process: MainThread (pid ${String(stranger.pid)}) at ≥ 10 % CPU`]);
  });

  it('KIND_REASON names every kind processKind can return: a supplied process of each kind, its reason read by the kind form', () => {
    let pid = 4_000_100;
    for (const [kind, comm] of Object.entries(KIND_ROWS)) {
      pid += 1;
      const r = detector(() => machine([{ pid, ppid: 1, pcpu: 0, comm }]))({ ownPids: [], checkLoad: false });
      const named = r.reasons.filter((x) => x.startsWith('process: '));
      expect(named).toEqual([`process: ${kind} (${baseName(comm)}, pid ${String(pid)})`]);
      expect(KIND_REASON.exec(named[0])?.[1], `${kind}: KIND_REASON does not name it`).toBe(String(pid));
    }
  });

  it("the supplied kinds are contention.ts's own: the kinds its source lets processKind return, BROWSER_BUNDLES' among them, so a kind added there is red on every machine", () => {
    const source = readFileSync(CONTENTION_SRC, 'utf8');
    expect(kindsReturned(source)).toEqual(Object.keys(KIND_ROWS).sort());
    // planted kinds, one per form the reading knows, and a form it does not
    const plant = (at: string, text: string): string => {
      expect(source.split(at), at).toHaveLength(2);
      return source.replace(at, () => text);
    };
    const last = "|| base === 'esbuild') return base;";
    const added = (text: string): string[] => kindsReturned(text).filter((k) => !(k in KIND_ROWS));
    expect(added(plant(last, `${last}\n  if (base === 'deno') return 'deno';`))).toEqual(['deno']);
    expect(added(plant(last, "|| base === 'esbuild' || base === 'bun') return base;"))).toEqual(['bun']);
    expect(added(plant("  [/\\/arc\\.app\\//, 'arc'],", "  [/\\/arc\\.app\\//, 'arc'],\n  [/\\/orion\\.app\\//, 'orion'],"))).toEqual(['orion']);
    expect(() => kindsReturned(plant(last, `${last}\n  if (base.startsWith('ruby')) return base;`))).toThrow(/a condition of another form/);
    expect(() => kindsReturned(plant(last, `${last}\n  if (base === 'x') return path;`))).toThrow(/a kind this reading does not know/);
  });

  it('a real python3 child of this test, outside ownPids, read by the REAL detector (ps over every process): REFUSE naming it once, by the kind clause; never this process, its launch chain by the CPU clause only; any other named process is listed, never judged for who it is (Q209)', async () => {
    // The live table holds whatever the machine runs, and a sibling test worker may turn busy at any moment, so this
    // test asserts only what it controls. Who a stranger is, is the supplied table's claim (the test above).
    // The child blocks on a pipe this process holds: it outlives any timeout of the test, and never this process.
    const child = spawn('python3', ['-c', "import sys; print('up', flush=True); sys.stdin.read()"], { stdio: ['pipe', 'pipe', 'ignore'] });
    await once(child, 'spawn'); // rejects when there is no python3
    try {
      const pid = child.pid as number;
      // a bounded poll: python itself has spoken (a launcher named python3 may exec the real one, under another path)
      // and the child's own row stands in the live table under python's name
      let up = false;
      child.stdout.once('data', () => (up = true));
      const rowNow = (): ProcessRow | undefined => sampleMachine().processes.find((r) => r.pid === pid);
      const end = Date.now() + REAL_TEST_MS / 2;
      let row = rowNow();
      while (!up || row === undefined || !/^python/i.test(baseName(row.comm))) {
        if (Date.now() > end) throw new Error(`the child ${String(pid)} never showed running under python3's name: ${JSON.stringify(row)}`);
        await new Promise((r) => setTimeout(r, 25));
        row = rowNow();
      }
      const itself = `process: python3 (${baseName(row.comm)}, pid ${String(pid)})`;

      /** Runs the script on `detect`, judges what it names, and returns the strangers' reasons (listed, not judged). */
      const strangersOf = async (detect: PhaseContext['detect'], chainOf: () => Set<number>): Promise<string[]> => {
        const o = await timingPhase([], fixtureContext({ detect }));
        if (o.kind !== 'refused') throw new Error(`the script ran beside its python3 child ${String(pid)}`);
        expect(o.refusal.refused).toBe('contended-machine');
        const named = o.refusal.reasons.filter((x) => x.startsWith('process: '));
        expect(o.refusal.reasons.filter((x) => !x.startsWith('process: ') && !x.startsWith('power: '))).toEqual([]);
        expect(named.filter((x) => x === itself), `the child, once, by the kind clause: ${named.join('; ')}`).toHaveLength(1);
        const chain = chainOf();
        const strangers: string[] = [];
        for (const x of named) {
          if (x === itself) continue;
          const byKind = KIND_REASON.exec(x);
          const byCpu = CPU_REASON.exec(x);
          expect(byKind !== null || byCpu !== null, `${x}: neither a listed kind nor the CPU clause`).toBe(true);
          const other = Number((byKind ?? byCpu)?.[1]);
          expect(other, `${x}: the child named twice`).not.toBe(pid);
          expect(other, `${x}: the calling process named`).not.toBe(process.pid);
          if (chain.has(other)) expect(byCpu, `${x}: the launch chain contends by the CPU clause only (C-0138)`).not.toBeNull();
          else strangers.push(x);
        }
        return strangers;
      };

      // (1) the script's own real detector. The chain is read AFTER it: a chain only ever shrinks (an ancestor that
      // ends cuts it), so every pid still in it was in the detector's
      const real = await strangersOf(undefined, () => ancestors(sampleMachine().processes, process.pid));
      // (2) one live table with this process and its launch chain under node's own name, as the Mac's ps gives it
      // (Linux's gives `MainThread`, which is no listed kind): the two exemptions from the KIND clause judged on every
      // machine, however quiet or busy those processes are
      const live = sampleMachine();
      const chain = ancestors(live.processes, process.pid);
      const processes = live.processes.map((r) => (r.pid === process.pid || chain.has(r.pid) ? { ...r, comm: 'node' } : r));
      const renamed = await strangersOf(detector(() => ({ ...live, processes })), () => chain);
      process.stdout.write(`script.test: the live table's other named processes (listed, not judged): the real detector: ${real.join('; ') || 'none'}; the second table: ${renamed.join('; ') || 'none'}\n`);
    } finally {
      child.kill('SIGKILL');
      if (child.exitCode === null && child.signalCode === null) await once(child, 'exit');
    }
  }, REAL_TEST_MS);
});

describe('every bar of M0-work.json\'s timingBars appears in the record exactly once (on fixture bars)', () => {
  it('the record\'s bars are the rows, in their order, each once, each row\'s text as M0-work.json states it', async () => {
    const rows = (JSON.parse(readFileSync(WORK_PATH, 'utf8')) as { timingBars: { bar: string; miss: string; code: string }[] }).timingBars;
    const c = fixtureContext();
    const o = await timingPhase([], c);
    expect(o.kind).toBe('ran');
    const r = recordOf(c.recordPath);
    expect(r.bars).toHaveLength(rows.length);
    expect(r.bars.map((b) => b.bar)).toEqual(rows.map((x) => x.bar));
    expect(new Set(r.bars.map((b) => b.id)).size).toBe(rows.length);
    expect([...r.bars.map((b) => b.id)].sort()).toEqual([...BAR_IDS].sort());
    for (const [i, b] of r.bars.entries()) expect(b.code).toBe(rows[i].code);
    expect(readTimingBars()).toHaveLength(rows.length);
  });

  it('every planted bar under its budget: each gating bar passes, each reported bar is reported, exit 0; the record names its host and its seams', async () => {
    const c = fixtureContext();
    const code = await runPhase([], c);
    const r = recordOf(c.recordPath);
    for (const b of r.bars) {
      if (b.id === 'tiers') continue; // built readings never gate (C-0047): tiers.test.ts holds its record
      expect(b.verdict, b.id).toBe(b.role === 'gating' ? 'pass' : 'reported');
      for (const f of b.figures) expect(f.value, `${b.id} ${f.name}`).not.toBeNull();
      expect(b.host, b.id).toEqual(HOST);
      expect(b.batches.every((x) => x.fate === 'accepted' && x.authority === 'authoritative')).toBe(true);
    }
    expect(r.bars.find((b) => b.id === 'tiers')?.verdict).toBe('unmeasured');
    expect(code).toBe(1); // the tiers' built readings never gate, so the tier bar is unmeasured
    expect(r.readings).toBe('built');
    expect(r.seams).toEqual(expect.arrayContaining(['groups', 'detect', 'calibrate', 'tiers']));
    expect(r.schema).toBe('plat/M0-timings/1');
    expect(r.census).toMatchObject({ thisRun: 'none', barRefusals: {} });
    expect((r.census['designed'] as { class: string; verdict: string }[]).map((x) => `${x.class} ${x.verdict}`)).toEqual(['no-token REFUSE', 'not-ready REFUSE', 'contended-machine REFUSE']);
    const fusion = r.bars.find((b) => b.id === 'fusion');
    expect(fusion?.figures.map((f) => [f.name, f.reduce, f.role, f.verdict])).toEqual([
      ['S4 + S5 + S8 p50', 'p50', 'gating', 'pass'],
      ['S4 + S5 + S8 p95', 'p95', 'reported', 'reported'],
    ]);
    expect(r.bars.find((b) => b.id === 'hydrology')?.figures.map((f) => [f.value, f.budget, f.comparator])).toEqual([
      [15, 16, '≈'],
      [15, 16, '≈'],
    ]);
    expect(r.host).toEqual(HOST);
    // the copy in PLAT_BENCH_OUT
    expect(recordOf(join(c.out, 'timing-phase', 'M0-timings.json')).bars.map((b) => b.id)).toEqual(r.bars.map((b) => b.id));
  });
});

describe('the first act (C-0075): reference-score.json written once, with a non-null score and the host record', () => {
  it('a scratch copy (null) → written from the two agreeing calibrate scores after 30 s idle under the detector; a second run leaves it unchanged', async () => {
    const sleeps: number[] = [];
    const seen: DetectOptions[] = [];
    const c = fixtureContext({ sleeps, detect: detector(() => machine(), seen) });
    expect(JSON.parse(readFileSync(c.scorePath, 'utf8')).score).toBeNull();
    const o = await timingPhase([], c);
    expect(o.kind).toBe('ran');
    const file = JSON.parse(readFileSync(c.scorePath, 'utf8')) as { score: number; host: unknown; calibration: { scores: number[] }; calibrateVersion: number; writtenBy: string };
    expect(file.score).toBe(100.5);
    expect(file.host).toEqual(HOST);
    expect(file.calibration.scores).toEqual([100, 101]);
    expect(file.calibrateVersion).toBe(1);
    expect(file.writtenBy).toContain('tok-fixture-1');
    expect(sleeps.slice(0, 2)).toEqual([30_000, 30_000]); // the preflight's idle, then the first act's own before the first calibrate
    expect(seen[1]).toMatchObject({ checkLoad: true });
    expect(seen[2]).toMatchObject({ checkLoad: false, calibration: { before: 100, after: 101 } });
    const r = recordOf(c.recordPath);
    expect(r.referenceScore).toMatchObject({ action: 'written', score: 100.5, attempts: 1 });
    const bytes = sha256(c.scorePath);
    const o2 = await timingPhase([], { ...c, calibrate: () => 90 });
    expect(o2.kind).toBe('ran');
    expect(sha256(c.scorePath)).toBe(bytes);
    expect(recordOf(c.recordPath).referenceScore).toMatchObject({ action: 'read', score: 100.5 });
  });

  it('two scores exactly 5 % apart agree (written at the first attempt); just past 5 % is re-taken', async () => {
    const at5 = [100, 105];
    const c = fixtureContext({ calibrate: () => at5.shift() ?? 100 });
    expect((await timingPhase([], c)).kind).toBe('ran');
    expect(recordOf(c.recordPath).referenceScore).toMatchObject({ action: 'written', attempts: 1, score: 102.5 });
    const past = [100, 105.01, 100, 100];
    const d = fixtureContext({ calibrate: () => past.shift() ?? 100 });
    expect((await timingPhase([], d)).kind).toBe('ran');
    expect(recordOf(d.recordPath).referenceScore).toMatchObject({ action: 'written', attempts: 2, score: 100 });
  });

  it('a drifting pair is re-taken after its own idle wait; three contended attempts refuse (never a contended score)', async () => {
    const sleeps: number[] = [];
    const scores = [100, 110, 100, 102];
    const c = fixtureContext({ sleeps, calibrate: () => scores.shift() ?? 100 });
    const o = await timingPhase([], c);
    expect(o.kind).toBe('ran');
    expect(sleeps.slice(0, 3)).toEqual([30_000, 30_000, 30_000]); // the preflight's idle, then each attempt's own
    expect(JSON.parse(readFileSync(c.scorePath, 'utf8')).calibration.scores).toEqual([100, 102]);
    expect(recordOf(c.recordPath).referenceScore.attempts).toBe(2);

    const sleeps2: number[] = [];
    const busy = fixtureContext({ sleeps: sleeps2, detect: detector(() => machine([], { loadAverage: 3 })) });
    const before = sha256(busy.scorePath);
    const o2 = await timingPhase([], busy);
    expect(o2.kind).toBe('refused');
    if (o2.kind === 'refused') {
      expect(o2.refusal.refused).toBe('contended-machine');
      expect(o2.refusal.reasons).toEqual(['load average 3.00 > 1.5']);
    }
    expect(sleeps2).toEqual([30_000, 30_000, 30_000, 30_000]); // the preflight's idle, then three attempts' own
    expect(sha256(busy.scorePath)).toBe(before);
  });
});

describe('--only <ids> (C-0080): exactly the named bars, the stored score read and never rewritten', () => {
  it('a list of two gives two rows; only their groups run; the full record stands and a rerun block is appended', async () => {
    const runs: string[] = [];
    const c = fixtureContext({ runs });
    await timingPhase([], c);
    const first = recordOf(c.recordPath);
    const scoreBytes = sha256(c.scorePath);
    runs.length = 0;
    const o = await timingPhase(['--only', 'insert,digest'], c);
    expect(o.kind).toBe('ran');
    if (o.kind !== 'ran') return;
    expect(o.bars.map((b) => b.id)).toEqual(['insert', 'digest']);
    expect(o.code).toBe(0); // every gating bar it ran passed
    expect(runs).toEqual(['insert#0', 'digest#0']);
    const r = recordOf(c.recordPath);
    expect(r.bars).toEqual(first.bars);
    expect(r.rerun).toHaveLength(1);
    expect(r.rerun[0].only).toEqual(['insert', 'digest']);
    expect(r.rerun[0].bars.map((b) => b.id)).toEqual(['insert', 'digest']);
    expect(r.rerun[0].referenceScore.action).toBe('read');
    expect(sha256(c.scorePath)).toBe(scoreBytes);
    await timingPhase(['--only', 'fusion', 'skeleton'], c);
    expect(recordOf(c.recordPath).rerun.map((b) => b.bars.map((x) => x.id))).toEqual([['insert', 'digest'], ['skeleton', 'fusion']]);
    expect(await runPhase(['--only', 'insert'], c)).toBe(0);
  });

  it('--only never writes the score, even when the stored score is null (the reference-score check reads it)', async () => {
    const sleeps: number[] = [];
    const c = fixtureContext({ sleeps });
    const before = sha256(c.scorePath);
    const o = await timingPhase(['--only', 's11'], c);
    expect(o.kind).toBe('ran');
    expect(sha256(c.scorePath)).toBe(before);
    expect(sleeps).toEqual([30_000]); // the preflight's idle only: no first-act idle, no calibrate
    expect(recordOf(c.recordPath).rerun[0].referenceScore).toMatchObject({ action: 'read', score: null });
  });

  it('a bad argument exits 64 (an unknown bar, a bar twice, --only empty, an unknown flag); --list prints the ids', async () => {
    for (const args of [['--only', 'nope'], ['--only', 'insert,insert'], ['--only'], ['--fast'], ['--only', 'insert', '--only', 'digest']]) {
      const c = fixtureContext();
      expect(await runPhase(args, c), args.join(' ')).toBe(64);
      expect(existsSync(c.recordPath)).toBe(false);
    }
    const c = fixtureContext({ env: {} });
    expect(await runPhase(['--list'], c)).toBe(0);
    // the measuring process's build line first (RL10 (a)), then the ids
    expect(c.lines[0]).toMatch(/^timing-phase: build production \(production-bundle; DEBUG_BUILD false, the arena's assertion switch off, __name 0, /);
    expect(c.lines.slice(1).map((l) => l.split(' ')[1])).toEqual(BAR_IDS.map(String));
  });
});
