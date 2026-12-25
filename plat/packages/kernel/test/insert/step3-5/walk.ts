// The walk of a committed chain's runs (round S18; the second reader's S3): every run of step 1's plan is a simple path or
// ring on the committed arena — no vertex of its own path met twice, no run ending on its own path (§3.6 step 4: "a route
// never re-enters a vertex already on the chain's path"). A count of odd degrees misses both a vertex met twice (degree
// 4) and a run whose end lands on its own path (degree 3), so the runs are WALKED. The committed arena does not say which
// run wrote which edge, so the judge asks for a decomposition: for every run a walk through its points' vertices in
// order, each step along edges carrying the chain's row and inside the fidelity bound of that step's input segment, no
// vertex twice (a ring's closing vertex excepted), the walks together covering every edge of the chain. None found is a
// problem. It reads step 1's plan (fidelity.ts `routedRuns`), the placed vertices and the committed arena, never the router.
import type { Plat, VertexId } from '../../../src/arena/index.js';
import type { Level } from '../../../src/types/index.js';
import { chainEdges, routedRuns } from './fidelity.js';

const BOUND_SQ = 8 * 26 * 26;
/** How many partial walks the search tries before it gives up (a problem, never a pass). */
const MAX_TRIES = 200_000;

type P2 = readonly [number, number];

function within(q: P2, a: P2, b: P2): boolean {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l2 = dx * dx + dy * dy;
  const vx = q[0] - a[0];
  const vy = q[1] - a[1];
  const dot = vx * dx + vy * dy;
  if (dot <= 0 || l2 === 0) return vx * vx + vy * vy <= BOUND_SQ;
  if (dot >= l2) return (q[0] - b[0]) ** 2 + (q[1] - b[1]) ** 2 <= BOUND_SQ;
  const o = vx * dy - vy * dx;
  return o * o <= BOUND_SQ * l2;
}

/** The problems of a committed chain's walk (empty when every run is a simple path or ring and the runs cover the chain). */
export function walkProblems(p: Plat, level: Level, cls: 'mandatory' | 'optional', points: readonly P2[], opts: { closed?: boolean; pinned?: readonly number[] }, placed: readonly VertexId[], entity: string): string[] {
  const nameOf = (v: VertexId): string => `${p.vertices.x[v]},${p.vertices.y[v]}`;
  const adj = new Map<string, string[]>();
  const all = new Set<string>();
  const key = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);
  for (const [ax, ay, bx, by] of chainEdges(p, entity)) {
    const a = `${ax},${ay}`;
    const b = `${bx},${by}`;
    if (all.has(key(a, b))) continue;
    all.add(key(a, b));
    adj.set(a, [...(adj.get(a) ?? []), b]);
    adj.set(b, [...(adj.get(b) ?? []), a]);
  }
  const xy = new Map<string, P2>([...adj.keys()].map((k) => [k, k.split(',').map(Number) as [number, number]]));
  const runs = routedRuns(p, level, cls, points, opts, placed).map((run) => ({ closed: run.closed, steps: run.steps.map((st) => ({ from: nameOf(st.from), to: nameOf(st.to), segs: st.segs })) }));
  let tries = 0;
  // The runs in order, their steps in order, each step's edges in order: `used` counts the edges walked, `seen` the run's
  // own vertices; true at the first full walk that covers every edge.
  const walk = (r: number, s: number, at: string, seen: Set<string>, used: Map<string, number>): boolean => {
    tries += 1;
    if (tries > MAX_TRIES) return false;
    if (r === runs.length) return used.size === all.size;
    const { steps, closed } = runs[r];
    if (s === steps.length) return begin(r + 1, used);
    const st = steps[s];
    const lastOfRing = closed && s === steps.length - 1;
    const next = [...(adj.get(at) ?? [])].sort((u, w) => {
      const du = (xy.get(u) as P2)[0] - (xy.get(st.to) as P2)[0];
      const eu = (xy.get(u) as P2)[1] - (xy.get(st.to) as P2)[1];
      const dw = (xy.get(w) as P2)[0] - (xy.get(st.to) as P2)[0];
      const ew = (xy.get(w) as P2)[1] - (xy.get(st.to) as P2)[1];
      return du * du + eu * eu - dw * dw - ew * ew;
    });
    for (const w of next) {
      const closes = lastOfRing && w === st.to;
      if (seen.has(w) && !closes) continue;
      const q = xy.get(w) as P2;
      if (!st.segs.some(([a, b]) => within(q, a, b))) continue;
      const e = key(at, w);
      if (closes && used.has(e) && steps.length === 1) continue;
      used.set(e, (used.get(e) ?? 0) + 1);
      if (!closes) seen.add(w);
      if (w === st.to ? walk(r, s + 1, w, seen, used) : walk(r, s, w, seen, used)) return true;
      if (!closes) seen.delete(w);
      const c = (used.get(e) as number) - 1;
      if (c === 0) used.delete(e);
      else used.set(e, c);
    }
    return false;
  };
  const begin = (r: number, used: Map<string, number>): boolean => {
    if (r === runs.length) return used.size === all.size;
    const { steps } = runs[r];
    if (steps.length === 0) return begin(r + 1, used);
    return walk(r, 0, steps[0].from, new Set([steps[0].from]), used);
  };
  if (begin(0, new Map())) return [];
  return [tries > MAX_TRIES ? `${entity}: no simple walk found in ${MAX_TRIES} tries` : `${entity}: no walk of its runs is simple and covers the chain's ${all.size} edges (a vertex met twice, or a run ending on its own path)`];
}
