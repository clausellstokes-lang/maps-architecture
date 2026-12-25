// What follows a refused spine (§4.6 *The deep-interior rule*; queue rows Q119 and Q270; M0-b-03, hardening round S11): the
// lines a deep block's back lane or through alley is tried on, before the first try and after each refusal; the interior
// the block ends with where none stands; and a test of a try's landings before the cut. The ladder asks one function for all
// three and does not know which answer it has.
//
//   `todaysSpines`   one line through the pole of the block (its largest circle's centre); where that line ran onto a hole, the
//                    two lines beside the hole; then a court (bentCutFabric.ts `makeBlock`).
//   `fallingSpines`  the ruled form, dark until the switch. (1) An alley is tried across the block through the centre of its
//                    smallest box, where that point lies inside the kerb, and then on today's line. (2) A back lane whose last
//                    try is refused because a half would be too narrow (`width`, never `floor`, which is found after a cut)
//                    is tried as an alley on those lines, once, where the quarter's band allows it; the block then records
//                    `through_alley`. (3) At the end the block keeps rear plots. (4) No spine lands beside the end of a street
//                    wider than the one it lands on (`besideWiderEnd`).
//
// No line draws anything. THE BAND'S FLAG (`laneFallsToAlley`) is handed in: its cell and its reading are not here.
import { LATTICE, obb } from '@plat/kernel';
import type { Block } from '@plat/model';
import { interiorSpine } from '../deepInterior.js';
import type { Candidate } from '../ladder.js';
import type { KerbFace } from '../planner.js';
import { insideFace, type XY } from '../sides.js';
import { insidePart, type Rings } from './edge.js';

/** The two treatments that ask for a spine. */
export type SpineKind = 'back_lane' | 'through_alley';

/** A line to try: a point of it, its unit direction, and what the block becomes if it stands. */
export interface SpineLine {
  readonly origin: XY;
  readonly dir: XY;
  readonly as: SpineKind;
}

/** A deep block that asks for a spine: the part of the road edge it is, its circle's centre, what it drew. */
export interface SpineBlock {
  readonly rings: Rings;
  readonly centre: XY;
  readonly drawn: SpineKind;
  /** Half the width (cm) a spine of a kind is planned at. */
  readonly halfWidthCm: (kind: SpineKind) => number;
  /** Does a back lane too wide for the block fall to an alley in this quarter's band (`interior.laneFallsToAlley`)? */
  readonly laneFallsToAlley: boolean;
}

/** A refused try: which it was (from 0), on which line, why, and how many are still to come. */
export interface SpineRefusal {
  readonly at: number;
  readonly line: SpineLine;
  readonly why: string;
  readonly left: number;
}

/** The answer for one block. */
export interface SpineAnswer {
  /** The lines to try, before the first (`null`) or after a refusal; they follow those still to come. */
  readonly next: (refused: SpineRefusal | null) => readonly SpineLine[];
  /** The interior of a block no spine stood in. */
  readonly refused: Extract<Block['interior'], 'court' | 'rear_plots'>;
  /** May a judged try land where it does, on the face as the ladder reads it? Asked before the cut; refused as `landing`. */
  readonly lands: (face: KerbFace, cand: Candidate, halfWidthCm: number) => boolean;
}

/** The one function the ladder asks. */
export type SpineRule = (block: SpineBlock) => SpineAnswer;

/** Today's line of a kind through the circle's centre, if the block has a box. */
function throughCircle(block: SpineBlock, as: SpineKind): SpineLine[] {
  const line = interiorSpine(block.rings[0], block.centre, as);
  return line === null ? [] : [{ ...line, as }];
}

/** The lines on both sides of the holes a line ran onto, clear of them by the spine's half-width and two attractions. */
function besideHoles(block: SpineBlock, line: SpineLine): SpineLine[] {
  return offsetsPastHoles(block.rings, line, block.halfWidthCm(line.as) + 2 * LATTICE.attractCm).map((o) => ({ ...line, origin: o }));
}

