import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as S from './support.js';
import { chainEdges, fidelityProblems } from './fidelity.js';
import { walkProblems } from './walk.js';
import { certifyChain, chainSegments, cutText } from './certifyChain.js';
it('one', () => {
  const pick = (process.env.Z_PICK ?? 'EXACT').split(','); let left = Number(process.env.Z_N ?? 3);
  for (const l of readFileSync(process.env.ZZ_IN as string, 'utf8').split('\n')) {
    if (l === '' || left === 0) continue; const d = JSON.parse(l); if (!pick.includes(d.bug ?? d.note)) continue; left--;
    const p = S.framed(1200);
    for (const h of d.hist.filter((h: any) => h.id !== `way:${d.chain.c}`)) S.ins(S.tx(p, h.lv), h.pts, [{ role: 'invisible', entity: h.id }], h.cls, { closed: h.closed });
    const c = d.chain; const id = `way:${c.c}`; const o = { closed: c.closed };
    const box = (): string[] => { const E: string[] = []; for (let e = 0; e < p.slots.pair.top; e++) { if (p.halfEdges.origin[2*e] < 0) continue; try { const a = p.halfEdges.origin[2*e], b = p.halfEdges.origin[2*e+1]; const X = p.vertices.x, Y = p.vertices.y; if (X[a] % 1200 === 0 && X[b] % 1200 === 0) continue; E.push(`${X[a]},${Y[a]}-${X[b]},${Y[b]}/L${p.halfEdges.level[e]}`); } catch {} } return E; };
    const lines = [JSON.stringify(c), 'segs ' + JSON.stringify(chainSegments(p, c.l, c.cls, c.pts, o)), 'before ' + box().join('  ')];
    lines.push('cut ' + cutText(certifyChain(p, c.l, c.cls, c.pts, o)));
    const f0 = S.fingerprint(p), s0 = JSON.stringify(S.snapshot(p));
    const r = S.ins(S.tx(p, c.l), c.pts, [{ role: 'invisible', entity: id }], c.cls, o);
    lines.push(r.ok ? 'ok ' + JSON.stringify(r.warnings) + ' placed ' + r.value.placed.map((v) => `${p.vertices.x[v]},${p.vertices.y[v]}`).join(' ') : `${r.code} ${r.detail} fp ${f0 === S.fingerprint(p)} snap ${s0 === JSON.stringify(S.snapshot(p))}`);
    if (r.ok) lines.push('edges ' + JSON.stringify(chainEdges(p, id)), 'all ' + S.allProblems(p).slice(0,3).join(';'), 'fid ' + fidelityProblems(p, c.l, c.cls, c.pts, o, r.value.placed, id).join(';').slice(0,300), 'walk ' + walkProblems(p, c.l, c.cls, c.pts, o, r.value.placed, id).join(';').slice(0,300));
    appendFileSync(process.env.ZZ_OUT as string, lines.join('\n') + '\n\n');
  }
}, 600000);
