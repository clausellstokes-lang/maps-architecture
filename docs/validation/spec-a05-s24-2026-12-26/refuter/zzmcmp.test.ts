import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import * as S from './support.js';
import { fidelityProblems } from './fidelity.js';
import * as O from './support.js';
import { walkProblems } from './walk.js';
import * as B from '/home/user/maps-scratch/base0-wt/plat/packages/kernel/test/insert/step3-5/support.js';
import { certifyChain, cutText } from './certifyChain.js';
import { countedRefusal } from './caps.js';
import { segmentCloserThan, segmentsMeet } from '../../../src/num/exact.js';
import { isVertexLive, outgoing, edgeLevel } from '../../../src/arena/index.js';
const out = (o: unknown): void => appendFileSync(process.env.ZZ_OUT as string, JSON.stringify(o) + '\n');
type P2 = [number, number];
const B2 = Math.sqrt(5408) + 1e-9;
const within = (x: number, y: number, a: P2, b: P2): boolean => S.segDist(x, y, a[0], a[1], b[0], b[1]) <= B2;
it('mcmp', () => {
  const until = Date.now() + Number(process.env.Z_MS ?? 60000);
  const seed = Number(process.env.Z_SEED ?? 1);
  const PERT = Number(process.env.Z_PERT ?? 80);
  const WS = (process.env.Z_W ?? '70,110,160').split(',').map(Number);
  const n: Record<string, number> = { cases: 0, q: 0, cuts: 0, cutNew: 0, cutOk: 0, cutCounted: 0, wit: 0, pertOk: 0 };
  for (let i = 0; Date.now() < until; i++) {
    n.cases++;
    const rnd = S.generator(seed * 100003 + i);
    const R = (lo: number, hi: number): number => S.intIn(rnd, lo, hi);
    const W = WS[R(0, WS.length - 1)]; const L0 = 600 - W / 2;
    const V: [number, number, number][] = [[0, 0, 0], [1200, 0, 0], [1200, 1200, 0], [0, 1200, 0]];
    const E: [number, number, number][] = [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 0, 0]];
    const LV = 1;
    const cross = (a: number, b: number, c: number, d: number): boolean => segmentsMeet(V[a][0], V[a][1], V[b][0], V[b][1], V[c][0], V[c][1], V[d][0], V[d][1]);
    const lawful = (): boolean => { // the whole mesh, small
      const nb = V.map(() => new Set<number>()); for (const [x, y] of E) { nb[x].add(y); nb[y].add(x); }
      for (let u = 0; u < V.length; u++) { if (V[u][0] < 0 || V[u][1] < 0 || V[u][0] > 1200 || V[u][1] > 1200) return false; for (let w = 0; w < u; w++) if (Math.hypot(V[u][0] - V[w][0], V[u][1] - V[w][1]) < 25) return false;
        for (const [x, y] of E) if (u !== x && u !== y && !nb[u].has(x) && !nb[u].has(y) && segmentCloserThan(V[u][0], V[u][1], V[x][0], V[x][1], V[y][0], V[y][1], 25)) return false; }
      for (let e = 0; e < E.length; e++) for (let g = 0; g < e; g++) { const [x, y] = E[e]; const [z, w] = E[g]; const sh = [x, y].find((q) => q === z || q === w);
        if (sh === undefined) { if (cross(x, y, z, w)) return false; } else { const o = x === sh ? y : x; const q = z === sh ? w : z; if (o === q) return false;
          if (segmentsMeet(V[o][0], V[o][1], V[o][0], V[o][1], V[z][0], V[z][1], V[w][0], V[w][1]) || segmentsMeet(V[q][0], V[q][1], V[q][0], V[q][1], V[x][0], V[x][1], V[y][0], V[y][1])) return false; } }
      return true; };
    const add = (vsN: [number, number][], es: (vs0: number) => [number, number][]): boolean => { const v0 = V.length; const e0 = E.length; for (const q of vsN) V.push([q[0], q[1], LV]); for (const [x, y] of es(v0)) E.push([x, y, LV]); if (lawful()) return true; V.length = v0; E.length = e0; return false; };
    const k = R(3, 9); const lv = 1;
    const far0 = (): P2 => { const a = rnd() * 6.2832; const d = R(110, 330); return [Math.round(600 + d * Math.cos(a)), Math.round(600 + d * Math.sin(a))]; };
    const near0 = (): P2 => [R(L0, L0 + W), R(L0, L0 + W)];
    for (let c = 0, tries = 0; c < k && tries < 60; tries++) {
      const m = rnd(); let ok = false;
      const old = (): number => R(4, V.length - 1);
      if (m < 0.3 || V.length < 6) ok = add([far0(), rnd() < 0.6 ? far0() : near0()], (v) => [[v, v + 1]]);
      else if (m < 0.7) { // a spur beside an edge, from one of its ends
        const [x, y] = E[R(4, E.length - 1)]; const [t, w] = rnd() < 0.5 ? [x, y] : [y, x]; const len = Math.hypot(V[w][0] - V[t][0], V[w][1] - V[t][1]); const d = Math.min(len + 40, R(26, 260)); const off = R(4, 40) * (rnd() < 0.5 ? 1 : -1);
        const [ux, uy] = [(V[w][0] - V[t][0]) / len, (V[w][1] - V[t][1]) / len];
        ok = add([[Math.round(V[t][0] + d * ux - off * uy), Math.round(V[t][1] + d * uy + off * ux)]], (v) => [[t, v]]);
      } else if (m < 0.85) { const t = old(); ok = add([rnd() < 0.5 ? far0() : near0()], (v) => [[t, v]]); }
      else { const [t, w] = [old(), old()]; if (t !== w && !E.some(([x, y]) => (x === t && y === w) || (x === w && y === t))) ok = add([], () => [[t, w]]); }
      if (ok) c++;
    }
    const spec = { vertices: V as never, edges: E as never };
    const build = (): ReturnType<typeof S.framed> => S.indexed(spec).plat;
    const hist = { V, E };
    let p = build();
    if (S.allProblems(p).length > 0) { n.badArena = (n.badArena ?? 0) + 1; if (n.badArena < 3) out({ note: 'BADARENA', pr: S.allProblems(p).slice(0, 2), hist }); continue; }
    const verts = (): P2[] => V.slice(4).map((q) => [q[0], q[1]]);
    const far = far0; const near = near0;
    const vs = verts();
    for (let z = 0; z < 12 && Date.now() < until; z++) {
      const pick = (): P2 => (rnd() < 0.4 && vs.length > 0 ? vs[R(0, vs.length - 1)] : near());
      const m = rnd();
      const pts: P2[] = m < 0.35 ? [far(), pick()] : m < 0.5 ? [far(), far()] : m < 0.65 ? [pick(), pick()] : m < 0.85 ? [far(), pick(), rnd() < 0.5 ? far() : pick()] : [pick(), pick(), far()];
      const closed = pts.length === 3 && rnd() < 0.4; const o = { closed };
      const l = Math.min(4, lv + (rnd() < 0.2 ? R(-1, 1) : 0)); if (l < 0) continue;
      n.q++;
      const seq = { lv: l, l, c: 'q', cls: 'mandatory', pts, closed };
      const q = B.indexed(spec).plat;
      const s0 = JSON.stringify(S.snapshot(p));
      const t = S.tx(p, l as never); const tb = B.tx(q, l as never);
      const cls = rnd() < 0.15 ? 'optional' as const : 'mandatory' as const;
      const roles = [{ role: 'invisible', entity: 'way:q' }];
      const cut = certifyChain(p, l as never, cls, pts, o);
      const att: Record<string, unknown>[] = []; (globalThis as any).__att = att; (globalThis as any).__loop = { hit: 0, wrong: 0 };
      const r = S.ins(t, pts, roles, cls, o); (globalThis as any).__att = undefined;
      const rb = B.ins(tb, pts, roles, cls, o);
      const ctx = { hist, chain: { ...seq, cls } };
      const lp = (globalThis as any).__loop; n.loopHit = (n.loopHit ?? 0) + lp.hit; n.loopWrong = (n.loopWrong ?? 0) + lp.wrong; if (lp.wrong > 0) out({ bug: 'LOOP', ...ctx });
      if (att.length > 0) n.fifth = (n.fifth ?? 0) + 1;
      if (att.length > 0 && (att[0] as any).ok1 === false) n.second = (n.second ?? 0) + 1;
      const c = (k: string): void => { n[k] = (n[k] ?? 0) + 1; };
      if (rb.ok) {
        c('baseOk');
        if (!r.ok) { c('LOST'); out({ bug: 'LOST', d: r.detail, ...ctx }); }
        else if (S.contentPrint(p).split('\n').sort().join() !== B.contentPrint(q).split('\n').sort().join() || JSON.stringify(r.warnings) !== JSON.stringify(rb.warnings) || JSON.stringify(r.value.placed) !== JSON.stringify(rb.value.placed)) { c('MOVED'); out({ bug: 'MOVED', ...ctx }); }
        else if (t.work.total !== tb.work.total) { c('WORK'); out({ bug: 'WORK', w: [t.work.total, tb.work.total], ...ctx }); }
      } else if (!r.ok) { c('bothNo'); if (t.work.total > tb.work.total) c('dearer'); if (r.code !== rb.code || r.detail !== rb.detail) { c('DETAIL'); out({ note: 'DETAIL', a: r.code + ' ' + r.detail, b: rb.code + ' ' + rb.detail, ...ctx }); } if (JSON.stringify(S.snapshot(p)) !== s0) { c('UNDO'); out({ bug: 'UNDO', ...ctx }); } if (countedRefusal(r.code, r.detail)) c(cut === null ? 'open' : 'certified'); }
      if (r.ok) {
        if (cut !== null) { c('UNSOUND'); out({ bug: 'UNSOUND', baseOk: rb.ok, cut: cutText(cut), placed: r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]), off: (['shadow', 'reach', 'landing', 'exact', 'leakRim'] as const).filter((x) => certifyChain(build(), l as never, cls, pts, o, { [x]: false }) === null), ...ctx }); }
        const bad = [...S.allProblems(p), ...(rb.ok ? [] : [...O.dissolvableProblems(p), ...fidelityProblems(p, l as never, cls, pts, o, r.value.placed, 'way:q'), ...walkProblems(p, l as never, cls, pts, o, r.value.placed, 'way:q')])];
        if (bad.length > 0) { c('JUDGE'); out({ bug: 'JUDGE', baseOk: rb.ok, bad: bad.slice(0, 3), ...ctx }); }
        if (!rb.ok) { c('NEWLY'); out({ note: 'NEWLY', code: rb.code, ...ctx }); }
        p = build();
      }
    }
  }
  out({ seed, ...n });
}, 3_600_000);
