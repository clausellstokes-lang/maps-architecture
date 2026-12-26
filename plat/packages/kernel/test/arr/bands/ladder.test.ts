// M0-a-09 hardening round S22, LINE 4 (rulings 'The ladder measured' 1, 3 – 5; Q4, Q8, Q10; review-4 U-2, U-4, U-5, U-12, U-18),
// restated by round S23 (LINES 3, 4: the read ladder and the lay left): THE COMMIT LADDER AND THE DEBUG SWITCH — kerb.ts
// `setServedMode`, `ladderLog`; bandUnion.ts `ladderCore`. Unserved: with the switch absent every arena is served the
// construction in one rung. The pins:
//   (i)   THE SECOND RUNG IS THE CONSTRUCTION'S OPERATION (U-2; population.ts `secondRungProblems`): on every operation the
//         population sent to the second rung (s22-rungs.json: the run's own at its seed, and the four bandUnions of seeds 3, 7
//         and 13 every one of which insertChain refuses on the exact read — M0-a-05's, and why the construction stays), the
//         arena before the second rung is bit for bit the arena before the first, and the result, the closings and the encoded
//         arena are those of the same operation on a copy, unswitched; the same with a planted first-rung refusal on
//         closing.test.ts's 'seed 20261011 draw 1109', on its planted outline of 'seed 1012 draw 3369' and on a network whose
//         construction closes an end along the run; and the second rung LOOKS AGAIN at such a face (`offRead`; notes row 267,
//         U-12): a kerb that no longer holds the run's vertex sends the end to be pinned first;
//   (ii)  THE EXIT: a work limit that `dropSpurs` exhausts on rung 1 dooms the batch as on the base; rung 2 is never entered;
//   (iv)  THE SWITCH IS ONE ARENA'S (its production half: switch-prod.test.ts; what `kerb` serves there: exactread.test.ts);
//   (v)   ONE RUN WHEN ABSENT: the engine's runs an operation, refused ones included; no exact read;
//   (vi)  THE CLOSINGS are cleared as each rung starts;
//   (vii) kerb.ts and bandUnion.ts evaluate in both import orders (lay.test.ts's (ix)); population.ts's `hausdorffFast` is
//         relation.ts's `hausdorff` (observer.test.ts's).
import { readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it, vi } from 'vitest';
import { idOf, type FaceId, type Plat } from '../../../src/arena/index.js';
import { bandClosings, bandUnion, ladderCore, outlinePieces, type BandResult } from '../../../src/arr/bandUnion.js';
import { corridorUnion } from '../../../src/arr/corridorUnion.js';
import { exactRead, kerb, ladderLog, openLadderLog, readKerb, setServedMode, type LadderLog, type SpineWidths } from '../../../src/arr/kerb.js';
import type { KernelResult } from '../../../src/num/index.js';
import { tx } from '../../../src/tx/index.js';
import type { OpenTx } from '../../../src/tx/state.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { bits } from '../../tx/support.js';
import { chordArb, FIXTURES, HARD, liveL1, NETS } from './corpus.js';
import { builtUpTo, hausdorffFast, runOp, secondRungProblems, type OpName } from './population.js';
import { hausdorff } from './relation.js';
import { AT_S9, edgesWithRole, firstBand, healthy, network, P, readIn, ringsOf, spec, state, wideNetwork, widthsOf, type Chord, type WideWay } from './support.js';

type Net = ReturnType<typeof network>;
/** A second-rung case (ladderfuzz.test.ts writes and re-makes the run's own): its family, draw, operation and input. */
interface Case {
  readonly family: 'main' | 'widened';
  readonly index: number;
  readonly op: 'kerb' | OpName;
  readonly face: number | null;
  readonly input: readonly Chord[] | readonly WideWay[];
}
const RUNGS = JSON.parse(readFileSync(new URL('./s22-rungs.json', import.meta.url), 'utf8')) as { readonly second: readonly Case[]; readonly elsewhere: readonly (Case & { readonly seed: number })[]; readonly unswitched: readonly { readonly family: string; readonly index: number; readonly ops: readonly string[]; readonly input: readonly Chord[] }[] };
const built = (c: { family: string; input: unknown }) => (): Net => (c.family === 'main' ? network(c.input as Chord[]) : wideNetwork(c.input as WideWay[]));

