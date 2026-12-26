// The main plaza (§4.2 S3 (2), MFP-3; M0-c-01): "a compact 4–6-vertex polygon at the nucleus aligned to the contours,
// compactness ≥ 0.8, whose vertices are the attach points arterials end at", in the rung's area band (TOWN 0.25–0.45 ha,
// CITY 0.35–0.6, METROPOLIS 0.45–0.8). No quadrilateral reaches 4π·A ÷ P² ≥ 0.8 (the square's π ÷ 4 ≈ 0.785 is the
// most), so the plaza draws 5 or 6 vertices (C-0201 (3)). The draws come from the `reserve.plaza` stream in a fixed
// order: the vertex count, the area, the phase (when no contour bearing aligns it), then per vertex an angle and a
// radius jitter; the polygon is scaled about the nucleus to the drawn area and snapped (§3.2 (7)).
import { dmath, type LatticePoint, type Stream } from '@plat/kernel';
import type { BaseRung } from '@plat/tables';
import { segD2 } from '../enceinte/plane.js';
import { area2Of, compactnessOf, HA_CM2, insideRing, latticeAt, PI, quot, type XY } from './geom.js';
import { boxOf } from './lattice.js';
import type { Plaza, WaterPlan } from './types.js';

/**
 * §4.2 S3 (2)'s plaza area bands (ha) by rung — design values held here until M1's reservation rows (the tables'
 * files are M0-s-02's; C-0201 (3)).
 */
export const PLAZA_AREA_BAND_HA: Readonly<Record<BaseRung, readonly [number, number]>> = Object.freeze({
  TOWN: Object.freeze([0.25, 0.45] as const),
  CITY: Object.freeze([0.35, 0.6] as const),
  METROPOLIS: Object.freeze([0.45, 0.8] as const),
});

/** §4.2 S3 (2)'s compactness floor of the main plaza (4π·A ÷ P²). */
export const PLAZA_COMPACTNESS_MIN = 0.8;

/** The vertex counts the plaza draws among (C-0201 (3): the design's 4–6 less the quadrilateral). */
export const PLAZA_VERTICES: readonly [number, number] = Object.freeze([5, 6] as const);

/** The per-vertex jitter: ± 3° of angle and ± 5 % of radius (an own pick, C-0201 (3); compactness stays ≥ 0.83). */
const ANGLE_JITTER = (3 * PI) / 180;
const RADIUS_JITTER = 0.05;

/** The plaza's options: the rung's band and a contour bearing to align a side with (§4.2 S3 (2)). */
export interface PlazaOptions {
  rung?: BaseRung;
  /** The contour direction at the nucleus (cdeg, compass); absent on flat ground: the phase is drawn. */
  contourBearingCdeg?: number;
}

/**
 * The main plaza at `centre` (§4.2 S3 (2)): 5 or 6 vertices, its area drawn inside the rung's band, compactness
 * ≥ 0.8, counter-clockwise; its vertices are the attach points. Reads `stream` (the `reserve.plaza` concern).
 */
export function plaza(centre: LatticePoint, stream: Stream, opts: PlazaOptions = {}): Plaza {
  const band = PLAZA_AREA_BAND_HA[opts.rung ?? 'CITY'];
  const n = stream.int(PLAZA_VERTICES[0], PLAZA_VERTICES[1]);
  // The area inside the band, kept 1 % of the band off each end so the snap's sub-centimetre moves stay inside.
  const areaHa = band[0] + (band[1] - band[0]) * (0.01 + 0.98 * stream.float01());
  let phase: number;
  if (opts.contourBearingCdeg === undefined) {
    phase = 2 * PI * stream.float01();
  } else {
    // A side along the contour: the first side's direction is the bearing; side k runs from vertex k to k + 1, so the
    // first vertex sits at the bearing's angle − 90° − 180°/n from the centre (polar, counter-clockwise from +x).
    const th = (9_000 - opts.contourBearingCdeg) * (PI / 18_000);
    phase = th - PI / 2 - quot(PI, n, 'count', 'plaza phase');
  }
  const raw: XY[] = [];
  for (let k = 0; k < n; k += 1) {
    const a = phase + quot(2 * PI * k, n, 'count', 'plaza angle') + ANGLE_JITTER * (2 * stream.float01() - 1);
    const r = 1 + RADIUS_JITTER * (2 * stream.float01() - 1);
    raw.push({ x: r * dmath.cos(a), y: r * dmath.sin(a) });
  }
  const unit = Math.abs(area2Of(raw)) * 0.5;
  const scale = Math.sqrt(quot(areaHa * HA_CM2, unit, 'count', 'plaza scale'));
  const ring = raw.map((p) => latticeAt(centre.x + p.x * scale, centre.y + p.y * scale));
  return { ring, areaCm2: Math.abs(area2Of(ring)) * 0.5, compactness: compactnessOf(ring), vertices: n };
}

