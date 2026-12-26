D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'ladder.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
i=s.index("import { readFileSync }")
s="""// M0-a-09 hardening round S22, LINE 4 (rulings 'The ladder measured' 1, 3 – 5; Q4, Q8, Q10; review-4 U-2, U-4, U-5, U-12, U-18),
// restated by round S23 (LINES 3, 4: the read ladder and the lay left): THE COMMIT LADDER AND THE DEBUG SWITCH — kerb.ts
// `setServedMode`, `ladderLog`; bandUnion.ts `ladderCore`. Unserved: with the switch absent every arena is served the
// construction in one rung. The pins:
//   (i)   THE SECOND RUNG IS THE CONSTRUCTION'S OPERATION (U-2; population.ts `secondRungProblems`): on every operation the
//         population sent to the second rung (s22-rungs.json: the run's own at its seed, and the four bandUnions of seeds 3, 7
//         and 13 every one of which insertChain refuses on the exact read — M0-a-05's, and why the construction stays), the
//         arena before the second rung is bit for bit the arena before the first, and the result, the closings and the encoded
//         arena are those of the same operation on a copy, unswitched; the same with a planted first-rung refusal on
//         closing.test.ts's 'seed 20261011 draw 1109', on a network whose construction closes an end along the run, and (notes
//         row 267) on closing.test.ts's planted outline of 'seed 1012 draw 3369', whose end only the second rung's re-read of
//         the face (`offRead`) keeps from a run vertex the kerb no longer holds (U-12);
//   (ii)  THE EXIT: a work limit that `dropSpurs` exhausts on rung 1 dooms the batch as on the base; rung 2 is never entered;
//   (iv)  THE SWITCH IS ONE ARENA'S (its production half: switch-prod.test.ts; what `kerb` serves there: exactread.test.ts);
//   (v)   ONE RUN WHEN ABSENT: the engine's runs an operation, refused ones included; no exact read;
//   (vi)  THE CLOSINGS are cleared as each rung starts;
//   (vii) kerb.ts and bandUnion.ts evaluate in both import orders (lay.test.ts's (ix)); population.ts's `hausdorffFast` is
//         relation.ts's `hausdorff` (observer.test.ts's).
"""+s[i:]
sub("import { describe, expect, it } from 'vitest';\nimport type { FaceId, Plat } from '../../../src/arena/index.js';\nimport { bandClosings, bandUnion, layOne, type BandResult }","import { describe, expect, it, vi } from 'vitest';\nimport { idOf, type FaceId, type Plat } from '../../../src/arena/index.js';\nimport { bandClosings, bandUnion, ladderCore, outlinePieces, type BandResult }")
sub("import { exactRead, kerb, ladderLog, ladderRead, openLadderLog, readKerb, setServedMode, type LadderLog }","import { exactRead, kerb, ladderLog, openLadderLog, readKerb, setServedMode, type LadderLog }")
sub("import type { OpenTx } from '../../../src/tx/state.js';\n","import type { OpenTx } from '../../../src/tx/state.js';\nimport type { LatticePoint } from '../../../src/types/index.js';\n")
sub("import { chordArb, corpusNet, cutArb, faceAtXY, FIXTURES,","import { chordArb, FIXTURES,")
sub("import { runOp, secondRungProblems, type OpName } from './population.js';\nimport { AT_S9, firstBand, network, readIn, spec, state,","import { hausdorffFast, runOp, secondRungProblems, type OpName } from './population.js';\nimport { hausdorff } from './relation.js';\nimport { AT_S9, closingsBeyond, firstBand, healthy, network, P, readIn, ringsOf, spec, state,")
sub("/** A second-rung case of the round's run (ladderfuzz.test.ts writes and re-makes them): its family, draw, operation and input. */","/** A second-rung case (ladderfuzz.test.ts writes and re-makes the run's own): its family, draw, operation and input. */")
sub("{ readonly second: readonly Case[]; readonly unswitched:","{ readonly second: readonly Case[]; readonly elsewhere: readonly (Case & { readonly seed: number })[]; readonly unswitched:")
i=s.index("  it('every operation the round\\'s B-FUZZ run sent to the second rung'"); j=s.index("  it('a planted first-rung refusal: draw 1109",i)
s=s[:i]+"""  it('every operation the population sent to the second rung: the run\\'s own, and the four bandUnions of other seeds', { timeout: HARD }, () => {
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

"""+s[j:]
sub("""    expect([s.problems, s.rung]).toEqual([[], 2]);
  });
});
""","""    expect([s.problems, s.rung]).toEqual([[], 2]);
  });

  it('notes row 267: the second rung looks at its along closings again: closing.test.ts\\'s planted outline of seed 1012 draw 3369, its first rung planted to refuse, folds the end and never closes it to (2251, 3991)', () => {
    const { p, faces, table } = network([
      { a: 10_565, b: 7996, hw: 390, knots: null, ends: 'square' },
      { a: 11_994, b: 7972, hw: 29, knots: null, ends: 'square' },
      { a: 13_848, b: 9725, hw: 9, knots: [362, 58], ends: 'square' },
    ]);
    const ws = widthsOf(table);
    const old = [[[0, 0], [4000, 0], [4000, 3943], [2693, 3986], [2251, 3991], [2289, 3944], [229, 1872], [166, 1830], [95, 1803], [0, 1792]].map(([x, y]) => P(x, y)) as LatticePoint[]];
    const log = openLadderLog(p) as LadderLog;
    const r = tx(p, spec(2, AT_S9), (o) =>
      ladderCore(o as OpenTx, faces, { widths: ws, edgeRole: 'kerb', entityOf: (f) => idOf(p, p.faces[1].owner[f]), owner: null, vertexContacts: true, pieces: (read) => outlinePieces(read.face === 1 ? { ...read, kerb: old } : read) }, REFUSE_FIRST),
    );
    expect([r.ok, log.ops]).toEqual([true, [0, 0, 1]]);
    healthy(p);
    expect(bandClosings(p).map((q) => q.kind)).toEqual(['folded']);
    expect(closingsBeyond(bandClosings(p), (f) => {
      const k = readIn(p, 1, (o) => readKerb(o, f, ws));
      return k.ok ? k.value.kerb : null;
    })).toEqual([]);
  });
});
""")
sub("import { hausdorffFast, runOp,","import { builtUpTo, hausdorffFast, runOp,")
i=s.index("describe('LINE 4 (iii): the read ladder', () => {"); j=s.index("describe('LINE 4 (iv), (v)",i)
s=s[:i]+s[j:]
sub("expect(ladderLog(a.p)).toMatchObject({ reads: [0, a.faces.length, 0], ops: [0, 2, 0] });","// one exact read a face for `kerb`, one a face for each operation\n    expect(ladderLog(a.p)).toMatchObject({ exactReads: 3 * a.faces.length, ops: [0, 2, 0] });")
sub("toMatchObject({ reads: [0, 0, 0], ops: [0, 0, 0], exactReads: 0, lays: 0, operations: 2,","toMatchObject({ ops: [0, 0, 0], exactReads: 0, operations: 2,")
sub("no exact read and no lay — the fixtures","no exact read — the fixtures")
sub("expect([log.runs, log.exactReads, log.lays, log.reads, log.ops], at).toEqual([log.operations, 0, 0, [0, 0, 0], [0, 0, 0]]);","expect([log.runs, log.exactReads, log.ops], at).toEqual([log.operations, 0, [0, 0, 0]]);")
s=s.rstrip()+"""

describe('LINE 4 (vii): what lay.test.ts and observer.test.ts held of rules still in force', () => {
  it('kerb.ts and bandUnion.ts evaluate in both import orders', async () => {
    for (const order of [['kerb', 'bandUnion'], ['bandUnion', 'kerb']] as const) {
      vi.resetModules();
      const mods: Record<string, Record<string, unknown>> = {};
      for (const m of order) mods[m] = (await import(m === 'kerb' ? '../../../src/arr/kerb.js' : '../../../src/arr/bandUnion.js')) as Record<string, unknown>;
      expect([typeof mods.kerb.kerb, typeof mods.kerb.exactRead, typeof mods.bandUnion.ladderCore, typeof mods.bandUnion.bandCore], order.join(' then ')).toEqual(['function', 'function', 'function', 'function']);
    }
  });

  it('hausdorffFast is relation.ts\\'s hausdorff: the exact read against F and the construction\\'s, and moved, on every fixture face', { timeout: HARD }, () => {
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
"""
open(p,'w').write(s)

