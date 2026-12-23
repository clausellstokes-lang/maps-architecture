// The kernel's per-level route digests (§6.2 *Geometry is hashed once, by the kernel, per level*; §3.3 *The commit
// record*; M0-d-04). Each arena keeps one digest per level n over its level-n route — vertices, roles, face owners and
// kinds of level ≤ n in canonical order, never arena slots — maintained along each commit record's dirty set and
// finalised when read; `recomputeLevelDigest` is the same digest computed from nothing (the CI oracle's half).
// Readings (C-0194):
//
// * **Items.** A level-n digest is a function of two kinds of item, each hashed once on its own level's route:
//   - a *face item* per live face record of level m ≤ n: its kind, its owner's address id, and its rings at level m —
//     the lattice points of the vertices of level ≤ m along its level-m walk (finer vertices skipped), the outer ring
//     from its lowest-then-leftmost vertex (a vertex visited twice: the smaller successor, then the rest of the ring),
//     the holes rotated alike and sorted;
//   - a *chain item* per (role, entity, ordinal) key and row level ℓ ≤ n: the role, the entity's address id, the
//     ordinal and ℓ, and the key's level-ℓ geometry — for an edge role its pieces, the runs of its edges between
//     vertices of level ≤ ℓ (or where the chain branches or ends), each as its two end points, the lower (y, x) first;
//     for a vertex role its vertices' points.
//   A record that is its parent's own child (§2.2 rule 2: the one level-m record inside its parent, of the parent's
//   kind and owner) stays out of the level-m tree: it is the coarser face read at level m, materialised only because a
//   finer record needed a parent — by a finer batch as often as not (C-0177 (9)) — and what it would add is in its
//   neighbours' rings and the chain items already. So a finer level's derivation, which adds finer vertices (skipped
//   by every coarser reading), finer rows (in a finer chain item), finer records and coarser own children, never
//   changes a coarser level's digest (§3.3's canonical-key property); a promotion or demotion moves a vertex or edge
//   between the levels' readings, and a reversal restores them exactly.
// * **Trees.** Per level m, the face items and the chain items each fill a fixed tree of DIGEST_BUCKETS buckets (an
//   item's bucket is a hash of its sort key); a bucket's digest is H128 over its items' hashes in sort-key order, a
//   tree's root H128 over its buckets. `levelDigest(p, n)` = H128(tag, layer, part, n, the face and chain roots of
//   levels 0 … n). A pure function of the items, whichever order they were maintained in.
// * **Maintenance.** `updateLevelDigests` (TxEnv.onCommit's kernel half) re-hashes, at each commit, the items the
//   commit touched: the dirty faces and the coarser records a finer batch materialised above them (the record lists
//   the batch's level and finer ones), the faces and chains registered on the pairs and vertices those faces gained or
//   lost, on the promoted, demoted, unflagged and moved vertices and the demoted edges, and every key the record names,
//   then the own-child standing of their parents' children; the bucket of an item whose hash changed is marked and
//   re-hashed when a digest is read. O(touched), never a walk of the arena. A state that missed a commit (no listener
//   ran) is rebuilt when next read, and counted (`levelDigestBuilds`).
// * **Slots inside, never in a digest (C-0554).** The state's tables are arrays by slot, a key is found by its numbers, and
//   the update's sets are marks on slots: no text is built and no Set or Map filled per item. A slot is where an item is
//   kept, not what it is: a batch may free a slot and take it again, so an entry the update meets is always read
//   afresh, and only the hash of what was read says whether the item changed.
// * **The state's key (N-56 (5), C-0299, C-0305).** A state is keyed on the arena's (restore generation, version), never
//   the version alone: `restoreSavepoint` across committed batches sets the version back and bumps the generation, so
//   a state that saw the rolled-back commits is foreign to the restored arena — its listener skips every later commit
//   and the next read rebuilds it, whatever the version has come back to. (generation, version) names one arena state
//   between batches only: an open batch writes the arena in place and has moved neither yet. So every door that keeps a
//   state or serves a kept one — `attachLevelDigests`, `levelDigest`, `levelDigests` and the view it gives — refuses, by a
//   plain throw in every build, while a batch is open on the arena (the index's batch log is open): a state built there
//   would hold the half-made content under the version a refused batch leaves standing, and a kept one tells the content
//   before the batch as if it were the present one (Q227). The listener runs after the commit closed the log. A fresh
//   reading (`recomputeLevelDigest`, `freshLevelDigests`) keeps nothing and is lawful at any time.
// * **Doubles.** None enters: every value is an integer lane (lattice coordinates, kinds, levels, ordinals) or UTF-8.
import {
  faceWalk,
  idOf,
  isFaceLive,
  isHalfEdgeLive,
  isRoleRowLive,
  isVertexLive,
  LEVELS,
  outgoing,
  roleIdOf,
  roleInfo,
  rowElement,
  rowsOfKey,
  rowsOn,
  handleOf,
  facesOfOwner,
  compareKeys,
  type FaceId,
  type Plat,
  type VertexId,
} from '../arena/index.js';
import { fmix32, H32, LaneWriter, type Hash128 } from '../hash/index.js';
import { layerCode } from '../rng/index.js';
import { restoreGeneration, type CommitRecord, type DirtySet } from '../tx/index.js';
import type { ChainRef, EdgeSetRef, FaceRef, Handle, Id, Level, VertexRef } from '../types/index.js';

/** The buckets of each per-level item tree. */
export const DIGEST_BUCKETS = 64;

// Lane tags (four ASCII bytes each), so no two kinds of hashed stream can be read as each other.
const TAG_FACE = 0x45434146; // 'FACE'
const TAG_CHAIN = 0x4e494843; // 'CHIN'
const TAG_BUCKET = 0x544b4342; // 'BCKT'
const TAG_TREE = 0x45455254; // 'TREE'
const TAG_LEVEL = 0x4c56454c; // 'LEVL'
const TAG_FACEREF = 0x46524346; // 'FCRF'
const TAG_CHAINREF = 0x46524843; // 'CHRF'
const FACES = 0;
const CHAINS = 1;
const EDGE_ROLE = 0;
const VERTEX_ROLE = 1;

