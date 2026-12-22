// The build flag of the stamp assertions, read by the arena itself (arena/debug.ts; M0-d-06's row 11): the free identifier
// `PLAT_DEBUG_BUILD`, which a bundler's `define` replaces, starts the switch — off where it is defined false, on where it
// is true or absent — in a bundle that reaches the arena and holds no invariants/debug.ts. The whole suite's reading of
// the same flag is test/invariants/debug.test.ts's.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { describe, expect, it } from 'vitest';
import { debugAssertions } from '../../src/arena/index.js';
import { framed } from '../tx/support.js';

describe('the arena\'s assertion switch starts from the build flag (PLAT_DEBUG_BUILD)', () => {
  it('a source run defines no flag and asserts', () => {
    expect(debugAssertions()).toBe(true);
  });

  it('a bundle without invariants/debug.ts: off with the define false, on with it true, on with no define', async () => {
    const entry = fileURLToPath(new URL('../../src/arena/index.ts', import.meta.url));
    const dir = mkdtempSync(join(tmpdir(), 'plat-a02-debug-'));
    try {
      const run = async (define: Record<string, string>, name: string): Promise<{ asserts: boolean; threw: boolean }> => {
        const out = await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'neutral', write: false, metafile: true, define, logLevel: 'silent', mainFields: ['module', 'main'] });
        const modules = Object.keys(out.metafile.inputs);
        expect(modules.some((m) => m.endsWith('src/arena/debug.ts'))).toBe(true);
        expect(modules.filter((m) => m.endsWith('invariants/debug.ts'))).toEqual([]);
        const file = join(dir, name);
        writeFileSync(file, out.outputFiles[0].text);
        const mod = (await import(pathToFileURL(file).href)) as typeof import('../../src/arena/index.js');
        let threw = false;
        try {
          mod.assertStamp(framed(), { key: { layer: 'sky', part: 4 }, version: 99 });
        } catch {
          threw = true;
        }
        return { asserts: mod.debugAssertions(), threw };
      };
      expect(await run({ PLAT_DEBUG_BUILD: 'false' }, 'false.mjs')).toEqual({ asserts: false, threw: false });
      expect(await run({ PLAT_DEBUG_BUILD: 'true' }, 'true.mjs')).toEqual({ asserts: true, threw: true });
      expect(await run({}, 'absent.mjs')).toEqual({ asserts: true, threw: true });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
