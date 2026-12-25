// The two lawful forms of the committed reference-score file (C-0075, Q255): the null form until the timing phase's first
// act, a whole record after it, nothing between. M0-f-01's reader refuses less (of the seven half-written files of the
// state test only the one with a null host) and its source stays; this rule is the timing phase's own, for the state test
// (bench/test/host/host.test.ts) and for the check of the tree before the first act (preflight.ts), which asks for this
// script's own `writtenBy` besides.
import { CALIBRATE_VERSION, scoreDrift } from '../calibrate/index.js';
import { DRIFT_LIMIT } from '../timing/contention.js';

/** How this script signs the score it writes (index.ts adds the token after it). */
export const SCORE_WRITTEN_BY = "M0-t-01 through bench:timing-phase (M0-t-00's script)";

const positive = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0;
const named = (x: unknown): x is string => typeof x === 'string' && x.trim() !== '';

/** What is wrong with a reference-score file's text: [] for the null form and for a whole record. */
export function scoreFileProblems(text: string): string[] {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return ['not JSON'];
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return ['not an object'];
  const r = raw as Record<string, unknown>;
  const p: string[] = [];
  if (r['unit'] !== 'ms') p.push('unit: not ms');
  if (r['score'] === null) {
    for (const k of ['calibrateVersion', 'host', 'measuredAt', 'writtenBy', 'calibration']) if (r[k] !== null) p.push(`${k}: not null beside a null score`);
    return p;
  }
  const score = r['score'];
  if (!positive(score)) p.push('score: no finite number above 0');
  const s = (r['calibration'] as { scores?: unknown } | null | undefined)?.scores;
  if (!Array.isArray(s) || s.length !== 2 || !positive(s[0]) || !positive(s[1])) p.push('calibration: not two scores above 0');
  else {
    if (scoreDrift(s[0], s[1]) > DRIFT_LIMIT) p.push('calibration: two scores more than 5 % apart');
    // the writer stores the mean of the two; another score was typed in by hand and would skew every normalised figure
    const mean = (s[0] + s[1]) / 2;
    if (positive(score) && Math.abs(score - mean) > 1e-9 * mean) p.push('score: not the mean of its two calibrate scores');
  }
  if (r['calibrateVersion'] !== CALIBRATE_VERSION) p.push("calibrateVersion: not the source's");
  if (!named((r['host'] as { cpu?: unknown } | null | undefined)?.cpu)) p.push('host: no host record');
  if (!named(r['measuredAt']) || !Number.isFinite(Date.parse(r['measuredAt']))) p.push('measuredAt: no date');
  if (!named(r['writtenBy'])) p.push('writtenBy: no writer');
  return p;
}

/** What keeps a changed reference-score file from being this script's own whole record ([]: it is one). */
export function ownScoreProblems(text: string): string[] {
  const p = scoreFileProblems(text);
  if (p.length > 0) return p;
  const r = JSON.parse(text) as { score: number | null; writtenBy: string | null };
  if (r.score === null) return ['score: null, and the file is changed'];
  return (r.writtenBy ?? '').startsWith(SCORE_WRITTEN_BY) ? [] : ['writtenBy: not this script'];
}