function check(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(`digest: ${message}`);
}

/** What reads an arena's pairs and vertices: a face record's item, or a chain key's items (every level's together). */
type Reader = FaceEntry | KeyEntry;

/** A hashed item in its tree's bucket: `at` is its place there, −1 while it is out of the tree. */
interface Placed {
  hash: Hash128;
  bucket: number;
  at: number;
}

/** The face item of one record slot: its hash, sort key [y0, x0, y1, x1], owner, and what it was read from. */
interface FaceEntry extends Placed {
  readonly reader: typeof FACES;
  readonly level: Level;
  readonly slot: FaceId;
  /** False until the first reading, and once the slot is no longer live (the entry is then dropped). */
  live: boolean;
  rank: readonly number[];
  /** The owner's handle (−1: none). */
  owner: Handle;
  pairs: readonly number[];
  vertices: readonly VertexId[];
  /** The parent record's slot one level coarser (−1 at L0, or none), and the entry's place in that parent's child list. */
  parent: number;
  prevKid: FaceEntry | null;
  nextKid: FaceEntry | null;
  /** The serials of the last update that met the entry, and that read it. */
  met: number;
  read: number;
}

/** One level's chain item of a key. */
interface ChainItem extends Placed {
  readonly key: KeyEntry;
}

/** A (role, ordinal, entity) key: its chain item per row level (null: no row there) and what they were read from. */
interface KeyEntry {
  readonly reader: typeof CHAINS;
  readonly role: number;
  readonly ordinal: number;
  readonly entity: Id;
  readonly handle: Handle;
  /** The role's rank (the sort key's first part), and the key's share of the bucket hash. */
  readonly rank: number;
  readonly spread: number;
  readonly items: (ChainItem | null)[];
  pairs: readonly number[];
  vertices: readonly VertexId[];
  met: number;
  read: number;
}

/** One per-level tree: its buckets and their cached digests (null: to re-hash). */
interface Tree<T extends Placed> {
  readonly buckets: T[][];
  readonly digests: (Hash128 | null)[];
  root: Hash128 | null;
}

/** The maintained state of one arena (kept beside it: no Map is reachable from a Plat, §13.1). */
interface State {
  /** The arena's restore generation and version this state is current with (the key, C-0305). */
  readonly generation: number;
  version: number;
  readonly faceTrees: Tree<FaceEntry>[];
  readonly chainTrees: Tree<ChainItem>[];
  /** Per level: face slot → entry. */
  readonly faceAt: (FaceEntry | null)[][];
  /** Per level m ≥ 1: parent slot (level m − 1) → the first of its level-m child records (`nextKid` goes on). */
  readonly kids: (FaceEntry | null)[][];
  /** Pair → the entries read from it; vertex → likewise. Each entry once. */
  readonly pairReg: (Reader[] | null)[];
  readonly vertexReg: (Reader[] | null)[];
  /** `keyCode` → the key's entry; entity → its keys' entries. */
  readonly keyAt: Map<number, KeyEntry>;
  readonly keysOf: Map<Id, KeyEntry[]>;
  /** Handle → its address id, read once (a committed arena's handle never names another id). */
  readonly ids: (Id | undefined)[];
  /** The entities whose face or chain items the last update changed, and that update's generation and version. */
  changed: { generation: number; version: number; entities: Id[] };
  /** Diagnostics: full builds of this state (1 after attaching; more only when an update was missed). */
  builds: number;
}

const STATES = new WeakMap<Plat, State>();

const NO_HASH: Hash128 = [0, 0, 0, 0];
const NONE: readonly number[] = [];

function emptyTree<T extends Placed>(): Tree<T> {
  const buckets: T[][] = [];
  const digests: (Hash128 | null)[] = [];
  for (let b = 0; b < DIGEST_BUCKETS; b++) {
    buckets.push([]);
    digests.push(null);
  }
  return { buckets, digests, root: null };
}

function emptyState(generation: number, version: number): State {
  const st: State = {
    generation,
    version,
    faceTrees: [],
    chainTrees: [],
    faceAt: [],
    kids: [],
    pairReg: [],
    vertexReg: [],
    keyAt: new Map(),
    keysOf: new Map(),
    ids: [],
    changed: { generation, version, entities: [] },
    builds: 0,
  };
  for (let m = 0; m < 5; m++) {
    st.faceTrees.push(emptyTree());
    st.chainTrees.push(emptyTree());
    st.faceAt.push([]);
    st.kids.push([]);
  }
  return st;
}

function extend<T>(a: (T | null)[], n: number): void {
  while (a.length < n) a.push(null);
}

/** Lengthens the state's slot tables to the arena's high-water marks (slots are dense, so each table is an array). */
function fit(p: Plat, st: State): void {
  extend(st.pairReg, p.slots.pair.top);
  extend(st.vertexReg, p.slots.vertex.top);
  for (const m of LEVELS) {
    extend(st.faceAt[m], p.slots.face[m].top);
    if (m < 4) extend(st.kids[m + 1], p.slots.face[m].top);
  }
}

/** The address id of handle h. */
function idAt(p: Plat, st: State, h: Handle): Id {
  return (st.ids[h] ??= idOf(p, h));
}

const W = new LaneWriter();

// ---- slot marks -----------------------------------------------------------------------------------------------------

/**
 * Marks on slot numbers: `at[k] === serial` says slot k is marked under that serial. A new serial clears every mark at
 * once, so a set of slots costs one array store per member and nothing to empty. The marks are scratch, like `W`: they
 * mean something only between an `open` and the end of the reading or update that called it.
 */
interface Marks {
  at: Int32Array;
  serial: number;
}

function marks(): Marks {
  return { at: new Int32Array(256), serial: 0 };
}

/** `count` serials no slot below `top` is marked with; returns the first (the marks' last serial is the last of them). */
function open(m: Marks, top: number, count: number): number {
  if (m.at.length < top) {
    let n = m.at.length;
    while (n < top) n += n;
    m.at = new Int32Array(n);
    m.serial = 0;
  }
  if (m.serial > 0x7fffffff - count) {
    m.at.fill(0);
    m.serial = 0;
  }
  m.serial += count;
  return m.serial - count + 1;
}

