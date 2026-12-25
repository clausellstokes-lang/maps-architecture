// M0-c-06: the bench writes the generated lifecycle (§2.8) through @plat/model's `generatedLifecycle` alone. A harness
// that spells the record itself (`{ existence: 'generated', flags: …, since: … }`) keeps its own copy of a value and a key
// order the digests read, which the model's builder can leave behind. The scan reads every TypeScript source under
// bench/src with TypeScript's parser, so a comment, a string or a type that names the pair is no finding.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const PLAT = fileURLToPath(new URL('../../../', import.meta.url));

/** Every .ts source under `dir` (relative to plat/), skipping node_modules and dist, in name order. */
function sources(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(`${PLAT}${dir}`).sort()) {
    if (name === 'node_modules' || name === 'dist') continue;
    const rel = `${dir}/${name}`;
    if (statSync(`${PLAT}${rel}`).isDirectory()) out.push(...sources(rel));
    else if (/\.(ts|mts|cts)$/.test(name) && !name.endsWith('.d.ts')) out.push(rel);
  }
  return out;
}

/** An expression without its parentheses and type assertions (`('generated' as const)` is `'generated'`). */
function bare(e: ts.Expression): ts.Expression {
  let x = e;
  while (ts.isParenthesizedExpression(x) || ts.isAsExpression(x) || ts.isSatisfiesExpression(x) || ts.isTypeAssertionExpression(x) || ts.isNonNullExpression(x)) x = x.expression;
  return x;
}

/** The property name as written: `a`, `'a'` or `['a']`; '' for a computed name that is no literal. */
function nameOf(n: ts.PropertyName): string {
  if (ts.isIdentifier(n) || ts.isStringLiteralLike(n)) return n.text;
  if (!ts.isComputedPropertyName(n)) return '';
  const x = bare(n.expression);
  return ts.isStringLiteralLike(x) ? x.text : '';
}

/** The lines of `text` where an object literal gives `existence` the literal value `generated`. */
function spelled(file: string, text: string): number[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.ES2022, false);
  const lines: number[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isPropertyAssignment(n) && nameOf(n.name) === 'existence') {
      const v = bare(n.initializer);
      if (ts.isStringLiteralLike(v) && v.text === 'generated') lines.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return lines;
}

describe("the generated lifecycle is the model's in every harness (§2.8)", () => {
  it("no source under bench/src spells an object with existence: 'generated'", () => {
    const files = sources('bench/src');
    for (const f of ['bench/src/bentcut/district.ts', 'bench/src/fusion/runs.ts', 'bench/src/fusion-ng/hoods.ts']) expect(files).toContain(f);
    expect(files.flatMap((f) => spelled(f, readFileSync(`${PLAT}${f}`, 'utf8')).map((line) => `${f}:${String(line)}`))).toEqual([]);
  });

  it('the scan fires on each spelling of a planted text, and on no comment, string, type or other value', () => {
    const planted = [
      "const a = { existence: 'generated', flags: {} };",
      'const b = { "existence": "generated" };',
      "const c = { ['existence']: ('generated' as const) };",
      'const d = { record: { lifecycle: {',
      '  existence: `generated`,',
      '} } };',
      "// { existence: 'generated' }",
      "/* { existence: 'generated' } */",
      'const e = "{ existence: \'generated\' }";',
      "const f = `{ existence: 'generated' }`;",
      "type G = { existence: 'generated' };",
      "const h = { existence: 'destroyed', kind: 'generated' };",
      "const i = f === 'generated' ? { existence: h.existence } : null;",
    ].join('\n');
    expect(spelled('planted.ts', planted)).toEqual([1, 2, 3, 5]);
  });
});
