// M0-a-15: §3.9's corrupt cache — "a chunk that fails to decode, a lattice-point reference that finds no vertex …
// makes the stored geometry a corrupt cache: the document loads by replay, never as a partial arena" (§3.11's row;
// the replay is M1's, so M0 returns the typed failure, C-0037). Every refusal here is the typed result — E_INVARIANT
// with the corrupt-cache detail, no `partial` — and decodeArena never throws on any bytes.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { H128 } from '../../src/hash/index.js';
import { ByteWriter, decodeArena, describeChunk, encodeArena, isCorruptCache, type Chunk } from '../../src/io/index.js';
import { FORMAT_VERSION, KIND_PARTITION, KIND_ROUTES, MAGIC } from '../../src/io/format.js';
import { addRole, isRoleRowLive, ROLE_REGISTRY, ROLE_REGISTRY_VERSION, roleIdOf, roleInfo, rowsOn, type Plat } from '../../src/arena/index.js';
import { insertChain } from '../../src/insert/index.js';
import { ok, type KernelResult } from '../../src/num/index.js';
import type { Level, PlatKey } from '../../src/types/index.js';
import { ALONG_MIX } from '../tx/fuzzgen.js';
import { commit, framed, pt, vertexAtPoint } from '../tx/support.js';
import { CELLS, print, randomArena, sameBlock } from './support.js';

const GROUND: PlatKey = { layer: 'ground', part: 0 };

type Ref = number | readonly [number, number];
type Row = readonly [number, number, number, number];
interface Craft {
  readonly routes?: boolean;
  readonly level?: number;
  readonly key?: string;
  readonly magic?: readonly number[];
  readonly version?: number;
  /** The role registry version the header states (the running kernel's when absent). */
  readonly registry?: number;
  readonly part?: number;
  readonly entities?: readonly string[];
  readonly vertices?: readonly (readonly [number, number, number, number])[];
  readonly splits?: readonly (readonly [number, Ref, Ref])[];
  readonly edges?: readonly (readonly [Ref, Ref, number])[];
  readonly vertexRows?: readonly (readonly [Ref, readonly Row[]])[];
  readonly edgeRows?: readonly (readonly [Ref, Ref, readonly Row[]])[];
  readonly faces?: readonly (readonly [number, Ref, Ref, number, number, number, readonly (readonly [Ref, Ref])[]])[];
  readonly trailing?: readonly number[];
}

/** A chunk written field by field as the format states (format.ts), with its true content hash. */
function craft(c: Craft): Chunk {
  const w = new ByteWriter();
  const ref = (r: Ref): void => {
    if (typeof r === 'number') {
      w.uv(r + 1);
    } else {
      w.uv(0);
      w.sv(r[0]);
      w.sv(r[1]);
    }
  };
  const rows = (list: readonly Row[]): void => {
    w.uv(list.length);
    for (const [role, entity, level, ordinal] of list) {
      w.uv(role);
      w.uv(entity);
      w.u8(level);
      w.u16(ordinal);
    }
  };
  const routes = c.routes ?? true;
  w.raw([...(c.magic ?? MAGIC)]);
  w.uv(c.version ?? FORMAT_VERSION);
  w.u8(routes ? KIND_ROUTES : KIND_PARTITION);
  w.uv(c.registry ?? ROLE_REGISTRY_VERSION);
  w.u8(0);
  w.uv(c.part ?? 0);
  if (routes) {
    w.uv(200_000);
    w.uv(200_000);
    w.f64(1);
    w.f64(0.3);
  } else {
    w.u8(c.level ?? 2);
    w.str(c.key ?? '');
  }
  const entities = c.entities ?? [];
  w.uv(entities.length);
  for (const id of entities) w.str(id);
  const vs = c.vertices ?? [];
  w.uv(vs.length);
  let px = 0;
  let py = 0;
  for (const [x, y, level, flags] of vs) {
    w.sv(x - px);
    w.sv(y - py);
    px = x;
    py = y;
    w.u8(level);
    w.u8(flags);
  }
  const splits = c.splits ?? [];
  w.uv(splits.length);
  for (const [v, a, b] of splits) {
    w.uv(v);
    ref(a);
    ref(b);
  }
  const edges = c.edges ?? [];
  w.uv(edges.length);
  for (const [a, b, l] of edges) {
    ref(a);
    ref(b);
    w.u8(l);
  }
  const vr = c.vertexRows ?? [];
  w.uv(vr.length);
  for (const [v, list] of vr) {
    ref(v);
    rows(list);
  }
  const er = c.edgeRows ?? [];
  w.uv(er.length);
  for (const [a, b, list] of er) {
    ref(a);
    ref(b);
    rows(list);
  }
  const faces = c.faces ?? [];
  w.uv(faces.length);
  for (const [level, a, b, kind, owner, stage, holes] of faces) {
    w.u8(level);
    ref(a);
    ref(b);
    w.u16(kind);
    w.uv(owner);
    w.u8(stage);
    w.uv(holes.length);
    for (const [ha, hb] of holes) {
      ref(ha);
      ref(hb);
    }
  }
  w.raw([...(c.trailing ?? [])]);
  const bytes = w.bytes();
  return { ref: H128(bytes), bytes };
}

