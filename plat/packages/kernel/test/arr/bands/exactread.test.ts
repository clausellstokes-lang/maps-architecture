// M0-a-09 hardening round S22, LINE 2 (J742 R-B; DESIGN-10; the round 2B review's R-14): THE EXACT READ — kerb.ts `exactRead`,
// the ladder's first rung as a READ: X(F) (rounds S18 / S19) with the spine map and the splits the engine lays, refusing typed.
// Unserved: no kernel module serves it in this round. The pins:
//   (i)   its region is exactRegionOfKey(exactKeyContentOfRead(readFace(…))) byte for byte, both contact flags, on every live
//         L1 face of line 8's fixtures and of the corpus (B-FUZZ chord networks with three S8-style cuts);
//   (ii)  it calls insertChain, opSave, mark and undoTo 0 times (dryrun.test.ts's vi.mock form) and leaves the arena's bits and
//         state, the last-read diagnostic (`kerbCensus`: the very record) and the batch's work, warnings and journal as they were;
//   (iii) DESIGN-10: on a face with one reaching vertex-only spine and no edge spine, its spine map holds that spine — so the
//         engine lays the face instead of skipping it;
//   (iv)  its splits are splitsOn over X on a fresh readFace, on faces re-read after a T was added from the other side;
//   (v)   R-14: where the one region engine refuses (a mock of onePass.ts's `cutRegion` that returns E_INVARIANT with one of
//         its texts) exactRegion throws that text and the read REFUSES, E_INVARIANT with it verbatim; ENGINE_REFUSALS is
//         pinned whole and is every `check` of the engine's source; a throw that is no listed check (a widths callback's)
//         propagates. That the check sees a planted crossing is onepass.test.ts's (`piecesCross`);
//   (vi)  (round S23) WHAT `kerb` SERVES ON A SWITCHED ARENA: the exact read; where that refuses, the construction's read, and
//         its refusal verbatim where both do.
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';

const counts = vi.hoisted(() => ({ insertChain: 0, opSave: 0, mark: 0, undoTo: 0 }));
/** The refusal `cutRegion` gives instead of its region, when set. */
const engine = vi.hoisted(() => ({ refuse: null as { code: 'E_INVARIANT' | 'E_OUT_OF_RANGE'; detail: string } | null }));

vi.mock('../../../src/arr/onePass.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/arr/onePass.js')>();
  return {
    ...real,
    cutRegion: (...a: Parameters<typeof real.cutRegion>): ReturnType<typeof real.cutRegion> => (engine.refuse === null ? real.cutRegion(...a) : { ok: false, ...engine.refuse }),
  };
});
/** bufferParts refuses its next `refuse` calls (the plant of (vi)): the exact read's come first. */
const buffer = vi.hoisted(() => ({ refuse: 0 }));

vi.mock('../../../src/insert/insertChain.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/insert/insertChain.js')>();
  return { ...real, insertChain: (...a: Parameters<typeof real.insertChain>) => { counts.insertChain += 1; return real.insertChain(...a); } };
});
vi.mock('../../../src/arr/buffer.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/arr/buffer.js')>();
  return {
    ...real,
    bufferParts: (...a: Parameters<typeof real.bufferParts>): ReturnType<typeof real.bufferParts> => {
      if (buffer.refuse === 0) return real.bufferParts(...a);
      buffer.refuse -= 1;
      return { ok: false, code: 'E_DEGENERATE', detail: `planted ${String(buffer.refuse)}` };
    },
  };
});
vi.mock('../../../src/faces/common.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/faces/common.js')>();
  return { ...real, opSave: (...a: Parameters<typeof real.opSave>) => { counts.opSave += 1; return real.opSave(...a); } };
});
vi.mock('../../../src/tx/frames.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/tx/frames.js')>();
  return {
    ...real,
    mark: (...a: Parameters<typeof real.mark>) => { counts.mark += 1; return real.mark(...a); },
    undoTo: (...a: Parameters<typeof real.undoTo>) => { counts.undoTo += 1; real.undoTo(...a); },
  };
});

