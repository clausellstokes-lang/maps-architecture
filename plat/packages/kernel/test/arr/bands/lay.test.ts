// M0-a-09 hardening round S22, LINE 3 (ruling (d); review-2 S-2, S-3, S-4, S-9, S-10; review-3 T-5; review-4 U-13): THE LAY —
// bandUnion.ts `layOne`: the commit's own engine run on ONE face inside an open batch, on a view of its transaction, the
// built faces read back and everything put back. Unserved. The pins:
//   (i)    NOTHING LEFT BEHIND, in an L1 batch whose work stands one unit under its limit: the arena's bits and state, the
//          batch's work (total and every count), `failed`, `closed`, `op`, warnings, journal, chain journal, log, its frame
//          count and the index batch log, the arena's closings and last-read diagnostics; what insertChain was handed during
//          the lay is not the batch, and `isOpenTx` of it is false; the batch then commits — on line 8's fixtures, on 100
//          B-FUZZ chord networks with three S8-style cuts, and on an arena holding a committed corridor beside the face;
//   (ii)   S-2: a face whose every outline piece collapses reads back F's own L1 rings, never X;
//   (iii)  S-3: an unowned face lays ok, its rows naming a fixed placeholder;
//   (iv)   S-8: every ring of the lay is a ring of a face BandResult.blocks names, or of F where it is whole — read from the
//          lay's BandResult through the debug hook, the faces' walks by this file's own reading;
//   (v)    S-9: one X a lay — bufferParts (arr/buffer.ts, as kerb.ts imports it) is called 0 times in a lay of a handed read;
//   (vi)   a built face whose hole touches its outer ring at a vertex reads back as two simple loops;
//   (vii)  the view's E_WORK_LIMIT is its own;
//   (viii) THE KEY-LIST PIN: OpenTx's keys are the view's classed list — at compile time (bandUnion.ts VIEW_KEYS_CLASSED; the
//          planted fields below, which `corepack pnpm build` compiles) and at run time on a declared and a callback batch;
//   (ix)   kerb.ts and bandUnion.ts evaluate in both import orders.
import fc from 'fast-check';
import { afterEach, describe, expect, it, vi } from 'vitest';

const rec = vi.hoisted(() => ({
  bufferParts: 0,
  watching: false,
  /** tx/state.ts's isOpenTx (set below: the mock's factory cannot import it, a cycle). */
  isOpen: (_o: object): boolean => true,
  handed: [] as { tx: object; open: boolean; entities: string[] }[],
}));

vi.mock('../../../src/arr/buffer.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/arr/buffer.js')>();
  return { ...real, bufferParts: (...a: Parameters<typeof real.bufferParts>) => { rec.bufferParts += 1; return real.bufferParts(...a); } };
});
vi.mock('../../../src/insert/insertChain.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/insert/insertChain.js')>();
  return {
    ...real,
    insertChain: (...a: Parameters<typeof real.insertChain>) => {
      // read as the insertion is handed it, the lay under way
      if (rec.watching) rec.handed.push({ tx: a[0], open: rec.isOpen(a[0]), entities: a[2].map((r) => `${r.role} ${String(r.entity)}`) });
      return real.insertChain(...a);
    },
  };
});

import type { FaceId } from '../../../src/arena/index.js';
import { bandClosings, layOne, setLayHook, UNOWNED, VIEW_KEYS_CLASSED, VIEW_OWN, VIEW_SHARED, type LayRecord, type SameKeys, type ViewKey } from '../../../src/arr/bandUnion.js';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import { exactRead, kerbCensus, readKerb } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import { insertChain } from '../../../src/insert/index.js';
import { chainJournal } from '../../../src/insert/stretch.js';
import { ok, type KernelResult } from '../../../src/num/index.js';
import { kernelOp, setOwner, tx, type Overlay } from '../../../src/tx/index.js';
import { chargeTx, isOpenTx, type OpenTx } from '../../../src/tx/state.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { bits } from '../../tx/support.js';
import { chordArb, corpusNet, cutArb, faceAtXY, FIXTURES, HARD, laneIn, liveL1, ownAll, tableWidths, wayIn, type Built } from './corpus.js';
import { area2Of, AT_S9, commit, framed, normals, P, readIn, ringsOf, spec, state } from './support.js';

