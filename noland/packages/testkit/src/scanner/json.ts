// The JSON reader of the content scan (M0-k-06; §17.1 (5); N-26; C-0247): every string value and every key of a JSON
// text with its line, decoded, and the text's columns. A number, boolean or null forms no text. The columns follow the
// source reader's one rule for a root literal (C-0526 (3); N-s2-1), the document being the literal: the string values
// that stand under the same brackets, array indexes and object keys left out (a list's items, an object's values, a
// field across records, pairs), are one column, and the string keys that stand under the same brackets are one; three
// cells or more. `\n`, `\r\n` and a lone `\r` each end a line, as in the source and whole-text readers (K6-7). Returns
// null for a text that is not JSON.

/** One string of a JSON text: its decoded text and the line it starts on. */
export interface JsonString {
  line: number;
  text: string;
}

export interface JsonText {
  strings: JsonString[];
  columns: { line: number; cells: string[] }[];
}

/** The fewest records (or list items) a column needs (§17.1 (2) (vi): "one field's string values across three or more records"). */
export const COLUMN_MIN_CELLS = 3;

/** One bracket path of the document: the string values and string keys that stand under it, and the paths one bracket deeper. */
interface Place {
  values: JsonString[];
  keys: JsonString[];
  object: Place | null;
  array: Place | null;
}

const newPlace = (): Place => ({ values: [], keys: [], object: null, array: null });

class JsonError extends Error {}

/** Reads a JSON text; null when it is not JSON. */
export function readJson(src: string): JsonText | null {
  let i = 0;
  let line = 1;
  const n = src.length;
  const strings: JsonString[] = [];
  const places: Place[] = [newPlace()];
  /** The place under one more bracket of a kind; every bracket of that kind there shares it. */
  const under = (p: Place, kind: 'object' | 'array'): Place => {
    let q = p[kind];
    if (q === null) {
      q = newPlace();
      p[kind] = q;
      places.push(q);
    }
    return q;
  };

  const ws = (): void => {
    while (i < n) {
      const c = src[i];
      if (c === '\n' || (c === '\r' && src[i + 1] !== '\n')) line += 1;
      else if (c !== ' ' && c !== '\t' && c !== '\r') break;
      i += 1;
    }
  };
  const str = (): JsonString => {
    const start = line;
    i += 1; // the opening quote
    let out = '';
    for (;;) {
      if (i >= n) throw new JsonError();
      const c = src[i] as string;
      if (c === '"') {
        i += 1;
        break;
      }
      if (c === '\n' || c === '\r') throw new JsonError();
      if (c === '\\') {
        const e = src[i + 1];
        if (e === 'u') {
          const h = src.slice(i + 2, i + 6);
          if (!/^[0-9A-Fa-f]{4}$/.test(h)) throw new JsonError();
          out += String.fromCharCode(parseInt(h, 16));
          i += 6;
          continue;
        }
        const map: Record<string, string> = { '"': '"', '\\': '\\', '/': '/', b: ' ', f: ' ', n: '\n', r: '\n', t: ' ' };
        const m = e === undefined ? undefined : map[e];
        if (m === undefined) throw new JsonError();
        out += m;
        i += 2;
        continue;
      }
      out += c;
      i += 1;
    }
    const s = { line: start, text: out };
    strings.push(s);
    return s;
  };
  const value = (at: Place): void => {
    ws();
    const c = src[i];
    if (c === '"') {
      at.values.push(str());
      return;
    }
    if (c === '{') {
      i += 1;
      const inner = under(at, 'object');
      ws();
      if (src[i] === '}') {
        i += 1;
        return;
      }
      for (;;) {
        ws();
        if (src[i] !== '"') throw new JsonError();
        inner.keys.push(str());
        ws();
        if (src[i] !== ':') throw new JsonError();
        i += 1;
        value(inner);
        ws();
        if (src[i] === ',') {
          i += 1;
          continue;
        }
        if (src[i] === '}') {
          i += 1;
          return;
        }
        throw new JsonError();
      }
    }
    if (c === '[') {
      i += 1;
      const inner = under(at, 'array');
      ws();
      if (src[i] === ']') {
        i += 1;
        return;
      }
      for (;;) {
        value(inner);
        ws();
        if (src[i] === ',') {
          i += 1;
          continue;
        }
        if (src[i] === ']') {
          i += 1;
          return;
        }
        throw new JsonError();
      }
    }
    const m = /^(?:-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/.exec(src.slice(i, i + 400));
    if (m === null) throw new JsonError();
    i += m[0].length;
  };

  try {
    if (src.charCodeAt(0) === 0xfeff) i = 1;
    value(places[0] as Place);
    ws();
    if (i !== n) return null;
  } catch (e) {
    if (e instanceof JsonError || e instanceof RangeError) return null;
    throw e;
  }
  const columns = places
    .flatMap((p) => [p.values, p.keys])
    .filter((cells) => cells.length >= COLUMN_MIN_CELLS)
    .map((cells) => ({ line: (cells[0] as JsonString).line, cells: cells.map((s) => s.text) }))
    .sort((a, b) => a.line - b.line);
  return { strings, columns };
}