/** Today's answer (the module comment). */
export const todaysSpines: SpineRule = (block) => ({
  next: (refused) => (refused === null ? throughCircle(block, block.drawn) : refused.at === 0 && refused.why === 'slit' ? besideHoles(block, refused.line) : []),
  refused: 'court',
  lands: () => true,
});

/** The ruled answer (the module comment, (1) to (4)). */
export const fallingSpines: SpineRule = (block) => {
  const alleys = (): SpineLine[] => {
    const box = obb(block.rings[0]);
    const today = throughCircle(block, 'through_alley');
    if (!box.ok || !insideFace([block.rings[0]], box.value.centre)) return today;
    return [...today.map((l) => ({ ...l, origin: box.value.centre })), ...today];
  };
  let exchanged = false;
  return {
    next: (refused) => {
      if (refused === null) return block.drawn === 'back_lane' ? throughCircle(block, 'back_lane') : alleys();
      // Past a hole as today, beside the line through the circle's centre alone: the box's line has that one after it.
      if (refused.why === 'slit') return refused.line.origin === block.centre ? besideHoles(block, refused.line) : [];
      if (refused.line.as !== 'back_lane' || exchanged || refused.left > 0 || refused.why !== 'width' || !block.laneFallsToAlley) return [];
      exchanged = true;
      return alleys();
    },
    refused: 'rear_plots',
    lands: (face, cand, halfWidthCm) => !besideWiderEnd(face, cand, halfWidthCm),
  };
};

/**
 * Does an end of a spine land beside the end of a street wider than the one it lands on: one of the face's streets, wider
 * than the street landed on, whose own end is nearer the landing than the two half-widths together? Such a street reaches
 * across the corner with its end; once the cut is made, one half has no edge of it, is read without that end, and grows.
 */
export function besideWiderEnd(face: KerbFace, cand: Candidate, halfWidthCm: number): boolean {
  const spines = face.spines ?? [];
  return [cand.chain[0], cand.chain[cand.chain.length - 1]].some((at, e) => {
    const end = cand.ends[e];
    const on = end.kind === 'spine' && end.index >= 0 ? spines[end.index].halfWidthCm : 0;
    return spines.some((s) => {
      const [first, last] = [s.points[0], s.points[s.points.length - 1]];
      if (!(s.halfWidthCm > on) || (first.x === last.x && first.y === last.y)) return false;
      const reach = s.halfWidthCm + halfWidthCm;
      return [first, last].some((q) => (q.x - at.x) * (q.x - at.x) + (q.y - at.y) * (q.y - at.y) <= reach * reach);
    });
  });
}

/**
 * bentCutFabric.ts `offsetSpines`: the points beside a line at which a parallel one passes the holes it ran onto (the holes
 * whose bands, `clearCm` wider, meet the line's, merged), the nearer side first, each inside the part.
 */
export function offsetsPastHoles(rings: Rings, line: { readonly origin: XY; readonly dir: XY }, clearCm: number): XY[] {
  const n = { x: -line.dir.y, y: line.dir.x };
  const spans = rings.slice(1).flatMap((ring): [number, number][] => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const q of ring) {
      const s = (q.x - line.origin.x) * n.x + (q.y - line.origin.y) * n.y;
      if (s < lo) lo = s;
      if (s > hi) hi = s;
    }
    return lo <= hi ? [[lo - clearCm, hi + clearCm]] : [];
  });
  let lo = 0;
  let hi = 0;
  let found = false;
  for (let grown = true; grown; ) {
    grown = false;
    for (const [a, b] of spans) {
      if (!(a <= hi && b >= lo) || (found && a >= lo && b <= hi)) continue;
      if (a < lo) lo = a;
      if (b > hi) hi = b;
      found = true;
      grown = true;
    }
  }
  if (!found) return [];
  const beside = (Math.abs(hi) <= Math.abs(lo) ? [hi, lo] : [lo, hi]).map((s) => ({ x: line.origin.x + n.x * s, y: line.origin.y + n.y * s }));
  return beside.filter((q) => insidePart(rings, q));
}
