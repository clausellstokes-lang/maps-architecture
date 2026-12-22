// REFUTER's probe: the certificate against the kernel's OWN commits over a slice of the census families; and the YES builds' role consistency.
import { appendFileSync, readFileSync } from 'node:fs';
import { it } from 'vitest';
import { decimate } from '../../../src/insert/decimate.js';
import { fidelityProblems } from './fidelity.js';
import { allProblems, dissolvableProblems, ins, tx } from './support.js';
import { certify } from './zzengine.js';
import { certify as certRef } from './zz-ref-engine.js';
import { buildChain } from './zzverify.test.js';
import { chainEdges } from './fidelity.js';
import { dumpArena, replay, type Step } from './zzlib.js';
type P2 = [number, number];
const optOf = (s: Step): { closed: boolean; pinned?: readonly number[] } => ({ closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) });
it('commits', () => {
  const out = process.env.REF_OUT ?? '';
  if (out === '' || process.env.REF_FAM === undefined) return;
  const [fam, seed, from, max] = process.env.REF_FAM.split(':');
  const t0 = Date.now();
  let chains = 0; let segsN = 0; let cuts = 0; let i = Number(from);
  for (; i < Number(from) + Number(max) && Date.now() - t0 < 480_000; i++) {
    replay(fam, Number(seed), i, (p, s) => {
      const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optOf(s));
      const ar = d.ok ? dumpArena(p) : null;
      const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optOf(s));
      if (!r.ok || !d.ok || ar === null || s.points.length > 40) return;
      chains += 1;
      const segs: [P2, P2][] = [];
      for (const run of d.value.runs) { const vs = run.vertices; for (let k = 0; k + 1 < vs.length || (run.closed && k < vs.length); k++) { const a = d.value.points[vs[k]]; const b = d.value.points[vs[(k + 1) % vs.length]]; if (a.x !== b.x || a.y !== b.y) segs.push([[a.x, a.y], [b.x, b.y]]); } }
      for (const [a, b] of segs) {
        segsN += 1;
        const c = certify(ar, s.level, a, b);
        if (c.verdict !== 'cut') continue;
        cuts += 1;
        appendFileSync(out, `${JSON.stringify({ key: `${seed}/${fam}/${i}/${s.entity}`, cls: s.cls, level: s.level, nseg: segs.length, seg: [a, b], walls: c.walls, pair: certRef(ar, s.level, a, b, { pair: true }).verdict, wide: certRef(ar, s.level, a, b, { pair: true, wide: segs }).verdict, U: certRef(ar, s.level, a, b, { wide: segs, rules: 'U' }).verdict, fid: fidelityProblems(p, s.level, s.cls, s.points as P2[], optOf(s), r.value.placed, s.entity), all: allProblems(p).length, dis: dissolvableProblems(p).length })}\n`);
      }
    });
  }
  appendFileSync(out, `${JSON.stringify({ done: `${fam}:${seed}`, cases: i - Number(from), chains, segsN, cuts, ms: Date.now() - t0 })}\n`);
}, 900_000);
it('roles', () => {
  const out = process.env.REF_ROLES ?? '';
  if (out === '') return;
  const want = new Set(readFileSync(process.env.REF_KEYS as string, 'utf8').split('\n'));
  for (const l of readFileSync(process.env.ZZ_IN as string, 'utf8').split('\n')) {
    if (l === '') continue;
    const rec = JSON.parse(l) as { seed: number; property: string; case: number; step: Step };
    const key = `${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}`;
    if (!want.has(key)) continue;
    let done = false;
    try {
      replay(rec.property, rec.seed, rec.case, (p, s) => {
        if (done) throw new Error('done');
        if (s.entity !== rec.step.entity) { ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optOf(s)); return; }
        done = true;
        const ar = dumpArena(p);
        const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, optOf(s));
        const b = buildChain(p, s, ar.faces);
        const deg = new Map<string, number>();
        for (const [ux, uy, wx, wy] of chainEdges(p, s.entity)) for (const k of [`${ux},${uy}`, `${wx},${wy}`]) deg.set(k, (deg.get(k) ?? 0) + 1);
        const odd = [...deg].filter(([, v]) => v % 2 === 1).map(([k, v]) => `${k}:${v}`);
        const par = new Set<string>();
        if (b.ok && d.ok && b.placed !== undefined) {
          const vo: number[] = [];
          d.value.of.forEach((j, i) => { vo[j] = (b.placed as number[])[i]; });
          const tog = (j: number): void => { const v = vo[j]; if (v === undefined) { par.add('?'); return; } const k = `${p.vertices.x[v]},${p.vertices.y[v]}`; if (!par.delete(k)) par.add(k); };
          for (const r of d.value.runs) if (!r.closed) { tog(r.vertices[0]); tog(r.vertices[r.vertices.length - 1]); }
        }
        const oddSet = new Set(odd.map((o) => o.split(':')[0]));
        const mism = [...new Set([...par, ...oddSet])].filter((k) => par.has(k) !== oddSet.has(k));
        // corners below 12 degrees... reported only for optional chains: any two chain/other edges at a vertex of the route
        appendFileSync(out, `${JSON.stringify({ key, cls: s.cls, role: s.role, closed: s.closed, npts: s.points.length, mism, ok: b.ok, why: b.why, runs: d.ok ? d.value.runs.map((r) => [r.closed, r.vertices.length]) : null, odd, gt2: [...deg].filter(([, v]) => v > 2).length })}\n`);
        throw new Error('done');
      });
    } catch (e) { if (!done) throw e; }
  }
}, 900_000);
