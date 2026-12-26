// the growth-drift row's hand area (testkit's hand.ts) over more seeds than the row reads: place it at packages/testkit/. args: <regime> <from> <to>
import { wayLines } from '@plat/layout';
import { handGrown } from './test/layout/growth-s5cd/hand.js';
import { fromOrigin, GROUND, measured } from './test/layout/growth-s5cd/support.js';
const [regime, from, to] = process.argv.slice(2);
let n = 0, over = 0; const by: string[] = [];
for (let seed = Number(from); seed <= Number(to); seed += 1) {
  const g = handGrown(regime as never, seed);
  const street = new Map(g.rec.streets.map((s) => [s.way.id, s.way]));
  for (const l of wayLines(g.k, g.rec.streets.map((s) => s.way.id), GROUND)) for (const run of l.runs) {
    const w = (measured('growth.drift600m', { ways: [{ id: l.way, class: 'secondary', line: fromOrigin(g.k, street.get(l.way) as never, run.points), grown: true, organic: true }] as never }) as readonly number[] | null) ?? [];
    n += w.length;
    const o = w.filter((v) => v > 90); over += o.length;
    if (o.length > 0) by.push(`${String(seed)} ${l.way} ${o.map((v) => v.toFixed(0)).join(',')}`);
  }
}
console.log(JSON.stringify({ regime, from, to, windows: n, over90: over, share: over / n, by }));
