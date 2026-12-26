import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { fidelityProblems, chainEdges } from './fidelity.js';
import { walkProblems } from './walk.js';
import { certifyChain, cutText } from './certifyChain.js';
import * as S from './support.js';
it('wit', () => { for (const f of (process.env.ZZ_IN as string).split(',')) for (const line of readFileSync(f, 'utf8').split('\n')) { if (!line.includes('"WITNESS"')) continue; const d = JSON.parse(line);
  const p = S.indexed({ vertices: d.hist.V, edges: d.hist.E }).plat; const c = d.chain; const o = { closed: c.closed };
  const exactOff = certifyChain(p, c.l, 'mandatory', c.pts, o, { exact: false });
  const r = S.ins(S.tx(p, c.l), d.np, [{ role: 'way', entity: 'way:q' }], 'mandatory', o); if (!r.ok) { appendFileSync(process.env.ZZ_OUT as string, `REFUSED ${line.slice(0, 80)}\n`); continue; }
  // the witness's points that stand for the input's: by the recorded landings
  const vs = d.placed.map(([x, y]: number[]) => { for (let v = 0; v < p.slots.vertex.top; v++) if (p.vertices.x[v] === x && p.vertices.y[v] === y && p.vertices.out[v] >= 0) return v; return -1; });
  const J = [...S.allProblems(p), ...fidelityProblems(p, c.l, 'mandatory', c.pts, o, vs, 'way:q'), ...walkProblems(p, c.l, 'mandatory', c.pts, o, vs, 'way:q')];
  appendFileSync(process.env.ZZ_OUT as string, JSON.stringify({ pts: c.pts, closed: c.closed, off: d.off, exOff: d.exOff, np: d.np, edges: chainEdges(p, 'way:q'), placed: d.placed, exactOff: cutText(exactOff).slice(0, 60), J: J.slice(0, 2), V: d.hist.V.slice(4).map((q: number[]) => q.slice(0, 2).join()).join(' '), E: d.hist.E.slice(4).map((q: number[]) => q.slice(0, 2).join('-')).join(' ') }) + '\n'); } });
