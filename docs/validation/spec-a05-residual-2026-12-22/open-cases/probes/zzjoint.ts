// PROBE (spec child's worktree only): THE JOINT SEARCH. A chain's runs routed segment by segment on a MODEL of the arena
// (vertices and edges as plain arrays), with backtracking over the segments of a run: each segment's route is taken
// from the gate search (zzengine.ts `route`, judged by `pathProblem`), a run's own vertices are closed to its later
// segments (§3.6 step 4: every committed run a simple path or ring), its own edges closed to sharing, and where a
// segment finds no route the search goes back to the segment before and takes its next route (another end landing
// first, then another interior). Earlier runs and earlier chains are existing geometry (§3.6: 'the part already
// inserted counts as existing geometry for its later parts'). A plan found here is only a CANDIDATE: zzjoint.test.ts
// writes it with the kernel's raw writers and judges the arena.
import { pathProblem, route, type Dump, type RouteNode } from './zzengine.js';

type P2 = [number, number];
const HOTN = 5041;
const R2S = [0, 1352, 5408];

export interface Model { verts: number[][]; edges: number[][]; faces: number[][][][]; at: Map<string, number> }

export function modelOf(d: Dump): Model {
  const at = new Map<string, number>();
  d.verts.forEach((v, i) => at.set(`${v[0]},${v[1]}`, i));
  return { verts: d.verts.map((v) => [...v]), edges: d.edges.map((e) => [...e]), faces: d.faces, at };
}
function cloneModel(m: Model): Model {
  return { verts: m.verts.slice(), edges: m.edges.slice(), faces: m.faces, at: new Map(m.at) };
}
/** The path written into the model: seats split their host, free points become vertices, consecutive nodes are joined. */
export function applyPath(m: Model, n: number, path: RouteNode[]): number[][] {
  const fresh: number[][] = [];
  const ids: number[] = [];
  for (const q of path) {
    const k = `${q.x},${q.y}`;
    let v = m.at.get(k);
    if (v === undefined) {
      v = m.verts.length;
      m.verts.push([q.x, q.y, n, 0]);
      m.at.set(k, v);
      if (q.kind === 'seat') {
        const e = m.edges.findIndex(([u, w, level]) => {
          if (level > n) return false;
          const [x1, y1] = m.verts[u];
          const [x2, y2] = m.verts[w];
          const dx = x2 - x1;
          const dy = y2 - y1;
          const l2 = dx * dx + dy * dy;
          const dot = (q.x - x1) * dx + (q.y - y1) * dy;
          if (dot <= 0 || dot >= l2) return false;
          const oo = dx * (q.y - y1) - dy * (q.x - x1);
          return oo * oo * 10000 <= HOTN * l2;
        });
        if (e < 0) throw new Error(`model: no edge holds the seat (${q.x}, ${q.y})`);
        const [u, w, level] = m.edges[e];
        m.edges[e] = [u, v, level];
        m.edges.push([v, w, level]);
      }
    }
    ids.push(v);
  }
  for (let i = 0; i + 1 < ids.length; i++) {
    const a = ids[i];
    const b = ids[i + 1];
    if (a === b) continue;
    if (!m.edges.some(([u, w]) => (u === a && w === b) || (u === b && w === a))) m.edges.push([a, b, n]);
    fresh.push([m.verts[a][0], m.verts[a][1], m.verts[b][0], m.verts[b][1]]);
  }
  return fresh;
}

export interface Seg { run: number; k: number; ia: number; ib: number; pa: P2; pb: P2; last: boolean; closing: boolean }
export interface Plan {
  ok: boolean;
  why?: string;
  /** Per segment in order: the path (null: skipped, both ends on one vertex). */
  paths: (RouteNode[] | null)[];
  segs: number;
  routeCalls: number;
  backtracks: number;
  /** The alternative index taken at each segment (0: the first route found). */
  alts: number[];
  deepest: number;
  failSeg?: [P2, P2];
  failDebug?: string;
  ms: number;
}
export interface JointOpts { fan?: boolean; fanLimit?: number; maxAlts?: number; budget?: number; window?: number; msBudget?: number; ownRunOnly?: boolean; closeOwnVertices?: boolean; disc?: boolean }

