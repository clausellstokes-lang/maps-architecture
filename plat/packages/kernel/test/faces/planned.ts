// Test support for `loadSubdivision` (M0-a-07, hardening round S2): the ORACLE and the comparison. A batch of the doors —
// insertChain, splitFace, connectHole, splitThrough — cuts one or more faces; `recordOf` reads what it left as a
// SubdivisionRecord, written from the arena's tables without the code under test; the arena is put back and the record
// loaded; `sameAsOracle` compares the two results: the level digests, maintained by the commit listener and recomputed; the
// slot-free content print; the index's fresh-state check, its grid's items and their boxes; the journal's changed items; the
// commit record. `chargesOf` counts by itself what the door must charge.
import { expect } from 'vitest';
import { faceHoles, faceWalk, isFaceLive, isHalfEdgeLive, isVertexLive, nextAt, rowKey, rowsOn, VERTEX_SPLIT, walkRing, type FaceId, type HalfEdgeId, type Plat, type RoleRow, type VertexId } from '../../src/arena/index.js';
import { attachLevelDigests, levelDigest, levelDigestBuilds, recomputeLevelDigest, updateLevelDigests } from '../../src/digest/index.js';
import { loadSubdivision, proveSubdivision, type OutlineEdge, type PlannedFace, type SubdivisionLoaded, type SubdivisionRecord } from '../../src/faces/loadSubdivision.js';
import { keyPoints } from '../../src/faces/common.js';
import { checkIndexState, homeOf, indexOf, isItemLive, ITEM_EDGE, ITEM_VERTEX, itemBox, keyKind, levelItems, routeRun, type Box, type ItemRef } from '../../src/index/index.js';
import { chainJournal } from '../../src/insert/index.js';
import { err, type KernelResult } from '../../src/num/index.js';
import { restoreSavepoint, takeSavepoint, tx, type CommitRecord, type Committed, type Overlay, type TxEnv } from '../../src/tx/index.js';
import { openTx } from '../../src/tx/state.js';
import type { Level } from '../../src/types/index.js';
import { allProblems, bits, contentPrint, spec } from '../tx/support.js';

const LV: readonly Level[] = [0, 1, 2, 3, 4];
/** The batch environment: the digest listener, as a stage's batches run it. */
export const ENV: TxEnv = { onCommit: updateLevelDigests };

/** The arena before a batch, as far as the record needs it (all by slots, which a batch of the doors keeps). */
export interface Before {
  readonly level: Level;
  readonly sources: readonly FaceId[];
  readonly vertices: ReadonlySet<VertexId>;
  readonly pairs: ReadonlySet<number>;
  /** The index's items — kind/level/slot — with what each holds: a vertex's level, a route edge's vertices, a face's rings — and its static home. */
  readonly items: ReadonlyMap<string, { readonly text: string; readonly home: number }>;
  /** Per source, its walked half-edges. */
  readonly walks: readonly HalfEdgeId[][];
  /** Per half-edge of the level's walks, the face record on its left. */
  readonly left: ReadonlyMap<HalfEdgeId, FaceId>;
  readonly ends: ReadonlyMap<HalfEdgeId, readonly [VertexId, VertexId]>;
  readonly rowsAt: ReadonlyMap<VertexId, readonly string[]>;
}

const rowText = (w: { role: string; entity: string; ordinal?: number }): string => `${w.role}/${w.entity}/${w.ordinal ?? 0}`;

const itemId = (x: ItemRef): string => `${x.kind}/${x.level}/${x.slot}`;

/** What an index item holds on its level's route, by its vertices' slots (finer ones skipped): the same text before and after a batch means the batch left it alone. */
function itemText(p: Plat, x: ItemRef): string {
  if (!isItemLive(p, x)) return 'gone';
  const O = p.halfEdges.origin;
  if (x.kind === ITEM_VERTEX) return `L${p.vertices.level[x.slot]}`;
  const own = (h: HalfEdgeId): boolean => p.vertices.level[O[h]] <= x.level;
  if (x.kind === ITEM_EDGE) {
    const run = routeRun(p, 2 * x.slot).halfEdges;
    return [...run, run[run.length - 1] ^ 1].filter(own).map((h) => O[h]).join(' ');
  }
  return faceWalk(p, x.level, x.slot).map((ring) => {
    const mine = ring.filter(own);
    let low = 0;
    mine.forEach((h, i) => { if (h < mine[low]) low = i; });
    return [...mine.slice(low), ...mine.slice(0, low)].map((h) => O[h]).join(' ');
  }).sort().join(' | ');
}

