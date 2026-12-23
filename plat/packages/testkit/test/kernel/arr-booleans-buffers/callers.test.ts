// The one caller that names an engine (hardening round S6 of M0-a-08): the wall's repair, packages/layout/src/enceinte/
// rungs.ts (M0-c-02), asks the scratch overlay for its regions and takes a refusal as a refusal. It has another way where
// one is refused — the next rung —, and a wall that stands is not moved by a region cut another way; its own check
// (`selfTouches`) would besides read the two sides beside an edge under `minEdge` as touching, and an exact region may hold
// one. So every call of `booleans` and `buffer` there says `{ by: 'overlay' }`. The file is read as code, by the TypeScript
// parser: a call in a comment is none, and a seventh call that says nothing is found.
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const RUNGS = readFileSync(new URL('../../../../layout/src/enceinte/rungs.ts', import.meta.url), 'utf8');

/** Every call of `booleans` or `buffer` in the source, by any path (`k.geom.buffer` too): its name and the engine it names, null for none. */
function regionCalls(source: string): { fn: string; by: string | null }[] {
  const out: { fn: string; by: string | null }[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const fn = ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : '';
      if (fn === 'booleans' || fn === 'buffer') {
        const last = node.arguments[4]; // both take their options fifth
        const by = last !== undefined && ts.isObjectLiteralExpression(last) ? last.properties.find((p) => p.name !== undefined && ts.isIdentifier(p.name) && p.name.text === 'by') : undefined;
        out.push({ fn, by: by !== undefined && ts.isPropertyAssignment(by) && ts.isStringLiteral(by.initializer) ? by.initializer.text : null });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('rungs.ts', source, ts.ScriptTarget.Latest, true));
  return out;
}

describe('the wall’s repair asks for the overlay at each of its six calls', () => {
  it('four of booleans, two of buffer, each { by: \'overlay\' }', () => {
    const calls = regionCalls(RUNGS);
    expect(calls.map((c) => c.fn).sort()).toEqual(['booleans', 'booleans', 'booleans', 'booleans', 'buffer', 'buffer']);
    expect(calls.map((c) => c.by)).toEqual(['overlay', 'overlay', 'overlay', 'overlay', 'overlay', 'overlay']);
  });

  it('a planted seventh call that names no engine is found, one in a comment is not', () => {
    const planted = `${RUNGS}\nexport const seventh = (a: Ring[]) => booleans('union', a, [], 'nonzero');\n// booleans('union', a, [], 'nonzero')\n/* buffer(a, 1, 'round', 'round') */\n`;
    expect(regionCalls(planted).map((c) => c.by)).toEqual([...regionCalls(RUNGS).map((c) => c.by), null]);
    expect(regionCalls("k.geom.buffer(a, 1, 'round', 'round', { by: 'exact' });")).toEqual([{ fn: 'buffer', by: 'exact' }]);
    expect(regionCalls("k.geom.buffer(a, 1, 'round', 'round', opts);")).toEqual([{ fn: 'buffer', by: null }]);
  });
});