/** closing.test.ts's 'seed 20261011 draw 1109' (the B-CLOSE network). */
const DRAW_1109: Chord[] = [
  { a: 10_602, b: 8022, hw: 44, knots: null, ends: 'square' },
  { a: 14_369, b: 33, hw: 7, knots: null, ends: 'square' },
  { a: 15_061, b: 19, hw: 587, knots: [14, 240], ends: 'square' },
];
/** B-FUZZ seed 20261112 draw 72: the construction's operation closes one end along the run on this tree. */
const ALONG_72: Chord[] = [
  { a: 5130, b: 8036, hw: 5, knots: null, ends: 'square' },
  { a: 5817, b: 15, hw: 4, knots: [387, 530], ends: 'round' },
  { a: 14_960, b: 23, hw: 218, knots: null, ends: 'round' },
];
/** The widened family's seed 3 draw 2173: the construction's operation closes one end along the run, its piece a sliver. */
const ALONG_2173: WideWay[] = [
  { kind: 'bent', a: 1870, b: 2819, x: 1099, y: 3186, w: 1023, h: 651, hw: 156, knots: [96, 180], ends: 'round' },
  { kind: 'bent', a: 15540, b: 5917, x: 2920, y: 2121, w: 705, h: 1128, hw: 9, knots: [24, 45], ends: 'round' },
];
/** Draw 661: the exact read's operation closes one end along the run. */
const ALONG_661: Chord[] = [
  { a: 1861, b: 7966, hw: 383, knots: [516, 528], ends: 'round' },
  { a: 7866, b: 31, hw: 456, knots: null, ends: 'round' },
  { a: 15_225, b: 7969, hw: 14, knots: [143, 463], ends: 'square' },
];
/** Draw 675: both ways of reading it leave a spur, taken out by `dropSpurs`. */
const SPUR_675: Chord[] = [
  { a: 12_931, b: 48, hw: 449, knots: [339, 167], ends: 'square' },
  { a: 8108, b: 13_338, hw: 12, knots: [187, 335], ends: 'square' },
];

const REFUSE_FIRST = { firstRungRefuses: () => true };
/** What corridorUnion tells the engine. */
const CORRIDOR = (p: Plat, widths: SpineWidths): Parameters<typeof ladderCore>[2] => ({ widths, edgeRole: 'kerb', entityOf: (f) => idOf(p, p.faces[1].owner[f]), owner: null, vertexContacts: true });

