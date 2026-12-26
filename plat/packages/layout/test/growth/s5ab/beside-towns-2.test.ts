// LINES 2 to 4 of M0-c-04 S17 on named towns (./beside-towns.ts): a later road ends on a standing one; no two leave one vertex; a fork
// that would run beside another goes to another place at the map's edge, and none is lost.
import { describe } from 'vitest';
import { town } from './beside-towns.js';

describe('a later wall\'s road ends on a standing main road, the forks of the last stage beside none', () => {
  town('river', 20, 'two gates\' roads become one outside the wall; through S6', { clear: 'all', ends: 1, gates: 8, last: 5, six: true });
  town('river', 84, 'two gates\' roads become one, and the fork beside it moves', { clear: 'all', ends: 1, gates: 7, last: 6, whole: '231bc716d133' });
  town('relief-60', 1, 'one road', { clear: 'all', ends: 1, gates: 7, last: 4 });
  town('relief-60', 16, 'one road, and at most 110 m of them in the foot of the wall', { clear: 'all', ends: 1, gates: 8, last: 4, footM: 110 });
  town('flat', 3, 'one road, and a fork moves', { clear: 'all', ends: 1, gates: 8, last: 4 });
});

describe('no two later roads of a stage leave one vertex', () => {
  town('river', 19, 'one at another vertex now, every gate stands', { clear: 'all', gates: 8, last: 5 });
});

describe('a fork that would run beside another road goes to another place at the map\'s edge', () => {
  town('river', 5, 'as many as before', { clear: 'all', last: 5 });
  town('river', 35, 'as many as before', { clear: 'all', gates: 8, last: 4 });
});
