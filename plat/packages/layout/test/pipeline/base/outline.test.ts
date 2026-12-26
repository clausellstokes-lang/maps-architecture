// The outline of a town with land outside its last wall (M0-c-04 S20, LINE 3; Q364; §4.5): `townOutline`, the last stage's edge with all the
// land the wall's own line holds, on made lines whose rings are known by hand; and what the base hands S6 (`baseS6Input`). The wall
// is a square of 1 km; where a river passes it, 100 m wide from south to north, it has a water gate at either end. Whole towns:
// ../../districts/outline-towns.test.ts.
import { describe, expect, it } from 'vitest';
import type { Kernel, LatticePoint } from '@plat/kernel';
import { flatFixture } from '../../../src/index.js';
import { townOutline, type OutlineOf } from '../../../src/growth/boundary.js';
import { area, insideRing, kernelFor, P } from '../../growth/s5ab/support.js';

const { k } = kernelFor(flatFixture(1, { frameAreaHa: 900, walledHa: 30 }));
const ring = (...at: readonly (readonly [number, number])[]): LatticePoint[] => at.map(([x, y]) => P(x, y));
const M = 100_000;
const WALL = ring([0, 0], [M, 0], [M, M], [0, M]);
const [WEST, EAST] = [40_000, 50_000];
const WATER = [ring([WEST, -200_000], [EAST, -200_000], [EAST, 300_000], [WEST, 300_000])];
const CHORDS: OutlineOf['chords'] = [[P(WEST, 0), P(EAST, 0)], [P(EAST, M), P(WEST, M)]];
const DRY: OutlineOf = { wall: WALL, chords: [], water: [], dry: [] };
const WET: OutlineOf = { wall: WALL, chords: CHORDS, water: WATER, dry: [] };

function outline(edge: LatticePoint[], of: OutlineOf, kernel: Kernel = k): LatticePoint[] {
  const r = townOutline(edge, of, kernel);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return r.value;
}
/** The ring begun at its lowest vertex (of two the western), its straight runs without inner vertices. */
function plain(r: readonly LatticePoint[]): [number, number][] {
  const n = r.length;
  const bent = r.filter((p, i) => {
    const [a, b] = [r[(i + n - 1) % n], r[(i + 1) % n]];
    return (p.x - a.x) * (b.y - p.y) !== (p.y - a.y) * (b.x - p.x);
  });
  const first = bent.reduce((m, p, i) => (p.y < bent[m].y || (p.y === bent[m].y && p.x < bent[m].x) ? i : m), 0);
  return [...bent.slice(first), ...bent.slice(0, first)].map((p) => [p.x, p.y]);
}
/** The vertices of a ring on a chord's line between its two ends. */
const between = (r: readonly LatticePoint[]): LatticePoint[] => r.filter((p) => p.x > WEST && p.x < EAST && (Math.abs(p.y) <= 2 || Math.abs(p.y - M) <= 2));

