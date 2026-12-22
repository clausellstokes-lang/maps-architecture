// REFUTER 2's probe: every claimed no-retrace build walked run by run on the committed arena: a vertex met twice in a run, an edge walked twice, degrees.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { chainEdges, fidelityProblems } from './fidelity.js';
import { allProblems, dissolvableProblems, ins, tx, wideArena } from './support.js';
import { dumpArena, replay, type Step } from './zzlib.js';
import { buildChain } from './zzverify.test.js';
import type { Plat } from '../../../src/arena/index.js';
class Done extends Error {}
const OUT = process.env.REF2_OUT ?? '';
const o = (s: Step) => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
function look(p: Plat, s: Step, key: string): void {
  const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, o(s));
  if (!d.ok) throw new Error('step 1');
  const dec = d.value;
  const pre = chainEdges(p, s.entity).length;
  const b = buildChain(p, s, dumpArena(p).faces);
  if (!b.ok) { appendFileSync(OUT, JSON.stringify({ key, ok: false, why: b.why }) + '\n'); return; }
  const edges = chainEdges(p, s.entity);
  const adj = new Map<string, string[]>();
  for (const [a, c, e, f] of edges) { const u = `${a},${c}`; const w = `${e},${f}`; adj.set(u, [...(adj.get(u) ?? []), w]); adj.set(w, [...(adj.get(w) ?? []), u]); }
  const X = p.vertices.x; const Y = p.vertices.y;
  const at = (i: number): string => { const v = (b.placed as number[])[dec.of.indexOf(i)]; return `${X[v]},${Y[v]}`; };
  const xy = (k: string): [number, number] => k.split(',').map(Number) as [number, number];
  let bad = 0;
  // a hop u-w of a path as it stands in the final arena: the monotone walk along edges of the chain within 3 cm of the hop's line
  const expand = (u: string, w: string): string[] => {
    const [ux, uy] = xy(u); const [wx, wy] = xy(w); const L = Math.hypot(wx - ux, wy - uy);
    const t = (k: string): number => ((xy(k)[0] - ux) * (wx - ux) + (xy(k)[1] - uy) * (wy - uy)) / L;
    const off = (k: string): number => Math.abs((xy(k)[0] - ux) * (wy - uy) - (xy(k)[1] - uy) * (wx - ux)) / L;
    const walk: string[] = []; let c = u;
    while (c !== w) {
      const nx = (adj.get(c) ?? []).filter((q) => t(q) > t(c) + 0.5 && t(q) <= L + 1e-6 && off(q) <= 3).sort((q, r) => off(q) - off(r))[0];
      if (nx === undefined) { bad += 1; return [...walk, w]; }
      walk.push(nx); c = nx;
    }
    return walk;
  };
  const runs = dec.runs.map((run) => {
    const vs = run.vertices; const w: string[] = [at(vs[0])];
    for (let k = 0; k + 1 < vs.length || (run.closed && k < vs.length); k++) {
      const A = dec.points[vs[k]]; const B = dec.points[vs[(k + 1) % vs.length]];
      const r = b.routes.find((q) => q.seg[0][0] === A.x && q.seg[0][1] === A.y && q.seg[1][0] === B.x && q.seg[1][1] === B.y);
      const path = r === undefined ? [at(vs[k]), at(vs[(k + 1) % vs.length])] : r.path.map((q) => `${q.x},${q.y}`);
      if (path[0] !== w[w.length - 1]) { if (at(vs[k]) !== at(vs[(k + 1) % vs.length])) bad += 1; }
      for (let i = 1; i < path.length; i++) if (path[i] !== path[i - 1]) w.push(...expand(path[i - 1], path[i]));
    }
    const body = run.closed ? w.slice(0, -1) : w;
    const repeats = [...new Set(body.filter((k, i) => body.indexOf(k) !== i))];
    const ek = w.slice(1).map((k, i) => [k, w[i]].sort().join('|'));
    const twice = [...new Set(ek.filter((k, i) => ek.indexOf(k) !== i))];
    const deg = new Map<string, number>();
    for (const e of new Set(ek)) for (const k of e.split('|')) deg.set(k, (deg.get(k) ?? 0) + 1);
    return { closed: run.closed, points: vs.length, walk: w, repeats, twice, over2: [...deg].filter(([, n]) => n > 2), ek };
  });
  const all = runs.flatMap((r) => [...new Set(r.ek)]);
  const cross = [...new Set(all.filter((k, i) => all.indexOf(k) !== i))];
  const walked = new Set(all);
  const unwalked = edges.map(([a, c, e, f]) => [`${a},${c}`, `${e},${f}`].sort().join('|')).filter((k) => !walked.has(k));
  const fid = fidelityProblems(p, s.level, s.cls, s.points.map(([x, y]) => [x, y] as [number, number]), o(s), b.placed as number[], s.entity);
  appendFileSync(OUT, JSON.stringify({ key, ok: true, parity: b.retrace, pre, bad, unwalked, judges: [fid.length, allProblems(p).length, dissolvableProblems(p).length], chainPoints: dec.points.length, crossRunShared: cross, runs: runs.map(({ ek, ...r }) => ({ ...r, edges: ek.length })) }) + '\n');
}
it('ref2', () => {
  if (OUT === '') return;
  const keys = (process.env.REF2_KEYS ?? '').split(' ').filter((k) => k !== '');
  for (const l of readFileSync('/home/user/maps-scratch/a05r/dump/census.jsonl', 'utf8').split('\n')) {
    if (l === '') continue;
    const rec = JSON.parse(l) as { seed: number; property: string; case: number; step: Step };
    const key = `${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}`;
    if (!keys.includes(key)) continue;
    let done = false;
    try {
      replay(rec.property, rec.seed, rec.case, (p, s) => {
        if (done) throw new Done();
        const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o(s));
        if (s.entity !== rec.step.entity) return;
        done = true;
        if (r.ok) throw new Error('commits');
        look(p, s, key);
        throw new Done();
      });
    } catch (e) { if (!(e instanceof Done) && !done) throw e; if (!(e instanceof Done)) appendFileSync(OUT, JSON.stringify({ key, error: String(e) }) + '\n'); }
  }
  for (const l of readFileSync('/home/user/maps-scratch/a05r/dump/setall.jsonl', 'utf8').split('\n')) {
    if (l === '') continue;
    const c = JSON.parse(l);
    if (!keys.includes(c.id)) continue;
    const log = c.log ?? [{ level: 0, cls: 'mandatory', closed: true, points: c.frame, role: 'invisible', entity: 'arr:frame' }, ...c.segments.map((seg: unknown, i: number) => ({ level: 0, cls: 'mandatory', closed: false, points: seg, role: 'invisible', entity: `arr:s${i}` }))];
    const p = wideArena(c.gridCellCm ?? 4096);
    log.forEach((s: Step, i: number) => {
      ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o(s));
      if (i === log.length - 1) look(p, s, c.id);
    });
  }
}, 3_600_000);
