// M0-b-03, hardening round S11, line 1: the ladder on the copy against the arena's on fusion 1 to 12, with a river (sameTowns.ts).
import { describe } from 'vitest';
import { sameTowns } from './sameTowns.js';

describe('fusion, with a river: the plan is the arena ladder\'s town', () => sameTowns('fusion', true));
