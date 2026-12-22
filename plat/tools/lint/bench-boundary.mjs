// The whole-tree check `bench-boundary` (C-0259 (4); run by `corepack pnpm lint`): kernel benchmarks stay separable
// from town benchmarks without moving a file (moving would break landed records). bench/manifest.json classifies every
// folder of bench/src and bench/test;
// a folder missing from it, listed twice, or listed but absent fails; a KERNEL folder whose files import (directly, or
// through bench-internal relative imports) @plat/layout, site, model or tables — by package name or by a relative path
// into packages/<town>/ — fails, naming file:line. `@plat/testkit` is allowed in a KERNEL folder (its fuzz, crosshost,
// constructive and oracles parts import only @plat/kernel); its barrel still loads metrics/parity (model, tables) at run
// time, which a `@plat/testkit/kernel` subpath export would end (owner-gated: a public-API addition).
// A file is read as the parser's tokens, as kernel-boundary reads the kernel's (hardening round S2; it was read as
// text): `from '…'`, `import '…'`, `import('…')` and `require('…')`, each with a literal specifier, are imports; a
// comment, or a string that only mentions the words, is not code. `createRequire` in a file a KERNEL folder holds or
// reaches is refused by itself, once for the file, since the function it returns may bear any name. Not read: a
// computed specifier (`import(name)`), a `require` or `createRequire` under another name than its own, and code handed
// to another process as a string. Each problem line is printed once.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import tseslint from 'typescript-eslint';
import { moduleCandidates } from './resolve.mjs';
import { CODE_FILE, DECLARATION_FILE, byCodeUnit, relPath } from './rules/shared.mjs';

/** The town packages a KERNEL bench may not reach: the boundary's notion, not the allowlist's MODEL_PACKAGES. */
export const TOWN = Object.freeze(['layout', 'site', 'model', 'tables']);

/**
 * A bench code file's name: every code extension (CODE_FILE, C-0128), `.jsx` among them since the hardening round S1
 * (W-2 (d), queue row L15: a `.jsx` file under a KERNEL bench folder used to escape the walk).
 */
const BENCH_CODE = CODE_FILE;

/** The bench code files under a folder, absolute, in code-unit order. */
function walk(d) {
  return readdirSync(d).sort(byCodeUnit).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : BENCH_CODE.test(n) ? [p] : [];
  });
}

/** The code file a relative specifier names, in every spelling moduleCandidates gives (C-0128), or null. */
function resolveRel(from, spec) {
  const base = resolve(dirname(from), spec.replace(/\?.*$/, ''));
  return [base, ...moduleCandidates(base)].find((c) => CODE_FILE.test(c) && !DECLARATION_FILE.test(c) && existsSync(c) && statSync(c).isFile()) ?? null;
}

const CREATE_REQUIRE = 'uses createRequire, whose result loads any package under any name (import the package by name)';

/** The text of a string token, or of a template token without a substitution; null for any other token. */
function literalOf(token) {
  if (token?.type === 'String') return token.value.slice(1, -1);
  return token?.type === 'Template' && token.value.endsWith('`') && token.value.startsWith('`') ? token.value.slice(1, -1) : null;
}

/**
 * What one source text loads, read from its tokens in source order: `{ line, spec }` for each import form with a
 * literal specifier (the line of its first word), `{ line, fault }` for the first `createRequire`.
 */
function loadsOf(rel, text) {
  const { tokens } = tseslint.parser.parseForESLint(text, { range: true, loc: true, tokens: true, comment: true, filePath: rel }).ast;
  const out = [];
  const created = tokens.find((t) => t.type === 'Identifier' && t.value === 'createRequire');
  tokens.forEach((t, i) => {
    const line = t.loc.start.line;
    if (t === created) out.push({ line, fault: CREATE_REQUIRE });
    if (!['from', 'import', 'require'].includes(t.value)) return; // a string token's value keeps its quotes
    const called = tokens[i + 1]?.value === '(';
    if (called ? t.value === 'from' : t.value === 'require') return; // Array.from('…'); a bare `require`
    const spec = literalOf(tokens[i + (called ? 2 : 1)]);
    if (spec !== null) out.push({ line, spec });
  });
  return out;
}

/** A file's loads (loadsOf), or its one fault when it does not parse, so an unread file fails the check. */
function readLoads(rel, file) {
  try {
    return loadsOf(rel, readFileSync(file, 'utf8'));
  } catch (err) {
    return [{ line: err.lineNumber ?? 0, fault: `holds or reaches a file that cannot be parsed (${err.message})` }];
  }
}

/**
 * The faults a file reaches through bench-internal relative imports: [{ file, line, what }], `what` a town package it
 * loads, a `createRequire`, or a parse failure. `loads` holds each file's loads, read once per check.
 */
function faultsOf(root, file, loads, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  const out = [];
  const rel = relPath(root, file);
  if (!loads.has(file)) loads.set(file, readLoads(rel, file));
  for (const { line, spec, fault } of loads.get(file)) {
    if (fault) out.push({ file: rel, line, what: fault });
    else if (spec.startsWith('@plat/')) {
      const pkg = spec.split('/')[1];
      if (TOWN.includes(pkg)) out.push({ file: rel, line, what: `reaches @plat/${pkg}` });
    } else if (spec.startsWith('.')) {
      const target = relative(root, resolve(dirname(file), spec)).split(sep).join('/');
      const parts = target.split('/');
      if (parts[0] === 'packages' && TOWN.includes(parts[1])) out.push({ file: rel, line, what: `reaches @plat/${parts[1]}` });
      else if (parts[0] === 'bench') {
        const t = resolveRel(file, spec);
        if (t) out.push(...faultsOf(root, t, loads, seen));
      }
    }
  }
  return out;
}

export function checkBenchBoundary(root, manifest = JSON.parse(readFileSync(join(root, 'bench', 'manifest.json'), 'utf8'))) {
  const problems = [];
  const loads = new Map();
  const classOf = new Map();
  for (const cls of ['kernel', 'town', 'infra']) {
    for (const d of manifest[cls] ?? []) {
      if (classOf.has(d)) problems.push(`bench/manifest.json: ${d} is listed as ${classOf.get(d)} and ${cls}`);
      classOf.set(d, cls);
      if (!existsSync(join(root, 'bench', d))) problems.push(`bench/manifest.json: ${d} is listed but absent`);
    }
  }
  for (const area of ['src', 'test']) {
    for (const n of readdirSync(join(root, 'bench', area)).sort(byCodeUnit)) {
      const d = `${area}/${n}`;
      if (!statSync(join(root, 'bench', d)).isDirectory()) continue;
      if (!classOf.has(d)) problems.push(`bench/${d}: not classified in bench/manifest.json (kernel | town | infra)`);
      if (classOf.get(d) !== 'kernel') continue;
      for (const f of walk(join(root, 'bench', d))) {
        for (const { file, line, what } of faultsOf(root, f, loads)) {
          const problem = `${file}:${line}: a KERNEL bench (bench/${d}) ${what}`;
          if (!problems.includes(problem)) problems.push(problem); // a shared import: once, not once per reaching file
        }
      }
    }
  }
  return { ok: problems.length === 0, problems };
}

export const check = {
  name: 'bench-boundary',
  run(root) {
    return checkBenchBoundary(resolve(root));
  },
};