rec.isOpen = isOpenTx;

afterEach(() => {
  setLayHook(null);
  rec.watching = false;
  rec.handed = [];
});

const text = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (x instanceof Map ? [...(x as Map<unknown, unknown>).entries()] : x instanceof Set ? [...(x as Set<unknown>)] : x));

/** The batch's declared limit in these pins; its work is taken to one unit under it before anything is laid. */
const LIMIT = 1_000_000;

/** Everything pin (i) compares around a lay. */
function around(t: OpenTx): Record<string, unknown> {
  const p = t.plat;
  return {
    bits: bits(p), state: state(p), work: t.work.total, counts: text(t.work.counts), failed: t.failed, closed: t.closed, op: t.op,
    warnings: text(t.warnings), journal: text(t.journal), chain: text(chainJournal(t)), log: text(t.log),
    frames: t.batch.stack.length, index: t.indexLog?.writes.length, closings: bandClosings(p), last: kerbCensus(p),
  };
}

/** One face read and laid in the batch `o`, pin (i) asserted around the lay. */
function layIn(o: Overlay, b: Built, f: FaceId, at: string): KernelResult<Ring[]> {
  const t = o as OpenTx;
  // a served read first, so that the last-read diagnostic holds a record
  readKerb(o, f, b.ws);
  const x = exactRead(o, f, b.ws);
  if (!x.ok) throw new Error(`test: ${at}: the exact read refused ${x.code} ${x.detail}`);
  if (t.work.total < LIMIT - 1) chargeTx(t, 'test.spent', LIMIT - 1 - t.work.total);
  const before = around(t);
  rec.handed = [];
  rec.watching = true;
  const parts = rec.bufferParts;
  const r = layOne(o, f, x.value, b.ws);
  rec.watching = false;
  // (v) S-9
  expect(rec.bufferParts - parts, `${at}: bufferParts calls`).toBe(0);
  const after = around(t);
  for (const k of Object.keys(before)) expect(after[k] === before[k] || text(after[k]) === text(before[k]), `${at}: ${k}`).toBe(true);
  expect(after.last, `${at}: the last-read record`).toBe(before.last);
  expect([t.failed, t.closed, isOpenTx(t)]).toEqual([null, false, true]);
  for (const h of rec.handed) {
    expect(h.tx, `${at}: what the insertion was handed`).not.toBe(o);
    expect(h.open, `${at}: the view is not minted`).toBe(false);
    // shared and own fields, as classed: an own object is never the batch's, a shared field always is
    const v = h.tx as unknown as Record<string, unknown>;
    for (const k of ['work', 'warnings', 'journal', 'log'] as const) expect(v[k] === t[k], `${at}: the view's own ${k}`).toBe(false);
    for (const k of VIEW_SHARED) if (k !== 'prepared') expect(v[k] === t[k], `${at}: the shared ${k}`).toBe(true);
    expect([v.level, v.op, v.closed], `${at}: its level, op and end`).toEqual([2, 'lay', true]);
  }
  return r;
}

/** Every live L1 face laid in one L1 batch one unit under its limit; the batch then commits. */
function layAll(b: Built, at: string, faces: readonly FaceId[] = liveL1(b.p)): { laid: number; refused: number; inserted: number } {
  const out = { laid: 0, refused: 0, inserted: 0 };
  const v = b.p.version;
  const r = tx(b.p, spec(1, { workLimit: LIMIT }), (o) => {
    for (const f of faces) {
      if (layIn(o, b, f, `${at} face ${String(f)}`).ok) out.laid += 1;
      else out.refused += 1;
      out.inserted += rec.handed.length;
    }
    return setOwner(o, faces.slice(0, 1), 'block:after');
  });
  expect(r.ok, `${at}: the batch commits`).toBe(true);
  expect(b.p.version, at).toBeGreaterThan(v);
  return out;
}