const PAIR_DIFF = marks();
const VERTEX_DIFF = marks();
const PAIR_TOUCHED = marks();
const VERTEX_TOUCHED = marks();
const KEY_PAIRS = marks();
const KEY_VERTICES = marks();
const PARENTS = [marks(), marks(), marks(), marks(), marks()];
const OWNERS = marks();
let DEGREE = new Int32Array(256);

/** The slots one update touched: each once, in the order met. */
interface Touched {
  readonly marks: Marks;
  readonly serial: number;
  readonly list: number[];
}

function touched(m: Marks, top: number): Touched {
  return { marks: m, serial: open(m, top, 1), list: [] };
}

function touch(t: Touched, k: number): void {
  if (t.marks.at[k] === t.serial) return;
  t.marks.at[k] = t.serial;
  t.list.push(k);
}

// ---- items ----------------------------------------------------------------------------------------------------------

/** Vertex a against vertex b by lattice position, y then x (0: the same point). */
function cmpVertices(Y: Int32Array, X: Int32Array, a: VertexId, b: VertexId): number {
  if (Y[a] !== Y[b]) return Y[a] < Y[b] ? -1 : 1;
  if (X[a] !== X[b]) return X[a] < X[b] ? -1 : 1;
  return 0;
}

/** Where a ring starts: at its lowest-then-leftmost vertex, ties broken by the rest of the ring. */
function ringStart(Y: Int32Array, X: Int32Array, ring: readonly VertexId[]): number {
  const n = ring.length;
  let best = 0;
  for (let i = 1; i < n; i++) {
    const c = cmpVertices(Y, X, ring[i], ring[best]);
    if (c < 0) best = i;
    else if (c === 0) {
      // The same point visited twice: the rotation that reads smaller from there on (its successor first).
      for (let k = 1; k < n; k++) {
        const d = cmpVertices(Y, X, ring[(i + k) % n], ring[(best + k) % n]);
        if (d !== 0) {
          if (d < 0) best = i;
          break;
        }
      }
    }
  }
  return best;
}

/** The ring's vertices from its start (`ringStart`) on. */
function canonicalRing(Y: Int32Array, X: Int32Array, ring: readonly VertexId[]): VertexId[] {
  const best = ringStart(Y, X, ring);
  return best === 0 ? ring.slice() : [...ring.slice(best), ...ring.slice(0, best)];
}

function cmpRings(Y: Int32Array, X: Int32Array, a: readonly VertexId[], b: readonly VertexId[]): number {
  const n = a.length < b.length ? a.length : b.length;
  for (let i = 0; i < n; i++) {
    const c = cmpVertices(Y, X, a[i], b[i]);
    if (c !== 0) return c;
  }
  return a.length === b.length ? 0 : a.length < b.length ? -1 : 1;
}

function writeRing(w: LaneWriter, Y: Int32Array, X: Int32Array, ring: readonly VertexId[]): void {
  w.u32(ring.length);
  for (const v of ring) w.i32(X[v]).i32(Y[v]);
}

function faceBucket(key: readonly number[]): number {
  let h = 0;
  for (const v of key) h = fmix32((h ^ (v >>> 0)) >>> 0);
  return h & (DIGEST_BUCKETS - 1);
}

/** What a face item is read as (§6.2; the module comment's *Items*). */
interface FaceReading {
  readonly hash: Hash128;
  readonly rank: readonly number[];
  readonly owner: Handle;
  readonly pairs: readonly number[];
  readonly vertices: readonly VertexId[];
  readonly parent: number;
}

/** The face item of live face `f` of level `m`. */
function readFace(p: Plat, st: State, m: Level, f: FaceId): FaceReading {
  const O = p.halfEdges.origin;
  const lv = p.vertices.level;
  const X = p.vertices.x;
  const Y = p.vertices.y;
  const pairs: number[] = [];
  const vertices: VertexId[] = [];
  const read: VertexId[][] = [];
  for (const ring of faceWalk(p, m, f)) {
    const own: VertexId[] = [];
    for (const h of ring) {
      const v = O[h];
      pairs.push(h >> 1);
      vertices.push(v);
      if (lv[v] <= m) own.push(v);
    }
    read.push(canonicalRing(Y, X, own));
  }
  const outer = read[0];
  const holes = read.slice(1);
  if (holes.length > 1) holes.sort((a, b) => cmpRings(Y, X, a, b));
  const owner = p.faces[m].owner[f];
  W.reset().u32(TAG_FACE).u32(m).u32(p.faces[m].kind[f]);
  if (owner < 0) W.u32(0);
  else W.u32(1).utf8(idAt(p, st, owner));
  W.u32(read.length);
  writeRing(W, Y, X, outer);
  for (const h of holes) writeRing(W, Y, X, h);
  const n = outer.length;
  const b = n > 1 ? outer[1] : outer[0];
  const rank = n === 0 ? [0, 0, 0, 0] : [Y[outer[0]], X[outer[0]], Y[b], X[b]];
  return { hash: W.digest(), rank, owner: owner < 0 ? -1 : owner, pairs, vertices, parent: m === 0 ? -1 : p.faces[m].parent[f] };
}

/**
 * The hash of key `k`'s chain item at row level ℓ, read from the elements of its rows of that level; the pairs and
 * vertices read are added to `pairs` and `vertices`. Edge roles: the pieces of its edges between vertices of level ≤ ℓ,
 * branch points and ends; vertex roles: the points.
 */
