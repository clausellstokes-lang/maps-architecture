// The plan's world: one district on plain outlines. Vertices and half-edges of the district's own faces (a small half-edge
// list, integers), the ways that bound or touch it as polylines of the same vertices, the vertices' spokes outside it.
// Read once from the arena at the district's start; the plan never touches the arena.
import { compareFaces, faceWalk, idOf, isFaceLive, outgoing, resolve, roleInfo, rowsOn, compareKeys, type Id, type LatticePoint, type Plat, type PlatKey } from '@plat/kernel';
import type { Portal, Seam } from '@plat/model';

export interface Chain { key: string; role: string; entity: Id; line: number; }
export interface Line {
  id: Id; chain: number; widthCm: number; cls: string; lane: boolean;
  runs: number[][]; closed: boolean[];
  /** run-end junction flags read from the arena, for ends that are no vertex of the district */
  jstat: [boolean, boolean][];
  seams: number[];
  /** cache stamps for the fast kerb */
  ver: number;
}
export interface WPortal { x: number; y: number; w: number; id: number; }
export interface WSeam { id: Id; lines: Set<number>; mine: boolean; portals: WPortal[]; sides: readonly (Id | null)[]; }

export class World {
  vx: number[] = []; vy: number[] = [];
  vout: number[][] = [];
  /** every spoke of the vertex is known (it lies on a ring of the district) */
  vfull: boolean[] = [];
  /** -1 none, -2 an earlier stage's junction row, else an own junction's index */
  vj: number[] = []; vjId: (Id | null)[] = [];
  org: number[] = []; nxt: number[] = []; prv: number[] = [];
  pch: number[][] = [];
  /** per half-edge: the district owning the face on its left, outside this district (a seam's other side), else null */
  own: (Id | null)[] = [];
  chains: Chain[] = [];
  lines: Line[] = [];
  seams: WSeam[] = [];
  faces: { outer: number; holes: number[]; cell: number }[] = [];
  /** the splits made, in order: the pair split, the pair added beyond the new vertex */
  splits: number[] = [];
  portalN = 0;
  /** arena slots, for the writers: world vertex -> arena vertex, world pair -> arena half-edge (even side = org) */
  av: number[] = []; ah: number[] = [];
  cells: number[] = [];
  /** the district's long extent as the stage began (L_ref), where a plan is made again on a later state */
  entryL: number | null = null;
  addVertex(x: number, y: number, full: boolean): number { const v = this.vx.length; this.vx.push(x); this.vy.push(y); this.vout.push([]); this.vfull.push(full); this.vj.push(-1); this.vjId.push(null); this.av.push(-1); return v; }
  addPair(a: number, b: number, ch: number[]): number { const h = this.org.length; this.org.push(a, b); this.nxt.push(-1, -1); this.prv.push(-1, -1); this.pch.push(ch); this.own.push(null, null); this.vout[a].push(h); this.vout[b].push(h + 1); this.ah.push(-1); return h; }
  walk(h0: number): number[] { const out: number[] = []; let h = h0; do { out.push(h); h = this.nxt[h]; if (out.length > 1e6 || h < 0) throw new Error('world: a ring does not close'); } while (h !== h0); return out; }
  pts(hs: readonly number[]): LatticePoint[] { const o = this.org; const X = this.vx; const Y = this.vy; return hs.map((h) => ({ x: X[o[h]], y: Y[o[h]] }) as LatticePoint); }
}

