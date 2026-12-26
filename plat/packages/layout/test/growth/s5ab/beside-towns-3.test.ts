// LINES 2 to 4 of M0-c-04 S17 on a steep hill and on rolling ground (./beside-towns.ts): every gate of the second wall stands, where two to
// six of eight were left out for want of a way; and one valley that leaves no fork another place.
import { describe } from 'vitest';
import { town } from './beside-towns.js';

describe('the second wall on a hill of 3 000 m: eight gates of eight', () => {
  town('relief-3000', 1, 'four were left out; through S6', { ends: [4], gates: 8, six: true });
  town('relief-3000', 3, 'five were left out', { clear: 'walled', ends: [3], gates: 8 });
  town('relief-3000', 8, 'five were left out; no two of its roads at one vertex', { ends: [5], gates: 8 });
  town('relief-3000', 16, 'six were left out', { ends: [6], gates: 8 });
  town('relief-3000', 25, 'none of its later roads lies in the foot of the wall, where 522 m did', { ends: [1], gates: 8, footM: 0 });
});

describe('the forks of the last stage', () => {
  town('relief-60', 5, 'one that ran beside another moves, as many as before', { clear: 'all', last: 5 });
  town('relief-3000', 22, 'three in one valley, 25 m apart, find no other place and stand as on the base', { same: 'd3b240fe4123', last: 8 });
});