function readChain(p: Plat, k: KeyEntry, level: Level, elements: readonly number[], pairs: number[], vertices: VertexId[]): Hash128 {
  const info = roleInfo(k.role);
  const X = p.vertices.x;
  const Y = p.vertices.y;
  /** The parts, `width` words each: a vertex role's [y, x], an edge role's [ay, ax, by, bx]. */
  const words: number[] = [];
  const width = info.kind === 'vertex' ? 2 : 4;
  if (info.kind === 'vertex') {
    for (const v of elements) {
      vertices.push(v);
      words.push(Y[v], X[v]);
    }
  } else {
    const O = p.halfEdges.origin;
    const next = p.halfEdges.next;
    const lv = p.vertices.level;
    const member = open(KEY_PAIRS, p.slots.pair.top, 2);
    const seen = member + 1;
    const own = open(KEY_VERTICES, p.slots.vertex.top, 1);
    const E = KEY_PAIRS.at;
    const V = KEY_VERTICES.at;
    if (DEGREE.length < V.length) DEGREE = new Int32Array(V.length);
    // The key's degree at each vertex (its own edges only).
    let edges = 0;
    for (const e of elements) {
      if (E[e] === member) continue;
      E[e] = member;
      edges++;
      pairs.push(e);
      for (let h = 2 * e; h < 2 * e + 2; h++) {
        const v = O[h];
        vertices.push(v);
        if (V[v] === own) DEGREE[v]++;
        else {
          V[v] = own;
          DEGREE[v] = 1;
        }
      }
    }
    const breaks = (v: VertexId): boolean => lv[v] <= level || DEGREE[v] !== 2;
    for (const e0 of elements) {
      if (E[e0] === seen) continue;
      E[e0] = seen;
      let a = O[2 * e0];
      let b = O[2 * e0 + 1];
      if (!breaks(a) || !breaks(b)) {
        // The lowest-then-leftmost vertex of the run, for a closed one.
        let lo = cmpVertices(Y, X, b, a) < 0 ? b : a;
        // Walks away from e0 through `start` until a breaking vertex.
        const walk = (start: VertexId): VertexId => {
          let w = start;
          let e = e0;
          let guard = 0;
          while (!breaks(w)) {
            // The key's other edge at the pass-through vertex w, arriving by pair e.
            let on = -1;
            const first = p.vertices.out[w];
            let g = first;
            let turns = 0;
            do {
              if (g >> 1 !== e && (E[g >> 1] === member || E[g >> 1] === seen)) {
                on = g >> 1;
                break;
              }
              g = next[g ^ 1];
              check(++turns <= O.length, `the rotation at vertex ${w} does not close`);
            } while (g !== first);
            if (on === -1 || E[on] === seen) break;
            E[on] = seen;
            w = O[2 * on] === w ? O[2 * on + 1] : O[2 * on];
            if (cmpVertices(Y, X, w, lo) < 0) lo = w;
            e = on;
            check(++guard <= edges, `the chain ${info.name}/${k.entity} does not end`);
          }
          return w;
        };
        a = walk(a);
        b = walk(b);
        if (!breaks(a) && !breaks(b)) {
          // A closed run with no vertex of its level: read from its lowest-then-leftmost point, both ends there.
          a = lo;
          b = lo;
        }
      }
      if (cmpVertices(Y, X, b, a) < 0) words.push(Y[b], X[b], Y[a], X[a]);
      else words.push(Y[a], X[a], Y[b], X[b]);
    }
  }
  const count = words.length / width;
  const order: number[] = [];
  for (let i = 0; i < count; i++) order.push(i * width);
  if (count > 1) {
    order.sort((u, v) => {
      for (let i = 0; i < width; i++) if (words[u + i] !== words[v + i]) return words[u + i] < words[v + i] ? -1 : 1;
      return 0;
    });
  }
  W.reset().u32(TAG_CHAIN).utf8(info.name).utf8(k.entity).u32(k.ordinal).u32(level).u32(info.kind === 'vertex' ? VERTEX_ROLE : EDGE_ROLE).u32(count);
  // [y, x] or [ay, ax, by, bx]: written x then y per point.
  for (const at of order) for (let i = at; i < at + width; i += 2) W.i32(words[i + 1]).i32(words[i]);
  return W.digest();
}

function cmpFaceItems(a: FaceEntry, b: FaceEntry): number {
  for (let i = 0; i < 4; i++) if (a.rank[i] !== b.rank[i]) return a.rank[i] < b.rank[i] ? -1 : 1;
  return 0;
}

/** Two chain items of one level's tree: by role rank, entity, ordinal. */
function cmpChainItems(a: ChainItem, b: ChainItem): number {
  const x = a.key;
  const y = b.key;
  if (x.rank !== y.rank) return x.rank < y.rank ? -1 : 1;
  const e = compareKeys(x.entity, y.entity);
  if (e !== 0) return e;
  return x.ordinal === y.ordinal ? 0 : x.ordinal < y.ordinal ? -1 : 1;
}

/**
 * Face items in sort-key order. §3.3's face key is total over live level-m faces (one directed level-m route edge
 * bounds one face), so two face items with one key are a degenerate face (an outer ring with no vertex of level ≤ m
 * reads [0, 0, 0, 0]) and are refused rather than left in the order they were met, which would make the digest depend on
 * history (N-6). Chain items never tie: their keys are unique per level and the role ranks are distinct.
 */
function sortFaces(level: number, items: FaceEntry[]): FaceEntry[] {
  items.sort(cmpFaceItems);
  for (let i = 1; i < items.length; i++) check(cmpFaceItems(items[i - 1], items[i]) !== 0, `two L${level} face items share the sort key ${items[i].rank.join(',')} (§3.3: the key is total; a degenerate face)`);
  return items;
}

// ---- trees ----------------------------------------------------------------------------------------------------------

function treeRoot<T extends Placed>(tree: Tree<T>, kind: number, level: number, sorted: (items: T[]) => T[]): Hash128 {
  if (tree.root !== null) return tree.root;
  for (let b = 0; b < DIGEST_BUCKETS; b++) {
    if (tree.digests[b] !== null) continue;
    const items = sorted(tree.buckets[b].slice());
    W.reset().u32(TAG_BUCKET).u32(items.length);
    for (const it of items) for (const w of it.hash) W.u32(w);
    tree.digests[b] = W.digest();
  }
  W.reset().u32(TAG_TREE).u32(kind).u32(level);
  for (const d of tree.digests) for (const w of d as Hash128) W.u32(w);
  tree.root = W.digest();
  return tree.root;
}

function plant<T extends Placed>(tree: Tree<T>, it: T): void {
  it.at = tree.buckets[it.bucket].push(it) - 1;
  tree.digests[it.bucket] = null;
  tree.root = null;
}

