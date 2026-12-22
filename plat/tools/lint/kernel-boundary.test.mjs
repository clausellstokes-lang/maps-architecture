// kernel-boundary (C-0259 (4); tools/lint/kernel-boundary.mjs): the check passes on the tree, and proves itself red —
// a planted file (scanned in memory at packages/kernel/src/zz-probe/leak.ts, never written into a package folder) is
// reported at exactly its planted lines; one more use of an allowed noun in an allowed file fails; a loosened
// dependency table fails; a stale allowlist row fails as slack.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { KERNEL_SRC, checkKernelBoundary, importProblems, loadAllow, scanText, vocabularyProblems } from './kernel-boundary.mjs';
import { plantedLines } from './probe.mjs';
import { MAY_IMPORT } from './rules/dependency-direction.mjs';
import { PLAT_ROOT as PLAT } from './rules/shared.mjs';
import { removeTempTrees, tempTree } from './test-support.mjs';

afterAll(removeTempTrees);

const FIX = fileURLToPath(new URL('./fixtures/kernel-boundary/', import.meta.url));
const ALLOW = loadAllow(PLAT);
const read = (n) => readFileSync(join(FIX, n), 'utf8');
const planted = (text) => plantedLines(text).map((p) => p.line);
const PROBE = `${KERNEL_SRC}/zz-probe/leak.ts`;
const linesOf = (problems, rel) => problems
  .filter((p) => p.startsWith(`${rel}:`))
  .flatMap((p) => p.slice(rel.length + 1).split(':')[0].split(', ').map(Number))
  .sort((a, b) => a - b);

