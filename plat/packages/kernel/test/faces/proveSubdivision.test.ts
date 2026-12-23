// proveSubdivision and the door's own reading (M0-a-07, hardening round S2, LINE 2): the splice makes none of the insertion's
// tests, so a record that is no lawful sub-division is refused before a word is written. Each planted fault is refused with
// E_INVARIANT, a detail tag of its own and the edge it names, the arena bit for bit as it was; the lawful record beside it is
// proved and loaded, and insertChain and splitFace draw the same lines. The records are built by hand (`plan`), from points
// and the rings of the faces, on the lower half [0, 4000] × [0, 2000] of a framed square.
import { describe, expect, it } from 'vitest';
import type { FaceId, HalfEdgeId, Plat, RoleRow } from '../../src/arena/index.js';
import { faceWalk, idOf, isFaceLive, isVertexLive } from '../../src/arena/index.js';
import { mergeFaces, splitFace } from '../../src/faces/index.js';
import { loadSubdivision, proveSubdivision, type OutlineEdge, type SubdivisionRecord } from '../../src/faces/loadSubdivision.js';
import { insertChain } from '../../src/insert/index.js';
import { bits, vertexAtPoint } from '../tx/support.js';
import { attempt, commit, content, faceAt, halves, ownedHalves, pt, spec } from './support.js';
import { tx } from '../../src/tx/index.js';

type P = readonly [number, number];
type Mutable<T> = { -readonly [K in keyof T]: T[K] extends readonly (infer U)[] ? U[] : T[K] extends ArrayLike<number> ? number[] : T[K] };
type Draft = Omit<Mutable<SubdivisionRecord>, 'faces' | 'outline'> & {
  faces: { source: number; keeps: boolean; outer: number; holes: number[] }[];
  outline: { edge: HalfEdgeId; pieces: number[]; sides: [number, number]; far: FaceId }[];
};

/** A face of the plan by its points: the outer ring counter-clockwise, each hole clockwise. */
interface Drawn {
  readonly source?: number;
  readonly outer: readonly P[];
  readonly holes?: readonly (readonly P[])[];
}

/** The record of hand-drawn faces: a point that is an arena vertex of a source stands, a run of new points between two such on one edge splits it. */
function plan(p: Plat, sources: readonly FaceId[], faces: readonly Drawn[], split: readonly P[] = []): Draft {
  const O = p.halfEdges.origin;
  const at = new Map<string, number>();
  const pts: P[] = [];
  const standing: number[] = [];
  const text = (q: P): string => `${q[0]},${q[1]}`;
  const point = (h: HalfEdgeId): P => [p.vertices.x[O[h]], p.vertices.y[O[h]]];
  const walks = sources.map((f) => faceWalk(p, 1, f).flat());
  for (const h of walks.flat()) {
    if (at.has(text(point(h)))) continue;
    at.set(text(point(h)), pts.push(point(h)) - 1);
    standing.push(O[h]);
  }
  const index = (q: P): number => {
    if (!at.has(text(q))) at.set(text(q), pts.push(q) - 1);
    return at.get(text(q)) as number;
  };
  const origin: number[] = [];
  const next: number[] = [];
  const half = new Map<string, number>();
  const halfAt = (u: number, v: number): number => {
    const known = half.get(`${u}>${v}`);
    if (known !== undefined) return known;
    const h = origin.push(u, v) - 2;
    next.push(-1, -1);
    half.set(`${u}>${v}`, h);
    half.set(`${v}>${u}`, h + 1);
    return h;
  };
  const ring = (qs: readonly P[]): number => {
    const vs = qs.map(index);
    const hs = vs.map((v, i) => halfAt(v, vs[(i + 1) % vs.length]));
    hs.forEach((h, i) => { next[h] = hs[(i + 1) % hs.length]; });
    return hs[0];
  };
  const kept = new Set<number>();
  const drawn = faces.map((f) => {
    const source = f.source ?? 0;
    const keeps = !kept.has(source);
    kept.add(source);
    return { source, keeps, outer: ring(f.outer), holes: (f.holes ?? []).map(ring) };
  });
  const rows = origin.filter((_, h) => h % 2 === 0).map(() => 0);
  const sideOf = new Map<HalfEdgeId, number>();
  walks.forEach((w, k) => w.forEach((h) => sideOf.set(h, k)));
  const outline: OutlineEdge[] = [];
  const done = new Set<number>();
  for (const h of walks.flat()) {
    if (done.has(h >> 1)) continue;
    done.add(h >> 1);
    const a = at.get(text(point(h))) as number;
    const b = at.get(text(point(h ^ 1))) as number;
    // The new points on the segment a – b, in order.
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const along = (q: P): number => (q[0] - ax) * (bx - ax) + (q[1] - ay) * (by - ay);
    const on = pts.map((q, i) => [q, i] as const).filter(([q, i]) => i >= standing.length && (bx - ax) * (q[1] - ay) === (by - ay) * (q[0] - ax) && along(q) > 0 && along(q) < along([bx, by]));
    const vs = [a, ...on.sort((x, y) => along(x[0]) - along(y[0])).map(([, i]) => i), b];
    const pieces: number[] = [];
    for (let i = 0; i + 1 < vs.length; i++) {
      const g = halfAt(vs[i], vs[i + 1]);
      if (g % 2 === 1) {
        // Direct the piece as the standing edge.
        [origin[g - 1], origin[g]] = [origin[g], origin[g - 1]];
        [next[g - 1], next[g]] = [next[g], next[g - 1]];
        for (let k = 0; k < next.length; k++) if (next[k] >> 1 === g >> 1) next[k] ^= 1;
        for (const f of drawn) {
          if (f.outer >> 1 === g >> 1) f.outer ^= 1;
          f.holes = f.holes.map((x) => (x >> 1 === g >> 1 ? x ^ 1 : x));
        }
        half.set(`${vs[i]}>${vs[i + 1]}`, g - 1);
        half.set(`${vs[i + 1]}>${vs[i]}`, g);
      }
      rows[g >> 1] = -1;
      pieces.push(g >> 1);
    }
    const far = [h, h ^ 1].filter((g) => !sideOf.has(g)).map((g) => farOf(p, g));
    outline.push({ edge: h, pieces, sides: [sideOf.get(h) ?? -1, sideOf.get(h ^ 1) ?? -1], far: far[0] ?? -1 });
  }
  return {
    sources: [...sources],
    standing,
    x: pts.map((q) => q[0]),
    y: pts.map((q) => q[1]),
    split: pts.slice(standing.length).map((q) => (split.some((s) => s[0] === q[0] && s[1] === q[1]) ? 1 : 0)),
    vertexRows: [],
    origin,
    next,
    rows,
    rowSets: [[{ role: 'district_bound', entity: 'd:1' }]],
    outline: outline as Draft['outline'],
    faces: drawn,
  };
}

