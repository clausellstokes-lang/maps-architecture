// M0-a-09's hardening round S24, LINE 2 (lane build/M0-a-09-fix-s24; J824, J827, J848): the necks of a region closed as
// the insertion closes them (arr/necks.ts `closeNecks`; the rules are numbered in its module comment).
//
// HAND RINGS, each with its result written out: necks of 25, 26 and 27 cm; a foot inside a stretch, at a stretch's end and
// at an exact half of either sign; two necks where cutting the wider first gives other rings; a tie; a slot of 20 cm
// OUTSIDE the ring; a needle beyond a neck; a room of 3.4 m² beyond one; crumbs, by size and by thinness, and the sizes
// next to them; a crumb with a hole; a passage to a hole; and the slivers that are not free (rule (3)'s second half: a
// vertex of the ring in it, a hole in it, a hole on the cut itself; the foot at the stretch's end with the ring bending away
// there, so that the sliver turns right); a foot rounded off its stretch onto another ring's ground; vertices near a stretch
// across the OUTSIDE. Every hand result goes through a second time as itself.
// RANDOM REGIONS (max(100, PLAT_FUZZ_RUNS ÷ 4) of them): boxes less the buffers of random spines, by exactRegionOfRecord,
// many with near contacts. On each: the result is the RULES' LETTER (`letter` below, written from the rules with exact
// fractions and nothing else — no look at what stands in a sliver) wherever the letter's own result is a region at all;
// no two edges of the result cross, every hole of it lies in an outer ring, and a second pass gives the same object back.
// The letter has rule (3)'s sliver at a stretch's end as the rule has it: given up where it turns left, else not.
// RANDOM GAPS (as many): two rooms joined through a gap between two corners, the walls bending there as they like, so that
// the foot is a stretch's end and the sliver turns either way; the same is asked, and that both turns are met.
// Mutants: checks/M0-a-09-notes.md, 'Hardening round S24'.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { exactRegionOfRecord, type RegionSpine } from '../../../src/arr/exactPlain.js';
import { closeNecks, type NecksClosed } from '../../../src/arr/necks.js';
import { canonicalRing, compareRings, type Ring } from '../../../src/arr/winding.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { simpleRing } from './simple.js';
import { P } from './support.js';

const RUNS = fc.readConfigureGlobal().numRuns ?? 10_000;
const REGIONS = Math.max(100, Math.ceil(RUNS / 4));
const HARD = 3_600_000;

type XY = readonly [number, number];
const ring = (...pts: XY[]): Ring => pts.map(([x, y]) => P(x, y));
/** Rings as [x, y] lists. */
const plain = (rs: readonly Ring[]): number[][][] => rs.map((r) => r.map((q) => [q.x, q.y]));

/** closeNecks on the rings: its result written out, its counts, and itself when it goes through again. */
function closes(input: readonly Ring[], want: { rings: XY[][]; closed: number; dropped: number; towardsHole?: number }): void {
  const given = JSON.stringify(input);
  const r = closeNecks(input);
  expect(plain(r.rings)).toEqual(want.rings);
  expect({ closed: r.closed, dropped: r.dropped, towardsHole: r.towardsHole }).toEqual({ closed: want.closed, dropped: want.dropped, towardsHole: want.towardsHole ?? 0 });
  expect(JSON.stringify(input), 'the input is not written to').toBe(given);
  again(r);
}

/** Nothing cut, nothing dropped: the input itself. */
function stays(input: readonly Ring[], towardsHole = 0): void {
  const r = closeNecks(input);
  expect(r).toEqual({ rings: input, closed: 0, dropped: 0, towardsHole });
  expect(r.rings, 'the input itself').toBe(input);
}

function again(r: NecksClosed): void {
  const twice = closeNecks(r.rings);
  expect(twice.rings, 'a second time through').toBe(r.rings);
  expect(twice).toMatchObject({ closed: 0, dropped: 0, towardsHole: r.towardsHole });
}