function uproot<T extends Placed>(tree: Tree<T>, it: T): void {
  if (it.at < 0) return;
  const bucket = tree.buckets[it.bucket];
  const last = bucket.pop() as T;
  if (last !== it) {
    bucket[it.at] = last;
    last.at = it.at;
  }
  it.at = -1;
  tree.digests[it.bucket] = null;
  tree.root = null;
}

function sameHash(a: Hash128, b: Hash128): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
}

// ---- the reverse registration ---------------------------------------------------------------------------------------

/**
 * Moves `reader`'s registration from the slots it was read from to those it is read from now: only a slot it gained or
 * lost is written, and each such slot is touched when the caller asks. A slot named twice counts once.
 */
function register(reg: (Reader[] | null)[], m: Marks, top: number, reader: Reader, old: readonly number[], now: readonly number[], into: Touched | null): void {
  const was = open(m, top, 2);
  const is = was + 1;
  const at = m.at;
  for (const k of old) at[k] = was;
  for (const k of now) {
    const c = at[k];
    if (c === is) continue;
    at[k] = is;
    if (c === was) continue;
    const readers = reg[k];
    if (readers === null) reg[k] = [reader];
    else readers.push(reader);
    if (into !== null) touch(into, k);
  }
  for (const k of old) {
    if (at[k] !== was) continue;
    at[k] = is;
    const readers = reg[k] as Reader[];
    const last = readers.pop() as Reader;
    if (last !== reader) readers[readers.indexOf(reader)] = last;
    else if (readers.length === 0) reg[k] = null;
    if (into !== null) touch(into, k);
  }
}

/** One maintenance step's scratch: what it met (each entry once, by its serial) and touched. */
interface Step {
  readonly serial: number;
  readonly faces: FaceEntry[];
  readonly keys: KeyEntry[];
  readonly pairs: Touched;
  readonly vertices: Touched;
  /** Per level: the parent slots (one level coarser) whose children's own-child standing may have changed. */
  readonly parents: Touched[];
  /** The handles of the entities with a changed item. */
  readonly changed: Touched;
}

let STEPS = 0;

function step(p: Plat, st: State): Step {
  fit(p, st);
  return {
    serial: ++STEPS,
    faces: [],
    keys: [],
    pairs: touched(PAIR_TOUCHED, p.slots.pair.top),
    vertices: touched(VERTEX_TOUCHED, p.slots.vertex.top),
    parents: LEVELS.map((m) => touched(PARENTS[m], m === 0 ? 0 : p.slots.face[m - 1].top)),
    changed: touched(OWNERS, p.handles.count),
  };
}

/** The entry of level m's slot f, met by the step (a new one when the state holds none: read later, or dropped). */
function meetFace(st: State, s: Step, m: Level, f: FaceId): FaceEntry {
  let e = st.faceAt[m][f];
  if (e === null) {
    e = {
      reader: FACES, level: m, slot: f, live: false, hash: NO_HASH, bucket: 0, at: -1, rank: NONE, owner: -1, pairs: NONE, vertices: NONE,
      parent: -1, prevKid: null, nextKid: null, met: 0, read: 0,
    };
    st.faceAt[m][f] = e;
  }
  if (e.met !== s.serial) {
    e.met = s.serial;
    s.faces.push(e);
  }
  return e;
}

/** A key as one number: handle ‖ role ‖ ordinal (an ordinal is a u16, a role id below 2¹⁵: exact up to 2²² handles). */
function keyCode(role: number, ordinal: number, h: Handle): number {
  check(h < 0x400000, `entity handle ${h} is above the digest's key range`);
  return h * 0x80000000 + role * 0x10000 + ordinal;
}

/** The entry of key (role, ordinal, handle h), met by the step (a new one when the state holds none). */
function meetKey(p: Plat, st: State, s: Step, role: number, ordinal: number, h: Handle): KeyEntry {
  const code = keyCode(role, ordinal, h);
  let k = st.keyAt.get(code);
  if (k === undefined) {
    const entity = idAt(p, st, h);
    k = {
      reader: CHAINS, role, ordinal, entity, handle: h, rank: roleInfo(role).rank,
      spread: H32(entity) ^ Math.imul(role + 1, 0x9e3779b1) ^ Math.imul(ordinal + 1, 0x85ebca6b),
      items: [null, null, null, null, null], pairs: NONE, vertices: NONE, met: 0, read: 0,
    };
    st.keyAt.set(code, k);
    const keys = st.keysOf.get(entity);
    if (keys === undefined) st.keysOf.set(entity, [k]);
    else keys.push(k);
  }
  if (k.met !== s.serial) {
    k.met = s.serial;
    s.keys.push(k);
  }
  return k;
}

/** Meets the key of row r, which sits on a slot read by `readers`: those are met already, so a key among them is not sought. */
function meetRow(p: Plat, st: State, s: Step, r: number, readers: Reader[] | null): void {
  const role = p.roles.kind[r];
  const ordinal = p.roles.ordinal[r];
  const h = p.roles.entity[r];
  if (readers !== null) for (const x of readers) if (x.reader === CHAINS && x.handle === h && x.role === role && x.ordinal === ordinal) return;
  meetKey(p, st, s, role, ordinal, h);
}

function meetReaders(s: Step, readers: Reader[] | null): void {
  if (readers === null) return;
  for (const x of readers) {
    if (x.met === s.serial) continue;
    x.met = s.serial;
    if (x.reader === FACES) s.faces.push(x);
    else s.keys.push(x);
  }
}

/** Takes e out of its parent's child list. */
function unlinkKid(st: State, e: FaceEntry): void {
  if (e.parent < 0) return;
  if (e.prevKid !== null) e.prevKid.nextKid = e.nextKid;
  else st.kids[e.level][e.parent] = e.nextKid;
  if (e.nextKid !== null) e.nextKid.prevKid = e.prevKid;
  e.prevKid = null;
  e.nextKid = null;
}

function linkKid(st: State, e: FaceEntry): void {
  if (e.parent < 0) return;
  const head = st.kids[e.level][e.parent];
  e.nextKid = head;
  if (head !== null) head.prevKid = e;
  st.kids[e.level][e.parent] = e;
}

/**
 * Reads the item of a met face entry again (removed when its slot is no longer live): its registration, its place among
 * its parent's children and, when its hash changed, its place in the tree — which `placeFace` gives it back. With `diff`,
 * touches every pair and vertex it gained or lost.
 */
