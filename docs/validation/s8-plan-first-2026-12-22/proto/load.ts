// Write (ii): the loader. The plan already knows its faces, so the district's sub-division is spliced into the arena as it is — vertices,
// edges, links, rows, face records, index items — in one batch, with no router, no snap pass, no re-walk and no index query. Only the pieces
// that touch the outside (a split of an edge another face shares) read the arena: that edge's other side is re-linked and its face re-indexed.
// The batch's own commit (expectations, role and level rows, the index's freshness, the digest) runs as for any other batch.
import { addRole, addRoleRow, allocEdgePair, allocFace, allocVertex, VERTEX_SPLIT, VERTEX_STEINER, faceHoles, faceWalk, isFaceLive, outgoing, rowsOn, setFaceHoles, err, ok, type Id, type Kernel, type KernelResult, type LatticePoint, type Level, type Overlay, type Plat, type PlatKey } from '@plat/kernel';
import { homeOf, indexAdd, indexChange, indexDelete, ITEM_EDGE, ITEM_FACE, ITEM_VERTEX, routeRun } from '../../../packages/kernel/src/index/index.js';
import { chainJournal } from '../../../packages/kernel/src/insert/stretch.js';
import { setFacesOuter, setHalfEdgesNext, setHalfEdgesOrigin, setHalfEdgesPrev, setVerticesOut } from '../../../packages/kernel/src/arena/write.js';
import { enterWriter } from '../../../packages/kernel/src/tx/state.js';
import { splitEdge, type DistrictPlan } from './plan1.js';
import type { World } from './world.js';
import { batchSpec, type Ids, type WriteResult } from './write1.js';

/** Which L1 face lies left of each half-edge: read once at the stage's start, kept as districts are loaded. */
export class LeftFaces { f: number[] = []; set(h: number, f: number): void { while (this.f.length <= h) this.f.push(-1); this.f[h] = f; } constructor(p: Plat) { for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) this.walk(p, f); } walk(p: Plat, f: number): void { for (const r of faceWalk(p, 1, f)) for (const h of r) { while (this.f.length <= h) this.f.push(-1); this.f[h] = f; } } }

