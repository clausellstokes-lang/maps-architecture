// The stage-1 selection has one derivation (`stageOneSet`, src/siting/slice.ts; C-0523, notes N-s6c-1): `boundaryOf` (the
// gates, the deck rule's and the reroute's selection) and `pinGates` (the committed outline, which `finish` takes from it;
// C-0601) both read the level set at t₁ from it, with the plaza's rings kept clear and the stage's rounding (C-0602) whether
// pins are given or not. Whether the stage is rounded is asked before it, where the regime is read, so no branch stands in
// it. This file reads the shape of the source, as the parser gives it, and plants each fault in the source's own text to show that the reading finds it.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const SOURCE = readFileSync(fileURLToPath(new URL('../../src/siting/slice.ts', import.meta.url)), 'utf8');

/** What the text of slice.ts does with the level set. */
interface Shape {
  /** The import clauses of ./levelset.js, and of any other module where they name `levelSet`. */
  imported: string[];
  /** Each use of `levelSet` in source order: the function it stands in and the field it is called on (null: no call). */
  levelSets: [string, string | null][];
  /** The functions a use of `stageOneSet` stands in, in source order. */
  readers: string[];
  /** The last argument of each `movedOutline` call: the rings the outline keeps clear when a gate's vertex moves. */
  movedClear: (string | null)[];
  /** The statements of `stageOneSet`'s body, by syntax kind, and the members of the options it hands `levelSet`. */
  body: string[];
  options: string[];
  /** Whether a branch (`if`, `?:`, `&&`, `||`, `??`, `switch`) stands in the body. */
  branches: boolean;
}

function shapeOf(text: string): Shape {
  const sf = ts.createSourceFile('slice.ts', text, ts.ScriptTarget.ES2022, true);
  const shape: Shape = { imported: [], levelSets: [], readers: [], movedClear: [], body: [], options: [], branches: false };
  /** An identifier read as a value: neither a declaration's or a property's name nor an import's. */
  const isRead = (n: ts.Identifier): boolean => {
    const p = n.parent;
    if (ts.isImportSpecifier(p) || ts.isTypeReferenceNode(p)) return false;
    if ((ts.isFunctionDeclaration(p) || ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isPropertyAccessExpression(p)) && p.name === n) return false;
    return true;
  };
  const visit = (n: ts.Node, fn: string): void => {
    const inFn = ts.isFunctionDeclaration(n) && n.name !== undefined ? n.name.text : fn;
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier) && (n.moduleSpecifier.text === './levelset.js' || /\blevelSet\b/.test(n.importClause?.getText(sf) ?? ''))) shape.imported.push(n.importClause?.getText(sf) ?? '');
    if (ts.isIdentifier(n) && isRead(n)) {
      const call = ts.isCallExpression(n.parent) && n.parent.expression === n ? n.parent : null;
      if (n.text === 'levelSet') shape.levelSets.push([fn, call?.arguments[0]?.getText(sf) ?? null]);
      if (n.text === 'stageOneSet') shape.readers.push(fn);
      if (n.text === 'movedOutline') shape.movedClear.push(call?.arguments[3]?.getText(sf) ?? null);
    }
    if (ts.isFunctionDeclaration(n) && n.name?.text === 'stageOneSet' && n.body !== undefined) {
      shape.body.push(...n.body.statements.map((s) => ts.SyntaxKind[s.kind]));
      const first = n.body.statements[0];
      const call = first !== undefined && ts.isReturnStatement(first) ? first.expression : undefined;
      const options = call !== undefined && ts.isCallExpression(call) ? call.arguments[2] : undefined;
      if (options !== undefined && ts.isObjectLiteralExpression(options)) shape.options.push(...options.properties.map((p) => p.getText(sf)));
      const branch = (x: ts.Node): boolean =>
        ts.isIfStatement(x) || ts.isSwitchStatement(x) || ts.isConditionalExpression(x) ||
        (ts.isBinaryExpression(x) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(x.operatorToken.kind)) ||
        (ts.forEachChild(x, branch) ?? false);
      shape.branches = branch(n.body);
    }
    ts.forEachChild(n, (c) => visit(c, inFn));
  };
  visit(sf, '');
  return shape;
}

