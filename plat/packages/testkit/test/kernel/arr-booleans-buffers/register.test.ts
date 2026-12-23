// M0-a-08's refusal register (N-44 (4); N-46 (5); C-0231) and the PENDING-S3 lines it clears (N-43, N-44:
// "M0-a-08's PENDING-S3 lines clear when line A no longer throws and line B either commits within the bound or is
// refused within the cap"). Each registered case is an operation and its whole input, run through the same judge as the
// agreement runs, and each list says what its rows do NOW:
//  - `refused`: refused, with a typed refusal (never a throw) that replays on insertChain alone (`classifyRefusal`). Empty
//    since hardening round S6: where the scratch overlay refuses, the exact pass gives the region, so no lawful input is
//    refused (J264). The list and its rule stay for a case that would be;
//  - `committed`: a result, judged against both oracles and passing — rings, or a judged `empty`; the row's `outcome` says
//    which. The 73 rows of the round's measure at the PR size, every one refused when it was taken (its note keeps the
//    refusal as it read then);
//  - `pending`: the repros the PENDING-S3 lines were classified on. They stay here, and all of them commit; each note says
//    so.
// A RED HERE MEANS A ROW IS IN THE WRONG LIST, and says which way it went. A `refused` row that now commits is moved, whole
// and with its outcome, to `committed`; a `committed` or `pending` row that is refused again is a defect (J264), never a
// row to move back. A row is never dropped: the total is asserted.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadOracles } from '../../../src/oracles/index.js';
import {
  judgeBoolean,
  judgeBuffer,
  judgeInset,
  judgeOffset,
  newHarness,
  type BooleanCase,
  type BufferCase,
  type FaceCase,
  type Harness,
} from './support.js';

/** One registered case: its id, its operation, why it is here and its whole input (the judge's case). */
interface Registered {
  id: string;
  op: 'union' | 'intersection' | 'difference' | 'xor' | 'buffer' | 'offsetFace' | 'insetRing';
  note: string;
  input: unknown;
}

/** A row whose case commits, and with what: rings, or nothing (E_DEGENERATE `empty`, the oracles agreeing). */
interface Committed extends Registered {
  outcome: 'rings' | 'empty';
}

/** One case's run and its replay take seconds on a loaded machine (the slowest seen: 6 s); a hang still fails. */
const CASE_TIMEOUT = 120_000;

// `oracleHang` holds H-offsetFace-6101, the case on which polygon-clipping (an oracle) did not terminate (C-0231). It is
// not run by this file: since M0-k-03's hardening round S1 (KI-6; C-0414) every polygon-clipping call runs under a step
// budget, and k-03's `test/oracles/budget.test.ts` runs this case under it — its buffer call answered under another
// quarter turn, and end to end through this harness's `oracleOffset`, terminating with both oracles agreeing — so the
// entry stays here as the guard's witness, read from this file by that pin (Q97 (c)). The second hang the guard
// answers is agreement-buffer's case at PLAT_FUZZ_SEED=1595 (1 000 runs), pinned in k-03's own fixture
// `test/oracles/fixtures/hang-1595-buffer.json` (answered under the 270° turn).
const REGISTER = JSON.parse(readFileSync(new URL('./register.json', import.meta.url), 'utf8')) as {
  pending: Committed[];
  refused: Registered[];
  committed: Committed[];
  oracleHang: Registered[];
};

beforeAll(async () => {
  await loadOracles();
});

/** The case run through its judge: no throw; the harness after it, and what the operation gave. */
function rerun(c: Registered): { h: Harness; gave: string } {
  const h = newHarness();
  let ours: ReturnType<typeof judgeOffset> = null;
  expect(() => {
    if (c.op === 'buffer') ours = judgeBuffer(h, c.input as BufferCase);
    else if (c.op === 'offsetFace') ours = judgeOffset(h, c.input as FaceCase);
    else if (c.op === 'insetRing') ours = judgeInset(h, c.input as FaceCase);
    else ours = judgeBoolean(h, c.input as BooleanCase);
  }).not.toThrow();
  const r = ours as ReturnType<typeof judgeOffset>;
  return { h, gave: r === null ? 'no face' : r.ok ? 'rings' : r.code === 'E_DEGENERATE' ? r.detail : r.code };
}

/** Refused as insertChain's, or committed — by the overlay or by a second try — and passing against both oracles. */
function cleanOutcome(c: Registered, h: Harness): 'refused' | 'committed' {
  const t = h.engineRefusals;
  expect(t.secondTries.own, `${c.id}: an overlay refused by a fault of the arrangement's own — ${t.ownCases.join(' | ')}`).toBe(0);
  expect(t.setup, `${c.id}: the case's own face refused`).toBe(0);
  if (t.reached === 1) return 'refused';
  expect(t.reached).toBe(0);
  expect(h.failures, c.id).toEqual([]);
  expect(h.invalid, c.id).toEqual([]);
  const line = h.report.line(c.op);
  expect(line.draws, `${c.id}: judged against the oracles`).toBe(1);
  expect(line.unattractedPass + line.attractedPass).toBe(1);
  return 'committed';
}

/** A row that commits: its judge's word, and its own on what came out. */
function commits(c: Committed): void {
  const { h, gave } = rerun(c);
  expect(cleanOutcome(c, h), `${c.id}: ${h.engineRefusals.reachedCases.join(' | ')}`).toBe('committed');
  expect(gave, c.id).toBe(c.outcome);
}

describe('the PENDING-S3 lines (N-43 A and B; N-44): every repro commits within the bars', () => {
  for (const c of REGISTER.pending) {
    it(`${c.id} (${c.op}): ${c.note}`, { timeout: CASE_TIMEOUT }, () => {
      commits(c);
    });
  }
});

describe('the refusal register (N-44 (4)): each row is in the list that says what its case does', () => {
  it('holds every row it ever held, each once: 73 of the measure, 9 pending, 1 that hung an oracle', () => {
    const all = [...REGISTER.refused, ...REGISTER.committed, ...REGISTER.pending, ...REGISTER.oracleHang];
    expect(all).toHaveLength(83);
    expect(new Set(all.map((c) => c.id)).size).toBe(83);
    expect(REGISTER.refused.length + REGISTER.committed.length).toBe(73);
    expect([REGISTER.pending.length, REGISTER.oracleHang.length]).toEqual([9, 1]);
  });

  it('holds a case of both families that refused in the round’s measure: buffer and offsetFace', () => {
    for (const op of ['buffer', 'offsetFace']) expect(REGISTER.committed.some((c) => c.op === op), op).toBe(true);
  });

  it('a planted refusal on a committed row is no commit', () => {
    const c = REGISTER.committed[0];
    const h = newHarness();
    h.engineRefusals.reached = 1;
    expect(cleanOutcome(c, h)).toBe('refused');
    h.engineRefusals.secondTries.own = 1;
    expect(() => cleanOutcome(c, h)).toThrow(/a fault of the arrangement's own/);
    // and a harness that judged nothing is none either
    expect(() => cleanOutcome(c, newHarness())).toThrow(/judged against the oracles/);
  });

  for (const c of REGISTER.refused) {
    it(`${c.id} (${c.op}) is refused: ${c.note}`, { timeout: CASE_TIMEOUT }, () => {
      expect(cleanOutcome(c, rerun(c).h), `${c.id} commits: move it to \`committed\``).toBe('refused');
    });
  }
  for (const c of REGISTER.committed) {
    it(`${c.id} (${c.op}) commits, ${c.outcome}: ${c.note}`, { timeout: CASE_TIMEOUT }, () => {
      commits(c);
    });
  }
});
