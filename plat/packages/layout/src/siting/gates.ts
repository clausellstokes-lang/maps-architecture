// Gate picks and gates (§4.2 S3 (4), (7); MFP-4; M0-c-01). The land law N₁ = round(1 + 0.47 · √A_ha), A the stage-1
// land, its two constants walls.json's `gateLaw` cells (its reduction by the water is bank.ts's `gatesByWater`, for a river that
// bounds the stage; the other waterfronts' and the closed arcs' are M1's, C-0032). Picks are sequential nested picks from the `gate.pick` stream on the pick contour (the
// level set of stage 1's land in the terrain-only field, a = 1): pick i scores every candidate — the contour's inside
// land nodes, never the water its selection reaches (C-0204) — by its angular gap to the earlier picks (seen from the
// nucleus), its nearness to a requested bearing, the terrain (steep ground down) and a jitter: each pick draws one
// uniform per whole degree of bearing from the nucleus (`bearingDraws`), 360 always, and a candidate takes the number of
// its own bearing's degree. So a candidate's number hangs on where it stands and not on how many others there are, the
// draws of pick i never depend on N, and a smaller N is always a prefix of a larger one (C-0602).
// Where a river bounds the stage (bank.ts; Q339) no land gate opens on its front, nor within `gateLaw.apartM` of it, where the wall
// turns away; the bridge's gate is no pick of these: they see it as one already made.
// Each gate is the first point at which its solved route, walked outward from the plaza, leaves the stage-1 selection:
// the contour's own crossing on that route edge (`crossingPoint`: its midpoint, C-0017, or on a walled stage's rounded
// selection where the share passes the level, C-0602), so a gate is a contour vertex — but for one beside a shore: the insertion lays a wall vertex that stands within the attraction
// distance of the shore on the shore itself (§3.6 step 2), so no wall can hold a gate there, and the gate stands at the
// nearest point of its edge that is clear of the shore (`clearPoint`, C-0601). Choices: C-0201, C-0204, C-0601, C-0602.
import { LATTICE, type LatticePoint, type Stream } from '@plat/kernel';
import type { TableView } from '@plat/tables';
import { angularGap, bearingCdeg, latticeAt, quot } from './geom.js';
import { inWater, nearShore } from './lattice.js';
import { crossingPoint } from './levelset.js';
import { isClosed } from './rounded.js';
import type { Gate, GatePick, GateRoute, Lattice, LevelSet } from './types.js';

/** The jitter's weight in a pick's score (an own pick, C-0201 (2)): at most 900 cdeg of angular gap. */
export const PICK_JITTER = 0.05;
/** The requested bearing's weight (C-0201 (2)). */
export const PICK_BEARING_WEIGHT = 0.5;
/** The terrain term's weight on the candidate's slope (rise over run; C-0201 (2)). */
export const PICK_SLOPE_WEIGHT = 1;
/** The candidates kept per pick for F-WALL's re-draw: the pick and three more (§4.2 S3 (7): ≤ 3 attempts). */
export const PICK_RANKED = 4;
/**
 * A gate stands farther than this (cm) from every planned shore: §3.6's attraction distance, within which a wall vertex
 * is laid on the shore and not at the gate's point, and the lattice's centimetre.
 */
export const GATE_CLEAR_CM = LATTICE.attractCm + 1;

/** §4.2 S3 (4)'s land law from walls.json's `gateLaw` cells: round(intercept + coefficient · √A_ha). */
export function gateCount(landHa: number, tables: TableView): number {
  if (!(landHa >= 0 && landHa < Infinity)) throw new RangeError(`gateCount: the land is a finite area ≥ 0 ha, got ${String(landHa)}`);
  const t = tables.table('walls');
  return Math.round(t.num('gateLaw', 'intercept') + t.num('gateLaw', 'coefficient') * Math.sqrt(landHa));
}

/** The whole degrees of the compass: a pick's draws. */
const DEGREES = 360;

/**
 * One pick's draws: 360 uniforms from `stream`, one per whole degree of compass bearing. The function returned gives a
 * bearing (cdeg, in [0, 36 000)) the number of its degree.
 */
export function bearingDraws(stream: Stream): (bearing: number) => number {
  const u = new Float64Array(DEGREES);
  for (let d = 0; d < DEGREES; d += 1) u[d] = stream.float01();
  return (bearing) => u[Math.floor(bearing * 0.01)];
}

/**
 * The pick options: requested bearings (cdeg) in pick order, the nucleus the gaps are seen from, the nodes of the gates made
 * already, and how far (cm) a pick keeps from a river that bounds the stage.
 */
export interface PickOptions {
  requestedBearingsCdeg?: readonly number[];
  centre?: LatticePoint;
  made?: readonly number[];
  cornerCm?: number;
}

/**
 * The pick contour's candidates: the selection's land nodes on its contour (the inside ends of the crossed edges that
 * are interior and not water), by index. The water the selection reaches over a river (C-0201 (8)) is never a pick: S3
 * (4) picks on stage 1's land, a river takes water gates (C-0087), and the plaza tree never reaches a water node
 * (C-0204). Nor is a node inside a reservation (C-0604): where the ground beside the plaza is dear the contour can run past its
 * very side, and no route leads out of the plaza but from its attach nodes. Nor is one whose crossed edges all end on the front of a
 * river that bounds the stage, nor, where any other is left, one with less room than `cornerCm` beside it.
 */
