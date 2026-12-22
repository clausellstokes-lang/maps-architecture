// PROBE (spec child's worktree only): per census refusal — THE CERTIFICATE on every segment of the chain (zzengine.ts
// `certify`), and where no segment is cut, a route for every segment BUILT with the kernel's raw writers (a split at a
// lattice point, a new edge, a shared edge, the re-walk) and JUDGED: M0-a-04's validator, the face records, Euler, no
// dissolvable vertex, N-43 B's fidelity bound against the original input, and the kernel's own clearance row.
import { appendFileSync, readFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { addRole, allocVertex, edgeLevel, outgoing, type HalfEdgeId, type Plat, type VertexId } from '../../../src/arena/index.js';
import { beginIndexBatch, endIndexBatch, indexAdd, indexOf, ITEM_EDGE, ITEM_VERTEX, routeRun } from '../../../src/index/index.js';
import { decimate } from '../../../src/insert/decimate.js';
import { rewalk } from '../../../src/insert/rewalk.js';
import { clearanceProblem, linkEdge, share } from '../../../src/insert/snapRound.js';
import { applyLanding, chainJournal, type ChainCtx } from '../../../src/insert/stretch.js';
import type { Cm } from '../../../src/types/index.js';
import { chainEdges, fidelityProblems } from './fidelity.js';
import { allProblems, dissolvableProblems, ins, tx, vertexAtPoint, wideArena } from './support.js';
import { certify, F2, pathProblem, route, type Dump, type RouteNode } from './zzengine.js';
import { dumpArena, dumpVE, replay, type Step } from './zzlib.js';

const IN = process.env.ZZ_IN ?? '';
const OUT = process.env.ZZ_OUT ?? '';
const [SH, OF] = (process.env.ZZ_SHARD ?? '0/1').split('/').map(Number);
const ONLY = process.env.ZZ_ONLY ?? '';
const R2S = [0, 1352, F2];

type P2 = [number, number];
class Done extends Error {}

function optsOf(s: Step): { closed: boolean; pinned?: readonly number[] } {
  return { closed: s.closed, ...(s.pinned === undefined ? {} : { pinned: s.pinned }) };
}

interface Built { retrace?: string[]; ok: boolean; why?: string; failSeg?: [P2, P2]; routes: { seg: [P2, P2]; path: RouteNode[]; tier: number }[]; placed?: VertexId[]; segs: number; ms: number }

/** The chain built segment by segment on the arena (see the file comment). Throws nothing: a failure is reported. */
export function buildChain(p: Plat, s: Step, faces: number[][][][], plan?: (RouteNode[] | null)[]): Built {
  let si = -1;
  const t0 = Date.now();
  const n = s.level;
  const t = tx(p, n);
  const d = decimate(t, s.points.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
  if (!d.ok) return { ok: false, why: `step 1: ${d.code} ${d.detail}`, routes: [], segs: 0, ms: 0 };
  const dec = d.value;
  const journal = chainJournal(t);
  const rows = [{ role: s.role, entity: s.entity }];
  const ctx = { tx: t, p, n, cls: s.cls, rows, warnings: [], journal, pairsFrom: journal.newPairs.length, txPairsFrom: t.journal.pairs.length, maxPass: 0, strict: false, undo: [], own: null } as unknown as ChainCtx;
  const idx = indexOf(p);
  const opened = idx.log === null;
  if (opened) beginIndexBatch(p, n);
  const landed = new Map<number, VertexId>();
  const pendingOf = new Map<number, number[][]>();
  const routes: Built['routes'] = [];
  // the tables are re-read at every use: an allocation that grows one replaces it (C-0286 (4))
  const PX = (v: number): number => p.vertices.x[v];
  const PY = (v: number): number => p.vertices.y[v];
  const OO = (h: number): number => p.halfEdges.origin[h];
  let segs = 0;
  const fail = (why: string, seg?: [P2, P2]): Built => {
    if (opened) endIndexBatch(p);
    return { ok: false, why, ...(seg === undefined ? {} : { failSeg: seg }), routes, segs, ms: Date.now() - t0 };
  };
  const materialise = (q: RouteNode): VertexId => {
    const at = vertexAtPoint(p, q.x, q.y);
    if (at >= 0) return applyLanding(ctx, { kind: 'vertex', vertex: at, onto: 'endpoint', warnings: [] });
    if (q.kind === 'seat') {
      // the sub-edge of level ≤ n holding the point within its hot pixel, as the arena stands now
      for (let e = 0; e < p.slots.pair.top; e++) {
        const h = 2 * e;
        if (p.halfEdges.origin[h] < 0 || edgeLevel(p, h) > n) continue;
        const u = OO(h);
        const w = OO(h ^ 1);
        if (u < 0 || w < 0) continue;
        const dx = p.vertices.x[w] - p.vertices.x[u];
        const dy = p.vertices.y[w] - p.vertices.y[u];
        const l2 = dx * dx + dy * dy;
        const dot = (q.x - p.vertices.x[u]) * dx + (q.y - p.vertices.y[u]) * dy;
        if (dot <= 0 || dot >= l2) continue;
        const oo = dx * (q.y - p.vertices.y[u]) - dy * (q.x - p.vertices.x[u]);
        if (oo * oo * 10000 > 5041 * l2) continue;
        const run = routeRun(p, h).halfEdges;
        const sub = run.find((g) => (OO(g) === u && OO(g ^ 1) === w) || (OO(g) === w && OO(g ^ 1) === u));
        if (sub === undefined) continue;
        return applyLanding(ctx, { kind: 'split', plan: { kind: 'new', at: { x: q.x as Cm, y: q.y as Cm }, sub, row: null, warnings: [] }, warnings: [] });
      }
      throw new Error(`build: no sub-edge holds the seat (${q.x}, ${q.y})`);
    }
    const v = allocVertex(p, { x: q.x as Cm, y: q.y as Cm }, n, 0);
    indexAdd(p, { kind: ITEM_VERTEX, level: n, slot: v });
    t.journal.vertices.push(v);
    return v;
  };
  const join = (a: VertexId, b: VertexId): void => {
    let direct: HalfEdgeId = -1;
    for (const h of outgoing(p, a)) if (OO(h ^ 1) === b) direct = h;
    if (direct >= 0) {
      if (edgeLevel(p, direct) > n) throw new Error('build: a finer edge joins two route vertices');
      share(ctx, [direct]);
      return;
    }
    const h = linkEdge(p, a, b, n);
    for (const row of rows) addRole(p, h, row, n);
    indexAdd(p, { kind: ITEM_EDGE, level: n, slot: h >> 1 });
    journal.newPairs.push(h >> 1);
  };
  // the last segment of an open run: its end has no next segment to cover a need
  const lastOfOpen = (run: { closed: boolean; vertices: number[] }, k: number): boolean => !run.closed && k + 2 >= run.vertices.length;
  try {
    for (const run of dec.runs) {
      const vs = run.vertices;
      for (let k = 0; k + 1 < vs.length || (run.closed && k < vs.length); k++) {
        const ia = vs[k];
        const ib = vs[(k + 1) % vs.length];
        const a = dec.points[ia];
        const b = dec.points[ib];
        const va = landed.get(ia);
        const vb = landed.get(ib);
        si += 1;
        if (plan !== undefined && plan[si] === null) continue;
        if (va !== undefined && vb !== undefined && va === vb) continue;
        const pa: P2 = [a.x, a.y];
        const pb: P2 = [b.x, b.y];
        if (pa[0] === pb[0] && pa[1] === pb[1]) continue;
        const arena: Dump = { ...dumpVE(p), faces };
        const ban = new Set<string>();
        const banHost: number[][] = [];
        const fixed = new Set<string>();
        if (va !== undefined) fixed.add(`${PX(va)},${PY(va)}`);
        if (vb !== undefined) fixed.add(`${PX(vb)},${PY(vb)}`);
        let r = plan !== undefined ? ({ verdict: 'path', path: plan[si] as RouteNode[], nodes: { free: 0, seat: 0, vtx: 0, needy: 0 }, arcTests: 0, ms: 0 } as ReturnType<typeof route>) : route(arena, n, s.cls, pa, pb, { startFixed: va === undefined ? null : [PX(va), PY(va)], startR2: R2S, endFixed: vb === undefined ? null : [PX(vb), PY(vb)], endR2: R2S, ban, banHost, startNeeds: pendingOf.get(ia) ?? [], allowPending: vb === undefined && !lastOfOpen(run, k), ownEdges: process.env.ZZ_NORETRACE === '1' ? chainEdges(p, s.entity) : [] });
        segs += 1;
        let tries = 0;
        let lastProb = '';
        while (plan === undefined && r.verdict === 'path' && r.path !== undefined && tries < 60) {
          const prob = pathProblem(arena, n, r.path, fixed);
          if (prob === null) break;
          lastProb = prob.text;
          tries += 1;
          if (prob.banHost !== undefined) banHost.push(prob.banHost);
          else if (prob.banNode !== undefined) ban.add(`${prob.banNode[0]},${prob.banNode[1]}`);
          else { r = { ...r, verdict: 'none', debug: `a path of fixed points alone breaks clearance: ${prob.text}` }; break; }
          r = route(arena, n, s.cls, pa, pb, { startFixed: va === undefined ? null : [PX(va), PY(va)], startR2: R2S, endFixed: vb === undefined ? null : [PX(vb), PY(vb)], endR2: R2S, ban, banHost, startNeeds: pendingOf.get(ia) ?? [], allowPending: vb === undefined && !lastOfOpen(run, k), ownEdges: process.env.ZZ_NORETRACE === '1' ? chainEdges(p, s.entity) : [] });
        }
        if (r.verdict === 'path' && r.path !== undefined && tries >= 60) r = { ...r, verdict: 'none', debug: `60 paths tried, the last breaks clearance: ${lastProb}` };
        if (r.verdict !== 'path' || r.path === undefined) return fail(`no route found for a segment (nodes ${JSON.stringify(r.nodes)}; ${tries} paths refused, last: ${lastProb}) ${r.debug ?? ''}`, [pa, pb]);
        const path = r.path;
        if (path.length > 2 || path[0].kind !== 'free' || path[1].kind !== 'free' || path[0].x !== pa[0] || path[0].y !== pa[1] || path[path.length - 1].x !== pb[0] || path[path.length - 1].y !== pb[1]) routes.push({ seg: [pa, pb], path, tier: r.tier ?? -1 });
        let prev = va !== undefined ? va : materialise(path[0]);
        if (va === undefined) landed.set(ia, prev);
        for (let i = 1; i < path.length; i++) {
          const v = i === path.length - 1 && vb !== undefined ? vb : materialise(path[i]);
          join(prev, v);
          prev = v;
        }
        if (vb === undefined) landed.set(ib, prev);
        if (r.pending !== undefined && r.pending.length > 0) pendingOf.set(ib, r.pending);
      }
    }
    const pairs = journal.newPairs.slice(ctx.pairsFrom);
    const rw = rewalk(t, { pairs }, []);
    if (!rw.ok) return fail(`the re-walk refuses: ${rw.code} ${rw.detail}`);
    const ends: VertexId[] = [];
    const prob = clearanceProblem(ctx, pairs, ends);
    if (opened) endIndexBatch(p);
    if (prob !== null) return { ok: false, why: `the kernel's clearance row: ${prob}`, routes, segs, ms: Date.now() - t0 };
    // THE RETRACE JUDGE: a chain walked with no edge of its own path twice leaves, in the graph of its edges, an odd degree
    // exactly at the vertices where an odd number of open runs end.
    const deg = new Map<string, number>();
    for (const [x1, y1, x2, y2] of chainEdges(p, s.entity)) for (const k of [`${x1},${y1}`, `${x2},${y2}`]) deg.set(k, (deg.get(k) ?? 0) + 1);
    const runEnds = new Map<string, number>();
    for (const run of dec.runs) {
      if (run.closed) continue;
      for (const i of [run.vertices[0], run.vertices[run.vertices.length - 1]]) {
        const v = landed.get(i) as VertexId;
        const k = `${PX(v)},${PY(v)}`;
        runEnds.set(k, (runEnds.get(k) ?? 0) + 1);
      }
    }
    const retrace: string[] = [];
    for (const k of new Set([...deg.keys(), ...runEnds.keys()])) if (((deg.get(k) ?? 0) % 2) !== ((runEnds.get(k) ?? 0) % 2)) retrace.push(k);
    return { ok: true, routes, placed: dec.of.map((i) => landed.get(i) as VertexId), segs, ms: Date.now() - t0, retrace };
  } catch (e) {
    try { if (opened) endIndexBatch(p); } catch { /* nothing */ }
    return { ok: false, why: `throw: ${e instanceof Error ? e.message : String(e)}`, routes, segs, ms: Date.now() - t0 };
  }
}

function analyse(p: Plat, s: Step, rec: { detail: string; seed: number; property: string; case: number; refusals?: { pa: P2; pb: P2; a: P2; b: P2; fifth: boolean }[] }): Record<string, unknown> {
  const orig = s.points.map(([x, y]) => [x, y] as P2);
  const arena = dumpArena(p);
  // the segment the op refused (the hook's event of the returned detail)
  const m = /from \((-?\d+), (-?\d+)\) to \((-?\d+), (-?\d+)\)/.exec(rec.detail);
  const ev = m === null ? undefined : (rec.refusals ?? []).filter((e) => !e.fifth && e.a[0] === Number(m[1]) && e.a[1] === Number(m[2]) && e.b[0] === Number(m[3]) && e.b[1] === Number(m[4])).pop();
  // THE CERTIFICATE on every segment of the chain (step 1's points, run by run): one cut and no lawful commit exists
  const cuts: unknown[] = [];
  let segsCertified = 0;
  let certMs = 0;
  let bandPoints = 0;
  const d0 = decimate(tx(p, s.level), orig.map(([x, y]) => ({ x, y })), s.cls, optsOf(s));
  if (d0.ok && process.env.ZZ_NOCERT !== '1') {
    for (const run of d0.value.runs) {
      const vs = run.vertices;
      for (let k = 0; k + 1 < vs.length || (run.closed && k < vs.length); k++) {
        const a = d0.value.points[vs[k]];
        const b = d0.value.points[vs[(k + 1) % vs.length]];
        if (a.x === b.x && a.y === b.y) continue;
        const c = certify(arena, s.level, [a.x, a.y], [b.x, b.y]);
        segsCertified += 1;
        certMs += c.ms;
        bandPoints += c.band;
        if (c.verdict === 'cut' && cuts.length < 6) cuts.push({ seg: [[a.x, a.y], [b.x, b.y]], c });
      }
    }
  }
  let final = 'UNDECIDED';
  let built: Built | null = null;
  let judges: unknown = null;
  if (cuts.length > 0) final = 'NO';
  else if (process.env.ZZ_CERTONLY === '1') final = 'CONNECTED';
  else {
    built = buildChain(p, s, arena.faces);
    if (built.ok && built.placed !== undefined) {
      const fid = fidelityProblems(p, s.level, s.cls, orig, optsOf(s), built.placed, s.entity);
      const all = allProblems(p);
      const dis = dissolvableProblems(p);
      judges = { fidelity: fid, all: all.slice(0, 5), dissolvable: dis.slice(0, 5), retrace: (built.retrace ?? []).slice(0, 8) };
      final = fid.length === 0 && all.length === 0 && dis.length === 0 ? ((built.retrace ?? []).length === 0 ? 'YES' : 'RETRACE') : 'BADBUILD';
    }
  }
  return { seed: rec.seed, property: rec.property, case: rec.case, entity: s.entity, level: s.level, cls: s.cls, closed: s.closed, npts: orig.length, detail: rec.detail, refused: ev === undefined ? null : { seg: [ev.pa, ev.pb], landed: [ev.a, ev.b] }, final, segsCertified, certMs, bandPoints, cuts, built: built === null ? null : { ok: built.ok, why: built.why ?? null, failSeg: built.failSeg ?? null, segs: built.segs, ms: built.ms, routes: built.routes.slice(0, 40) }, judges };
}

describe('zz verify', () => {
  it('certifies and builds', () => {
    if (IN === '') return;
    const rows = readFileSync(IN, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l) as { seed: number; property: string; case: number; step: Step; detail: string });
    let i = 0;
    for (const rec of rows) {
      const key = `${rec.seed}/${rec.property}/${rec.case}/${rec.step.entity}`;
      if (ONLY !== '' && !ONLY.split(',').includes(key)) continue;
      if (i++ % OF !== SH) continue;
      let out: Record<string, unknown> | null = null;
      let done = false;
      let kernelCut: unknown = null;
      const t0 = Date.now();
      try {
        replay(rec.property, rec.seed, rec.case, (p, s) => {
          if (done) throw new Done();
          if (s.entity !== rec.step.entity) {
            ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
            return;
          }
          done = true;
          const cuts: unknown[] = [];
          (globalThis as { __zzCut?: unknown[] }).__zzCut = cuts;
          (globalThis as { __zzP5?: unknown }).__zzP5 = undefined;
          ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          (globalThis as { __zzCut?: unknown[] }).__zzCut = undefined;
          kernelCut = { p5: (globalThis as { __zzP5?: unknown }).__zzP5 ?? null, last: cuts.filter((c) => (c as { fifth?: boolean }).fifth === true).slice(-3) };
          try {
            out = analyse(p, s, rec);
          } catch (e) {
            out = { seed: rec.seed, property: rec.property, case: rec.case, entity: s.entity, final: 'ERROR', error: String(e instanceof Error ? e.stack : e) };
          }
          throw new Done();
        });
      } catch (e) {
        if (!done) throw e;
      }
      appendFileSync(OUT, `${JSON.stringify({ ...(out ?? { final: 'NOTREACHED' }), key, kernelCut, totalMs: Date.now() - t0 })}\n`);
    }
  }, 36_000_000);
});

// The inputs given as a log: an arena, the chains inserted before, the refused chain last (the router's set, the trio's
// class-C case, the buffer chain of Q211). ZZ_SET: a JSON-lines file of { id, gridCellCm?, log: [{ level, cls, closed,
// points, role, entity }] } or of the register's { id, frame, segments }.
describe('zz set', () => {
  it('certifies and builds the logged inputs', () => {
    const file = process.env.ZZ_SET ?? '';
    if (file === '') return;
    for (const l of readFileSync(file, 'utf8').split('\n')) {
      if (l === '') continue;
      const c = JSON.parse(l) as { id: string; gridCellCm?: number; frame?: P2[]; segments?: P2[][]; log?: { level: number; cls: 'mandatory' | 'optional'; closed: boolean; points: P2[]; role: string; entity: string }[]; detail?: string; refused?: string };
      if (ONLY !== '' && !ONLY.split(',').includes(c.id)) continue;
      const log = c.log ?? [{ level: 0, cls: 'mandatory' as const, closed: true, points: c.frame as P2[], role: 'invisible', entity: 'arr:frame' }, ...(c.segments as P2[][]).map((seg, i) => ({ level: 0, cls: 'mandatory' as const, closed: false, points: seg, role: 'invisible', entity: `arr:s${i}` }))];
      const p = wideArena(c.gridCellCm ?? 4096);
      const t0 = Date.now();
      let out: Record<string, unknown> = { final: 'NOTREACHED' };
      log.forEach((st, i) => {
        const s = { level: st.level, cls: st.cls, closed: st.closed, points: st.points, entity: st.entity, role: st.role } as unknown as Step;
        if (i < log.length - 1) {
          ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
          return;
        }
        const sink: { pa: P2; pb: P2; a: P2; b: P2; fifth: boolean }[] = [];
        (globalThis as { __zzRef?: unknown[] }).__zzRef = sink;
        const r = ins(tx(p, s.level), s.points, [{ role: s.role, entity: s.entity }], s.cls, optsOf(s));
        (globalThis as { __zzRef?: unknown[] }).__zzRef = undefined;
        const detail = r.ok ? 'ok' : r.detail;
        try {
          out = { ...analyse(p, s, { detail, seed: 0, property: 'set', case: 0, refusals: sink }), replayed: r.ok ? 'ok' : `${r.code} ${r.detail}` };
        } catch (e) {
          out = { final: 'ERROR', error: String(e instanceof Error ? e.stack : e) };
        }
      });
      appendFileSync(OUT, `${JSON.stringify({ ...out, key: c.id, want: c.refused ?? c.detail ?? null, totalMs: Date.now() - t0 })}\n`);
    }
  }, 36_000_000);
});