/** Turns a whole outline edge about: the same edge of the net, directed the other way. */
function turn(r: Draft, q: Draft['outline'][number]): void {
  const [e] = q.pieces;
  const about = (h: number): number => (h >> 1 === e ? h ^ 1 : h);
  for (const a of [r.origin, r.next]) [a[2 * e], a[2 * e + 1]] = [a[2 * e + 1], a[2 * e]];
  r.next = r.next.map(about);
  r.faces = r.faces.map((f) => ({ ...f, outer: about(f.outer), holes: f.holes.map(about) }));
  q.edge ^= 1;
  q.sides = [q.sides[1], q.sides[0]];
}

/** Two records in one, a standing vertex of both listed once: an edge both have in their outlines is named twice. */
function joined(a: Draft, b: Draft): Draft {
  const own = b.standing.map((_, v) => v).filter((v) => !a.standing.includes(b.standing[v]));
  const n = a.standing.length + own.length;
  const put = (r: Draft, v: number): number => {
    if (v >= r.standing.length) return n + v - r.standing.length + (r === b ? a.x.length - a.standing.length : 0);
    return r === a ? v : a.standing.includes(b.standing[v]) ? a.standing.indexOf(b.standing[v]) : a.standing.length + own.indexOf(v);
  };
  const both = (get: (r: Draft) => number[]): number[] => [...get(a).slice(0, a.standing.length), ...own.map((v) => get(b)[v]), ...get(a).slice(a.standing.length), ...get(b).slice(b.standing.length)];
  const [half, edge] = [a.origin.length, a.rows.length];
  const side = (s: number): number => (s < 0 ? s : s + a.sources.length);
  return {
    sources: [...a.sources, ...b.sources],
    standing: [...a.standing, ...own.map((v) => b.standing[v])],
    x: both((r) => r.x),
    y: both((r) => r.y),
    split: [...a.split, ...b.split],
    vertexRows: [],
    origin: [...a.origin.map((v) => put(a, v)), ...b.origin.map((v) => put(b, v))],
    next: [...a.next, ...b.next.map((h) => (h < 0 ? h : h + half))],
    rows: [...a.rows, ...b.rows.map((s) => (s < 0 ? s : s + a.rowSets.length))],
    rowSets: [...a.rowSets, ...b.rowSets],
    outline: [...a.outline, ...b.outline.map((q) => ({ ...q, pieces: q.pieces.map((e) => e + edge), sides: [side(q.sides[0]), side(q.sides[1])] as [number, number] }))],
    faces: [...a.faces, ...b.faces.map((f) => ({ ...f, source: side(f.source), outer: f.outer + half, holes: f.holes.map((h) => h + half) }))],
  };
}

/** The level-1 record on the left of a half-edge, or −1. */
function farOf(p: Plat, h: HalfEdgeId): FaceId {
  for (let f = 0; f < p.slots.face[1].top; f++) if (isFaceLive(p, 1, f) && faceWalk(p, 1, f).flat().includes(h)) return f;
  return -1;
}

const ISLAND: readonly P[] = [[2500, 600], [3200, 600], [3200, 1200], [2500, 1200]];
const back = (r: readonly P[]): P[] => [...r].reverse();

/** The lower half cut in two at x = 1500 by a line through `mid`, a closed line in the right part: `move` re-places points. */
function threeFaces(p: Plat, mid: readonly P[] = [[1500, 1000]], island: readonly P[] = ISLAND): Draft {
  return plan(p, [faceAt(p, 1, 1000, 1000)], [
    { outer: [[0, 0], [1500, 0], ...mid, [1500, 2000], [0, 2000]] },
    { outer: [[1500, 0], [4000, 0], [4000, 2000], [1500, 2000], ...back(mid)], holes: [back(island)] },
    { outer: island },
  ]);
}

/** Loads the record in its own batch; a refusal must leave the arena bit for bit. */
function load(p: Plat, r: SubdivisionRecord): { code: string; detail: string } {
  const stood = bits(p);
  const x = attempt(p, 1, (o) => loadSubdivision(o, r));
  if (x.ok) return { code: 'ok', detail: '' };
  expect(bits(p) === stood, 'a refused record wrote').toBe(true);
  return { code: x.code, detail: x.detail };
}

const EDGE = /the edge \(-?\d+, -?\d+\)–\(-?\d+, -?\d+\)/;