/** Reads a district from the arena as it stands. */
export function ownerMap(p: Plat, seams: readonly Seam[]): Map<number, Id> {
  const out = new Map<number, Id>(); if (seams.length === 0) return out; const ds = new Set<Id>(); for (const s of seams) for (const d of s.sides) if (d !== null) ds.add(d as Id);
  for (let f = 0; f < p.slots.face[1].top; f += 1) { if (!isFaceLive(p, 1, f)) continue; const h = p.faces[1].owner[f]; if (h < 0) continue; const id = idOf(p, h); if (!ds.has(id)) continue; for (const r of faceWalk(p, 1, f)) for (const g of r) out.set(g, id); }
  return out;
}
export function extract(p: Plat, key: PlatKey, district: Id, widths: ReadonlyMap<Id, number>, cls: (id: Id) => string, seams: readonly Seam[], owners: ReadonlyMap<number, Id> = new Map()): World {
  const w = new World();
  const F = p.faces[1]; const L = p.vertices; const T = p.halfEdges; const R = p.roles;
  const cells: number[] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) { if (!isFaceLive(p, 1, f)) continue; const h = F.owner[f]; if (h >= 0 && idOf(p, h) === district) cells.push(f); }
  cells.sort((a, b) => compareFaces(p, 1, a, b));
  w.cells = cells;
  const vm = new Map<number, number>(); const hm = new Map<number, number>();
  const vert = (v: number, full: boolean): number => { let i = vm.get(v); if (i === undefined) { i = w.addVertex(L.x[v], L.y[v], full); w.av[i] = v; vm.set(v, i); } else if (full) w.vfull[i] = true; return i; };
  const chainIx = new Map<string, number>(); const lineIx = new Map<Id, number>();
  const pend: number[] = [];
  const lineOf = (id: Id): number => { let l = lineIx.get(id); if (l === undefined) { l = w.lines.length; lineIx.set(id, l); w.lines.push({ id, chain: -1, widthCm: widths.get(id) ?? 0, cls: cls(id), lane: false, runs: [], closed: [], jstat: [], seams: [], ver: 0 }); pend.push(l); } return l; };
  const chainsOf = (h: number): number[] => { const out: number[] = []; if (T.level[h >> 1] > 1) return out; for (const r of rowsOn(p, 'edge', h)) { if (R.level[r] > 1 || R.ordinal[r] !== 0) continue; const role = roleInfo(R.kind[r]).name; const e = idOf(p, R.entity[r]); if (R.level[r] === 0 && !(role === 'way' && widths.has(e))) continue; /* a shore or the frame: no line of F's level (kerb.ts junctionEnd) */ const k = `${role}:${e}`; let c = chainIx.get(k); if (c === undefined) { c = w.chains.length; chainIx.set(k, c); w.chains.push({ key: k, role, entity: e, line: -1 }); if (role === 'way' && widths.has(e)) { const l = lineOf(e); w.chains[c].line = l; w.lines[l].chain = c; } } out.push(c); } return out; };
  const pair = (h: number): number => { const e = h >> 1; let q = hm.get(e); if (q === undefined) { q = w.addPair(vert(T.origin[2 * e], false), vert(T.origin[2 * e + 1], false), chainsOf(h)); w.ah[q >> 1] = 2 * e; w.own[q] = owners.get(2 * e) ?? null; w.own[q + 1] = owners.get(2 * e + 1) ?? null; hm.set(e, q); } return q + (h & 1); };
  for (const f of cells) {
    const rings = faceWalk(p, 1, f); const starts: number[] = [];
    for (const ring of rings) {
      const hs = ring.map((h) => { const v = T.origin[h]; vert(v, true); return pair(h); });
      hs.forEach((h, i) => { const g = hs[(i + 1) % hs.length]; w.nxt[h] = g; w.prv[g] = h; });
      starts.push(hs[0]);
    }
    w.faces.push({ outer: starts[0], holes: starts.slice(1), cell: w.faces.length });
  }
  // the spokes outside, the junction rows
  const full = w.vfull.length;
  for (let i = 0; i < full; i += 1) { if (!w.vfull[i]) continue; const v = w.av[i]; for (const h of outgoing(p, v)) if (T.level[h >> 1] <= 1) pair(h); for (const r of rowsOn(p, 'vertex', v)) if (roleInfo(R.kind[r]).name === 'junction') { w.vj[i] = -2; w.vjId[i] = idOf(p, R.entity[r]); break; } }
  // each way's whole line
  const endFlag = (own: string, v: number): boolean => { const count = new Map<string, number>(); for (const g of outgoing(p, v)) { if (T.level[g >> 1] > 1) continue; const here = new Set<string>(); for (const r of rowsOn(p, 'edge', g)) { if (R.level[r] !== 1 || R.ordinal[r] !== 0) continue; const k = `${roleInfo(R.kind[r]).name}:${idOf(p, R.entity[r])}`; if (k !== own) here.add(k); } for (const k of here) count.set(k, (count.get(k) ?? 0) + 1); } let passes = false; for (const [k, n] of count) { if (n >= 2) passes = true; else if (k.startsWith('way:')) return false; } return passes; };
  for (let q = 0; q < pend.length; q += 1) {
    const l = w.lines[pend[q]];
    const r = resolve(p, { role: 'way', entity: l.id }, key); if (r.view !== 'edges') continue;
    for (const run of r.runs) { const vs = run.map((h) => T.origin[h]); const last = T.origin[run[run.length - 1] ^ 1]; const closed = last === vs[0]; vs.push(last); l.runs.push(vs.map((v) => vert(v, false))); l.closed.push(closed); l.jstat.push(closed ? [false, false] : [endFlag(`way:${l.id}`, vs[0]), endFlag(`way:${l.id}`, last)]); }
  }
  // the seams and their portals
  const at = (ref: Portal['at']): { x: number; y: number } | null => { const r = resolve(p, ref, key); return r.view === 'vertices' && r.vertices.length === 1 ? { x: L.x[r.vertices[0]], y: L.y[r.vertices[0]] } : null; };
  for (const s of seams) {
    const ls = new Set<number>(); let touch = false; for (const e of s.edges) if (e.chain.role === 'way') { const l = lineIx.get(e.chain.entity); if (l !== undefined) { ls.add(l); touch = true; } }
    if (!touch) continue;
    const portals: WPortal[] = []; for (const q of s.portals) { const z = at(q.at); if (z !== null) portals.push({ x: z.x, y: z.y, w: q.widthCm, id: w.portalN }); w.portalN += 1; }
    const si = w.seams.length; w.seams.push({ id: s.id, lines: ls, mine: s.sides.includes(district), portals, sides: s.sides as never }); for (const l of ls) w.lines[l].seams.push(si);
  }
  // seams in the caller's order per line; the lines sorted by id once for every later order
  void compareKeys;
  return w;
}