export function readBefore(p: Plat, level: Level, sources: readonly FaceId[]): Before {
  const vertices = new Set<VertexId>();
  for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v)) vertices.add(v);
  const pairs = new Set<number>();
  for (let e = 0; e < p.slots.pair.top; e++) if (isHalfEdgeLive(p, 2 * e)) pairs.add(e);
  const items = new Map(LV.flatMap((l) => levelItems(p, l)).map((x) => [itemId(x), { text: itemText(p, x), home: homeOf(p, x) }] as const));
  const left = new Map<HalfEdgeId, FaceId>();
  for (let f = 0; f < p.slots.face[level].top; f++) if (isFaceLive(p, level, f)) for (const h of faceWalk(p, level, f).flat()) left.set(h, f);
  const walks = sources.map((f) => faceWalk(p, level, f).flat());
  const ends = new Map<HalfEdgeId, readonly [VertexId, VertexId]>();
  const rowsAt = new Map<VertexId, string[]>();
  for (const h of walks.flat()) {
    const O = p.halfEdges.origin;
    ends.set(h, [O[h], O[h ^ 1]]);
    rowsAt.set(O[h], rowsOn(p, 'vertex', O[h]).map((r) => rowText(rowKey(p, r))));
  }
  return { level, sources, vertices, pairs, items, walks, left, ends, rowsAt };
}

/** What the oracle's batch wrote, read from its journal at its end: the split pairs (each new pair's old one) and the pairs that gained rows. */
export interface Trace {
  readonly splitFrom: ReadonlyMap<number, number>;
  readonly shared: readonly number[];
  /** The pairs the lines drew, in the order they were drawn; the half a later line split off one stands under it in `splitFrom`. */
  readonly drawn: readonly number[];
}

export function traceOf(o: Overlay): Trace {
  const t = openTx(o);
  return { splitFrom: new Map(t.journal.pairs.map((e, i) => [e, t.journal.split[i] >> 1])), shared: [...chainJournal(t).sharedPairs], drawn: [...chainJournal(t).newPairs] };
}

/**
 * What the doors left inside `before.sources` as a record, or null where the batch wrote something no record holds: an edge
 * outside the sources, a line that shares a stretch of another edge, a line that meets an earlier edge between its ends. The
 * lines are told by their rows, so no two of a batch may have the same; their sets stand in the order the lines were drawn.
 * A `shape` row is the insertion's own: the record leaves it out, the comparison does not.
 */