const MARGIN = roleIdOf('margin');
const KERB = roleIdOf('kerb');
const JUNCTION = roleIdOf('junction');

/** The 40 m square's routes chunk, its outer ring a `margin` chain on terrain:1, one L0 face — a valid block. */
function square(over: Partial<Craft> = {}): Craft {
  return {
    entities: ['terrain:1'],
    vertices: [[0, 0, 0, 0], [4000, 0, 0, 0], [0, 4000, 0, 0], [4000, 4000, 0, 0]],
    edges: [[0, 1, 0], [0, 2, 0], [1, 3, 0], [2, 3, 0]],
    edgeRows: [[0, 1, [[MARGIN, 0, 0, 0]]], [0, 2, [[MARGIN, 0, 0, 0]]], [1, 3, [[MARGIN, 0, 0, 0]]], [2, 3, [[MARGIN, 0, 0, 0]]]],
    faces: [[0, 0, 1, 0, 0, 0, []]],
    ...over,
  };
}

function rehash(c: Chunk, bytes: Uint8Array): Chunk {
  return { ref: H128(bytes), bytes };
}

function expectCorrupt(r: KernelResult<unknown>, detail?: RegExp): void {
  expect(r.ok).toBe(false);
  expect(isCorruptCache(r)).toBe(true);
  if (!r.ok) {
    expect(r.code).toBe('E_INVARIANT');
    expect('partial' in r).toBe(false);
    if (detail !== undefined) expect(r.detail).toMatch(detail);
  }
}

describe('the crafted chunks (positive control of the hand-written format)', () => {
  it('a crafted square loads to one L0 face, and an L2 partition crafted beside it loads too', () => {
    const r = decodeArena([craft(square())], GROUND, { index: { gridCellCm: CELLS } });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.slots.face[0].live).toBe(1);
      expect(r.value.slots.pair.live).toBe(4);
    }
    const lane = craft({
      routes: false,
      level: 2,
      key: '',
      entities: ['lane:1'],
      vertices: [[1000, 2000, 2, 0], [3000, 2000, 2, 0]],
      edges: [[0, 1, 2]],
      edgeRows: [[0, 1, [[KERB, 0, 2, 0]]]],
    });
    const r2 = decodeArena([craft(square()), lane], GROUND);
    expect(r2.ok).toBe(true);
    if (r2.ok) expect(r2.value.slots.pair.live).toBe(5);
  });
});