describe('LINE 4 (i): the second rung is the construction\'s operation, on the arena the first found', () => {
  it('every operation the population sent to the second rung: the run\'s own, and the four bandUnions of other seeds', { timeout: HARD }, () => {
    expect(RUNGS.elsewhere.map((c) => [c.seed, c.index, c.op])).toEqual([[3, 931, 'bandUnion'], [3, 2377, 'bandUnion'], [7, 9995, 'bandUnion'], [13, 9735, 'bandUnion']]);
    for (const c of [...RUNGS.second.filter((q) => q.op !== 'kerb'), ...RUNGS.elsewhere]) {
      const s = secondRungProblems(built(c), c.op as OpName);
      expect(s.problems, `${c.family} ${String(c.index)} ${c.op}`).toEqual([]);
      expect(s.rung, `${c.family} ${String(c.index)} ${c.op}`).toBe(2);
      // the first rung's refusal is the insertion's, never the engine's own
      const n = builtUpTo(built(c), c.op as OpName);
      setServedMode(n.p, 'ladder');
      runOp(n.p, n.faces, n.table, c.op as OpName);
      expect(ladderLog(n.p)?.lastOp?.why, `${c.family} ${String(c.index)}`).toMatch(/^E_INVARIANT insert: no route from .* keeps clearance/);
    }
  });

  it('a planted first-rung refusal: draw 1109 of seed 20261011, and draw 72, whose construction closes an end along the run and reads its face again', () => {
    for (const [name, chords, closings] of [['1109', DRAW_1109, []], ['72', ALONG_72, ['along']]] as const) {
      const s = secondRungProblems(() => network(chords), 'corridorUnion', REFUSE_FIRST);
      expect(s.problems, name).toEqual([]);
      expect([s.rung, s.closings], name).toEqual([2, closings]);
    }
    // and a band's, on the arena a laddered corridor union changed
    const s = secondRungProblems(() => network(DRAW_1109), 'bandUnion', REFUSE_FIRST);
    expect([s.problems, s.rung]).toEqual([[], 2]);
  });

  it('notes row 267: the second rung looks at its along closings again (`offRead`), as the unswitched operation does: an end whose run vertex the kerb no longer holds is pinned first', () => {
    // this network's construction closes one end along the run. The spec's own read source answers with the construction, and once
    // the run has laid its kerb with a kerb that holds no vertex: the reading a second rung without its second look never makes
    const plain = wideNetwork(ALONG_2173);
    expect(runOp(plain.p, plain.faces, plain.table, 'corridorUnion').ok).toBe(true);
    expect(bandClosings(plain.p).map((q) => q.kind)).toEqual(['along']);
    const { p, faces, table } = wideNetwork(ALONG_2173);
    const ws = widthsOf(table);
    let looks = 0;
    const read: typeof readKerb = (o, f, ...rest) => {
      const r = readKerb(o, f, ...rest);
      if (!r.ok || edgesWithRole(p, 'kerb').length === 0) return r;
      looks += 1;
      return { ...r, value: { ...r.value, kerb: [] } };
    };
    const log = openLadderLog(p) as LadderLog;
    const r = tx(p, spec(2, AT_S9), (o) => ladderCore(o as OpenTx, faces, { ...CORRIDOR(p, ws), readBy: { read, again: true } }, REFUSE_FIRST));
    expect([r.ok, log.ops, looks]).toEqual([true, [0, 0, 1], 1]);
    healthy(p);
    expect(bandClosings(p).map((q) => q.kind)).toEqual(['folded']);
  });

  it('closing.test.ts\'s planted outline of seed 1012 draw 3369 on the second rung, the first planted to refuse: folded as on the unswitched arena, never closed to (2251, 3991)', () => {
    const { p, faces, table } = network([
      { a: 10_565, b: 7996, hw: 390, knots: null, ends: 'square' },
      { a: 11_994, b: 7972, hw: 29, knots: null, ends: 'square' },
      { a: 13_848, b: 9725, hw: 9, knots: [362, 58], ends: 'square' },
    ]);
    const old = [[[0, 0], [4000, 0], [4000, 3943], [2693, 3986], [2251, 3991], [2289, 3944], [229, 1872], [166, 1830], [95, 1803], [0, 1792]].map(([x, y]) => P(x, y)) as LatticePoint[]];
    const log = openLadderLog(p) as LadderLog;
    const r = tx(p, spec(2, AT_S9), (o) => ladderCore(o as OpenTx, faces, { ...CORRIDOR(p, widthsOf(table)), pieces: (read) => outlinePieces(read.face === 1 ? { ...read, kerb: old } : read) }, REFUSE_FIRST));
    expect([r.ok, log.ops]).toEqual([true, [0, 0, 1]]);
    healthy(p);
    expect(bandClosings(p).map((q) => q.kind)).toEqual(['folded']);
  });
});

/** corridorUnion on a network in one batch of limit `workLimit`: its result, the batch's state right after, and the next op's. */
function limited(chords: readonly Chord[], workLimit: number, mode: 'ladder' | null, plant = {}): { r: KernelResult<BandResult>; failed: OpenTx['failed']; work: number; next: KernelResult<unknown>; batch: KernelResult<unknown>; kept: boolean; log: LadderLog; p: Plat } {
  const { p, faces, table } = network(chords);
  if (mode === null) openLadderLog(p);
  else setServedMode(p, mode, plant);
  const before = state(p);
  let out: { r: KernelResult<BandResult>; failed: OpenTx['failed']; work: number; next: KernelResult<unknown> } | null = null;
  const batch = tx(p, spec(2, { ...AT_S9, workLimit }), (o) => {
    const t = o as OpenTx;
    const r = corridorUnion(o, faces, widthsOf(table));
    const [failed, work] = [t.failed, t.work.total];
    // after a refusal, the next op of the same batch (the operation once more)
    const next = r.ok ? r : corridorUnion(o, faces, widthsOf(table));
    out = { r, failed, work, next };
    return next;
  });
  return { ...(out as unknown as { r: KernelResult<BandResult>; failed: OpenTx['failed']; work: number; next: KernelResult<unknown> }), batch, kept: state(p) === before, log: ladderLog(p) as LadderLog, p };
}