/** Two rooms over the side y = 0, the tip of a notch w above it at x = 1500. */
const notch = (w: number): Ring => ring([0, 0], [3000, 0], [3000, 1000], [1600, 1000], [1500, w], [1400, 1000], [0, 1000]);
const notchCut = (w: number): XY[][] => [[[0, 0], [1500, 0], [1500, w], [1400, 1000], [0, 1000]], [[3000, 0], [3000, 1000], [1600, 1000], [1500, w]]];

describe('LINE 2: hand rings', () => {
  it('necks of 25 and 26 cm are cut, one of 27 cm is not; the foot stands inside the stretch', () => {
    closes([notch(25)], { rings: notchCut(25), closed: 1, dropped: 0 });
    closes([notch(26)], { rings: notchCut(26), closed: 1, dropped: 0 });
    stays([notch(27)]);
    // across a slanted stretch, 5 : 12 : 13: the tip (10, 24) off its foot stands exactly 26 cm away; a centimetre up, not
    const slant = (y: number): Ring => ring([0, 0], [2400, 1000], [2400, 2000], [1300, 2000], [1190, y], [1100, 2000], [0, 2000]);
    closes([slant(524)], { rings: [[[0, 0], [1200, 500], [1190, 524], [1100, 2000], [0, 2000]], [[1190, 524], [2400, 1000], [2400, 2000], [1300, 2000]]], closed: 1, dropped: 0 });
    stays([slant(525)]);
  });

  it('a foot at a stretch’s end: tip to tip, the end belongs to part one alone', () => {
    closes([ring([0, -500], [1500, 0], [3000, -500], [3000, 1000], [1600, 1000], [1500, 20], [1400, 1000], [0, 1000])], {
      rings: [[[0, -500], [1500, 0], [1400, 1000], [0, 1000]], [[3000, -500], [3000, 1000], [1600, 1000], [1500, 20], [1500, 0]]],
      closed: 1,
      dropped: 0,
    });
  });

  it('a foot at an exact half goes away from zero, on either side of the origin', () => {
    // the stretch is the diagonal; the tip's foot stands at (±1500.5, ±1500.5)
    const r = [[0, 0], [3000, 3000], [2000, 4000], [600, 2600], [1490, 1511], [400, 2400], [-1000, 1000]] as const;
    closes([ring(...r)], { rings: [[[0, 0], [1501, 1501], [1490, 1511], [400, 2400], [-1000, 1000]], [[1490, 1511], [3000, 3000], [2000, 4000], [600, 2600]]], closed: 1, dropped: 0 });
    closes([canonicalRing(ring(...r.map(([x, y]): XY => [0 - x, 0 - y])))], {
      rings: [[[-2000, -4000], [-600, -2600], [-1490, -1511], [-3000, -3000]], [[-400, -2400], [1000, -1000], [0, 0], [-1501, -1501], [-1490, -1511]]],
      closed: 1,
      dropped: 0,
    });
  });

  /** Two tips 20 cm apart over the side, the pocket between them too narrow to be a part of its own. */
  const tips = (right: number, left: number): Ring => ring([0, 0], [3000, 0], [3000, 1000], [1600, 1000], [1520, right], [1510, 500], [1500, left], [1400, 1000], [0, 1000]);

  it('two necks: the narrower first, though the wider comes first round the ring (cut there first, the pocket falls to the other room)', () => {
    closes([tips(20, 10)], {
      rings: [[[0, 0], [1500, 0], [1500, 10], [1400, 1000], [0, 1000]], [[3000, 0], [3000, 1000], [1600, 1000], [1520, 20], [1510, 500], [1500, 10]]],
      closed: 1,
      dropped: 0,
    });
  });

  it('a tie: the lowest vertex from the canonical start, wherever the given ring starts', () => {
    const want = { rings: [[[0, 0], [1520, 0], [1520, 10], [1510, 500], [1500, 10], [1400, 1000], [0, 1000]], [[3000, 0], [3000, 1000], [1600, 1000], [1520, 10]]] as XY[][], closed: 1, dropped: 0 };
    const r = tips(10, 10);
    for (let s = 0; s < r.length; s += 1) closes([[...r.slice(s), ...r.slice(0, s)]], want);
  });

  it('a slot of 20 cm OUTSIDE the ring is left alone', () => {
    stays([ring([0, 0], [1020, 0], [1020, 1000], [520, 1000], [520, 100], [500, 100], [500, 1000], [0, 1000])]);
  });

  it('a ring of five vertices is not searched (rule (1)), one of six is', () => {
    stays([ring([0, 0], [3000, 0], [3000, 1000], [1500, 20], [0, 1000])]);
    closes([ring([0, 0], [3000, 0], [3000, 1000], [1500, 20], [100, 1000], [0, 1000])], { rings: [[[0, 0], [1500, 0], [1500, 20], [100, 1000], [0, 1000]], [[3000, 0], [3000, 1000], [1500, 20]]], closed: 1, dropped: 0 });
  });

  it('a needle beyond a neck: the neck stays open', () => {
    stays([ring([0, 0], [1000, 0], [1000, 490], [1800, 500], [1000, 510], [1000, 1000], [0, 1000])]);
  });

  it('a room of 3.4 m² beyond a neck is kept; the ring runs straight on past the foot, which is a corner of both parts', () => {
    closes([ring([0, 0], [1000, 0], [1000, 440], [1010, 440], [1010, 400], [1350, 400], [1350, 500], [1010, 500], [1010, 460], [1000, 460], [1000, 1000], [0, 1000])], {
      rings: [
        [[0, 0], [1000, 0], [1000, 440], [1000, 460], [1000, 1000], [0, 1000]],
        [[1010, 400], [1350, 400], [1350, 500], [1010, 500], [1010, 460], [1000, 460], [1000, 440], [1010, 440]],
      ],
      closed: 1,
      dropped: 0,
    });
  });

  it('crumbs: at most 2 704 cm² whatever the form, or under 2 m² and thin; the sizes next to them stay', () => {
    const box = (x: number, w: number, h: number): Ring => ring([x, 0], [x + w, 0], [x + w, h], [x, h]);
    const spike = (x: number, h: number): Ring => ring([x, 0], [x + 25, 0], [x, h]);
    closes([box(0, 52, 52), box(100, 53, 52)], { rings: [[[100, 0], [153, 0], [153, 52], [100, 52]]], closed: 0, dropped: 1 });
    // 25 cm at its foot and 7 m long: twice the area 17 500 ≤ 26 · 700; a strip as wide all along: 35 000 > 26 · 700
    closes([spike(0, 700), box(100, 25, 700)], { rings: [[[100, 0], [125, 0], [125, 700], [100, 700]]], closed: 0, dropped: 1 });
    // as thin, of 2 m² and more: no crumb
    closes([spike(0, 1599), spike(100, 1600)], { rings: [[[100, 0], [125, 0], [100, 1600]]], closed: 0, dropped: 1 });
    closes([box(0, 40, 40)], { rings: [], closed: 0, dropped: 1 });
  });

  it('a crumb’s hole goes with it, the hole of a ring round both stays', () => {
    const room = ring([0, 0], [1000, 0], [1000, 1000], [0, 1000]);
    const hole = ring([400, 400], [400, 600], [600, 600], [600, 400]);
    const crumb = ring([480, 480], [530, 480], [530, 530], [480, 530]);
    const inCrumb = ring([500, 500], [500, 510], [510, 510], [510, 500]);
    const want = { rings: plain([room, hole]) as unknown as XY[][], closed: 0, dropped: 1 };
    closes([room, hole, crumb, inCrumb], want);
    closes([crumb, room, inCrumb, hole], want);
  });

  it('a neck towards a hole is counted, not closed: 26 cm yes, 27 cm no', () => {
    const room = ring([0, 0], [1000, 0], [1000, 1000], [0, 1000]);
    const hole = (y: number): Ring => ring([500, y], [400, y + 200], [600, y + 200]);
    stays([room, hole(26)], 1);
    stays([room, hole(27)], 0);
    // the hole's side, the outer ring's tip
    stays([ring([0, 0], [500, 300], [1000, 0], [1000, 1000], [0, 1000]), ring([400, 320], [400, 500], [600, 500], [600, 320])], 1);
    // two holes near one another, and an outer ring near the hole it stands in: no pair of an outer ring and a hole of it
    stays([room, hole(300), ring([620, 300], [620, 500], [800, 500])], 0);
    stays([room, ring([300, 300], [300, 600], [600, 600], [600, 300]), ring([320, 320], [450, 320], [450, 450], [320, 450])], 0);
  });

  it('a sliver that is not free: a vertex of the ring stands under the new edge — the foot belongs to both parts', () => {
    // beyond the tip a room and a tail along the side: the tail's vertex (2200, 4) stands under the edge (1500, 20) – (2600, 0)
    closes([ring([0, 0], [2600, 0], [2200, 4], [2000, 600], [1800, 600], [1500, 20], [1400, 1000], [0, 1000])], {
      rings: [
        [[0, 0], [1500, 0], [1500, 20], [1400, 1000], [0, 1000]],
        [[1500, 0], [2600, 0], [2200, 4], [2000, 600], [1800, 600], [1500, 20]],
      ],
      closed: 1,
      dropped: 0,
    });
  });

  it('a sliver that is not free: a hole stands in it — the foot belongs to both parts, and the hole to one', () => {
    closes([notch(20), ring([1600, 8], [1620, 12], [1640, 8])], {
      rings: [
        [[0, 0], [1500, 0], [1500, 20], [1400, 1000], [0, 1000]],
        [[1500, 0], [3000, 0], [3000, 1000], [1600, 1000], [1500, 20]],
        [[1600, 8], [1620, 12], [1640, 8]],
      ],
      closed: 1,
      dropped: 0,
      towardsHole: 1,
    });
  });

  it('a hole on the cut itself: no neck, the passage to the hole counted', () => {
    stays([notch(20), ring([1490, 8], [1500, 12], [1510, 8])], 1);
  });

  it('a sliver that turns right: the foot is the stretch’s end and the ring bends away there — the foot belongs to both parts', () => {
    // a room and a hall through a gap of 10 cm in a wall that bends by 1.4° at the gap: given up, the hall's new edge
    // (0, 10) – (−50, −2000) would cross the room's side (−100, −200) – (0, 0)
    const h: XY[] = [[0, 10], [-100, 200], [-300, 0], [-100, -200], [0, 0], [-50, -2000], [2000, -2000], [2000, 2000], [0, 2000]];
    const want: XY[][] = [[[-50, -2000], [2000, -2000], [2000, 2000], [0, 2000], [0, 10], [0, 0]], [[-100, -200], [0, 0], [0, 10], [-100, 200], [-300, 0]]];
    expect(simpleRing(ring(...h))).toBe(true);
    for (let s = 0; s < h.length; s += 1) closes([ring(...h.slice(s), ...h.slice(0, s))], { rings: want, closed: 1, dropped: 0 });
    // turned by 180°
    closes([canonicalRing(ring(...h.map(([x, y]): XY => [0 - x, 0 - y])))], {
      rings: [[[-2000, -2000], [0, -2000], [0, -10], [0, 0], [50, 2000], [-2000, 2000]], [[100, -200], [300, 0], [100, 200], [0, 0], [0, -10]]],
      closed: 1,
      dropped: 0,
    });
  });

  it('a sliver that turns right and holds the whole of part one: no edge crosses the new one, the foot belongs to both parts all the same', () => {
    // a closet 300 long in the wall, its mouth 20 wide: the new edge (0, 20) – (−3000, 10) would pass over it
    closes([ring([0, 0], [-3000, 10], [-3000, -3000], [3000, -3000], [3000, 3000], [-100, 3000], [0, 20], [-300, 18], [-300, 2])], {
      rings: [[[-3000, -3000], [3000, -3000], [3000, 3000], [-100, 3000], [0, 20], [0, 0], [-3000, 10]], [[0, 0], [0, 20], [-300, 18], [-300, 2]]],
      closed: 1,
      dropped: 0,
    });
  });

  it('a foot rounded off its stretch past the next side of its own ring is not taken: another pair is', () => {
    // (−7, −3) has its foot on (7, 4) – (−133, 260) at (6.6, 4.8), rounded (7, 5): on the other side of (5, 150) – (7, 4)
    closes([ring([51, -141], [5, 150], [7, 4], [-133, 260], [-196, 313], [-7, -3], [-75, -130])], {
      rings: [[[51, -141], [5, 150], [7, 4], [-75, -130]], [[-7, -3], [7, 4], [-133, 260], [-196, 313]]],
      closed: 1,
      dropped: 0,
    });
  });

  it('a foot rounded off its stretch onto a neighbour’s ground is not taken: another pair is, or the neck stays open', () => {
    // cut first at (9, 2) and (23, −9); then (−9, −2) has its foot on (9, 2) – (−34, 146) at (8.6, 3.3), rounded (9, 3): on the
    // other side of (8, 150) – (9, 2), a side of the first part. The neck is closed from (9, 2) instead
    closes([ring([-90, -155], [153, 158], [8, 150], [9, 2], [-34, 146], [-190, 522], [-9, -2])], {
      rings: [[[-90, -155], [23, -9], [9, 2], [-9, -2]], [[-9, -2], [-34, 146], [-190, 522]], [[9, 2], [153, 158], [8, 150]]],
      closed: 2,
      dropped: 0,
    });
    // the tip (192, 118) has its foot at (200.9, 100.3), rounded (201, 100), below the side (0, 0) – (601, 300) of a room outside
    const hall = ring([0, 0], [2003, 1000], [2003, 2500], [400, 2500], [192, 118], [0, 2500]);
    const cut: XY[][] = [[[0, 0], [201, 100], [192, 118], [0, 2500]], [[192, 118], [2003, 1000], [2003, 2500], [400, 2500]]];
    closes([hall], { rings: cut, closed: 1, dropped: 0 });
    const room = ring([0, 0], [1200, 0], [601, 300]);
    stays([room, hall]);
    stays([hall, room]);
    // a crumb there goes first, whichever ring comes first
    const crumb = ring([0, 0], [300, 140], [601, 300]);
    closes([hall, crumb], { rings: cut, closed: 1, dropped: 1 });
    closes([crumb, hall], { rings: cut, closed: 1, dropped: 1 });
    // where the part with that foot is a crumb itself, nothing of it is left on the room
    closes([room, ring([0, 0], [2003, 1000], [2003, 2500], [400, 2500], [73, 56], [0, 30])], {
      rings: [[[0, 0], [1200, 0], [601, 300]], [[73, 56], [2003, 1000], [2003, 2500], [400, 2500]]],
      closed: 1,
      dropped: 1,
    });
  });

  it('a stretch cut at a rounded foot is moved, too: a neighbour’s corner under either half of it, a hole’s over it', () => {
    // the corner (601, 300) stands 0.05 cm below (0, 0) – (2003, 1000) and above (201, 100) – (2003, 1000)
    const hall = ring([0, 0], [2003, 1000], [2003, 2500], [400, 2500], [192, 118], [0, 2500]);
    const below = ring([500, 0], [700, 0], [601, 300]);
    // that half is given up with the sliver, but where a hole stands in it
    closes([below, hall], { rings: [[[0, 0], [201, 100], [192, 118], [0, 2500]], [[500, 0], [700, 0], [601, 300]], [[192, 118], [2003, 1000], [2003, 2500], [400, 2500]]], closed: 1, dropped: 0 });
    stays([hall, ring([300, 156], [320, 168], [340, 174]), below], 1);
    // mirrored, it is the half part one keeps
    stays([ring([-700, 0], [-500, 0], [-601, 300]), ring([-2003, 1000], [0, 0], [0, 2500], [-192, 118], [-400, 2500], [-2003, 2500])]);
    // the hole's corner (1402, 700) stands 0.05 cm above the stretch and below (0, 0) – (1802, 900)
    const over = ring([0, 0], [2003, 1000], [2003, 2500], [1900, 2500], [1793, 918], [1700, 2500], [0, 2500]);
    closes([over], { rings: [[[0, 0], [1802, 900], [1793, 918], [1700, 2500], [0, 2500]], [[1793, 918], [2003, 1000], [2003, 2500], [1900, 2500]]], closed: 1, dropped: 0 });
    stays([over, ring([1402, 700], [1300, 900], [1500, 900])], 1);
  });

  it('a vertex across the OUTSIDE is no neck, however near (rule (2): strictly left of the stretch)', () => {
    // a slit of 0.7 cm along a slanted stretch, (501, 500) and (518, 482) on its right: cut there, the two rings would overlap
    stays([ring([-1000, 0], [0, 0], [1000, 1000], [501, 500], [518, 482], [3000, 482], [3000, 3000], [-1000, 3000])]);
    // on the stretch's own line, beyond its end
    stays([ring([-1000, 0], [0, 0], [1000, 1000], [300, 1700], [1000, 1001], [1018, 1018], [3000, 1018], [3000, 3000], [-1000, 3000])]);
    // on the stretch itself: a ring that touches itself is handed back as it is
    stays([notch(0)]);
  });
});

