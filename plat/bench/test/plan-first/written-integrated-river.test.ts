// M0-b-03, hardening round S12, lines 1 and 3: the loader against the oracle of the write, and the seeds of the edges read again, on integrated 1 to 12, with a river (writtenTowns.ts).
import { describe } from 'vitest';
import { writtenTowns } from './writtenTowns.js';

describe('integrated, with a river: a plan loaded is the plan written by the arena\'s doors', () => writtenTowns('integrated', true));
