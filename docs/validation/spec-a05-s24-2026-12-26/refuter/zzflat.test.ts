import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as S from './support.js';
import { fidelityProblems, chainEdges } from './fidelity.js';
import { walkProblems } from './walk.js';
import { certifyChain, cutText } from './certifyChain.js';
type P2 = [number, number];
const SET = (JSON.parse(readFileSync(new URL('./register/s15-routerset.json', import.meta.url), 'utf8')) as any).cases;
for (const id of (process.env.Z_IDS ?? 'flat-9,integrated-751,integrated-73,integrated-243,site-relief-3000-default-77').split(',')) it(id, () => {
  const c = SET.find((x: any) => x.id === id); const until = Date.now() + Number(process.env.Z_MS ?? 25000);
  const build = () => { const p = S.wideArena(c.gridCellCm); S.ins(S.tx(p, 0), c.frame, [{ role: 'invisible', entity: 'arr:frame' }], 'mandatory', { closed: true }); c.segments.slice(0, -1).forEach((s: P2[], i: number) => S.ins(S.tx(p, 0), s, [{ role: 'invisible', entity: `arr:s${i}` }], 'mandatory')); return p; };
  const seg = c.segments[c.segments.length - 1] as P2[]; let p = build(); const rnd = S.generator(5); const R = (a: number, b: number) => S.intIn(rnd, a, b);
  const cut = certifyChain(p, 0, 'mandatory', seg, {}); const cx = certifyChain(p, 0, 'mandatory', seg, {}, { exact: false });
  let n = 0, ok = 0, w = 0; let found = '';
  for (; Date.now() < until && found === ''; n++) { const J = [30, 50, 70][n % 3]; const j = (a: P2): P2 => (rnd() < 0.3 ? a : [a[0] + R(-J, J), a[1] + R(-J, J)]); const np: P2[] = [j(seg[0])]; const m = R(0, 3); for (let g = 1; g <= m; g++) { const f = rnd(); np.push([Math.round(seg[0][0] + f * (seg[1][0] - seg[0][0])) + R(-J, J), Math.round(seg[0][1] + f * (seg[1][1] - seg[0][1])) + R(-J, J)]); } np.push(j(seg[1]));
    const r = S.ins(S.tx(p, 0), np, [{ role: 'way', entity: 'way:q' }], 'mandatory'); if (!r.ok) continue; ok++; const pl = [r.value.placed[0], r.value.placed[np.length - 1]];
    try { if ([...S.allProblems(p), ...fidelityProblems(p, 0, 'mandatory', seg, {}, pl, 'way:q'), ...walkProblems(p, 0, 'mandatory', seg, {}, pl, 'way:q')].length === 0) found = JSON.stringify({ np, edges: chainEdges(p, 'way:q'), placed: pl.map((v) => [p.vertices.x[v], p.vertices.y[v]]) }); } catch {} p = build(); }
  appendFileSync(process.env.ZZ_OUT as string, `${id} ${JSON.stringify(seg)} ${cutText(cut).slice(0, 120)} | EXACT off: ${cutText(cx).slice(0, 40)} | tries ${n} commits ${ok} ${found === '' ? 'no witness' : 'WITNESS ' + found}\n`);
}, 600000);