// ---- random regions ----------------------------------------------------------------------------------------------------

const A = 26;
const cross = (a: LatticePoint, b: LatticePoint, c: LatticePoint): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const twice = (r: Ring): number => r.reduce((s, q, i) => s + cross(r[0], q, r[(i + 1) % r.length]), 0);
const side = (r: Ring): number => Math.max(Math.max(...r.map((q) => q.x)) - Math.min(...r.map((q) => q.x)), Math.max(...r.map((q) => q.y)) - Math.min(...r.map((q) => q.y)));
const eq = (a: LatticePoint, b: LatticePoint): boolean => a.x === b.x && a.y === b.y;
/** c + d · t ÷ l rounded half away from zero, in BigInt. */
const rounded = (c: number, d: number, t: number, l: number): number => {
  const n = BigInt(c) * BigInt(l) + BigInt(d) * BigInt(t);
  const k = Number((2n * (n < 0n ? -n : n) + BigInt(l)) / (2n * BigInt(l)));
  return n < 0n ? 0 - k : k;
};

/**
 * The rules' letter: (1) – (8) with rule (3)'s first half alone and its word on a sliver at the stretch's end, in exact
 * fractions. `left` and `right`: the cuts with the foot at the stretch's end, by the turn of the sliver. `region`: no cut
 * made parts that cross or touch each other or another ring (a sliver that is not free; a foot rounded onto the next edge
 * of its ring or a neighbour's), and the result is a region.
 */
