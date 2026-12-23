// REFUTER's probe: counter-examples to the certificate, and the 65 cuts re-read with wider rows.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { addRole, allocVertex, type Plat } from '../../../src/arena/index.js';
import { beginIndexBatch, endIndexBatch, indexAdd, ITEM_EDGE, ITEM_VERTEX } from '../../../src/index/index.js';
import { rewalk } from '../../../src/insert/rewalk.js';
import { linkEdge } from '../../../src/insert/snapRound.js';
import { decimate } from '../../../src/insert/decimate.js';
import { fidelityProblems } from './fidelity.js';
import { allProblems, dissolvableProblems, framed, ins, tx, vertexAtPoint } from './support.js';
import { certify } from './zzengine.js';
import { certify as certRef } from './zz-ref-engine.js';
import { buildChain } from './zzverify.test.js';
import { dumpArena, replay, type Step } from './zzlib.js';
type P2 = [number, number];
const say = (...a: unknown[]): void => appendFileSync(process.env.REF_LOG ?? '/dev/null', `${a.join(' ')}\n`);
function raw(p: Plat, n: 0 | 1 | 2, path: P2[], entity: string): void {
  const t = tx(p, n);
  beginIndexBatch(p, n);
  const pairs: number[] = [];
  let prev = -1;
  for (const [x, y] of path) {
    let v = vertexAtPoint(p, x, y) as number;
    if (v < 0) { v = allocVertex(p, { x, y } as never, n, 0); indexAdd(p, { kind: ITEM_VERTEX, level: n, slot: v }); t.journal.vertices.push(v); }
    if (prev >= 0) { const h = linkEdge(p, prev, v, n); addRole(p, h, { role: 'way', entity } as never, n); indexAdd(p, { kind: ITEM_EDGE, level: n, slot: h >> 1 }); pairs.push(h >> 1); }
    prev = v;
  }
  const r = rewalk(t, { pairs }, []);
  endIndexBatch(p);
  if (!r.ok) throw new Error(r.code + r.detail);
}
const segsOf = (pts: P2[]): [P2, P2][] => pts.slice(1).map((b, i) => [pts[i], b]);
function ex(name: string, base: P2[][], chain: P2[]): void {
  const mk = (): Plat => { const p = framed(4000); base.forEach((b, i) => raw(p, 0, b, `way:a${i}`)); return p; };
  const p = mk();
  const s = { level: 0, cls: 'mandatory', closed: false, points: chain, entity: 'way:x', role: 'way' } as unknown as Step;
  const ar = dumpArena(p);
  say(name, 'BASE problems', JSON.stringify(allProblems(p)));
  for (const [a, b] of segsOf(chain)) {
    const c = certify(ar, 0, a, b);
    const c1 = certRef(ar, 0, a, b, { pair: true });
    const c2 = certRef(ar, 0, a, b, { pair: true, wide: segsOf(chain) });
    say(name, 'seg', JSON.stringify([a, b]), 'certify', c.verdict, c.walls.join('; '), '| pair fix', c1.verdict, '| pair + chain-wide', c2.verdict);
  }
  const b = buildChain(p, s, ar.faces);
  say(name, 'build', b.ok, b.why ?? '', JSON.stringify(b.routes.map((r) => r.path.map((q) => [q.x, q.y, q.kind]))));
  if (b.ok) say(name, 'JUDGES fid', JSON.stringify(fidelityProblems(p, 0, 'mandatory', chain, {}, b.placed as never, 'way:x')), 'all', JSON.stringify(allProblems(p)), 'dis', JSON.stringify(dissolvableProblems(p)));
  const p2 = mk();
  const r = ins(tx(p2, 0), chain, [{ role: 'way', entity: 'way:x' }], 'mandatory');
  say(name, 'KERNEL', r.ok ? 'COMMITS' : `${r.code} ${r.detail}`, r.ok ? JSON.stringify([fidelityProblems(p2, 0, 'mandatory', chain, {}, r.value.placed, 'way:x'), allProblems(p2), dissolvableProblems(p2)]) : '');
}
describe('zz ref', () => {
  it('counter-examples', () => {
    ex('T1', [[[100, 2000], [3900, 2000]], [[100, 2000], [1000, 2001], [2900, 2001], [3900, 2000]]], [[2000, 1000], [2010, 3000]]);
    ex('T2', [[[3200, 2020], [200, 2000], [3220, 2000]]], [[3190, 2500], [3240, 1500], [1700, 1500], [1700, 2500]]);
  }, 600_000);
  it('cuts again', () => {
    const out = process.env.REF_OUT ?? '';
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
          const o = { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
          if (s.entity !== rec.step.entity) { ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, o); return; }
          done = true;
          const ar = dumpArena(p);
          const d = decimate(tx(p, s.level), s.points.map(([x, y]) => ({ x, y })), s.cls, o);
          if (!d.ok) throw new Error('done');
          const segs: [P2, P2][] = [];
          for (const run of d.value.runs) { const vs = run.vertices; for (let k = 0; k + 1 < vs.length || (run.closed && k < vs.length); k++) { const a = d.value.points[vs[k]]; const b = d.value.points[vs[(k + 1) % vs.length]]; if (a.x !== b.x || a.y !== b.y) segs.push([[a.x, a.y], [b.x, b.y]]); } }
          const res = segs.map(([a, b]) => ({ a, b, c: certify(ar, s.level, a, b) })).filter((x) => x.c.verdict === 'cut').map((x) => ({ seg: [x.a, x.b], walls: x.c.walls, pair: certRef(ar, s.level, x.a, x.b, { pair: true }).verdict, wide: certRef(ar, s.level, x.a, x.b, { pair: true, wide: segs }).verdict, by: Object.fromEntries(['U', 'V', 'P', 'N', 'H', 'C', 'UVPC'].map((rules) => [rules, certRef(ar, s.level, x.a, x.b, { pair: true, wide: segs, rules }).verdict])) }));
          appendFileSync(out, `${JSON.stringify({ key, nseg: segs.length, res })}\n`);
          throw new Error('done');
        });
      } catch (e) { if (!done) throw e; if (!String(e).includes('done')) appendFileSync(out, `${JSON.stringify({ key, err: String(e).slice(0, 300) })}\n`); }
    }
  }, 3_000_000);
});