describe('splits from several partitions on one edge (§3.9 *Load*: "its splits first, sorted along each coarser edge by position")', () => {
  it('two partitions split the square\'s south edge, their vertices out of positional order: the load sorts them along it', () => {
    // Partition 'a' (taken first) splits at x = 3000, partition 'b' at x = 1000: in chunk order the splits run backwards.
    const a = craft({ routes: false, level: 2, key: 'a', vertices: [[3000, 0, 2, 6]], splits: [[0, [0, 0], [4000, 0]]] });
    const b = craft({ routes: false, level: 2, key: 'b', vertices: [[1000, 0, 2, 6]], splits: [[0, [0, 0], [4000, 0]]] });
    const r = decodeArena([craft(square()), a, b], GROUND, { index: { gridCellCm: CELLS } });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const q = r.value;
    const ends = (x: number, y: number): string[] => {
      const out: string[] = [];
      for (let h = 0; h < 2 * q.slots.pair.top; h++) {
        const o = q.halfEdges.origin[h];
        const d = q.halfEdges.origin[h ^ 1];
        if (q.vertices.x[o] === x && q.vertices.y[o] === y) out.push(`${q.vertices.x[d]},${q.vertices.y[d]}`);
      }
      return out.sort();
    };
    expect(ends(0, 0)).toEqual(['0,4000', '1000,0']);
    expect(ends(1000, 0)).toEqual(['0,0', '3000,0']);
    expect(ends(3000, 0)).toEqual(['1000,0', '4000,0']);
    // The split pieces keep the edge's level and its margin row (§2.2 rule 5).
    expect(q.slots.pair.live).toBe(6);
    expect(q.slots.face[0].live).toBe(1);
  });
});

// Q182 (a), Q215 (a): every registry row states the version that added it (`since`), and a chunk states the version it was
// written under, so a row whose role is newer than its own chunk's version was made by no writer: the chunk is refused, as
// any chunk that fails to decode is. `shape` (since 2) is the one role past version 1.
describe('a row whose role is newer than the registry version its own chunk states (§2.2 rule 7, §3.9)', () => {
  /** The registry version's offset in a chunk: magic (4 bytes), the format version's varint (1 byte), the kind (1 byte). */
  const AT = 6;
  const SHAPE = roleIdOf('shape');

  /** The chunk stating registry version `v`, its ref hashed again. */
  function stating(c: Chunk, v: number): Chunk {
    const bytes = c.bytes.slice();
    bytes[AT] = v;
    return rehash(c, bytes);
  }

  /**
   * On the framed square, base:C along base:A at `level` with its own point (1800, 2915) on A's run, that vertex carrying
   * (shape, base:C) at `level`; an L1 way, an L2 lane and an L3 line apart from them, so that at either level the block
   * holds the routes chunk and partitions of L2 and L3.
   */
  function guarded(level: Level): Plat {
    const p = framed();
    const put = (l: Level, role: string, entity: string, points: readonly (readonly [number, number])[]): void => {
      commit(p, l, (o) => insertChain(o, points.map(([x, y]) => pt(x, y)), [{ role, entity }], 'mandatory'), { rederivesFrom: 0 as never });
    };
    put(1, 'way', 'way:1', [[0, 1500], [4000, 1500]]);
    put(level, 'invisible', 'base:A', [[3142, 2862], [499, 2966]]);
    put(level, 'invisible', 'base:C', [[3142, 2862], [1800, 2915], [499, 2966]]);
    put(2, 'kerb', 'lane:1', [[500, 500], [1500, 500]]);
    put(3, 'plot_line', 'plot:1', [[2500, 500], [3500, 500]]);
    commit(p, level, () => {
      const v = vertexAtPoint(p, 1800, 2915);
      if (!rowsOn(p, 'vertex', v).some((r) => p.roles.kind[r] === SHAPE)) addRole(p, v, { role: 'shape', entity: 'base:C' }, level);
      return ok(null);
    });
    return p;
  }

  it('the registry\'s one role past version 1 is `shape`, a vertex role', () => {
    expect(ROLE_REGISTRY.filter((r) => r.since > 1).map((r) => [r.name, r.kind, r.since])).toEqual([['shape', 'vertex', 2]]);
  });

  for (const level of [1, 2] as const) {
    it(`an L${level} \`shape\` row in a chunk stating version 1 is refused with the whole detail; every other chunk of the block at version 1 loads`, () => {
      const p = guarded(level);
      const opts = { index: { gridCellCm: CELLS } };
      const live: number[] = [];
      for (let r = 0; r < p.slots.role.top; r++) if (isRoleRowLive(p, r) && p.roles.kind[r] === SHAPE) live.push(p.roles.level[r]);
      expect(live).toEqual([level]);
      const block = encodeArena(p);
      const chunkLevels = block.map((c) => describeChunk(c.bytes).level);
      expect(chunkLevels).toEqual([1, 2, 3]);
      for (const c of block) expect(c.bytes[AT]).toBe(2);
      const whole = decodeArena(block, p.key, opts);
      expect(whole.ok && print(whole.value) === print(p)).toBe(true);
      // the chunk that names the role: the routes chunk at L1, the L2 partition at L2
      const at = chunkLevels.indexOf(level);
      const refused = decodeArena(block.map((c, i) => (i === at ? stating(c, 1) : c)), p.key, opts);
      expectCorrupt(refused);
      expect(refused.ok ? '' : refused.detail).toBe(
        `corrupt-cache: chunk ${at} fails to decode: arena block: a shape row in a chunk written under role registry 1, which lacks the role`,
      );
      // every other chunk names version-1 roles only: at version 1, each alone and all together, the block loads
      const others = block.map((_, i) => i).filter((i) => i !== at);
      expect(others).toHaveLength(2);
      for (const patched of [...others.map((i) => [i]), others]) {
        const r = decodeArena(block.map((c, i) => (patched.includes(i) ? stating(c, 1) : c)), p.key, opts);
        expect(r.ok, r.ok ? '' : r.detail).toBe(true);
        if (r.ok) {
          expect(print(r.value)).toBe(print(p));
          expect(sameBlock(encodeArena(r.value), block)).toBe(true);
        }
      }
    });
  }

  it('a chunk crafted at version 1 loads with version-1 rows on its vertices and edges; the bound on the role id stands before the version', () => {
    const rowed = (role: number, registry: number): Craft => square({ registry, vertexRows: [[0, [[role, 0, 0, 0]]]] });
    for (const registry of [1, 2]) expect(decodeArena([craft(rowed(JUNCTION, registry))], GROUND).ok).toBe(true);
    expect(roleInfo(MARGIN).since).toBe(1);
    expect(decodeArena([craft(rowed(SHAPE, 2))], GROUND).ok).toBe(true);
    expectCorrupt(decodeArena([craft(rowed(SHAPE, 1))], GROUND), /a shape row in a chunk written under role registry 1, which lacks the role$/);
    expectCorrupt(decodeArena([craft(rowed(ROLE_REGISTRY.length, 1))], GROUND), /a role id outside the registry$/);
  });
});