interface Frame {
  model: Model;
  landed: Map<number, string>;
  pending: Map<number, number[][]>;
  visited: Set<string>[]; // per run: the keys of its route's vertices so far
  own: number[][][]; // per run: its edges
  alt: number;
  bans: Set<string>;
  path: RouteNode[] | null;
}

export function segmentsOf(runs: { vertices: number[]; closed: boolean }[], points: { x: number; y: number }[]): Seg[] {
  const out: Seg[] = [];
  runs.forEach((run, r) => {
    const vs = run.vertices;
    for (let k = 0; k + 1 < vs.length || (run.closed && k < vs.length); k++) {
      const ia = vs[k];
      const ib = vs[(k + 1) % vs.length];
      const a = points[ia];
      const b = points[ib];
      out.push({ run: r, k, ia, ib, pa: [a.x, a.y], pb: [b.x, b.y], last: !run.closed && k + 2 >= vs.length, closing: run.closed && k === vs.length - 1 });
    }
  });
  return out;
}

/** One segment's route on the model, the alternatives enumerated by `bans` (keys never used). */
function routeOne(m: Model, n: number, cls: 'mandatory' | 'optional', sg: Seg, f: Frame, o: JointOpts, counter: { calls: number }): { path: RouteNode[] | null; pending?: number[][]; debug?: string } {
  const va = f.landed.get(sg.ia);
  const vb = f.landed.get(sg.ib);
  const xy = (k: string): P2 => k.split(',').map(Number) as P2;
  const fixed = new Set<string>();
  if (va !== undefined) fixed.add(va);
  if (vb !== undefined) fixed.add(vb);
  const ban = new Set<string>(f.bans);
  for (const k of fixed) ban.delete(k);
  if (o.closeOwnVertices !== false) for (const k of f.visited[sg.run]) if (!fixed.has(k)) ban.add(k);
  const banHost: number[][] = [];
  const arena: Dump = { verts: m.verts, edges: m.edges, faces: m.faces };
  for (const g of f.own[sg.run]) banHost.push(g);
  const opts = (): Parameters<typeof route>[5] => ({ startFixed: va === undefined ? null : xy(va), startR2: R2S, endFixed: vb === undefined ? null : xy(vb), endR2: R2S, ban, banHost, startNeeds: f.pending.get(sg.ia) ?? [], allowPending: vb === undefined && !sg.last, ownEdges: f.own[sg.run] });
  let r = route(arena, n, cls, sg.pa, sg.pb, opts());
  counter.calls += 1;
  let tries = 0;
  let last = '';
  while (r.verdict === 'path' && r.path !== undefined && tries < 40) {
    const prob = pathProblem(arena, n, r.path, fixed);
    if (prob === null) break;
    last = prob.text;
    tries += 1;
    if (prob.banHost !== undefined) banHost.push(prob.banHost);
    else if (prob.banNode !== undefined) ban.add(`${prob.banNode[0]},${prob.banNode[1]}`);
    else return { path: null, debug: `a path of fixed points alone breaks clearance: ${prob.text}` };
    r = route(arena, n, cls, sg.pa, sg.pb, opts());
    counter.calls += 1;
  }
  if (r.verdict !== 'path' || r.path === undefined || tries >= 40) {
    // THE FAN: the largest group of crossed hosts nearer than minEdge, one seat on each, the rest routed either side
    const groups = crossGroups(arena, n, sg.pa, sg.pb).filter((g) => g.blocked === 0).sort((p, q) => q.size - p.size);
    let fanNote = '';
    if (groups.length > 0 && o.fan !== false) {
      const g = groups[0];
      const ft = fanTuples(arena, n, sg.pa, sg.pb, g.edges, o.fanLimit ?? 24);
      fanNote = ` fan of ${g.size}: seats ${JSON.stringify(ft.seats)}, ${ft.tuples.length} tuples (visited ${ft.visited})`;
      const hostsXY = g.edges.map((e) => [m.verts[m.edges[e][0]][0], m.verts[m.edges[e][0]][1], m.verts[m.edges[e][1]][0], m.verts[m.edges[e][1]][1]]);
      let lastFan = '';
      for (const tp of ft.tuples) {
        const first = tp[0];
        const lastSeat = tp[tp.length - 1];
        const A = route(arena, n, cls, sg.pa, sg.pb, { startFixed: va === undefined ? null : xy(va), startR2: R2S, endFixed: first, endR2: [0], ban, banHost: [...banHost, ...hostsXY], startNeeds: f.pending.get(sg.ia) ?? [], allowPending: true, ownEdges: f.own[sg.run], forceSeats: [first] });
        counter.calls += 1;
        if (A.verdict !== 'path' || A.path === undefined) { lastFan = 'no way to the first seat'; continue; }
        const B = route(arena, n, cls, sg.pa, sg.pb, { startFixed: lastSeat, startR2: [0], endFixed: vb === undefined ? null : xy(vb), endR2: R2S, ban, banHost: [...banHost, ...hostsXY], startNeeds: [], allowPending: vb === undefined && !sg.last, ownEdges: f.own[sg.run], forceSeats: [lastSeat] });
        counter.calls += 1;
        if (B.verdict !== 'path' || B.path === undefined) { lastFan = 'no way on from the last seat'; continue; }
        const full: RouteNode[] = [...A.path.slice(0, -1), ...tp.map(([x, y]) => ({ x, y, kind: 'seat' as const })), ...B.path.slice(1)];
        const prob = pathProblem(arena, n, full, fixed);
        if (prob === null) return { path: full, ...(B.pending === undefined ? {} : { pending: B.pending }), debug: 'fan' };
        lastFan = prob.text;
      }
      fanNote += `; last: ${lastFan}`;
    }
    return { path: null, debug: `${tries} paths refused (${last});${fanNote} ${r.debug ?? ''}` };
  }
  return { path: r.path, ...(r.pending === undefined ? {} : { pending: r.pending }) };
}