p=D+'switch-prod.test.ts'; s=open(p).read()
i=s.index("import { describe, expect, it, vi }")
s="""// M0-a-09 hardening round S22, LINE 4 (iv): the debug hooks in a PRODUCTION build. With invariants/debug.js mocked to
// DEBUG_BUILD false (what a production bundle's `define` makes it), `setServedMode` returns false and changes nothing and no
// ladder diagnostic opens; no option forces either. The read observer of round S20 and the lay hook of round S22 left the
// kernel with round S23: kerb.ts exports nothing by the name.
"""+s[i:]
sub("import { setLayHook } from '../../../src/arr/bandUnion.js';\n","")
sub("describe('LINE 1 (v): the shadow of round S20 left with arr/kerbExact.ts', () => {\n  it('arr/kerb.ts exports no setExactShadow', () => {","describe('LINE 1 (v): the shadow of round S20 is gone', () => {\n  it('arr/kerb.ts exports no name with \\'shadow\\' in it', () => {")
sub(".toEqual(['setReadShadow']);",".toEqual([]);")
sub("no diagnostic, no lay hook'","no diagnostic'")
sub("{ layRefuses: () => true }","{ firstRungRefuses: () => true }")
sub("        expect(setLayHook(() => undefined)).toBe(false);\n","")
open(p,'w').write(s)

p=D+'exactread.test.ts'; s=open(p).read()
sub("""//         every `exactRegion:` check of the source; a throw that is no listed check (a widths callback's) propagates.
""","""//         every `exactRegion:` check of the source; a throw that is no listed check (a widths callback's) propagates;
//   (vi)  (round S23) WHAT `kerb` SERVES ON A SWITCHED ARENA: the exact read; where that refuses, the construction's read, and
//         its refusal verbatim where both do.
""")
sub("const counts = vi.hoisted(() => ({ insertChain: 0, opSave: 0, mark: 0, undoTo: 0 }));","const counts = vi.hoisted(() => ({ insertChain: 0, opSave: 0, mark: 0, undoTo: 0 }));\n/** bufferParts refuses its next `refuse` calls (the plant of (vi)): the exact read's come first. */\nconst buffer = vi.hoisted(() => ({ refuse: 0 }));")
sub("vi.mock('../../../src/faces/common.js'","""vi.mock('../../../src/arr/buffer.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/arr/buffer.js')>();
  return {
    ...real,
    bufferParts: (...a: Parameters<typeof real.bufferParts>): ReturnType<typeof real.bufferParts> => {
      if (buffer.refuse === 0) return real.bufferParts(...a);
      buffer.refuse -= 1;
      return { ok: false, code: 'E_DEGENERATE', detail: `planted ${String(buffer.refuse)}`, warnings: [] };
    },
  };
});
vi.mock('../../../src/faces/common.js'""")
open(p,'w').write(s)