function refreshFace(p: Plat, st: State, s: Step, e: FaceEntry, diff: boolean): void {
  if (e.read === s.serial) return;
  e.read = s.serial;
  const m = e.level;
  const now = isFaceLive(p, m, e.slot) ? readFace(p, st, m, e.slot) : null;
  register(st.pairReg, PAIR_DIFF, p.slots.pair.top, e, e.pairs, now === null ? NONE : now.pairs, diff ? s.pairs : null);
  register(st.vertexReg, VERTEX_DIFF, p.slots.vertex.top, e, e.vertices, now === null ? NONE : now.vertices, diff ? s.vertices : null);
  // Its own place, its siblings' (old parent and new) and its children's may change with it.
  if (m > 0 && e.live && e.parent >= 0) touch(s.parents[m], e.parent);
  if (m > 0 && now !== null && now.parent >= 0) touch(s.parents[m], now.parent);
  if (m < 4) touch(s.parents[m + 1], e.slot);
  if (now === null || !e.live || !sameHash(e.hash, now.hash)) {
    if (e.live && e.owner >= 0) touch(s.changed, e.owner);
    if (now !== null && now.owner >= 0) touch(s.changed, now.owner);
    uproot(st.faceTrees[m], e);
  }
  const parent = now === null ? -1 : now.parent;
  if (parent !== e.parent) {
    unlinkKid(st, e);
    e.parent = parent;
    linkKid(st, e);
  }
  if (now === null) {
    e.live = false;
    st.faceAt[m][e.slot] = null;
    return;
  }
  e.live = true;
  e.hash = now.hash;
  e.rank = now.rank;
  if (e.at < 0) e.bucket = faceBucket(now.rank);
  e.owner = now.owner;
  e.pairs = now.pairs;
  e.vertices = now.vertices;
}

/**
 * Is level m's record f its parent's own child (§2.2 rule 2) — the one record of level m inside its parent, of the
 * parent's kind and owner? Such a record is the coarser face read at level m, materialised only because a finer one
 * needed a parent (C-0177 (9)) — by a finer batch as often as not — so it stays out of the level-m tree: what it would
 * add (the level-m vertices on its rings) is in its neighbours' rings and the chains' items already, and a finer
 * batch's materialising it moves no coarser digest (C-0194 (2)).
 */
function isOwnChild(p: Plat, st: State, e: FaceEntry): boolean {
  const { level: m, slot: f, parent } = e;
  if (m === 0 || parent < 0) return false;
  const up = (m - 1) as Level;
  if (st.kids[m][parent] !== e || e.nextKid !== null || !isFaceLive(p, up, parent)) return false;
  return p.faces[m].kind[f] === p.faces[up].kind[parent] && p.faces[m].owner[f] === p.faces[up].owner[parent];
}

/** Puts a live record into its tree, or keeps it out when it is its parent's own child. */
function placeFace(p: Plat, st: State, e: FaceEntry): void {
  if (!e.live) return;
  const want = !isOwnChild(p, st, e);
  if (want === e.at >= 0) return;
  const tree = st.faceTrees[e.level];
  if (want) plant(tree, e);
  else uproot(tree, e);
}

/** Reads every level's chain item of a met key entry again; a key with no row left is dropped. */
function refreshKey(p: Plat, st: State, s: Step, k: KeyEntry): void {
  if (k.read === s.serial) return;
  k.read = s.serial;
  const rows = rowsOfKey(p, k.role, k.handle, k.ordinal);
  const pairs: number[] = [];
  const vertices: VertexId[] = [];
  let levels = 0; // bit ℓ: a row of level ℓ
  for (const r of rows) levels |= 1 << p.roles.level[r];
  for (const l of LEVELS) {
    const old = k.items[l];
    if (old === null && ((levels >> l) & 1) === 0) continue;
    const elements: number[] = [];
    for (const r of rows) if (p.roles.level[r] === l) elements.push(rowElement(p, r));
    const hash = elements.length === 0 ? null : readChain(p, k, l, elements, pairs, vertices);
    if (old === null ? hash === null : hash !== null && sameHash(old.hash, hash)) continue;
    touch(s.changed, k.handle);
    const tree = st.chainTrees[l];
    if (old !== null) uproot(tree, old);
    if (hash === null) k.items[l] = null;
    else {
      const it: ChainItem = { key: k, hash, bucket: fmix32((k.spread ^ l) >>> 0) & (DIGEST_BUCKETS - 1), at: -1 };
      k.items[l] = it;
      plant(tree, it);
    }
  }
  register(st.pairReg, PAIR_DIFF, p.slots.pair.top, k, k.pairs, pairs, null);
  register(st.vertexReg, VERTEX_DIFF, p.slots.vertex.top, k, k.vertices, vertices, null);
  k.pairs = pairs;
  k.vertices = vertices;
  if (rows.length > 0) return;
  // The entity's key index: a key with no item left at any level leaves it.
  st.keyAt.delete(keyCode(k.role, k.ordinal, k.handle));
  const keys = st.keysOf.get(k.entity) as KeyEntry[];
  keys.splice(keys.indexOf(k), 1);
  if (keys.length === 0) st.keysOf.delete(k.entity);
}

/** Reads everything the step met and has not read yet, then re-places every record whose own-child standing that may have changed. */
function refresh(p: Plat, st: State, s: Step): void {
  for (const e of s.faces) refreshFace(p, st, s, e, false);
  for (const e of s.faces) placeFace(p, st, e);
  for (const m of LEVELS) {
    for (const parent of s.parents[m].list) for (let e = st.kids[m][parent] ?? null; e !== null; e = e.nextKid) placeFace(p, st, e);
  }
  for (const k of s.keys) refreshKey(p, st, s, k);
}

function build(p: Plat): State {
  const st = emptyState(restoreGeneration(p), p.version);
  const s = step(p, st);
  for (const m of LEVELS) for (let f = 0; f < p.slots.face[m].top; f++) if (isFaceLive(p, m, f)) meetFace(st, s, m, f);
  for (let r = 0; r < p.slots.role.top; r++) if (isRoleRowLive(p, r)) meetRow(p, st, s, r, null);
  refresh(p, st, s);
  st.builds = 1;
  return st;
}