import type { FaceId } from '../../../src/arena/index.js';
import { ENGINE_REFUSALS } from '../../../src/arr/onePass.js';
import { exactKeyContentOfRead, exactRead, exactRegion, exactRegionOfKey, kerb, kerbCensus, readFace, readKerb, setServedMode, splitsOn, type Spine } from '../../../src/arr/kerb.js';
import { bits } from '../../tx/support.js';
import { type Built, chordArb, corpusNet, cutArb, faceAtXY, FIXTURES, HARD, laneIn, liveL1, NETS, ownAll, tableWidths, wayIn } from './corpus.js';
import { framed, network, P, readIn, state, widthsOf } from './support.js';

const text = (v: unknown): string => JSON.stringify(v, (_k, x: unknown) => (x instanceof Map ? [...(x as Map<unknown, unknown>).entries()] : x));

/** Pins (i), (ii) and (iv) on one face, both flags; the count of its splits. */
function check(b: Built, f: FaceId, at: string): number {
  let splits = 0;
  readIn(b.p, 1, (o) => {
    // a served read first, so that the diagnostic holds a record to keep
    readKerb(o, f, b.ws);
    for (const contacts of [true, false]) {
      const last = kerbCensus(b.p);
      const before = { bits: bits(b.p), work: o.work.total, counts: text(o.work.counts), warnings: text(o.warnings), journal: text(o.journal) };
      const c0 = { ...counts };
      const r = exactRead(o, f, b.ws, undefined, contacts);
      expect(counts, `${at}: insertChain, opSave, mark, undoTo calls`).toEqual(c0);
      expect(kerbCensus(b.p), `${at}: the last-read record`).toBe(last);
      expect({ bits: bits(b.p), work: o.work.total, counts: text(o.work.counts), warnings: text(o.warnings), journal: text(o.journal) }, `${at}: the arena and the batch`).toEqual(before);
      const g = readFace(b.p, f, b.ws, new Map(), contacts);
      const c = exactKeyContentOfRead(g, contacts);
      expect(c.ok, at).toBe(true);
      if (!c.ok) continue;
      const X = exactRegionOfKey(c.value);
      const spines = new Map<string, Spine>([...g.spines, ...g.through.filter((s) => c.value.reaching.includes(s.key)).map((s) => [s.key, s] as const)]);
      const sp = splitsOn(b.p, g.edges, spines, X);
      if (!sp.ok) {
        expect([r.ok, r.ok ? '' : r.code, r.ok ? '' : r.detail], at).toEqual([false, sp.code, sp.detail]);
        continue;
      }
      expect(r.ok, at).toBe(true);
      if (!r.ok) continue;
      expect(text(r.value.region), `${at}: the region is X`).toBe(text(X));
      expect([...r.value.spines.keys()].sort(), `${at}: the spine map`).toEqual([...spines.keys()].sort());
      expect(text(r.value.splits), `${at}: the splits`).toBe(text(sp.value.splits));
      expect(text(r.value.kerb), `${at}: the region with the splits' ends`).toBe(text(sp.value.rings));
      expect(r.value.warnings, at).toEqual([]);
      if (g.through.length === 0) expect(r.value.census, at).toBeUndefined();
      else expect(text(r.value.census), at).toBe(text({ base: { ok: true, value: c.value.edgeRegion, warnings: [] }, reaching: c.value.reaching }));
      splits += r.value.splits.length;
    }
    return null;
  });
  return splits;
}