/** The record's one fault: the pure proof names it, and the door refuses it alike. */
function faulty(p: Plat, r: SubdivisionRecord, tag: string, named = true): string {
  const proof = proveSubdivision(r);
  expect(proof.ok ? 'proved' : proof.code).toBe('E_INVARIANT');
  const detail = proof.ok ? '' : proof.detail;
  expect(detail).toContain(`subdivision ${tag}: `);
  if (named) expect(detail).toMatch(EDGE);
  expect(load(p, r)).toEqual({ code: 'E_INVARIANT', detail });
  return detail;
}

describe('the lawful record', () => {
  it('is proved and loaded, and leaves what splitFace and insertChain leave', () => {
    const p = halves();
    const r = threeFaces(p);
    expect(proveSubdivision(r)).toEqual({ ok: true, value: null, warnings: [] });
    expect(load(p, r).code).toBe('ok');
    const q = halves();
    const rows: RoleRow[] = [{ role: 'district_bound', entity: 'd:1' }];
    commit(q, 1, (o) => splitFace(o, faceAt(q, 1, 1000, 1000), [pt(1500, 0), pt(1500, 1000), pt(1500, 2000)], { rows }));
    commit(q, 1, (o) => insertChain(o, ISLAND.map(([x, y]) => pt(x, y)), rows, 'mandatory', { closed: true }));
    expect(content(p)).toBe(content(q));
  });
});

