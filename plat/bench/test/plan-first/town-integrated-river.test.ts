// M0-b-03, hardening round S10: the copy of a district against the arena on integrated 1 to 12, with a river, district by
// district at each district's turn, and with the lanes of its batch made on the copy (support.ts).
import { describe, vi } from 'vitest';
import { townTests } from './towns.js';

vi.mock('@plat/kernel', async (original) => (await import('./spy.js')).watchCuts(await original<typeof import('@plat/kernel')>()));
vi.mock('../../../packages/layout/src/infill/portals.js', async (original) => (await import('./spy.js')).watchEnds(await original<typeof import('../../../packages/layout/src/infill/portals.js')>()));

describe('integrated, with a river: a district read once is the arena\'s, before its lanes and after', () => townTests('integrated', true));
