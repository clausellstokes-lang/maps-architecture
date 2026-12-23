// The whole-tree check model-coverage (C-0130, C-0131): every model-code file — the digest closure — is linted by the
// tree lint under the whole model rule set. Its cases run through the tree's own configuration: plat/'s
// eslint.config.js itself (the plant paths of C-0130 (1), judged without being written), and fixture trees built in the
// OS temporary folder whose eslint.config.js is plat/'s array as the tree's would be for that tree's closure — its
// ignores in force — so a file under a package's test/fixtures/ or dist/ that a model source reaches is ignored exactly
// as in plat/. Nothing is written into plat/. Every test that loads ESLint carries an explicit timeout (wall time grows
// with the load of the shared machine).
import { mkdirSync, realpathSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ESLint } from 'eslint';
import { afterAll, describe, expect, it } from 'vitest';
import { CONFIG_FILE, check, checkModelCoverage, missingModelRules, normalizedSetting } from './coverage.mjs';
import { digestClosure } from './digest-closure.mjs';
import { checkInlineDirectives } from './directives.mjs';
import { MODEL_RULES } from './rules/index.mjs';
import { PLAT_ROOT } from './rules/shared.mjs';
import { LINT_TIMEOUT, removeLater, removeTempTrees, tempTree } from './test-support.mjs';
import { isScannedFile } from './vendor-scan.mjs';

afterAll(removeTempTrees);

const url = (rel) => JSON.stringify(pathToFileURL(join(PLAT_ROOT, ...rel.split('/'))).href);

/**
 * A fixture tree's eslint.config.js: plat/'s own configuration array (its ignores, parsers and scopes) with the
 * plat/digest-closure entry recommendedFor gives this tree's closure — what plat/'s would be if this tree were plat/ —
 * then TypeScript parsed without type information (the fixture lies in no TypeScript project) and the path rules judging
 * against this root; `extra` entries follow.
 */
function treeConfig(extra = []) {
  return [
    `import tree from ${url('eslint.config.js')};`,
    `import { recommendedFor } from ${url('tools/lint/index.mjs')};`,
    `import { digestClosure } from ${url('tools/lint/digest-closure.mjs')};`,
    'export default [',
    '  ...tree,',
    "  ...recommendedFor(digestClosure(import.meta.dirname)).filter((c) => c.name === 'plat/digest-closure'),",
    "  { files: ['**/*.{ts,tsx,mts,cts}'], languageOptions: { parserOptions: { projectService: false, project: null } } },",
    '  { settings: { plat: { root: import.meta.dirname } } },',
    ...extra.map((e) => `  ${e},`),
    '];',
    '',
  ].join('\n');
}

/** A fixture tree under the OS temporary folder (its real path, so ESLint's paths and ours agree). */
const tree = (files) => tempTree('plat-coverage-', files, { real: true });

/** A problem's file and kind: `<rel> ignored | without <rules> | second configuration | no configuration`. */
function brief(p) {
  const [rel, rest] = [p.slice(0, p.indexOf(': ')), p.slice(p.indexOf(': ') + 2)];
  if (/eslint\.config\.js ignores it/.test(rest)) return `${rel} ignored`;
  const without = / lints without (.+?) at the model setting/.exec(rest);
  if (without) return `${rel} without ${without[1]}`;
  if (/^a second ESLint configuration/.test(rest)) return `${rel} second configuration`;
  if (/neither code the tree lint reads nor JSON data/.test(rest)) return `${rel} unjudged`;
  if (/cannot be computed/.test(rest)) return `${rel} no configuration`;
  if (/reached through a symbolic link to a folder/.test(rest)) return `${rel} through a link`;
  return `${rel} ?? ${rest}`;
}

const ALL = Object.keys(MODEL_RULES).sort().join(', ');

