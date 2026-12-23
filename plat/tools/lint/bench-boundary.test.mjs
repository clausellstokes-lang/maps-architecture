// bench-boundary (C-0259 (4); tools/lint/bench-boundary.mjs): the check passes on the tree, and fails — naming the
// folder or file:line — on every planted fault, each in a fixture tree built in the OS temporary folder (nothing is
// written into plat/): an unclassified folder, a folder listed twice, a listed folder that is absent, and a KERNEL
// folder that reaches a town package by name (a static or dynamic import, a `require`), by a relative path into
// packages/<town>/, or through a bench-internal relative import, or that uses `createRequire`.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { TOWN, check, checkBenchBoundary } from './bench-boundary.mjs';
import { CODE_EXTENSIONS, PLAT_ROOT as PLAT } from './rules/shared.mjs';
import { removeTempTrees, tempTree } from './test-support.mjs';

afterAll(removeTempTrees);

/** A fixture root holding `files` ({ plat/-relative path: text }) and bench/manifest.json = `manifest`. */
function tree(files, manifest) {
  const root = tempTree('plat-bench-boundary-', { ...files, 'bench/manifest.json': JSON.stringify(manifest) });
  mkdirSync(join(root, 'bench', 'src'), { recursive: true });
  mkdirSync(join(root, 'bench', 'test'), { recursive: true });
  return root;
}

const CLEAN = {
  'bench/src/kk/index.ts': "import { createPlat } from '@plat/kernel';\nimport { fuzz } from '@plat/testkit';\nexport const k = [createPlat, fuzz];\n",
  'bench/test/kk/kk.test.ts': "import { k } from '../../src/kk/index.js';\nexport const t = k;\n",
  'bench/src/tt/index.ts': "import { growTown } from '@plat/layout';\nexport const t = growTown;\n",
  'bench/src/infra/index.ts': "export const run = 1;\n",
};
const MANIFEST = { kernel: ['src/kk', 'test/kk'], town: ['src/tt'], infra: ['src/infra'] };