function letter(rings: readonly Ring[]): { rings: Ring[]; closed: number; dropped: number; left: number; right: number; region: boolean } {
  const out: Ring[] = rings.filter((r) => twice(r) <= 0);
  const todo = rings.filter((r) => twice(r) > 0);
  let closed = 0;
  let dropped = 0;
  let left = 0;
  let right = 0;
  let clean = true;
  const wide = (r: Ring): boolean => r.length >= 3 && twice(r) > 0 && twice(r) > A * side(r);
  while (todo.length > 0) {
    const r = canonicalRing(todo.pop() as Ring);
    const n = r.length;
    if (twice(r) <= 2 * 4 * A * A || (twice(r) < 2 * 20_000 && twice(r) <= A * side(r))) {
      dropped += 1;
      continue;
    }
    let best: { num: bigint; den: bigint; cut: [Ring, Ring]; turn: number } | null = null;
    for (let i = 0; i < n && n >= 6; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const [p, a, b] = [r[i], r[j], r[(j + 1) % n]];
        if (j === i || (j + 1) % n === i || cross(a, b, p) <= 0) continue;
        const [ux, uy] = [b.x - a.x, b.y - a.y];
        const l = ux * ux + uy * uy;
        const t = Math.max(0, Math.min(l, (p.x - a.x) * ux + (p.y - a.y) * uy));
        // the vector from p to the foot, times l
        const [ex, ey] = [BigInt(a.x - p.x) * BigInt(l) + BigInt(ux) * BigInt(t), BigInt(a.y - p.y) * BigInt(l) + BigInt(uy) * BigInt(t)];
        const num = ex * ex + ey * ey;
        const den = BigInt(l) * BigInt(l);
        if (num > BigInt(A * A) * den || (best !== null && num * best.den >= best.num * den)) continue;
        const q = P(rounded(a.x, ux, t, l), rounded(a.y, uy, t, l));
        const order = r.map((_, k) => r[(i + k) % n]);
        const upTo = (j - i + n) % n;
        const one = order.slice(0, upTo + 1);
        if (!eq(q, a) && !eq(q, p)) one.push(q);
        const after = order.slice(upTo + (eq(q, b) ? 2 : 1));
        const turn = eq(q, b) && after.length > 0 ? cross(p, q, after[0]) : 0;
        const two = eq(q, b) && turn <= 0 ? [p, q, ...after] : [p, ...after];
        if (wide(one) && wide(two)) best = { num, den, cut: [one, two], turn };
      }
    }
    if (best === null) out.push(r);
    else {
      closed += 1;
      if (best.turn > 0) left += 1;
      if (best.turn < 0) right += 1;
      if (crossings([...best.cut, ...todo, ...out], true) > 0) clean = false;
      todo.push(...best.cut);
    }
  }
  return { rings: out.map((r) => canonicalRing(r)).sort(compareRings), closed, dropped, left, right, region: clean && faults(out) === 0 };
}

