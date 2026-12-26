// LINE 1 of M0-c-04 S17 on named towns (./beside-towns.ts): a road of the second wall that ran beside another takes other ground; and towns
// in which no later road runs so are the base's, to the point.
import { describe } from 'vitest';
import { town } from './beside-towns.js';

describe('a later wall\'s road takes other ground where it would run beside a standing one', () => {
  town('river', 9, 'its second wall\'s second road; none ends on another, every gate stands', { clear: 'all', ends: 0, gates: 8, last: 5, second: 'ca95e8cce62b' });
  town('river', 16, 'its second wall\'s first road, that ran 1.6 km 21 m beside another', { clear: 'all', ends: 0, gates: 7, last: 6, second: '25b098b49741' });
  town('river', 36, 'its second wall\'s third road', { clear: 'all', ends: 0, gates: 8, last: 5, second: 'adcbced4db4c' });
});

describe('no later road runs side by side with another: the base\'s, byte for byte', () => {
  town('river', 1, 'two walls', { same: 'febecb4dfa7a' });
  town('river', 2, 'one wall', { same: '21d7b944ff6e' });
  town('flat', 1, 'two walls', { same: '642959c7b522' });
  town('flat', 2, 'its one road that parts from none stays by its pick, for another start is asked for a pick alone that finds no road', { same: '7dd7171c3593' });
  town('relief-60', 2, 'one wall', { same: '34b1fddc0e92' });
});
