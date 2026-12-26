// N-44 (3) as the session applied it to insertChain (J204, J207, J208; N-46 (3), (4); C-0217, C-0221): the refusals
// N-43 B's bound causes — E_INVARIANT, and an optional chain's E_BELOW_MIN_EDGE naming N-43 (N-46 (3): counted whatever
// their code, `countedRefusal`) — are capped per B-FUZZ property and for the fidelity bound's own property at the
// residual round S6 measured, after the systematic causes were fixed (S5's third pass: the endpoint fallback in a thin
// strip or sliver, the far wedge corner, near-parallel drift; S6: the same readings for the optional class). 1 per 10⁴
// stays the target: KI-1 carries the remainder to the hardening pass, and a refusal is never hidden — every one is
// counted, and each new cause found is a register case.
//
// The measure (C-0221's table): S6's code on 31 seeds at the PR size — the S5 closing check's own fresh seeds, so S5
// and S6 compare seed by seed — 10⁴ cases per property per seed, counted as N-46 (3) says (B-FUZZ's tally; a run writes
// its counts to PLAT_FUZZ_COUNTS). N-46 (4)'s cap per family is the measured rate plus 3 · √count on the 31-seed total;
// the cap of one run is the 99.9 % point of a Poisson count whose mean is that cap scaled to the run size (one seed's
// noise about it), and at least 1. A cap only falls (J207's ratchet): a later round that measures less lowers it;
// raising one is the session's call, never a seat's.
//
// The table (per property per seed, 10⁴ cases each; 'a+b' = a E_INVARIANT + b optional E_BELOW_MIN_EDGE 'N-43'),
// lowered by the hardening round S18 (C-0710; J207's ratchet) to its own measure — the same 31 seeds at the PR size on
// the round's final sources (the gate route in the fifth pass; E_LEVEL in place of the bound's refusal for a point outside
// every L0 face, an uncounted code). No cell rose, seed by seed and property by property:
//
//   seeds         5101 −5203 5309 −5407 5501 −5623 5701 −5801 5903 −6007 6101 −6203 6301 −6421 6521 −6607 6703 −6803
//                 6907 −7001 7103 −7207 7307 −7411 7507 −7603 7703 −7817 7901 −8009 8101
//   random        2+4 0+1 2+1 1+1 1+1 2 0 1+1 1+1 1+1 0 1+2 1+1 1 0 0+2 1 4 1+3 2+3 3+1 1+1 1+1 2+1 0 1 0+1 0
//                 0+1 0+4 1+1                                                     → 31 + 33 = 64 in 31 seeds, max 6
//   constructive  2 2 2 0 1 0 1 2 1 0 0 1 2 0 1 0 1 0 0 1 0 0 0 0 0 0 0 1 0 0 0      → 18, max 2
//   mandatory     1 0 1 1 0 2 1 0 1 1 2 0 1+1 1 1 1 0 0 0 1 0 3 1 0 0 0 1 2 0 2 1    → 25 + 1 = 26, max 3
//   fidelity      0 in every seed                                                 → 0
//
// (and 20261013: 0+2 / 0 / 2 / 0). The band certificate (certificate.ts) proves 35 of the 108 — random 11, constructive 12,
// mandatory 12: no lawful route exists —; 73 are open. The caps read the sum of both.
//
// The measures before it, on the same seeds (random, constructive, mandatory-only, fidelity): S14 (C-0527) 54 + 48 = 102,
// 27 + 13 = 40, 46 + 2 = 48, 1 (max 8, 3, 4, 1); S12 (C-0456) 103, 43, 49, 3; S9 (C-0423) 103, 45, 49, 3; S6 (C-0221) 107,
// 46, 49, 3; the S5 closing check 58 + 96, 31 + 51, 47 + 6, 3. Rate / cap per 10⁴ (S18's measure): random 2.06 / 2.84,
// constructive 0.58 / 0.99, mandatory-only 0.84 / 1.33, fidelity 0 / 0. At the PR size the caps are 9, 5, 6 and 1; at 10³ 3,
// 2, 2 and 1; at the nightly 10⁶ 337, 131, 170 and 1 (S14's: 12, 7, 8, 2; 3, 2, 3, 1; 492, 234, 269, 25): a family measured
// at 0 keeps `poissonCap`'s floor of 1 at every size. Every refusal these count names its class in its detail ('class S' …
// 'class C', each '(notBuilt #2, M4)': the class's name, J697).

import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';