describe('LINE 3: the lay of one face inside an open batch', () => {
  it('(i), (v) nothing left behind on line 8\'s fixtures, one unit under the batch\'s work limit', () => {
    let inserted = 0;
    for (const [name, build] of Object.entries(FIXTURES)) {
      const n = layAll(build(), name);
      expect(n.refused, name).toBe(0);
      inserted += n.inserted;
    }
    expect(inserted).toBeGreaterThan(20);
  });

  it('(i), (v) nothing left behind on 100 B-FUZZ chord networks with three S8-style cuts each', { timeout: HARD }, () => {
    const sum = { laid: 0, refused: 0, inserted: 0 };
    fc.assert(
      fc.property(fc.array(chordArb, { minLength: 1, maxLength: 3 }), fc.array(cutArb, { minLength: 3, maxLength: 3 }), (chords, cuts) => {
        const n = layAll(corpusNet(chords, cuts), `network ${JSON.stringify(chords)} cuts ${JSON.stringify(cuts)}`);
        sum.laid += n.laid;
        sum.refused += n.refused;
        sum.inserted += n.inserted;
      }),
      { numRuns: 100 },
    );
    console.info(`LAY corpus: 100 networks, ${String(sum.laid)} faces laid, ${String(sum.refused)} lays refused, ${String(sum.inserted)} insertChain calls`);
    expect(sum.laid).toBeGreaterThan(200);
  });

  it('(i) on an arena holding a committed corridor beside the face', () => {
    const b = FIXTURES.holeSlit();
    const inner = faceAtXY(b.p, [2000, 2000]);
    const outer = faceAtXY(b.p, [500, 500]);
    commit(b.p, 2, (o) => corridorUnion(o, [inner], b.ws), AT_S9);
    const n = layAll(b, 'beside a committed corridor', [outer]);
    expect(n).toMatchObject({ laid: 1, refused: 0 });
    expect(n.inserted).toBeGreaterThan(0);
  });

  it('(ii) S-2: a face whose every outline piece collapses is read back as its own L1 rings, never X', () => {
    // a narrow lane ending on a width-less line from below at 60°: its flat end's corner stands 5 cm inside the face above,
    // a triangle whose every side is under the attraction distance — the insertion folds the piece to one point
    const p = framed();
    wayIn(p, 'way:z', [[0, 2000], [4000, 2000]]);
    ownAll(p);
    laneIn(p, [2000, 1000], 'lane:1', [[845, 0], [2000, 2000]]);
    const b: Built = { p, ws: tableWidths({ 'lane:1': { halfWidthCm: 10, ends: 'round' } }) };
    const f = faceAtXY(p, [2000, 3000]);
    const own: Ring[] = [[P(0, 2000), P(2000, 2000), P(4000, 2000), P(4000, 4000), P(0, 4000)]];
    let seen: LayRecord['result'] | null = null;
    setLayHook((r) => {
      seen = r.result;
    });
    const got = readIn(p, 1, (o) => {
      const x = exactRead(o, f, b.ws);
      if (!x.ok) throw new Error('test: refused');
      return { x: x.value, r: layOne(o, f, x.value, b.ws) };
    });
    expect(got.x.spines.size, 'the face is laid, not skipped').toBe(1);
    expect(got.x.kerb).not.toEqual(own);
    expect(seen).toMatchObject({ ok: true, value: { whole: [f], blocks: [] } });
    expect(got.r).toMatchObject({ ok: true, value: own });
  });

  it('(iii) S-3: an unowned face lays ok, its rows naming the placeholder; an owned one its owner', () => {
    const entities = (owned: boolean): { r: KernelResult<Ring[]>; names: string[] } => {
      const p = framed();
      wayIn(p, 'way:0', [[0, 2000], [4000, 2000]]);
      wayIn(p, 'way:1', [[2000, 0], [2000, 4000]]);
      if (owned) ownAll(p);
      const b: Built = { p, ws: tableWidths({ 'way:0': { halfWidthCm: 80, ends: 'round' }, 'way:1': { halfWidthCm: 80, ends: 'round' } }) };
      const f = faceAtXY(p, [1000, 1000]);
      expect(p.faces[1].owner[f] >= 0).toBe(owned);
      const r = readIn(p, 1, (o) => layIn(o, b, f, 'crossing'), { workLimit: LIMIT });
      return { r, names: [...new Set(rec.handed.flatMap((h) => h.entities))].sort() };
    };
    const free = entities(false);
    expect(free.r).toEqual({ ok: true, value: [[P(0, 0), P(1920, 0), P(1920, 1920), P(0, 1920)]], warnings: [] });
    expect(free.names).toEqual([`corridor_split ${UNOWNED}`, `kerb ${UNOWNED}`]);
    const owned = entities(true);
    expect(owned.r).toEqual(free.r);
    expect(owned.names).toEqual(['corridor_split district:1', 'kerb district:1']);
  });

  it('(iv) S-8: every ring of a lay is a ring of a face its BandResult.blocks names, or of F where whole', { timeout: HARD }, () => {
    // read in the hook, before anything is undone: the named faces' walks (support.ts `ringsOf`)
    let named: { walks: LatticePoint[][]; whole: boolean; blocks: number; bands: number } | null = null;
    let faces = 0;
    let blocks = 0;
    let bands = 0;
    const one = (b: Built, f: FaceId, at: string): void => {
      setLayHook(({ face, view, result }) => {
        if (!result.ok) return;
        const { whole, blocks: bs, band } = result.value;
        named = { walks: whole.includes(face) ? ringsOf(b.p, 1, face) : bs.flatMap((c) => ringsOf(b.p, view.level, c)), whole: whole.includes(face), blocks: bs.length, bands: band.length };
      });
      named = null;
      const r = readIn(b.p, 1, (o) => {
        const x = exactRead(o, f, b.ws);
        return x.ok ? layOne(o, f, x.value, b.ws) : null;
      });
      const got = named as { walks: LatticePoint[][]; whole: boolean; blocks: number; bands: number } | null;
      if (r === null || !r.ok || got === null) return;
      faces += 1;
      blocks += got.blocks;
      bands += got.bands;
      // the same area, every vertex and every edge's ends on the named walks; ring for ring where every walk is simple
      expect(area2Of(r.value), `${at}: area`).toBe(area2Of(got.walks));
      const on = new Set(got.walks.flat().map((q) => `${String(q.x)},${String(q.y)}`));
      for (const q of r.value.flat()) expect(on.has(`${String(q.x)},${String(q.y)}`), `${at}: (${String(q.x)}, ${String(q.y)})`).toBe(true);
      if (got.walks.every((w) => new Set(w.map((q) => `${String(q.x)},${String(q.y)}`)).size === w.length)) expect(normals(r.value).sort(), at).toEqual(normals(got.walks).sort());
    };
    for (const [name, build] of Object.entries(FIXTURES)) {
      const b = build();
      for (const f of liveL1(b.p)) one(b, f, `${name} face ${String(f)}`);
    }
    fc.assert(
      fc.property(fc.array(chordArb, { minLength: 1, maxLength: 3 }), (chords) => {
        const b = corpusNet(chords, []);
        for (const f of liveL1(b.p)) one(b, f, `network ${JSON.stringify(chords)} face ${String(f)}`);
      }),
      { numRuns: 100 },
    );
    expect(faces).toBeGreaterThan(100);
    expect(blocks).toBeGreaterThan(100);
    expect(bands, 'band faces stood beside them').toBeGreaterThan(100);
  });

  it('(vi) a built face whose hole touches its outer ring at a vertex reads back as two simple loops', () => {
    // a width-less diamond hanging from the frame at (2000, 0): the face round it walks (2000, 0) twice; a way at the top
    // makes the engine write inside the face
    const p = framed();
    wayIn(p, 'way:s', [[0, 3500], [4000, 3500]]);
    wayIn(p, 'way:d', [[2000, 0], [2600, 700], [2000, 1400], [1400, 700]], true);
    ownAll(p);
    const b: Built = { p, ws: tableWidths({ 'way:s': { halfWidthCm: 100, ends: 'round' } }) };
    const f = faceAtXY(p, [500, 2500]);
    let walk: LatticePoint[][] = [];
    setLayHook(({ view, result }) => {
      if (result.ok) walk = result.value.blocks.flatMap((c) => ringsOf(p, view.level, c));
    });
    const r = readIn(p, 1, (o) => {
      const x = exactRead(o, f, b.ws);
      if (!x.ok) throw new Error('test: refused');
      return layOne(o, f, x.value, b.ws);
    });
    expect(walk.length, 'one walk').toBe(1);
    expect(walk[0].filter((q) => q.x === 2000 && q.y === 0).length, 'twice through (2000, 0)').toBe(2);
    expect(r).toEqual({ ok: true, value: [[P(0, 0), P(2000, 0), P(4000, 0), P(4000, 3400), P(0, 3400)], [P(2000, 0), P(1400, 700), P(2000, 1400), P(2600, 700)]], warnings: [] });
  });

  it('(vii) the view\'s E_WORK_LIMIT is its own: a lay past a planted limit refuses, the batch and its next op unaffected', () => {
    const b = FIXTURES.oblique();
    const f = faceAtXY(b.p, [2000, 3000]);
    const r = tx(b.p, spec(1, { workLimit: LIMIT }), (o) => {
      const t = o as OpenTx;
      const x = exactRead(o, f, b.ws);
      if (!x.ok) throw new Error('test: refused');
      const before = around(t);
      for (const workLimit of [0, 5, 20]) {
        const l = layOne(o, f, x.value, b.ws, { workLimit });
        expect(l).toMatchObject({ ok: false, code: 'E_WORK_LIMIT' });
        expect(around(t)).toEqual(before);
      }
      expect([t.failed, t.work.total, t.workLimit]).toEqual([null, 0, LIMIT]);
      expect(layOne(o, f, x.value, b.ws).ok).toBe(true);
      return insertChain(o, [P(0, 3000), P(4000, 3000)], [{ role: 'way', entity: 'way:next' }], 'mandatory');
    });
    expect(r.ok).toBe(true);
  });
});

