// S6 on a town whose last stage is a ribbon outside a wall (M0-e-04 hardening round S8), on made ground: the perimeter is
// the ribbon's own edge, loose rings beside it are land of the town, a part under 1 000 m² is no district's; the count law
// reads the land inside the last wall, where its seeds stand, and every district outside stands beside its count. The
// grower's half (what the floor's stop and the count step count, the scraps of a row of plots) is held on small grids; the
// real towns are ribbon-towns.test.ts's.
import { createRng, entityKey, CONCERNS, faceRings, isFaceLive, STAGES } from '@plat/kernel';
import { lineageHash, type Id } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { countLaw, grow, mergeCollinear, textLineage, type FaceGraph, type GrowOptions, type GrowResult, type GrowSeed, type S6Input, type S6Output, type SeedFeature, type TurnStream } from '../../src/index.js';
import { stripOwnerOf } from '../../src/districts/faces.js';
import { settlementPerimeterRung } from '../../src/districts/perimeter.js';
import { mergeCells } from '../../src/districts/table.js';
import { area2Of, cell, claimableOf, edgesL1, graphOf, GROUND, HA, insidePoly, layChain, madeTown, ownerAt, ownerOfL1, P, rectArena, ringDist, s6Run, wayRecord, type GridArena, type MadeOptions, type MadeTown } from './support.js';

type Run = MadeTown & { out: S6Output };
const made = (o: MadeOptions, over: Partial<S6Input> = {}): Run => {
  const t = madeTown(o);
  return { ...t, out: s6Run({ ...t.input, ...over }) };
};

/** Every district's faces, read from the arena's owners: its area (cm²) and whether each lies inside `ring`. */
function held(t: Run, ring: readonly { x: number; y: number }[]): Map<Id, { areaCm2: number; inside: Set<boolean> }> {
  const out = new Map<Id, { areaCm2: number; inside: Set<boolean> }>(t.out.districts.map((d) => [d.id, { areaCm2: 0, inside: new Set() }]));
  for (let f = 0; f < t.plat.slots.face[1].top; f += 1) {
    if (!isFaceLive(t.plat, 1, f)) continue;
    const h = out.get(ownerOfL1(t.plat, f) ?? '');
    if (h === undefined) continue;
    const rings = faceRings(t.plat, 1, f);
    h.areaCm2 += rings.reduce((s, r) => s + area2Of(r) / 2, 0);
    // a face's side: the point of its outline (vertices and edge midpoints) farthest from the line
    const pts = rings.flatMap((r) => r.flatMap((a, i) => [a, { x: (a.x + r[(i + 1) % r.length].x) / 2, y: (a.y + r[(i + 1) % r.length].y) / 2 }]));
    const far = pts.reduce((m, q) => (ringDist(ring, q) > ringDist(ring, m) ? q : m));
    h.inside.add(insidePoly(ring, far));
  }
  return out;
}
/** The districts inside the last wall and those outside it, by the arena; none may lie on both sides. */
function sides(t: Run): { inside: Id[]; outside: Id[]; areaCm2: (id: Id) => number } {
  const h = held(t, (t.walls.at(-1) as { line: readonly { x: number; y: number }[] }).line);
  for (const [id, x] of h) expect(x.inside.size, `${id} lies on one side of the last wall`).toBe(1);
  return { inside: [...h].filter(([, x]) => x.inside.has(true)).map(([id]) => id), outside: [...h].filter(([, x]) => x.inside.has(false)).map(([id]) => id), areaCm2: (id) => h.get(id)?.areaCm2 ?? NaN };
}
const at = (t: Run, x: number, y: number): Id | null | undefined => ownerAt(t, P(x * 100, y * 100));

