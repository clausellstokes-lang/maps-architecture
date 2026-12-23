// The committed reference-score.json in its two lawful states (C-0075, Q255). BY SOURCE: which test files name the
// committed file's score at all, and how often. BY RUNNING: the detector, the harness and the two commands with their
// DEFAULT file planted, once at null and once written through the writer, held to the same words (scoreStates.ts) as the
// tests that read the committed file, so the branch the committed file is not in is run too, on every machine.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

const planted = vi.hoisted(() => ({ path: '' }));
vi.mock('../../src/host/reference.js', async (importOriginal) => {
  const m = await importOriginal<typeof import('../../src/host/reference.js')>();
  return { ...m, readReferenceScore: (p: string = planted.path) => m.readReferenceScore(p) };
});

import { CALIBRATE_VERSION, run as calibrateRun } from '../../src/calibrate/index.js';
import { hostRecord, NO_REFERENCE_SCORE, writeReferenceScore } from '../../src/host/index.js';
import { contention } from '../../src/timing/contention.js';
import { timeBatch } from '../../src/timing/harness.js';
import { run as timingRun } from '../../src/timing/index.js';
import { machine, removeScratch, scratch, watcher } from './fixtures.js';
import { expectReport, expectResult, foundScore, machineLine, NULL_SCORE_TEXT, probeLine, stampLine } from './scoreStates.js';

afterAll(() => removeScratch());
afterEach(() => void vi.restoreAllMocks());

const BENCH_TEST = fileURLToPath(new URL('..', import.meta.url));

/**
 * The uses of the committed score's names in the CODE of a test file (never its comments, strings or import clauses); a
 * name imported under another (`import { REFERENCE_SCORE as r }`) is read as the name it stands for.
 */
function uses(text: string): string[] {
  const out: string[] = [];
  const alias = new Map<string, string>();
  const nameOf = (x: ts.Expression | ts.Identifier): string => {
    const own = ts.isPropertyAccessExpression(x) ? x.name.text : ts.isIdentifier(x) ? x.text : '';
    return alias.get(own) ?? own;
  };
  const visit = (x: ts.Node): void => {
    if (ts.isImportDeclaration(x)) {
      const named = x.importClause?.namedBindings;
      if (named !== undefined && ts.isNamedImports(named)) for (const e of named.elements) if (e.propertyName !== undefined) alias.set(e.name.text, e.propertyName.text);
      return;
    }
    if (ts.isIdentifier(x) && ['REFERENCE_SCORE_PATH', 'REFERENCE_SCORE'].includes(nameOf(x))) out.push(nameOf(x));
    if (ts.isCallExpression(x) && nameOf(x.expression) === 'readReferenceScore' && x.arguments.length === 0) out.push('readReferenceScore()');
    ts.forEachChild(x, visit);
  };
  visit(ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true));
  return out.sort();
}

/** The uses under a test root, by file; a file without one is not listed. */
function usesUnder(root: string): Record<string, string[]> {
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => /\.m?ts$/.test(f));
  return Object.fromEntries(files.map((f): [string, string[]] => [f, uses(readFileSync(join(root, f), 'utf8'))]).filter(([, u]) => u.length > 0));
}

/** The lawful uses: the two guards (the file's sha256 before and after), the one state test, the helper's reader. */
const LAWFUL: Record<string, string[]> = {
  'host/host.test.ts': ['REFERENCE_SCORE', 'REFERENCE_SCORE_PATH', 'REFERENCE_SCORE_PATH', 'readReferenceScore()'],
  'timing-phase/bundle.test.ts': ['REFERENCE_SCORE_PATH', 'REFERENCE_SCORE_PATH'],
  'timing-phase/scoreStates.ts': ['readReferenceScore()'],
  'timing-phase/script.test.ts': ['REFERENCE_SCORE_PATH', 'REFERENCE_SCORE_PATH'],
};