describe('the proof on the record alone: one planted fault each', () => {
  it('sign: a hole ring taken for a face of its own', () => {
    const p = halves();
    const r = threeFaces(p);
    r.faces.push({ source: 0, keeps: false, outer: r.faces[1].holes.pop() as number, holes: [] });
    expect(faulty(p, r, 'sign')).toContain('an outer ring does not turn left');
  });

  it('sign: an outer ring and a hole in each other\'s place', () => {
    const p = halves();
    const r = threeFaces(p);
    const f = r.faces[1];
    [f.outer, f.holes[0]] = [f.holes[0], f.outer];
    faulty(p, r, 'sign');
  });

  it('sign: a hole ring that turns left', () => {
    const p = halves();
    const r = threeFaces(p);
    r.faces[0].holes.push(r.faces.pop()?.outer as number);
    faulty(p, r, 'sign');
  });

  it('twice: a ring two faces name', () => {
    const p = halves();
    const r = threeFaces(p);
    r.faces.push({ ...r.faces[2] });
    faulty(p, r, 'twice');
  });

  it('area: a face left out', () => {
    const p = halves();
    const r = threeFaces(p);
    r.faces.pop();
    faulty(p, r, 'area');
  });

  it('area: a face counted to another source', () => {
    const p = halves();
    const [lower, upper] = [faceAt(p, 1, 1000, 1000), faceAt(p, 1, 1000, 3000)];
    const above: Drawn = { source: 1, outer: [[0, 2000], [4000, 2000], [4000, 4000], [0, 4000]] };
    const faces: Drawn[] = [{ outer: [[0, 0], [4000, 0], [4000, 2000], [0, 2000]], holes: [back(ISLAND)] }, { outer: ISLAND }, above];
    expect(proveSubdivision(plan(p, [lower, upper], faces)).ok).toBe(true);
    const r = plan(p, [lower, upper], faces);
    r.faces[1].source = 1;
    faulty(p, r, 'area');
  });

  it('source: two faces of one area, each counted to the other\'s source', () => {
    const p = halves();
    const [lower, upper] = [faceAt(p, 1, 1000, 1000), faceAt(p, 1, 1000, 3000)];
    const over = ISLAND.map(([x, y]): P => [x, y + 2000]);
    const r = plan(p, [lower, upper], [
      { outer: [[0, 0], [4000, 0], [4000, 2000], [0, 2000]], holes: [back(ISLAND)] },
      { source: 1, outer: [[0, 2000], [4000, 2000], [4000, 4000], [0, 4000]], holes: [back(over)] },
      { outer: ISLAND },
      { source: 1, outer: over },
    ]);
    expect(proveSubdivision(r).ok).toBe(true);
    r.faces[2].source = 1;
    r.faces[3].source = 0;
    faulty(p, r, 'source');
  });

  it('source: two sources of one area, all the faces of each counted to the other', () => {
    const { p, lower, upper } = ownedHalves();
    const drawn = (): Draft => plan(p, [lower, upper], [
      { outer: [[0, 0], [1500, 0], [1500, 2000], [0, 2000]] },
      { outer: [[1500, 0], [4000, 0], [4000, 2000], [1500, 2000]] },
      { source: 1, outer: [[0, 2000], [1500, 2000], [1500, 4000], [0, 4000]] },
      { source: 1, outer: [[1500, 2000], [4000, 2000], [4000, 4000], [1500, 4000]] },
    ]);
    const r = drawn();
    for (const f of r.faces) f.source = 1 - f.source;
    // Every sum agrees and no new edge parts two sources: only the outline's sides show it.
    expect(faulty(p, r, 'source')).toContain('an outline edge bounds a face of another source');
    const owners = (): (string | null)[] => [[1000, 1000], [3000, 1000], [1000, 3000], [3000, 3000]].map(([x, y]) => idOf(p, p.faces[1].owner[faceAt(p, 1, x, y)]));
    expect(owners()).toEqual(['block:1', 'block:1', 'block:2', 'block:2']);
    expect(load(p, drawn()).code).toBe('ok');
    expect(owners()).toEqual(['block:1', 'block:1', 'block:2', 'block:2']);
  });

  it('open: a line inside a face that the face does not name as a hole', () => {
    const p = halves();
    const spur: P[] = [[600, 600], [900, 900]];
    const f = faceAt(p, 1, 1000, 1000);
    const whole: P[] = [[0, 0], [4000, 0], [4000, 2000], [0, 2000]];
    const r = plan(p, [f], [{ outer: whole, holes: [spur] }]);
    expect(proveSubdivision(r).ok).toBe(true);
    r.faces[0].holes = [];
    faulty(p, r, 'open');
  });

  it('open: a ring that turns on to the far side of the outline', () => {
    const p = halves();
    const r = threeFaces(p);
    const into = r.next.findIndex((n, h) => n >= 0 && r.next[n ^ 1] === -1 && r.next[h ^ 1] === -1);
    const from = r.origin[into ^ 1];
    r.next[into] = r.origin.findIndex((v, h) => v === from && r.next[h] === -1);
    expect(faulty(p, r, 'open')).toContain('a ring leaves the plan');
  });

  it('meet: a line drawn across another', () => {
    const p = halves();
    faulty(p, threeFaces(p, [[2800, 900]]), 'meet');
  });

  it('meet: a corner on another line, and two edges along each other from one vertex', () => {
    const p = halves();
    faulty(p, threeFaces(p, [[2500, 900]]), 'meet');
    // A dead end folded back over its own edge: 5 → 6 runs along 5 → 4.
    const f = faceAt(p, 1, 1000, 1000);
    const a: P = [500, 600];
    const b: P = [1500, 600];
    const c: P = [900, 600];
    const whole: P[] = [[0, 0], [4000, 0], [4000, 2000], [0, 2000]];
    faulty(p, plan(p, [f], [{ outer: whole, holes: [[a, b, a, c]] }]), 'meet');
  });

  it('clearance: a new vertex 24 cm from an edge it does not meet; 25 cm is clear', () => {
    const p = halves();
    const near = (x: number): P[] => [[x, 600], [3200, 600], [3200, 1200], [2500, 1200]];
    expect(faulty(p, threeFaces(p, undefined, near(1524)), 'clearance')).toContain('the vertex (1524, 600)');
    expect(proveSubdivision(threeFaces(p, undefined, near(1525))).ok).toBe(true);
    // … and one 24 cm from a standing edge the plan left whole.
    const right = (x: number): P[] => [[2500, 600], [x, 600], [3200, 1200], [2500, 1200]];
    expect(faulty(p, threeFaces(p, undefined, right(3976)), 'clearance')).toContain('the vertex (3976, 600)');
    expect(proveSubdivision(threeFaces(p, undefined, right(3975))).ok).toBe(true);
  });

  it('clearance: a new edge past a standing vertex, and an edge shorter than minEdge', () => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, [pt(2000, 2000), pt(2000, 1200)], [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    const f = faceAt(p, 1, 1000, 1000);
    const under = (y: number): Draft => plan(p, [f], [{
      outer: [[0, 0], [4000, 0], [4000, 2000], [2000, 2000], [2000, 1200], [2000, 2000], [0, 2000]],
      holes: [[[1500, y], [2600, y]]],
    }]);
    expect(proveSubdivision(under(1175)).ok).toBe(true);
    expect(faulty(p, under(1176), 'clearance')).toContain('the vertex (2000, 1200)');
    const dead = (at: P): Draft => plan(halves(), [f], [{ outer: [[0, 0], [4000, 0], [4000, 2000], at, [4000, 2000], [0, 2000]] }]);
    expect(proveSubdivision(dead([3980, 1985])).ok).toBe(true); // 25 cm
    faulty(halves(), dead([3983, 1983]), 'clearance'); // 24.04 cm
  });

  it('attract: two consecutive new points of one line 26 cm apart, which insertChain draws together and splitFace refuses; 27 cm loads', () => {
    const p = halves();
    const mid = (d: number): P[] => [[1500, 1000], [1500, 1000 + d]];
    faulty(p, threeFaces(p, mid(26)), 'attract');
    faulty(p, threeFaces(p, mid(25)), 'attract');
    faulty(p, threeFaces(p, [[1500, 26]]), 'attract'); // the line's landing on the frame and its next point
    const line = [pt(1500, 0), pt(1500, 1000), pt(1500, 1026), pt(1500, 2000)];
    const rows: RoleRow[] = [{ role: 'way', entity: 'way:9' }];
    const cut = attempt(p, 1, (o) => splitFace(o, faceAt(p, 1, 1000, 1000), line, { rows }));
    expect(cut.ok ? 'ok' : cut.code).toBe('E_NOT_TWO_CROSSINGS');
    const drawn = tx(p, spec(1), (o) => insertChain(o, line, rows, 'mandatory'));
    expect(drawn.ok && drawn.warnings.some((w) => w.code === 'W_ATTRACTED')).toBe(true);
    const q = halves();
    expect(load(q, threeFaces(q, mid(27))).code).toBe('ok');
  });

  it('attract: a landing of another line near a point of this one passes; the line\'s own end does not', () => {
    const p = halves();
    const f = faceAt(p, 1, 1000, 1000);
    const [a, b, c, d]: P[] = [[1500, 0], [1500, 1000], [1500, 1026], [1500, 2000]];
    const e: P = [4000, 1026];
    const drawn = (split: readonly P[], one: boolean): Draft => {
      const r = plan(p, [f], [
        { outer: [[0, 0], a, b, c, d, [0, 2000]] },
        { outer: [a, [4000, 0], e, c, b] },
        { outer: [c, e, [4000, 2000], d] },
      ], split);
      // The second line, from c to e, takes a row set of its own (`one`: the lower part of the first ends at c instead).
      r.rowSets.push([{ role: 'way', entity: 'way:8' }]);
      const [cv, ev, dv] = [c, e, d].map((q) => r.x.findIndex((x, i) => x === q[0] && r.y[i] === q[1]));
      r.rows.forEach((set, i) => {
        const ends = [r.origin[2 * i], r.origin[2 * i + 1]];
        if (set >= 0 && ends.includes(cv) && ends.includes(one ? dv : ev)) r.rows[i] = 1;
        if (set >= 0 && one && ends.includes(cv) && ends.includes(ev)) r.rows[i] = 1;
      });
      return r;
    };
    expect(proveSubdivision(drawn([c], false)).ok).toBe(true);
    faulty(p, drawn([], false), 'attract'); // no landing: c is the line's own point
    faulty(p, drawn([c], true), 'attract'); // the line from a ends at c, on the other
  });

  it('attract: a line of one edge between its two landings, 26 cm apart, passes', () => {
    const p = halves();
    const [a, b, c, d, e, g]: P[] = [[1500, 0], [1526, 0], [1500, 1000], [1526, 1000], [1500, 2000], [1526, 2000]];
    const drawn = (split: readonly P[]): Draft => {
      const r = plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], a, c, e, [0, 2000]] }, { outer: [a, b, d, c] }, { outer: [c, d, g, e] }, { outer: [b, [4000, 0], [4000, 2000], g, d] }], split);
      r.rowSets.push([{ role: 'way', entity: 'way:8' }], [{ role: 'way', entity: 'way:9' }]);
      r.rows.forEach((set, i) => {
        const [u, v] = [r.x[r.origin[2 * i]], r.x[r.origin[2 * i + 1]]];
        if (set >= 0) r.rows[i] = u !== v ? 1 : u === 1500 ? 0 : 2;
      });
      return r;
    };
    faulty(p, drawn([c]), 'attract'); // the other end a point of the line
    expect(load(p, drawn([c, d])).code).toBe('ok');
    // One of the landings on a standing spur: put into an outline edge, it is a landing without the planner's flag.
    const q = halves();
    commit(q, 1, (o) => insertChain(o, [pt(2000, 2000), pt(2000, 1200)], [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    const [s, t]: P[] = [[2000, 1600], [2026, 1600]];
    const r = plan(q, [faceAt(q, 1, 1000, 1000)], [
      { outer: [[0, 0], [2026, 0], t, s, [2000, 1200], s, [2000, 2000], [0, 2000]] },
      { outer: [s, t, [2026, 2000], [2000, 2000]] },
      { outer: [[2026, 0], [4000, 0], [4000, 2000], [2026, 2000], t] },
    ], [t]);
    r.rowSets.push([{ role: 'way', entity: 'way:8' }]);
    r.rows.forEach((set, i) => { if (set >= 0 && r.y[r.origin[2 * i]] === 1600 && r.y[r.origin[2 * i + 1]] === 1600) r.rows[i] = 1; });
    expect(load(q, r).code).toBe('ok');
  });

  it('rotation: two rings joined across a crossing, their areas and sides whole', () => {
    const p = halves();
    const f = faceAt(p, 1, 1000, 1000);
    const x: P = [1500, 1000];
    const [a, b, c, d]: P[] = [[1500, 0], [4000, 1000], [1500, 2000], [0, 1000]];
    const corner: Drawn[] = [{ outer: [a, [4000, 0], b, x] }, { outer: [c, [0, 2000], d, x] }];
    expect(proveSubdivision(plan(p, [f], [{ outer: [[0, 0], a, x, d] }, { outer: [x, b, [4000, 2000], c] }, ...corner])).ok).toBe(true);
    faulty(p, plan(p, [f], [{ outer: [[0, 0], a, x, b, [4000, 2000], c, x, d] }, ...corner]), 'rotation');
  });

  it('rotation: one line given as two rings, each turning back where the other goes on', () => {
    const p = halves();
    const [a, b, c]: P[] = [[1000, 600], [1500, 900], [2000, 600]];
    const drawn = (holes: readonly (readonly P[])[]): Draft => plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], [4000, 0], [4000, 2000], [0, 2000]], holes }]);
    expect(faulty(p, drawn([[a, b], [b, c]]), 'rotation')).toContain('a link turns back at a vertex with other edges');
    expect(load(p, drawn([[a, b, c, b]])).code).toBe('ok');
  });

  it('nesting: a hole counted to the face beside its own', () => {
    const p = halves();
    const r = threeFaces(p);
    r.faces[0].holes.push(r.faces[1].holes.pop() as number);
    faulty(p, r, 'nesting');
  });

  it('nesting: a hole inside another hole of the face it is counted to', () => {
    const p = halves();
    const f = faceAt(p, 1, 1000, 1000);
    const inner: P[] = [[2700, 800], [3000, 800], [3000, 1000], [2700, 1000]];
    const r = plan(p, [f], [{ outer: [[0, 0], [4000, 0], [4000, 2000], [0, 2000]], holes: [back(ISLAND)] }, { outer: ISLAND, holes: [back(inner)] }, { outer: inner }]);
    expect(proveSubdivision(r).ok).toBe(true);
    r.faces[0].holes.push(r.faces[1].holes.pop() as number);
    faulty(p, r, 'nesting');
  });

  it('bend: a split vertex off its standing edge, or before the one it follows', () => {
    const p = halves();
    const r = threeFaces(p);
    r.y[r.x.findIndex((x, i) => x === 1500 && r.y[i] === 0)] = 4;
    faulty(p, r, 'bend');
    // The door holds a coarser edge's vertex to the hot pixel of its route: the frame's side bends for nobody.
    r.y[r.x.findIndex((x, i) => x === 1500 && r.y[i] === 4)] = 1;
    expect(proveSubdivision(r).ok).toBe(true);
    const x = load(p, r);
    expect([x.code, x.detail]).toEqual(['E_INVARIANT', 'subdivision bend: a vertex put into a coarser edge stands off its route at the edge (1500, 1)–(4000, 0)']);
    const top = threeFaces(p);
    top.y[top.x.findIndex((v, i) => v === 1500 && top.y[i] === 2000)] = 2001; // the level-1 edge, whose item the split re-reads
    expect(load(p, top).code).toBe('ok');
    const q = halves();
    const f = faceAt(q, 1, 1000, 1000);
    const three = plan(q, [f], [{ outer: [[0, 0], [1000, 0], [1000, 2000], [0, 2000]] }, { outer: [[1000, 0], [2000, 0], [2000, 2000], [1000, 2000]] }, { outer: [[2000, 0], [4000, 0], [4000, 2000], [2000, 2000]] }]);
    expect(proveSubdivision(three).ok).toBe(true);
    const at = (x: number): number => three.x.findIndex((v, i) => v === x && three.y[i] === 0);
    const [i, j] = [at(1000), at(2000)];
    [three.x[i], three.x[j]] = [2000, 1000];
    faulty(q, three, 'bend');
  });

  it('bend: a split vertex past the far end of its edge, inside the source where the end is a reflex corner', () => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, [pt(2000, 2000), pt(2000, 1000), pt(4000, 1000)], [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    const r = plan(p, [faceAt(p, 1, 1000, 1000)], [
      { outer: [[0, 0], [2100, 0], [2100, 1000], [2000, 1000], [2000, 2000], [0, 2000]] },
      { outer: [[2100, 0], [4000, 0], [4000, 1000], [2100, 1000]] },
    ]);
    expect(proveSubdivision(r).ok).toBe(true);
    const v = r.x.findIndex((x, i) => x === 2100 && r.y[i] === 1000);
    const q = r.outline.find((e) => e.pieces.length === 2 && r.origin[2 * e.pieces[1]] === v);
    const from = q === undefined ? -1 : r.x[r.origin[2 * q.pieces[0]]];
    [r.x[v], r.y[v]] = [1950, 999];
    faulty(p, r, 'bend');
    expect(from).toBe(4000); // the edge runs towards the corner: its vertex lies past the far end, not before the near one
  });

  it('shape: arrays that do not hold together', () => {
    const p = halves();
    const broken: [string, (r: Draft) => void][] = [
      ['lengths', (r) => r.split.pop()],
      ['a point off the lattice', (r) => { r.x[5] += 0.5; }],
      ['a vertex without an edge', (r) => { r.x.push(1000); r.y.push(1000); r.split.push(0); }],
      ['a link to another vertex', (r) => { r.next[r.faces[2].outer] = r.faces[0].outer; }],
      ['a new edge with an open side', (r) => { r.next[r.faces[2].outer] = -1; }],
      ['an edge no line owns', (r) => { r.rows[r.faces[2].outer >> 1] = 7; }],
      ['a source without a keeper', (r) => { r.faces[0].keeps = false; }],
      ['two keepers', (r) => { r.faces[1].keeps = true; }],
      ['a row of a vertex role on an edge', (r) => { r.rowSets[0] = [{ role: 'junction', entity: 'way:1' }]; }],
      ['one row twice', (r) => { r.rowSets[0] = [...r.rowSets[0], ...r.rowSets[0]]; }],
      ['pieces out of order', (r) => { r.outline.find((q) => q.pieces.length === 2)?.pieces.reverse(); }],
      ['an outline edge no source bounds', (r) => { r.outline[0].sides = [-1, -1]; }],
      ['a face of no source', (r) => { r.faces[2].source = 1; }],
      ['a source twice', (r) => { r.sources.push(r.sources[0]); r.faces[1].source = 1; r.faces[1].keeps = true; }],
    ];
    for (const [why, breakIt] of broken) {
      const r = threeFaces(p);
      breakIt(r);
      expect(faulty(p, r, 'shape', false), why).toContain('shape');
    }
    // Each of these is told from its neighbours by what it says: the tag alone would stand for another test of the shape.
    const told: [string, (r: Draft) => void][] = [
      ['a standing vertex is listed twice', (r) => { r.standing[1] = r.standing[0]; }],
      ['stands on no lattice point', (r) => { r.y[5] += 0.5; }],
      ['a piece belongs to two edges', (r) => { r.outline.push({ ...r.outline[0] }); }],
      ['a piece belongs to two edges', (r) => { r.rows[r.outline[0].pieces[0]] = 0; }],
      ['a standing edge\'s pieces are not in order', (r) => { r.outline[0].pieces.push(...(r.outline.splice(1, 1)[0]).pieces); }],
      ['a standing edge\'s pieces are not in order', (r) => { r.outline.find((q) => q.pieces.length === 2)?.pieces.pop(); }],
      ['an edge joins a vertex to itself', (r) => { r.origin.push(0, 0); r.next.push(r.next.length + 1, r.next.length); r.rows.push(0); }],
      ['a row set holds no row', (r) => { r.rowSets.push([]); }],
      ['a row set holds no row, one twice, or one no edge can take', (r) => { r.rowSets[0] = [{ role: 'district_bound', entity: '' }]; }],
      ['a new edge has a side in no face', (r) => { r.next[r.faces[2].outer] = -1; }],
      ['a new edge has a side in no face', (r) => { r.next[r.faces[2].outer ^ 1] = -1; }],
      ['a face names no ring', (r) => { r.faces[2].outer = 999; }],
    ];
    for (const [what, breakIt] of told) {
      const r = threeFaces(p);
      breakIt(r);
      expect(faulty(p, r, 'shape', false)).toContain(what);
    }
    // A standing dead end of the source on no ring of the plan: the areas agree without it.
    commit(p, 1, (o) => insertChain(o, [pt(2000, 2000), pt(2000, 1200)], [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    const spur = plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], [4000, 0], [4000, 2000], [2000, 2000], [0, 2000]] }]);
    expect(faulty(p, spur, 'shape')).toContain('a piece\'s links do not agree with its sides');
  });
});