export function jointPlan(d: Dump, n: number, cls: 'mandatory' | 'optional', segs: Seg[], nRuns: number, o: JointOpts = {}): Plan {
  const t0 = Date.now();
  const maxAlts = o.maxAlts ?? 5;
  const budget = o.budget ?? 800;
  const window = o.window ?? 6;
  const msBudget = o.msBudget ?? 240_000;
  const counter = { calls: 0 };
  const frames: Frame[] = [];
  const first: Frame = { model: modelOf(d), landed: new Map(), pending: new Map(), visited: Array.from({ length: nRuns }, () => new Set<string>()), own: Array.from({ length: nRuns }, () => []), alt: 0, bans: new Set(), path: null };
  frames.push(first);
  let i = 0;
  let deepest = 0;
  let backtracks = 0;
  let failSeg: [P2, P2] | undefined;
  let failDebug: string | undefined;
  const result = (ok: boolean, why?: string): Plan => ({ ok, ...(why === undefined ? {} : { why }), paths: frames.slice(0, segs.length).map((f) => f.path), segs: segs.length, routeCalls: counter.calls, backtracks, alts: frames.slice(0, segs.length).map((f) => f.alt), deepest, ...(failSeg === undefined ? {} : { failSeg }), ...(failDebug === undefined ? {} : { failDebug }), ms: Date.now() - t0 });
  while (i < segs.length) {
    if (counter.calls > budget) return result(false, `budget: ${counter.calls} route calls`);
    if (Date.now() - t0 > msBudget) return result(false, `time: ${Date.now() - t0} ms`);
    const sg = segs[i];
    const f = frames[i];
    const va = f.landed.get(sg.ia);
    const vb = f.landed.get(sg.ib);
    let next: Frame | null = null;
    if ((va !== undefined && vb !== undefined && va === vb) || (sg.pa[0] === sg.pb[0] && sg.pa[1] === sg.pb[1])) {
      if (f.alt === 0) {
        f.path = null;
        next = { model: f.model, landed: f.landed, pending: f.pending, visited: f.visited, own: f.own, alt: 0, bans: new Set(), path: null };
      }
    } else if (f.alt < maxAlts) {
      const r = routeOne(f.model, n, cls, sg, f, o, counter);
      if (r.path !== null) {
        const path = r.path;
        f.path = path;
        const m = cloneModel(f.model);
        const fresh = applyPath(m, n, path);
        const landed = new Map(f.landed);
        const key = (q: RouteNode): string => `${q.x},${q.y}`;
        if (va === undefined) landed.set(sg.ia, key(path[0]));
        if (vb === undefined) landed.set(sg.ib, key(path[path.length - 1]));
        const pending = new Map(f.pending);
        if (r.pending !== undefined && r.pending.length > 0) pending.set(sg.ib, r.pending);
        const visited = f.visited.map((s) => new Set(s));
        for (const q of path) visited[sg.run].add(key(q));
        const own = f.own.map((l) => l.slice());
        own[sg.run].push(...fresh);
        next = { model: m, landed, pending, visited, own, alt: 0, bans: new Set(), path: null };
        // the next alternative of THIS segment, should the search come back: another end landing, or (the end fixed)
        // another interior
        const endKey = key(path[path.length - 1]);
        if (vb === undefined) {
          f.bans.add(endKey);
          if (o.disc === true) {
            // the next landing is to differ in earnest: every point within a radius that grows with the alternative
            const rad = [4, 10, 20, 32, 45][Math.min(f.alt, 4)];
            const ex = path[path.length - 1].x, ey = path[path.length - 1].y;
            for (let dx = -rad; dx <= rad; dx += 1) for (let dy = -rad; dy <= rad; dy += 1) if (dx * dx + dy * dy <= rad * rad) f.bans.add(`${ex + dx},${ey + dy}`);
          }
        }
        else if (path.length > 2) f.bans.add(key(path[1 + ((f.alt) % (path.length - 2))]));
        else f.alt = maxAlts; // a direct join of two fixed points has no alternative
      } else {
        f.path = null;
        if (i >= deepest) { failSeg = [sg.pa, sg.pb]; failDebug = (r.debug ?? '').slice(0, 600); }
      }
    }
    if (next !== null) {
      f.alt += 1;
      frames[i + 1] = next;
      i += 1;
      if (i > deepest) deepest = i;
      continue;
    }
    // back
    backtracks += 1;
    i -= 1;
    while (i >= 0 && frames[i].path === null && frames[i].alt > 0) i -= 1; // a skipped segment has no alternative
    if (i < 0 || i < deepest - window) return result(false, i < 0 ? 'exhausted (every alternative of every segment)' : `window: the search would go back more than ${window} segments from segment ${deepest}`);
  }
  return result(true);
}

