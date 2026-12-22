import { BASE_GEO, type Geo } from './geo1.js';
import { deep2, judge2, minorOf, needleSuspect2, seed2 } from './fast2.js';
import { kerbFastOr } from './fastkerb.js';
import { kerbExact2 } from './slowkerb.js';
/** The fast functions with the exact region (the town is the reference's to the bit) … */
export const FAST_X: Geo = { ...BASE_GEO, kerb: kerbExact2, judge: judge2, minor: minorOf, needleSuspect: needleSuspect2, deep: deep2, seed: seed2 };
/** … and with the short road edge. */
export const FAST: Geo = { ...FAST_X, kerb: kerbFastOr };
