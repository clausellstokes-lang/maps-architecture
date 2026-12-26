// M0-a-09 hardening round S23, LINE 3: WHAT LEFT THE KERNEL STAYS OUT. The one-face lay, its view of the transaction, the read
// ladder and the read observer had no reader but their own tests (J842 (6), J893 (8)). No source of arr/ declares one of their
// names again: read from the sources' syntax trees, so a name in a comment or a string is no declaration, and a declaration in
// any form (a function, a constant, a destructured or renamed one, a type, a class member, an import or export under the name) is.
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const GONE = ['layOne', 'viewOf', 'VIEW_SHARED', 'VIEW_OWN', 'VIEW_KEYS_CLASSED', 'setLayHook', 'LayRecord', 'UNOWNED', 'ladderRead', 'ReadShadow', 'setReadShadow'];
const ARR = new URL('../../../src/arr/', import.meta.url);

/** The names a source declares, each with its line. */
function declared(name: string, text: string): { name: string; at: string }[] {
  const src = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out: { name: string; at: string }[] = [];
  const walk = (n: ts.Node): void => {
    const id = (n as { readonly name?: ts.Node }).name;
    if (id !== undefined && (ts.isIdentifier(id) || ts.isStringLiteral(id)) && !ts.isPropertyAccessExpression(n)) out.push({ name: id.text, at: `${name}:${String(src.getLineAndCharacterOfPosition(id.getStart()).line + 1)}` });
    ts.forEachChild(n, walk);
  };
  walk(src);
  return out;
}
const found = (name: string, text: string): string[] => declared(name, text).filter((d) => GONE.includes(d.name)).map((d) => `${d.at} ${d.name}`);

describe('LINE 3: the lay, its view, the read ladder and the read observer are gone', () => {
  it('no source of packages/kernel/src/arr declares one of the names', () => {
    const files = readdirSync(ARR).filter((f) => f.endsWith('.ts')).sort();
    expect(files).toEqual(expect.arrayContaining(['bandUnion.ts', 'corridorUnion.ts', 'exactPlain.ts', 'kerb.ts', 'necks.ts', 'tileRings.ts']));
    const all = files.map((f) => ({ f, text: readFileSync(new URL(f, ARR), 'utf8') }));
    expect(all.flatMap(({ f, text }) => found(f, text))).toEqual([]);
    // the scan reads the files: the two that held them declare what stays
    const names = (f: string): string[] => declared(f, all.find((x) => x.f === f)?.text ?? '').map((d) => d.name);
    expect(names('bandUnion.ts')).toEqual(expect.arrayContaining(['ladderCore', 'bandClosings', 'slidContact', 'routeVertex']));
    expect(names('kerb.ts')).toEqual(expect.arrayContaining(['exactRead', 'setServedMode', 'switchedOn', 'interiorPoint']));
  });

  it('a planted declaration is found in every form; the name in a comment, a string or a use is not', () => {
    const forms = [
      'export function layOne(): void {}', 'const layOne = 1;', 'let { x: viewOf } = o;', 'export const VIEW_SHARED = [] as const;', 'export type VIEW_OWN = 1;', 'interface LayRecord { a: number }',
      'class C { ladderRead(): void {} }', "import { layIt as layOne } from './x.js';", "export { it as setReadShadow } from './x.js';", 'function f(UNOWNED: string): void {}', 'enum ReadShadow { a }', 'type T = { readonly setLayHook: number };',
    ];
    for (const s of forms) expect(found('planted.ts', s).length, s).toBe(1);
    const all = GONE.map((n) => `export const ${n} = 0;`).join('\n');
    expect(found('planted.ts', all).map((l) => l.split(' ')[1])).toEqual(GONE);
    for (const s of ['// export function layOne(): void {}', "const s = 'function layOne() {}';", 'const t = `const viewOf = 1`;', '/** setReadShadow */ const a = 1;', 'use(o.layOne, p.viewOf());']) expect(found('planted.ts', s), s).toEqual([]);
  });
});
