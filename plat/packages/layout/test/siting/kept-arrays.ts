// The reading behind selection.test.ts: every write, in the package's sources, to an array a level set was read from or
// hands out (src/siting/levelset.ts keeps the last selection of a field and reads it again). The TypeScript checker gives
// the properties by their declarations — a `Field`'s T, a `Lattice`'s points, adjacency, water, interior and rim and the
// nodes the town grows from, the ring of a planned reservation and of the plaza (the rings kept clear), the nodes a
// rounding holds, a `LevelSet`'s selected, contour and contourEdges, a rounded one's shares, and what the kept `Selection`
// holds beside them — and the reading follows
// them to every name that holds one of those arrays: a variable, a destructured or looped name, a parameter handed one,
// a function returning one, a property assigned one. A write is an element or a length assigned, a mutating method, or
// one of the properties itself assigned. It follows names, not memory: an array written through a name it had before it
// became such a property (a constructor's own work) is not seen, and a copy (`slice`, a spread) is another array; the
// points a copy shares are held by `moved`, which lists every `x` or `y` that is a number and is assigned anywhere but as an
// object's own first value in its constructor.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const SRC = fileURLToPath(new URL('../../src/', import.meta.url));

/** The arrays' own properties, by the interface that declares each. */
const KEPT: Readonly<Record<string, readonly string[]>> = {
  Field: ['T'],
  Lattice: ['points', 'adjacency', 'water', 'interior', 'rim', 'reservedNodes', 'attachNodes', 'room'],
  PlannedReservation: ['ring'],
  Plaza: ['ring'],
  LevelSet: ['selected', 'contour', 'contourEdges'],
  Selection: ['selected', 'obstacles'],
  RoundAsked: ['keep'],
  Rounded: ['share', 'room'],
};

const MUTATORS = new Set(['push', 'pop', 'shift', 'unshift', 'splice', 'sort', 'reverse', 'fill', 'set', 'copyWithin']);
/** The methods whose result is the receiver or a view of it, and those that hand its elements to a function. */
const SHARING = new Set(['subarray', 'sort', 'reverse', 'fill']);
const VISITING = new Set(['forEach', 'map', 'filter', 'some', 'every', 'find', 'findIndex', 'flatMap']);

export interface Reading {
  /** Each write, as `file: the statement's text`. */
  writes: string[];
  /** Each assignment to an `x` or a `y` property that holds a number: a point moved in place. The first value of a new object's own is none. */
  moved: string[];
  /** The properties, variables and parameters that hold one of the arrays: `interface.property` or `file:name`. */
  holders: Set<string>;
}

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesUnder(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : []));
}

/** The expression under its parentheses, casts and `!`. */
function bare(e: ts.Expression): ts.Expression {
  let n = e;
  while (ts.isParenthesizedExpression(n) || ts.isAsExpression(n) || ts.isNonNullExpression(n) || ts.isSatisfiesExpression(n) || ts.isTypeAssertionExpression(n)) n = n.expression;
  return n;
}