/** The one lawful shape: the two calls of `levelSet`, the two readers of `stageOneSet`, its one return. */
const LAWFUL: Shape = {
  imported: ['{ levelSet, movedOutline, type LevelSetOptions }'],
  levelSets: [
    ['stageOneSet', 'field'],
    ['s3Slice', 'pickField'],
  ],
  readers: ['boundaryOf', 'pinGates'],
  movedClear: ['reservedRings(lattice)'],
  body: ['ReturnStatement'],
  options: ['pins', 'keepClear: reservedRings(lattice)', 'round'],
  branches: false,
};

/** The source with one of its own phrases, which it holds exactly once, replaced. */
function planted(at: string, by: string): string {
  expect(SOURCE.split(at), at).toHaveLength(2);
  return SOURCE.replace(at, () => by);
}

describe("the stage-1 selection's one derivation, read from the source (C-0523; N-s6c-1)", () => {
  it('levelSet is called twice, in stageOneSet and on the pick field; boundaryOf and pinGates each call stageOneSet, whose one return keeps the reserved rings clear under no condition', () => {
    expect(shapeOf(SOURCE)).toEqual(LAWFUL);
  });

  it('the reading finds each planted fault: a selection of its own at either reader, the rings under a condition, a renamed levelSet', () => {
    const inBoundary = 'const set = stageOneSet(lattice, field, threshold.t, round);';
    const inPins = 'let set = stageOneSet(lattice, field, t, round, gates.map((g) => g.at));';
    const inHelper = 'return levelSet(field, t, { pins, keepClear: reservedRings(lattice), round });';
    expect(shapeOf(planted(inBoundary, 'const set = levelSet(field, threshold.t);'))).toEqual({ ...LAWFUL, levelSets: [['boundaryOf', 'field'], ...LAWFUL.levelSets], readers: ['pinGates'] });
    expect(shapeOf(planted(inPins, 'let set = levelSet(field, t, { pins: gates.map((g) => g.at) });'))).toEqual({ ...LAWFUL, levelSets: [LAWFUL.levelSets[0], ['pinGates', 'field'], LAWFUL.levelSets[1]], readers: ['boundaryOf'] });
    expect(shapeOf(planted('movedOutline(set, g.at, p, reservedRings(lattice))', 'movedOutline(set, g.at, p)')).movedClear).toEqual([null]);
    const imported = "import { levelSet, movedOutline, type LevelSetOptions } from './levelset.js';";
    const conditional = 'keepClear: pins.length > 0 ? reservedRings(lattice) : []';
    expect(shapeOf(planted(inHelper, `return levelSet(field, t, { pins, ${conditional}, round });`))).toEqual({ ...LAWFUL, options: ['pins', conditional, 'round'], branches: true });
    const unrounded = 'round: pins.length > 0 ? round : undefined';
    expect(shapeOf(planted(inHelper, `return levelSet(field, t, { pins, keepClear: reservedRings(lattice), ${unrounded} });`))).toEqual({ ...LAWFUL, options: [LAWFUL.options[0], LAWFUL.options[1], unrounded], branches: true });
    expect(shapeOf(planted(inHelper, `if (pins.length === 0) return levelSet(field, t);\n  ${inHelper}`))).not.toEqual(LAWFUL);
    expect(shapeOf(planted(inBoundary, 'const select = levelSet;\n  const set = select(field, threshold.t);')).levelSets[0]).toEqual(['boundaryOf', null]);
    expect(shapeOf(planted(imported, "import { levelSet, movedOutline, levelSet as select } from './levelset.js';")).imported).toEqual(['{ levelSet, movedOutline, levelSet as select }']);
    expect(shapeOf(planted(imported, `${imported}\nimport { levelSet as select } from './index.js';`)).imported).toEqual(['{ levelSet, movedOutline, type LevelSetOptions }', '{ levelSet as select }']);
    // a comment or a string that only names the call is no call
    expect(shapeOf(planted(inBoundary, `// levelSet(field, threshold.t)\n  ${inBoundary}`))).toEqual(LAWFUL);
  });
});