/** OpenTx with a planted field, and without one of its own: neither is the classed list (compiled by `corepack pnpm build`). */
type Gained = OpenTx & { planted: number };
type Lost = Omit<OpenTx, 'indexLog'>;
// @ts-expect-error a field OpenTx gains is not classed: the pin's `true` does not compile
const gained: SameKeys<keyof Gained, ViewKey> = true;
// @ts-expect-error a field OpenTx loses is still classed: the pin's `true` does not compile
const lost: SameKeys<keyof Lost, ViewKey> = true;

describe('LINE 3 (viii), (ix): the key-list pin; the import cycle', () => {
  it('the classed list is OpenTx\'s keys: once each at compile time, and at run time on a callback and on a declared batch (neither carries `prepared`)', () => {
    expect([VIEW_KEYS_CLASSED, gained, lost]).toEqual([true, true, true]);
    const classed = [...VIEW_SHARED, ...VIEW_OWN].sort();
    expect(new Set(classed).size).toBe(classed.length);
    const live = classed.filter((k) => k !== 'prepared');
    const p = framed();
    const seen: string[][] = [];
    const look = (o: Overlay): KernelResult<null> => {
      seen.push(Object.keys(o).sort());
      return ok(null);
    };
    expect(tx(p, spec(1), look).ok).toBe(true);
    expect(tx(p, spec(1, { ops: [kernelOp('setOwner', [1, 0], 0, look)] })).ok).toBe(true);
    expect(seen).toEqual([live, live]);
    // `prepared` is declared and refused at M0 (tx.ts `open`): no live transaction carries it
    expect(() => tx(p, spec(1, { prepared: [] }), look)).toThrow("notBuilt('M3a')");
  });

  it('a transaction with one key more or fewer than the list is told apart by the runtime half', () => {
    const p = framed();
    tx(p, spec(1), (o) => {
      const keys = (x: object): string => Object.keys(x).sort().join();
      const live = [...VIEW_SHARED, ...VIEW_OWN].filter((k) => k !== 'prepared').sort().join();
      expect(keys(o)).toBe(live);
      expect(keys({ ...o, planted: 1 })).not.toBe(live);
      return ok(null);
    });
  });

  it('kerb.ts ↔ bandUnion.ts evaluate in both import orders', async () => {
    for (const order of [['kerb', 'bandUnion'], ['bandUnion', 'kerb']] as const) {
      vi.resetModules();
      const mods: Record<string, Record<string, unknown>> = {};
      for (const m of order) mods[m] = (await import(m === 'kerb' ? '../../../src/arr/kerb.js' : '../../../src/arr/bandUnion.js')) as Record<string, unknown>;
      expect([typeof mods.kerb.kerb, typeof mods.kerb.ladderRead, typeof mods.bandUnion.layOne, typeof mods.bandUnion.bandCore], order.join(' then ')).toEqual(['function', 'function', 'function', 'function']);
    }
  });
});

