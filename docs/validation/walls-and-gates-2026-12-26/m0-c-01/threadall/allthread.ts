// A count's own trial (never bound): every deck the lattice has no way over is threaded when the lattice is built.
import { routeGraph } from '../backbone/route.js';
import { threaded } from './thread.js';
import type { DeckSegment, Lattice } from './types.js';
/** Per deck: is there a chain of the deck's own edges from a dry node on one bank to a dry node on the other? */
export function waysOver(l: Lattice): boolean[] {
  const { deckOf } = routeGraph(l);
  const n = l.points.length;
  const own = l.costs.water.decks.map(() => new Map<number, number[]>());
  for (let u = 0; u < n; u += 1) for (let d = 0; d < 6; d += 1) { const e = l.slot[6 * u + d]; const v = l.adjacency[6 * u + d]; if (v === -1 || e < 0 || deckOf[e] === -1) continue; const m = own[deckOf[e]]; const at = m.get(u); if (at === undefined) m.set(u, [v]); else at.push(v); }
  return l.costs.water.decks.map((k: DeckSegment, i) => {
    const place = (v: number): number => { const p = l.points[v]; const [x, y] = [k.b.x - k.a.x, k.b.y - k.a.y]; return ((p.x - k.a.x) * x + (p.y - k.a.y) * y) / (x * x + y * y); };
    const seen = new Set([...own[i].keys()].filter((u) => l.water[u] === 0 && place(u) < 0.5)); const stack = [...seen];
    while (stack.length > 0) { const u = stack.pop() as number; if (l.water[u] === 0 && place(u) > 0.5) return true; for (const v of own[i].get(u) ?? []) if (!seen.has(v)) { seen.add(v); stack.push(v); } }
    return false;
  });
}
export function threadAll(l: Lattice, on: boolean): Lattice {
  const was = waysOver(l); let out = l; let refused = 0;
  if (on) l.costs.water.decks.forEach((d, i) => { if (was[i]) return; const t = threaded(out, d); if (t === null) refused += 1; else out = t; });
  const now = on ? waysOver(out) : was;
  (globalThis as any).__decks = { ids: l.costs.water.decks.map((d) => d.id), was, now, refused };
  return out;
}
