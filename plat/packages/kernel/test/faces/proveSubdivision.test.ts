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
import { attempt, commit, content, faceAt, framed, halves, ownedHalves, pt, spec } from './support.js';
import { setOwner, tx } from '../../src/tx/index.js';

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

/** The record with each new edge a line of its own, in the order of the edges: a row set is one line, and a line passes no earlier edge. */
function apart(r: Draft): Draft {
  const [set] = r.rowSets;
  r.rowSets = [];
  r.rows = r.rows.map((k) => (k < 0 ? k : r.rowSets.push([...set]) - 1));
  return r;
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

/** The two halves (sources 0 and 1) each cut in two at x = 1500. */
const QUARTERS: readonly Drawn[] = [
  { outer: [[0, 0], [1500, 0], [1500, 2000], [0, 2000]] },
  { outer: [[1500, 0], [4000, 0], [4000, 2000], [1500, 2000]] },
  { source: 1, outer: [[0, 2000], [1500, 2000], [1500, 4000], [0, 4000]] },
  { source: 1, outer: [[1500, 2000], [4000, 2000], [4000, 4000], [1500, 4000]] },
];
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
    const drawn = (): Draft => apart(plan(p, [lower, upper], QUARTERS));
    const r = drawn();
    for (const f of r.faces) f.source = 1 - f.source;
    // Every sum agrees and no new edge parts two sources: only the outline's sides show it.
    expect(faulty(p, r, 'source')).toContain('an outline edge bounds a face of another source');
    const owners = (): (string | null)[] => [[1000, 1000], [3000, 1000], [1000, 3000], [3000, 3000]].map(([x, y]) => idOf(p, p.faces[1].owner[faceAt(p, 1, x, y)]));
    expect(owners()).toEqual(['block:1', 'block:1', 'block:2', 'block:2']);
    expect(load(p, drawn()).code).toBe('ok');
    expect(owners()).toEqual(['block:1', 'block:1', 'block:2', 'block:2']);
  });

  it('source: each side of the outline\'s edges by itself, two sources apart with their faces exchanged (Q284 (b), N-s2c-1)', () => {
    // Two strips of one area with no edge in common: every outline edge has its one source on the same side.
    for (const turned of [false, true]) {
      const p = framed();
      for (const [x, k] of [[1000, 1], [3000, 2]] as const) commit(p, 1, (o) => insertChain(o, [pt(x, 0), pt(x, 4000)], [{ role: 'way', entity: `way:${k}` }], 'mandatory'));
      const [west, east] = [faceAt(p, 1, 500, 2000), faceAt(p, 1, 3500, 2000)];
      commit(p, 1, (o) => {
        const r = setOwner(o, [west], 'block:1');
        return r.ok ? setOwner(o, [east], 'block:2') : r;
      });
      const drawn = (): Draft => {
        const r = plan(p, [west, east], [{ outer: [[0, 0], [1000, 0], [1000, 4000], [0, 4000]] }, { source: 1, outer: [[3000, 0], [4000, 0], [4000, 4000], [3000, 4000]] }]);
        if (turned) for (const q of r.outline) turn(r, q);
        return r;
      };
      const sides = [0, 0, 0, 0, 1, 1, 1, 1].map((k) => (turned ? [-1, k] : [k, -1]));
      expect(drawn().outline.map((q) => q.sides)).toEqual(sides);
      const r = drawn();
      for (const f of r.faces) f.source = 1 - f.source;
      expect(faulty(p, r, 'source')).toContain('an outline edge bounds a face of another source');
      expect(load(p, drawn()).code).toBe('ok');
      expect([[500, 2000], [3500, 2000]].map(([x, y]) => idOf(p, p.faces[1].owner[faceAt(p, 1, x, y)]))).toEqual(['block:1', 'block:2']);
    }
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

  it('clearance: a new edge with a standing end, past a standing vertex no edge joins to it: the pure proof refuses it, not the door alone (N-s4c-1)', () => {
    // The L-shaped face cut from its corner (0, 0): the line to (3900, 2000) passes 23 cm above the reflex corner (2000, 1000).
    const p = halves();
    commit(p, 1, (o) => insertChain(o, [pt(2000, 0), pt(2000, 1000), pt(4000, 1000)], [{ role: 'way', entity: 'way:7' }], 'mandatory'));
    const cut = (x: number): Draft => plan(p, [faceAt(p, 1, 1000, 1500)], [
      { outer: [[0, 0], [2000, 0], [2000, 1000], [4000, 1000], [4000, 2000], [x, 2000]] },
      { outer: [[0, 0], [x, 2000], [0, 2000]] },
    ]);
    expect(faulty(p, cut(3900), 'clearance')).toContain('the vertex (2000, 1000) stands within minEdge of an edge it does not meet at the edge ');
    expect(proveSubdivision(cut(3800)).ok).toBe(true);
    expect(load(p, cut(3800)).code).toBe('ok');
    content(p);
  });

  it('attract: two consecutive new points of one line 26 cm apart, which insertChain draws together and splitFace refuses; 27 cm loads', () => {
    const p = halves();
    const mid = (d: number): P[] => [[1500, 1000], [1500, 1000 + d]];
    faulty(p, threeFaces(p, mid(26)), 'attract');
    faulty(p, threeFaces(p, mid(25)), 'attract');
    // The line's landing on the frame and its next point: a landing is placed on its edge and kept from minEdge on (Q284).
    const landing = halves();
    expect(proveSubdivision(threeFaces(landing, [[1500, 26]])).ok).toBe(true);
    expect(load(landing, threeFaces(landing, [[1500, 26]])).code).toBe('ok');
    content(landing);
    const line = [pt(1500, 0), pt(1500, 1000), pt(1500, 1026), pt(1500, 2000)];
    const rows: RoleRow[] = [{ role: 'way', entity: 'way:9' }];
    const cut = attempt(p, 1, (o) => splitFace(o, faceAt(p, 1, 1000, 1000), line, { rows }));
    expect(cut.ok ? 'ok' : cut.code).toBe('E_NOT_TWO_CROSSINGS');
    const drawn = tx(p, spec(1), (o) => insertChain(o, line, rows, 'mandatory'));
    expect(drawn.ok && drawn.warnings.some((w) => w.code === 'W_ATTRACTED')).toBe(true);
    const q = halves();
    expect(load(q, threeFaces(q, mid(27))).code).toBe('ok');
  });

  it('attract: a landing near a point of its line passes, another line\'s or the line\'s own end; where neither point is a landing it does not', () => {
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
      if (one) {
        // The first line ends on the second then, so it is drawn after it.
        r.rows = r.rows.map((set) => (set < 0 ? set : 1 - set));
        r.rowSets.reverse();
      }
      return r;
    };
    expect(proveSubdivision(drawn([c], false)).ok).toBe(true);
    faulty(p, drawn([], false), 'attract'); // no landing: c is the line's own point
    // The line from a ends at c, on the other. No door makes it (insertChain draws c onto the bend b), but the arena is sound.
    expect(proveSubdivision(drawn([c], true)).ok).toBe(true);
    expect(load(p, drawn([c], true)).code).toBe('ok');
    content(p);
  });

  it('attract: a line of one edge, 26 cm long, passes with a landing at either end or at both', () => {
    const p = halves();
    const [a, b, c, d, e, g]: P[] = [[1500, 0], [1526, 0], [1500, 1000], [1526, 1000], [1500, 2000], [1526, 2000]];
    const drawn = (split: readonly P[]): Draft => {
      const r = plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], a, c, e, [0, 2000]] }, { outer: [a, b, d, c] }, { outer: [c, d, g, e] }, { outer: [b, [4000, 0], [4000, 2000], g, d] }], split);
      r.rowSets.push([{ role: 'way', entity: 'way:8' }], [{ role: 'way', entity: 'way:9' }]);
      r.rows.forEach((set, i) => {
        const [u, v] = [r.x[r.origin[2 * i]], r.x[r.origin[2 * i + 1]]];
        if (set >= 0) r.rows[i] = u !== v ? 2 : u === 1500 ? 0 : 1; // the rung last: it ends on the other two
      });
      return r;
    };
    faulty(p, drawn([]), 'attract');
    // One end a point of another line: no door makes it (insertChain draws a line onto one 26 cm beside it), but the arena is sound.
    for (const one of [c, d]) {
      const alone = halves();
      expect(proveSubdivision(drawn([one])).ok).toBe(true);
      expect(load(alone, drawn([one])).code).toBe('ok');
      content(alone);
    }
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

  it('shape: a line that meets a standing edge or an earlier line between its ends; a later line may end there', () => {
    const p = halves();
    const across = 'subdivision shape: a line meets an earlier edge between its ends at the edge ';
    // The line a – c – d and the line c – e that ends on it, drawn after it or before it.
    const [a, c, d, e]: P[] = [[1500, 0], [1500, 1000], [1500, 2000], [4000, 1000]];
    const drawn = (later: boolean): Draft => {
      const r = plan(p, [faceAt(p, 1, 1000, 1000)], [{ outer: [[0, 0], a, c, d, [0, 2000]] }, { outer: [a, [4000, 0], e, c] }, { outer: [c, e, [4000, 2000], d] }], [c]);
      r.rowSets.push([{ role: 'way', entity: 'way:8' }]);
      if (!later) r.rowSets.reverse();
      r.rows = r.rows.map((set, i) => (set < 0 ? set : (r.y[r.origin[2 * i]] === r.y[r.origin[2 * i + 1]]) === later ? 1 : 0));
      return r;
    };
    expect(faulty(p, drawn(false), 'shape')).toBe(`${across}(1500, 0)–(1500, 1000)`);
    expect(load(p, drawn(true)).code).toBe('ok');
    content(p);
    // One line through the standing edge that parts two sources; as two lines that end on it, it loads.
    const two = ownedHalves();
    expect(faulty(two.p, plan(two.p, [two.lower, two.upper], QUARTERS), 'shape')).toBe(`${across}(1500, 0)–(1500, 2000)`);
    expect(load(two.p, apart(plan(two.p, [two.lower, two.upper], QUARTERS))).code).toBe('ok');
    content(two.p);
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

// ---- what stands outside the sources (hardening round S4, lines 4 and 5) ---------------------------------------------------------

/** The point at `from` of the record moved to `to`: a vertex put into an outline edge, off the edge's line. */
function move(r: Draft, from: P, to: P): Draft {
  const v = r.x.findIndex((x, i) => x === from[0] && r.y[i] === from[1]);
  if (v < r.standing.length) throw new Error('no new vertex of the record stands there');
  [r.x[v], r.y[v]] = to;
  return r;
}

/** The record passes the pure proof and is refused in the arena, bit for bit untouched; the whole detail. */
function refusedInArena(p: Plat, r: SubdivisionRecord): string {
  const proof = proveSubdivision(r);
  expect(proof.ok ? 'proved' : proof.detail).toBe('proved');
  const x = load(p, r);
  expect(x.code).toBe('E_INVARIANT');
  return x.detail;
}

/** The square [1000, 2000] × [500, 1000] of a framed arena and level-1 chains beside it. */
function squareWith(chains: readonly (readonly P[])[]): Plat {
  const p = framed();
  commit(p, 1, (o) => insertChain(o, [pt(1000, 500), pt(2000, 500), pt(2000, 1000), pt(1000, 1000)], [{ role: 'district_bound', entity: 'r:1' }], 'mandatory', { closed: true }));
  chains.forEach((c, i) => commit(p, 1, (o) => insertChain(o, c.map(([x, y]) => pt(x, y)), [{ role: 'way', entity: `way:${i + 1}` }], 'mandatory')));
  return p;
}

/** The square cut by lines x = `at`, from left to right. */
function strips(...at: readonly number[]): Drawn[] {
  const xs = [1000, ...at, 2000];
  return xs.slice(1).map((x, i) => ({ outer: [[xs[i], 500], [x, 500], [x, 1000], [xs[i], 1000]] }));
}

describe('clearance: a standing vertex beside a part of a split edge, joined to its end by an edge outside the sources or by none (Q284 (a))', () => {
  // The vertex v = (1950, 1023) stands 23 cm from the square's top edge; the edge from v to the top edge's end (2000, 1000)
  // lets it stand there. The face above, between that edge and the way, is cut or not by the same record.
  const arena = (): Plat => squareWith([[[2000, 1000], [1500, 1230]], [[1950, 1023], [1800, 1600], [2000, 1600], [2000, 1000]]]);
  const upper: Drawn[] = [{ source: 1, outer: [[2000, 1000], [2000, 1600], [1900, 1600], [1950, 1023]] }, { source: 1, outer: [[1950, 1023], [1900, 1600], [1800, 1600]] }];
  const both = (p: Plat): FaceId[] => [faceAt(p, 1, 1200, 700), faceAt(p, 1, 1950, 1500)];
  // The upper face cut from the joining edge itself: planned on its line at (1975, 1011.5), then set on the lattice.
  const joinCut: Drawn[] = [{ outer: [[2000, 1000], [2000, 1600], [1900, 1600], [1975, 1011.5]] }, { outer: [[1975, 1011.5], [1900, 1600], [1800, 1600], [1950, 1023]] }];
  const V = 'the vertex (1950, 1023) stands within minEdge of an edge it does not meet';

  it('the part ends where the joining edge ends: the record loads', () => {
    const p = arena();
    const r = plan(p, both(p), [...strips(1500), ...upper]);
    expect(proveSubdivision(r).ok).toBe(true);
    expect(load(p, r).code).toBe('ok');
    content(p);
  });

  it('no edge joins the vertex to the part: the door refuses it, not the pure proof', () => {
    const p = arena();
    expect(refusedInArena(p, plan(p, both(p), [...strips(1970), ...upper]))).toBe(`subdivision clearance: ${V} at the edge (1970, 1000)–(1000, 1000)`);
  });

  it('the record splits the joining edge itself: refused by the door', () => {
    const p = arena();
    const r = move(plan(p, both(p), [...strips(1500), ...joinCut.map((d) => ({ ...d, source: 1 }))]), [1975, 1011.5], [1975, 1012]);
    expect(refusedInArena(p, r)).toBe(`subdivision clearance: ${V} at the edge (2000, 1000)–(1500, 1000)`);
  });

  it('a part between two new vertices, which no standing edge can reach: refused by the pure proof', () => {
    const p = arena();
    expect(faulty(p, plan(p, both(p), [...strips(1900, 1970), ...upper]), 'clearance')).toBe(`subdivision clearance: ${V} at the edge (1970, 1000)–(1900, 1000)`);
  });

  it('the commit reads what the load split: a part, or an edge\'s end, beside a vertex outside the sources (line 5 (B))', () => {
    // The square alone: the vertex is not in the record, and only the part (1000, 1000)–(1970, 1000) shows the fault.
    const p = arena();
    expect(refusedInArena(p, plan(p, [both(p)[0]], strips(1970)))).toMatch(/^clearance: the edge \(1970, 1000\)–\(1000, 1000\) stands within minEdge of the vertex \(1950, 1023\)/);
    // The upper face alone, cut from the joining edge: the vertex loses the neighbour that let it stand by the top edge.
    const r = move(plan(p, [both(p)[1]], joinCut), [1975, 1011.5], [1975, 1012]);
    expect(refusedInArena(p, r)).toMatch(/^clearance: the vertex \(1950, 1023\) stands within minEdge of the edge \(1000, 1000\)–\(2000, 1000\)/);
  });
});

describe('a vertex put into an outline edge, and what stands beyond it (line 5)', () => {
  /** The halves with a level-1 chain in the upper one, and the record of the lower one cut at x, its vertex at (x, 2000) moved to y. */
  const drawn = (chain: readonly P[], x: number, y: number): [Plat, Draft] => {
    const p = halves();
    commit(p, 1, (o) => insertChain(o, chain.map(([u, v]) => pt(u, v)), [{ role: 'way', entity: 'way:5' }], 'mandatory'));
    const top = [...new Set([4000, ...chain.filter((q) => q[1] === 2000).map((q) => q[0])])].filter((u) => u > x).map((u): P => [u, 2000]);
    const low = chain.filter((q) => q[1] === 2000 && q[0] > 0 && q[0] < x);
    return [p, move(plan(p, [faceAt(p, 1, 2000, 1000)], [{ outer: [[0, 0], [x, 0], [x, 2000], ...low, [0, 2000]] }, { outer: [[x, 0], [4000, 0], ...top, [x, 2000]] }]), [x, 2000], [x, y])];
  };
  const PASSES = 'subdivision bend: a vertex put into a standing edge passes an edge that leaves its end at the edge';

  it('bend: it passes an edge that leaves the end of the split edge: refused by the door at either end; 1 cm nearer it loads', () => {
    const steep: readonly P[] = [[2000, 2000], [1000, 2087]];
    const [p, r] = drawn(steep, 1974, 2003);
    expect(refusedInArena(p, r)).toContain(`${PASSES} (1974, 2003)–`);
    for (const y of [2000, 2002]) {
      const [q, near] = drawn(steep, 1974, y);
      expect(load(q, near).code).toBe('ok');
      content(q);
    }
    // The other end of the split edge, and a vertex on the leaving edge's own line.
    const [left, mirrored] = drawn([[0, 2000], [1000, 2087]], 26, 2003);
    expect(refusedInArena(left, mirrored)).toContain(`${PASSES} (26, 2003)–`);
    const [on, along] = drawn([[4000, 2000], [3000, 2100]], 3970, 2003);
    expect(refusedInArena(on, along)).toContain(`${PASSES} (3970, 2003)–`);
    const [off, clear] = drawn([[4000, 2000], [3000, 2100]], 3970, 2002);
    expect(load(off, clear).code).toBe('ok');
    content(off);
  });

  it('bend: a twice-split edge whose last vertex passes an edge that leaves its end, 1 cm nearer it loads (N-s4c-2)', () => {
    const strip = (from: number, to: number): Drawn => ({ outer: [[from, 0], [to, 0], [to, 2000], [from, 2000]] });
    const cut = (y: number): [Plat, Draft] => {
      const p = halves();
      commit(p, 1, (o) => insertChain(o, [pt(0, 2000), pt(1000, 2087)], [{ role: 'way', entity: 'way:5' }], 'mandatory'));
      return [p, move(plan(p, [faceAt(p, 1, 2000, 1000)], [strip(0, 26), strip(26, 3000), strip(3000, 4000)]), [26, 2000], [26, y])];
    };
    const [p, r] = cut(2003);
    // The edge runs towards (0, 2000): the vertex moved is the last of the two put into it.
    const q = r.outline.find((x) => x.pieces.length === 3 && r.y[r.origin[2 * x.pieces[0]]] === 2000);
    expect(q?.pieces.map((e) => r.x[r.origin[2 * e]])).toEqual([4000, 3000, 26]);
    expect(refusedInArena(p, r)).toBe(`${PASSES} (26, 2003)–(0, 2000)`);
    for (const y of [2002, 2000]) {
      const [near, clear] = cut(y);
      expect(load(near, clear).code).toBe('ok');
      content(near);
    }
  });

  it('a twice-split edge whose FIRST vertex passes an edge that leaves its start: the mirror of the case before, at the end a (N-s5c-2)', () => {
    const strip = (from: number, to: number): Drawn => ({ outer: [[from, 0], [to, 0], [to, 2000], [from, 2000]] });
    const cut = (y: number): [Plat, Draft] => {
      const p = halves();
      commit(p, 1, (o) => insertChain(o, [pt(4000, 2000), pt(3000, 2087)], [{ role: 'way', entity: 'way:5' }], 'mandatory'));
      return [p, move(plan(p, [faceAt(p, 1, 2000, 1000)], [strip(0, 1000), strip(1000, 3974), strip(3974, 4000)]), [3974, 2000], [3974, y])];
    };
    const [p, r] = cut(2003);
    const q = r.outline.find((x) => x.pieces.length === 3 && r.y[r.origin[2 * x.pieces[0]]] === 2000);
    expect(q?.pieces.map((e) => r.x[r.origin[2 * e]])).toEqual([4000, 3974, 1000]);
    expect(refusedInArena(p, r)).toContain(PASSES);
    for (const y of [2002, 2000]) {
      const [near, clear] = cut(y);
      expect(load(near, clear).code).toBe('ok');
      content(near);
    }
  });

  it('bend: beside the same edge the door\'s own cut loads and equals splitFace\'s', () => {
    const steep: readonly P[] = [[2000, 2000], [1000, 2087]];
    const [p, bent] = drawn(steep, 1970, 2003);
    expect(refusedInArena(p, bent)).toContain(PASSES);
    const [q, r] = drawn(steep, 1970, 2000);
    const [twin] = drawn(steep, 1970, 2000);
    expect(load(q, r).code).toBe('ok');
    commit(twin, 1, (o) => splitFace(o, faceAt(twin, 1, 1000, 1000), [pt(1970, 0), pt(1970, 2000)], { rows: [{ role: 'district_bound', entity: 'd:1' }] }));
    expect(content(q)).toBe(content(twin));
  });

  it('clearance: a new vertex within minEdge of an edge outside the sources: refused at the commit, bent (24 cm) or not (24.5 cm)', () => {
    const parallel: readonly P[] = [[1000, 2027], [3000, 2027]];
    const [p, r] = drawn(parallel, 1974, 2003);
    expect(refusedInArena(p, r)).toMatch(/^clearance: the vertex \(1974, 2003\) stands within minEdge of the edge \(1000, 2027\)–\(3000, 2027\)/);
    const [q, clear] = drawn(parallel, 1974, 2002);
    expect(load(q, clear).code).toBe('ok');
    content(q);
    const s = squareWith([[[2000, 1000], [1500, 1600]], [[1980, 1024], [1500, 1300], [1500, 1600]]]);
    expect(refusedInArena(s, plan(s, [faceAt(s, 1, 1200, 700)], strips(1975)))).toMatch(/^clearance: the vertex \(1975, 1000\) stands within minEdge of the edge \(1980, 1024\)/);
  });
});