export function recordOf(p: Plat, before: Before, trace: Trace): SubdivisionRecord | null {
  const n = before.level;
  const O = p.halfEdges.origin;
  const rootOf = (e: number): number => {
    let x = e;
    while (!before.pairs.has(x) && trace.splitFrom.has(x)) x = trace.splitFrom.get(x) as number;
    return x;
  };
  if (trace.shared.length > 0) return null;
  const made = new Map<number, number[]>(); // a pair that stood → the new pairs cut from it
  const added: number[] = [];
  for (let e = 0; e < p.slots.pair.top; e++) {
    if (!isHalfEdgeLive(p, 2 * e) || before.pairs.has(e)) continue;
    const root = rootOf(e);
    if (before.pairs.has(root)) made.set(root, [...(made.get(root) ?? []), e]);
    else added.push(e);
  }
  const sideOf = new Map<HalfEdgeId, number>();
  before.walks.forEach((w, k) => w.forEach((h) => sideOf.set(h, k)));
  // The vertices and edges, standing first.
  const standing: VertexId[] = [];
  const at = new Map<VertexId, number>();
  for (const h of before.walks.flat()) {
    const v = (before.ends.get(h) as readonly [VertexId, VertexId])[0];
    if (!at.has(v)) at.set(v, standing.push(v) - 1);
  }
  const V: VertexId[] = [...standing];
  for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && !before.vertices.has(v)) at.set(v, V.push(v) - 1);
  const origin: number[] = [];
  const rows: number[] = [];
  const arena: HalfEdgeId[] = []; // per record half-edge
  const half = new Map<HalfEdgeId, number>();
  const put = (h: HalfEdgeId, set: number): number => {
    const e = rows.push(set) - 1;
    for (const s of [0, 1]) {
      const v = at.get(O[h ^ s]);
      if (v === undefined) return -1;
      origin.push(v);
      arena.push(h ^ s);
      half.set(h ^ s, 2 * e + s);
    }
    return e;
  };
  const outline: OutlineEdge[] = [];
  const done = new Set<number>();
  for (const h of before.walks.flat()) {
    const e = h >> 1;
    if (done.has(e)) continue;
    done.add(e);
    const [a, b] = before.ends.get(h) as readonly [VertexId, VertexId];
    const own = new Set([e, ...(made.get(e) ?? [])]);
    made.delete(e);
    const pieces: number[] = [];
    let v = a;
    while (own.size > 0) {
      const next = [...own].find((x) => O[2 * x] === v || O[2 * x + 1] === v);
      if (next === undefined) return null;
      own.delete(next);
      const g = O[2 * next] === v ? 2 * next : 2 * next + 1;
      pieces.push(put(g, -1));
      v = O[g ^ 1];
    }
    if (v !== b) return null;
    const side = (g: HalfEdgeId): number => sideOf.get(g) ?? -1;
    const sides = [side(h), side(h ^ 1)] as const;
    const beyond = sides[0] < 0 ? h : h ^ 1;
    outline.push({ edge: h, pieces, sides, far: sides[0] >= 0 && sides[1] >= 0 ? -1 : before.left.get(beyond) ?? -1 });
  }
  if (made.size > 0) return null; // an edge off the outline was split
  // The new edges sorted into lines, which their rows tell apart; a line stands where its earliest pair was drawn.
  const place = new Map(trace.drawn.map((e, i) => [e, i]));
  const nth = (e: number): number => {
    let x: number | undefined = e;
    while (x !== undefined && !place.has(x)) x = trace.splitFrom.get(x);
    if (x === undefined) throw new Error(`no line drew the pair ${e}`);
    return place.get(x) as number;
  };
  const lines = new Map<string, { readonly set: RoleRow[]; readonly edges: number[] }>();
  for (const e of added.slice().sort((x, y) => nth(x) - nth(y) || x - y)) {
    const set = rowsOn(p, 'edge', 2 * e).map((r) => rowKey(p, r));
    const text = set.map(rowText).join(';');
    if (!lines.has(text)) lines.set(text, { set, edges: [] });
    lines.get(text)?.edges.push(e);
  }
  const met = new Set<VertexId>([...standing, ...arena.map((h) => O[h])]);
  const rowSets: RoleRow[][] = [];
  for (const { set, edges } of lines.values()) {
    const touched = edges.flatMap((e) => [O[2 * e], O[2 * e + 1]]);
    if (touched.some((v) => met.has(v) && touched.indexOf(v) !== touched.lastIndexOf(v))) return null;
    for (const v of touched) met.add(v);
    const k = rowSets.push(set) - 1;
    for (const e of edges) if (put(2 * e, k) < 0) return null;
  }
  const inside = (h: number): boolean => {
    const q = outline.find((x) => x.pieces.includes(h >> 1));
    return q === undefined || q.sides[(h & 1) as 0 | 1] >= 0;
  };
  const next: number[] = [];
  for (let h = 0; h < arena.length; h++) {
    if (!inside(h)) next.push(-1);
    else {
      const g = half.get(nextAt(p, n, arena[h]));
      if (g === undefined) return null;
      next.push(g);
    }
  }
  // The parts: each face record of the level now on a side of the sources, its source by a standing side, else by a neighbour's.
  const faceAtHalf = new Map<number, FaceId>();
  const parts: FaceId[] = [];
  for (let f = 0; f < p.slots.face[n].top; f++) {
    if (!isFaceLive(p, n, f)) continue;
    const mine = faceWalk(p, n, f).flat().map((h) => half.get(h)).filter((h): h is number => h !== undefined && next[h] >= 0);
    if (mine.length === 0) continue;
    parts.push(f);
    for (const h of mine) faceAtHalf.set(h, f);
  }
  const sourceOf = new Map<FaceId, number>();
  for (const q of outline) for (const s of [0, 1] as const) if (q.sides[s] >= 0) for (const e of q.pieces) sourceOf.set(faceAtHalf.get(2 * e + s) as FaceId, q.sides[s]);
  for (let pass = 0; pass < parts.length; pass++) {
    for (let h = 0; h < next.length; h++) {
      if (rows[h >> 1] < 0) continue;
      const k = sourceOf.get(faceAtHalf.get(h) as FaceId);
      if (k !== undefined) sourceOf.set(faceAtHalf.get(h ^ 1) as FaceId, k);
    }
  }
  if (parts.some((f) => !sourceOf.has(f))) return null; // a line left the sources
  const faces: PlannedFace[] = parts.map((f) => {
    const source = sourceOf.get(f) as number;
    return { source, keeps: f === before.sources[source], outer: half.get(p.faces[n].outer[f]) as number, holes: faceHoles(p, n, f).map((h) => half.get(h) as number) };
  });
  const vertexRows: { vertex: number; row: RoleRow }[] = [];
  V.forEach((v, i) => {
    const had = i < standing.length ? before.rowsAt.get(v) ?? [] : [];
    for (const r of rowsOn(p, 'vertex', v)) if (rowKey(p, r).role !== 'shape' && !had.includes(rowText(rowKey(p, r)))) vertexRows.push({ vertex: i, row: rowKey(p, r) });
  });
  return {
    sources: before.sources,
    standing,
    x: V.map((v) => p.vertices.x[v]),
    y: V.map((v) => p.vertices.y[v]),
    split: V.slice(standing.length).map((v) => ((p.vertices.flags[v] & VERTEX_SPLIT) !== 0 ? 1 : 0)),
    vertexRows,
    origin,
    next,
    rows,
    rowSets,
    outline,
    faces,
  };
}