/** A strip 100 m wide and 300 m deep on each of three sides, a gate road down the middle of each to the frame. */
const THREE: MadeOptions = {
  strips: (['E', 'N', 'W'] as const).map((side) => ({ side, at: 450, along: 100, out: 300 })),
  lines: [
    { pts: [[1000, 500], [2500, 500]], class: 'primary' },
    { pts: [[500, 1000], [500, 2500]], class: 'primary' },
    { pts: [[0, 500], [-2500, 500]], class: 'primary' },
  ],
};
/** The lanes that cut a rectangle outside the wall's east side into faces of 1 ha. */
const lanes = (along: number, out: number): MadeOptions['lines'] => [
  ...Array.from({ length: out / 100 - 1 }, (_, i) => ({ pts: [[1100 + 100 * i, 50], [1100 + 100 * i, 50 + along]] as const, class: 'lane' as const })),
  ...Array.from({ length: along / 100 - 1 }, (_, i) => ({ pts: [[1000, 150 + 100 * i], [1000 + out, 150 + 100 * i]] as const, class: 'lane' as const })),
];

describe('LINE 1: the perimeter round a ribbon is the ribbon’s own edge', () => {
  it('the boundary itself, its collinear vertices merged, clipped to the frame, with no overlay and no offset', () => {
    const t = made(THREE);
    expect(t.out.perimeter).toEqual(mergeCollinear(t.boundary));
    expect(t.out.perimeter.length).toBeLessThan(t.boundary.length + 1);
    const refuse = { ...t.k, geom: { ...t.k.geom, booleans: () => { throw new Error('an overlay'); }, buffer: () => { throw new Error('a buffer'); } } } as unknown as typeof t.k;
    const split = t.boundary.flatMap((a, i) => [a, P((a.x + t.boundary[(i + 1) % t.boundary.length].x) / 2, (a.y + t.boundary[(i + 1) % t.boundary.length].y) / 2)]);
    const r = settlementPerimeterRung(split, refuse, { offsetCm: 0, frame: t.input.frame });
    expect(r.ok && r.value).toEqual({ ring: mergeCollinear(t.boundary), rung: 'none' });
    // out in the open 20 m beside a strip and 20 m from the wall: the hinterland's; 40 m from the road: a district's
    for (const [x, y] of [[1020, 200], [1150, 430], [1320, 480]]) expect(at(t, x, y)).toBe(t.out.hinterland);
    expect(t.out.districts.map((d) => d.id)).toContain(at(t, 1150, 460));
  });

  it('with no offset a boundary that is no simple ring gives the outline of its region or is refused, never itself (C-0458’s reading)', () => {
    const k = madeTown({ strips: [] }).k;
    const ring = (pts: readonly (readonly [number, number])[]) => {
      const r = settlementPerimeterRung(pts.map(([x, y]) => P(x, y)), k, { offsetCm: 0 });
      return r.ok ? r.value.ring.map((q) => [q.x, q.y]) : r.code;
    };
    const sq = [[0, 0], [9000, 0], [9000, 9000], [0, 9000]] as const;
    expect(ring(sq)).toEqual(sq);
    // a vertex given twice, the ring given twice round, a loop turned inward at a corner: the square
    expect(ring([sq[0], ...sq])).toEqual(sq);
    expect(ring([...sq, ...sq])).toEqual(sq);
    expect(ring([sq[0], [2000, 1000], [1000, 2000], ...sq])).toEqual(sq);
    // a second square at a corner: two pieces of land that meet at a point, the boundary walks round both
    const two = [sq[0], [-3000, 0], [-3000, -3000], [0, -3000], ...sq] as const;
    expect(ring(two)).toEqual(two);
    // a spike out and back, a loop walked clockwise, two lobes that cross
    expect(ring([sq[0], [-3000, -3000], ...sq])).toBe('E_INVARIANT');
    expect(ring([sq[0], [0, -3000], [-3000, -3000], [-3000, 0], ...sq])).toBe('E_INVARIANT');
    expect(ring([sq[0], [12_000, 3000], [3000, 6000], ...sq])).toBe('E_INVARIANT');
  });

  it('with no offset too the ring is clipped to the frame', () => {
    const k = madeTown({ strips: [] }).k;
    const frame = [P(0, 0), P(10_000, 0), P(10_000, 10_000), P(0, 10_000)];
    const r = settlementPerimeterRung([P(2000, 2000), P(14_000, 2000), P(14_000, 8000), P(2000, 8000)], k, { offsetCm: 0, frame });
    expect(r.ok && r.value).toEqual({ ring: [P(2000, 2000), P(10_000, 2000), P(10_000, 8000), P(2000, 8000)], rung: 'none' });
  });

  it('the same boundary round no ribbon keeps the cell’s 50 m, whatever walls stand; `ribbon` false and an empty `loose` are nothing', () => {
    const t = made({ ...THREE, plain: true });
    for (const q of t.out.perimeter) expect(Math.abs(ringDist(t.boundary, q) - 5000)).toBeLessThanOrEqual(5);
    expect([t.out.report.apart, t.out.report.leftOpen]).toEqual([[], { parts: 0, areaCm2: 0 }]);
    const u = made({ ...THREE, plain: true }, { ribbon: false, loose: [] });
    expect(JSON.stringify([u.out.report, u.out.districts, u.out.seams, u.out.perimeter])).toBe(JSON.stringify([t.out.report, t.out.districts, t.out.seams, t.out.perimeter]));
  });

  it('two loose rings, 1 ha and 0.4 ha: every face in them a district’s, a main road parting the first in two, a lane not the second', () => {
    // 100 m clear of the ribbon along the same road, and of each other
    const rings = [
      [[1400, 450], [1500, 450], [1500, 550], [1400, 550]],
      [[1400, 650], [1480, 650], [1480, 700], [1400, 700]],
    ] as const;
    const lines = [...(THREE.lines ?? []), { pts: [[1440, 600], [1440, 675]], class: 'lane' }] as const;
    const t = made({ ...THREE, lines, loose: rings });
    const bare = made({ ...THREE, lines });
    const ids = new Set(t.out.districts.map((d) => d.id));
    const inRing = rings.map((r) => {
      const own = new Set<Id>();
      for (let x = r[0][0] + 5; x < r[1][0]; x += 10) for (let y = r[0][1] + 5; y < r[2][1]; y += 10) {
        const o = at(t, x, y);
        if (o === undefined) continue;
        expect(o !== null && ids.has(o), `(${String(x)}, ${String(y)})`).toBe(true);
        own.add(o as Id);
      }
      return own;
    });
    expect(inRing.map((s) => s.size)).toEqual([2, 1]);
    // the two of the first lie one on each side of the road
    expect(at(t, 1450, 480)).not.toBe(at(t, 1450, 520));
    // no district holds land of two of the three
    const s = sides(t);
    const [one, two] = inRing;
    for (const id of one) expect(two.has(id)).toBe(false);
    const ribbons = s.outside.filter((id) => !one.has(id) && !two.has(id));
    expect(ribbons.map((id) => Math.round(s.areaCm2(id) / 1e6))).toEqual([300, 300, 300]);
    expect([...one].map((id) => Math.round(s.areaCm2(id) / 1e6))).toEqual([50, 50]);
    expect([...two].map((id) => Math.round(s.areaCm2(id) / 1e6))).toEqual([40]);
    // the ground between is the hinterland's
    for (const [x, y] of [[1350, 480], [1350, 520], [1450, 600], [1550, 520], [1440, 720]]) expect(at(t, x, y)).toBe(t.out.hinterland);
    // counted among the districts beside the law's; those inside the last wall as without them
    expect(t.out.report.apart.length).toBe(6);
    expect(s.outside.length).toBe(6);
    const b = sides(bare);
    expect([s.inside.length, t.out.report.nd, t.out.report.landHa]).toEqual([b.inside.length, bare.out.report.nd, bare.out.report.landHa]);
    expect(b.outside.length).toBe(3);
    expect(t.out.report.unowned).toBe(0);
    // each ring is a closed chain of its own with the perimeter's role
    let bound = 0;
    for (const e of edgesL1(t.plat)) if (e.rows.some((r) => r.role === 'district_bound' && r.entity === t.out.hinterland)) bound += Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
    expect(Math.round(bound / 100)).toBe(4000 + 3 * 600 + 400 + 260);
  });

  it('a part under 1 000 m² beside the wall is the hinterland’s, by the grower’s own compartments; one above it is a district', () => {
    const strips = [
      { side: 'E', at: 50, along: 30, out: 30 }, // 900 m²: open
      { side: 'E', at: 150, along: 30, out: 40 }, // 1 200 m²: a district
      { side: 'E', at: 250, along: 30, out: 40 }, // 1 200 m² in two halves with a lane between: one district
      { side: 'E', at: 350, along: 30, out: 40 }, // the same with a main road between: two parts, both open
      { side: 'E', at: 450, along: 100, out: 100 }, // 800 m² cut off by a main road, the rest a district
    ] as const;
    const t = made({ strips, lines: [{ pts: [[1000, 265], [1100, 265]], class: 'lane' }, { pts: [[1000, 365], [1100, 365]], class: 'primary' }, { pts: [[1000, 458], [1200, 458]], class: 'primary' }] });
    const s = sides(t);
    expect(s.outside.map((id) => Math.round(s.areaCm2(id) / 1e4)).sort((a, b) => a - b)).toEqual([1200, 1200, 9200]);
    expect(t.out.report.leftOpen.parts).toBe(4);
    expect(Math.round(t.out.report.leftOpen.areaCm2 / 1e4)).toBe(900 + 600 + 600 + 800);
    expect([t.out.report.unowned, t.out.report.apart.length, t.out.report.landHa]).toEqual([0, 3, 100]);
    for (const [x, y] of [[1015, 65], [1015, 355], [1015, 375], [1050, 454]]) expect(at(t, x, y), `(${String(x)}, ${String(y)})`).toBe(t.out.hinterland);
    // the seam between the last scrap and the district beside it, along the road: the hinterland on its other side
    const big = at(t, 1050, 500) as Id;
    const seams = t.out.seams.filter((x) => x.sides.includes(big) && x.edges.some((e) => e.type === 'way' && e.chain.entity === t.ways.at(-1)?.id));
    expect(seams.map((x) => x.sides.slice().sort())).toEqual([[big, t.out.hinterland].sort()]);
  });

  it('a small part inside the wall is no scrap of these: it stays the town’s', () => {
    // 800 m² in the lower left corner, the wall on two sides and a main road on the others
    const t = made({ ...THREE, lines: [...(THREE.lines ?? []), { pts: [[0, 20], [40, 20], [40, 0]], class: 'primary' }] });
    expect([t.out.report.leftOpen.parts, t.out.report.unowned, t.out.report.landHa]).toEqual([0, 0, 100]);
    expect(t.out.districts.map((d) => d.id)).toContain(at(t, 20, 10));
  });

  it('a ribbon the river crosses gives its two banks to two districts', () => {
    const t = madeTown(THREE);
    layChain(t.k, [P(112_000, 40_000), P(112_000, 60_000)], [{ role: 'bank', entity: 'water:river:0' }]);
    const run: Run = { ...t, out: s6Run(t.input) };
    expect(sides(run).outside.length).toBe(4);
    const [near, far] = [at(run, 1060, 480), at(run, 1200, 480)];
    expect(near).not.toBe(far);
    // on each bank the two sides of the road are one
    expect([at(run, 1060, 520), at(run, 1200, 520)]).toEqual([near, far]);
  });

  it('two districts that meet across such a part alone are no neighbours in the quarters’ tree', () => {
    // 1 ha, 800 m² and 1 ha side by side, main roads between
    const t = made({ strips: [{ side: 'E', at: 400, along: 208, out: 100 }], lines: [{ pts: [[1000, 500], [1200, 500]], class: 'primary' }, { pts: [[1000, 508], [1200, 508]], class: 'primary' }] });
    const pair = [at(t, 1050, 450), at(t, 1050, 550)] as Id[];
    expect(t.out.report.leftOpen.parts).toBe(1);
    expect(t.out.report.apart.length).toBe(2);
    expect(new Set(pair).size).toBe(2);
    // neighbours they would be the first two to merge: the cheapest pair of all
    expect(t.out.quarters.some((q) => q.members.length === 2 && pair.every((id) => q.members.includes(id)))).toBe(false);
  });
});

