// F-WALL's trace rung M0 builds (§5.2 F-WALL: "Trace (fixed before growth, gates pinned — S3 for stage 1, S5a later): …
// topology-preserving union-simplify (booleans, §3.7) → …"; C-0085, C-0650; M0-c-02). Detection: the smoothed trace
// self-intersects (two sides within the attraction distance, or folding back) or crosses the core (a reservation, or the
// previous enceinte at k ≥ 2).
//
// The union-simplify: the trace's region under the non-zero rule (`booleans`' union, the exact engine), its outer ring — a
// crossing resolved, the pinched-off loop dropped — with every pin on it and its near points thinned (`thinned`: the exact
// engine may leave sides shorter than the attraction distance); the caller simplifies it (the kernel's topology-preserving
// `simplify`) and checks it as any trace. A result that fails the caller's checks is reported `held: false`; a refusal of
// the engine that is not an empty region keeps its own code and text and refuses the stage. The re-offset is gone (C-0650:
// what it closed were loops the pull had tied); the later rungs (open chains anchored on a barrier, arterial diversion,
// posterns, the setback cut) are M1's and the raised-way rung M3a's (C-0085), so a trace the rung does not repair is refused.
import { booleans, err, type KernelResult, type LatticePoint, type Ring } from '@plat/kernel';
import { area2, bandBreaches, bandLimit, ccw, crossesCore, d2, footOn, inside, lat, openRing, selfTouches, sideHolds, thereAndBack, TOUCH_CM } from './plane.js';
import type { XY } from './types.js';
import type { WetSides } from './wet.js';

/** What the detection found on a line: null when it is a lawful trace. */
export function defectOf(line: readonly XY[], core: readonly (readonly XY[])[]): 'self_touch' | 'core' | null {
  if (selfTouches(line)) return 'self_touch';
  if (crossesCore(line, core)) return 'core';
  return null;
}

/**
 * Does a rung's trace hold? Null when it is simple, encloses and does not cross the core, has no side over a barred ring
 * but a water gate's course over its water (`wet`, when given; N-54 (1)) and every side is proved to keep the band of
 * the boundary `ring` (§4.2 S3 (9)'s 40 m; `bandBreaches`, C-0232 (2)) or of one of the stretches of bank that stand for
 * it (`shores`, C-0700); else what fails, in that order (C-0226 (6)).
 */
export function rungVerdict(cand: readonly XY[], ring: readonly XY[], bandCm: number, core: readonly (readonly XY[])[], wet?: WetSides, shores: readonly (readonly XY[])[] = []): 'self_touch' | 'core' | 'water' | 'band' | null {
  const d = defectOf(cand, core);
  if (d !== null) return d;
  if (wet !== undefined && wet.firstOver(cand) >= 0) return 'water';
  const limit = bandLimit(bandCm);
  const banks = shores.map(thereAndBack);
  return bandBreaches(cand, ring, limit).some((i) => !banks.some((b) => sideHolds(cand[i], cand[i + 1 === cand.length ? 0 : i + 1], b, limit))) ? 'band' : null;
}

/** The ring of `rings` that stands for the trace: the counter-clockwise one holding the core's first point, else the largest. */
export function outerOf(rings: readonly Ring[], core: readonly (readonly XY[])[]): LatticePoint[] | null {
  const outers = rings.filter((r) => area2(r) > 0);
  if (outers.length === 0) return null;
  const probe = core.length > 0 && core[0].length > 0 ? core[0][0] : null;
  if (probe !== null) {
    const holding = outers.filter((r) => inside(r, probe));
    if (holding.length > 0) return openRing(holding[0]) as LatticePoint[];
  }
  let best = outers[0];
  for (const r of outers) if (area2(r) > area2(best)) best = r;
  return openRing(best) as LatticePoint[];
}

/**
 * Each pin put back on the ring as a vertex: a pin already a vertex stays; one within the attraction distance of a side
 * is inserted there; null when a pin lies off the ring (the rung lost it).
 */
export function placePins(ring: readonly LatticePoint[], pins: readonly LatticePoint[]): LatticePoint[] | null {
  let cur: LatticePoint[] = [...ring];
  for (const p of pins) {
    if (cur.some((q) => q.x === p.x && q.y === p.y)) continue;
    let best = Infinity;
    let at = -1;
    for (let i = 0; i < cur.length; i += 1) {
      const f = footOn(p, cur[i], cur[i + 1 === cur.length ? 0 : i + 1]);
      if (f.d2 < best) {
        best = f.d2;
        at = i;
      }
    }
    if (at < 0 || best > TOUCH_CM * TOUCH_CM) return null;
    // A neighbour within the attraction distance of the pin gives way to it.
    const next = [...cur.slice(0, at + 1), p, ...cur.slice(at + 1)];
    const k = at + 1;
    cur = next.filter((q, i) => i === k || d2(q, p) > TOUCH_CM * TOUCH_CM || pins.some((r) => r.x === q.x && r.y === q.y));
  }
  return cur;
}

/**
 * The ring with each point nearer than the attraction distance to the one kept before it dropped, never a pin; where a pin
 * follows such a point the point gives way to it, and round the seam the same.
 */
export function thinned(ring: readonly LatticePoint[], pins: readonly LatticePoint[]): LatticePoint[] {
  const t2 = TOUCH_CM * TOUCH_CM;
  const isPin = (p: XY): boolean => pins.some((r) => r.x === p.x && r.y === p.y);
  const out: LatticePoint[] = [];
  for (const p of ring) {
    const last = out[out.length - 1];
    if (last !== undefined && d2(last, p) < t2) {
      if (!isPin(p)) continue;
      if (!isPin(last)) out.pop();
    }
    out.push(p);
  }
  while (out.length > 3 && d2(out[out.length - 1], out[0]) < t2) {
    if (!isPin(out[out.length - 1])) out.pop();
    else if (!isPin(out[0])) out.shift();
    else break;
  }
  return out;
}

/**
 * The union-simplify rung's union: the line's region under the non-zero rule, its outer ring with the pins put back and
 * its near points thinned. Refused E_DEGENERATE `empty` where nothing is left, `fixed` where a pin is lost; any other
 * refusal is the engine's own (C-0650).
 */
export function unionOuter(line: readonly LatticePoint[], pins: readonly LatticePoint[], core: readonly (readonly XY[])[]): KernelResult<LatticePoint[]> {
  const region = booleans('union', [ccw(line)], [], 'nonzero', { by: 'exact' });
  if (!region.ok) return err(region.code, region.detail);
  const outer = outerOf(region.value, core);
  if (outer === null) return { ok: false, code: 'E_DEGENERATE', detail: 'empty' };
  const placed = placePins(outer, pins);
  if (placed === null) return { ok: false, code: 'E_DEGENERATE', detail: 'fixed' };
  return { ok: true, value: thinned(placed, pins), warnings: [] };
}