describe('LINE 4 (ii), (vi): the work-limit exit; the closings', () => {
  it('(ii) dropSpurs past the limit on rung 1: E_WORK_LIMIT, the batch doomed as on the base, rung 2 never entered', () => {
    const free = { ladder: limited(SPUR_675, 1_000_000, 'ladder'), base: limited(SPUR_675, 1_000_000, null) };
    expect([free.ladder.r.ok, free.ladder.log.lastOp, free.base.r.ok]).toEqual([true, { rung: 1, why: null }, true]);
    const L = limited(SPUR_675, free.ladder.work - 1, 'ladder');
    const B = limited(SPUR_675, free.base.work - 1, null);
    for (const [name, x] of [['ladder', L], ['base', B]] as const) {
      expect(x.r, name).toMatchObject({ ok: false, code: 'E_WORK_LIMIT', detail: 'tx.facesWalked' });
      // `failed` is set inside the op by this exit alone (an insertion past the limit leaves it null)
      expect(x.failed, name).toEqual({ code: 'E_WORK_LIMIT', detail: 'tx.facesWalked' });
      // the next op refuses at its entry, before the engine; the batch rejects and leaves nothing
      expect(x.next, name).toMatchObject({ ok: false, code: 'E_WORK_LIMIT' });
      expect([x.batch.ok, x.kept, x.log.runs, x.log.operations], name).toEqual([false, true, 1, 1]);
    }
    expect([L.log.doomed, L.log.ops]).toEqual([1, [0, 0, 0]]);
  });

  it('(ii) an insertion past the batch\'s limit on rung 1 takes no second rung either: the refusal is the base\'s, typed', () => {
    const free = limited(DRAW_1109, 1_000_000, 'ladder');
    const L = limited(DRAW_1109, Math.floor(free.work / 2), 'ladder');
    expect(L.r).toMatchObject({ ok: false, code: 'E_WORK_LIMIT' });
    expect([L.failed, L.log.doomed, L.log.runs, L.batch.ok, L.kept]).toEqual([null, 1, 1, false, true]);
  });

  it('(vi) a first rung refused after its closings, a second refused at its entry: bandClosings holds none', () => {
    const free = limited(ALONG_661, 1_000_000, 'ladder');
    expect([free.log.lastOp?.rung, bandClosings(free.p).map((c) => c.kind)]).toEqual([1, ['along']]);
    // the first rung's whole work, and one unit short of the second's entry charge (one a face)
    const faces = network(ALONG_661).faces.length;
    const x = limited(ALONG_661, free.work + faces - 1, 'ladder', REFUSE_FIRST);
    expect(x.r).toMatchObject({ ok: false, code: 'E_WORK_LIMIT' });
    expect([x.log.runs, x.log.lastOp?.rung, x.failed?.code]).toEqual([2, 0, 'E_WORK_LIMIT']);
    expect(bandClosings(x.p)).toEqual([]);
  });
});

