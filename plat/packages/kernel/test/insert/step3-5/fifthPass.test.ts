// The fifth pass's place and set-up in insertChain, read from the source by a type-checked scan (round S18, LINE 5; J812:
// a scan reads code, comments and strings stripped — here the syntax tree, every call resolved to its declaration).
// Two mutants of rounds S14 – S16 change no outcome any search has found — P5-INSIDE (the pass run inside `passes`, after
// its fourth) and P5-ENDRULES (`endRules` false): the notes' 'Hardening round S18' has the searches —, and P5-NOEXT
// (`extended` false) one (below); so what C-0489 (1) states of the pass is held here instead: it is reached from the op's own block after
// the whole watch / back / null sequence and from nowhere else, as the cut back's pass ('back'), with the second pass's
// readings (`extended` true) and the end rule read first (`endRules` true), once more with the gate route first, and a
// third time (round S24) with the fan and the pair behind it.
// The fourth, DEPTH (the router's tighter recursion guard on `ctx.strip` alone), needs a segment that crosses more than
// 512 runs in pass 5 — minutes of work as a fixture — so its guard is held by its text too.
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { hostWith, OPTIONS } from '../../tx/door-scan.js';
import { fidelityProblems } from './fidelity.js';
import { dissolvableProblems, ins } from './shapeOracle.js';
import { allProblems, framed, TIMEOUT, tx } from './support.js';
import { walkProblems } from './walk.js';

const FILE = fileURLToPath(new URL('../../../src/insert/insertChain.ts', import.meta.url));
const ROUTER = fileURLToPath(new URL('../../../src/insert/snapRound.ts', import.meta.url));

interface Reach {
  /** Every call of `attempt`: the function it stands in, and its arguments. */
  readonly calls: string[];
  /** Every other use of its name (an alias, a value passed on). */
  readonly others: string[];
  /** The statements before the first fifth-pass call in the block it stands in, assignments alone, and the block's condition. */
  readonly before: string[];
}