// ---- the public surface -----------------------------------------------------------------------------------------------

/**
 * Refuses while a batch is open on `p` (in every build, as io/encode.ts and tx/savepoint.ts do): a kept state's key names
 * an arena state between batches only (the module comment, *The state's key*). An arena without an index has no batch.
 */
function betweenBatches(p: Plat): void {
  check(p.index === undefined || p.index.log === null, 'the level digests are read or attached while a batch is open on the arena (between batches only; a fresh reading keeps nothing)');
}

/**
 * Attaches the maintained level digests to `p` (a full read of the arena, once): from then on every commit whose
 * TxEnv.onCommit calls `updateLevelDigests` maintains them. Re-attaching rebuilds. Between batches only: throws while a
 * batch is open on `p`.
 */
export function attachLevelDigests(p: Plat): void {
  betweenBatches(p);
  STATES.set(p, build(p));
}

/** Is a maintained state attached to `p`? */
export function hasLevelDigests(p: Plat): boolean {
  return STATES.has(p);
}

/** Is `st` keyed on the arena's present (restore generation, version)? */
function isCurrent(p: Plat, st: State): boolean {
  return st.generation === restoreGeneration(p) && st.version === p.version;
}

/**
 * The attached state, current with the arena: a state that missed a commit (no listener ran), or one of another
 * restore generation (a savepoint was put back across committed batches since it was built), is rebuilt, and counted.
 * Throws while a batch is open on `p`: a state would be kept, or served, under a key that names no content there.
 */
function current(p: Plat): State {
  betweenBatches(p);
  let st = STATES.get(p);
  if (st === undefined) {
    st = build(p);
    STATES.set(p, st);
  } else if (!isCurrent(p, st)) {
    const builds = st.builds;
    st = build(p);
    st.builds = builds + 1;
    STATES.set(p, st);
  }
  return st;
}

/**
 * The kernel half of the digest listener (TxEnv.onCommit, §3.3): re-hashes the items the commit touched — see the
 * module comment — and records the entities whose items changed (`changedEntities`). A no-op on an arena without an
 * attached state; a state that missed an earlier commit, or of a foreign restore generation, is left to be rebuilt
 * when next read.
 */
export function updateLevelDigests(p: Plat, dirty: DirtySet, record: CommitRecord): void {
  const st = STATES.get(p);
  if (st === undefined) return;
  // A foreign generation (a restore across committed batches since the state was built) or a missed commit: `current`
  // rebuilds on the next read. The version alone could match again after the restore's replayed commits (C-0305).
  if (st.generation !== restoreGeneration(p)) return;
  if (st.version !== dirty.version - 1) return;
  const s = step(p, st);
  // (1) The dirty faces, read at once, and what each gained or lost. A slot freed and taken again within the batch is
  // one dirty slot: what it held is let go, what it holds is read.
  for (const d of dirty.faces) {
    for (const list of [d.created, d.changed, d.removed]) for (const f of list) refreshFace(p, st, s, meetFace(st, s, d.level, f), true);
  }
  // (1a) The children of every removed record: a re-level that frees a record moves its live children to a survivor, and
  // a child that moved unlisted would keep the freed slot as its parent and have its own-child standing judged on it
  // (closing check s2's B-1, C-0413). Re-read, each child's item carries its new parent; a child that left with its
  // parent reads as removed.
  for (const d of dirty.faces) {
    if (d.level === 4) continue;
    const m = (d.level + 1) as Level;
    for (const f of d.removed) for (let c = st.kids[m][f]; c !== null; c = c.nextKid) meetFace(st, s, m, c.slot);
  }
  // (1b) Coarser records a finer batch materialised as parents (§2.2 rule 2, C-0177 (9)) — the record lists the batch's
  // level and finer ones only: every unknown live ancestor of a dirty face.
  for (const d of dirty.faces) {
    for (const list of [d.created, d.changed]) {
      for (const f0 of list) {
        if (!isFaceLive(p, d.level, f0)) continue;
        let f = f0;
        for (let m = d.level; m > 0; m--) {
          const up = p.faces[m].parent[f];
          if (up < 0 || !isFaceLive(p, (m - 1) as Level, up)) break;
          if (st.faceAt[m - 1][up] === null) meetFace(st, s, (m - 1) as Level, up);
          f = up;
        }
      }
    }
  }
  // (2) The vertices and edges whose level, flags or place the batch changed.
  for (const v of record.promoted) touch(s.vertices, v);
  for (const v of record.demoted.vertices) touch(s.vertices, v);
  for (const v of record.unflagged) touch(s.vertices, v);
  for (const v of record.moved) touch(s.vertices, v);
  for (const h of record.demoted.edges) touch(s.pairs, h >> 1);
  // (3) The keys the record names, read at once: what they were read from, and the elements of their current rows.
  for (const k of dirty.roles) {
    const role = roleIdOf(k.role);
    check(role >= 0, `no role named ${k.role}`);
    const h = handleOf(p, k.entity);
    if (h < 0) continue; // an entity no row or owner ever named: no row, and no item to drop
    const e = meetKey(p, st, s, role, k.ordinal, h);
    for (const q of e.pairs) touch(s.pairs, q);
    for (const v of e.vertices) touch(s.vertices, v);
    refreshKey(p, st, s, e);
    if (roleInfo(role).kind === 'edge') for (const q of e.pairs) touch(s.pairs, q);
    else for (const v of e.vertices) touch(s.vertices, v);
  }
  // (4) The edges at every such vertex; then every item read from those edges and vertices, and every row on them.
  for (const v of s.vertices.list) if (isVertexLive(p, v)) for (const g of outgoing(p, v)) touch(s.pairs, g >> 1);
  for (const q of s.pairs.list) {
    meetReaders(s, st.pairReg[q]);
    if (isHalfEdgeLive(p, 2 * q)) for (const r of rowsOn(p, 'edge', 2 * q)) meetRow(p, st, s, r, st.pairReg[q]);
  }
  for (const v of s.vertices.list) {
    meetReaders(s, st.vertexReg[v]);
    if (isVertexLive(p, v)) for (const r of rowsOn(p, 'vertex', v)) meetRow(p, st, s, r, st.vertexReg[v]);
  }
  // (5) Read what is still to be read, and place every record whose own-child standing may have changed.
  refresh(p, st, s);
  st.version = dirty.version;
  st.changed = { generation: st.generation, version: dirty.version, entities: s.changed.list.map((h) => idAt(p, st, h)).sort(compareKeys) };
}