/**
 * Has the record a new edge of at most 26 cm between two new vertices, exactly one of them a landing (its split flag) and neither
 * a place where another line lands on the edge's own? A door makes one on rare inputs: a point outside the reach of the line's
 * point before it lands on an edge, and the placed landing is within that reach. Given the record's own points the insertion
 * would draw the two together, so the proof refuses it (checks/M0-a-07-notes.md N-s2-2).
 */
export function drawnTogether(r: SubdivisionRecord): boolean {
  const nS = r.standing.length;
  const keys = (e: number): string[] => (r.rows[e] < 0 ? [] : r.rowSets[r.rows[e]].map(rowText));
  for (let e = 0; e < r.rows.length; e++) {
    if (r.rows[e] < 0) continue;
    const ends = [r.origin[2 * e], r.origin[2 * e + 1]];
    if (ends.some((v) => v < nS) || Math.hypot(r.x[ends[0]] - r.x[ends[1]], r.y[ends[0]] - r.y[ends[1]]) > 26) continue;
    if (ends.filter((v) => r.split[v - nS] === 1).length !== 1) continue;
    const on = (v: number): boolean => r.split[v - nS] === 1
      && Array.from({ length: r.rows.length }, (_, g) => g).some((g) => g !== e && (r.origin[2 * g] === v || r.origin[2 * g + 1] === v) && keys(g).some((k) => keys(e).includes(k)));
    if (!ends.some(on)) return true;
  }
  return false;
}

// ---- the comparison --------------------------------------------------------------------------------------------------------

const hex = (h: ArrayLike<number>): string => Array.from(h, (w) => w.toString(16).padStart(8, '0')).join('');

const boxText = (l: number, kind: number, b: Box): string => `L${l} ${kind} ${b.minX},${b.minY},${b.maxX},${b.maxY}`;

/** The index's grid items as (level, kind, box), free of slots. */
export function indexPrint(p: Plat): string[] {
  const out: string[] = [];
  indexOf(p).levels.forEach((L, l) => {
    for (const e of L.dynamic.entries.values()) out.push(boxText(l, keyKind(e.key), e.box));
  });
  return out.sort();
}

/** The entries of `a` that `b` does not hold (as multisets). */
function beyond(a: readonly string[], b: readonly string[]): string[] {
  const n = new Map<string, number>();
  for (const s of b) n.set(s, (n.get(s) ?? 0) + 1);
  return a.filter((s) => {
    const k = n.get(s) ?? 0;
    n.set(s, k - 1);
    return k <= 0;
  });
}