describe('LINE 2: the exact read — X with its spine map and splits, writing nothing, refusing typed', () => {
  it('(i), (ii), (iv) every live L1 face of line 8\'s fixtures', () => {
    let splits = 0;
    for (const [name, build] of Object.entries(FIXTURES)) {
      const b = build();
      const s0 = state(b.p);
      for (const f of liveL1(b.p)) splits += check(b, f, `${name} face ${String(f)}`);
      expect(state(b.p), name).toBe(s0);
    }
    expect(splits).toBeGreaterThan(0);
  });

  it(`(i), (ii), (iv) the corpus: ${String(NETS)} B-FUZZ chord networks, three S8-style cuts each`, { timeout: HARD }, () => {
    let faces = 0;
    fc.assert(
      fc.property(fc.array(chordArb, { minLength: 1, maxLength: 3 }), fc.array(cutArb, { minLength: 3, maxLength: 3 }), (chords, cuts) => {
        const b = corpusNet(chords, cuts);
        for (const f of liveL1(b.p)) {
          check(b, f, `network ${JSON.stringify(chords)} cuts ${JSON.stringify(cuts)} face ${String(f)}`);
          faces += 1;
        }
      }),
      { numRuns: NETS },
    );
    expect(faces).toBeGreaterThan(NETS);
  });

  it('(iii) DESIGN-10: a face with one reaching vertex-only spine and no edge spine holds that spine in its map', () => {
    // a width-less line, a lane ending on it from below: the face above touches the lane at its end vertex alone
    const b = FIXTURES.oblique();
    const f = faceAtXY(b.p, [2000, 3000]);
    const g = readFace(b.p, f, b.ws);
    expect([[...g.spines.keys()], g.through.map((s) => s.key)]).toEqual([[], ['way:lane:1']]);
    const r = readIn(b.p, 1, (o) => exactRead(o, f, b.ws));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([...r.value.spines.keys()]).toEqual(['way:lane:1']);
    expect(r.value.census?.reaching).toEqual(['way:lane:1']);
    // the lane's end is a junction end, flat: its square end's corner (1913, 2050) stands inside the face
    expect(r.value.kerb).toEqual([[P(0, 2000), P(1884, 2000), P(1913, 2050), P(2000, 2000), P(4000, 2000), P(4000, 4000), P(0, 4000)]]);
  });

  it('(iv) the splits of a face re-read after a T added from the other side: a new split at the T, on X', () => {
    const p = framed();
    wayIn(p, 'way:s', [[0, 2000], [4000, 2000]]);
    ownAll(p);
    const b: Built = { p, ws: tableWidths({ 'way:s': { halfWidthCm: 200, ends: 'round' }, 'lane:t': { halfWidthCm: 100, ends: 'round' } }) };
    const upper = (): FaceId => faceAtXY(p, [2000, 3000]);
    const before = readIn(p, 1, (o) => exactRead(o, upper(), b.ws));
    expect(before.ok && before.value.splits).toEqual([]);
    laneIn(p, [2000, 1000], 'lane:t', [[1500, 0], [1500, 2000]]);
    check(b, upper(), 'after the T');
    const after = readIn(p, 1, (o) => exactRead(o, upper(), b.ws));
    // §3.7's T-junction clause: one split from J = (1500, 2000) to the foot of its perpendicular on the region's edge
    expect(after.ok && after.value.splits).toEqual([[P(1500, 2000), P(1500, 2200)]]);
    expect(after.ok && after.value.kerb).toEqual([[P(0, 2200), P(1500, 2200), P(4000, 2200), P(4000, 4000), P(0, 4000)]]);
    expect(after.ok && after.value.region).toEqual([[P(0, 2200), P(4000, 2200), P(4000, 4000), P(0, 4000)]]);
  });

  it('(v) R-14: the engine refuses, two pieces crossing — exactRegion throws its text; the read refuses typed, never throws', () => {
    const n = network([{ a: 500, b: 8500, hw: 60, knots: null, ends: 'round' }, { a: 4300, b: 11_900, hw: 120, knots: null, ends: 'round' }]);
    const b: Built = { p: n.p, ws: widthsOf(n.table) };
    const f = liveL1(b.p)[0];
    const c = exactKeyContentOfRead(readFace(b.p, f, b.ws), true);
    if (!c.ok) throw new Error('test: the key refused');
    const parts = c.value.spines.flatMap((s) => s.parts);
    expect(parts.length).toBeGreaterThan(0);
    for (const detail of ENGINE_REFUSALS) {
      engine.refuse = { code: 'E_INVARIANT', detail };
      expect(() => exactRegion(c.value.rings, parts), detail).toThrow(`tx: ${detail}`);
      expect(readIn(b.p, 1, (o) => exactRead(o, f, b.ws)), detail).toEqual({ ok: false, code: 'E_INVARIANT', detail });
    }
    // a refusal that is no text of the engine's own is a programming error here, for no lattice ring leaves the lattice
    engine.refuse = { code: 'E_OUT_OF_RANGE', detail: 'x' };
    expect(() => readIn(b.p, 1, (o) => exactRead(o, f, b.ws))).toThrow('tx: x');
    engine.refuse = null;
    expect(readIn(b.p, 1, (o) => exactRead(o, f, b.ws)).ok).toBe(true);
  });

  it('(v) ENGINE_REFUSALS verbatim, and every `check` of the engine’s source names one of them; a throw that is no listed check propagates', () => {
    const texts = ['cutRegion: a face cycle that does not close', 'cutRegion: the kept boundary does not close', 'cutRegion: two pieces cross at no vertex'];
    expect(ENGINE_REFUSALS).toEqual(texts);
    const src = readFileSync(new URL('../../../src/arr/onePass.ts', import.meta.url), 'utf8');
    const named = new Map([...src.matchAll(/^const (\w+) = '(cutRegion: [^']*)';$/gm)].map((m) => [m[1], m[2]]));
    const checks = [...src.matchAll(/ check\(.*, (\w+)\);$/gm)].map((m) => named.get(m[1]));
    // the pieces before the walks; a cycle's bound in both walks of the cycles, a boundary's after both of its steps
    expect(checks.sort()).toEqual([texts[0], texts[0], texts[1], texts[1], texts[2]]);
    expect([...src.matchAll(/ check\(/g)]).toHaveLength(5);
    const b = FIXTURES.reach();
    expect(() => readIn(b.p, 1, (o) => exactRead(o, liveL1(b.p)[0], () => {
      throw new Error('planted: widths threw');
    }))).toThrow('planted: widths threw');
  });
});

describe('LINE 3 of round S23: what `kerb` serves on a switched arena', () => {
  it('(vi) the exact read on every face of line 8\'s fixtures and of the corpus; unswitched, the construction\'s', { timeout: HARD }, () => {
    let differ = 0;
    const look = (b: Built, at: string): void => {
      for (const f of liveL1(b.p)) {
        setServedMode(b.p, 'ladder');
        const [k, x] = readIn(b.p, 1, (o) => [kerb(o, f, b.ws), exactRead(o, f, b.ws)]);
        setServedMode(b.p, null);
        const [u, c] = readIn(b.p, 1, (o) => [kerb(o, f, b.ws), readKerb(o, f, b.ws)]);
        expect(k, `${at} face ${String(f)}`).toEqual(x.ok ? { ok: true, value: x.value.kerb, warnings: x.value.warnings } : null);
        expect(u, `${at} face ${String(f)}`).toEqual(c.ok ? { ok: true, value: c.value.kerb, warnings: c.value.warnings } : { ok: false, code: c.code, detail: c.detail });
        if (text(k) !== text(u)) differ += 1;
      }
    };
    for (const [name, build] of Object.entries(FIXTURES)) look(build(), name);
    fc.assert(fc.property(fc.array(chordArb, { minLength: 1, maxLength: 3 }), fc.array(cutArb, { minLength: 3, maxLength: 3 }), (chords, cuts) => look(corpusNet(chords, cuts), `network ${JSON.stringify(chords)} cuts ${JSON.stringify(cuts)}`)), { numRuns: NETS });
    expect(differ, 'faces the two reads give otherwise').toBeGreaterThan(0);
  });

  it('(vi) where the exact read refuses, the construction\'s read; where both do, the construction\'s refusal verbatim', () => {
    const b = FIXTURES.ring();
    const f = faceAtXY(b.p, [2000, 2000]);
    const serve = (refuse: number): ReturnType<typeof kerb> => {
      buffer.refuse = refuse;
      const r = readIn(b.p, 1, (o) => kerb(o, f, b.ws));
      expect(buffer.refuse, 'every planted refusal met').toBe(0);
      return r;
    };
    const base = serve(0);
    expect(base.ok).toBe(true);
    setServedMode(b.p, 'ladder');
    // the exact read's one part refused; then the construction's too
    expect(serve(1)).toEqual(base);
    expect(serve(2)).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: 'planted 0' });
    setServedMode(b.p, null);
  });
});