/**
 * The entities whose face or chain items the commit of `version` changed (address-id order); [] for another version,
 * or when the maintained state did not follow that commit (it is of another restore generation than the arena's).
 */
export function changedEntities(p: Plat, version: number): readonly Id[] {
  const st = STATES.get(p);
  if (st === undefined || st.changed.version !== version || st.changed.generation !== restoreGeneration(p)) return [];
  return st.changed.entities;
}

/** How many full builds the attached state took (1: attached once and maintained since); 0 when none is attached. */
export function levelDigestBuilds(p: Plat): number {
  return STATES.get(p)?.builds ?? 0;
}

function levelOf(st: State, p: Plat, n: Level): Hash128 {
  check(n === 0 || n === 1 || n === 2 || n === 3 || n === 4, 'a level is 0 … 4');
  const roots: Hash128[] = [];
  for (let m = 0; m <= n; m++) {
    roots.push(treeRoot(st.faceTrees[m], FACES, m, (items) => sortFaces(m, items)));
    roots.push(treeRoot(st.chainTrees[m], CHAINS, m, (items) => items.sort(cmpChainItems)));
  }
  W.reset().u32(TAG_LEVEL).u32(layerCode(p.key.layer)).u32(p.key.part).u32(n);
  for (const r of roots) for (const w of r) W.u32(w);
  return W.digest();
}

/**
 * The maintained level-n digest of arena `p` (§6.2), finalised on read: only the buckets a commit marked are re-hashed.
 * Between batches only: throws while a batch is open on `p` (`recomputeLevelDigest` reads there).
 */
export function levelDigest(p: Plat, level: Level): Hash128 {
  return levelOf(current(p), p, level);
}

/**
 * The level-n digest of `p` computed from nothing (every item read afresh): the CI oracle's kernel half (§5.3). It keeps
 * nothing, so it is lawful inside an open batch too: there it reads the overlay as it stands.
 */
export function recomputeLevelDigest(p: Plat, level: Level): Hash128 {
  return levelOf(build(p), p, level);
}

/** A view of one arena's items: the maintained state, or a fresh one (the oracle's). */
export interface LevelDigestView {
  /** The level-n digest. */
  level(n: Level): Hash128;
  /** The digest of what a geometry reference resolves to (§6.2: "its FaceRef and ChainRef resolved"). */
  ref(ref: FaceRef | ChainRef | EdgeSetRef | VertexRef): Hash128;
}

function viewOf(p: Plat, st: State): LevelDigestView {
  return {
    level: (n) => levelOf(st, p, n),
    ref: (ref) => refOf(p, st, ref),
  };
}

/**
 * The maintained view of `p` (rebuilt first if it missed a commit). It holds no state: each read asks for the current one,
 * so a view held across a rebuild — a commit no listener followed, a savepoint put back, a state attached anew — answers
 * of the arena as it stands. Between batches only, the view's own reads too: a view taken before a batch and read inside it
 * throws — its `level` would tell the content before the batch, and its `ref` would resolve the reference on the
 * half-made arena and hash the items of the content before it, an answer true of neither.
 */
export function levelDigests(p: Plat): LevelDigestView {
  current(p);
  return {
    level: (n) => levelOf(current(p), p, n),
    ref: (ref) => refOf(p, current(p), ref),
  };
}

/**
 * A fresh view of `p`, read from nothing and attached to nothing (the oracle's). It keeps nothing, so it is lawful inside
 * an open batch too: it holds the overlay's items as they stood when it was taken (read it before the next write).
 */
export function freshLevelDigests(p: Plat): LevelDigestView {
  return viewOf(p, build(p));
}

function isFaceRefShape(ref: FaceRef | ChainRef | EdgeSetRef | VertexRef): ref is FaceRef {
  return 'owner' in ref;
}

function refOf(p: Plat, st: State, ref: FaceRef | ChainRef | EdgeSetRef | VertexRef): Hash128 {
  if (isFaceRefShape(ref)) {
    // The faces the entity owns at the level, each item's hash, in canonical face order.
    check(ref.level === 0 || ref.level === 1 || ref.level === 2 || ref.level === 3 || ref.level === 4, 'a FaceRef level is 0 … 4');
    const h = handleOf(p, ref.owner);
    const items: FaceEntry[] = [];
    if (h >= 0) {
      for (const f of facesOfOwner(p, ref.level, h)) {
        const it = st.faceAt[ref.level][f] ?? null;
        check(it !== null, `face ${f} at L${ref.level} has no item`);
        items.push(it);
      }
    }
    sortFaces(ref.level, items);
    W.reset().u32(TAG_FACEREF).u32(ref.level).utf8(ref.owner).u32(items.length);
    for (const it of items) for (const w of it.hash) W.u32(w);
    return W.digest();
  }
  const role = roleIdOf(ref.role);
  check(role >= 0, `no role named ${ref.role}`);
  // A ChainRef names every ordinal of (role, entity); an EdgeSetRef or VertexRef with an ordinal names that one.
  const ordinal = (ref as EdgeSetRef).ordinal;
  const keys = (st.keysOf.get(ref.entity) ?? []).filter((k) => k.role === role && (ordinal === undefined || k.ordinal === ordinal));
  keys.sort((a, b) => a.ordinal - b.ordinal);
  W.reset().u32(TAG_CHAINREF).utf8(ref.role).utf8(ref.entity).u32(ordinal === undefined ? 0 : 1).u32(ordinal ?? 0);
  const hashes: Hash128[] = [];
  for (const k of keys) for (const it of k.items) if (it !== null) hashes.push(it.hash);
  W.u32(hashes.length);
  for (const x of hashes) for (const w of x) W.u32(w);
  return W.digest();
}