/** The commit record without what a different path to one result may change (the work, the warnings, the changed faces, held apart), its faces by their keys. */
function recordPrint(p: Plat, r: CommitRecord): string {
  const pts = (vs: readonly VertexId[]): string => vs.map((v) => `${p.vertices.x[v]},${p.vertices.y[v]}`).join(' ');
  return JSON.stringify({
    ...r,
    work: 0,
    warnings: [],
    faces: r.faces.map((d) => ({ level: d.level, created: faceKeys(p, d.level, d.created).join(' '), removed: d.removed.length })),
    promoted: pts(r.promoted),
    moved: pts(r.moved),
    unflagged: pts(r.unflagged),
    demoted: [pts(r.demoted.vertices), r.demoted.edges.length],
  });
}

const faceKeys = (p: Plat, l: Level, fs: readonly FaceId[]): string[] => fs.map((f) => `L${l} ${keyPoints(p, l, f).map((q) => `${q.x},${q.y}`).join('>')}`);

/** Everything a batch left, as text. */
interface Left {
  readonly print: string;
  readonly digests: string[];
  readonly index: string[];
  readonly record: string;
  /** The commit record's changed faces. */
  readonly faces: string[];
  /** The journal's changed items that stood before the batch. */
  readonly changed: string[];
}

/** The journal's changed items that stood before the batch; with `homes`, each must name the static home it had then. */
function changedItems(o: Overlay, before: Before, homes: boolean): string[] {
  const out = new Set<string>();
  for (const c of openTx(o).journal.changed) {
    const id = itemId(c.item);
    const was = before.items.get(id);
    if (was === undefined || out.has(id)) continue;
    out.add(id);
    if (homes) expect(c.homeBefore, `the home of ${id} before the batch`).toBe(was.home);
  }
  return [...out].sort();
}

/** The rest of the journal, free of slots and of the order the lines were drawn in: the vertices, the edges written and split off, the Steiner count, the promoted vertices. */
function journalPrint(o: Overlay): string {
  const t = openTx(o);
  const p = t.plat;
  const at = (v: VertexId): string => `${p.vertices.x[v]},${p.vertices.y[v]}`;
  const O = p.halfEdges.origin;
  const C = chainJournal(t);
  const J = t.journal;
  // A split edge's pieces all, the one that keeps its pair with them: which one does depends on the order of the splits.
  const edges = [...new Set([...J.pairs, ...J.split.map((h) => h >> 1), ...C.newPairs])].map((e) => [at(O[2 * e]), at(O[2 * e + 1])].sort().join('-')).sort();
  return `vertices ${J.vertices.map(at).sort().join(' ')}\nedges ${edges.join(' ')}\nsteiner ${J.steiner} splits ${J.split.length === J.pairs.length}\npromoted ${C.promoted.map(at).sort().join(' ')}`;
}

/** The arena as a committed batch left it, every check of the whole arena run and the maintained digests held against the recomputed ones. */
function leftBy(p: Plat, c: Committed<unknown>, changed: string[], why: string): Left {
  expect(allProblems(p), why).toEqual([]);
  expect(checkIndexState(p), why).toEqual([]);
  const digests = LV.map((l) => hex(levelDigest(p, l)));
  expect(levelDigestBuilds(p), `${why}: the listener missed a commit`).toBe(1);
  expect(digests, `${why}: maintained against recomputed`).toEqual(LV.map((l) => hex(recomputeLevelDigest(p, l))));
  return { print: contentPrint(p), digests, index: indexPrint(p), record: c.record === null ? '' : recordPrint(p, c.record), faces: (c.record?.faces ?? []).flatMap((d) => faceKeys(p, d.level, d.changed)), changed };
}