export interface Load { w: World; plan: DistrictPlan; ids: Ids }
/** One district's loader, or — `.many` — several districts that do not touch, in one batch. */
export function loader(left: { map: LeftFaces | null }) {
  const many = (k: Kernel, key: PlatKey, name: Id, items: readonly Load[]): WriteResult => {
    const t0 = performance.now(); const todo = items.filter((x) => x.plan.lanes.length > 0); if (todo.length === 0) return { ok: true, ms: performance.now() - t0 }; const lf = (left.map ??= new LeftFaces(k.plat(key)));
    const r = k.tx(batchSpec(key, name, 1e12), (o: Overlay): KernelResult<number> => { for (const x of todo) { const z = loadInto(o, lf, x.w, x.plan, x.ids); if (!z.ok) return z; } return ok(todo.length); });
    if (!r.ok) return { ok: false, refused: { lane: -1, code: r.code, detail: r.detail }, ms: performance.now() - t0 }; return { ok: true, ms: performance.now() - t0 };
  };
  return Object.assign((k: Kernel, key: PlatKey, district: Id, w: World, plan: DistrictPlan, ids: Ids): WriteResult => many(k, key, district, [{ w, plan, ids }]), { many });
}
function loadInto(o: Overlay, lf: LeftFaces, w: World, plan: DistrictPlan, ids: Ids): KernelResult<number> {
      const { t, refused } = enterWriter<number>(o); if (refused !== null) return refused; const p = o.plat; const C = chainJournal(t); const J = t.journal;
      const sync = groupsOf(w, p); if (typeof sync === 'string') return err('E_INVARIANT', sync); // each arena edge the district's rings hold now, with the plan's pieces of it
      const nP = w.org.length >> 1; const nV = w.vx.length; const slot = new Int32Array(nP).fill(-1); const root = new Int32Array(nP).fill(-1); const newV: number[] = []; const splitV = new Set<number>(); const subs = new Map<number, number[]>(); const G = new Map<number, number>();
      for (let i = 0; i < w.splits.length; i += 2) splitV.add(w.org[2 * w.splits[i + 1]]);
      for (const [g, l] of sync) { for (const e of l) root[e] = l[0]; G.set(l[0], g); if (l.length > 1) subs.set(l[0], l); else slot[l[0]] = g; }
      const laneOf = (e: number): Id => w.chains[w.pch[e][0]].entity;
      // vertices
      for (let v = 0; v < nV; v += 1) if (w.av[v] < 0) newV.push(v);
      const coarse = new Set<number>(); for (const [q, l] of subs) if (p.halfEdges.level[(G.get(q) as number) >> 1] < 1) for (let i = 1; i < l.length; i += 1) coarse.add(w.org[2 * l[i]]);
      for (const v of newV) { w.av[v] = allocVertex(p, { x: w.vx[v], y: w.vy[v] } as LatticePoint, 1, splitV.has(v) ? VERTEX_SPLIT | (coarse.has(v) ? VERTEX_STEINER : 0) : 0); J.vertices.push(w.av[v]); }
      // each split edge as it stood; its slot stays with the piece at its run's handle end
      const was = new Map<number, [number, number, number, number]>(); for (const q of subs.keys()) { const g = G.get(q) as number; const T = p.halfEdges; was.set(q, [T.prev[g], T.next[g], T.prev[g + 1], T.next[g + 1]]); }
      for (const [q, l] of subs) {
        const g = G.get(q) as number; const lvl = p.halfEdges.level[g >> 1] as Level; if (lvl === 1) { const item = { kind: ITEM_EDGE, level: 1, slot: g >> 1 } as const; J.changed.push({ item, homeBefore: homeOf(p, item), successor: item }); indexDelete(p, item); slot[l[0]] = g; }
        else { const run = routeRun(p, g).halfEdges; const at = run[0] === g + 1 ? l.length - 1 : 0; for (const e of l) slot[e] = -1; slot[l[at]] = g; }
      }
      for (const [q, l] of subs) { const g = G.get(q) as number; const R = p.roles; const lvl = p.halfEdges.level[g >> 1] as Level; for (const e of l) { if (slot[e] >= 0) continue; const h = allocEdgePair(p, w.av[w.org[2 * e]], w.av[w.org[2 * e + 1]], lvl); slot[e] = h; for (const x of rowsOn(p, 'edge', g)) addRoleRow(p, h, R.kind[x], R.entity[x], R.level[x] as Level, R.ordinal[x]); J.pairs.push(h >> 1); J.split.push(g); } }
      const fresh: number[] = []; for (let e = 0; e < nP; e += 1) { if (slot[e] >= 0) continue; fresh.push(e); const h = allocEdgePair(p, w.av[w.org[2 * e]], w.av[w.org[2 * e + 1]], 1); slot[e] = h; addRole(p, h, { role: 'way', entity: laneOf(e) }, 1); C.newPairs.push(h >> 1); }
      const H = (h: number): number => slot[h >> 1] + (h & 1);
      for (const l of subs.values()) for (const e of l) { setHalfEdgesOrigin(p, slot[e], w.av[w.org[2 * e]]); setHalfEdgesOrigin(p, slot[e] + 1, w.av[w.org[2 * e + 1]]); }
      // links: the plan's rings, then the other side of every split edge
      for (let h = 0; h < 2 * nP; h += 1) { const n = w.nxt[h]; if (n < 0) continue; const a = H(h); const b = H(n); if (p.halfEdges.next[a] !== b) setHalfEdgesNext(p, a, b); if (p.halfEdges.prev[b] !== a) setHalfEdgesPrev(p, b, a); }
      const leaves = new Map<number, number>(); const reaches = new Map<number, number>(); // an old half-edge → the piece leaving its origin, the piece reaching its end
      for (const [q, l] of subs) { const g = G.get(q) as number; const a = slot[l[0]]; const z = slot[l[l.length - 1]]; leaves.set(g, a); reaches.set(g, z); leaves.set(g + 1, z + 1); reaches.set(g + 1, a + 1); }
      const farFaces = new Set<number>();
      for (const [q, l] of subs) for (let s = 0; s < 2; s += 1) {
        if (w.nxt[2 * l[0] + s] >= 0) continue; const o4 = was.get(q) as [number, number, number, number]; const seq = s === 0 ? l.map((e) => slot[e]) : l.slice().reverse().map((e) => slot[e] + 1); const pv = o4[2 * s]; const nx = o4[2 * s + 1]; const a = reaches.get(pv) ?? pv; const b = leaves.get(nx) ?? nx;
        const link = (x: number, y: number): void => { setHalfEdgesNext(p, x, y); setHalfEdgesPrev(p, y, x); }; link(a, seq[0]); for (let i = 0; i + 1 < seq.length; i += 1) link(seq[i], seq[i + 1]); link(seq[seq.length - 1], b);
        const f = lf.f[(G.get(q) as number) + s] ?? -1; for (const h of seq) lf.set(h, f); if (f >= 0) farFaces.add(f);
      }
      for (let h = 0; h < 2 * nP; h += 1) { const v = w.av[w.org[h]]; const x = p.vertices.out[v]; if (x < 0 || p.halfEdges.origin[x] !== v) setVerticesOut(p, v, H(h)); }
      for (const l of plan.lanes) for (const row of l.rows) addRole(p, w.av[row.v], { role: row.kind, entity: row.kind === 'junction' ? ids.junction(l.cell, row.index) : ids.portal(row.index) }, 1);
      // faces
      const own = w.cells.length; const rec: number[] = [];
      for (let i = 0; i < w.faces.length; i += 1) {
        const f = w.faces[i]; const base = w.cells[f.cell]; const outer = H(f.outer); const holes = f.holes.map(H); let s = base; const F = p.faces[1];
        if (i < own) { if (F.outer[s] !== outer) setFacesOuter(p, 1, s, outer); const h0 = faceHoles(p, 1, s); if (h0.length !== holes.length || h0.some((x, z) => x !== holes[z])) setFaceHoles(p, 1, s, holes); }
        else { s = allocFace(p, 1, { outer, kind: F.kind[base], owner: F.owner[base], stage: F.stage[base], parent: F.parent[base] }); if (holes.length > 0) setFaceHoles(p, 1, s, holes); }
        rec.push(s); lf.walk(p, s);
      }
      // the index, each item once as it now is
      for (const v of newV) indexAdd(p, { kind: ITEM_VERTEX, level: 1, slot: w.av[v] });
      for (const l of subs.values()) for (const e of l) if (p.halfEdges.level[slot[e] >> 1] === 1) indexAdd(p, { kind: ITEM_EDGE, level: 1, slot: slot[e] >> 1 });
      for (const e of fresh) indexAdd(p, { kind: ITEM_EDGE, level: 1, slot: slot[e] >> 1 });
      for (let i = 0; i < rec.length; i += 1) if (i < own) { indexChange(p, { kind: ITEM_FACE, level: 1, slot: rec[i] }); C.faces[1].changed.push(rec[i]); } else { indexAdd(p, { kind: ITEM_FACE, level: 1, slot: rec[i] }); C.faces[1].created.push(rec[i]); }
      for (const f of farFaces) { const item = { kind: ITEM_FACE, level: 1, slot: f } as const; J.changed.push({ item, homeBefore: homeOf(p, item), successor: item }); indexChange(p, item); }
      return ok(plan.lanes.length);
}
/**
 * Every arena edge on the district's rings (or at a spoke) with the plan's pieces of it, in order from its even end. A shared edge a district
 * loaded before has split since the plan was read is met here: its new vertices are entered into the plan's outline first.
 */
