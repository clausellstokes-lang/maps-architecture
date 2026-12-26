// M0-a-09 hardening round S22, LINE 6 (A) (rulings 'The ladder measured' 2, 5; Q2, Q3, Q7; review-4 U-6, U-7, U-9; J800's Q90):
// THE B-FUZZ BANDS POPULATION UNDER THE LADDER, re-made by the build itself — bfuzz.test.ts's own arbitraries at the seed
// 20 261 112 (its draws those of `PLAT_FUZZ_SEED=20261112`: 10 000 networks, 2 000 of the widened family), every network read and
// committed on an arena `setServedMode` serves the ladder on (population.ts). FAILING:
//   * no network the base commits is refused (its refused networks, from the unswitched run, are the literal `base`), and per
//     operation and family the refused networks are at or below the base's; every refusal on both rungs is classed by cause;
//   * line 4 (i) on every second-rung operation, (iii) on every read, at most two runs an operation;
//   * the run's own figures as LITERALS (s22-rungs.json, keyed to this build's run): the second-rung reads and operations, the
//     refused networks, the MIXED faces — read and commit on different rungs — with their distances and thin verdicts, and the
//     faces of corridorUnion's commits with a difference piece that is NOT THIN; each count within its bound (rulings Q2:
//     second-rung reads ≤ 9, operations ≤ 44, refused on both ≤ 4), the second rung reached. The bounds are of S22's own run
//     (9, 43, 4); since a chain that closed no route takes the gates (M0-a-05 S18) the same networks give 1, 1 and 0.
// THE THIN BAR (rulings Q3, Q7) IS NOT MET AND NOT ASSERTED: `thick` holds the faces that miss it. By ruling (n) that is the
// session's to rule (a declared class, or a defect); the literal keeps the record from drifting. No mixed face is among them.
// A smaller run (PLAT_FUZZ_RUNS) draws a prefix of the same networks and is held to the literals' prefix.
//
// UNSWITCHED (line 4 (v)): the same networks served the construction, one run an operation, with the ladder computed beside
// every served read on its own open transaction (watch.ts): a slice here, the whole population with PLAT_S22_FULL=1.
// PLAT_S22_SEEDS (a list) runs other seeds, without the literals; PLAT_S22_OUT names a folder for the runs' lists.
import { readFileSync, writeFileSync } from 'node:fs';
import fc from 'fast-check';
import { afterEach, describe, expect, it } from 'vitest';
import { chordArb, HARD, NETS, wayArb } from './corpus.js';
import { ladderNetwork, Population, Q90_CLASS } from './population.js';
import { network, wideNetwork } from './support.js';
import { LadderWatch } from './watch.js';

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
  readonly base: Record<Family, Record<string, number[]>>;
  readonly counts: Record<Family, { readonly networks: number; readonly committed: number; readonly reads: number[]; readonly ops: number[] }>;
};

let watch: LadderWatch | null = null;
afterEach(() => {
  watch?.uninstall();
  watch = null;
});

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
  console.info(`LADDER ${label}: ${String(acc.networks)} networks, ${String(acc.committed)} committed; reads rung 1 / 2 / both refused ${String(acc.reads[1])} / ${String(acc.reads[2])} / ${String(acc.reads[0])}; operations ${String(acc.ops[1])} / ${String(acc.ops[2])} / ${String(acc.ops[0])}, doomed ${String(acc.doomed)}; engine runs ${String(acc.runs)} of ${String(acc.operations)} operations, at most ${String(acc.mostRuns)}; second rungs against the copy ${String(acc.secondChecked)}, problems ${String(acc.problems.length)}; faces ${String(acc.faces)}: exact ${String(acc.same)}, within 1 cm ${String(acc.within1)}, within the bound ${String(acc.within)}, beyond ${String(acc.beyond)}; difference pieces ${String(acc.pieces)}, faces with one not thin ${String(acc.thick.length)}; mixed faces ${String(acc.mixed.length)}; refused by cause ${JSON.stringify(causes)}; Q90's class ${String(q90.length)}; inexact first-rung faces ${JSON.stringify(acc.causes)}; closings ${JSON.stringify(acc.closings)}`);
  for (const r of q90) console.info(`Q90 ${label} network ${String(r.index)} ${r.op}: ${r.detail}; ${r.evidence}; first rung ${String(r.first)}; INPUT ${JSON.stringify(r.input)}`);
  const out = process.env.PLAT_S22_OUT;
  if (out !== undefined) writeFileSync(`${out}/${label.replace(/[^a-z0-9]+/gi, '-')}.json`, JSON.stringify(acc, null, 1));
}

/** The literals' rows of a family whose draw a run of `runs` networks reaches. */
const upTo = <R extends { readonly family: Family; readonly index: number }>(rows: readonly R[], family: Family, runs: number): R[] => rows.filter((r) => r.family === family && r.index < runs);

