// M0-b-03, hardening round S11, line 1: the ladder on the copy against the arena's on the stress faces (sameFaces.ts).
import { describe } from 'vitest';
import { sameFaces } from './sameFaces.js';

describe('stress faces: the plan is the arena ladder\'s', () => sameFaces());
