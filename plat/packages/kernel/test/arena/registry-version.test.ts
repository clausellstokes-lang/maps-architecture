// M0-a-02, hardening round S4 (J757 RL4; J776 R7, R17): the role registry's version in the arena block's bytes. Every
// encoded chunk's header carries the registry version as the varint after the kind byte (offset 6: four magic bytes, the
// format version, the kind); version 2 appended `shape`, so a chunk now carries 2. This pins the BYTE FORMAT's reading
// of that field, through io/'s exports alone: a chunk whose bytes say version 1 decodes under version 2 (the rows of a
// version-1 registry are a prefix of version 2's), and a chunk written under a newer registry (3) is a corrupt cache.
// Two arenas are read: one of the batch generator, and one built through a whole lifecycle, its block holding the routes
// and a partition of each finer level. Both hold version-1 roles only: a version-1 chunk that names a newer role is refused
// (test/io/corrupt.test.ts), so an arena with such a row is no fixture here, and each test arena asserts it holds none.
// It is NEVER a promise that an old cache's CONTENT is current: a version-1 cache of an arena holding RQ2's class lacks
// the `shape` rows a replay would write (R17; review F10). Whether an older registry's cache may be used at all is M1's
// loader's.
import { describe, expect, it } from 'vitest';
import { isRoleRowLive, ROLE_REGISTRY_VERSION, roleInfo } from '../../src/arena/index.js';
import { H128 } from '../../src/hash/index.js';
import { insertChain } from '../../src/insert/index.js';
import { compactSlots, decodeArena, describeChunk, encodeArena, isCorruptCache, type Chunk } from '../../src/io/index.js';
import { clearFiner, removeEdges, restoreGeneration, restoreSavepoint, retypeEdges, setOwner, takeSavepoint, tx } from '../../src/tx/index.js';
import type { Plat } from '../../src/arena/index.js';
import type { Level } from '../../src/types/index.js';
import { faceAt } from '../faces/support.js';
import { CELLS } from '../insert/step1-2/support.js';
import { ALONG_MIX, randomBatch, type Live } from '../tx/fuzzgen.js';
import { commit, framed, pt, spec } from '../tx/support.js';
import { rng } from './support.js';

/** The registry version's offset in a chunk: magic (4 bytes), the format version's varint (1 byte), the kind (1 byte). */
const AT = 6;

/** Every finer face counts as re-derived: a coarser batch meets no kept content. */
const ANY = { rederivesFrom: 0 as never };

/** A committed arena: the framed square and `steps` batches of M0-a-06's generator (a refused batch leaves nothing). */
function committed(seed: number, steps: number): Plat {
  const r = rng(seed);
  const p = framed();
  const live: Live = { ways: [], kerbs: [], next: 0 };
  for (let i = 0; i < steps; i++) {
    const snap: Live = { ways: live.ways.slice(), kerbs: live.kerbs.slice(), next: live.next };
    const b = randomBatch(p, live, r, ALONG_MIX);
    if (!tx(p, spec(b.level, { rederivesFrom: 0 as never }), b.fn).ok) {
      live.ways = snap.ways;
      live.kerbs = snap.kerbs;
    }
  }
  return p;
}

/** Commits the removal of a whole chain. */
function drop(p: Plat, level: Level, role: string, entity: string): void {
  commit(p, level, (o) => removeEdges(o, { role, entity }), ANY);
}

/**
 * An arena through a whole lifecycle, each step a committed batch, on the 4 000 cm frame: an L1 way with a `width_knot` at
 * each of its four points, a second L1 way crossing it, two L1 faces owned, an L2 kerb in each, an L3 and an L4 line in the
 * first, the second way's far half rekeyed, the second kerb removed and put back with a savepoint, the second face's finer
 * content cleared; then the arena compacted, so it holds slots and a restore generation of its own.
 */
function lived(): Plat {
  const p = framed();
  const put = (level: Level, role: string, entity: string, points: readonly (readonly [number, number])[], knots = false): void => {
    commit(p, level, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role, entity }], 'mandatory', {
      knots: knots ? points.map((_, index) => ({ index, role: 'width_knot', entity, ordinal: index })) : [],
    }), ANY);
  };
  put(1, 'way', 'way:h', [[0, 2000], [1300, 2000], [2700, 2000], [4000, 2000]], true);
  put(1, 'way', 'way:v', [[2000, 0], [2000, 4000]]);
  commit(p, 1, (o) => setOwner(o, [faceAt(p, 1, 1000, 1000)], 'block:sw'));
  commit(p, 1, (o) => setOwner(o, [faceAt(p, 1, 3000, 3000)], 'block:ne'));
  put(2, 'kerb', 'kerb:sw', [[0, 1000], [2000, 1000]]);
  put(2, 'kerb', 'kerb:ne', [[2000, 3000], [4000, 3000]]);
  put(3, 'plot_line', 'plot:1', [[1000, 0], [1000, 1000]]);
  put(4, 'yard_part', 'yard:1', [[0, 500], [1000, 500]]);
  commit(p, 1, (o) => retypeEdges(o, { chain: { role: 'way', entity: 'way:v' }, from: pt(2000, 2000), to: pt(2000, 4000) }, [], [], { from: 'way:v', to: 'way:w' }), ANY);
  const image = takeSavepoint(p);
  drop(p, 2, 'kerb', 'kerb:ne');
  restoreSavepoint(image);
  expect(restoreGeneration(p)).toBe(1);
  const l2 = p.slots.face[2].live;
  commit(p, 1, (o) => clearFiner(o, { owner: 'block:ne', level: 1 }, 1), ANY);
  expect(p.slots.face[2].live).toBeLessThan(l2);
  const q = compactSlots(p);
  expect(restoreGeneration(q)).toBeLessThan(0);
  return q;
}