/** How many pairs of edges of the rings cross properly; with `touching`, also how many corners stand inside an edge. */
function crossings(rings: readonly Ring[], touching: boolean): number {
  const edges = rings.flatMap((r) => r.map((a, i): [LatticePoint, LatticePoint] => [a, r[(i + 1) % r.length]]));
  const inside = (a: LatticePoint, b: LatticePoint, q: LatticePoint): boolean => cross(a, b, q) === 0 && (q.x - a.x) * (q.x - b.x) + (q.y - a.y) * (q.y - b.y) < 0;
  let n = 0;
  for (let i = 0; i < edges.length; i += 1) {
    for (let j = i + 1; j < edges.length; j += 1) {
      const [[a, b], [c, d]] = [edges[i], edges[j]];
      if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) n += 1;
      else if (touching && (inside(a, b, c) || inside(c, d, a))) n += 1;
    }
  }
  return n;
}

/** How many pairs of edges of the rings cross properly, and how many holes lie in no outer ring. */
function faults(rings: readonly Ring[]): number {
  let n = crossings(rings, false);
  const holds = (r: Ring, q: LatticePoint): boolean => {
    let w = 0;
    for (let i = 0; i < r.length; i += 1) {
      const [a, b] = [r[i], r[(i + 1) % r.length]];
      const o = cross(a, b, q);
      if (o === 0 && (q.x - a.x) * (q.x - b.x) <= 0 && (q.y - a.y) * (q.y - b.y) <= 0) return true;
      if (a.y <= q.y && b.y > q.y && o > 0) w += 1;
      if (b.y <= q.y && a.y > q.y && o < 0) w -= 1;
    }
    return w !== 0;
  };
  const outer = rings.filter((r) => twice(r) > 0);
  for (const h of rings) if (twice(h) < 0 && !outer.some((r) => h.every((q) => holds(r, q)))) n += 1;
  return n;
}