function reachOf(text: string): Reach {
  const planted = new Map([[FILE, text]]);
  const program = ts.createProgram([FILE], OPTIONS, hostWith(planted));
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(FILE) as ts.SourceFile;
  const plain = (n: ts.Node): string => ts.createPrinter({ removeComments: true }).printNode(ts.EmitHint.Unspecified, n, source).replace(/\s+/g, ' ');
  let attempt: ts.Symbol | undefined;
  const find = (n: ts.Node): void => {
    if (ts.isVariableDeclaration(n) && n.name.getText(source) === 'attempt') attempt = checker.getSymbolAtLocation(n.name);
    ts.forEachChild(n, find);
  };
  find(source);
  if (attempt === undefined) throw new Error('insertChain declares no attempt');
  const enclosing = (n: ts.Node): string => {
    for (let q: ts.Node | undefined = n.parent; q !== undefined; q = q.parent) {
      if (ts.isFunctionDeclaration(q)) return q.name?.text ?? '';
      if ((ts.isArrowFunction(q) || ts.isFunctionExpression(q)) && ts.isVariableDeclaration(q.parent)) return q.parent.name.getText(source);
    }
    return '';
  };
  const calls: string[] = [];
  const others: string[] = [];
  let before: string[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isIdentifier(n) && checker.getSymbolAtLocation(n) === attempt && !(ts.isVariableDeclaration(n.parent) && n.parent.name === n)) {
      if (ts.isCallExpression(n.parent) && n.parent.expression === n) {
        const args = n.parent.arguments.map(plain);
        calls.push(`${enclosing(n)}: (${args.join(', ')})`);
        if (args.length > 2 && before.length === 0) {
          let st: ts.Node = n;
          while (!ts.isBlock(st.parent)) st = st.parent;
          const block = st.parent;
          before = block.statements.slice(0, block.statements.indexOf(st as ts.Statement)).map(plain);
          if (ts.isIfStatement(block.parent)) before.unshift(`if (${plain(block.parent.expression)})`);
        }
      } else others.push(plain(n.parent));
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return { calls, others, before };
}

const WANT: Reach = {
  calls: ['inBound: (true, strip)', 'inBound: (true, strip)', 'passes: (false)', 'passes: (true)', 'insertChain: (true, null, true)', 'insertChain: (true, null, true, true)', 'insertChain: (true, null, true, true, true)'],
  others: [],
  before: ['if (!result.ok && boundRefusal(result) && !reentered(result))', "ctx.chainPath = 'back';", 'ctx.endRules = true;'],
};

describe('LINE 5 (round S18): the fifth pass is reached from insertChain\'s own block after the passes, set up as C-0489 (1) states (a type-checked scan)', () => {
  const source = ts.sys.readFile(FILE) as string;
  it('the source', () => {
    expect(reachOf(source)).toEqual(WANT);
  }, TIMEOUT);

  const plant = (from: string, to: string): string => {
    expect(source.split(from)).toHaveLength(2);
    return source.replace(from, to);
  };
  for (const [name, text] of [
    ['P5-INSIDE: a fifth attempt planted inside passes', () => plant('      if (reentered(fourth) || fourth.ok) return fourth;\n', '      if (reentered(fourth) || fourth.ok) return fourth;\n      const fifth = attempt(true, null, true);\n      if (fifth.ok) return fifth;\n')],
    ['P5-INSIDE behind an alias', () => plant('      if (reentered(fourth) || fourth.ok) return fourth;\n', '      if (reentered(fourth) || fourth.ok) return fourth;\n      const again = attempt;\n      if (again(true, null, true).ok) return fourth;\n')],
    ['P5-NOEXT: extended false', () => plant('let fifth = attempt(true, null, true);', 'let fifth = attempt(false, null, true);')],
    ['P5-ENDRULES: the end rule off', () => plant("    ctx.chainPath = 'back';\n    ctx.endRules = true;\n", "    ctx.chainPath = 'back';\n    ctx.endRules = false;\n")],
  ] as const) {
    it(`red under ${name}`, () => {
      expect(reachOf(text())).not.toEqual(WANT);
    }, TIMEOUT);
  }
  it('a comment naming a fifth attempt inside passes is not one', () => {
    expect(reachOf(plant('      if (reentered(fourth) || fourth.ok) return fourth;\n', '      if (reentered(fourth) || fourth.ok) return fourth;\n      // attempt(true, null, true)\n'))).toEqual(WANT);
  }, TIMEOUT);
});

// P5-NOEXT by its outcome: a chain pass 5 commits through the split route, which it reads only with `extended` true. Found by
// a search over fans of small angles and strips (the notes' 'Hardening round S18', case 30 828 of its family). Without the
// split route the pass's gate route lands the chain's end elsewhere, on (1 937, 2 066).
describe('LINE 5 (round S18): the fifth pass reads the split route (P5-NOEXT)', () => {
  it('eight lines crossing near (1 950, 1 950), then a five-point chain: its last segment split at its midpoint, its end on (1 962, 2 071)', () => {
    const p = framed(4000);
    const lines: [number, number][][] = [
      [[2156, 2038], [1570, 2138]], [[2544, 1978], [1394, 2133]], [[2440, 2012], [1297, 2081]], [[2447, 2005], [1418, 2064]],
      [[2535, 2020], [1885, 1909]], [[2410, 2018], [1862, 1893]], [[2030, 1923], [1462, 1736]], [[2031, 1934], [1850, 1862]],
    ];
    lines.forEach((l, i) => expect(ins(tx(p, 0), l, [{ role: 'invisible', entity: `s:${i}` }]).ok).toBe(true));
    const chain: [number, number][] = [[1780, 1948], [1924, 1791], [2049, 2066], [1979, 2000], [1961, 2068]];
    const r = ins(tx(p, 0), chain, [{ role: 'invisible', entity: 'c' }]);
    expect(r.ok, r.ok ? '' : `${r.code} ${r.detail}`).toBe(true);
    if (!r.ok) return;
    expect(r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]])).toEqual([[1780, 1948], [1924, 1791], [2049, 2018], [1979, 2000], [1962, 2071]]);
    expect(fidelityProblems(p, 0, 'mandatory', chain, {}, r.value.placed, 'c')).toEqual([]);
    expect(walkProblems(p, 0, 'mandatory', chain, {}, r.value.placed, 'c')).toEqual([]);
    expect(allProblems(p)).toEqual([]);
    expect(dissolvableProblems(p)).toEqual([]);
  }, TIMEOUT);
});