/** What the door must charge: its new vertices, and the rings it walks — the sources', each distinct ring beyond a split edge (twice where no record stands), and every finer record's under those. */
export function chargesOf(p: Plat, level: Level, r: SubdivisionRecord): { points: number; rings: number } {
  let rings = 0;
  for (const f of r.sources) rings += faceWalk(p, level, f).length;
  const met = new Set<HalfEdgeId>();
  const far = new Set<FaceId>();
  for (const q of r.outline) {
    if (q.pieces.length < 2 || (q.sides[0] >= 0 && q.sides[1] >= 0)) continue;
    const h = q.sides[0] < 0 ? q.edge : q.edge ^ 1;
    if (q.far >= 0) far.add(q.far);
    if (met.has(h)) continue;
    for (const g of walkRing(p, level, h)) met.add(g);
    rings += q.far >= 0 ? 1 : 2;
  }
  let above = far;
  for (let l = level + 1; l <= 4; l++) {
    const lv = l as Level;
    const under = new Set<FaceId>();
    for (let f = 0; f < p.slots.face[lv].top; f++) {
      if (!isFaceLive(p, lv, f) || !above.has(p.faces[lv].parent[f])) continue;
      under.add(f);
      rings += faceWalk(p, lv, f).length;
    }
    above = under;
  }
  return { points: r.x.length - r.standing.length, rings };
}

/** The oracle's batch, and the same through the record; `kept` says whether the arena keeps the loaded result. */
export interface Outcome {
  readonly record: SubdivisionRecord;
  readonly loaded: SubdivisionLoaded;
}

/**
 * Runs `cut` (the doors) on `sources` in one batch of `level`, reads its record, puts the arena back, loads the record and
 * compares. Null where the oracle wrote nothing, something no record holds, or a record the proof must refuse (`drawnTogether`; the arena then as before). The arena keeps the
 * loaded result. A record read off a lawful result must be proved and loaded: a refusal here fails.
 */
export function sameAsOracle(p: Plat, level: Level, sources: readonly FaceId[], cut: (o: Overlay) => void, why: string): Outcome | null {
  const before = readBefore(p, level, sources);
  const image = takeSavepoint(p);
  attachLevelDigests(p);
  let trace: Trace | null = null;
  let changed: string[] = [];
  let drawn = '';
  const r = tx(p, spec(level), (o): KernelResult<null> => {
    cut(o);
    trace = traceOf(o);
    changed = changedItems(o, before, false);
    drawn = journalPrint(o);
    return { ok: true, value: null, warnings: [] };
  }, ENV);
  if (!r.ok || r.value.record === null || trace === null) {
    if (r.ok || p.version !== 0) restoreSavepoint(image);
    return null;
  }
  const record = recordOf(p, before, trace);
  if (record === null || drawnTogether(record)) {
    restoreSavepoint(image);
    if (record !== null) {
      const x = proveSubdivision(record);
      expect(x.ok ? 'proved' : x.detail, why).toContain('subdivision attract: ');
    }
    return null;
  }
  const want = leftBy(p, r.value, changed, `${why} (oracle)`);
  restoreSavepoint(image);

  // A load undone leaves the arena bit for bit; the charges are what the test counts, and a limit one lower refuses.
  attachLevelDigests(p);
  const due = chargesOf(p, level, record);
  const total = due.points + due.rings;
  const stood = bits(p);
  const content = contentPrint(p);
  const undone = tx(p, spec(level), (o): KernelResult<null> => {
    const x = loadSubdivision(o, record);
    expect(x.ok ? '' : `${x.code} ${x.detail}`, why).toBe('');
    const counts = openTx(o).work.counts;
    expect([counts.get('insert.points') ?? 0, counts.get('tx.facesWalked') ?? 0, openTx(o).work.total], `${why}: the work charged`).toEqual([due.points, due.rings, total]);
    return err('E_SCOPE', 'undone by the test');
  }, ENV);
  expect(undone.ok).toBe(false);
  expect(bits(p) === stood, `${why}: undone, the arena is not bit for bit as it was`).toBe(true);
  const short = tx(p, spec(level, { workLimit: total - 1 }), (o) => {
    const x = loadSubdivision(o, record);
    expect(x.ok ? 'ok' : x.code, `${why}: one operation short`).toBe('E_WORK_LIMIT');
    expect(contentPrint(p) === content, `${why}: refused for its work, the door wrote`).toBe(true);
    return x;
  }, ENV);
  expect(short.ok ? 'ok' : short.code, why).toBe('E_WORK_LIMIT');
  expect(bits(p) === stood, `${why}: a refused load wrote`).toBe(true);
  let got: string[] = [];
  const l = tx(p, spec(level, { workLimit: total }), (o) => {
    const x = loadSubdivision(o, record);
    got = changedItems(o, before, true);
    expect(x.ok ? journalPrint(o) : '', `${why}: the journal`).toBe(drawn);
    return x;
  }, ENV);
  expect(l.ok ? '' : `${l.code} ${l.detail}`, why).toBe('');
  if (!l.ok) return null;
  const have = leftBy(p, l.value, got, `${why} (loaded)`);
  expect(have.print === want.print ? '' : firstDifference(have.print, want.print), `${why}: the content print`).toBe('');
  expect(have.digests, `${why}: the level digests`).toEqual(want.digests);
  expect(have.record, `${why}: the commit record`).toBe(want.record);
  // The journal and the index: an item the doors list is listed, or reads on its level's route as it did before the batch (one a
  // route they tried and undid had touched); nothing the doors do not list is; and the grid holds the listed items as they are.
  const idle = beyond(want.changed, have.changed);
  const unlisted = idle.filter((id) => {
    const [kind, level, slot] = id.split('/').map(Number);
    return itemText(p, { kind: kind as ItemRef['kind'], level: level as Level, slot }) !== before.items.get(id)?.text;
  });
  expect(unlisted, `${why}: changed items the journal does not list`).toEqual([]);
  expect(beyond(have.changed, want.changed), `${why}: the journal's changed items beyond the doors'`).toEqual([]);
  expect(beyond(have.faces, want.faces), `${why}: the commit record's changed faces beyond the doors'`).toEqual([]);
  expect(beyond(have.index, want.index), `${why}: the index items beyond the doors'`).toEqual([]);
  const packed = LV.flatMap((l) => levelItems(p, l)).filter((x) => homeOf(p, x) !== -1).map((x) => boxText(x.level, x.kind, itemBox(p, x)));
  expect(beyond(beyond(want.index, have.index), packed), `${why}: the grid items of the doors that the load has neither there nor in the static index`).toEqual([]);
  return { record, loaded: l.value.value as SubdivisionLoaded };
}

