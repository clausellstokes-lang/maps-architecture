// M0-c-02 hardening round S8, line 5 (N-72; C-0567) — the switch of the three long seed files: s3seeds, s5seeds and
// q173sites run their whole lists where PLAT_SITE_SEEDS is `full` and one derivation a cell where it is unset, whatever
// the fuzz size is. Read in one place: no other test file of the folder touches the process environment, so a file that
// goes back to reading a variable of its own (as the three read PLAT_FUZZ_RUNS before the round) is red here.
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { siteSeeds } from './support.js';

const FOLDER = new URL('.', import.meta.url);

/** The source with its comments stripped, printed again from its syntax tree. */
function stripped(text: string): string {
  return ts.createPrinter({ removeComments: true }).printFile(ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true));
}

/** Does the source hold the process environment, in either form of access or taken out of `process` by name? */
function readsEnv(text: string): boolean {
  const s = stripped(text);
  return /\bprocess\s*(?:\?\.|\.)\s*env\b/.test(s) || /\bprocess\s*(?:\?\.)?\s*\[\s*['"`]env/.test(s) || /\benv\b[^;=]*}\s*=\s*(?:globalThis\.)?process\b/.test(s);
}

describe('PLAT_SITE_SEEDS (N-72; C-0567)', () => {
  it('unset: the reduced cells; `full`: the whole lists; the fuzz size has no say', () => {
    expect(siteSeeds({})).toBe('reduced');
    expect(siteSeeds({ PLAT_FUZZ_RUNS: '1000' })).toBe('reduced');
    expect(siteSeeds({ PLAT_SITE_SEEDS: 'full' })).toBe('full');
    expect(siteSeeds({ PLAT_SITE_SEEDS: 'full', PLAT_FUZZ_RUNS: '1000' })).toBe('full');
  });

  it('any other value is an error naming the variable, the value and the one it takes', () => {
    for (const v of ['', '1', 'FULL', 'reduced']) {
      expect(() => siteSeeds({ PLAT_SITE_SEEDS: v })).toThrow(`PLAT_SITE_SEEDS is '${v}': set it to 'full'`);
    }
  });

  it('no test file of the folder but support.ts holds the process environment', () => {
    // The planted text is put together here, so that this file holds none itself.
    const p = 'process';
    expect(readsEnv(`const FULL = ${p}.env.PLAT_FUZZ_RUNS === undefined;`)).toBe(true);
    expect(readsEnv(`const FULL = ${p}.env['PLAT_FUZZ_RUNS'] === undefined;`)).toBe(true);
    expect(readsEnv(`const FULL = ${p}['env'].X;`)).toBe(true);
    expect(readsEnv(`const { env } = ${p};`)).toBe(true);
    expect(readsEnv(`// ${p}.env.X\nconst a = 1; /* ${p}.env['X'] */`)).toBe(false);
    const files = readdirSync(FOLDER, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => readsEnv(readFileSync(new URL(f, FOLDER), 'utf8')))).toEqual(['support.ts']);
  });
});
