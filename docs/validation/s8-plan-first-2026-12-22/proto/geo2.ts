import { interiorSpine } from '../../../packages/layout/src/infill/deepInterior.js';
import { BASE_GEO, type Geo } from './geo1.js';
import { deep2, judge2, minorOf, needleSuspect2, seed2 } from './fast2.js';
import { kerbFastOr } from './fastkerb.js';
import { antennaCut, kerbEndsSquare, meanNormalCut, needleTips, reflexPreCut, slideFeet, squaredFarEnd, straightCandidate } from './ladder2.js';
import { planCut } from './planner2.js';
import { rayHit } from './sides2.js';
import { kerbExact2 } from './slowkerb.js';
/** The fast functions with the exact region (the town is the reference's to the bit) … */
export const FAST_X: Geo = { ...BASE_GEO, kerb: kerbExact2, judge: judge2, minor: minorOf, needleSuspect: needleSuspect2, deep: deep2, seed: seed2, antennaCut, kerbEndsSquare, meanNormalCut, needleTips, slideFeet, squaredFarEnd, straightCandidate, rayHit, interiorSpine, planCut,
  hasAntenna: (r) => { const m = r?.length ?? 0; for (let i = 0; i < m; i += 1) { const a = r[i === 0 ? m - 1 : i - 1]; const b = r[i + 1 === m ? 0 : i + 1]; if (a.x === b.x && a.y === b.y) return true; } return false; },
  reflexPreCut: (kf, s, d, c, w) => reflexPreCut(kf, s(), d, c, w) } as Geo;
/** … and with the short road edge. */
export const FAST: Geo = { ...FAST_X, kerb: kerbFastOr };
