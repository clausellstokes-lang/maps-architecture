import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import * as S from './support.js';
import * as B from '/home/user/maps-scratch/base0-wt/plat/packages/kernel/test/insert/step3-5/support.js';
import * as O from './shapeOracle.js';
import * as BO from '/home/user/maps-scratch/base0-wt/plat/packages/kernel/test/insert/step3-5/shapeOracle.js';
import { fidelityProblems, chainEdges } from './fidelity.js';
import { walkProblems } from './walk.js';
import { certifyChain, chainSegments, cutText } from './certifyChain.js';
import { countedRefusal } from './caps.js';
import { isVertexLive, outgoing, edgeLevel } from '../../../src/arena/index.js';
const out = (o: unknown): void => appendFileSync(process.env.ZZ_OUT as string, JSON.stringify(o) + '\n');
type P2 = [number, number];
const within = (x: number, y: number, a: P2, b: P2): boolean => S.segDist(x, y, a[0], a[1], b[0], b[1]) <= Math.sqrt(5408) + 1e-9;
it('ref', () => {
  const until = Date.now() + Number(process.env.Z_MS ?? 60000);
  const seed = Number(process.env.Z_SEED ?? 1);
  const PERT = Number(process.env.Z_PERT ?? 60);
  const n = { cases: 0, chains: 0, commits: 0, refused: 0, cut: 0, open: 0, other: 0, newly: 0, lost: 0, moved: 0, exact: 0, exactOff: 0, wit: 0 };
  for (let i = 0; Date.now() < until; i++) {
    n.cases++;
    const rnd = S.generator(seed * 100003 + i);
    const R = (lo: number, hi: number): number => S.intIn(rnd, lo, hi);
    const SIDE = 1200;
    const W = (process.env.Z_W ?? '120,180,260').split(',').map(Number)[R(0, 2)];
    const L0 = 600 - W / 2;
    let p = S.framed(SIDE);
    const q = B.framed(SIDE);
    const hist: { lv: number; pts: P2[]; closed: boolean; cls: 'mandatory' | 'optional'; id: string }[] = [];
    const rebuild = (): typeof p => { const a = S.framed(SIDE); for (const h of hist) S.ins(S.tx(a, h.lv as never), h.pts, [{ role: 'invisible', entity: h.id }], h.cls, { closed: h.closed }); return a; };
    const k = R(5, 14);
    let lv = R(0, 2);
    let hub: P2 = [R(L0, L0 + W), R(L0, L0 + W)];
    for (let c = 0; c < k; c++) {
      if (rnd() < 0.2 && lv < 4) lv++;
      const l = rnd() < 0.12 ? R(0, 4) : lv;
      const vs: P2[] = [];
      for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && p.vertices.x[v] > 300 && p.vertices.x[v] < 900) vs.push([p.vertices.x[v], p.vertices.y[v]]);
      const pick = (): P2 => (vs.length > 0 && rnd() < 0.45 ? vs[R(0, vs.length - 1)] : [R(L0, L0 + W), R(L0, L0 + W)]);
      let pts: P2[]; let closed = false;
      const kind = rnd();
      if (kind < 0.35) { // a ray of a fan
        const a = rnd() * 0.5 + (i % 7); const len = R(100, W);
        pts = [hub, [Math.round(hub[0] + len * Math.cos(a)), Math.round(hub[1] + len * Math.sin(a))]];
        if (rnd() < 0.3) pts.push(pick());
      } else if (kind < 0.65) pts = [pick(), pick()];
      else if (kind < 0.85) pts = [pick(), pick(), pick()];
      else { pts = [pick(), pick(), pick()]; if (rnd() < 0.5) pts.push(pick()); closed = true; }
      if (rnd() < 0.1) hub = pick();
      const cls = rnd() < 0.15 ? 'optional' as const : 'mandatory' as const;
      const id = `way:${c}`;
      const o = { closed };
      const seq = { i, c, l, pts, closed, cls };
      const cut = certifyChain(p, l as never, cls, pts, o);
      const segs = chainSegments(p, l as never, cls, pts, o);
      const exact = segs.flatMap(([a, b]) => [a, b]).filter((a) => { for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && p.vertices.x[v] === a[0] && p.vertices.y[v] === a[1]) return p.vertices.level[v] <= l || outgoing(p, v).some((h) => edgeLevel(p, h) <= l); return false; });
      const b4 = JSON.stringify(S.snapshot(p));
      const t = S.tx(p, l as never); const tb = B.tx(q, l as never);
      const r = O.ins(t, pts, [{ role: 'invisible', entity: id }], cls, o);
      const rb = BO.ins(tb, pts, [{ role: 'invisible', entity: id }], cls, o);
      n.chains++;
      const pr = S.contentPrint(p).split('\n').sort().join('\n');
      const same = pr === B.contentPrint(q).split('\n').sort().join('\n');
      const ctx = (): object => ({ hist, chain: seq });
      if (!r.ok && JSON.stringify(S.snapshot(p)) !== b4) out({ bug: 'UNDO', ...ctx() });
      if (rb.ok) {
        if (!r.ok) { n.lost++; out({ bug: 'LOST', r: r.detail, ...ctx() }); break; }
        if (!same || JSON.stringify(r.warnings) !== JSON.stringify(rb.warnings) || t.work.total !== tb.work.total || JSON.stringify(r.value.placed) !== JSON.stringify(rb.value.placed)) { n.moved++; out({ bug: 'MOVED', same, w: [t.work.total, tb.work.total], ...ctx() }); break; }
      } else if (!r.ok) {
        if (r.code !== rb.code || r.detail !== rb.detail) out({ note: 'DETAIL', a: r.code + ' ' + r.detail, b: rb.code + ' ' + rb.detail, ...ctx() });
      }
      if (r.ok) {
        n.commits++;
        const q0 = cut !== null ? rebuild() : p;
        if (cut !== null) out({ bug: 'UNSOUND', newly: !rb.ok, cut: cutText(cut), off: (['shadow','reach','landing','exact','leakRim'] as const).filter((x) => certifyChain(q0, l as never, cls, pts, o, { [x]: false }) === null), old: certifyChain(q0, l as never, cls, pts, o, { shadow: false, reach: false, landing: false, exact: false, leakRim: false }) === null, ...ctx() });
        const es = chainEdges(p, id);
        for (const a of exact) { n.exact++; if (!es.some((e) => (e[0] === a[0] && e[1] === a[1]) || (e[2] === a[0] && e[3] === a[1]))) { n.exactOff++; } }
        const bad = [...S.allProblems(p), ...O.dissolvableProblems(p), ...fidelityProblems(p, l as never, cls, pts, o, r.value.placed, id), ...(rb.ok ? [] : walkProblems(p, l as never, cls, pts, o, r.value.placed, id))];
        if (bad.length > 0) out({ bug: 'JUDGE', newly: !rb.ok, bad: bad.slice(0, 3), ...ctx() });
        hist.push({ lv: l, pts, closed, cls, id });
        if (!rb.ok) { n.newly++; out({ note: 'NEWLY', ...ctx() }); break; }
        
      } else if (countedRefusal(r.code, r.detail)) {
        n.refused++;
        if (cut === null) { n.open++; continue; }
        n.cut++;
        // A witness: another input whose commit is a lawful route of this one.
        for (let w = 0; w < PERT && Date.now() < until; w++) {
          const jit = (a: P2): P2 => (exact.some((e) => e[0] === a[0] && e[1] === a[1]) && w % 4 !== 3 ? a : [a[0] + R(-60, 60), a[1] + R(-60, 60)]);
          const np: P2[] = []; const at: number[] = [];
          for (let j = 0; j < pts.length; j++) {
            at.push(np.length); np.push(rnd() < 0.3 ? pts[j] : jit(pts[j]));
            if (j + 1 < pts.length || closed) { const z = pts[(j + 1) % pts.length]; for (let m = R(0, 3), g = 1; g <= m; g++) { const f = g / (m + 1); np.push([Math.round(pts[j][0] + f * (z[0] - pts[j][0])) + R(-60, 60), Math.round(pts[j][1] + f * (z[1] - pts[j][1])) + R(-60, 60)]); } }
          }
          const r2 = S.ins(S.tx(p, l as never), np, [{ role: 'invisible', entity: id }], 'mandatory', o);
          if (!r2.ok) continue;
          const es2 = chainEdges(p, id);
          const pl = at.map((a) => r2.value.placed[a]);
          let fine = es2.every((e) => segs.some(([a, b]) => within(e[0], e[1], a, b)) && segs.some(([a, b]) => within(e[2], e[3], a, b)));
          if (fine) fine = pts.every((a, j) => Math.hypot(p.vertices.x[pl[j]] - a[0], p.vertices.y[pl[j]] - a[1]) <= Math.sqrt(5408));
          if (fine) fine = S.allProblems(p).length === 0;
          if (fine) {
            const exOff = exact.some((a) => !es2.some((e) => (e[0] === a[0] && e[1] === a[1]) || (e[2] === a[0] && e[3] === a[1])));
            n.wit++;
            out({ bug: 'WITNESS', nseg: segs.length, exOff, np, es2, placed: pl.map((v) => [p.vertices.x[v], p.vertices.y[v]]), cut: cutText(cut), ...ctx() });
            p = rebuild(); break;
          }
          p = rebuild();
        }
      } else n.other++;
    }
  }
  out({ seed, ...n });
}, 3_600_000);