/**
 * The class a counted refusal's detail names (insertChain's `refusalClass`: '… class S (notBuilt #2, M4): …'), or
 * 'unclassed' — a refusal for the bound whose detail names no class (an invariant check's throw turned into E_INVARIANT,
 * a retrace's refusal). Read from the detail text, never from the code under test (round S14, LINE 5 (i)).
 */
export function refusalClassOf(detail: string): string {
  const m = /class ([A-Z]) \(notBuilt #2/.exec(detail);
  return m === null ? 'unclassed' : m[1];
}

/** A family's counted refusals by class (round S14, LINE 5 (i)): the tally per class letter and every unclassed detail. */
export class ClassTally {
  readonly byClass = new Map<string, number>();
  readonly unclassed: string[] = [];
  /**
   * The refusals the band certificate proves (no lawful route exists, certificate.ts; round S18, LINE 3), those step 2 alone
   * makes (an end asked on a standing vertex; certifyChain.ts `verdictOf`, round S24, LINE 2), and the rest.
   */
  certified = 0;
  step2 = 0;
  open = 0;
  add(detail: string, verdict: 'certified' | 'step 2' | 'open'): void {
    if (verdict === 'certified') this.certified += 1;
    else if (verdict === 'step 2') this.step2 += 1;
    else this.open += 1;
    const k = refusalClassOf(detail);
    this.byClass.set(k, (this.byClass.get(k) ?? 0) + 1);
    if (k === 'unclassed') this.unclassed.push(detail);
  }
  /** The tally as a plain object, its keys sorted. */
  toJSON(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const k of [...this.byClass.keys()].sort()) out[k] = this.byClass.get(k) as number;
    return out;
  }
}

/**
 * The counts a run of a capped property gives (the spec note N-15: a passing run prints nothing): when PLAT_FUZZ_COUNTS
 * names a file, one JSON line per property — its name, the seed (PLAT_FUZZ_SEED), the run size, the E_INVARIANT and the
 * optional N-43 refusals, their sum and the cap, and (round S14, LINE 5 (i)) the counted refusals by class with every
 * unclassed one's detail listed, and (rounds S18, LINE 3, and S24, LINE 2) how many of them the band certificate proves, how
 * many step 2 alone makes and how many are open — the cap and the ratchet read their sum — so a re-measure reads real counts. Nothing written otherwise.
 */
export function recordCounts(property: string, runs: number, invariant: number, optional: number, cap: number, classes?: ClassTally): void {
  const file = process.env.PLAT_FUZZ_COUNTS;
  if (file === undefined || file === '') return;
  const byClass = classes === undefined ? {} : { classes: classes.toJSON(), unclassed: classes.unclassed, certified: classes.certified, step2: classes.step2, open: classes.open };
  appendFileSync(file, `${JSON.stringify({ property, seed: process.env.PLAT_FUZZ_SEED ?? null, runs, invariant, optional, counted: invariant + optional, cap, ...byClass })}\n`);
}

/**
 * The census's per-case log (round S14, THE BURDEN; LINE 12 (a)): when PLAT_FUZZ_CASELOG names a file, one line per
 * insertion of a census property — seed, property, case (the property's run index), chain (its index in the case),
 * the outcome's code ('ok' or the refusal code), the counted refusal's class ('-' otherwise), the SHA-256 (16 hex) of
 * the outcome (a commit's warnings and placed points, a refusal's code and full detail) and the arena's content print
 * after it with its lines SORTED (so a slot reused in another order reads the same arena), and a refusal's detail —
 * so two runs diff case by case. Lines are kept in memory and appended when the property ends (`end`, in a `finally`).
 * Nothing written, and nothing computed, otherwise.
 */
