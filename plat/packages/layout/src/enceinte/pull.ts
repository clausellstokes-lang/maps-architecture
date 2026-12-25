// The pinned smoothing and a gate's floor (§4.4 S5a *Trace* (3); M0-c-02; readings C-0226 (4), C-0556). They serve the
// line a stage's edge gives where no course lies on it (C-0650): the fallback and a direct call of the strategy. The pull
// that gave this file its name is gone; the ground is weighed by `layCourse` (course.ts) alone.
//
// The smoothing: `smoothPasses` (walls.json `trace/smoothPasses`, 3) passes of the kernel's pinned-vertex Laplacian
// (λ ½), the pins never moving; a vertex a pass would carry out of the band, into the water or into a reservation keeps
// its place for that pass (§4.4 (3): "no vertex moved where its line … would take a shape" the laws do not admit;
// C-0226 (4)); the band less the attraction distance, so the insertion's attraction leaves it inside. A side the pass
// changed that is not proved to keep the band (`sideHolds`: a run of guarded vertices can still bow a side out of it), or
// that lies over a barred ring (N-54 (1)), has its moved ends put back for that pass (C-0232 (1)). The band is measured
// from the boundary as given.
// The result is rounded to the lattice and its rounded sides proved again (N-9, N-11): a side the rounding carried out of
// the band or over a barred ring has its moved ends put back where the passes found them.
// The angle at a pinned gate (Q173, Q187 (a); C-0556): the smoothing never closes the line into a spike at a gate. Each
// gate holds a FLOOR — the simplify's own (walls.json `trace/simplifyMinAngleCdeg`, 100°: "no interior angle < 100°", §4.4
// (3), read as the kernel's simplify reads it, the unsigned angle between the two sides, 180° straight), or the handed
// boundary's own angle there where that is sharper (a gate the boundary already crosses at a spike keeps that crossing): a
// smoothing pass (and the rounding) that would take a gate's angle under its floor puts the gate's moved neighbours back,
// as it does a side out of the band.
import { dmath, laplacianPinned, type LatticePoint } from '@plat/kernel';
import { CDEG_PER_RAD, quot } from '../siting/geom.js';
import { bandLimit, dist, distToRing, inside, lat, sideHolds, TOUCH_CM } from './plane.js';
import type { XY } from './types.js';
import { wetSides, type WetSides } from './wet.js';

/**
 * The cosine of the unsigned angle at b between a and c (1 on a spike of 0°, −1 on a straight line; 1 when a side is
 * shorter than a centimetre: no crossing at all) — the angle the kernel's simplify bounds (§3.4).
 */
export function cosAt(a: XY, b: XY, c: XY): number {
  const ux = a.x - b.x;
  const uy = a.y - b.y;
  const vx = c.x - b.x;
  const vy = c.y - b.y;
  const l = Math.sqrt(ux * ux + uy * uy) * Math.sqrt(vx * vx + vy * vy);
  if (l < 1) return 1;
  return quot(ux * vx + uy * vy, l, 'area', 'pin angle');
}

/** Tolerance of a floor's cosine: an angle equal to its floor (the handed boundary's own, unmoved) keeps it. */
const FLOOR_TOL = 1e-12;

/** Does the angle at b between a and c keep the floor whose cosine is `cosFloor`? */
export function keepsFloor(a: XY, b: XY, c: XY, cosFloor: number): boolean {
  return cosAt(a, b, c) <= cosFloor + FLOOR_TOL;
}

/** The cosine of the simplify's angle floor (centidegrees). */
export function cosFloorOf(minAngleCdeg: number): number {
  return dmath.cos(quot(minAngleCdeg, CDEG_PER_RAD, 'angle', 'pin floor'));
}

/**
 * Each gate's floor on a ring (C-0556; see the module comment), as a cosine: the larger of the simplify's floor
 * (`minAngleCdeg`) and the ring's own angle at the gate — NaN at a vertex that is no gate. `gates[i]` 1 marks a gate.
 */
export function pinFloors(ring: readonly XY[], gates: Uint8Array, minAngleCdeg: number): Float64Array {
  const n = ring.length;
  const cosMin = cosFloorOf(minAngleCdeg);
  const out = new Float64Array(n).fill(Number.NaN);
  for (let i = 0; i < n; i += 1) {
    if (gates[i] !== 1 || n < 3) continue;
    const own = cosAt(ring[i === 0 ? n - 1 : i - 1], ring[i], ring[i + 1 === n ? 0 : i + 1]);
    out[i] = own > cosMin ? own : cosMin;
  }
  return out;
}