describe('bench-boundary', () => {
  it('passes on the tree as it stands (every bench folder classified, no kernel bench reaching a town package)', () => {
    const r = check.run(PLAT);
    expect(r.problems).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it('passes a clean fixture: a KERNEL bench may import the kernel and the test kit, a TOWN bench anything', () => {
    expect(TOWN).toEqual(['layout', 'site', 'model', 'tables']);
    expect(checkBenchBoundary(tree(CLEAN, MANIFEST))).toEqual({ ok: true, problems: [] });
  });

  it('fails an unclassified folder, a folder listed twice and a listed folder that is absent', () => {
    const r = checkBenchBoundary(tree({ ...CLEAN, 'bench/src/zz-new/index.ts': 'export {};\n' }, {
      ...MANIFEST,
      town: ['src/tt', 'src/kk', 'src/gone'],
    }));
    expect(r.ok).toBe(false);
    expect(r.problems).toEqual([
      'bench/manifest.json: src/kk is listed as kernel and town',
      'bench/manifest.json: src/gone is listed but absent',
      'bench/src/zz-new: not classified in bench/manifest.json (kernel | town | infra)',
    ]);
  });

  it('fails a KERNEL bench that imports a town package by name, naming file:line', () => {
    const r = checkBenchBoundary(tree({
      ...CLEAN,
      'bench/src/kk/leak.ts': "import { a } from '@plat/kernel';\nimport { growTown } from '@plat/layout';\nexport const x = [a, growTown];\n",
    }, MANIFEST));
    expect(r.problems).toEqual(['bench/src/kk/leak.ts:2: a KERNEL bench (bench/src/kk) reaches @plat/layout']);
  });

  it('fails a relative import into packages/<town>/ and a reach through a bench-internal relative import', () => {
    const r = checkBenchBoundary(tree({
      ...CLEAN,
      'bench/src/kk/rel.ts': "export { s } from '../../../packages/site/src/index.js';\n",
      'bench/test/kk/via.test.ts': "import { m } from '../../src/shared/model.js';\nexport const v = m;\n",
      'bench/src/shared/model.ts': "\nimport { tables } from '@plat/tables';\nexport const m = tables;\n",
    }, { ...MANIFEST, infra: ['src/infra', 'src/shared'] }));
    expect(r.problems).toEqual([
      'bench/src/kk/rel.ts:1: a KERNEL bench (bench/src/kk) reaches @plat/site',
      'bench/src/shared/model.ts:2: a KERNEL bench (bench/test/kk) reaches @plat/tables',
    ]);
  });

  // Hardening round S1 (W-2 (d), queue row L15): the walk reads every code extension, `.jsx` among them; before the
  // round a `.jsx` file in a KERNEL folder escaped it (a declared verdict change).
  it('fails a KERNEL bench file of every code extension that reaches a town package, a .jsx file among them', () => {
    const files = Object.fromEntries(CODE_EXTENSIONS.map((ext) => [`bench/src/kk/zz-leak.${ext}`, "import { growTown } from '@plat/layout';\nexport const x = growTown;\n"]));
    const r = checkBenchBoundary(tree({ ...CLEAN, ...files }, MANIFEST));
    expect(r.problems).toEqual([...CODE_EXTENSIONS].sort().map((ext) => `bench/src/kk/zz-leak.${ext}:1: a KERNEL bench (bench/src/kk) reaches @plat/layout`));
    expect(r.problems).toContain('bench/src/kk/zz-leak.jsx:1: a KERNEL bench (bench/src/kk) reaches @plat/layout');
  });

  // Hardening round S2 (L14 and L15: M0-s-01's notes N-3 and N-5 (a)): the check reads the parser's tokens. Before the
  // round it read the text for `from`, `import(` and `import `, so the two `require` forms passed.
  it('fails a KERNEL bench that loads a town package by a dynamic import, a require or a createRequire, one line each', () => {
    const r = checkBenchBoundary(tree({
      ...CLEAN,
      'bench/src/kk/a-dynamic.ts': "export const load = () =>\n  import('@plat/layout');\n",
      'bench/src/kk/b-require.cjs': "\nmodule.exports = require('@plat/site');\n",
      'bench/src/kk/c-create.ts': "import * as m from 'node:module';\n\nexport const x = m.createRequire(import.meta.url)('@plat/layout');\n",
      'bench/src/kk/c-named.ts': "import { createRequire } from 'node:module';\nconst load = createRequire(import.meta.url);\nexport const x = load('@plat/layout');\n",
      'bench/src/kk/d-template.ts': 'export const load = () => import(/* the model */ `@plat/model`);\n',
    }, MANIFEST));
    expect(r.problems).toEqual([
      'bench/src/kk/a-dynamic.ts:2: a KERNEL bench (bench/src/kk) reaches @plat/layout',
      'bench/src/kk/b-require.cjs:2: a KERNEL bench (bench/src/kk) reaches @plat/site',
      'bench/src/kk/c-create.ts:3: a KERNEL bench (bench/src/kk) uses createRequire, whose result loads any package under any name (import the package by name)',
      'bench/src/kk/c-named.ts:1: a KERNEL bench (bench/src/kk) uses createRequire, whose result loads any package under any name (import the package by name)',
      'bench/src/kk/d-template.ts:1: a KERNEL bench (bench/src/kk) reaches @plat/model',
    ]);
  });

  // `require` is read through the call expression: before, only a `(` standing directly behind the word made it a call.
  it('fails a KERNEL bench that calls require in any spelling: optional, parenthesised, a member, last of a sequence, asserted, an import assignment', () => {
    const r = checkBenchBoundary(tree({
      ...CLEAN,
      'bench/src/kk/a-optional.cjs': "\nmodule.exports = require?.('@plat/layout');\n",
      'bench/src/kk/b-parens.cjs': "module.exports = (require)('@plat/site');\n",
      'bench/src/kk/c-member.cjs': "module.exports = [\n  module.require('@plat/model'),\n  module?.['require']?.(`@plat/tables`),\n  (0, require)('@plat/layout'),\n  new require('@plat/site'),\n];\n",
      'bench/src/kk/d-typed.cts': "import m = require('@plat/model');\nexport const x = [m, require!('@plat/site' as string)];\n",
    }, MANIFEST));
    expect(r.problems).toEqual([
      'bench/src/kk/a-optional.cjs:2: a KERNEL bench (bench/src/kk) reaches @plat/layout',
      'bench/src/kk/b-parens.cjs:1: a KERNEL bench (bench/src/kk) reaches @plat/site',
      'bench/src/kk/c-member.cjs:2: a KERNEL bench (bench/src/kk) reaches @plat/model',
      'bench/src/kk/c-member.cjs:3: a KERNEL bench (bench/src/kk) reaches @plat/tables',
      'bench/src/kk/c-member.cjs:4: a KERNEL bench (bench/src/kk) reaches @plat/layout',
      'bench/src/kk/c-member.cjs:5: a KERNEL bench (bench/src/kk) reaches @plat/site',
      'bench/src/kk/d-typed.cts:1: a KERNEL bench (bench/src/kk) reaches @plat/model',
      'bench/src/kk/d-typed.cts:2: a KERNEL bench (bench/src/kk) reaches @plat/site',
    ]);
    // require handed on or asked about, and a call of another name, load nothing
    const other = { 'bench/src/kk/e-other.cjs': "module.exports = [typeof require, String(require), required('@plat/layout'), require.resolve];\n" };
    expect(checkBenchBoundary(tree({ ...CLEAN, ...other }, MANIFEST))).toEqual({ ok: true, problems: [] });
  });

  it('reports a town import, a require and a createRequire of a shared helper once for the folder, however many files reach it', () => {
    const r = checkBenchBoundary(tree({
      ...CLEAN,
      'bench/src/kk/one.ts': "import { h } from '../infra/helper.js';\nexport const a = h;\n",
      'bench/src/kk/two.ts': "import { h } from '../infra/helper.js';\nexport const b = h;\n",
      'bench/test/kk/three.cjs': "module.exports = require('../../src/infra/legacy');\n",
      'bench/src/infra/helper.ts': "import { growTown } from '@plat/layout';\nexport const h = growTown;\n",
      'bench/src/infra/legacy.cjs': "const { createRequire: make } = require('node:module');\nmodule.exports = [make, require('@plat/tables')];\n",
    }, MANIFEST));
    expect(r.problems).toEqual([
      'bench/src/infra/helper.ts:1: a KERNEL bench (bench/src/kk) reaches @plat/layout',
      'bench/src/infra/legacy.cjs:1: a KERNEL bench (bench/test/kk) uses createRequire, whose result loads any package under any name (import the package by name)',
      'bench/src/infra/legacy.cjs:2: a KERNEL bench (bench/test/kk) reaches @plat/tables',
    ]);
  });

  it('takes no comment, no string and no other `from` or `require` for an import, and refuses a file it cannot parse', () => {
    const files = {
      ...CLEAN,
      'bench/src/kk/words.ts': [
        "// import { growTown } from '@plat/layout'; a createRequire(import.meta.url)('@plat/layout') would be refused",
        "/* require('@plat/site') */",
        'export const note = "import(\'@plat/layout\') and require(\'@plat/layout\'), or createRequire";',
        'export const text = `from \'@plat/model\' ${note}`;',
        "export const letters = Array.from('@plat/layout');",
        "import { readFileSync } from 'node:fs';",
        'export const read = readFileSync;',
        '',
      ].join('\n'),
    };
    expect(checkBenchBoundary(tree(files, MANIFEST))).toEqual({ ok: true, problems: [] });
    const broken = checkBenchBoundary(tree({ ...files, 'bench/src/kk/zz-broken.ts': 'export const = 1;\n' }, MANIFEST));
    expect(broken.problems).toHaveLength(1);
    expect(broken.problems[0]).toMatch(/^bench\/src\/kk\/zz-broken\.ts:1: a KERNEL bench \(bench\/src\/kk\) holds or reaches a file that cannot be parsed \(/);
  });

  it('leaves a TOWN or INFRA folder free to import a town package', () => {
    const r = checkBenchBoundary(tree({ ...CLEAN, 'bench/src/infra/x.ts': "import { m } from '@plat/model';\nexport const x = m;\n" }, MANIFEST));
    expect(r.ok).toBe(true);
  });
});