function groupsOf(w: World, p: Plat): Map<number, number[]> | string {
  const out = new Map<number, number[]>(); const O = p.halfEdges.origin; let n0 = 0; while (n0 < w.ah.length && w.ah[n0] >= 0) n0 += 1; const piece = new Map<number, number[]>(); const root = new Map<number, number>();
  for (let i = 0; i < w.splits.length; i += 2) { const e = w.splits[i]; const n = w.splits[i + 1]; const q = root.get(e) ?? e; if (q >= n0) { root.set(n, q); continue; } root.set(n, q); const l = piece.get(q); if (l === undefined) piece.set(q, [e, n]); else l.splice(l.indexOf(e) + 1, 0, n); }
  for (let q = 0; q < n0; q += 1) {
    const l = piece.get(q) ?? [q]; const g = w.ah[q]; const a = w.av[w.org[2 * l[0]]]; const t = w.av[w.org[2 * l[l.length - 1] + 1]];
    if (O[g] === a && O[g + 1] === t) { out.set(g, l); continue; }
    if (w.nxt[2 * q] < 0 && w.nxt[2 * q + 1] < 0) { out.set(g, l); continue; } // a spoke: not ours to load
    // the edge's pieces in the arena now, from a to t
    const X = p.vertices.x; const Y = p.vertices.y; const dx = X[t] - X[a]; const dy = Y[t] - Y[a]; const l2 = dx * dx + dy * dy; const chain: number[] = []; let v = a;
    for (let guard = 0; v !== t; guard += 1) { let best = -1; let bt = Infinity; const at = (X[v] - X[a]) * dx + (Y[v] - Y[a]) * dy; for (const h of outgoing(p, v)) { const u = O[h ^ 1]; const o = dx * (Y[u] - Y[a]) - dy * (X[u] - X[a]); const s = (X[u] - X[a]) * dx + (Y[u] - Y[a]) * dy; if (o * o > 9 * l2 || s <= at || s > l2) continue; if (s < bt) { bt = s; best = h; } } if (best < 0 || guard > 200) return 'loader: a shared edge is lost'; chain.push(best); v = O[best ^ 1]; }
    let cur = l.slice();
    for (const h of chain) {
      const u = O[h ^ 1]; if (u === t) { if ((h & 1) === 0) out.set(h, cur); else return 'loader: a piece runs against its edge'; break; }
      // u enters the plan's outline in the piece that holds it
      const s = (X[u] - X[a]) * dx + (Y[u] - Y[a]) * dy; let i = 0; while (i + 1 < cur.length) { const z = w.org[2 * cur[i] + 1]; if ((w.vx[z] - X[a]) * dx + (w.vy[z] - Y[a]) * dy >= s) break; i += 1; }
      const e = cur[i]; const z0 = w.org[2 * e]; const z1 = w.org[2 * e + 1]; for (const z of [z0, z1]) if ((w.vx[z] - X[u]) ** 2 + (w.vy[z] - Y[u]) ** 2 < 625) return 'loader: a neighbour\'s vertex stands within minEdge of a planned one';
      const nv = splitEdge(w, 2 * e, X[u], Y[u]); w.splits.length -= 2; w.av[nv] = u; const n = (w.org.length >> 1) - 1; const head = [...cur.slice(0, i), e]; if ((h & 1) === 0) out.set(h, head); else return 'loader: a piece runs against its edge'; cur = [n, ...cur.slice(i + 1)];
    }
  }
  return out;
}
