import { appendFileSync } from 'node:fs';
import { it } from 'vitest';
import * as S from './support.js';
import { chainEdges } from './fidelity.js';
import { certifyChain, chainSegments, cutText } from './certifyChain.js';
import { countedRefusal } from './caps.js';
import { isVertexLive, outgoing, edgeLevel } from '../../../src/arena/index.js';
const out = (o: unknown): void => appendFileSync(process.env.ZZ_OUT as string, JSON.stringify(o) + '\n');
type P2 = [number, number];
const B2 = Math.sqrt(5408) + 1e-9;
const within = (x: number, y: number, a: P2, b: P2): boolean => S.segDist(x, y, a[0], a[1], b[0], b[1]) <= B2;
it('cut', () => {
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
    const hist: { lv: number; pts: P2[]; closed: boolean; cls: 'mandatory'; id: string }[] = [];
    const build = (): ReturnType<typeof S.framed> => { const a = S.framed(1200); for (const h of hist) S.ins(S.tx(a, h.lv as never), h.pts, [{ role: 'invisible', entity: h.id }], h.cls, { closed: h.closed }); return a; };
    let p = S.framed(1200);
    const k = R(3, 9); let lv = R(0, 1);
    const verts = (): P2[] => { const vs: P2[] = []; for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && p.vertices.x[v] > 100 && p.vertices.x[v] < 1100) vs.push([p.vertices.x[v], p.vertices.y[v]]); return vs; };
    const far = (): P2 => { const a = rnd() * 6.2832; const d = R(110, 260); return [Math.round(600 + d * Math.cos(a)), Math.round(600 + d * Math.sin(a))]; };
    const near = (): P2 => [R(L0, L0 + W), R(L0, L0 + W)];
    for (let c = 0; c < k; c++) {
      if (rnd() < 0.2) lv++;
      const vs = verts(); const pick = (): P2 => (vs.length > 0 && rnd() < 0.45 ? vs[R(0, vs.length - 1)] : near());
      const pts: P2[] = rnd() < 0.4 ? [pick(), far()] : rnd() < 0.6 ? [pick(), pick()] : [pick(), pick(), pick()];
      const h = { lv: Math.min(4, lv), pts, closed: false, cls: 'mandatory' as const, id: `way:b${c}` };
      if (S.ins(S.tx(p, h.lv as never), pts, [{ role: 'invisible', entity: h.id }], h.cls, {}).ok) hist.push(h);
    }
    const vs = verts();
    for (let z = 0; z < 12 && Date.now() < until; z++) {
      const pick = (): P2 => (rnd() < 0.4 && vs.length > 0 ? vs[R(0, vs.length - 1)] : near());
      const m = rnd();
      const pts: P2[] = m < 0.35 ? [far(), pick()] : m < 0.5 ? [far(), far()] : m < 0.65 ? [pick(), pick()] : m < 0.85 ? [far(), pick(), rnd() < 0.5 ? far() : pick()] : [pick(), pick(), far()];
      const closed = pts.length === 3 && rnd() < 0.4; const o = { closed };
      const l = Math.min(4, lv + (rnd() < 0.2 ? R(-1, 1) : 0)); if (l < 0) continue;
      n.q++;
      const cut = certifyChain(p, l as never, 'mandatory', pts, o);
      if (cut === null) continue;
      n.cuts++;
      const old = certifyChain(p, l as never, 'mandatory', pts, o, { shadow: false, reach: false, landing: false, exact: false, leakRim: false }) !== null;
      const segs = chainSegments(p, l as never, 'mandatory', pts, o);
      if (segs.length === 0) continue;
      const seq = { lv: l, l, c: 'q', cls: 'mandatory', pts, closed };
      const off = old ? [] : (['shadow', 'reach', 'landing', 'exact', 'leakRim'] as const).filter((x) => certifyChain(p, l as never, 'mandatory', pts, o, { [x]: false }) === null);
      if (!old) { n.cutNew++; for (const x of off) n['by_' + x] = (n['by_' + x] ?? 0) + 1; }
      const exact = segs.flatMap(([a, b]) => [a, b]).filter((a) => { for (let v = 0; v < p.slots.vertex.top; v++) if (isVertexLive(p, v) && p.vertices.x[v] === a[0] && p.vertices.y[v] === a[1]) return p.vertices.level[v] <= l || outgoing(p, v).some((h) => edgeLevel(p, h) <= l); return false; });
      const r = S.ins(S.tx(p, l as never), pts, [{ role: 'invisible', entity: 'way:q' }], 'mandatory', o);
      if (r.ok) { n.cutOk++; const es = chainEdges(p, 'way:q'); out({ bug: 'UNSOUND', old, off, cut: cutText(cut), hist, chain: seq, es, placed: r.value.placed.map((v) => [p.vertices.x[v], p.vertices.y[v]]), all: S.allProblems(p).length }); p = build(); continue; }
      if (old && process.env.Z_OLD !== '1') continue;
      const counted = countedRefusal(r.code, r.detail); if (counted) n.cutCounted++; else { n['c_' + r.code] = (n['c_' + r.code] ?? 0) + 1; }
      for (let w = 0; w < PERT && Date.now() < until; w++) {
        const keep = w % 4 !== 3;
        const J = [15, 40, 60][w % 3];
        const jit = (a: P2): P2 => (keep && exact.some((e) => e[0] === a[0] && e[1] === a[1]) ? a : [a[0] + R(-J, J), a[1] + R(-J, J)]);
        const np: P2[] = []; const at: number[] = [];
        for (let j = 0; j < pts.length; j++) {
          at.push(np.length); np.push(rnd() < 0.3 ? pts[j] : jit(pts[j]));
          if (j + 1 < pts.length || closed) { const y = pts[(j + 1) % pts.length]; for (let mm = R(0, 3), g = 1; g <= mm; g++) { const f = g / (mm + 1); np.push(rnd() < 0.4 && vs.length > 0 ? vs[R(0, vs.length - 1)] : [Math.round(pts[j][0] + f * (y[0] - pts[j][0])) + R(-J, J), Math.round(pts[j][1] + f * (y[1] - pts[j][1])) + R(-J, J)]); } }
        }
        const r2 = S.ins(S.tx(p, l as never), np, [{ role: 'invisible', entity: 'way:q' }], 'mandatory', o);
        if (!r2.ok) continue;
        n.pertOk++;
        const es2 = chainEdges(p, 'way:q'); const pl = at.map((a) => r2.value.placed[a]);
        let fine = es2.every((e) => segs.some(([a, b]) => within(e[0], e[1], a, b)) && segs.some(([a, b]) => within(e[2], e[3], a, b)));
        if (fine) fine = pts.every((a, j) => Math.hypot(p.vertices.x[pl[j]] - a[0], p.vertices.y[pl[j]] - a[1]) <= B2);
        if (fine) fine = S.allProblems(p).length === 0;
        if (fine) {
          const exOff = exact.some((a) => !pts.every((b, j) => a[0] !== b[0] || a[1] !== b[1] || (p.vertices.x[pl[j]] === a[0] && p.vertices.y[pl[j]] === a[1])));
          n.wit++; n[exOff ? 'witExOff' : 'witEx'] = (n[exOff ? 'witExOff' : 'witEx'] ?? 0) + 1;
          out({ bug: 'WITNESS', nseg: segs.length, old, off, exOff, counted, code: r.code, np, es2, placed: pl.map((v) => [p.vertices.x[v], p.vertices.y[v]]), cut: cutText(cut), hist, chain: seq });
          p = build(); break;
        }
        p = build();
      }
    }
  }
  out({ seed, ...n });
}, 3_600_000);
