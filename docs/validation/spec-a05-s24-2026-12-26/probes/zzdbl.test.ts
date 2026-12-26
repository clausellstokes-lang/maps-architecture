// PROBE (child HR), Q327: two lines of one apex under 3 degrees, the arena's edges laid in two slot orders: the port route's paths must be the same.
import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import { portSearch } from '../../../src/insert/snapRound.js';
import { chainJournal, type ChainCtx } from '../../../src/insert/stretch.js';
import { indexed, pt, tx } from './support.js';
import type { ArenaSpec } from '../step1-2/support.js';
const build = (far: number, swap: boolean, turn: boolean): ArenaSpec => {
  const e: [number, number, number][] = [turn ? [5, 4, 0] : [4, 5, 0], [4, 6, 0]];
  return { vertices: [[0, 0, 0], [4000, 0, 0], [4000, 4000, 0], [0, 4000, 0], [100, 1000, 0], [3900, 1000, 0], [3900, 1000 + far, 0]], edges: [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 0, 0], ...(swap ? [e[1], e[0]] : e)] } as ArenaSpec;
};
it('orders', () => {
  const paths = (far: number, x: number, swap: boolean, turn: boolean): string[] => {
    const p = indexed(build(far, swap, turn)).plat;
    const t = tx(p, 0);
    const ctx = { tx: t, p, n: 0, cls: 'mandatory', rows: [], warnings: [], journal: chainJournal(t), pairsFrom: 0, txPairsFrom: 0, maxPass: 0, strict: false, undo: [] } as unknown as ChainCtx;
    const r = portSearch(ctx, { pa: pt(x, 900), pb: pt(x, 1100), a: -1, b: -1, aFree: [pt(x, 900)], bFree: [pt(x, 1100)], ownPairs: new Set(), ownVertices: new Set() });
    if (!r.ok || r.value === null) return ['none'];
    const out: string[] = [];
    for (let i = 0; i < 60; i++) {
      const g = r.value.next();
      if (g === null) break;
      const at = (v: number): string => `${p.vertices.x[v]},${p.vertices.y[v]}`;
      out.push(g.map((q) => `${q.x},${q.y}${q.host === null ? '' : `[${[at(q.host[0]), at(q.host[1])].sort().join(' ')}]`}`).join(' '));
      r.value.giveUp(g[1], false);
    }
    return out;
  };
  let same = 0; const diff: string[] = [];
  for (const far of [30, 40, 50, 60, 80, 100]) for (let x = 126; x < 190; x += 4) {
    const a = paths(far, x, false, false);
    for (const [s, u] of [[true, false], [false, true], [true, true]] as const) { const b = paths(far, x, s, u); if (JSON.stringify(a) === JSON.stringify(b)) same += 1; else diff.push(`far ${far} x ${x}: ${a.find((q, i) => q !== b[i])} | ${b.find((q, i) => q !== a[i])}`); }
  }
  appendFileSync(process.env.ZZ_OUT as string, `same ${same} differ ${diff.length}\n${diff.slice(0, 3).join('\n')}\n`);
}, 100000);