describe('the whole-tree check model-coverage', () => {
  it('refuses closure files in folders the tree\'s own eslint.config.js ignores (the checker\'s H1 paths, plat/\'s configuration)', async () => {
    // plat/'s eslint.config.js as `corepack pnpm lint` loads it, over closure paths in ignored folders (judged, not
    // written):
    // a closure that reaches a package's test/fixtures/ or dist/ is refused, and a model source is linted.
    const closure = {
      files: ['packages/kernel/src/index.ts', 'packages/kernel/test/fixtures/zz-q/x.mjs', 'packages/model/dist/zz/y.mjs', 'packages/site/src/zz/coverage/c.ts'],
    };
    const r = await checkModelCoverage(PLAT_ROOT, { eslint: new ESLint({ cwd: PLAT_ROOT }), closure });
    expect(r.problems.map(brief)).toEqual([
      'packages/kernel/test/fixtures/zz-q/x.mjs ignored',
      'packages/model/dist/zz/y.mjs ignored',
      'packages/site/src/zz/coverage/c.ts ignored',
    ]);
    expect(r).toMatchObject({ ok: false, counts: { files: 4, linted: 1, vendored: 0 } });
  }, LINT_TIMEOUT);

  it('refuses the checker\'s H1 plants in a tree under the tree\'s configuration, which the tree lint alone passes', async () => {
    const root = tree({
      'eslint.config.js': treeConfig(),
      'packages/kernel/src/index.ts': "export { s } from '../data-zz/x.mjs';\n",
      'packages/kernel/data-zz/x.mjs': 'export const s = Math.sin(1);\n',
      // model sources that reach an ignored folder: a package's test/fixtures/ and its dist/
      'packages/kernel/src/zz-r/c6.ts': "export { q } from '../../test/fixtures/zz-q/x.mjs';\n",
      'packages/kernel/test/fixtures/zz-q/x.mjs': 'export const q = Math.cos(1) + Date.now() + 2 ** 0.5;\n',
      'packages/model/src/zz-r/c7.ts': "export { y } from '../../dist/zz/y.mjs';\n",
      'packages/model/dist/zz/y.mjs': 'export const y = Math.tan(1) + Object.keys({ b: 1, a: 2 }).length;\n',
      // model sources placed in ignored folders seed the closure themselves
      'packages/layout/src/zz-dist/dist/seed.mjs': 'export const z = Math.exp(1);\n',
      'packages/site/src/zz-cov/coverage/seed.mjs': 'export const c = Math.log(2);\n',
    });
    const closure = digestClosure(root);
    expect(closure.outside).toEqual(['packages/kernel/data-zz/x.mjs', 'packages/kernel/test/fixtures/zz-q/x.mjs', 'packages/model/dist/zz/y.mjs']);

    // What the check exists to catch: the tree lint never reads the ignored files, and reports only the reached one.
    const eslint = new ESLint({ cwd: root });
    for (const rel of ['packages/kernel/test/fixtures/zz-q/x.mjs', 'packages/model/dist/zz/y.mjs', 'packages/layout/src/zz-dist/dist/seed.mjs', 'packages/site/src/zz-cov/coverage/seed.mjs']) {
      expect(await eslint.isPathIgnored(join(root, rel)), rel).toBe(true);
    }
    const results = await eslint.lintFiles(['.']);
    expect(Object.fromEntries(results.map((x) => [x.filePath.slice(root.length + 1), x.messages.map((m) => `${m.line} ${m.ruleId ?? m.message}`)]))).toEqual({
      'eslint.config.js': [],
      'packages/kernel/data-zz/x.mjs': ['1 plat/math-allowlist'],
      'packages/kernel/src/index.ts': [],
      'packages/kernel/src/zz-r/c6.ts': [],
      'packages/model/src/zz-r/c7.ts': [],
    });

    const r = await check.run(root); // the check as `corepack pnpm lint` runs it
    expect(r).toEqual(await checkModelCoverage(root));
    expect(r.problems.map(brief)).toEqual([
      'packages/kernel/test/fixtures/zz-q/x.mjs ignored',
      'packages/layout/src/zz-dist/dist/seed.mjs ignored',
      'packages/model/dist/zz/y.mjs ignored',
      'packages/site/src/zz-cov/coverage/seed.mjs ignored',
    ]);
    expect(r).toMatchObject({ ok: false, counts: { files: 8, linted: 4, vendored: 0 } });
  }, LINT_TIMEOUT);

  it('refuses model code that a weaker setting or a nested configuration takes model rules from', async () => {
    const root = tree({
      'eslint.config.js': treeConfig([
        "{ files: ['packages/site/src/weak/**'], rules: { 'plat/math-allowlist': 'warn', 'plat/no-nondeterminism': ['error', { globalObjects: false }] } }",
      ]),
      'packages/kernel/src/fine.mjs': 'export const f = 1;\n',
      'packages/site/src/weak/a.mjs': 'export const a = 1;\n',
      'packages/layout/src/nest/b.mjs': 'export const b = Math.sin(1);\n',
      'packages/layout/src/nest/eslint.config.js': 'export default [{}];\n',
      'tools/zz/eslint.config.mjs': 'export default [{}];\n',
    });
    // ESLint looks the configuration up from each file's folder: the nested one lints b.mjs with no rule at all.
    const [b] = await new ESLint({ cwd: root }).lintFiles(['packages/layout/src/nest/b.mjs']);
    expect(b.messages).toEqual([]);

    const r = await checkModelCoverage(root);
    expect(r.problems.map(brief)).toEqual([
      'packages/layout/src/nest/eslint.config.js second configuration',
      'tools/zz/eslint.config.mjs second configuration',
      `packages/layout/src/nest/b.mjs without ${ALL}`,
      `packages/layout/src/nest/eslint.config.js without ${ALL}`,
      'packages/site/src/weak/a.mjs without plat/math-allowlist, plat/no-nondeterminism',
    ]);
    expect(r).toMatchObject({ ok: false, counts: { files: 4, linted: 1, vendored: 0 } });
  }, LINT_TIMEOUT);

  // Hardening round S2 (L15, note N2): a second configuration is found where ESLint's lookup finds it, whatever the
  // folder's name; before the round only the tree walk looked, and it skips coverage/, dist/ and node_modules/.
  it('refuses a second configuration in a folder the tree walk skips, naming it, and counts no file under it as linted', async () => {
    const carriesTheModelRules = `import { MODEL_RULES, rules } from ${url('tools/lint/rules/index.mjs')};\nexport default [{ files: ['**/*.{js,mjs}'], plugins: { plat: { rules } }, rules: { ...MODEL_RULES } }];\n`;
    const root = tree({
      'eslint.config.js': treeConfig(),
      'packages/kernel/zz/coverage/eslint.config.mjs': carriesTheModelRules,
      'packages/kernel/zz/coverage/n.mjs': 'export const n = Math.sin(1) + 2 ** 0.5;\n',
      'packages/kernel/zz/plain/p.mjs': 'export const p = 1;\n',
      'packages/kernel/src/zz.ts': "export { n } from '../zz/coverage/n.mjs';\nexport { p } from '../zz/plain/p.mjs';\n",
      // the same one folder further up, in a dist/ the walk skips
      'packages/model/dist/eslint.config.cjs': `module.exports = (async () => (await import(${url('tools/lint/zz-none.mjs')})).default)();\n`,
      'packages/model/dist/deep/m.mjs': 'export const m = 1;\n',
      'packages/model/src/zz.ts': "export { m } from '../dist/deep/m.mjs';\n",
    });
    // What the check exists to catch: under the nested configuration the file is not ignored and carries every model
    // rule, yet the tree lint never enters its folder.
    const eslint = new ESLint({ cwd: root });
    const n = join(root, 'packages/kernel/zz/coverage/n.mjs');
    expect(await eslint.isPathIgnored(n)).toBe(false);
    expect(missingModelRules(await eslint.calculateConfigForFile(n))).toEqual([]);
    const results = await eslint.lintFiles(['packages/kernel']);
    expect(results.map((x) => x.filePath.slice(root.length + 1)).sort()).toEqual(['packages/kernel/src/zz.ts', 'packages/kernel/zz/plain/p.mjs']);
    expect(results.flatMap((x) => x.messages)).toEqual([]);

    const r = await checkModelCoverage(root);
    expect(r.problems.map(brief)).toEqual([
      'packages/kernel/zz/coverage/eslint.config.mjs second configuration',
      'packages/model/dist/eslint.config.cjs second configuration',
      'packages/model/dist/deep/m.mjs no configuration',
    ]);
    expect(r).toMatchObject({ ok: false, counts: { files: 5, linted: 3, vendored: 0 } }); // the two sources and p.mjs
  }, LINT_TIMEOUT);

  it('refuses a second configuration that is a symbolic link, and a closure file reached through a linked folder', async () => {
    const root = tree({
      'eslint.config.js': treeConfig(),
      'tools/zz/other.mjs': 'export default [{}];\n',
      'tools/zz/real/n.mjs': 'export const n = Math.sin(1);\n',
      'packages/kernel/src/zz.ts': "export { n } from '../zz-link/n.mjs';\n",
      'packages/site/src/nest/b.mjs': 'export const b = 1;\n',
      'bench/zz/c.mjs': 'export const c = 1;\n', // no model code: the tree walk's own finding
    });
    symlinkSync('../../tools/zz/other.mjs', join(root, 'bench/zz/eslint.config.js'));
    symlinkSync('../../tools/zz/real', join(root, 'packages/kernel/zz-link'));
    symlinkSync('../../../../tools/zz/other.mjs', join(root, 'packages/site/src/nest/eslint.config.mjs'));
    // The tree lint reads the folder at its real path only, where no model rule applies.
    const results = await new ESLint({ cwd: root }).lintFiles(['packages/kernel', 'tools']);
    expect(results.map((x) => x.filePath.slice(root.length + 1)).sort()).toEqual(['packages/kernel/src/zz.ts', 'tools/zz/other.mjs', 'tools/zz/real/n.mjs']);
    expect(results.flatMap((x) => x.messages)).toEqual([]);

    const r = await checkModelCoverage(root);
    expect(r.problems.map(brief)).toEqual([
      'bench/zz/eslint.config.js second configuration',
      'packages/site/src/nest/eslint.config.mjs second configuration',
      'packages/kernel/zz-link/n.mjs through a link',
      `packages/site/src/nest/b.mjs without ${ALL}`,
      `packages/site/src/nest/eslint.config.mjs without ${ALL}`, // a model source itself, by its place
    ]);
    expect(r).toMatchObject({ ok: false, counts: { files: 4, linted: 1, vendored: 0 } });
  }, LINT_TIMEOUT);

  it('leaves the files the vendored scan reads to it, and refuses every other ignored file under vendor/', async () => {
    const root = tree({
      'eslint.config.js': treeConfig(),
      'vendor/zz-lib@1.0.0/package.json': '{}\n',
      'vendor/zz-lib@1.0.0/index.js': 'export default 1;\n',
      'vendor/zz-lib@1.0.0/view.jsx': 'export const v = 1;\n',
      'vendor/loose/x.mjs': 'export const x = 1;\n',
      'packages/kernel/src/adapters/zz-lib.ts': [
        "export { default } from '../../../../vendor/zz-lib@1.0.0/index.js';",
        "export { v } from '../../../../vendor/zz-lib@1.0.0/view.jsx';",
        "export { x } from '../../../../vendor/loose/x.mjs';",
        '',
      ].join('\n'),
    });
    expect(isScannedFile(root, 'vendor/zz-lib@1.0.0/index.js')).toBe(true);
    for (const rel of ['vendor/zz-lib@1.0.0/view.jsx', 'vendor/zz-lib@1.0.0/index.d.ts', 'vendor/zz-lib@1.0.0/node_modules/q/index.js', 'vendor/loose/x.mjs', 'vendor/zz-lib@1.0.0', 'packages/kernel/src/adapters/zz-lib.ts']) {
      expect(isScannedFile(root, rel), rel).toBe(false);
    }
    const r = await checkModelCoverage(root);
    expect(r.problems.map(brief)).toEqual(['vendor/loose/x.mjs ignored', 'vendor/zz-lib@1.0.0/view.jsx ignored']);
    expect(r).toMatchObject({ ok: false, counts: { files: 4, linted: 1, vendored: 1 } });
  }, LINT_TIMEOUT);

  it('fails closed when no configuration can be computed for model code', async () => {
    const root = tree({ 'packages/kernel/src/a.mjs': 'export const a = 1;\n' });
    const failing = { isPathIgnored: async () => { throw new Error('Could not find config file.'); } };
    const r = await checkModelCoverage(root, { eslint: failing });
    expect(r.problems.map(brief)).toEqual(['packages/kernel/src/a.mjs no configuration']);
    expect(r.ok).toBe(false);
    // Not ignored, yet no configuration computed (unreachable in ESLint 10.12; C-0131 (3)): every model rule is missing,
    // so the file is refused, not counted as linted.
    const unmatched = { isPathIgnored: async () => false, calculateConfigForFile: async () => undefined };
    const u = await checkModelCoverage(root, { eslint: unmatched });
    expect(u.problems.map(brief)).toEqual([`packages/kernel/src/a.mjs without ${ALL}`]);
    expect(u).toMatchObject({ ok: false, counts: { files: 1, linted: 0 } });
  });

  // C-0005's registries: versioned JSON inside @plat/kernel that the kernel reads (model code may not import node:fs).
  const JSON_DATA = {
    'eslint.config.js': treeConfig(),
    // the registry path of C-0005
    'packages/kernel/src/arena/roles.json': '{ "version": 1, "roles": [{ "id": 0, "name": "zz-wall" }] }\n',
    'packages/kernel/src/arena/zz-read.ts': "import roles from './roles.json';\nexport const zzRoleCount: number = roles.roles.length;\n",
    'packages/kernel/src/registry/stages.json': '{ "version": 1, "stages": ["S0"] }\n',
    'packages/kernel/src/registry/zz-stages.ts': "import stages from './stages.json';\nexport const zzStageCount: number = stages.stages.length;\n",
    // the same in @plat/tables, a JSON file outside a package's src/, and one in an ignored folder: all data
    'packages/tables/src/zz-table.json': '{ "cells": [1, 2] }\n',
    'packages/tables/src/zz-read.ts': "import table from './zz-table.json';\nexport const zzCells: number = table.cells.length;\n",
    'packages/kernel/data/zz-outside.json': '{ "n": 1 }\n',
    'packages/kernel/src/zz-outside.ts': "import outside from '../data/zz-outside.json';\nexport const zzN: number = outside.n;\n",
    'packages/site/test/fixtures/zz/table.json': '{ "n": 2 }\n',
    'packages/site/src/zz-fixture.ts': "import table from '../test/fixtures/zz/table.json';\nexport const zzT: number = table.n;\n",
  };
  const DATA = ['packages/kernel/data/zz-outside.json', 'packages/kernel/src/arena/roles.json', 'packages/kernel/src/registry/stages.json', 'packages/site/test/fixtures/zz/table.json', 'packages/tables/src/zz-table.json'];

  it('passes model code that imports its JSON data (C-0005\'s registries) through the tree lint, inline-directives and model-coverage (the checker\'s B1, C-0131)', async () => {
    const root = tree(JSON_DATA);
    const closure = digestClosure(root);
    expect(closure.data).toEqual(DATA);
    expect(closure.files).toEqual(['packages/kernel/src/arena/zz-read.ts', 'packages/kernel/src/registry/zz-stages.ts', 'packages/kernel/src/zz-outside.ts', 'packages/site/src/zz-fixture.ts', 'packages/tables/src/zz-read.ts']);
    expect(closure.outside).toEqual([]); // no JSON file in the plat/digest-closure entry: ESLint would parse it as code
    expect(closure.unjudged).toEqual([]);

    // The tree lint through plat/'s own configuration array: every source read, nothing reported, no JSON parsed as code.
    const results = await new ESLint({ cwd: root }).lintFiles(['.']);
    expect(results.map((x) => x.filePath.slice(root.length + 1)).sort()).toEqual(['eslint.config.js', ...closure.files]);
    expect(results.flatMap((x) => x.messages)).toEqual([]);

    expect(checkInlineDirectives(root)).toEqual({ ok: true, problems: [], counts: { files: 5, directives: 0 } });
    const r = await check.run(root); // the check as `corepack pnpm lint` runs it
    expect(r).toEqual({ ok: true, problems: [], counts: { files: 5, linted: 5, vendored: 0, data: 5 } });
  }, LINT_TIMEOUT);

  it('still refuses a code file reached the same way under test/fixtures/ (C-0130 (1), C-0131)', async () => {
    const root = tree({
      ...JSON_DATA,
      'packages/kernel/test/fixtures/zz-q/x.mjs': 'export const q = Math.cos(1);\n',
      'packages/kernel/src/arena/zz-code.ts': "export { q } from '../../test/fixtures/zz-q/x.mjs';\n",
    });
    const closure = digestClosure(root);
    expect(closure.data).toEqual(DATA);
    expect(closure.outside).toEqual(['packages/kernel/test/fixtures/zz-q/x.mjs']);
    const r = await check.run(root);
    expect(r.problems.map(brief)).toEqual(['packages/kernel/test/fixtures/zz-q/x.mjs ignored']);
    expect(r).toMatchObject({ ok: false, counts: { files: 7, linted: 6, vendored: 0, data: 5 } });
  }, LINT_TIMEOUT);

  it('refuses a file model code reaches that is neither code nor JSON data (C-0131)', async () => {
    const root = tree({
      'eslint.config.js': treeConfig(),
      'packages/kernel/src/accel.wasm': '\0asm',
      'packages/kernel/src/addon.node': 'native',
      'packages/kernel/src/zz-accel.ts': "import accel from './accel.wasm';\nimport addon = require('./addon.node');\nexport const a = [accel, addon];\n",
    });
    const closure = digestClosure(root);
    expect(closure).toMatchObject({ files: ['packages/kernel/src/zz-accel.ts'], data: [], unjudged: ['packages/kernel/src/accel.wasm', 'packages/kernel/src/addon.node'] });
    const r = await check.run(root);
    expect(r.problems.map(brief)).toEqual(['packages/kernel/src/accel.wasm unjudged', 'packages/kernel/src/addon.node unjudged']);
    expect(r).toMatchObject({ ok: false, counts: { files: 1, linted: 1, vendored: 0, data: 0 } });
    expect(checkInlineDirectives(root)).toMatchObject({ ok: true, counts: { files: 1 } }); // read by neither check as code
  }, LINT_TIMEOUT);

  it('takes a path into node_modules for the vendored library it names when its bytes are the library\'s (the closing check\'s note N4, C-0131)', async () => {
    const root = tree({
      'eslint.config.js': treeConfig(),
      'vendor/zz-lib@1.0.0/package.json': '{ "name": "zz-lib", "version": "1.0.0" }\n',
      'vendor/zz-lib@1.0.0/index.js': 'export default 1;\n',
      'packages/kernel/package.json': '{ "name": "@plat/kernel", "dependencies": { "zz-lib": "workspace:*" } }\n',
      // the adapter's node_modules spelling, which dependency-direction allows (C-0129 (3))
      'packages/kernel/src/adapters/zz-lib.ts': "export { default } from '../../node_modules/zz-lib/index.js';\n",
      // a copy of the library's name that is not the vendored bytes: still model code the tree lint never reads
      'packages/layout/node_modules/zz-lib/index.js': 'export default Math.sin(1);\n',
      'packages/layout/src/zz-copy.ts': "export { default as c } from '../node_modules/zz-lib/index.js';\n",
      // a link of the name into the library's own node_modules, whose files the scan does not read: the same
      'vendor/zz-lib@1.0.0/node_modules/zz-lib/index.js': 'export default Math.cos(1);\n',
      'packages/site/src/zz-inner.ts': "export { default as i } from '../node_modules/zz-lib/index.js';\n",
      // a link of the name to another vendored library's folder: not the named library's bytes, the same
      'vendor/zz-other@1.0.0/package.json': '{ "name": "zz-other", "version": "1.0.0" }\n',
      'vendor/zz-other@1.0.0/index.js': 'export default 2;\n',
      'packages/tables/src/zz-other.ts': "export { default as o } from '../node_modules/zz-lib/index.js';\n",
    });
    mkdirSync(join(root, 'packages/kernel/node_modules'), { recursive: true });
    symlinkSync('../../../vendor/zz-lib@1.0.0', join(root, 'packages/kernel/node_modules/zz-lib'));
    mkdirSync(join(root, 'packages/site/node_modules'), { recursive: true });
    symlinkSync('../../../vendor/zz-lib@1.0.0/node_modules/zz-lib', join(root, 'packages/site/node_modules/zz-lib'));
    mkdirSync(join(root, 'packages/tables/node_modules'), { recursive: true });
    symlinkSync('../../../vendor/zz-other@1.0.0', join(root, 'packages/tables/node_modules/zz-lib'));

    const closure = digestClosure(root);
    expect(closure).toMatchObject({
      files: [
        'packages/kernel/src/adapters/zz-lib.ts',
        'packages/layout/node_modules/zz-lib/index.js', 'packages/layout/src/zz-copy.ts',
        'packages/site/node_modules/zz-lib/index.js', 'packages/site/src/zz-inner.ts',
        'packages/tables/node_modules/zz-lib/index.js', 'packages/tables/src/zz-other.ts',
      ],
      vendored: ['zz-lib'],
      data: [],
      unjudged: [],
    });
    // The library's folder is judged by its real path: the same closure through a root reached by a link.
    const alias = join(realpathSync(tmpdir()), `plat-coverage-alias-${process.pid}-${Date.now()}`);
    symlinkSync(root, alias);
    removeLater(alias);
    expect(digestClosure(alias)).toEqual(closure);

    // The adapter passes the tree lint and both checks; the copy and the two other links fail closed in both.
    const [adapter] = await new ESLint({ cwd: root }).lintFiles(['packages/kernel/src/adapters/zz-lib.ts']);
    expect(adapter.messages).toEqual([]);
    const unread = ['packages/layout/node_modules/zz-lib/index.js', 'packages/site/node_modules/zz-lib/index.js', 'packages/tables/node_modules/zz-lib/index.js'];
    const r = await check.run(root);
    expect(r.problems.map(brief)).toEqual(unread.map((f) => `${f} ignored`));
    const d = checkInlineDirectives(root);
    expect(d.problems.map((p) => p.replace(/ \(No matching configuration found.*$/, ''))).toEqual(unread.map((f) => `${f}:0: cannot be read`));
  }, LINT_TIMEOUT);

  // Hardening round S2 (L15, note N6): the closure takes a vendored library's file for the library's only when the
  // vendored scan reads it (isScannedFile); before the round it asked neither by the bare name nor by the path.
  describe('a vendored library\'s file the scan does not read', () => {
    const LIB = {
      'eslint.config.js': treeConfig(),
      'vendor/zz-lib@1.0.0/package.json': '{ "name": "zz-lib", "version": "1.0.0", "main": "index.js" }\n',
      'vendor/zz-lib@1.0.0/index.js': 'export default 1;\n',
      'vendor/zz-lib@1.0.0/zz.jsx': 'export const v = Math.sin(1) + 2 ** 0.5;\n',
      'packages/kernel/package.json': '{ "name": "@plat/kernel", "dependencies": { "zz-lib": "workspace:*" } }\n',
    };
    const linked = (files) => {
      const root = tree({ ...LIB, ...files });
      mkdirSync(join(root, 'packages/kernel/node_modules'), { recursive: true });
      symlinkSync('../../../vendor/zz-lib@1.0.0', join(root, 'packages/kernel/node_modules/zz-lib'));
      return root;
    };
    const adapter = (spec) => linked({ 'packages/kernel/src/adapters/zz-lib.ts': `export * from '${spec}';\n` });

    for (const [how, spec] of [['its bare name', 'zz-lib/zz.jsx'], ['its bare name without the extension', 'zz-lib/zz'], ['a path into node_modules', '../../node_modules/zz-lib/zz.jsx']]) {
      it(`is refused when model code reaches it by ${how}`, async () => {
        const root = adapter(spec);
        expect(digestClosure(root)).toMatchObject({ vendored: [], unjudged: ['vendor/zz-lib@1.0.0/zz.jsx'], external: [], unresolved: [] });
        const r = await check.run(root);
        expect(r.problems).toEqual(["vendor/zz-lib@1.0.0/zz.jsx: a file model code (the digest closure) reaches that is neither code the tree lint reads nor JSON data (a WebAssembly module, a native addon, an asset, a vendored library's file the scan does not read), so no model rule can judge it (§6.5 (3), C-0131)"]);
      }, LINT_TIMEOUT);
    }

    it('leaves the library\'s own entry and its scanned files accepted, by both spellings, and its JSON as data', async () => {
      for (const spec of ['zz-lib', 'zz-lib/index.js', '../../node_modules/zz-lib/index.js']) {
        const root = adapter(spec);
        expect(digestClosure(root), spec).toMatchObject({ vendored: ['zz-lib'], unjudged: [], data: [], unresolved: [] });
        expect(await check.run(root), spec).toMatchObject({ ok: true, problems: [] });
      }
      for (const spec of ['zz-lib/package.json', '../../node_modules/zz-lib/package.json']) {
        expect(digestClosure(adapter(spec)), spec).toMatchObject({ vendored: [], unjudged: [], data: ['vendor/zz-lib@1.0.0/package.json'] });
      }
    }, LINT_TIMEOUT);

    it('judges every file the library\'s manifest gives the bare name, and fails closed on a name that gives none', () => {
      const reach = (manifest, spec) => {
        const c = digestClosure(linked({
          'vendor/zz-lib@1.0.0/zz.d.ts': 'export {};\n',
          'vendor/zz-lib@1.0.0/package.json': JSON.stringify({ name: 'zz-lib', version: '1.0.0', ...manifest }),
          'packages/kernel/src/adapters/zz-lib.ts': `import '${spec}';\n`,
        }));
        return [...c.vendored, ...c.unjudged];
      };
      const jsx = 'vendor/zz-lib@1.0.0/zz.jsx';
      expect(reach({}, 'zz-lib')).toEqual(['zz-lib']); // index.js, with no entry named
      expect(reach({ main: 'zz.jsx' }, 'zz-lib')).toEqual([jsx]);
      expect(reach({ module: 'zz.jsx', main: 'index.js' }, 'zz-lib')).toEqual(['zz-lib', jsx]);
      expect(reach({ main: 'zz.jsx', exports: './index.js' }, 'zz-lib')).toEqual(['zz-lib']); // exports hides main
      expect(reach({ exports: { types: './zz.d.ts', import: './zz.jsx', require: './index.js' } }, 'zz-lib')).toEqual(['zz-lib', jsx]);
      expect(reach({ exports: { '.': './index.js', './view': { default: './zz.jsx' } } }, 'zz-lib/view')).toEqual([jsx]);
      expect(reach({ exports: { '.': './index.js', './view': { default: './zz.jsx' } } }, 'zz-lib')).toEqual(['zz-lib']);
      expect(reach({ main: 'gone.js' }, 'zz-lib')).toEqual(['vendor/zz-lib@1.0.0 (zz-lib)']);
      expect(reach({}, 'zz-lib/gone')).toEqual(['vendor/zz-lib@1.0.0 (zz-lib/gone)']);
      expect(reach({}, 'zz-lib/gone.js')).toEqual(['vendor/zz-lib@1.0.0 (zz-lib/gone.js)']);
      expect(reach({}, 'zz-lib/../../eslint.config.js')).toEqual(['vendor/zz-lib@1.0.0 (zz-lib/../../eslint.config.js)']);
    }, LINT_TIMEOUT);
  });

  it('reads ESLint\'s settings and the configuration files\' names', () => {
    expect(normalizedSetting('error')).toEqual([2]);
    expect(normalizedSetting(['warn', { a: 1 }])).toEqual([1, { a: 1 }]);
    expect(normalizedSetting([2])).toEqual([2]);
    expect(missingModelRules({ rules: Object.fromEntries(Object.keys(MODEL_RULES).map((n) => [n, [2]])) })).toEqual([]);
    expect(missingModelRules({ rules: { 'plat/math-allowlist': [2] } })).toEqual(Object.keys(MODEL_RULES).filter((n) => n !== 'plat/math-allowlist').sort());
    expect(missingModelRules(undefined)).toEqual(Object.keys(MODEL_RULES).sort());
    for (const n of ['eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs', 'eslint.config.ts', 'eslint.config.mts', 'eslint.config.cts']) expect(CONFIG_FILE.test(n), n).toBe(true);
    for (const n of ['eslint.config.json', 'my-eslint.config.js', '.eslintrc.js']) expect(CONFIG_FILE.test(n), n).toBe(false);
  });

  it('passes the real plat/ tree: every model-code file is linted under the whole model rule set', async () => {
    const r = await checkModelCoverage(PLAT_ROOT);
    expect(r.problems).toEqual([]);
    expect(r.ok).toBe(true);
    expect(r.counts.files).toBeGreaterThan(20);
    expect(r.counts.linted).toBe(r.counts.files - r.counts.vendored);
  }, LINT_TIMEOUT);
});