describe('LINE 6 (A): the B-FUZZ bands population on the ladder', () => {
  it('the literals are within the rulings\' bounds: second-rung reads ≤ 9, operations ≤ 44, refused on both ≤ 4, the second rung reached; no mixed face is thick', () => {
    const second = RUN.second.filter((c) => c.op === 'kerb').length;
    const operations = RUN.counts.main.ops[2] + RUN.counts.widened.ops[2];
    const both = RUN.counts.main.ops[0] + RUN.counts.widened.ops[0] + RUN.counts.main.reads[0] + RUN.counts.widened.reads[0];
    expect([second, operations, both]).toEqual([1, 1, 0]);
    expect(second).toBeLessThanOrEqual(9);
    expect(operations).toBeLessThanOrEqual(44);
    expect(both).toBeLessThanOrEqual(4);
    expect([RUN.mixed.length, RUN.thick.length]).toEqual([3, 20]);
    expect(RUN.mixed.filter((m) => m.thick > 0)).toEqual([]);
    expect(RUN.thick.filter((m) => m.read !== 1 || m.commit !== 1)).toEqual([]);
  });

  it('the thin bar has teeth: a second-rung commit moved 30 cm is not thin against the read of any mixed face that has a block, and unmoved it is (the first mixed network of the run)', () => {
    const first = RUN.mixed.find((m) => m.family === 'widened' && m.read === 1 && m.commit === 2) as FaceRow & { readonly input: Parameters<typeof wideNetwork>[0] };
    const judged = (plantCm: number): Population => {
      const acc = new Population();
      acc.plantCm = plantCm;
      ladderNetwork(() => wideNetwork(first.input), first.input, first.index, acc);
      return acc;
    };
    const [plain, moved] = [judged(0), judged(30)];
    expect(plain.mixed.length).toBeGreaterThan(0);
    expect(plain.thick).toEqual([]);
    expect(moved.mixed.length).toBe(plain.mixed.length);
    // face by face; the third is covered whole — no block on either rung, so nothing to move
    expect(plain.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 0.73, 1, 0], [1, 72.01, 1, 0], [2, 0, 0, 0]]);
    expect(moved.mixed.map((m) => [m.face, m.cm, m.pieces, m.thick])).toEqual([[0, 30, 2, 1], [1, 51.62, 2, 2], [2, 0, 0, 0]]);
  });

  for (const family of ['main', 'widened'] as const) {
    for (const seed of SEEDS) {
      const runs = runsOf(family);
      it(`${family} ladder at seed ${String(seed)}: ${String(runs)} networks`, { timeout: HARD }, () => {
        const acc = runFamily(family, runs, seed, 'ladder');
        report(`${family} ${String(seed)} ladder`, acc);
        expect(acc.problems).toEqual([]);
        expect(acc.mostRuns).toBeLessThanOrEqual(2);
        expect(acc.refused.filter((r) => r.cause.startsWith('other:'))).toEqual([]);
        if (seed !== SEED) return;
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
        expect(acc.refused.map((r) => [r.index, r.op, r.cause])).toEqual(upTo(RUN.refused, family, runs).map((r) => [r.index, r.op, r.cause]));
        expect(acc.mixed.map(row)).toEqual(upTo(RUN.mixed, family, runs).map(row));
        expect(acc.thick.map(row), 'the faces whose difference is not thin').toEqual(upTo(RUN.thick, family, runs).map(row));
        const c = RUN.counts[family];
        if (runs === c.networks) expect({ networks: acc.networks, committed: acc.committed, reads: acc.reads, ops: acc.ops }).toEqual(c);
      });

      it(`${family} unswitched at seed ${String(seed)}: ${String(FULL ? runs : NETS)} networks served the construction in one run, the ladder beside every read`, { timeout: HARD }, () => {
        watch = new LadderWatch({ clock: () => performance.now() });
        if (process.env.PLAT_S22_WATCH !== '0') watch.install();
        const acc = runFamily(family, FULL ? runs : NETS, seed, null);
        report(`${family} ${String(seed)} unswitched`, acc);
        console.info(`WATCH ${family}: ${watch.line()}`);
        for (const q of watch.thick) console.info(`WATCH thick ${q}`);
        expect([acc.runs, acc.mostRuns]).toEqual([acc.operations, 1]);
        expect(acc.refused.filter((r) => r.cause.startsWith('other:'))).toEqual([]);
        if (seed !== SEED) return;
        const base = RUN.base[family];
        for (const op of ['kerb', 'corridorUnion', 'bandUnion']) {
          expect([...new Set(acc.refused.filter((r) => r.op === op).map((r) => r.index))].sort((a, b) => a - b), op).toEqual((base[op] ?? []).filter((i) => i < acc.networks));
        }
        if (process.env.PLAT_S22_WATCH === '0') return;
        // the ladder beside every read refuses none the construction serves
        expect(watch.reads).toBeGreaterThan(acc.networks);
        expect(watch.rungs[0]).toBe(0);
      });
    }
  }
});