/** The chunk with its registry-version byte set to `v` and its ref re-hashed by H128 (a well-formed chunk of that version). */
function patched(c: Chunk, v: number): Chunk {
  const bytes = c.bytes.slice();
  bytes[AT] = v;
  return { ref: H128(bytes), bytes };
}

/** Two blocks equal byte for byte, refs included. */
function sameBlock(a: readonly Chunk[], b: readonly Chunk[]): boolean {
  return a.length === b.length && a.every((c, i) =>
    c.bytes.length === b[i].bytes.length && c.bytes.every((x, k) => x === b[i].bytes[k]) && c.ref.every((w, k) => w === b[i].ref[k]));
}

/** The live rows' roles newer than registry version 1: a version-1 chunk may name none of them. */
function newerRoles(p: Plat): string[] {
  const out: string[] = [];
  for (let r = 0; r < p.slots.role.top; r++) {
    if (!isRoleRowLive(p, r)) continue;
    const info = roleInfo(p.roles.kind[r]);
    if (info.since !== 1) out.push(info.name);
  }
  return out;
}

const ARENAS: readonly (readonly [string, () => Plat])[] = [
  ['a generator arena', () => committed(40_961, 60)],
  ['an arena through a whole lifecycle, compacted', lived],
];

describe.each(ARENAS)('the role registry version in the block bytes (hardening round S4; J776 R17: the byte format, never an old cache\'s currency): %s', (name, make) => {
  const p = make();
  const block = encodeArena(p);

  it('the fixture: every row\'s role is of registry version 1 (a version-1 chunk that names a newer one is refused); the lifecycle arena holds a vertex row and every kind of chunk', () => {
    expect(newerRoles(p), 'rows of a role newer than version 1: this arena is no fixture for a version-1 header').toEqual([]);
    if (name === ARENAS[0][0]) return;
    let vertexRows = 0;
    for (let r = 0; r < p.slots.role.top; r++) if (isRoleRowLive(p, r) && roleInfo(p.roles.kind[r]).kind === 'vertex') vertexRows++;
    expect(vertexRows).toBe(4);
    const chunks = block.map((c) => describeChunk(c.bytes));
    expect(chunks.map((c) => [c.kind, c.level])).toEqual([['routes', 1], ['partition', 2], ['partition', 3], ['partition', 4]]);
  });

  it('writes registry version 2 at offset 6 of every chunk, one byte, after the magic, the format version and the kind', () => {
    expect(ROLE_REGISTRY_VERSION).toBe(2);
    expect(block.length).toBeGreaterThan(1);
    for (const c of block) expect(c.bytes[AT]).toBe(2);
  });

  it('decodes a chunk whose header says registry version 1 (re-hashed) — the byte format\'s reading, not a promise that an old cache is current — and the loaded arena re-encodes to the original version-2 bytes', () => {
    const opts = { index: { gridCellCm: CELLS } };
    // each chunk alone at version 1, then every chunk at version 1
    const cases: Chunk[][] = block.map((_, i) => block.map((c, k) => (k === i ? patched(c, 1) : c)));
    cases.push(block.map((c) => patched(c, 1)));
    for (const chunks of cases) {
      expect(chunks.some((c, k) => c.bytes[AT] === 1 && block[k].bytes[AT] === 2)).toBe(true);
      const r = decodeArena(chunks, p.key, opts);
      expect(r.ok, r.ok ? '' : r.detail).toBe(true);
      if (r.ok) expect(sameBlock(encodeArena(r.value), block)).toBe(true);
    }
  });

  it('refuses a chunk whose header says registry version 3 (re-hashed) as a corrupt cache naming a newer role registry', () => {
    for (let i = 0; i < block.length; i++) {
      const chunks = block.map((c, k) => (k === i ? patched(c, 3) : c));
      const r = decodeArena(chunks, p.key, { index: { gridCellCm: CELLS } });
      expect(isCorruptCache(r)).toBe(true);
      expect(r.ok ? '' : r.detail).toMatch(/a chunk written under a newer role registry/);
    }
  });
});
