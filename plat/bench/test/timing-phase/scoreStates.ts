// The two lawful states of the committed bench/src/host/reference-score.json (C-0075): the null form until the timing
// phase's first act, a whole record after it. The null form as a text for a test that needs a null file of its own,
// and what a stamp taken with the committed file must say in the state the file is found in.
import { expect } from 'vitest';
import { NO_REFERENCE_SCORE, readReferenceScore, type ReferenceScore } from '../../src/host/index.js';

/** The null form (M0-f-01's fields, C-0075), written out here and never read from the committed file. */
export const NULL_SCORE_TEXT = `${JSON.stringify(
  { $comment: 'the null form; M0-t-01 writes the score once', score: null, unit: 'ms', calibrateVersion: null, host: null, measuredAt: null, writtenBy: null, calibration: null },
  null,
  2,
)}\n`;

/** The state the committed file is found in: null, or the whole record. */
export function foundScore(): (ReferenceScore & { score: number }) | null {
  const s = readReferenceScore();
  return s.score === null ? null : { ...s, score: s.score };
}

const authorityOf = (reasons: readonly string[]): string => (reasons.length === 0 ? 'authoritative' : 'contended');

/** A detector report taken with the committed file. It carries the score and no normalisation. */
export function expectReport(r: { authority: string; reasons: string[]; referenceScore: number | null }): void {
  const f = foundScore();
  if (f === null) {
    expect(r.authority).toBe('contended');
    expect(r.reasons[0]).toBe(NO_REFERENCE_SCORE);
    expect(r.referenceScore).toBeNull();
    return;
  }
  expect(r.referenceScore).toBe(f.score);
  expect(r.reasons).not.toContain(NO_REFERENCE_SCORE);
  expect(r.authority).toBe(authorityOf(r.reasons));
}

/** A harness result taken with the committed file. It carries a normalisation and not the score. */
export function expectResult(r: { authority: string; reasons: string[]; normalisation: number | null; calibration: { before: number; after: number } }): void {
  const f = foundScore();
  if (f === null) {
    expect(r.authority).toBe('contended');
    expect(r.reasons[0]).toBe(NO_REFERENCE_SCORE);
    expect(r.normalisation).toBeNull();
    return;
  }
  expect(r.normalisation).toBeCloseTo((r.calibration.before + r.calibration.after) / 2 / f.score, 12);
  expect(r.reasons).not.toContain(NO_REFERENCE_SCORE);
  expect(r.authority).toBe(authorityOf(r.reasons));
}

// The printed lines. At null today's patterns; written, `authoritative` stands beside 0 reasons and `contended` beside
// one or more, none of them "no reference score", and the normalisation is a number.

/** The first line of `bench -- timing`. */
export const machineLine = (): RegExp =>
  foundScore() === null
    ? /^timing: machine contended — \d+ reason\(s\) over \d+ processes: no reference score/
    : /^timing: machine (?:authoritative — 0|contended — [1-9]\d*) reason\(s\) over \d+ processes: (?!.*no reference score)/;

/** The first line of `bench -- timing --batch`. */
export const probeLine = (): RegExp =>
  foundScore() === null
    ? /^timing: probe: fbm × 10 [0-9.]+ ms; contended; normalisation null; pool 0; calibrate /
    : /^timing: probe: fbm × 10 [0-9.]+ ms; (?:authoritative|contended); normalisation \d+(?:\.\d+)?; pool 0; calibrate /;

/** The stamp's line of `bench:calibrate`. */
export const stampLine = (): RegExp =>
  foundScore() === null
    ? /^calibrate: stamp contended — .*no reference score/
    : /^calibrate: stamp (?:authoritative — 0|contended — [1-9]\d*) reason\(s\): (?!.*no reference score)/;
