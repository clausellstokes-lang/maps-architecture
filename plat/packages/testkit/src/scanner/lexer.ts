// The source reader of the content scan (M0-k-06; §17.1 (5): "source string literals and comments"; C-0247): a small
// lexer for TypeScript and JavaScript that yields, per line, the text of every string literal, template literal's text
// part, regular-expression literal and comment on that line — code (identifiers, keywords, numbers, punctuation) is
// never scanned for tokens. Escapes in strings are decoded (`é` is the letter, `\x41` likewise; `\n` and `\r`
// end a text, so no 3-gram spans them; `\t` and the other one-letter escapes separate tokens). Pieces on one line are
// joined by a space, so a copied row written as several literals on one line is still one text. A line holding exactly
// one string literal and otherwise only brackets, commas, colons and semicolons (a comment beside it ignored) is a cell
// of a source list: a maximal block of such lines is a column (a list written one item per line). A root literal — an
// array or object literal not inside another — gives columns too, whatever its layout (rounds S1 and S2: K6-1, N-s1-1,
// K6-12): the strings that stand under the same brackets, array indexes and object keys left out (an array's items, a
// dict's values, a field across records, the same place one level down or in a call), are one column, and the string
// keys that stand under the same brackets are one. A function's or a statement's block inside a literal is no part of
// it: a literal in there is a root of its own. An unclosed literal gives its columns as a closed one does. The braces of
// an enum and of an interface are a root literal's (N-s2-2: an enum's string members, an interface's literal types; a
// line end closes an interface's member where its type cannot go on, as a semicolon does, K7-6), and
// the string members of a union type that follow one another (`'a' | 'b' | 'c'`) are a column. A line block
// whose every cell is in one such column is that column already and is not reported twice. A `/` after the `)` that
// closes an `if`, `while`, `for` or `with` head starts a regular expression, not a division (K6-2).

/** One line's scanned text: `\n` inside it marks a decoded line break (no 3-gram spans it). */
export interface SourceLine {
  line: number;
  text: string;
}

/** A source file's scanned texts and its source-list columns (each column: its cells' texts and its first line). */
export interface SourceText {
  lines: SourceLine[];
  columns: { line: number; cells: string[] }[];
}