describe('kernel-boundary', () => {
  it('passes on the tree as it stands', () => {
    const r = checkKernelBoundary(PLAT, { allow: ALLOW });
    expect(r.problems).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it('reports a planted file at exactly its planted lines (probe-red)', () => {
    const text = read('fail-town-leak.ts');
    const r = checkKernelBoundary(PLAT, { allow: ALLOW, extra: [{ rel: PROBE, text }] });
    expect(r.ok).toBe(false);
    expect(linesOf(r.problems, PROBE)).toEqual(planted(text));
    expect(r.problems.filter((p) => !p.startsWith(`${PROBE}:`))).toEqual([]);
  });

  it('leaves a geometry-only file and every comment alone', () => {
    expect(scanText(PROBE, read('pass-geometry.ts'))).toEqual([]);
  });

  // Hardening round S2 (L15, M0-s-01's note N-4): a regular expression is read as a string; before the round none was.
  it('reports a town noun inside a regular expression at its line, its escapes no part of a word', () => {
    const text = [
      '// a comment may say /street/',
      'export const re = /street/;',
      'export const word = (s: string): boolean => /\\bwalls?\\b|\\u0020(?<gate>\\d+)\\x20town/iu.test(s);',
      'export const geometric = /\\bring\\s+plotline\\b/;',
      'export const half = (a: number): number => a / 2 / 1;',
      '',
    ].join('\n');
    expect(scanText(PROBE, text).map((h) => `${h.line} ${h.kind} ${h.noun}`)).toEqual(['2 string street', '3 string wall', '3 string gate', '3 string town']);
    const r = checkKernelBoundary(PLAT, { allow: ALLOW, extra: [{ rel: PROBE, text }] });
    expect(r.ok).toBe(false);
    expect(linesOf(r.problems, PROBE)).toEqual([2, 3, 3, 3]);
    expect(r.problems[0]).toBe(`${PROBE}:2: town noun "street" in a string (not in the allowlist; e.g. "/street/") — @plat/kernel names geometry, not towns; rename it or add a reasoned row to tools/lint/kernel-boundary.allow.json`);
    expect(r.problems.filter((p) => !p.startsWith(`${PROBE}:`))).toEqual([]);
  });

  it('reports a town noun behind an escape of a string or a template at its line, the escape no part of a word', () => {
    const text = [
      "export const a = '\\nstreet';",
      'export const b = (n: number): string => `\\twalls ${n}\\u{a}gate\\x20`;',
      "export const c = '\\u0020town';",
      "export const d = '\\street \\\\river';", // `\s` escapes nothing; an escaped backslash, then a word
      "export const e = '\\nring \\band \\tile';", // `ring`, `and` and `ile` behind their escapes: no town noun
      '',
    ].join('\n');
    expect(scanText(PROBE, text).map((h) => `${h.line} ${h.kind} ${h.noun}`)).toEqual(['1 string street', '2 string wall', '2 string gate', '3 string town', '4 string street', '4 string river']);
    const r = checkKernelBoundary(PLAT, { allow: ALLOW, extra: [{ rel: PROBE, text }] });
    expect(r.ok).toBe(false);
    expect(linesOf(r.problems, PROBE)).toEqual([1, 2, 2, 3, 4, 4]);
    expect(r.problems.filter((p) => !p.startsWith(`${PROBE}:`))).toEqual([]);
  });

  it('fails one more use of an allowed noun in an allowed file', () => {
    const rel = `${KERNEL_SRC}/arr/kerb.ts`;
    const text = `${readFileSync(join(PLAT, rel), 'utf8')}\nexport const kerbExtra = 0;\n`;
    const r = vocabularyProblems(PLAT, ALLOW, [{ rel, text }]);
    expect(r.problems.length).toBe(1);
    expect(r.problems[0]).toMatch(/arr\/kerb\.ts:.*"kerb" in an identifier \(\d+ uses, the allowlist caps \d+/);
  });

  it('fails when the dependency table lets the kernel import a town package', () => {
    expect(importProblems(PLAT)).toEqual([]);
    expect(importProblems(PLAT, { ...MAY_IMPORT, kernel: ['kernel', 'model'] })[0]).toMatch(/MAY_IMPORT\.kernel/);
  });

  it("fails when the kernel's manifest depends on another @plat package", () => {
    const root = tempTree('plat-kernel-boundary-');
    mkdirSync(join(root, 'packages', 'kernel'), { recursive: true });
    const m = JSON.parse(readFileSync(join(PLAT, 'packages', 'kernel', 'package.json'), 'utf8'));
    writeFileSync(join(root, 'packages', 'kernel', 'package.json'), JSON.stringify(m));
    expect(importProblems(root)).toEqual([]);
    writeFileSync(join(root, 'packages', 'kernel', 'package.json'), JSON.stringify({ ...m, devDependencies: { '@plat/model': 'workspace:*' } }));
    expect(importProblems(root)).toEqual(['packages/kernel/package.json: devDependencies names @plat/model (the kernel depends on no @plat package)']);
  });

  it('documents in the allowlist that it may only shrink and that a new town noun needs an owner-visible reason', () => {
    expect(ALLOW.$comment).toMatch(/MAY ONLY SHRINK/);
    expect(ALLOW.$comment).toMatch(/owner-visible reason/);
    for (const r of ALLOW.rows) {
      expect(['a-geometry', 'a-homonym', 'b-debt']).toContain(r.class);
      expect(typeof r.reason === 'string' && r.reason.length > 0, `${r.file} ${r.noun}`).toBe(true);
      if (r.class === 'b-debt') expect(typeof r.clean === 'string' && r.clean.length > 0, `${r.file} ${r.noun} clean`).toBe(true);
      expect(Number.isInteger(r.max) && r.max > 0).toBe(true);
    }
  });

  it('fails a stale allowlist row (the ratchet only shrinks)', () => {
    const loose = { rows: ALLOW.rows.map((r, i) => (i === 0 ? { ...r, max: r.max + 1 } : r)) };
    const r = vocabularyProblems(PLAT, loose);
    expect(r.problems).toEqual([]);
    expect(r.slack).toHaveLength(1);
    // the check's own verdict, not only the half's (hardening round S2; L14, M0-s-01's note N-2)
    expect(checkKernelBoundary(PLAT, { allow: loose })).toEqual({ ok: false, problems: r.slack });
  });
});