describe('LINE 2: the law counts the land inside the last wall', () => {
  /** Nine gates along the lower wall. */
  const NINE_GATES: readonly SeedFeature[] = Array.from({ length: 9 }, (_, i) => ({ id: `gate:${String(i)}`, kind: 'gate', anchor: { kind: 'point', at: P(i * 10_000 + 10_000, 0), touching: true, within: [P(0, 0), P(100_000, 0), P(100_000, 100_000), P(0, 100_000)], outside: [] } }));
  it('three strips: three districts beside N_d, N_d inside; the law, the band and every seed read off the 100 ha the wall holds', () => {
    const t = made(THREE);
    const s = sides(t);
    const law = countLaw(100);
    expect([t.out.report.landHa, t.out.report.nd, t.out.report.bandHa]).toEqual([100, law.n, law.bandHa]);
    expect([t.out.report.apart.length, s.outside.length, t.out.report.districts]).toEqual([3, 3, t.out.districts.length]);
    expect(Math.abs(s.inside.length - law.n)).toBeLessThanOrEqual(1);
    expect(t.out.report.seeds).toBe(law.n);
    // the apart ones by their seeds' orders, ascending, and exactly those outside
    const alive = t.out.grow.grown.filter((d) => d.mergedInto < 0);
    expect(t.out.report.apart).toEqual(alive.filter((d) => s.outside.includes(t.out.districts[alive.indexOf(d)].id)).map((d) => d.seed.order));
    expect(t.out.report.apart).toEqual([...t.out.report.apart].sort((a, b) => a - b));
    // the two halves of a strip are one district: the small go together across the gate road
    for (const id of s.outside) expect(Math.round(s.areaCm2(id) / 1e6)).toBe(300);
  });

  it('a suburb of 30 ha or of 90 in faces of 1 ha takes none of the seeds and ends in districts of the band’s top and floor at most', () => {
    for (const [along, out] of [[600, 500], [900, 1000]] as const) {
      const t = made({ strips: [{ side: 'E', at: 50, along, out }], lines: lanes(along, out) });
      const s = sides(t);
      const r = t.out.report;
      expect([r.landHa, r.nd, r.seeds, r.unowned]).toEqual([100, 11, 11, 0]);
      expect(Math.abs(s.inside.length - 11)).toBeLessThanOrEqual(1);
      expect(Math.round(s.outside.reduce((sum, id) => sum + s.areaCm2(id), 0) / HA)).toBe((along * out) / 10_000);
      for (const id of s.outside) expect(s.areaCm2(id) / HA).toBeLessThanOrEqual(r.bandHa[0] + r.bandHa[1]);
      for (const d of t.out.grow.grown) if (d.seed.kind !== 'leftover') expect(insidePoly(t.walls[0].line, centre(t, d.seed.face))).toBe(true);
      expect(r.apart.length).toBe(s.outside.length);
    }
  });

  it('beside a suburb of 90 ha a corner of 5 ha inside the wall, main roads round it, has a seed of its own: its floor is the law’s inside', () => {
    const corner = { pts: [[0, 200], [250, 200], [250, 0]], class: 'primary' } as const;
    const t = made({ strips: [{ side: 'E', at: 50, along: 900, out: 1000 }], lines: [...(lanes(900, 1000) ?? []), corner] });
    // 4.55 ha is the floor of the 100 ha inside, 6.33 ha that of all the land.
    expect([countLaw(100).bandHa[0] < 5, countLaw(190).bandHa[0] > 5]).toEqual([true, true]);
    const own = t.out.grow.grown.filter((d) => { const c = centre(t, d.seed.face); return c.x < 25_000 && c.y < 20_000; });
    expect(own.map((d) => d.seed.kind)).toEqual(['remainder']);
  });

  it('of two walls the last one is read; the land between them is counted', () => {
    const t = made({ ...THREE, innerWall: true });
    expect([t.out.report.landHa, t.out.report.apart.length]).toEqual([100, 3]);
    expect(Math.abs(sides(t).inside.length - 11)).toBeLessThanOrEqual(1);
  });

  it('a ribbon with no wall line given, and a last stage that is none, count every district and all the land', () => {
    const bare = made(THREE, { walls: [] });
    expect([bare.out.report.landHa, bare.out.report.apart, bare.out.report.leftOpen.parts]).toEqual([109, [], 0]);
    expect(bare.out.perimeter).toEqual(mergeCollinear(bare.boundary));
    const plain = made({ ...THREE, plain: true });
    expect(plain.out.report.landHa).toBeGreaterThan(109);
    expect(plain.out.report.apart).toEqual([]);
  });

  it('a bridgehead outside the last wall seeds no ward across it and is named among the dropped, in the features’ order; one inside, or on the line, stands', () => {
    const head = (id: Id, x: number, y: number): SeedFeature => ({ id, kind: 'bridgehead', anchor: { kind: 'point', at: P(x * 100, y * 100) } });
    const far = [head('bridge:0/end:0', 1020, 250), head('bridge:0/end:1', 980, 250), head('bridge:1/end:0', 1300, 750), head('bridge:1/end:1', 1000, 750)];
    const t = made(THREE, { features: far });
    const heads = t.out.grow.grown.filter((d) => d.seed.kind === 'bridgehead').map((d) => d.seed.feature);
    expect(heads).toEqual(['bridge:0/end:1', 'bridge:1/end:1']);
    expect(t.out.report.seedsDropped).toEqual(['bridge:0/end:0', 'bridge:1/end:0']);
    // round no ribbon the land outside is the town's like any other, and 20 m from the wall a ward stands there
    const p = made({ ...THREE, plain: true }, { features: far.slice(0, 1) });
    expect(p.out.report.seedsDropped.length + p.out.grow.grown.filter((d) => d.seed.kind === 'bridgehead').length).toBe(1);
  });

  it('the wards’ limit is a third of the law’s number inside the wall, however much land lies outside', () => {
    const t = made({ strips: [{ side: 'E', at: 50, along: 900, out: 1000 }], lines: lanes(900, 1000) }, { features: NINE_GATES });
    expect(t.out.grow.grown.filter((d) => d.seed.kind === 'gate').length).toBe(3);
    expect(countLaw(190).n).toBeGreaterThanOrEqual(15);
  });

  it('what the wards’ limit drops and what stands outside the wall are named in the features’ order', () => {
    const outside: SeedFeature = { id: 'bridge:0/end:0', kind: 'bridgehead', anchor: { kind: 'point', at: P(102_000, 25_000) } };
    const t = made({ strips: [{ side: 'E', at: 50, along: 900, out: 1000 }], lines: lanes(900, 1000) }, { features: [...NINE_GATES, outside] });
    expect(t.out.report.seedsDropped).toEqual([...[3, 4, 5, 6, 7, 8].map((i) => `gate:${String(i)}`), 'bridge:0/end:0']);
  });

  it('a row of plots 20 m deep behind the wall’s strip stands as a district of its own', () => {
    const row: MadeOptions = { strips: [{ side: 'E', at: 300, along: 331, out: 20 }], outerStripM: 10 };
    const t = made(row);
    expect(t.out.report.apart.length).toBe(1);
    expect(t.out.report.scraps.toStrips).toBe(0);
    expect(t.out.districts.map((d) => d.id)).toContain(at(t, 1020, 450));
  });
});