describe('LINE 5 (round S18): the in-bound passes\' tighter recursion guard holds in the fifth pass as in the third and fourth (DEPTH)', () => {
  /** The first statement of snapRound.ts's `route`, comments stripped. */
  const guardOf = (text: string): string => {
    const source = ts.createSourceFile(ROUTER, text, ts.ScriptTarget.ES2022, true);
    const route = source.statements.find((s): s is ts.FunctionDeclaration => ts.isFunctionDeclaration(s) && s.name?.text === 'route');
    const first = route?.body?.statements[0];
    if (first === undefined) throw new Error('snapRound.ts declares no route');
    return ts.createPrinter({ removeComments: true }).printNode(ts.EmitHint.Unspecified, first, source).replace(/\s+/g, ' ');
  };
  const WANT_GUARD = "check(depth <= ((ctx.strip ?? ctx.fifth ?? null) !== null ? MAX_DEPTH_THIRD : MAX_DEPTH), 'the router does not converge');";
  const source = ts.sys.readFile(ROUTER) as string;
  it('the guard reads strip or fifth, before anything else', () => {
    expect(guardOf(source)).toBe(WANT_GUARD);
  });
  it('red under DEPTH: the guard on ctx.strip alone', () => {
    expect(guardOf(source.replace('(ctx.strip ?? ctx.fifth ?? null) !== null ? MAX_DEPTH_THIRD', '(ctx.strip ?? null) !== null ? MAX_DEPTH_THIRD'))).not.toBe(WANT_GUARD);
  });
});

// LINE 7 (b) (N-s16c-4): the cut back's candidates in turn (`tryCuts`) land vertices between their reads, and a landing that
// grows the vertex table replaces it (C-0286 (4)'s re-read rule), so it binds no column. Read from the source: no input
// found makes the stale form decide anything (538 reads at seed 5309, all live, checks/M0-a-05-notes.md; and this round's
// search in kernel-tiny, where every growth is one slot).
describe('LINE 7 (b) (round S18): tryCuts reads p.vertices at each access (C-0286 (4))', () => {
  /** The names `tryCuts` binds to a column of the arena's tables. */
  const cachedIn = (text: string): string[] => {
    const source = ts.createSourceFile(FILE, text, ts.ScriptTarget.ES2022, true);
    const out: string[] = [];
    let seen = false;
    const visit = (n: ts.Node, inside: boolean): void => {
      let here = inside;
      if (ts.isVariableDeclaration(n)) {
        if (n.name.getText(source) === 'tryCuts') {
          here = true;
          seen = true;
        } else if (inside && n.initializer !== undefined && /^(ctx\.)?p\.(vertices|halfEdges)(\.\w+)?$/.test(n.initializer.getText(source))) out.push(n.name.getText(source));
      }
      ts.forEachChild(n, (c) => {
        visit(c, here);
      });
    };
    visit(source, false);
    if (!seen) throw new Error('insertChain declares no tryCuts');
    return out;
  };
  const source = ts.sys.readFile(FILE) as string;
  it('the source binds none', () => {
    expect(cachedIn(source)).toEqual([]);
  });
  it('red under the cached form', () => {
    const at = '      // Every column read is `p.vertices`\' as it stands';
    expect(source.split(at)).toHaveLength(2);
    expect(cachedIn(source.replace(at, `      const X = p.vertices.x;\n      const Y = p.vertices.y;\n${at}`))).toEqual(['X', 'Y']);
  });
});