export class CaseLog {
  private readonly file = process.env.PLAT_FUZZ_CASELOG ?? '';
  private readonly certificates = process.env.PLAT_FUZZ_CERTIFICATES ?? '';
  private readonly refusals: string[] = [];
  private property: string | null = null;
  private caseNo = -1;
  private chain = 0;
  private readonly lines: string[] = [];
  /** Is the log on (PLAT_FUZZ_CASELOG set)? */
  get on(): boolean {
    return this.file !== '';
  }
  /** Is a census property being logged now? */
  get logging(): boolean {
    return this.on && this.property !== null;
  }
  begin(property: string): void {
    this.property = property;
    this.caseNo = -1;
  }
  /** The next case of the property (each call of its predicate). */
  nextCase(): void {
    this.caseNo += 1;
    this.chain = 0;
  }
  /** One insertion: its outcome text (code and detail, or warnings and placed points) and the arena's print after it. */
  add(code: string, cls: string, outcome: string, print: string, detail = ''): void {
    if (!this.logging) return;
    const sorted = print.split('\n').sort().join('\n');
    const h = createHash('sha256').update(outcome).update('\n').update(sorted).digest('hex').slice(0, 16);
    this.lines.push([process.env.PLAT_FUZZ_SEED ?? '-', this.property, this.caseNo, this.chain, code, cls, h, detail.replace(/[\t\n]/g, ' ')].join('\t'));
    this.chain += 1;
  }
  /**
   * One counted refusal with its band certificate (round S18, LINE 3): with PLAT_FUZZ_CERTIFICATES naming a file, one line
   * — seed, property, case, entity, class, code, detail, 'open', 'certified: …' or 'refused by step 2: …' (certifyChain.ts `cutText`).
   */
  refused(entity: string, code: string, detail: string, certificate: string): void {
    if (this.certificates === '' || this.property === null) return;
    this.refusals.push([process.env.PLAT_FUZZ_SEED ?? '-', this.property, this.caseNo, entity, refusalClassOf(detail), code, detail, certificate].map((v) => String(v).replace(/[\t\n]/g, ' ')).join('\t'));
  }
  /** Appends the property's lines (called in a `finally`, so a failing property's lines are kept too). */
  end(): void {
    if (this.on && this.lines.length > 0) appendFileSync(this.file, `${this.lines.join('\n')}\n`);
    if (this.refusals.length > 0) appendFileSync(this.certificates, `${this.refusals.join('\n')}\n`);
    this.refusals.length = 0;
    this.lines.length = 0;
    this.property = null;
  }
}

/**
 * N-46 (3): is the refusal one N-43 B's bound caused, whatever its code? E_INVARIANT — no route keeps §3.10 within the
 * bound, or an invariant check's throw turned into a refusal — or an optional chain's E_BELOW_MIN_EDGE whose detail
 * names N-43 (every route keeping clearance leaves the bound). Each is counted against its family's cap; a precision
 * refusal of any other cause (step 1's collapse, a wedge beyond attractCm) is not. Written from the ruling, not read
 * from the code under test.
 */
export function countedRefusal(code: string, detail: string): boolean {
  return code === 'E_INVARIANT' || (code === 'E_BELOW_MIN_EDGE' && detail.includes('(N-43)'));
}

/** The refusals N-43 B's bound caused (N-46 (3)) per 10⁴ cases, per property: the table's sums over its 31 seeds (S18, C-0710). */
export const MEASURED_PER_1E4 = {
  random: 64 / 31,
  constructive: 18 / 31,
  mandatory: 26 / 31,
  fidelity: 0 / 31,
} as const;

/** The 31-seed counts behind MEASURED_PER_1E4 (N-46 (4)'s 3 · √count reads them). */
export const MEASURED_COUNT = { random: 64, constructive: 18, mandatory: 26, fidelity: 0 } as const;

/** N-46 (4)'s cap per family, per 10⁴ cases: the measured rate plus 3 · √count on the 31-seed total — the ratchet's baseline. */
export function capPer1e4(family: keyof typeof MEASURED_COUNT): number {
  const c = MEASURED_COUNT[family];
  return (c + 3 * Math.sqrt(c)) / 31;
}

/**
 * The smallest count c with P(X ≤ c) ≥ 0.999 for X Poisson with mean `mean` (at least 1): the cap a property of that
 * mean refusal count takes. The terms are summed in order (exp(−mean) stays a normal double for every mean ≤ 700).
 */
export function poissonCap(mean: number): number {
  if (mean <= 0) return 1;
  let term = Math.exp(-mean);
  let sum = term;
  let c = 0;
  while (sum < 0.999) {
    c += 1;
    term *= mean / c;
    sum += term;
  }
  return Math.max(1, c);
}

/** The cap on the bound-caused refusals of one run of the family's property over `runs` cases (N-44 (3), N-46 (4), C-0221). */
export function refusalCap(family: keyof typeof MEASURED_COUNT, runs: number): number {
  return poissonCap((capPer1e4(family) * runs) / 10_000);
}

/**
 * B-FUZZ's run parameters beside the global configuration (the spec note N-12, round S9): a property stops at its first
 * failing case and reports it — its seed, path and counterexample — without shrinking. Shrinking a case of 300-point
 * walks ran 45 minutes and more at seed 31337 with no end in sight (synchronous, so the test's hard timeout cannot cut
 * it), so a red seed looked like a hang; the case replays by its seed and path.
 */
export const FUZZ_PARAMS = { endOnFailure: true } as const;