/** The centroid of a coarse face by its index in S6's graph (canonical order: read through a graph of the same arena). */
function centre(t: Run, i: number): { x: number; y: number } {
  return graphOf({ plat: t.plat, k: t.k, ways: t.ways, centre: () => P(0, 0) }).faces[i].centroid;
}

// ---- the grower alone --------------------------------------------------------------------------------------------------------

const seedAt = (order: number, face: number): GrowSeed => ({ order, kind: 'remainder', face, lineage: textLineage(`seed:${String(order)}`), rate: 1 });
const stream: TurnStream = (lineage, turn) => createRng().stream(entityKey([1, 2, 3, 4], lineageHash({ arena: GROUND, unit: lineage, stage: STAGES.S6, epoch: 0, index: turn, reroll: 0 }), GROUND), STAGES.S6, CONCERNS['district.seed'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
const pairs = (r: GrowResult): [number, number][] => r.merges.map((m) => [m.from, m.into]);

/** One seed a cell of a row of cells 100 m high between main roads, the last `out` of them apart, behind a wall line (or none). */
function row(widths: readonly number[], out: number, count: number, over: Partial<GrowOptions> = {}, wall = true): { g: FaceGraph; r: GrowResult } {
  const xs = widths.reduce<number[]>((x, w) => [...x, x[x.length - 1] + w], [0]);
  const a = rectArena(xs, [0, 100], () => 'primary');
  const w = xs[widths.length - out] * 100;
  if (out > 0 && wall) layChain(a.k, [P(w, 0), P(w, 10_000)], [{ role: 'wall', entity: 'enceinte:0' }]);
  const g = graphOf(a);
  const apart = new Set(widths.map((_, i) => i).filter((i) => i >= widths.length - out).map((i) => cell(a, g, i, 0)));
  const seeds = widths.map((_, i) => seedAt(i, cell(a, g, i, 0)));
  const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 100_000, leftoverRate: 1, scrapWidthCm: 0, apartScrapWidthCm: 0, count, apart: (i) => apart.has(i), ...over });
  return { g, r };
}