/** The insertion's own marks in the arena (§2.2 rule 3's `shape` rows): how many. */
export function marksIn(p: Plat): number {
  let n = 0;
  for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v)) n += rowsOn(p, 'vertex', v).filter((r) => rowKey(p, r).role === 'shape').length;
  return n;
}

/** The record of what the doors draw in one batch, the batch rejected (the arena as before); null where they drew nothing a record holds. */
export function doorsRecord(p: Plat, level: Level, sources: readonly FaceId[], cut: (o: Overlay) => void, read: () => void = () => {}): SubdivisionRecord | null {
  const before = readBefore(p, level, sources);
  const out: { record: SubdivisionRecord | null } = { record: null };
  tx(p, spec(level), (o): KernelResult<null> => {
    cut(o);
    if (openTx(o).journal.vertices.length + chainJournal(openTx(o)).newPairs.length > 0) out.record = recordOf(p, before, traceOf(o));
    read();
    return err('E_SCOPE', 'read and undone by the test');
  }, ENV);
  return out.record;
}

/**
 * The same for a long run in one arena: the doors' batch is read and rejected, the record loaded and kept. No image is taken,
 * so one attached digest state follows every load. With `compare` the content prints are held against each other. False where
 * the doors gave no record.
 */
export function loadAfterDoors(p: Plat, level: Level, sources: readonly FaceId[], cut: (o: Overlay) => void, why: string, compare: boolean): boolean {
  let print = '';
  const planned = doorsRecord(p, level, sources, cut, () => {
    if (compare) print = contentPrint(p);
  });
  if (planned === null || drawnTogether(planned)) return false;
  const l = tx(p, spec(level), (o) => loadSubdivision(o, planned), ENV);
  expect(l.ok ? '' : `${l.code} ${l.detail}`, why).toBe('');
  if (compare) expect(contentPrint(p) === print ? '' : firstDifference(contentPrint(p), print), `${why}: the content print`).toBe('');
  return true;
}

function firstDifference(a: string, b: string): string {
  const x = a.split('\n');
  const y = new Set(b.split('\n'));
  const z = new Set(x);
  return `loaded only: ${x.filter((s) => !y.has(s)).slice(0, 4).join(' ## ')} — oracle only: ${[...y].filter((s) => !z.has(s)).slice(0, 4).join(' ## ')} (${x.length} lines against ${b.split('\n').length})`;
}