describe('LINE 2: random regions', () => {
  it(`${String(REGIONS)} boxes less random spines: the rules' letter wherever that is a region, never a crossing, itself a second time`, { timeout: HARD }, () => {
    const at = fc.integer({ min: -850, max: 850 });
    const spineArb = fc.record({ points: fc.array(fc.tuple(at, at), { minLength: 2, maxLength: 5 }), width: fc.integer({ min: 20, max: 300 }), square: fc.integer({ min: 0, max: 4 }) });
    const met = { regions: 0, cut: 0, closed: 0, dropped: 0, towardsHole: 0, holes: 0, letterNoRegion: 0 };
    fc.assert(
      fc.property(fc.array(spineArb, { minLength: 2, maxLength: 7 }), (draws) => {
        const spines = draws.map((d, i): RegionSpine => {
          const points = d.points.map(([x, y]) => P(x, y));
          return { key: `s${String(i)}`, ends: d.square === 0 ? 'square' : 'round', runs: [{ points, hw: points.map(() => d.width / 2), closed: false, junction: [false, false] }] };
        });
        const x = exactRegionOfRecord({ rings: [ring([-750, -750], [750, -750], [750, 750], [-750, 750])], spines, through: [] });
        if (!x.ok) throw new Error(`the region was refused: ${x.code}`);
        const r = closeNecks(x.value);
        expect(faults(r.rings)).toBe(0);
        again(r);
        const l = letter(x.value);
        met.regions += 1;
        met.closed += r.closed;
        met.dropped += r.dropped;
        met.towardsHole += r.towardsHole;
        if (r.closed > 0) met.cut += 1;
        if (x.value.some((q) => twice(q) < 0)) met.holes += 1;
        if (!l.region) met.letterNoRegion += 1;
        else expect({ rings: plain(r.rings), closed: r.closed, dropped: r.dropped }).toEqual({ rings: plain(l.rings), closed: l.closed, dropped: l.dropped });
      }),
      { numRuns: REGIONS },
    );
    console.log(`NECKS ${JSON.stringify(met)}`);
    if (RUNS >= 10_000) for (const [k, v] of Object.entries(met)) if (k !== 'letterNoRegion') expect(v, k).toBeGreaterThan(0);
  });

  it(`${String(REGIONS)} pairs of rooms joined through a gap between two corners: the same, the sliver at the stretch's end turning either way`, { timeout: HARD }, () => {
    // about the middle of the gap: the corners of the one room at angles 100° – 260°, of the other round the rest and up to
    // 30° past the gap on either side, where its wall bends back behind the first room's
    const corner = (lo: number, hi: number): fc.Arbitrary<{ deg: number; far: number }> => fc.record({ deg: fc.integer({ min: lo, max: hi }), far: fc.integer({ min: 150, max: 2500 }) });
    const pairArb = fc.record({
      gap: fc.integer({ min: 4, max: 34 }),
      lean: fc.integer({ min: -12, max: 12 }),
      room: fc.array(corner(100, 260), { minLength: 2, maxLength: 4 }),
      after: corner(240, 290),
      hall: fc.array(corner(290, 430), { minLength: 1, maxLength: 4 }),
      before: corner(430, 480),
      turns: fc.integer({ min: 0, max: 3 }),
    });
    const met = { regions: 0, notSimple: 0, closed: 0, left: 0, right: 0, letterNoRegion: 0 };
    fc.assert(
      fc.property(pairArb, (d) => {
        const at = ({ deg, far }: { deg: number; far: number }): XY => [0 + Math.round(far * Math.cos((deg * Math.PI) / 180)), 0 + Math.round(far * Math.sin((deg * Math.PI) / 180))];
        const byAngle = (cs: readonly { deg: number; far: number }[]): XY[] => cs.slice().sort((a, b) => a.deg - b.deg || a.far - b.far).map(at);
        const low = d.gap >> 1;
        const pts: XY[] = [[d.lean, d.gap - low], ...byAngle(d.room), [0 - d.lean, 0 - low], at(d.after), ...byAngle(d.hall), at(d.before)];
        const quarter = ([x, y]: XY, k: number): XY => (k === 0 ? [x, y] : quarter([0 - y, x], k - 1));
        const r = ring(...pts.map((q) => quarter(q, d.turns)));
        if (!simpleRing(r) || twice(r) <= 0) {
          met.notSimple += 1;
          return;
        }
        met.regions += 1;
        const got = closeNecks([canonicalRing(r)]);
        expect(faults(got.rings)).toBe(0);
        again(got);
        const l = letter([r]);
        met.closed += got.closed;
        if (!l.region) {
          met.letterNoRegion += 1;
          return;
        }
        met.left += l.left;
        met.right += l.right;
        expect({ rings: plain(got.rings), closed: got.closed, dropped: got.dropped }).toEqual({ rings: plain(l.rings), closed: l.closed, dropped: l.dropped });
      }),
      { numRuns: REGIONS },
    );
    console.log(`NECKS at a gap ${JSON.stringify(met)}`);
    if (RUNS >= 10_000) for (const k of ['regions', 'closed', 'left', 'right'] as const) expect(met[k], k).toBeGreaterThan(0);
  });
});