/** The reading of the package's sources, with `extra` put after the text of a file (by its path under src/). */
export function readKeptArrays(extra: Readonly<Record<string, string>> = {}): Reading {
  const options: ts.CompilerOptions = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022, moduleResolution: ts.ModuleResolutionKind.Bundler, customConditions: ['plat-source'], lib: ['lib.es2022.d.ts'], types: [], strict: true, noEmit: true, skipLibCheck: true, resolveJsonModule: true };
  const host = ts.createCompilerHost(options, true);
  const read = host.readFile.bind(host);
  const textOf = (f: string): string | undefined => {
    const more = extra[relative(SRC, f).split('\\').join('/')];
    const t = f.startsWith(SRC) ? readFileSync(f, 'utf8') : read(f);
    return more === undefined || t === undefined ? t : `${t}\n${more}\n`;
  };
  host.getSourceFile = (f, v) => {
    const t = textOf(f);
    return t === undefined ? undefined : ts.createSourceFile(f, t, v, true);
  };
  const program = ts.createProgram(filesUnder(SRC), options, host);
  const checker = program.getTypeChecker();
  const sources = program.getSourceFiles().filter((s) => s.fileName.startsWith(SRC));

  const held = new Set<ts.Symbol>();
  const holders = new Set<string>();
  const base = (s: ts.Symbol): ts.Symbol => (s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);
  const declared = (s: ts.Symbol): ts.Declaration | undefined => s.valueDeclaration ?? s.declarations?.[0];
  let grew = true;
  const hold = (s0: ts.Symbol | undefined): void => {
    if (s0 === undefined) return;
    const s = base(s0);
    const d = declared(s);
    if (held.has(s) || d === undefined || !d.getSourceFile().fileName.startsWith(SRC)) return;
    held.add(s);
    grew = true;
    const p = d.parent;
    holders.add(ts.isInterfaceDeclaration(p) ? `${p.name.text}.${s.name}` : `${relative(SRC, d.getSourceFile().fileName)}:${s.name}`);
  };
  const isHeld = (s: ts.Symbol | undefined): boolean => s !== undefined && held.has(base(s));
  for (const sf of sources) {
    ts.forEachChild(sf, (n) => {
      if (!ts.isInterfaceDeclaration(n)) return;
      for (const m of n.members) if (m.name !== undefined && ts.isIdentifier(m.name) && (KEPT[n.name.text] ?? []).includes(m.name.text)) hold(checker.getSymbolAtLocation(m.name));
    });
  }

  /** Does an expression's value share an array held? */
  const shares = (e0: ts.Expression): boolean => {
    const e = bare(e0);
    if (ts.isIdentifier(e)) return isHeld(checker.getSymbolAtLocation(e));
    if (ts.isPropertyAccessExpression(e)) return isHeld(checker.getSymbolAtLocation(e.name));
    if (ts.isElementAccessExpression(e)) return shares(e.expression) && !isPrimitive(e);
    if (ts.isConditionalExpression(e)) return shares(e.whenTrue) || shares(e.whenFalse);
    if (ts.isBinaryExpression(e) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.CommaToken].includes(e.operatorToken.kind)) return shares(e.left) || shares(e.right);
    if (ts.isCallExpression(e)) {
      if (ts.isPropertyAccessExpression(e.expression) && SHARING.has(e.expression.name.text)) return shares(e.expression.expression);
      const d = checker.getResolvedSignature(e)?.declaration;
      return d !== undefined && !ts.isJSDocSignature(d) && returning.has(d);
    }
    return false;
  };
  const returning = new Set<ts.SignatureDeclaration>();
  /** Is the value a number, a string or a boolean (or, of an array, its elements), so that no write reaches the array through it? */
  const isPrimitive = (e: ts.Expression, element = false): boolean => {
    const t = checker.getTypeAtLocation(e);
    const u = element ? (checker.getIndexTypeOfType(t, ts.IndexKind.Number) ?? t) : t;
    return (u.flags & (ts.TypeFlags.NumberLike | ts.TypeFlags.StringLike | ts.TypeFlags.BooleanLike)) !== 0;
  };
  /** Is the value a number, a branded one (`Cm`) too? */
  const isNumber = (e: ts.Expression): boolean => {
    const t = checker.getTypeAtLocation(e);
    return (t.isIntersection() ? t.types : [t]).some((u) => (u.flags & ts.TypeFlags.NumberLike) !== 0);
  };
  /** A name bound to a shared value; a pattern's names bound to its members, each by its own property or element. */
  const bind = (name: ts.BindingName, shared: boolean, type: ts.Type | null): void => {
    if (ts.isIdentifier(name)) {
      if (shared) hold(checker.getSymbolAtLocation(name));
      return;
    }
    for (const el of name.elements) {
      if (ts.isOmittedExpression(el)) continue;
      const key = ts.isObjectBindingPattern(name) ? (el.propertyName ?? el.name) : null;
      const own = key !== null && ts.isIdentifier(key) && type !== null ? isHeld(type.getProperty(key.text)) : false;
      const inner = ts.isArrayBindingPattern(name) && shared && (checker.getTypeAtLocation(el.name).flags & ts.TypeFlags.NumberLike) === 0;
      bind(el.name, own || inner, checker.getTypeAtLocation(el.name));
    }
  };
  const walk = (visit: (n: ts.Node) => void): void => {
    const go = (n: ts.Node): void => {
      visit(n);
      ts.forEachChild(n, go);
    };
    for (const sf of sources) go(sf);
  };
  const enclosing = (n: ts.Node): ts.SignatureDeclaration | null => {
    for (let p = n.parent; p !== undefined; p = p.parent) if (ts.isFunctionLike(p)) return p;
    return null;
  };
  const returns = (fn: ts.SignatureDeclaration | null): void => {
    if (fn === null || returning.has(fn)) return;
    returning.add(fn);
    grew = true;
  };
  while (grew) {
    grew = false;
    walk((n) => {
      if (ts.isVariableDeclaration(n) && n.initializer !== undefined) bind(n.name, shares(n.initializer), checker.getTypeAtLocation(n.initializer));
      else if (ts.isForOfStatement(n) && ts.isVariableDeclarationList(n.initializer)) bind(n.initializer.declarations[0].name, shares(n.expression) && !isPrimitive(n.expression, true), null);
      else if (ts.isReturnStatement(n) && n.expression !== undefined && shares(n.expression)) returns(enclosing(n));
      else if (ts.isArrowFunction(n) && !ts.isBlock(n.body) && shares(n.body)) returns(n);
      else if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.EqualsToken && shares(n.right)) {
        const l = bare(n.left);
        if (ts.isIdentifier(l)) hold(checker.getSymbolAtLocation(l));
        else if (ts.isPropertyAccessExpression(l)) hold(checker.getSymbolAtLocation(l.name));
      } else if (ts.isPropertyAssignment(n) && shares(n.initializer) && ts.isIdentifier(n.name)) hold(checker.getContextualType(n.parent)?.getProperty(n.name.text));
      else if (ts.isShorthandPropertyAssignment(n) && isHeld(checker.getShorthandAssignmentValueSymbol(n))) hold(checker.getContextualType(n.parent)?.getProperty(n.name.text));
      else if (ts.isCallExpression(n) || ts.isNewExpression(n)) {
        const params = checker.getResolvedSignature(n)?.declaration?.parameters ?? [];
        (n.arguments ?? []).forEach((a, i) => {
          const p = params[i];
          if (p !== undefined && ts.isParameter(p) && shares(a)) bind(p.name, true, null);
        });
        const callee = n.expression;
        const f = n.arguments?.[0];
        if (ts.isPropertyAccessExpression(callee) && VISITING.has(callee.name.text) && shares(callee.expression) && !isPrimitive(callee.expression, true) && f !== undefined && ts.isArrowFunction(f) && f.parameters.length > 0) bind(f.parameters[0].name, true, null);
      }
    });
  }

  const writes: string[] = [];
  const moved: string[] = [];
  const say = (n: ts.Node): string => `${relative(SRC, n.getSourceFile().fileName).split('\\').join('/')}: ${n.getText().split('\n')[0]}`;
  /** `this.x` in the body of a constructor itself: the object is new, nothing that another holds is moved. */
  const firstValue = (l: ts.PropertyAccessExpression): boolean => {
    let p: ts.Node = l.parent;
    while (!ts.isFunctionLike(p) && !ts.isSourceFile(p)) p = p.parent;
    return l.expression.kind === ts.SyntaxKind.ThisKeyword && ts.isConstructorDeclaration(p);
  };
  const target = (n: ts.Node, l0: ts.Expression): void => {
    const l = bare(l0);
    if (ts.isArrayLiteralExpression(l)) return l.elements.forEach((x) => target(n, x));
    if (ts.isElementAccessExpression(l) && shares(l.expression)) writes.push(say(n));
    if (!ts.isPropertyAccessExpression(l)) return;
    if ((l.name.text === 'x' || l.name.text === 'y') && isNumber(l) && !firstValue(l)) moved.push(say(n));
    const s = checker.getSymbolAtLocation(l.name);
    const d = s === undefined ? undefined : declared(base(s));
    const own = d !== undefined && ts.isInterfaceDeclaration(d.parent) && (KEPT[d.parent.name.text] ?? []).includes(l.name.text);
    if (own || (l.name.text === 'length' && shares(l.expression))) writes.push(say(n));
  };
  walk((n) => {
    if (ts.isBinaryExpression(n) && n.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && n.operatorToken.kind <= ts.SyntaxKind.LastAssignment) target(n, n.left);
    else if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === ts.SyntaxKind.PlusPlusToken || n.operator === ts.SyntaxKind.MinusMinusToken)) target(n, n.operand);
    else if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && MUTATORS.has(n.expression.name.text) && shares(n.expression.expression)) writes.push(say(n));
  });
  return { writes, moved, holders };
}