describe('all the land inside the last wall belongs to the town', () => {
  it('an edge 20 m within the wall for 200 m: the 0.4 ha are in the outline, all else is as it was', () => {
    const edge = ring([-20_000, -20_000], [120_000, -20_000], [120_000, 40_000], [98_000, 40_000], [98_000, 60_000], [120_000, 60_000], [120_000, 120_000], [-20_000, 120_000]);
    const got = outline(edge, DRY);
    expect(plain(got)).toEqual([[-20_000, -20_000], [120_000, -20_000], [120_000, 40_000], [M, 40_000], [M, 60_000], [120_000, 60_000], [120_000, 120_000], [-20_000, 120_000]]);
    expect(area(got) - area(edge)).toBe(2_000 * 20_000);
  });

  it('an edge outside the wall everywhere, or on its line, is the outline itself, vertex for vertex, those of a straight run too', () => {
    // It begins at no corner a union would begin at.
    const wide = ring([120_000, 50_000], [120_000, 120_000], [50_000, 120_000], [-20_000, 120_000], [-20_000, -20_000], [40_000, -20_000], [120_000, -20_000]);
    expect(outline(wide, DRY)).toEqual(wide);
    expect(outline(wide, WET)).toEqual(wide);
    const along = ring([M, 50_000], [120_000, 60_000], [120_000, 120_000], [0, M], [0, 30_000], [0, 0], [M, 0]);
    expect(outline(along, DRY)).toEqual(along);
  });

  it('an edge that crosses the wall four times gives one ring, whichever way the wall is written', () => {
    // Suburbs to the east and the west; to the north and the south the edge runs 5 m inside.
    const edge = ring([500, 500], [60_000, 500], [130_000, -10_000], [130_000, 90_000], [60_000, 99_500], [500, 99_500], [-30_000, 60_000], [-30_000, 40_000]);
    const got = outline(edge, DRY);
    for (const p of [...WALL, ...edge]) expect(insideRing(got, P(p.x + Math.sign(50_000 - p.x), p.y + Math.sign(50_000 - p.y)))).toBe(true);
    expect(got.every((p) => WALL.some((q) => q.x === p.x && q.y === p.y) || edge.some((q) => q.x === p.x && q.y === p.y) || p.x === 0 || p.y === 0 || p.x === M || p.y === M)).toBe(true);
    expect(plain(outline(edge, { ...DRY, wall: [...WALL].reverse() }))).toEqual(plain(got));
    expect(plain(outline(edge, { ...DRY, wall: [...WALL, WALL[0]] }))).toEqual(plain(got));
  });

  it('a pocket the edge and the wall close off between them is the town\'s', () => {
    // The suburb leaves the east side low, turns north and comes back to it higher up; the edge dips inside in the south.
    const edge = ring([0, 1_000], [M, 1_000], [130_000, 1_000], [130_000, 80_000], [99_000, 80_000], [99_000, 70_000], [120_000, 70_000], [120_000, 20_000], [99_000, 20_000], [99_000, 99_000], [0, 99_000]);
    // That edge passes its own neck: written as a simple ring, the town's part and the suburb share the ground from 0 to 20 m.
    const simple = ring([0, 1_000], [130_000, 1_000], [130_000, 80_000], [99_000, 80_000], [99_000, 70_000], [120_000, 70_000], [120_000, 20_000], [90_000, 20_000], [90_000, 99_000], [0, 99_000]);
    expect(edge.length).toBe(simple.length + 1);
    const got = outline(simple, DRY);
    expect(insideRing(got, P(110_000, 50_000))).toBe(true);
    expect(plain(got)).toEqual([[0, 0], [M, 0], [M, 1_000], [130_000, 1_000], [130_000, 80_000], [M, 80_000], [M, M], [0, M]]);
  });

  it('with no ring the refusal says so by name, and an overlay\'s own is handed on', () => {
    const edge = ring([500, 500], [90_000, 500], [90_000, 90_000], [500, 90_000]);
    const none = { geom: { booleans: (op: string) => ({ ok: true, value: op === 'union' ? [] : [WALL], warnings: [] }) } } as unknown as Kernel;
    expect(townOutline(edge, DRY, none)).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: "the town's outline: the last stage's edge and the last wall have no ring together" });
    const refusing = { geom: { booleans: (op: string) => (op === 'union' ? { ok: false, code: 'E_DEGENERATE', detail: 'made' } : { ok: true, value: [WALL], warnings: [] }) } } as unknown as Kernel;
    expect(townOutline(edge, DRY, refusing)).toMatchObject({ ok: false, code: 'E_DEGENERATE', detail: "the town's outline: made" });
  });
});