describe('the districts beside N_d in the grower', () => {
  it('the floor’s stop reads the districts inside alone: three strips more let none of them go', () => {
    // two inside at N_d 3: stopped, whatever stands outside
    expect(pairs(row([100, 110], 0, 3).r)).toEqual([]);
    expect(pairs(row([100, 110, 600, 610, 620], 3, 3).r)).toEqual([]);
    // and they do not hold a third one back: at N_d 2 one of the two goes, and only one
    expect(pairs(row([100, 110, 600, 610, 620], 3, 2).r)).toEqual([[0, 1]]);
  });

  it('TRIAL: inside the wall too the merge stops at the top and floor together', () => {
    expect(pairs(row([480, 850, 490], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([480, 850, 550], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([490, 910], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([491, 910], 0, 1).r)).toEqual([]);
    expect(pairs(row([600, 480, 850, 490], 3, 5).r)).toEqual([[1, 2]]);
  });

  it('TRIAL: under 1 000 m² one goes past the bound when nothing within it takes it, to the least excess', () => {
    // cells 100 m deep, the bound 14 ha: 0.09 ha beside 14.5 goes, 0.1 ha exactly does not
    const one = row([9, 1450], 0, 1).r;
    expect(pairs(one)).toEqual([[0, 1]]);
    expect(one.merges[0].by).toBe('scrap');
    expect(pairs(row([10, 1450], 0, 1).r)).toEqual([]);
    // the least excess, not the first of two equal edges; ties to the lower order
    expect(pairs(row([1450, 9, 1420], 0, 1).r)).toEqual([[1, 2]]);
    expect(pairs(row([1420, 9, 1450], 0, 1).r)).toEqual([[1, 0]]);
    expect(pairs(row([1450, 9, 1450], 0, 1).r)).toEqual([[1, 0]]);
    // a neighbour within the bound first, by its own rule: the first of two equal edges, not the smaller of the two
    expect(pairs(row([1380, 9, 1000], 0, 1).r)).toEqual([[1, 0]]);
    expect(pairs(row([1450, 9, 1380], 0, 1).r)).toEqual([[1, 2]]);
    // outside the last wall alike, never across it
    expect(pairs(row([600, 9, 1450], 2, 5).r)).toEqual([[1, 2]]);
    expect(pairs(row([1450, 9], 1, 5).r)).toEqual([]);
  });

  it('small ones outside go together although the stop has come, never across the wall', () => {
    expect(pairs(row([600, 610, 100, 110], 2, 5).r)).toEqual([[2, 3]]);
    // one alone outside keeps to itself below the floor
    const alone = row([600, 610, 100], 1, 5).r;
    expect([pairs(alone), alone.belowFloor]).toEqual([[], [2]]);
  });

  it('the count step counts none of them and moves none of them', () => {
    const open: Partial<GrowOptions> = { bandCm2: [0, 9 * HA] };
    expect(pairs(row([300, 310, 100, 110, 120], 3, 1, open).r)).toEqual([]);
    // four inside at N_d 1: two merges, each of the smallest pair inside, though a pair outside is smaller
    expect(pairs(row([300, 310, 320, 330, 100, 110, 120], 3, 1, open).r)).toEqual([[0, 1], [2, 3]]);
    // nor does one of them take a district in, were there no wall between: 420 m of front against 610
    expect(pairs(row([300, 310, 320, 100], 1, 1, open, false).r)).toEqual([[0, 1]]);
  });

  it('in a loose ring the two sides of a main road stay two; elsewhere they go together', () => {
    expect(pairs(row([600, 100, 110], 2, 5, { alone: (i) => i > 0 }).r)).toEqual([]);
    expect(pairs(row([600, 100, 110], 2, 5).r)).toEqual([[1, 2]]);
    // the count step leaves them too, in a town whose last stage is no ribbon
    const open: Partial<GrowOptions> = { bandCm2: [0, 9 * HA] };
    expect(pairs(row([600, 100, 110], 0, 1, { ...open, alone: (i) => i > 0 }).r)).toEqual([]);
    // each of the two alone, the wide one not: neither goes into it, nor does either take the other in
    const { g } = row([600, 100, 110], 0, 1, open);
    const two = new Set([65_000, 75_500].map((x) => g.faces.findIndex((f) => Math.abs(f.centroid.x - x) < 1)));
    expect(two.has(-1)).toBe(false);
    expect(pairs(row([600, 100, 110], 0, 1, { ...open, alone: (i) => two.has(i) }).r)).toEqual([]);
    expect(pairs(row([600, 100, 110], 0, 1, open).r)).toEqual([[1, 2]]);
  });
});

describe('the scraps outside the last wall', () => {
  /** A row 331 m long and `deep` between a strip (below) and a plaza's ground, its lower edge a wall line or a setback line. */
  const plots = (deep: number, line: 'wall' | 'setback', lane: boolean, apart: boolean): { r: GrowResult; face: number } => {
    const a: GridArena = rectArena([0, 331], [0, 10, 10 + deep, 110 + deep], () => 'secondary', [{ i: 0, j: 0, owner: 'wall_strip:0-outer' }, { i: 0, j: 2, owner: 'plaza:0' }]);
    layChain(a.k, [P(0, 1000), P(33_100, 1000)], [{ role: line, entity: 'enceinte:0' }]);
    if (lane) {
      const y = (10 + deep / 2) * 100;
      layChain(a.k, [P(0, y), P(33_000, y)], [{ role: 'way', entity: 'way:lane' }]);
      a.ways.push(wayRecord('way:lane', 'lane'));
    }
    const g = graphOf(a);
    const c = mergeCells();
    const face = claimableOf(g).indexOf(true);
    const r = grow([], { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, stripOf: (i) => stripOwnerOf(g.faces[i]), count: 3, ...(apart ? { apart: () => true, apartScrapWidthCm: c.apartScrapWidthCm } : {}) });
    expect(r.grown.map((d) => d.faces)).toEqual([[face]]);
    return { r, face };
  };
  const gone = (x: { r: GrowResult }): boolean => x.r.scraps.length === 1;

  it('a face 331 m by 20 clear of the wall’s line is none, at that line it is one; inside the wall both are', () => {
    expect([mergeCells().scrapWidthCm, mergeCells().apartScrapWidthCm]).toEqual([2000, 1000]);
    expect(gone(plots(20, 'setback', false, true))).toBe(false);
    expect(gone(plots(20, 'wall', false, true))).toBe(true);
    expect([gone(plots(20, 'setback', false, false)), gone(plots(20, 'wall', false, false))]).toEqual([true, true]);
    // 9 m deep it is a scrap outside too
    expect(gone(plots(9, 'setback', false, true))).toBe(true);
  });

  it('a face 331 m by 42 at the wall’s line, a lane inside over its whole length, is none and stands on its own; inside the wall the lane counts', () => {
    const x = plots(42, 'wall', true, true);
    expect(gone(x)).toBe(false);
    expect([x.r.grown[0].mergedInto, x.r.belowFloor]).toEqual([-1, [0]]);
    // 19.8 m wide with the lane's two sides counted, 37 m without
    const { areaCm2, perimeterCm } = x.r.grown[0];
    expect((2 * areaCm2) / perimeterCm).toBeCloseTo(1977.5, 0);
    // both its sides are taken out: at 30 m with one of them left it would read 18.9 m
    expect(gone(plots(30, 'wall', true, true))).toBe(false);
    expect(gone(plots(42, 'wall', false, false))).toBe(false);
    expect(gone(plots(42, 'wall', true, false))).toBe(true);
  });
});