/** How far (cm) the square is looked for about the nucleus, and the step of the places tried. */
const DRY_REACH_CM = 30_000;
const DRY_STEP_CM = 100;

/** The side of a ring after its corner `i`. */
const sideOf = <T>(ring: readonly T[], i: number): readonly [T, T] => [ring[i], ring[i + 1 === ring.length ? 0 : i + 1]];

/** A side of a water face, with the distance (cm) a square keeps from it. */
interface Shore {
  readonly a: XY;
  readonly b: XY;
  readonly cm: number;
}

/** Does `ring` keep its distance from every side of `shores`, and neither hold a face nor stand in one? `shores` may leave out sides too far to matter. */
function standsDry(ring: readonly XY[], faces: readonly (readonly XY[])[], shores: readonly Shore[], cmOf: (s: Shore) => number): boolean {
  for (const s of shores) for (let k = 0; k < ring.length; k += 1) if (segD2(...sideOf(ring, k), s.a, s.b) < cmOf(s) * cmOf(s)) return false;
  return faces.every((face) => !insideRing(face, ring[0], true) && !insideRing(ring, face[0], true));
}

/**
 * The square on dry ground (Q380): as drawn where it stands `clearCm` or more from every water face (one number a face); else moved whole,
 * its shape and size kept, to the nearest place by whole metres within 300 m that does and is `deckCm` or more from every bridge site (of
 * two as near the one farther south, then west). Where there is none, the nearest that keeps from the water alone; where none does, the
 * nearest on dry ground; else as drawn.
 */
export function onDryGround(drawn: Plaza, water: WaterPlan, frame: readonly LatticePoint[], clearCm: readonly number[], deckCm: number): Plaza {
  const { faces, decks } = water;
  const shores: Shore[] = faces.flatMap((ring, f) => ring.map((_, i) => ({ a: sideOf(ring, i)[0], b: sideOf(ring, i)[1], cm: clearCm[f] })));
  const asked = (s: Shore): number => s.cm;
  if (standsDry(drawn.ring, faces, shores, asked)) return drawn;
  const [x0, y0, x1, y1] = boxOf(drawn.ring);
  // The sides no place tried can come too near to are left out once: a river has thousands.
  const near = shores.filter((s) => {
    const cm = DRY_REACH_CM + s.cm;
    return Math.max(s.a.x, s.b.x) > x0 - cm && Math.min(s.a.x, s.b.x) < x1 + cm && Math.max(s.a.y, s.b.y) > y0 - cm && Math.min(s.a.y, s.b.y) < y1 + cm;
  });
  const offDecks = (ring: readonly XY[]): boolean => decks.every((d) => ring.every((_, k) => segD2(...sideOf(ring, k), d.a, d.b) >= deckCm * deckCm));
  const steps = Math.floor(DRY_REACH_CM / DRY_STEP_CM);
  const places: { x: number; y: number; d2: number }[] = [];
  for (let y = -steps; y <= steps; y += 1) for (let x = -steps; x <= steps; x += 1) if (x * x + y * y <= steps * steps) places.push({ x, y, d2: x * x + y * y });
  places.sort((a, b) => a.d2 - b.d2 || a.y - b.y || a.x - b.x);
  let clear: LatticePoint[] | null = null;
  let dry: LatticePoint[] | null = null;
  for (const { x, y } of places) {
    const ring = drawn.ring.map((p) => latticeAt(p.x + x * DRY_STEP_CM, p.y + y * DRY_STEP_CM));
    if (!ring.every((p) => insideRing(frame, p))) continue;
    if (standsDry(ring, faces, near, asked)) {
      if (offDecks(ring)) return { ...drawn, ring };
      clear ??= ring;
    } else if (clear === null && dry === null && standsDry(ring, faces, near, () => 1)) dry = ring;
  }
  const kept = clear ?? dry;
  return kept === null ? drawn : { ...drawn, ring: kept };
}