/** The existing edges the input segment crosses, in order, grouped where consecutive crossings lie nearer than minEdge. */
export function crossGroups(d: Dump, n: number, pa: P2, pb: P2): { edges: number[]; size: number; t: number; gaps: number[]; levels: number[]; apex: string | null; apexOff: number | null; blocked: number }[] {
  const [ax, ay] = pa;
  const [bx, by] = pb;
  const len = Math.hypot(bx - ax, by - ay);
  const xs: { t: number; e: number }[] = [];
  d.edges.forEach(([u, w], e) => {
    const [x1, y1] = d.verts[u];
    const [x2, y2] = d.verts[w];
    const den = (bx - ax) * (y2 - y1) - (by - ay) * (x2 - x1);
    if (den === 0) return;
    const t = ((x1 - ax) * (y2 - y1) - (y1 - ay) * (x2 - x1)) / den;
    const s = ((x1 - ax) * (by - ay) - (y1 - ay) * (bx - ax)) / den;
    if (t < 0 || t > 1 || s < 0 || s > 1) return;
    xs.push({ t: t * len, e });
  });
  xs.sort((p, q) => p.t - q.t);
  const groups: { t: number; e: number }[][] = [];
  for (const x of xs) {
    const g = groups[groups.length - 1];
    if (g !== undefined && x.t - g[g.length - 1].t < 25) g.push(x);
    else groups.push([x]);
  }
  return groups.filter((g) => g.length >= 2).map((g) => {
    const count = new Map<number, number>();
    for (const x of g) for (const v of [d.edges[x.e][0], d.edges[x.e][1]]) count.set(v, (count.get(v) ?? 0) + 1);
    let apex = -1;
    for (const [v, c] of count) if (c === g.length) apex = v;
    let apexOff: number | null = null;
    if (apex >= 0) {
      const [px, py] = d.verts[apex];
      const tt = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / (len * len)));
      apexOff = Math.round(Math.hypot(ax + tt * (bx - ax) - px, ay + tt * (by - ay) - py) * 10) / 10;
    }
    return { edges: g.map((x) => x.e), size: g.length, t: Math.round(g[0].t), gaps: g.slice(1).map((x, i) => Math.round((x.t - g[i].t) * 10) / 10), levels: g.map((x) => d.edges[x.e][2]), apex: apex < 0 ? null : `${d.verts[apex][0]},${d.verts[apex][1]}`, apexOff, blocked: g.filter((x) => d.edges[x.e][2] > n).length };
  });
}