describe('by source: the committed score is named by its guards, its state test and the helper alone', () => {
  it('no other file under bench/test names it', () => {
    expect(usesUnder(BENCH_TEST)).toEqual(LAWFUL);
  });

  it("a planted use of each name is seen; an import clause, a comment, a string and a call with the caller's own path are none", () => {
    const root = scratch();
    const plants: Record<string, [text: string, uses: string[]]> = {
      'path.test.ts': ["import { REFERENCE_SCORE_PATH } from 'x';\ncopyFileSync(REFERENCE_SCORE_PATH, p);\n", ['REFERENCE_SCORE_PATH']],
      'value.test.ts': ["import { REFERENCE_SCORE } from 'x';\nexpect(REFERENCE_SCORE.score).toBeNull();\n", ['REFERENCE_SCORE']],
      'read.test.ts': ["import * as h from 'x';\nexpect(h.readReferenceScore().score).toBeNull();\n", ['readReferenceScore()']],
      'alias.test.ts': ["import { REFERENCE_SCORE as r, readReferenceScore as read } from 'x';\nexpect(r.score).toBe(read().score);\n", ['REFERENCE_SCORE', 'readReferenceScore()']],
      'none.test.ts': ["import { REFERENCE_SCORE_PATH, readReferenceScore } from 'x';\n// REFERENCE_SCORE_PATH\nconst s = 'REFERENCE_SCORE_PATH readReferenceScore()';\nreadReferenceScore(p);\n", []],
    };
    for (const [f, [text]] of Object.entries(plants)) writeFileSync(join(root, f), text);
    expect(usesUnder(root)).toEqual(Object.fromEntries(Object.entries(plants).filter(([, [, u]]) => u.length > 0).map(([f, [, u]]) => [f, u])));
  });
});

function capture(): string[] {
  const lines: string[] = [];
  vi.spyOn(process.stdout, 'write').mockImplementation((c: string | Uint8Array) => {
    lines.push(...String(c).split('\n').filter((l) => l !== ''));
    return true;
  });
  return lines;
}

describe.each(['null', 'written'] as const)('by running: the default file %s', (state) => {
  let dir = '';
  const json = <T>(name: string): T => JSON.parse(readFileSync(join(dir, name), 'utf8')) as T;
  beforeAll(() => {
    dir = scratch();
    planted.path = join(dir, 'reference-score.json');
    writeFileSync(planted.path, NULL_SCORE_TEXT);
    if (state === 'written') writeReferenceScore({ scores: [20.4, 20.6], calibrateVersion: CALIBRATE_VERSION, host: hostRecord(), stamp: { readings: 'measured', reasons: [NO_REFERENCE_SCORE] } }, { writtenBy: 'test', path: planted.path });
  });

  it('the planted file is the one found', () => {
    expect(foundScore()?.score ?? null).toBe(state === 'null' ? null : 20.5);
  });

  // On a planted quiet machine too: there the written state is `authoritative`, which no container reads from its own.
  const authority = state === 'null' ? 'contended' : 'authoritative';

  it('the detector, on this machine and on a planted quiet one', () => {
    expectReport(contention());
    const quiet = contention({ machine: machine(), calibration: { before: 100, after: 100 } });
    expectReport(quiet);
    expect(quiet.authority).toBe(authority);
  });

  it('the harness, on this machine and on a planted quiet one', async () => {
    expectResult(await timeBatch(() => undefined, { idleMs: 0, sampleEveryMs: 30_000 }));
    const quiet = await timeBatch(() => undefined, { idleMs: 0, machine: () => machine(), sampler: watcher(), calibrate: () => 41 });
    expectResult(quiet);
    expect([quiet.authority, quiet.normalisation]).toEqual([authority, state === 'null' ? null : 2]);
  }, 60_000);

  it('bench -- timing, with and without --batch', async () => {
    const lines = capture();
    expect(await timingRun([], { out: dir })).toBe(0);
    const batch = lines.length;
    expect(await timingRun(['--batch', '--idle-ms', '0', '--every-ms', '200'], { out: dir })).toBe(0);
    vi.restoreAllMocks();
    expect(lines[0]).toMatch(machineLine());
    expectReport(json('timing-contention.json'));
    expect(lines[batch]).toMatch(probeLine());
    expectResult(json('timing-batch.json'));
  }, 60_000);

  it('bench:calibrate', () => {
    const lines = capture();
    expect(calibrateRun(['--runs', '2', '--rounds', '2', '--warmup', '0'], { out: dir })).toBe(0);
    vi.restoreAllMocks();
    expect(lines.filter((l) => stampLine().test(l))).toHaveLength(1);
    expectReport(json<{ stamp: Parameters<typeof expectReport>[0] }>('calibrate.json').stamp);
  }, 60_000);
});