const REGEX_AFTER_WORD = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await', 'instanceof']);
/** A `(` after one of these words opens a statement head: the `/` after its closing `)` starts a regular expression (K6-2). */
const CONTROL_HEAD = new Set(['if', 'while', 'for', 'with']);
/** A `{` after one of these words opens an object literal; after any other word a block (a class's body, `else`, `try`). */
const LITERAL_AFTER_WORD = new Set(['return', 'default', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await', 'instanceof', 'as', 'satisfies']);
/** A type goes on after one of these words, over a line end too (K7-6). */
const TYPE_GOES_ON = new Set(['extends', 'keyof', 'typeof', 'readonly', 'unique', 'infer', 'new', 'is', 'asserts', 'abstract']);
const PUNCT_ONLY = /^[\s[\](){},;:]*$/;

interface LineInfo {
  text: string;
  strings: number;
  code: string;
  cell: string;
  /** The ids of the strings on this line (a line-block cell holds exactly one). */
  ids: number[];
}

/** One string literal or template text part: its id, its first line and its decoded text (a real line break as `\n`). */
interface Cell {
  id: number;
  line: number;
  parts: string[];
}

/** A root literal's columns: `<bracket path>` → its strings there, `<bracket path>:` → its string keys there. */
type Columns = Map<string, Cell[]>;

/** An open bracket of the code (K6-1, K6-2, N-s1-1, K6-12); `{}` is a block (a function's, a class's, a statement's). */
interface Frame {
  kind: '[' | '(' | '{' | '{}' | '${';
  /** `(`: it opens an `if`, `while`, `for` or `with` head. */
  control: boolean;
  /** The columns of the root literal it stands in; null outside every literal (a block leaves the literal it is in). */
  root: Columns | null;
  /** The kinds of the brackets from the root literal down to it. */
  path: string;
  /** `{`: past the current property's `:`, or an enum member's `=` (a string before it is a key). */
  value: boolean;
  /** `{`: an enum's braces. */
  members: boolean;
  /** `{`: an interface's braces. */
  fields: boolean;
  /** `{}`: past a `case` or `default` whose `:` has not come. */
  label: boolean;
}

const cellText = (c: Cell): string => c.parts.join('\n');

/** Reads a source text into its per-line literal and comment texts and its source-list columns. */
export function readSource(src: string): SourceText {
  const info = new Map<number, LineInfo>();
  const at = (line: number): LineInfo => {
    let x = info.get(line);
    if (x === undefined) {
      x = { text: '', strings: 0, code: '', cell: '', ids: [] };
      info.set(line, x);
    }
    return x;
  };
  let line = 1;
  let i = 0;
  const n = src.length;
  // the current piece: its text and whether it is a string (a cell candidate)
  let piece = '';
  let pieceIsString = false;
  let cur: Cell | null = null;
  let nextId = 0;
  const open = (isString: boolean): void => {
    piece = '';
    pieceIsString = isString;
    const x = at(line);
    if (isString) {
      cur = { id: nextId, line, parts: [] };
      nextId += 1;
      x.strings += 1;
      x.ids.push(cur.id);
    }
  };
  const flush = (): void => {
    const x = at(line);
    x.text = x.text === '' ? piece : `${x.text} ${piece}`;
    if (pieceIsString) {
      x.cell = x.cell === '' ? piece : `${x.cell} ${piece}`;
      if (cur !== null) cur.parts.push(piece);
    }
    piece = '';
  };
  /** A real line break inside a piece: the piece goes to this line and goes on at the next. */
  const breakLine = (): void => {
    flush();
    line += 1;
    const x = at(line);
    if (pieceIsString) {
      x.strings += 1;
      if (cur !== null) x.ids.push(cur.id);
    }
  };
  const code = (ch: string): void => {
    at(line).code += ch;
  };

  // the open brackets, and the columns of every root literal, open or closed (K6-1, N-s1-1, K6-12)
  const frames: Frame[] = [];
  const roots: Columns[] = [];
  const top = (): Frame | undefined => frames[frames.length - 1];
  const push = (kind: Frame['kind'], control = false, of: 'enum' | 'interface' | null = null): void => {
    let root = kind === '{}' ? null : (top()?.root ?? null);
    const path = root === null ? kind : `${(top() as Frame).path}${kind}`;
    if (root === null && (kind === '[' || kind === '{')) {
      root = new Map();
      roots.push(root);
    }
    frames.push({ kind, control, root, path, value: false, members: of === 'enum', fields: of === 'interface', label: false });
  };
  // the unions outside every literal: the string members of a union type, one after the other (N-s2-2)
  const unions: Cell[][] = [];
  let union: Cell[] | null = null; // the union the previous token ends, or the one `|` after it
  /** A finished string or template text part goes to the bracket it stands in. */
  const settle = (): void => {
    const c = cur;
    cur = null;
    if (c === null) return;
    const f = top();
    if (f === undefined || f.root === null) {
      // outside every literal a union stands under no bracket of one: its members are its column (inside, the path's)
      if (union !== null && prevChar === '|') union.push(c);
      else unions.push((union = [c]));
      return;
    }
    const at = f.kind === '{' && !f.value ? `${f.path}:` : f.path;
    const cells = f.root.get(at);
    if (cells === undefined) f.root.set(at, [c]);
    else cells.push(c);
  };
  /** Closes the nearest open bracket of one of `kinds` (and every bracket opened inside it); a stray closer closes nothing. */
  const close = (kinds: readonly Frame['kind'][]): Frame | null => {
    let k = frames.length - 1;
    while (k >= 0 && !kinds.includes((frames[k] as Frame).kind)) k -= 1;
    if (k < 0) return null;
    const f = frames[k] as Frame;
    frames.length = k;
    return f;
  };

  // the previous significant code token, for telling a regular expression from a division
  let prevChar = '';
  let prevWord = '';
  let afterHead = false; // the previous token is the `)` closing an if / while / for / with head (K6-2)
  let afterArrow = false; // the previous token is `=>`
  let declared: 'enum' | 'interface' | null = null; // an enum or interface whose name is read and whose braces are still to come (N-s2-2)
  let prevLine = 1; // the line the previous token ends on
  /**
   * A token starting with `c` is about to be read: does the line end before it close an interface's member (K7-6)? Not
   * where the member's type goes on over it: after an operator, a keyword or an arrow, or before a `|`, `&`, `?`, `=>` or `.`.
   */
  const startToken = (c: string): void => {
    const f = top();
    if (f?.kind !== '{' || !f.fields || !f.value || line === prevLine) return;
    const ended = prevWord === '' ? /['")\]}>]/.test(prevChar) && !afterArrow : !TYPE_GOES_ON.has(prevWord);
    if (ended && !/[|&?=.]/.test(c)) f.value = false;
  };
  /** The token just read; `ch` is `a` for a word, `'` for a string (the one token besides a single `|` that keeps a union open). */
  const after = (ch: string, word = ''): void => {
    if (ch !== "'" && (ch !== '|' || prevChar === '|')) union = null;
    if (prevWord === 'enum' || prevWord === 'interface') declared = word === '' ? null : prevWord;
    prevChar = ch;
    prevWord = word;
    prevLine = line;
    afterHead = false;
    afterArrow = false;
  };
  /** Does a `{` here open the declared enum's or interface's braces, not a type literal in its generics? */
  const opensDeclared = (): boolean => declared !== null && (prevWord === '' ? prevChar === '>' && !afterArrow : prevWord !== 'extends' && prevWord !== 'keyof');
  /** Does a `{` here open an object literal (or a type's or a pattern's braces), not a block? */
  const opensLiteral = (): boolean => {
    if (prevChar === '>') return !afterArrow && (top()?.root ?? null) !== null; // `<T>{ … }` inside a literal
    return prevWord === '' ? /[(,=:[!&|?+\-*%<~^.]/.test(prevChar) : LITERAL_AFTER_WORD.has(prevWord);
  };

  const readEscape = (): void => {
    // src[i] is the backslash
    const c = src[i + 1];
    if (c === undefined) {
      i += 1;
      return;
    }
    if (c === '\n') {
      i += 2;
      breakLine();
      return;
    }
    if (c === '\r') {
      i += src[i + 2] === '\n' ? 3 : 2;
      breakLine();
      return;
    }
    if (c === 'n' || c === 'r') {
      piece += '\n';
      i += 2;
      return;
    }
    if (c === 'u') {
      const braced = /^\{([0-9A-Fa-f]{1,6})\}/.exec(src.slice(i + 2, i + 10));
      if (braced !== null) {
        const cp = parseInt(braced[1] as string, 16);
        piece += cp <= 0x10ffff ? String.fromCodePoint(cp) : ' ';
        i += 2 + braced[0].length;
        return;
      }
      const four = /^[0-9A-Fa-f]{4}/.exec(src.slice(i + 2, i + 6));
      if (four !== null) {
        piece += String.fromCharCode(parseInt(four[0], 16));
        i += 6;
        return;
      }
    }
    if (c === 'x') {
      const two = /^[0-9A-Fa-f]{2}/.exec(src.slice(i + 2, i + 4));
      if (two !== null) {
        piece += String.fromCharCode(parseInt(two[0], 16));
        i += 4;
        return;
      }
    }
    piece += /[tvfb0]/.test(c) ? ' ' : c;
    i += 2;
  };

  /** Reads a quoted string from src[i] (the quote) to its closing quote or the line's end. */
  const readString = (q: string): void => {
    open(true);
    i += 1;
    while (i < n) {
      const c = src[i] as string;
      if (c === '\\') readEscape();
      else if (c === q) {
        i += 1;
        break;
      } else if (c === '\n' || c === '\r') break; // unterminated: ends at the line's end
      else {
        piece += c;
        i += 1;
      }
    }
    flush();
    settle();
  };

  /** Reads a template's text from src[i] (after the backquote or a closing `}`) to the backquote or a `${`. */
  const readTemplate = (): void => {
    open(true);
    while (i < n) {
      const c = src[i] as string;
      if (c === '\\') readEscape();
      else if (c === '`') {
        i += 1;
        flush();
        settle();
        return;
      } else if (c === '$' && src[i + 1] === '{') {
        i += 2;
        flush();
        settle();
        push('${');
        return;
      } else if (c === '\n') {
        i += 1;
        breakLine();
      } else if (c === '\r') {
        i += src[i + 1] === '\n' ? 2 : 1;
        breakLine();
      } else {
        piece += c;
        i += 1;
      }
    }
    flush();
    settle();
  };

  const regexAllowed = (): boolean => prevChar === '' || /[(,=:[!&|?{};+\-*%<>~^]/.test(prevChar) || REGEX_AFTER_WORD.has(prevWord) || (prevChar === ')' && afterHead);

  while (i < n) {
    const c = src[i] as string;
    const d = src[i + 1];
    if (c === '\n') {
      line += 1;
      i += 1;
      continue;
    }
    if (c === '\r') {
      if (d !== '\n') line += 1;
      i += 1;
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\f' || c === '\v') {
      i += 1;
      continue;
    }
    if (c === '/' && d === '/') {
      open(false);
      i += 2;
      while (i < n && src[i] !== '\n' && src[i] !== '\r') {
        piece += src[i] as string;
        i += 1;
      }
      flush();
      continue;
    }
    if (c === '/' && d === '*') {
      open(false);
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        const e = src[i] as string;
        if (e === '\n') breakLine();
        else if (e === '\r') {
          if (src[i + 1] !== '\n') breakLine();
        } else piece += e;
        i += 1;
      }
      i += 2;
      flush();
      continue;
    }
    startToken(c);
    if (c === "'" || c === '"') {
      readString(c);
      after("'");
      continue;
    }
    if (c === '`') {
      i += 1;
      readTemplate();
      after("'");
      continue;
    }
    if (c === '/' && regexAllowed()) {
      // a regular-expression literal: its body is scanned as text, escapes as separators
      open(false);
      i += 1;
      let inClass = false;
      while (i < n && src[i] !== '\n' && src[i] !== '\r') {
        const e = src[i] as string;
        if (e === '\\') {
          piece += ' ';
          i += 2;
          continue;
        }
        if (e === '[') inClass = true;
        else if (e === ']') inClass = false;
        else if (e === '/' && !inClass) {
          i += 1;
          break;
        }
        piece += e;
        i += 1;
      }
      while (i < n && /[a-z]/i.test(src[i] as string)) i += 1;
      flush();
      after('a');
      continue;
    }
    if (c === '}') {
      const f = close(['{', '{}', '${']);
      if (f?.kind === '${') {
        i += 1;
        readTemplate();
        after("'");
        continue;
      }
    }
    if (/[A-Za-z0-9_$]/.test(c)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_$]/.test(src[j] as string)) j += 1;
      const w = src.slice(i, j);
      code(w);
      const f = top();
      if (f?.kind === '{}' && (w === 'case' || w === 'default')) f.label = true;
      after('a', w === 'await' && prevWord === 'for' ? 'for' : w); // `for await (` opens a head too
      i = j;
      continue;
    }
    code(c);
    const arrow = c === '>' && src[i - 1] === '=';
    let head = false;
    let labelled = false;
    const f = top();
    if (c === '(') push('(', CONTROL_HEAD.has(prevWord));
    else if (c === '[') push('[');
    else if (c === '{') {
      if (opensDeclared()) {
        push('{', false, declared);
        declared = null;
      } else push(opensLiteral() ? '{' : '{}');
    }
    else if (c === ')') head = close(['('])?.control ?? false;
    else if (c === ']') close(['[']);
    else if (f?.kind === '{') {
      if (c === ',' || c === ';') f.value = false;
      else if (c === ':' || (c === '=' && f.members)) f.value = true;
    } else if (f?.kind === '{}' && f.label && (c === ':' || c === ';')) {
      f.label = false;
      labelled = true; // `case x: {` opens a block
    }
    after(labelled ? ';' : c);
    afterHead = head;
    afterArrow = arrow;
    i += 1;
  }

  const nums = [...info.keys()].sort((a, b) => a - b);
  const lines: SourceLine[] = [];
  const blocks: { line: number; cells: string[]; ids: number[] }[] = [];
  let block: { line: number; cells: string[]; ids: number[] } | null = null;
  let last = -1;
  for (const k of nums) {
    const x = info.get(k) as LineInfo;
    if (x.text.trim() !== '') lines.push({ line: k, text: x.text });
    const isCell = x.strings === 1 && PUNCT_ONLY.test(x.code);
    if (isCell && block !== null && last === k - 1) {
      block.cells.push(x.cell);
      block.ids.push(...x.ids);
    } else {
      if (block !== null && block.cells.length > 1) blocks.push(block);
      block = isCell ? { line: k, cells: [x.cell], ids: [...x.ids] } : null;
    }
    last = isCell ? k : -1;
  }
  if (block !== null && block.cells.length > 1) blocks.push(block);
  // a line block whose every string stands in one literal column is that column already (one list, one hit)
  const literal = roots.flatMap((r) => [...r.values()]).filter((cs) => cs.length > 1);
  const columnOf = new Map<number, Cell[]>();
  for (const cs of literal) for (const c of cs) columnOf.set(c.id, cs);
  const inLiteral = (ids: number[]): boolean => {
    const cs = columnOf.get(ids[0] as number);
    return cs !== undefined && ids.every((id) => columnOf.get(id) === cs);
  };
  const columns = [...blocks.filter((b) => !inLiteral(b.ids)).map((b) => ({ line: b.line, cells: b.cells })), ...literal.map((cs) => ({ line: (cs[0] as Cell).line, cells: cs.map(cellText) })), ...unions.filter((u) => u.length > 1).map((u) => ({ line: (u[0] as Cell).line, cells: u.map(cellText) }))];
  columns.sort((a, b) => a.line - b.line);
  return { lines, columns };
}
