// share.mts <kind> <from> <to> : for whole towns in M0's own place: how many walls, is there a bounding river at the last wall, was "town between" drawn, is there room
import { RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { RELIEF_60, riverOn } from '../src/site/fixtures.ts';
import { appendFileSync } from 'node:fs';
const [kind, a, b, out] = process.argv.slice(2); (globalThis as any).__T = { on: 1, stop: 1, shared: 1 };
const base: any = kind === 'river' ? RIVER_BLUEPRINT : riverOn(RELIEF_60);
const registry = createRegistry(); registerBase(registry);
for (let seed = Number(a); seed <= Number(b); seed += 1) { let t = ''; (globalThis as any).__PIECES = null; try { run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }); } catch (e) { t = String((e as Error).message); } const k = t.indexOf('GYSTOP '); appendFileSync(out, `${kind} ${seed} ${JSON.stringify((globalThis as any).__PIECES ?? null)} ${k < 0 ? t.slice(0, 160) || 'no stop' : t.slice(k + 7).split('\n')[0]}\n`); }
