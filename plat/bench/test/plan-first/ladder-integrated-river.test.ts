// M0-b-03, hardening round S11, line 1: the ladder on the copy against the arena's on integrated 1 to 12, with a river (sameTowns.ts).
import { describe } from 'vitest';
import { sameTowns } from './sameTowns.js';

describe('integrated, with a river: the plan is the arena ladder\'s town', () => sameTowns('integrated', true));