describe('the door reads the arena: a record that no longer fits it', () => {
  /** The record read on `p`, then `change` committed: the load must refuse with the tag. */
  const refusal = (p: Plat, r: SubdivisionRecord, tag: string): string => {
    expect(proveSubdivision(r).ok).toBe(true);
    const x = load(p, r);
    expect(x.code).toBe('E_INVARIANT');
    expect(x.detail).toContain(`subdivision ${tag}: `);
    expect(x.detail).toMatch(EDGE);
    return x.detail;
  };

  it('outline: an edge of it split since, a line drawn into the source since, a vertex elsewhere, a face that is gone', () => {
    const drawn = (pts: readonly P[]): Plat => {
      const p = halves();
      commit(p, 1, (o) => insertChain(o, pts.map(([x, y]) => pt(x, y)), [{ role: 'way', entity: 'way:5' }], 'mandatory'));
      return p;
    };
    const r = threeFaces(halves());
    refusal(drawn([[3000, 2000], [3000, 2500]]), r, 'outline');
    refusal(drawn([[4000, 2000], [3700, 1800]]), r, 'outline');
    const p = halves();
    const moved = threeFaces(p);
    moved.x[moved.x.findIndex((x, i) => x === 4000 && moved.y[i] === 0)] = 3999;
    refusal(p, moved, 'outline');
    const raised = threeFaces(p);
    raised.y[raised.x.findIndex((x, i) => x === 4000 && raised.y[i] === 0)] = 1;
    expect(refusal(p, raised, 'outline')).toContain('a vertex has moved or gone');
    const gone = threeFaces(p);
    gone.sources[0] = 99;
    expect(load(p, gone).detail).toContain('subdivision outline: ');
    const other = threeFaces(p);
    other.sources[0] = faceAt(p, 1, 1000, 3000);
    refusal(p, other, 'outline');
  });

  it('outline: a standing vertex that is gone, its slot free and its point still in the table', () => {
    const p = halves();
    commit(p, 1, (o) => splitFace(o, faceAt(p, 1, 1000, 1000), [pt(1500, 0), pt(1500, 1000), pt(1500, 2000)], { rows: [{ role: 'plot_line', entity: 'k:1' }] }));
    const gone = vertexAtPoint(p, 1500, 1000);
    commit(p, 1, (o) => mergeFaces(o, faceAt(p, 1, 1000, 1000), faceAt(p, 1, 3000, 1000)));
    expect([isVertexLive(p, gone), p.vertices.x[gone], p.vertices.y[gone]]).toEqual([false, 1500, 1000]);
    const r = threeFaces(p);
    expect(proveSubdivision(r).ok).toBe(true);
    // The line's own point given as that vertex: it changes places with the first new one, the first of the list to stand.
    const [first, mid] = [r.standing.length, r.x.findIndex((x, i) => x === 1500 && r.y[i] === 1000)];
    for (const a of [r.x, r.y]) [a[first], a[mid]] = [a[mid], a[first]];
    r.origin = r.origin.map((v) => (v === first ? mid : v === mid ? first : v));
    r.standing.push(gone);
    r.split.pop();
    expect(refusal(p, r, 'outline')).toContain('a vertex has moved or gone');
  });

  it('outline: a side of the source the record leaves out', () => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, ISLAND.map(([x, y]) => pt(x, y)), [{ role: 'way', entity: 'way:5' }], 'mandatory', { closed: true }));
    refusal(p, threeFaces(halves(), undefined, [[2600, 700], [3100, 700], [3100, 1100], [2600, 1100]]), 'outline');
  });

  it('outline: two edges of it in each other\'s place', () => {
    const p = halves();
    const r = threeFaces(p);
    [r.outline[0].edge, r.outline[1].edge] = [r.outline[1].edge, r.outline[0].edge];
    refusal(p, r, 'outline');
  });

  it('outline: one edge named twice, its two sides split apart', () => {
    const p = halves();
    const [lower, upper] = [faceAt(p, 1, 1000, 1000), faceAt(p, 1, 1000, 3000)];
    const below = plan(p, [lower], [{ outer: [[0, 0], [1500, 0], [1500, 2000], [0, 2000]] }, { outer: [[1500, 0], [4000, 0], [4000, 2000], [1500, 2000]] }]);
    const above = plan(p, [upper], [{ outer: [[0, 2000], [2500, 2000], [2500, 4000], [0, 4000]] }, { outer: [[2500, 2000], [4000, 2000], [4000, 4000], [2500, 4000]] }]);
    // Each side's vertex 1 cm into its own source, so the two readings of the edge do not run along each other.
    for (const [r, x, y] of [[below, 1500, 1999], [above, 2500, 2001]] as const) r.y[r.x.findIndex((u, i) => u === x && r.y[i] === 2000)] = y;
    for (const r of [below, above]) expect(proveSubdivision(r).ok).toBe(true);
    expect(refusal(p, joined(below, above), 'outline')).toContain('an edge has changed');
  });

  it('outline: two standing dead ends of the source at one vertex, each given as the other', () => {
    const p = halves();
    const [b, s, t]: P[] = [[2000, 2000], [1700, 1200], [2300, 1200]];
    for (const [k, end] of [s, t].entries()) commit(p, 1, (o) => insertChain(o, [pt(...b), pt(...end)], [{ role: 'way', entity: `way:${7 + k}` }], 'mandatory'));
    const drawn = (): Draft => plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], [4000, 0], [4000, 2000], b, t, b, s, b, [0, 2000]] }]);
    expect(load(p, drawn()).code).toBe('ok');
    // Both sides of each lie in the source, so the walk finds both edges: their ends alone tell them apart — the far ends as the
    // edges leave the vertex, the near ends as they run to it.
    for (const inward of [false, true]) {
      const r = drawn();
      const two = r.outline.filter((q) => q.sides[0] === 0 && q.sides[1] === 0);
      expect(two).toHaveLength(2);
      if (inward) for (const q of two) turn(r, q);
      const ends = two.map((q) => r.origin[2 * q.pieces[0] + (inward ? 1 : 0)]);
      expect(ends[0]).toBe(ends[1]);
      expect(load(p, r).code).toBe('ok');
      [two[0].edge, two[1].edge] = [two[1].edge, two[0].edge];
      expect(refusal(p, r, 'outline')).toContain('an edge has changed');
    }
  });

  it('outline: the face inside a standing ring given as a part of the source round it', () => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, ISLAND.map(([x, y]) => pt(x, y)), [{ role: 'way', entity: 'way:5' }], 'mandatory', { closed: true }));
    const r = plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], [4000, 0], [4000, 2000], [0, 2000]], holes: [back(ISLAND)] }, { outer: ISLAND }]);
    for (const q of r.outline) if (r.next[2 * q.pieces[0]] >= 0 && r.next[2 * q.pieces[0] + 1] >= 0) q.sides = [0, 0];
    expect(refusal(p, r, 'outline')).toContain('an edge is on no ring of its source');
  });

  it('far: a face where none stands, none where a face stands, another face', () => {
    const p = halves();
    const upper = faceAt(p, 1, 1000, 3000);
    const beside = (far: FaceId, of: number): Draft => {
      const r = threeFaces(p);
      const q = r.outline.filter((x) => x.pieces.length === 2).find((x) => p.halfEdges.level[x.edge >> 1] === of);
      if (q === undefined) throw new Error('no split edge of the level');
      q.far = far;
      return r;
    };
    expect(load(p, beside(-1, 1)).detail).toContain('is not missing');
    refusal(p, beside(-1, 1), 'far');
    refusal(p, beside(faceAt(p, 1, 1000, 1000), 1), 'far');
    refusal(p, beside(77, 1), 'far');
    refusal(p, beside(upper, 0), 'far');
    expect(load(p, beside(upper, 1)).code).toBe('ok');
  });

  it('far: every split edge of one ring is held to the face proved on it', () => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, [pt(2000, 2000), pt(2000, 2600)], [{ role: 'way', entity: 'way:5' }], 'mandatory'));
    const f = faceAt(p, 1, 1000, 1000);
    const r = plan(p, [f], [
      { outer: [[0, 0], [1000, 0], [1000, 2000], [0, 2000]] },
      { outer: [[1000, 0], [3000, 0], [3000, 2000], [2000, 2000], [1000, 2000]] },
      { outer: [[3000, 0], [4000, 0], [4000, 2000], [3000, 2000]] },
    ]);
    const cut = r.outline.filter((q) => q.pieces.length === 2);
    expect(cut).toHaveLength(2);
    for (const q of cut) {
      const was = q.far;
      q.far = -1;
      refusal(p, r, 'far');
      q.far = was;
    }
    expect(load(p, r).code).toBe('ok');
  });

  it('row: a key the vertex carries already, one given twice, a role of edges or the kernel\'s own, no such vertex', () => {
    const p = halves();
    const row: RoleRow = { role: 'junction', entity: 'way:1' };
    commit(p, 1, (o) => insertChain(o, [pt(4000, 2000), pt(3000, 3000)], [{ role: 'way', entity: 'way:5' }], 'mandatory', { knots: [{ index: 0, role: 'junction', ordinal: 0 }] }));
    const r = threeFaces(p);
    const corner = r.standing.indexOf(vertexAtPoint(p, 4000, 2000));
    r.vertexRows = [{ vertex: corner, row: { role: 'junction', entity: 'way:5' } }];
    refusal(p, r, 'row');
    r.vertexRows = [{ vertex: corner, row }, { vertex: corner, row }];
    refusal(p, r, 'row');
    for (const role of ['way', 'shape', 'no such role']) {
      r.vertexRows = [{ vertex: corner, row: { role, entity: 'way:1' } }];
      refusal(p, r, 'row');
    }
    // An indexed role carries its ordinal, a u16; another role none but 0; an entity is named.
    for (const bad of [{ role: 'anchor', entity: 'way:1' }, { role: 'anchor', entity: 'way:1', ordinal: 65_536 }, { role: 'junction', entity: 'way:2', ordinal: 1 }, { role: 'junction', entity: '' }]) {
      r.vertexRows = [{ vertex: corner, row: bad }];
      refusal(p, r, 'row');
    }
    r.vertexRows = [{ vertex: 999, row }];
    expect(load(p, r).detail).toContain('subdivision row: ');
    r.vertexRows = [{ vertex: corner, row }];
    expect(load(p, r).code).toBe('ok');
  });

  it('a finer face inside the source is kept content: E_KEPT, as insertChain refuses it', () => {
    const p = halves();
    const r = threeFaces(p);
    commit(p, 2, (o) => insertChain(o, [pt(0, 500), pt(600, 500)], [{ role: 'kerb', entity: 'k:1' }], 'mandatory'));
    // The record as it reads the outline now, its left side split by the finer line's end.
    const x = load(p, r);
    expect(x.code).toBe('E_INVARIANT');
    const f = faceAt(p, 1, 1000, 1000);
    const now = plan(p, [f], [{ outer: [[0, 0], [1500, 0], [1500, 2000], [0, 2000], [0, 500]] }, { outer: [[1500, 0], [4000, 0], [4000, 2000], [1500, 2000]] }]);
    expect(load(p, now).code).toBe('E_KEPT');
  });
});
