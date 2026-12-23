import { appendFileSync } from 'node:fs';
import fc from 'fast-check';
import { it } from 'vitest';
import { compareFaceKeys } from '../../src/faces2/common.js';
import { splitFace } from '../../src/faces2/index.js';
import { err } from '../../src/num/index.js';
import { tx } from '../../src/tx/index.js';
import { arbCut, arbNetCase, buildNetCase, cutPoints } from './netSupport.js';
import { bits } from '../tx/support.js';
import { pt, spec } from './support.js';

const OUT = '/home/user/maps-scratch/a07s4/work/q283.txt';
it('counts', () => {
  for (const noC of [true, false]) {
    (globalThis as { a07s4NoC?: boolean }).a07s4NoC = noC;
    const n: Record<string, number> = {};
    const count = (k: string): void => { n[k] = (n[k] ?? 0) + 1; };
    const cases = fc.sample(fc.tuple(arbNetCase, fc.array(arbCut, { minLength: 12, maxLength: 12 })), { numRuns: Number(process.env.RUNS ?? 400), seed: 9001 });
    let prints = '';
    for (const [c, draws] of cases) {
      const b = buildNetCase(c);
      if (b === null) continue;
      draws.forEach((d, j) => {
        const f = b.faces[j % b.faces.length];
        const cut = cutPoints(b.p, f, d);
        const before = bits(b.p);
        try {
          tx(b.p, spec(1), (o) => {
            const s = splitFace(o, f, cut.map(([x, y]) => pt(x, y)), { rows: [{ role: 'district_bound', entity: `cut:${j}` }] });
            count('cuts');
            if (!s.ok) { count(s.code); if (s.detail.includes('fell back')) count('fellBack'); return s; }
            count('ok');
            const other = s.value[0] === f ? s.value[1] : s.value[0];
            if (!s.value.includes(f)) count('recordGone');
            else if (compareFaceKeys(b.p, 1, f, other) > 0) count('largerKey');
            prints += s.value.join(',') + ';';
            return err<null>('E_STRUCTURAL', 'asks only');
          });
        } catch (e) { count('throw'); }
        if (bits(b.p) !== before) count('WROTE');
      });
    }
    appendFileSync(OUT, `noC=${noC} ${JSON.stringify(n)} len=${prints.length}\n`);
  }
});