/**
 * The pinned smoothing (see the module comment): `passes` passes over the ring; a vertex a pass would carry beyond
 * `bandCm` of the boundary `ring0`, or into a barred ring, keeps its place, and so do the moved ends of a side the pass
 * would carry out of the band (C-0232 (1)) or over a barred ring (through `wet` when given, else every barred ring a
 * reservation; N-54 (1)). Returns lattice points.
 */
export function smoothPinned(line: readonly XY[], pinned: Uint8Array, passes: number, ring0: readonly XY[], bandCm: number, barred: readonly (readonly XY[])[], wet: WetSides = wetSides(barred, 0), floors?: Float64Array): LatticePoint[] {
  const pins: number[] = [];
  for (let i = 0; i < pinned.length; i += 1) if (pinned[i] === 1) pins.push(i);
  const n = line.length;
  // The floored gates (C-0556): a pass, or the rounding, that would take a gate's angle under its floor puts the gate's
  // moved neighbours back, as it does a side's moved ends out of the band.
  const gates = floors === undefined || n < 3 ? [] : pins.filter((i) => !Number.isNaN(floors[i]));
  const floorBroken = (pts: readonly XY[], movedAt: (v: number) => boolean, back: (v: number) => void): boolean => {
    let reverted = false;
    for (const g of gates) {
      const a = g === 0 ? n - 1 : g - 1;
      const c = g + 1 === n ? 0 : g + 1;
      if (!movedAt(a) && !movedAt(c)) continue;
      if (keepsFloor(pts[a], pts[g], pts[c], (floors as Float64Array)[g])) continue;
      for (const v of [a, c]) {
        if (movedAt(v)) {
          back(v);
          reverted = true;
        }
      }
    }
    return reverted;
  };
  const limit = bandLimit(bandCm);
  let cur: XY[] = line.map((p) => ({ x: p.x, y: p.y }));
  for (let r = 0; r < passes; r += 1) {
    const next = laplacianPinned(cur, { closed: true, pinned: pins, iterations: 1, lambda: 0.5 });
    const moved = new Uint8Array(n);
    for (let i = 0; i < next.length; i += 1) {
      if (pinned[i] === 1) continue;
      const q = next[i];
      if (dist(q, cur[i]) === 0) continue;
      if (distToRing(q, ring0) > bandCm - TOUCH_CM || barred.some((b) => inside(b, q))) next[i] = cur[i];
      else moved[i] = 1;
    }
    // The sides too (C-0232 (1)): a side between two vertices that each keep the band can still leave it (a smoothed
    // concave run bowing outward), and a side between two dry vertices can still lie over the water (N-54 (1)); its
    // moved ends go back to where the pass found them, until every side the pass changed keeps the band and lies over
    // no barred ring. A side neither of whose ends moved is the pass's input's, and is left to it.
    for (let guard = 0; guard <= n; guard += 1) {
      let reverted = false;
      for (let i = 0; i < n; i += 1) {
        const j = i + 1 === n ? 0 : i + 1;
        if (moved[i] === 0 && moved[j] === 0) continue;
        if (sideHolds(next[i], next[j], ring0, limit) && !wet.over(next[i], next[j])) continue;
        for (const v of [i, j]) {
          if (moved[v] === 1) {
            next[v] = cur[v];
            moved[v] = 0;
            reverted = true;
          }
        }
      }
      if (floorBroken(next, (v) => moved[v] === 1, (v) => {
        next[v] = cur[v];
        moved[v] = 0;
      })) reverted = true;
      if (!reverted) break;
    }
    cur = next;
  }
  // The rounded points proved (N-9, N-11): the passes prove their sides on doubles, and the lattice's rounding can carry a
  // side up to √½ cm further (past the band's limit, or deeper than the water's tolerance). A side of the rounded result
  // that is not proved has its moved ends put back where the passes found them (rounded), until every side whose ends
  // moved is proved; a side neither of whose ends moved is the input's, and is left to it.
  const out = cur.map((p, i) => (pinned[i] === 1 ? { x: line[i].x, y: line[i].y } as LatticePoint : lat(p)));
  const home = line.map((p, i) => (pinned[i] === 1 ? { x: p.x, y: p.y } as LatticePoint : lat(p)));
  const away = (v: number): boolean => out[v].x !== home[v].x || out[v].y !== home[v].y;
  for (let guard = 0; guard <= n; guard += 1) {
    let reverted = false;
    for (let i = 0; i < n; i += 1) {
      const j = i + 1 === n ? 0 : i + 1;
      if (!away(i) && !away(j)) continue;
      if (sideHolds(out[i], out[j], ring0, limit) && !wet.over(out[i], out[j])) continue;
      for (const v of [i, j]) {
        if (away(v)) {
          out[v] = home[v];
          reverted = true;
        }
      }
    }
    if (floorBroken(out, away, (v) => {
      out[v] = home[v];
    })) reverted = true;
    if (!reverted) break;
  }
  return out;
}