describe('the corrupt cache (§3.9, §3.11)', () => {
  const p = randomArena(4242, 60, ALONG_MIX);
  const block = encodeArena(p);

  it('the random arena has partitions to tamper with', () => {
    expect(block.length).toBeGreaterThan(2);
    const r = decodeArena(block, p.key, { index: { gridCellCm: CELLS } });
    expect(r.ok && print(r.value) === print(p)).toBe(true);
  });

  it('a tampered chunk — one byte changed, its ref kept — is a corrupt cache', () => {
    for (let i = 0; i < block.length; i++) {
      const bytes = block[i].bytes.slice();
      bytes[bytes.length >> 1] ^= 0x10;
      const chunks = block.slice();
      chunks[i] = { ref: block[i].ref, bytes };
      expectCorrupt(decodeArena(chunks, p.key), /does not hash to its ref/);
    }
  });

  it('a chunk that fails to decode — truncated, extended, wrong magic or version — is a corrupt cache', () => {
    const cut = block.slice();
    cut[0] = rehash(block[0], block[0].bytes.slice(0, block[0].bytes.length - 3));
    expectCorrupt(decodeArena(cut, p.key), /fails to decode/);
    const long = block.slice();
    long[1] = rehash(block[1], Uint8Array.from([...block[1].bytes, 0]));
    expectCorrupt(decodeArena(long, p.key), /bytes after the last section/);
    expectCorrupt(decodeArena([craft(square({ magic: [0x50, 0x4c, 0x42, 0x4c] }))], GROUND), /magic/);
    expectCorrupt(decodeArena([craft(square({ version: FORMAT_VERSION + 1 }))], GROUND), /format version/);
    expectCorrupt(decodeArena([craft(square({ trailing: [7] }))], GROUND), /bytes after the last section/);
  });

  it('a varint not in its minimal form, or past 32 bits, fails to decode', () => {
    // The crafted square with its part number written as the two bytes 0x80 0x00 (0 in a non-minimal form).
    const good = craft(square()).bytes;
    const at = MAGIC.length + 4; // magic, version, kind, registry version, layer: the part's varint follows
    expect(good[at]).toBe(0);
    const long = Uint8Array.from([...good.slice(0, at), 0x80, 0x00, ...good.slice(at + 1)]);
    expectCorrupt(decodeArena([{ ref: H128(long), bytes: long }], GROUND), /minimal form/);
    const huge = Uint8Array.from([...good.slice(0, at), 0xff, 0xff, 0xff, 0xff, 0x7f, ...good.slice(at + 1)]);
    expectCorrupt(decodeArena([{ ref: H128(huge), bytes: huge }], GROUND), /exceeds 32 bits/);
  });

  it('a dangling lattice-point reference is a corrupt cache, never a partial arena', () => {
    const dangling = craft({ routes: false, level: 2, vertices: [[1000, 2000, 2, 0]], edges: [[0, [1500, 2500], 2]] });
    expectCorrupt(decodeArena([craft(square()), dangling], GROUND), /lattice-point reference \(1500, 2500\) finds no vertex/);
    // A finer partition whose coarser partner is missing: its references to the coarser chunk's vertices dangle.
    const l2 = block.findIndex((c, i) => i > 0 && block.slice(i + 1).length > 0);
    expect(l2).toBeGreaterThan(0);
    const dropped = block.filter((_, i) => i !== l2);
    expectCorrupt(decodeArena(dropped, p.key));
  });

  it('a coordinate or a lattice-point reference outside the lattice range, or a face of the free kind, is a corrupt cache; the range\'s last coordinates and the last face kind load (§3.2 (1), §3.9)', () => {
    // §3.2 (1): a lattice coordinate is an integer with |v| < 2²³ — 2²³ and beyond (either sign, either axis) are not.
    const H = 8_388_608;
    const corner = (x: number, y: number): Craft => square({ vertices: [[x, y, 0, 0], [4000, 0, 0, 0], [0, 4000, 0, 0], [4000, 4000, 0, 0]] });
    for (const [x, y] of [[-H, 0], [-H - 1, 0], [0, -H], [-H, -H]] as const) {
      expectCorrupt(decodeArena([craft(corner(x, y))], GROUND), /a vertex outside the lattice range/);
    }
    const far = (x: number, y: number): Craft => square({ vertices: [[0, 0, 0, 0], [4000, 0, 0, 0], [0, 4000, 0, 0], [x, y, 0, 0]] });
    for (const [x, y] of [[H, 4000], [4000, H], [H + 1, H + 1]] as const) {
      expectCorrupt(decodeArena([craft(far(x, y))], GROUND), /a vertex outside the lattice range/);
    }
    // The last lattice coordinate, −(2²³ − 1) on either axis, passes the range check: the crafted corner loads.
    for (const [x, y] of [[-H + 1, 0], [0, -H + 1]] as const) {
      const r = decodeArena([craft(corner(x, y))], GROUND);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value.slots.face[0].live).toBe(1);
    }
    // A partition's reference by lattice point: 2²³ is refused by range, 2²³ − 1 reaches the lookup (and dangles).
    const lane = (ref: readonly [number, number]): Chunk => craft({ routes: false, level: 2, vertices: [[1000, 2000, 2, 0]], edges: [[0, ref, 2]] });
    for (const ref of [[H, 0], [0, -H], [-H - 1, 7]] as const) {
      expectCorrupt(decodeArena([craft(square()), lane(ref)], GROUND), /a lattice-point reference outside the lattice range/);
    }
    expectCorrupt(decodeArena([craft(square()), lane([H - 1, 0])], GROUND), /lattice-point reference \(8388607, 0\) finds no vertex/);
    // The arena's FREE_KIND (0xffff) marks a free face slot: no stored face carries it; 0xfffe is the last kind a face takes.
    expectCorrupt(decodeArena([craft(square({ faces: [[0, 0, 1, 0xffff, 0, 0, []]] }))], GROUND), /a face of the free kind/);
    const last = decodeArena([craft(square({ faces: [[0, 0, 1, 0xfffe, 0, 0, []]] }))], GROUND);
    expect(last.ok).toBe(true);
    if (last.ok) {
      const F = last.value.faces[0];
      const live: number[] = [];
      for (let f = 0; f < last.value.slots.face[0].top; f++) if (F.kind[f] !== 0xffff) live.push(F.kind[f]);
      expect(live).toEqual([0xfffe]);
    }
  });

  it('chunks that do not fit one arena are a corrupt cache', () => {
    // No routes chunk; two; two chunks for one partition; a chunk of another arena.
    expectCorrupt(decodeArena(block.slice(1), p.key), /no level-≤ 1 routes chunk/);
    expectCorrupt(decodeArena([block[0], ...block], p.key), /two routes chunks/);
    expectCorrupt(decodeArena([...block, block[1]], p.key), /two chunks for one partition/);
    expectCorrupt(decodeArena(block, { layer: 'ground', part: 1 }), /another arena/);
    // Two vertices on one lattice point (a partition re-stating a routes vertex).
    const twin = craft({ routes: false, level: 2, vertices: [[0, 0, 2, 0]] });
    expectCorrupt(decodeArena([craft(square()), twin], GROUND), /two vertices on the lattice point/);
    // An edge twice; an edge row on no edge; a role the registry lacks; a row coarser than its vertex; an edge role on a vertex.
    expectCorrupt(decodeArena([craft(square({ edges: [[0, 1, 0], [0, 1, 0], [0, 2, 0], [1, 3, 0], [2, 3, 0]] }))], GROUND), /two route edges/);
    expectCorrupt(decodeArena([craft(square({ edgeRows: [[0, 3, [[MARGIN, 0, 0, 0]]]] }))], GROUND), /no route edge joins/);
    expectCorrupt(decodeArena([craft(square({ edgeRows: [[0, 1, [[ROLE_REGISTRY.length, 0, 0, 0]]]] }))], GROUND), /role id outside the registry/);
    const fine = square({ vertices: [[0, 0, 1, 0], [4000, 0, 0, 0], [0, 4000, 0, 0], [4000, 4000, 0, 0]], vertexRows: [[0, [[JUNCTION, 0, 0, 0]]]] });
    expectCorrupt(decodeArena([craft(fine)], GROUND), /row coarser than its vertex/);
    expectCorrupt(decodeArena([craft(square({ vertexRows: [[0, [[MARGIN, 0, 0, 0]]]] }))], GROUND), /edge role on a vertex/);
  });

  it('a vertex flag outside pinned | steiner | split, a split vertex outside its edge\'s span and a vertex of the wrong level for its chunk are a corrupt cache (re-hashed malformed chunks; checks/M0-a-15-notes.md note 6)', () => {
    // The flags: the arena's three (VERTEX_PINNED 1, VERTEX_STEINER 2, VERTEX_SPLIT 4) load; any other bit is refused.
    const flagged = (flags: number): Craft => square({ vertices: [[0, 0, 0, flags], [4000, 0, 0, 0], [0, 4000, 0, 0], [4000, 4000, 0, 0]] });
    expect(decodeArena([craft(flagged(7))], GROUND).ok).toBe(true);
    for (const flags of [8, 15, 0x80]) {
      expectCorrupt(decodeArena([craft(flagged(flags))], GROUND), /a vertex flag outside pinned \| steiner \| split/);
    }
    // A split of the south edge (0, 0) → (4000, 0): inside its span it loads (the positive control), at or beyond
    // either end it is refused.
    const split = (x: number): Chunk => craft({ routes: false, level: 2, key: 'a', vertices: [[x, 0, 2, 6]], splits: [[0, [0, 0], [4000, 0]]] });
    expect(decodeArena([craft(square()), split(1000)], GROUND).ok).toBe(true);
    for (const x of [5000, 4001, -1, -3000]) {
      expectCorrupt(decodeArena([craft(square()), split(x)], GROUND), /a split vertex outside the span of the edge it splits/);
    }
    // A vertex's level must be its chunk's: ≤ 1 in the routes chunk, the partition's own level in a partition chunk.
    const routesL2 = square({ vertices: [[0, 0, 0, 0], [4000, 0, 0, 0], [0, 4000, 0, 0], [4000, 4000, 2, 0]] });
    expectCorrupt(decodeArena([craft(routesL2)], GROUND), /a vertex of level 2 in a level-≤ 1 chunk/);
    for (const [chunkLevel, vertexLevel] of [[2, 3], [2, 1], [3, 2], [4, 3]] as const) {
      const wrong = craft({ routes: false, level: chunkLevel, key: '', vertices: [[1000, 2000, vertexLevel, 0]] });
      expectCorrupt(decodeArena([craft(square()), wrong], GROUND), new RegExp(`a vertex of level ${vertexLevel} in a level-${chunkLevel} chunk`));
    }
  });

  it('face rows that do not name one ring each are a corrupt cache', () => {
    // A key that is not its ring's own; the clockwise (outside) ring as an outer ring; one ring claimed twice; no ring.
    expectCorrupt(decodeArena([craft(square({ faces: [[0, 1, 3, 0, 0, 0, []]] }))], GROUND), /not its ring's own key/);
    expectCorrupt(decodeArena([craft(square({ faces: [[0, 0, 2, 0, 0, 0, []]] }))], GROUND), /not counter-clockwise/);
    expectCorrupt(decodeArena([craft(square({ faces: [[0, 0, 1, 0, 0, 0, []], [0, 0, 1, 0, 0, 0, []]] }))], GROUND), /claim one ring/);
    expectCorrupt(decodeArena([craft(square({ faces: [[0, 0, 3, 0, 0, 0, []]] }))], GROUND), /does not exist/);
    // An L1 face whose parent cannot be found: an L1 face row inside a square with no L0 face record.
    expectCorrupt(decodeArena([craft(square({ faces: [[1, 0, 1, 0, 0, 0, []]] }))], GROUND), /no L0 face record/);
  });

  // PLAT_FUZZ_RUNS draws (C-0057: the PR size 10⁴ when unset, the nightly tier's 10⁶), read through fast-check's global
  // configuration as the bar files read it, so the tiers widen it (checks/M0-a-15-notes.md note 11; it ran a fixed 300).
  // About 1 s at 10⁴ on one worker here (informative only), so the nightly size gets an explicit timeout.
  it('decodeArena never throws: any bytes give the arena or the typed corrupt cache (fast-check, PLAT_FUZZ_RUNS draws)', () => {
    const runs = fc.readConfigureGlobal().numRuns ?? 10_000;
    let drawn = 0;
    fc.assert(
      fc.property(fc.nat({ max: block.length - 1 }), fc.nat(), fc.integer({ min: 0, max: 2 }), fc.nat({ max: 255 }), (i, at, mode, value) => {
        drawn++;
        const src = block[i].bytes;
        const k = at % src.length;
        let bytes: Uint8Array;
        if (mode === 0) {
          bytes = src.slice();
          bytes[k] = value;
        } else if (mode === 1) {
          bytes = src.slice(0, k);
        } else {
          bytes = Uint8Array.from([...src.slice(0, k), value, ...src.slice(k)]);
        }
        const chunks = block.slice();
        chunks[i] = rehash(block[i], bytes);
        const r = decodeArena(chunks, p.key);
        expect(r.ok || isCorruptCache(r)).toBe(true);
      }),
      { numRuns: runs },
    );
    expect(drawn).toBe(runs);
  }, 300_000);
});