describe('the wall over the water is one edge from bank to bank', () => {
  it('an edge that crosses a water gate\'s chord once: the water it holds beyond is the river\'s, and the outline comes along the bank to the gate', () => {
    // The suburb on the east bank north of the wall, its edge in mid-river; it leaves the river inside the wall.
    const edge = ring([0, 0], [M, 0], [M, 130_000], [45_000, 130_000], [46_000, 90_000], [0, 90_000]);
    const got = outline(edge, WET);
    expect(plain(got)).toEqual([[0, 0], [M, 0], [M, 130_000], [EAST, 130_000], [EAST, M], [0, M]]);
    expect(between(got)).toEqual([]);
    expect(got.some((p) => p.x === EAST && p.y === M)).toBe(true);
  });

  it('twice: nothing beyond the chord is left, and no vertex on it', () => {
    const edge = ring([0, 0], [M, 0], [M, 99_000], [47_000, 99_000], [47_100, 110_000], [43_000, 110_300], [43_000, 99_000], [0, 99_000]);
    expect(plain(outline(edge, WET))).toEqual(plain(WALL));
    expect(between(outline(edge, WET))).toEqual([]);
  });

  it('by a vertex of its own on the chord, or along it for a while: the same', () => {
    const at = ring([0, 0], [M, 0], [M, 130_000], [45_000, 130_000], [45_000, M], [46_000, 90_000], [0, 90_000]);
    const along = ring([0, 0], [M, 0], [M, 130_000], [44_000, 130_000], [44_000, M], [46_000, M], [46_000, 90_000], [0, 90_000]);
    for (const edge of [at, along]) expect(plain(outline(edge, WET))).toEqual([[0, 0], [M, 0], [M, 130_000], [EAST, 130_000], [EAST, M], [0, M]]);
  });

  it('one that touches the chord alone does not cross it: what it holds beyond stays, and its vertex there goes', () => {
    // From inside: the edge a few metres within the wall, one corner on the chord.
    const inside = ring([500, 500], [99_500, 500], [99_500, 99_500], [47_000, 99_500], [45_000, M], [43_000, 99_500], [500, 99_500]);
    expect(plain(outline(inside, WET))).toEqual(plain(WALL));
    expect(between(outline(inside, WET))).toEqual([]);
    // From outside: the suburb north of the wall over both banks comes down to the chord at one point; it hangs on the town in the east.
    const outside = ring([500, 500], [M, 500], [M, 130_000], [20_000, 130_000], [20_000, 110_000], [44_000, 110_000], [45_000, M], [46_000, 110_000], [80_000, 110_000], [80_000, 90_000], [500, 90_000]);
    const got = outline(outside, WET);
    expect(between(got)).toEqual([]);
    expect(insideRing(got, P(45_000, 120_000))).toBe(true);
    expect(insideRing(got, P(45_000, 99_990))).toBe(true);
    // The water beside a chord no edge crosses stays the stage's: here in the south, where the edge runs outside it.
    const south = ring([0, 0], [30_000, -20_000], [60_000, -20_000], [M, 0], [M, 130_000], [45_000, 130_000], [46_000, 90_000], [0, 90_000]);
    expect(insideRing(outline(south, WET), P(45_000, -10_000))).toBe(true);
    expect(insideRing(outline(south, WET), P(48_000, 110_000))).toBe(false);
  });

  it('ground of the stage that hangs on the town by that water alone stays with it', () => {
    // North of the wall the suburb stands on the east bank from 50 m on, and reaches the town through the river.
    const edge = ring([0, 0], [M, 0], [M, 90_000], [47_000, 90_000], [47_000, 105_000], [90_000, 105_000], [90_000, 140_000], [44_000, 140_000], [44_000, 90_000], [0, 90_000]);
    const node = P(70_000, 120_000);
    const got = outline(edge, { ...WET, dry: [node, P(10_000, 10_000)] });
    expect(insideRing(got, node)).toBe(true);
    expect(between(got)).toEqual([]);
    // With no such ground there the water goes, and what hangs on it.
    expect(plain(outline(edge, { ...WET, dry: [P(10_000, 10_000)] }))).toEqual(plain(WALL));
  });
});
