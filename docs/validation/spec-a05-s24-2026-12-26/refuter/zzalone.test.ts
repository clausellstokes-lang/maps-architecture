import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { insertChain } from '../../../src/insert/insertChain.js';
import { tx } from '../../../src/tx/index.js';
import { spec } from '../../tx/support.js';
import { fidelityProblems } from './fidelity.js';
import { walkProblems } from './walk.js';
import * as S from './support.js';
import { replay, type Step } from './zzlib.js';
class Done extends Error {}
it('alone', () => {
  const until = Date.now() + Number(process.env.Z_MS ?? 80000);
  const keys = readFileSync(process.env.ZZ_KEYS as string, 'utf8').split('\n').filter((l) => l !== '');
  const T = Number(process.env.Z_TRIES ?? 300);
  const from = Number(process.env.Z_FROM ?? 0);
  for (let ki = from; ki < keys.length && Date.now() < until; ki++) {
    const key = keys[ki]; const [seed, prop, n, way] = key.split('/');
    let step: Step | null = null;
    try { replay(prop, Number(seed), Number(n), (p, s) => { if (s.entity === way) { step = s; throw new Done(); } S.ins(S.tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, { closed: s.closed }); }); } catch { /* done */ }
    const s = step as Step | null; if (s === null) { appendFileSync(process.env.ZZ_OUT as string, `${key} NOT REACHED\n`); continue; }
    const pts = s.points.map(([x, y]) => [x, y] as [number, number]);
    const rnd = S.generator(ki + 7); const R = (a: number, b: number): number => S.intIn(rnd, a, b);
    let found = ''; let commits = 0; let tries = 0;
    for (; tries < T && found === '' && Date.now() < until; tries++) {
      const J = [0, 10, 30, 50, 70][tries % 5];
      const np: [number, number][] = []; const at: number[] = [];
      for (let j = 0; j < pts.length; j++) { at.push(np.length); np.push(rnd() < 0.4 ? pts[j] : [pts[j][0] + R(-J, J), pts[j][1] + R(-J, J)]); if ((j + 1 < pts.length || s.closed) && rnd() < 0.5) { const z = pts[(j + 1) % pts.length]; const f = rnd(); np.push([Math.round(pts[j][0] + f * (z[0] - pts[j][0])) + R(-J, J), Math.round(pts[j][1] + f * (z[1] - pts[j][1])) + R(-J, J)]); } }
      const p = S.framed(4000);
      let placed: readonly number[] = [];
      const r = tx(p, spec(s.level, { rederivesFrom: 0 as never }), (o) => { const q = insertChain(o, np.map(([x, y]) => ({ x, y })), [{ role: s.role as never, entity: way }], 'mandatory', { closed: s.closed }); if (q.ok) placed = q.value.placed; return q; });
      if (!r.ok) continue; commits++;
      const pl = at.map((a) => placed[a]);
      try {
        const bad = [...fidelityProblems(p, s.level, 'mandatory', pts, { closed: s.closed }, pl, way), ...walkProblems(p, s.level, 'mandatory', pts, { closed: s.closed }, pl, way), ...S.allProblems(p)];
        if (bad.length === 0) found = JSON.stringify({ np, placed: pl.map((v) => [p.vertices.x[v], p.vertices.y[v]]) });
      } catch (e) { found = ''; }
    }
    appendFileSync(process.env.ZZ_OUT as string, `${key} pts ${pts.length} closed ${s.closed} tries ${tries} commits ${commits} ${found === '' ? 'none' : 'WITNESS input ' + JSON.stringify(pts) + ' ' + found}\n`);
  }
}, 3_600_000);
