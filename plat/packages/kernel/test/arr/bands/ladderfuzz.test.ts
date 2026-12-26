// M0-a-09 hardening round S22, LINE 6 (A) (rulings 'The ladder measured' 2, 5; Q2, Q3, Q7; review-4 U-6, U-7; J800's Q90), its
// figures re-made by round S23 (LINES 1, 3, 4): THE B-FUZZ BANDS POPULATION UNDER THE LADDER — bfuzz.test.ts's own arbitraries
// at the seed 20 261 112 (its draws those of `PLAT_FUZZ_SEED=20261112`: 10 000 networks, 2 000 of the widened family), every
// network read and committed on an arena `setServedMode` serves the ladder on (population.ts). FAILING:
//   * no network the base commits is refused (its refused networks, from the unswitched run, are the literal `base`), and per
//     operation and family the refused networks are at or below the base's; every refusal on both rungs is classed by cause;
//   * line 4 (i) on every second-rung operation, what `kerb` serves on every read, at most two runs an operation;
//   * the run's own figures as LITERALS (s22-rungs.json, keyed to this build's run): the second-rung reads and operations, the
//     refused networks, the MIXED faces — read and commit on different rungs —, the faces of corridorUnion's commits with a
//     difference piece that is NOT THIN, and those with a piece wider than S8 ≡ S9's bound; second rungs and refusals not
//     above round S22's.
// THE THIN MEASURE'S OTHER SIDE IS X(F) NOW. Round S22 read the commit against the lone lay of the face, which made the
// commit's own mistakes and hid them; against X the list `thick` is longer (20 faces then), on the same commits. Its bar is
// the bound: `wide` holds the faces with a piece wider than 73.5 cm, the declared few. A smaller run (PLAT_FUZZ_RUNS) draws a prefix of the same
// networks and is held to the literals' prefix.
//
// UNSWITCHED (line 4 (v)): the same networks served the construction, one run an operation, the exact read made beside every
// served read on its own open transaction: a slice here, the whole population with PLAT_S22_FULL=1.
// PLAT_S22_SEEDS (a list) runs other seeds, without the literals; PLAT_S22_OUT names a folder for the runs' lists.
import { readFileSync, writeFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { chordArb, HARD, NETS, wayArb } from './corpus.js';
import { bandMeasured, ladderNetwork, Population, Q90_CLASS } from './population.js';
import { network, wideNetwork, type Chord, type WideWay } from './support.js';

type Family = 'main' | 'widened';
const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const SEED = 20_261_112;
const SEEDS = process.env.PLAT_S22_SEEDS?.split(',').map(Number) ?? [SEED];
const FULL = process.env.PLAT_S22_FULL !== undefined;
const runsOf = (family: Family): number => (family === 'main' ? RUNS : Math.max(100, Math.ceil(RUNS / 5)));

interface FaceRow {
  readonly family: Family;
  readonly index: number;
  readonly face: number;
  readonly read: number;
  readonly commit: number;
  readonly cm: number | null;
  readonly thick: number;
}
/** This build's own run at the seed, whole (10 000 + 2 000 networks). */
const RUN = JSON.parse(readFileSync(new URL('./s22-rungs.json', import.meta.url), 'utf8')) as {
  readonly second: readonly { readonly family: Family; readonly index: number; readonly op: string; readonly face: number | null }[];
  readonly refused: readonly { readonly family: Family; readonly index: number; readonly op: string; readonly cause: string }[];
  readonly mixed: readonly FaceRow[];
  readonly thick: readonly FaceRow[];
  readonly wide: readonly FaceRow[];
  readonly base: Record<Family, Record<string, number[]>>;
  readonly counts: Record<Family, { readonly networks: number; readonly committed: number; readonly reads: number[]; readonly ops: number[] }>;
};

/** One family's run: B-FUZZ's own arbitrary at the seed. */
function runFamily(family: Family, runs: number, seed: number, mode: 'ladder' | null): Population {
  const acc = new Population();
  let index = 0;
  const params = { seed, numRuns: runs, endOnFailure: true };
  if (family === 'main') fc.assert(fc.property(fc.array(chordArb, { minLength: 1, maxLength: 3 }), (c) => ladderNetwork(() => network(c), c, index++, acc, mode)), params);
  else fc.assert(fc.property(fc.array(wayArb, { minLength: 1, maxLength: 3 }), (c) => ladderNetwork(() => wideNetwork(c), c, index++, acc, mode)), params);
  return acc;
}

/** The run's line, and its lists written where PLAT_S22_OUT names a folder. */
function report(label: string, acc: Population): void {
  const causes: Record<string, number> = {};
  for (const r of acc.refused) causes[`${r.op}: ${r.cause}`] = (causes[`${r.op}: ${r.cause}`] ?? 0) + 1;
  const q90 = acc.refused.filter((r) => r.cause === Q90_CLASS);
  console.info(`LADDER ${label}: ${String(acc.networks)} networks, ${String(acc.committed)} committed; reads rung 1 / 2 / both refused ${String(acc.reads[1])} / ${String(acc.reads[2])} / ${String(acc.reads[0])}; operations ${String(acc.ops[1])} / ${String(acc.ops[2])} / ${String(acc.ops[0])}, doomed ${String(acc.doomed)}; engine runs ${String(acc.runs)} of ${String(acc.operations)} operations, at most ${String(acc.mostRuns)}; second rungs against the copy ${String(acc.secondChecked)}, problems ${String(acc.problems.length)}; faces ${String(acc.faces)}: exact ${String(acc.same)}, within 1 cm ${String(acc.within1)}, within the bound ${String(acc.within)}, beyond ${String(acc.beyond)}; difference pieces ${String(acc.pieces)}, faces with one not thin ${String(acc.thick.length)}, wider than the bound ${String(acc.wide.length)}; mixed faces ${String(acc.mixed.length)}; refused by cause ${JSON.stringify(causes)}; Q90's class ${String(q90.length)}; exact reads refused beside a served one ${String(acc.exactRefused)}; closings ${JSON.stringify(acc.closings)}`);
  for (const r of q90) console.info(`Q90 ${label} network ${String(r.index)} ${r.op}: ${r.detail}; ${r.evidence}; first rung ${String(r.first)}; INPUT ${JSON.stringify(r.input)}`);
  const out = process.env.PLAT_S22_OUT;
  if (out !== undefined) writeFileSync(`${out}/${label.replace(/[^a-z0-9]+/gi, '-')}.json`, JSON.stringify(acc, null, 1));
}

/** The literals' rows of a family whose draw a run of `runs` networks reaches. */
const upTo = <R extends { readonly family: Family; readonly index: number }>(rows: readonly R[], family: Family, runs: number): R[] => rows.filter((r) => r.family === family && r.index < runs);

describe('LINE 6 (A): the B-FUZZ bands population on the ladder', () => {
  it('the literals: no second rung, no refusal (round S22\'s: one read, one operation, none), no mixed face; the bar of the measure against X is the bound', () => {
    const second = RUN.second.filter((c) => c.op === 'kerb').length;
    const operations = RUN.counts.main.ops[2] + RUN.counts.widened.ops[2];
    const both = RUN.counts.main.ops[0] + RUN.counts.widened.ops[0] + RUN.counts.main.reads[0] + RUN.counts.widened.reads[0];
    expect([second, operations, both, RUN.mixed.length]).toEqual([0, 0, 0, 0]);
    expect([RUN.thick.length, RUN.wide.length, RUN.counts.main.reads[1]]).toEqual([567, 2, 23_007]);
    expect(RUN.wide.map((m) => [m.family, m.index, m.face])).toEqual([['main', 3395, 1], ['main', 7793, 1]]);
  });

  it('the thin measure has teeth: a second-rung commit is thin against X, and moved 30 cm it is not — a corridorUnion by a planted refusal of the first rung, bandUnion on main 3 nos 931 and 2377', () => {
    const input = (key: string): unknown => (JSON.parse(readFileSync(new URL('./s23-cases.json', import.meta.url), 'utf8')) as { networks: { key: string; input: unknown }[] }).networks.find((c) => c.key === key)?.input;
    const planted = input('362') as WideWay[];
    const judged = (plantCm: number): Population => {
      const acc = new Population();
      acc.plantCm = plantCm;
      ladderNetwork(() => wideNetwork(planted), planted, 362, acc, 'ladder', { firstRungRefuses: () => true });
      return acc;
    };
    const [plain, moved] = [judged(0), judged(30)];
    // face by face; the third is covered whole — no block on either rung, so nothing to move
    expect(plain.mixed.map((m) => [m.face, m.read, m.commit, m.cm, m.pieces, m.thick])).toEqual([[0, 1, 2, 1.41, 1, 0], [1, 1, 2, 72.01, 1, 0], [2, 1, 2, 0, 0, 0], [3, 1, 2, 10.29, 3, 0]]);
    expect(moved.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 30.02, 2, 1], [1, 51.62, 2, 2], [2, 0, 0, 0], [3, 31.02, 4, 3]]);
    for (const key of ['931', '2377']) {
      const chords = input(key) as Chord[];
      const [still, off] = [bandMeasured(() => network(chords)), bandMeasured(() => network(chords), 30)];
      expect([still.rung, off.rung], key).toEqual([2, 2]);
      expect(still.rows.length, key).toBeGreaterThan(0);
      expect(still.rows.filter((r) => r.thick > 0), key).toEqual([]);
      expect(off.rows.filter((r) => r.thick === 0), key).toEqual([]);
    }
  });

  for (const family of ['main', 'widened'] as const) {
    for (const seed of SEEDS) {
      const runs = runsOf(family);
      it(`${family} ladder at seed ${String(seed)}: ${String(runs)} networks`, { timeout: HARD }, () => {
        const acc = runFamily(family, runs, seed, 'ladder');
        report(`${family} ${String(seed)} ladder`, acc);
        expect(acc.problems).toEqual([]);
        expect(acc.mostRuns).toBeLessThanOrEqual(2);
        // asserted last, so that all else is judged first: queue row Q332 (the batch's index log keeps the writes of a chain
        // taken back, a false alarm of the debug build; not this item's) is red here at full strength, on main network 7988
        const classed = (): void => expect(acc.refused.filter((r) => r.cause.startsWith('other:'))).toEqual([]);
        if (seed !== SEED) return classed();
        // no network the base commits is refused, and per operation no more networks than the base's
        const base = RUN.base[family];
        const baseRefused = new Set(Object.values(base).flat());
        expect(acc.refused.filter((r) => !baseRefused.has(r.index))).toEqual([]);
        for (const op of ['kerb', 'corridorUnion', 'bandUnion']) {
          const nets = new Set(acc.refused.filter((r) => r.op === op).map((r) => r.index)).size;
          expect(nets, op).toBeLessThanOrEqual((base[op] ?? []).filter((i) => i < runs).length);
        }
        // the literals
        const row = (r: { index: number; face: number; read: number; commit: number; cm: number | null; thick: number }): unknown[] => [r.index, r.face, r.read, r.commit, r.cm === null || r.cm === Infinity ? 'one side empty' : r.cm, r.thick];
        expect(acc.second.map((r) => [r.index, r.op, r.face])).toEqual(upTo(RUN.second, family, runs).map((r) => [r.index, r.op, r.face]));
        expect(acc.mixed.map(row)).toEqual(upTo(RUN.mixed, family, runs).map(row));
        expect(acc.thick.map(row), 'the faces whose difference is not thin').toEqual(upTo(RUN.thick, family, runs).map(row));
        expect(acc.wide.map(row), 'the faces with a piece wider than the bound').toEqual(upTo(RUN.wide, family, runs).map(row));
        const c = RUN.counts[family];
        if (runs === c.networks) expect({ networks: acc.networks, committed: acc.committed, reads: acc.reads, ops: acc.ops }).toEqual(c);
        classed();
        expect(acc.refused.map((r) => [r.index, r.op, r.cause])).toEqual(upTo(RUN.refused, family, runs).map((r) => [r.index, r.op, r.cause]));
      });

      it(`${family} unswitched at seed ${String(seed)}: ${String(FULL ? runs : NETS)} networks served the construction in one run, the exact read beside every read`, { timeout: HARD }, () => {
        const acc = runFamily(family, FULL ? runs : NETS, seed, null);
        report(`${family} ${String(seed)} unswitched`, acc);
        expect([acc.runs, acc.mostRuns]).toEqual([acc.operations, 1]);
        expect(acc.refused.filter((r) => r.cause.startsWith('other:'))).toEqual([]);
        if (seed !== SEED) return;
        const base = RUN.base[family];
        for (const op of ['kerb', 'corridorUnion', 'bandUnion']) {
          expect([...new Set(acc.refused.filter((r) => r.op === op).map((r) => r.index))].sort((a, b) => a - b), op).toEqual((base[op] ?? []).filter((i) => i < acc.networks));
        }
        // the exact read beside every read refuses none the construction serves
        expect(acc.reads[2]).toBeGreaterThan(acc.networks);
        expect(acc.exactRefused).toBe(0);
      });
    }
  }
});