export function pickCandidates(contour: LevelSet, cornerCm = 0): number[] {
  const { lattice } = contour.field;
  const { interior, water, reservedNodes, room } = lattice;
  const inside = new Set(reservedNodes);
  const set = new Set<number>();
  for (const [u, v] of contour.contourEdges) if (interior[u] === 1 && water[u] === 0 && !inside.has(u) && !isClosed(lattice, v)) set.add(u);
  const all = [...set].sort((a, b) => a - b);
  const clear = room === undefined ? all : all.filter((u) => room[u] >= cornerCm);
  return clear.length > 0 ? clear : all;
}

/**
 * §4.2 S3 (4)'s sequential nested picks: `n` picks on the pick contour from `stream` (the `gate.pick` concern). Each
 * carries its candidates ranked by score for F-WALL's re-draw; candidates of one degree share a number and are parted by
 * gap, slope and then node.
 */
export function gatePicks(contour: LevelSet, n: number, stream: Stream, opts: PickOptions = {}): GatePick[] {
  if (!(Number.isInteger(n) && n >= 0)) throw new RangeError(`gatePicks: N is a whole number ≥ 0, got ${String(n)}`);
  const lattice = contour.field.lattice;
  const pts = lattice.points;
  const centre = opts.centre ?? { x: 0, y: 0 };
  const cands = pickCandidates(contour, opts.cornerCm);
  const made = [...(opts.made ?? [])];
  const bearing = cands.map((i) => bearingCdeg(pts[i].x - centre.x, pts[i].y - centre.y));
  const slope = cands.map((i) => lattice.slope[i]);
  const picks: GatePick[] = [];
  const taken = new Set<number>(made);
  for (let k = 0; k < n; k += 1) {
    const req = opts.requestedBearingsCdeg?.[k];
    const draw = bearingDraws(stream);
    const scored: { c: number; score: number }[] = [];
    for (let c = 0; c < cands.length; c += 1) {
      let gap = 1;
      if (made.length > 0) {
        let g = 18_000;
        for (const v of made) g = Math.min(g, angularGap(bearing[c], bearingCdeg(pts[v].x - centre.x, pts[v].y - centre.y)));
        gap = g / 18_000;
      }
      let score = gap + PICK_JITTER * draw(bearing[c]) - PICK_SLOPE_WEIGHT * slope[c];
      if (req !== undefined) score -= PICK_BEARING_WEIGHT * (angularGap(bearing[c], req) / 18_000);
      if (taken.has(cands[c])) score = -Infinity;
      scored.push({ c, score });
    }
    scored.sort((a, b) => b.score - a.score || cands[a.c] - cands[b.c]);
    if (scored.length === 0 || scored[0].score === -Infinity) break;
    const ranked = scored.slice(0, PICK_RANKED).filter((s) => s.score > -Infinity).map((s) => cands[s.c]);
    const node = ranked[0];
    taken.add(node);
    made.push(node);
    const pick: GatePick = { ordinal: k, node, at: pts[node], ranked, forced: false };
    if (req !== undefined) pick.requestedBearingCdeg = req;
    picks.push(pick);
  }
  return picks;
}

/**
 * The gates on the boundary (§4.2 S3 (7)): per route, the first point at which it leaves the selection walked outward from
 * its plaza end — the contour's crossing on its first edge from a selected node to an unselected one (`crossingPoint`;
 * C-0017, C-0602). A route that never leaves the selection gives no gate (null). A gate so placed beside a shore is moved along
 * that edge by the slice (`clearPoint`, C-0601).
 */
export function gatesOnBoundary(routes: readonly GateRoute[], t1: number, set: LevelSet): (Gate | null)[] {
  if (set.t !== t1) throw new RangeError(`gatesOnBoundary: the level set is at t = ${String(set.t)}, not t₁ = ${String(t1)}`);
  const pts = set.field.lattice.points;
  return routes.map((r) => {
    for (let k = 1; k < r.nodes.length; k += 1) {
      const u = r.nodes[k - 1];
      const v = r.nodes[k];
      if (set.selected[u] === 1 && set.selected[v] === 0) {
        return {
          ordinal: r.ordinal,
          at: crossingPoint(pts, u, v, set.rounded),
          edge: [u, v] as [number, number],
          routeIndex: k - 1,
          bearingCdeg: r.bearingCdeg,
        };
      }
    }
    return null;
  });
}

/**
 * The point a gate too near a shore moves to (§4.2 S3 (7), (9); C-0601): the nearest to `g.at` along its own lattice
 * edge, by whole centimetres and strictly between the edge's nodes, that stands farther than `GATE_CLEAR_CM` from every
 * planned shore, not in the water, and that `keeps` takes (the outline's check); of two as near, the one towards the
 * inside node. Null where no point of the edge holds. The gate's point is read as handed in: it need not be the
 * edge's midpoint.
 */
export function clearPoint(lattice: Lattice, g: Gate, keeps: (p: LatticePoint) => boolean): LatticePoint | null {
  const u = lattice.points[g.edge[0]];
  const v = lattice.points[g.edge[1]];
  const span = (a: LatticePoint, b: LatticePoint): number => Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
  const length = span(u, v);
  const inward = span(g.at, u);
  const outward = span(g.at, v);
  for (let s = 1; s < Math.max(inward, outward); s += 1) {
    for (const step of [-s, s]) {
      if (s >= (step < 0 ? inward : outward)) continue;
      const p = latticeAt(g.at.x + quot(step * (v.x - u.x), length, 'length', 'gate step'), g.at.y + quot(step * (v.y - u.y), length, 'length', 'gate step'));
      if (!nearShore(lattice, p, GATE_CLEAR_CM) && !inWater(lattice, p) && keeps(p)) return p;
    }
  }
  return null;
}