const MIN2 = 625;
function closerTo(qx: number, qy: number, ax: number, ay: number, bx: number, by: number): boolean {
  const dx = bx - ax; const dy = by - ay; const l2 = dx * dx + dy * dy;
  const vx = qx - ax; const vy = qy - ay; const dot = vx * dx + vy * dy;
  if (dot <= 0 || l2 === 0) return vx * vx + vy * vy < MIN2;
  if (dot >= l2) return (qx - bx) ** 2 + (qy - by) ** 2 < MIN2;
  const o = vx * dy - vy * dx;
  return o * o < MIN2 * l2;
}
/**
 * THE FAN: one seat on each of the hosts a segment crosses in a group, consecutive seats joined (each at least minEdge
 * from the next), every other pair clear of each other's far piece (§3.10's one-ring: the piece of the other host that
 * is at neither of the seat's host ends). Exhaustive over the lattice points of each host in the band; tuples nearest the
 * segment's crossing first, at most `limit`.
 */
export function fanTuples(d: Dump, n: number, pa: P2, pb: P2, hosts: number[], limit: number): { tuples: P2[][]; seats: number[]; visited: number } {
  const [ax, ay] = pa; const [bx, by] = pb;
  const len2 = (bx - ax) ** 2 + (by - ay) ** 2;
  const inB = (x: number, y: number): boolean => {
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len2));
    return (ax + t * (bx - ax) - x) ** 2 + (ay + t * (by - ay) - y) ** 2 <= 5408;
  };
  const off = (x: number, y: number): number => Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax));
  const lists: P2[][] = hosts.map((e) => {
    const [u, w, level] = d.edges[e];
    if (level > n) return [];
    const [x1, y1] = d.verts[u]; const [x2, y2] = d.verts[w];
    const dx = x2 - x1; const dy = y2 - y1; const l2 = dx * dx + dy * dy;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    const seen = new Set<string>(); const l: P2[] = [];
    for (let k = 0; k <= steps; k++) {
      const fx = x1 + (dx * k) / steps; const fy = y1 + (dy * k) / steps;
      for (const x of [Math.floor(fx), Math.ceil(fx)]) for (const y of [Math.floor(fy), Math.ceil(fy)]) {
        const key = `${x},${y}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (!inB(x, y)) continue;
        const dot = (x - x1) * dx + (y - y1) * dy;
        if (dot <= 0 || dot >= l2) continue;
        const oo = dx * (y - y1) - dy * (x - x1);
        if (oo * oo * 10000 > HOTN * l2) continue;
        if ((x - x1) ** 2 + (y - y1) ** 2 < MIN2 || (x - x2) ** 2 + (y - y2) ** 2 < MIN2) continue;
        l.push([x, y]);
      }
    }
    return l.sort((p, q) => off(p[0], p[1]) - off(q[0], q[1]));
  });
  const clear = (x: P2, e: number, y: P2, f: number): boolean => {
    // the seat x of e against the pieces of f split at y
    const [u, w] = d.edges[e];
    for (const far of [d.edges[f][0], d.edges[f][1]]) {
      if (far === u || far === w) continue;
      if (closerTo(x[0], x[1], y[0], y[1], d.verts[far][0], d.verts[far][1])) return false;
    }
    return true;
  };
  const tuples: P2[][] = [];
  let visited = 0;
  const cur: P2[] = [];
  const rec = (i: number): void => {
    if (tuples.length >= limit || visited > 60_000_000) return;
    if (i === hosts.length) { tuples.push(cur.slice()); return; }
    for (const q of lists[i]) {
      visited += 1;
      if (i > 0 && (q[0] - cur[i - 1][0]) ** 2 + (q[1] - cur[i - 1][1]) ** 2 < MIN2) continue;
      let ok = true;
      for (let j = 0; j + 1 < i && ok; j++) if (!clear(q, hosts[i], cur[j], hosts[j]) || !clear(cur[j], hosts[j], q, hosts[i])) ok = false;
      if (!ok) continue;
      cur.push(q);
      rec(i + 1);
      cur.pop();
      if (tuples.length >= limit) return;
    }
  };
  rec(0);
  return { tuples, seats: lists.map((l) => l.length), visited };
}