describe('LINE 4 (iv), (v): the switch is one arena\'s; absent, one run', () => {
  /** The network read and committed: its kerbs, the results, the arena. */
  const serve = (p: Plat, faces: readonly FaceId[], table: Net['table']): string => {
    const ws = widthsOf(table);
    const ks = readIn(p, 1, (o) => faces.map((f) => kerb(o, f, ws)));
    const c = runOp(p, faces, table, 'corridorUnion');
    const b = runOp(p, faces, table, 'bandUnion');
    return JSON.stringify([ks, c.ok ? c.value.value : c, b.ok ? b.value.value : b, bits(p)]);
  };

  it('(iv) two arenas in one process: the one switched is laddered, the other served the construction; null serves it again', () => {
    const base = network(DRAW_1109);
    const want = serve(base.p, base.faces, base.table);
    const [a, b] = [network(DRAW_1109), network(DRAW_1109)];
    expect(setServedMode(a.p, 'ladder')).toBe(true);
    const gotA = serve(a.p, a.faces, a.table);
    const gotB = serve(b.p, b.faces, b.table);
    expect(gotB).toBe(want);
    expect(gotA).not.toBe(want);
    expect(ladderLog(a.p)).toMatchObject({ ops: [0, 2, 0] });
    // one a face for `kerb`, one a face for each operation, and again where a closing makes it run again
    expect(ladderLog(a.p)?.exactReads).toBeGreaterThanOrEqual(3 * a.faces.length);
    expect(ladderLog(b.p)).toBe(null);
    const c = network(DRAW_1109);
    setServedMode(c.p, 'ladder');
    expect(setServedMode(c.p, null)).toBe(true);
    expect(serve(c.p, c.faces, c.table)).toBe(want);
    expect(ladderLog(c.p)).toMatchObject({ ops: [0, 0, 0], exactReads: 0, operations: 2, runs: 2, mostRuns: 1 });
  });

  it('(v) absent: one run an operation, refused ones included, no exact read — the fixtures, the corpus, the networks the construction refuses in the run', { timeout: HARD }, () => {
    let refused = 0;
    let operations = 0;
    const look = (p: Plat, run: () => void, at: string): void => {
      const log = openLadderLog(p) as LadderLog;
      run();
      expect([log.runs, log.exactReads, log.ops], at).toEqual([log.operations, 0, [0, 0, 0]]);
      expect(log.mostRuns, at).toBeLessThanOrEqual(1);
      operations += log.operations;
    };
    for (const [name, build] of Object.entries(FIXTURES)) {
      const b = build();
      const faces = liveL1(b.p);
      look(b.p, () => {
        readIn(b.p, 1, (o) => faces.map((f) => kerb(o, f, b.ws)));
        if (!tx(b.p, spec(2, AT_S9), (o) => corridorUnion(o, faces, b.ws)).ok) refused += 1;
      }, name);
    }
    const net = (n: Net, at: string): void => look(n.p, () => {
      const ws = widthsOf(n.table);
      readIn(n.p, 1, (o) => n.faces.map((f) => kerb(o, f, ws)));
      if (!tx(n.p, spec(2, AT_S9), (o) => corridorUnion(o, n.faces, ws)).ok) refused += 1;
      if (firstBand(n.table).length > 0 && !tx(n.p, spec(3, AT_S9), (o) => bandUnion(o, firstBand(n.table), n.faces, 'band', 'band:1')).ok) refused += 1;
    }, at);
    fc.assert(fc.property(fc.array(chordArb, { minLength: 1, maxLength: 3 }), (chords) => net(network(chords), JSON.stringify(chords))), { numRuns: NETS });
    const before = refused;
    expect(RUNGS.unswitched.length).toBeGreaterThan(0);
    for (const c of RUNGS.unswitched) net(built(c)(), `${c.family} ${String(c.index)}`);
    // each of them refuses an operation here too
    expect(refused - before).toBeGreaterThanOrEqual(RUNGS.unswitched.length);
    expect(operations).toBeGreaterThan(NETS);
  });
});

describe('LINE 4 (vii): what lay.test.ts and observer.test.ts held of rules still in force', () => {
  it('kerb.ts and bandUnion.ts evaluate in both import orders', async () => {
    for (const order of [['kerb', 'bandUnion'], ['bandUnion', 'kerb']] as const) {
      vi.resetModules();
      const mods: Record<string, Record<string, unknown>> = {};
      for (const m of order) mods[m] = (await import(m === 'kerb' ? '../../../src/arr/kerb.js' : '../../../src/arr/bandUnion.js')) as Record<string, unknown>;
      expect([typeof mods.kerb.kerb, typeof mods.kerb.exactRead, typeof mods.bandUnion.ladderCore, typeof mods.bandUnion.bandCore], order.join(' then ')).toEqual(['function', 'function', 'function', 'function']);
    }
  });

  it('hausdorffFast is relation.ts\'s hausdorff: the exact read against F and the construction\'s, and moved, on every fixture face', { timeout: HARD }, () => {
    let n = 0;
    for (const [name, build] of Object.entries(FIXTURES)) {
      const b = build();
      for (const f of liveL1(b.p)) {
        const [x, k] = readIn(b.p, 1, (o) => [exactRead(o, f, b.ws), readKerb(o, f, b.ws)]);
        if (!x.ok || !k.ok) continue;
        const X = x.value.region;
        for (const other of [ringsOf(b.p, 1, f), k.value.region, X.map((r) => r.map((q) => P(q.x + 7, q.y - 3)))]) {
          expect(hausdorffFast(X, other), `${name} face ${String(f)}`).toBe(hausdorff(X, other).h);
          n += 1;
        }
      }
    }
    expect(n).toBeGreaterThan(30);
  });
});
