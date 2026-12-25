// The fine reading's last step (M0-a-11, hardening round S9; Q197 (a)). The validator reads planarity on nodes rounded
// to the millimetre (§3.8 (1)), so a node standing a fraction of a millimetre from an arc it does not end can round to
// the arc's other side, where its own arcs cross that arc although the skeleton is planar; a node merged by the
// coalescing can stand there too. No joining of events cures it: both sides of the passage can be metres wide. This step
// finds the crossings as the validator will, on its grid and by its exact orientation, and undoes them one at a time: of
// the crossing pair's four ends, the interior node with the least way to go is put 1.5 mm from the other segment's
// line, on the side where the rest of its own segment lies. Input vertices never move; no node, arc or face label is
// added, removed, joined or relabelled. The validator, unchanged, judges the graph that comes out. Doubles with
// + − × ÷ √ only; the order of every loop is the arcs' own, then the input edges' ring by ring.
import { ratio } from '../num/index.js';
import type { RawGraph } from './coalesce.js';
import { orientI } from './validate.js';

/** Where a moved node stands from the other line: more than √2 · 1 mm, the most two roundings to the grid move a node and a segment against each other. */
const CLEAR_CM = 0.15;
/** Undoing one crossing can make another; the validator judges what is left after this many sweeps. */
const SWEEPS = 64;
/** 2⁴⁰: squared lengths of arcs under 1 cm are scaled by it so ratio()'s floor of 1 reads them (exact). */
const SCALE = 1_099_511_627_776;

/** A move of node `p` square to the line u → v: by `f` times (v − u) turned left, `d2` its squared length. */
interface Move {
  p: number;
  u: number;
  v: number;
  f: number;
  d2: number;
}

/**
 * The graph with the crossings on the validator's millimetre grid undone, or null when nothing moved. Coordinates are
 * relative to the rings' bounding-box corner, as the engine's are; nodes 0 … n − 1 are the input vertices and `ringStart`
 * the engine input's.
 */
export function uncross(g: RawGraph, n: number, ringStart: Int32Array): RawGraph | null {
  const nodes = g.nodes.map((q) => ({ ...q }));
  const X = nodes.map((q) => Math.round(q.x * 10));
  const Y = nodes.map((q) => Math.round(q.y * 10));
  const segA = g.arcs.map((e) => e.a);
  const segB = g.arcs.map((e) => e.b);
  for (let k = 0; k + 1 < ringStart.length; k += 1) {
    for (let i = ringStart[k]; i < ringStart[k + 1]; i += 1) {
      segA.push(i);
      segB.push(i + 1 < ringStart[k + 1] ? i + 1 : ringStart[k]);
    }
  }
  const same = (i: number, j: number): boolean => X[i] === X[j] && Y[i] === Y[j];
  const orient = (i: number, j: number, k: number): number => orientI(X[i], Y[i], X[j], Y[j], X[k], Y[k]);
  /** Do a – b and c – d stay apart along one axis of the grid? */
  const apart = (V: readonly number[], a: number, b: number, c: number, d: number): boolean =>
    (V[a] > V[b] ? V[a] : V[b]) < (V[c] < V[d] ? V[c] : V[d]) || (V[c] > V[d] ? V[c] : V[d]) < (V[a] < V[b] ? V[a] : V[b]);

  /** Do a – b and c – d cross by the validator's rule? A touch or an overlap of two that end on one grid point is left to it. */
  function crossing(a: number, b: number, c: number, d: number): boolean {
    if (a === c || a === d || b === c || b === d) return false;
    if (apart(X, a, b, c, d) || apart(Y, a, b, c, d) || same(a, b) || same(c, d)) return false;
    const ab = orient(a, b, c) * orient(a, b, d);
    const cd = orient(c, d, a) * orient(c, d, b);
    if (ab > 0 || cd > 0) return false;
    return (ab < 0 && cd < 0) || !(same(a, c) || same(a, d) || same(b, c) || same(b, d));
  }

  /** The move of p, whose segment's other end is q, off the line u → v; null for an input vertex and where no side is given. */
  function moveOf(p: number, q: number, u: number, v: number): Move | null {
    if (p < n) return null;
    const ux = nodes[v].x - nodes[u].x;
    const uy = nodes[v].y - nodes[u].y;
    const uu = ux * ux + uy * uy;
    const off = (z: number): number => ux * (nodes[z].y - nodes[u].y) - uy * (nodes[z].x - nodes[u].x);
    const at = off(p);
    const other = off(q);
    const side = other !== 0 ? other : at;
    if (side === 0) return null;
    const goal = CLEAR_CM * Math.sqrt(uu);
    const f = ratio(((side > 0 ? goal : -goal) - at) * SCALE, uu * SCALE, 'count');
    return f.ok ? { p, u, v, f: f.value, d2: f.value * f.value * uu } : null;
  }

  let any = false;
  for (let sweep = 0; sweep < SWEEPS; sweep += 1) {
    let moved = false;
    for (let s = 0; s < g.arcs.length; s += 1) {
      const a = segA[s];
      const b = segB[s];
      for (let r = s + 1; r < segA.length; r += 1) {
        const c = segA[r];
        const d = segB[r];
        if (!crossing(a, b, c, d)) continue;
        let best: Move | null = null;
        for (const m of [moveOf(c, d, a, b), moveOf(d, c, a, b), moveOf(a, b, c, d), moveOf(b, a, c, d)]) {
          if (m !== null && (best === null || m.d2 < best.d2)) best = m;
        }
        if (best === null) continue;
        const { p, u, v, f } = best;
        const ux = nodes[v].x - nodes[u].x;
        const uy = nodes[v].y - nodes[u].y;
        nodes[p].x -= uy * f;
        nodes[p].y += ux * f;
        X[p] = Math.round(nodes[p].x * 10);
        Y[p] = Math.round(nodes[p].y * 10);
        moved = true;
      }
    }
    if (!moved) break;
    any = true;
  }
  return any ? { nodes, arcs: g.arcs } : null;
}
