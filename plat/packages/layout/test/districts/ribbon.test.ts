// S6 on a town whose last stage is a ribbon outside a wall (M0-e-04 hardening round S8), on made ground: the perimeter is
// the ribbon's own edge, loose rings beside it are land of the town, a part under 1 000 m² is no district's; the count law
// reads the land inside the last wall, where its seeds stand, and every district outside stands beside its count. The
// grower's half (what the floor's stop and the count step count, the scraps of a row of plots) is held on small grids; the
// real towns are ribbon-towns.test.ts's.
import { createRng, entityKey, CONCERNS, faceRings, isFaceLive, STAGES } from '@plat/kernel';
import { lineageHash, type Id } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { countLaw, grow, mergeCollinear, textLineage, type FaceGraph, type GrowOptions, type GrowResult, type GrowSeed, type S6Input, type S6Output, type SeedFeature, type SeedKind, type TurnStream } from '../../src/index.js';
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

  it('two loose rings, 1 ha and 0.4 ha: every face in them a district’s, neither a main road through the first nor a lane in the second parting it', () => {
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
    // the first is one on both sides of the road, though each half alone is under the floor
    expect(inRing.map((s) => s.size)).toEqual([1, 1]);
    expect(at(t, 1450, 480)).toBe(at(t, 1450, 520));
    expect(t.out.grow.merges.filter((m) => m.areaCm2 === 0.5 * HA).map((m) => m.by)).toEqual(['street']);
    // no district holds land of two of the three
    const s = sides(t);
    const [one, two] = inRing;
    for (const id of one) expect(two.has(id)).toBe(false);
    const ribbons = s.outside.filter((id) => !one.has(id) && !two.has(id));
    expect(ribbons.map((id) => Math.round(s.areaCm2(id) / 1e6))).toEqual([300, 300, 300]);
    expect([...one].map((id) => Math.round(s.areaCm2(id) / 1e6))).toEqual([100]);
    expect([...two].map((id) => Math.round(s.areaCm2(id) / 1e6))).toEqual([40]);
    // the ground between is the hinterland's
    for (const [x, y] of [[1350, 480], [1350, 520], [1450, 600], [1550, 520], [1440, 720]]) expect(at(t, x, y)).toBe(t.out.hinterland);
    // counted among the districts beside the law's; those inside the last wall as without them
    expect(t.out.report.apart.length).toBe(5);
    expect(s.outside.length).toBe(5);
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

const seedAt = (order: number, face: number, kind: SeedKind = 'remainder'): GrowSeed => ({ order, kind, face, lineage: textLineage(`seed:${String(order)}`), rate: 1 });
const stream: TurnStream = (lineage, turn) => createRng().stream(entityKey([1, 2, 3, 4], lineageHash({ arena: GROUND, unit: lineage, stage: STAGES.S6, epoch: 0, index: turn, reroll: 0 }), GROUND), STAGES.S6, CONCERNS['district.seed'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
const pairs = (r: GrowResult): [number, number][] => r.merges.map((m) => [m.from, m.into]);

/** One seed a cell (a remainder's, or of the kind given) of a row of cells 100 m high between main roads, the last `out` of them apart, behind a wall line (or none). */
function row(widths: readonly number[], out: number, count: number, over: Partial<GrowOptions> = {}, wall = true, kinds: Readonly<Record<number, SeedKind>> = {}): { g: FaceGraph; r: GrowResult } {
  const xs = widths.reduce<number[]>((x, w) => [...x, x[x.length - 1] + w], [0]);
  const a = rectArena(xs, [0, 100], () => 'primary');
  const w = xs[widths.length - out] * 100;
  if (out > 0 && wall) layChain(a.k, [P(w, 0), P(w, 10_000)], [{ role: 'wall', entity: 'enceinte:0' }]);
  const g = graphOf(a);
  const apart = new Set(widths.map((_, i) => i).filter((i) => i >= widths.length - out).map((i) => cell(a, g, i, 0)));
  const seeds = widths.map((_, i) => seedAt(i, cell(a, g, i, 0), kinds[i]));
  const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 100_000, leftoverRate: 1, scrapWidthCm: 0, apartScrapWidthCm: 0, pastBoundCm2: mergeCells().pastBoundCm2, count, apart: (i) => apart.has(i), ...over });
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

  it('in a loose ring the two sides of a main road go together as elsewhere, but for two at the floor or above; the count step leaves them', () => {
    const inRing: Partial<GrowOptions> = { alone: (i) => i > 0 };
    expect(pairs(row([600, 100, 110], 2, 5).r)).toEqual([[1, 2]]);
    // the smaller goes, on whichever hand it lies, and goes too where the other is no small one
    for (const [w, want] of [[[100, 110], [1, 2]], [[110, 100], [2, 1]], [[100, 650], [1, 2]], [[650, 100], [2, 1]]] as const) {
      expect(row([600, ...w], 2, 5, inRing).r.merges.map((m) => [m.from, m.into, m.by]), String(w)).toEqual([[...want, 'street']]);
    }
    expect(pairs(row([600, 510, 520], 2, 5, inRing).r)).toEqual([]);
    // the count step moves none of them, in a town whose last stage is no ribbon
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

describe('the most a district takes in, inside the last wall and outside: the band’s top and floor together', () => {
  // the band is 5 to 9 ha, so the bound is 14; a cell 100 m wide holds 1 ha
  const into = (widths: readonly number[], out: number, over: Partial<GrowOptions> = {}): [number, number][] => pairs(row([600, 610, ...widths], out, 5, over).r);

  it('a chain of small ones stops there: each merge is asked anew, with the one that comes counted', () => {
    // 8.9 ha takes 4.5 and holds 13.4; 4.6 more would be 18, and stands on its own
    const { r } = row([600, 610, 450, 890, 460], 3, 5);
    expect([pairs(r), r.belowFloor]).toEqual([[[2, 3]], [4]]);
    expect(r.grown[3].areaCm2).toBe(13.4 * HA);
    // a union of exactly 14 ha passes, one a metre wider does not
    expect(into([490, 910], 2)).toEqual([[2, 3]]);
    expect(into([490, 911], 2)).toEqual([]);
  });

  it('the first neighbour that holds it takes it, although another shares as long an edge or longer', () => {
    expect(into([1000, 450, 600], 3)).toEqual([[3, 4]]);
    // across passing edges too, on both sides of the wall: 450 m to the one of 10 ha above it, 100 to the one of 6 on its right
    const a = rectArena([0, 450, 1050], [0, 100, 323], () => 'secondary', [{ i: 1, j: 1, owner: 'plaza:0' }]);
    const g = graphOf(a);
    const seeds = [cell(a, g, 0, 1), cell(a, g, 0, 0), cell(a, g, 1, 0)].map((c, i) => seedAt(i, c));
    for (const out of [true, false]) {
      const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 0, count: 2, ...(out ? { apart: () => true, apartScrapWidthCm: 0 } : {}) });
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(out)).toEqual([[1, 2, 10_000, undefined]]);
    }
  });

  it('inside the wall too: the third of a chain stays, a union of exactly 14 ha passes', () => {
    for (const out of [0, 3]) {
      const { r } = row([480, 850, 490], out, 1);
      expect([pairs(r), r.belowFloor], String(out)).toEqual([[[0, 1]], [2]]);
    }
    expect(pairs(row([450, 890, 460], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([490, 910], 0, 1).r)).toEqual([[0, 1]]);
    expect(pairs(row([491, 910], 0, 1).r)).toEqual([]);
    // each side of the wall by itself
    expect(pairs(row([600, 480, 850, 490], 3, 5).r)).toEqual([[1, 2]]);
  });

  it('a scrap whose neighbour is too large goes on to a strip; with none it stands, told of no area under which it goes past', () => {
    for (const strip of [true, false]) {
      // 8 m by 100 between 14 ha across a street and a strip (or a plaza's ground)
      const a = rectArena([0, 1400, 1408, 1508], [0, 100], (d, i) => (d === 'x' && i === 1 ? 'primary' : 'secondary'), [{ i: 2, j: 0, owner: strip ? 'wall_strip:0-outer' : 'plaza:0' }]);
      const g = graphOf(a);
      const r = grow([0, 1].map((i) => seedAt(i, cell(a, g, i, 0))), { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, apartScrapWidthCm: 1000, stripOf: (i) => stripOwnerOf(g.faces[i]), count: 3, apart: () => true });
      expect([pairs(r), r.scraps.length, r.belowFloor], String(strip)).toEqual([[], strip ? 1 : 0, strip ? [] : [1]]);
    }
  });
});

/** A piece of land `w` by `h` m, which the lines laid in it part: its graph and the face at a point (m). */
function parted(w: number, h: number, lines: readonly (readonly (readonly [number, number])[])[]): { g: FaceGraph; at: (x: number, y: number) => number } {
  const a = rectArena([0, w], [0, h], () => 'secondary');
  lines.forEach((l, i) => {
    layChain(a.k, l.map(([x, y]) => P(x * 100, y * 100)), [{ role: 'way', entity: `way:lane${String(i)}` }]);
    a.ways.push(wayRecord(`way:lane${String(i)}`, 'lane'));
  });
  const g = graphOf(a);
  return { g, at: (x, y) => cell({ ...a, centre: () => P(x * 100, y * 100) }, g, 0, 0) };
}

describe('a district under 1 000 m² that nothing within the bound takes goes past it', () => {
  // the band 5 to 9 ha and the bound 14 again; cells 100 m deep, so 9 m of width are 900 m²
  it('to the one neighbour it has, although that is above the bound alone; 1 000 m² itself stays', () => {
    const { r } = row([9, 1450], 0, 1);
    expect(r.merges.map((m) => [m.from, m.into, m.areaCm2, m.by])).toEqual([[0, 1, 0.09 * HA, 'scrap']]);
    expect([r.grown[1].areaCm2, r.belowFloor]).toEqual([14.59 * HA, []]);
    expect(pairs(row([10, 1450], 0, 1).r)).toEqual([]);
    expect(mergeCells().pastBoundCm2).toBe(0.1 * HA);
    // only where the caller names such an area
    expect(pairs(row([9, 1450], 0, 1, { pastBoundCm2: undefined }).r)).toEqual([]);
  });

  it('to the least excess of two, ties to the lower order', () => {
    expect(pairs(row([1450, 9, 1420], 0, 1).r)).toEqual([[1, 2]]);
    expect(pairs(row([1420, 9, 1450], 0, 1).r)).toEqual([[1, 0]]);
    expect(pairs(row([1450, 9, 1450], 0, 1).r)).toEqual([[1, 0]]);
  });

  it('not while a neighbour within the bound takes it, by its own rule', () => {
    expect(pairs(row([1450, 9, 1380], 0, 1).r)).toEqual([[1, 2]]);
    // two within it: the first of two equal edges, not the smaller of the two
    const { r } = row([1380, 9, 1000], 0, 1);
    expect(r.merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'street']]);
  });

  it('outside the last wall alike, never across its line', () => {
    expect(pairs(row([600, 9, 1450], 2, 5).r)).toEqual([[1, 2]]);
    for (const [w, out] of [[[1450, 9], 1], [[9, 1450], 1]] as const) expect(pairs(row(w, out, 5).r), String(w)).toEqual([]);
  });

  it('although the floor’s merge has stopped by the count; a larger one waits', () => {
    // N_d 5 and three stand: nothing goes but what is so small, within the bound first, else past it
    expect(row([600, 9, 1450], 0, 5).r.merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'street']]);
    expect(row([1450, 9, 1450], 0, 5).r.merges.map((m) => [m.from, m.into, m.by])).toEqual([[1, 0, 'scrap']]);
    expect(pairs(row([600, 10, 1450], 0, 5).r)).toEqual([]);
  });

  it('a feature’s own district stays; it takes one in like any other', () => {
    for (const kind of ['market', 'temple'] as const) {
      expect(pairs(row([9, 1450], 0, 1, {}, true, { 0: kind }).r), kind).toEqual([]);
      expect(pairs(row([9, 1450], 0, 1, {}, true, { 1: kind }).r), kind).toEqual([[0, 1]]);
    }
  });

  it('is no longer counted: the count step joins no two others for its sake', () => {
    // three whole ones for N_d 2; with the 900 m² standing beside them they would be four
    expect(pairs(row([9, 1450, 600, 610], 0, 2).r)).toEqual([[0, 1]]);
  });

  it('ties to the longest shared edge, whatever the order', () => {
    // a row 100 m by 3 over two of 0.36 ha: 60 m of it over the one, 40 over the other, the ground under the first no one’s
    const { g, at } = parted(100, 93, [[[0, 90], [60, 90], [100, 90]], [[60, 90], [60, 30], [60, 0]], [[0, 30], [60, 30]]]);
    const none = at(30, 15);
    for (const turned of [false, true]) {
      const [wide, narrow] = turned ? [1, 0] : [0, 1];
      const seeds = [...(turned ? [at(80, 45), at(30, 60)] : [at(30, 60), at(80, 45)]), at(50, 91.5)].map((f, i) => seedAt(i, f));
      const r = grow(seeds, { graph: g, claimable: claimableOf(g).map((c, i) => c && i !== none) }, stream, { bandCm2: [0.1 * HA, 0.1 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, pastBoundCm2: 0.1 * HA, stripOf: () => null, count: 9 });
      expect([r.grown[wide].areaCm2, r.grown[narrow].areaCm2], String(turned)).toEqual([0.39 * HA, 0.36 * HA]);
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by])).toEqual([[2, wide, 6000, 'scrap']]);
    }
  });

  it('a union without a hole before the least; with none such the least, although it makes one', () => {
    // 10 m by 15 in the mouth of a face of 1.83 ha that lies round a plaza; to its right one of 2.76 ha, or no one’s ground
    const { g, at } = parted(500, 95, [[[210, 0], [210, 40], [210, 55], [210, 95]], [[210, 40], [200, 40], [100, 40], [100, 55], [200, 55], [210, 55]], [[200, 40], [200, 55]]]);
    const plaza = at(150, 47.5);
    for (const right of [true, false]) {
      const claimable = claimableOf(g).map((c, i) => c && i !== plaza && (right || i !== at(400, 47.5)));
      const seeds = [at(50, 47.5), at(205, 47.5), ...(right ? [at(400, 47.5)] : [])].map((f, i) => seedAt(i, f));
      const r = grow(seeds, { graph: g, claimable }, stream, { bandCm2: [0.1 * HA, 0.1 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, pastBoundCm2: 0.1 * HA, stripOf: () => null, count: 9 });
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(right)).toEqual([[1, right ? 2 : 0, right ? 1500 : 2000, 'scrap']]);
    }
  });
});

describe('a scrap with no other way crosses a reservation’s line', () => {
  /**
   * A row 3 m deep and 100 long, the river above it, below it two districts 60 m deep whose ground ends at `left` m, the line
   * between them and it a reservation's; `role` lays another line on the boundary with the wider of the two, or with the
   * narrower (`district_bound` with the perimeter's entity in `graphOf`, 'none'). The bound is far above both but where `topHa` is given.
   */
  const beside = (left: number, o: { deep?: number; role?: string; onNarrow?: boolean; above?: Id; line?: 'setback' | 'wall'; floorHa?: number; topHa?: number; count?: number } = {}): GrowResult => {
    const y = 6000 + (o.deep ?? 3) * 100;
    const a = rectArena([0, left, 100], [0, 60, y / 100, y / 100 + 50], () => 'secondary', [0, 1].map((i) => ({ i, j: 2, owner: o.above ?? 'plaza:0' })));
    layChain(a.k, [P(0, 6000), P(10_000, 6000)], [{ role: 'reserved', entity: 'plaza:0' }]);
    // two lots of ground beside each other, which nothing but this rule brings together
    layChain(a.k, [P(left * 100, 0), P(left * 100, 6000)], [{ role: 'bank', entity: 'water:river:1' }]);
    layChain(a.k, [P(0, y), P(10_000, y)], [o.above === undefined ? { role: 'bank', entity: 'water:river:0' } : { role: o.line ?? 'setback', entity: 'enceinte:0' }]);
    if (o.role !== undefined) layChain(a.k, left > 50 !== (o.onNarrow ?? false) ? [P(0, 6000), P(left * 100, 6000)] : [P(left * 100, 6000), P(10_000, 6000)], [{ role: o.role, entity: o.role === 'district_bound' ? 'none' : 'line:0' }]);
    const g = graphOf(a);
    const c = mergeCells();
    const seeds = [seedAt(0, cell(a, g, 0, 0)), seedAt(1, cell(a, g, 1, 0)), seedAt(2, cell(a, g, 0, 1))];
    return grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [(o.floorHa ?? 0.2) * HA, o.topHa === undefined ? 1e15 : o.topHa * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, pastBoundCm2: c.pastBoundCm2, stripOf: (i) => stripOwnerOf(g.faces[i]), count: o.count ?? 9 });
  };

  it('to the district it shares the longest boundary with, on whichever side it lies', () => {
    for (const [left, taker] of [[60, 0], [40, 1]] as const) {
      const r = beside(left);
      expect(r.merges, String(left)).toEqual([{ from: 2, into: taker, sharedCm: 6000, areaCm2: 0.03 * HA, by: 'scrap' }]);
      expect([r.scraps, r.belowFloor]).toEqual([[], []]);
    }
  });

  it('never across water, the wall’s line or the perimeter: the other one takes it; across a setback line too it goes', () => {
    for (const role of ['bank', 'shore', 'wall', 'wall_gate', 'district_bound']) for (const [left, other] of [[60, 1], [40, 0]] as const) {
      expect(pairs(beside(left, { role })), `${role} ${String(left)}`).toEqual([[2, other]]);
    }
    expect(pairs(beside(60, { role: 'setback' }))).toEqual([[2, 0]]);
  });

  it('past the bound by the same lines: the narrower takes it, but across water, the wall’s line or the perimeter the wider; a strip before both', () => {
    // 0.36 and 0.24 ha, a bound of 0.2
    const past = { floorHa: 0.1, topHa: 0.1 };
    for (const [left, narrow, wide] of [[60, 1, 0], [40, 0, 1]] as const) {
      expect(beside(left, past).merges.map((m) => [m.into, m.sharedCm, m.by]), String(left)).toEqual([[narrow, 4000, 'scrap']]);
      expect(pairs(beside(left, { ...past, role: 'setback', onNarrow: true }))).toEqual([[2, narrow]]);
      for (const role of ['bank', 'shore', 'wall', 'wall_gate', 'district_bound']) expect(pairs(beside(left, { ...past, role, onNarrow: true })), `${role} ${String(left)}`).toEqual([[2, wide]]);
    }
    for (const line of ['setback', 'wall'] as const) {
      const r = beside(60, { ...past, above: 'wall_strip:0-inner', line });
      expect([r.merges, r.scraps.map((x) => [x.strip, x.acrossWall])], line).toEqual([[], [['wall_strip:0-inner', line === 'wall']]]);
    }
  });

  it('a strip goes before it, and what is no scrap stays', () => {
    // on its own side, and across the wall's line too
    for (const line of ['setback', 'wall'] as const) {
      const r = beside(60, { above: 'wall_strip:0-inner', line });
      expect([r.merges, r.scraps.map((x) => [x.strip, x.acrossWall])], line).toEqual([[], [['wall_strip:0-inner', line === 'wall']]]);
    }
    // 35 m deep: 2 × 0.35 ha ÷ 270 m is 26 m, over a scrap's 20; under the floor all the same, and at N_d 1 no stop holds it
    const wide = beside(50, { deep: 35, floorHa: 0.36, count: 1 });
    expect(wide.grown[2].areaCm2).toBe(0.35 * HA);
    expect([wide.merges, wide.scraps, wide.belowFloor]).toEqual([[], [], [0, 1, 2]]);
  });

  it('a union without a hole first; with none such the longest, although it makes one', () => {
    // the cell of 10 m by 15 closes the first one's ring round the plaza, or joins the one to its right (15 m for 20)
    for (const x of [true, false]) {
      const plaza = (i: number, j: number): { i: number; j: number; owner: Id } => ({ i, j, owner: 'plaza:0' });
      const a = rectArena([0, 100, 200, 210, 310], [0, 40, 55, 95], () => 'secondary', [plaza(1, 1), plaza(3, 0), plaza(3, 2), ...(x ? [] : [plaza(3, 1)])]);
      layChain(a.k, [P(20_000, 4000), P(21_000, 4000), P(21_000, 5500), P(20_000, 5500)], [{ role: 'reserved', entity: 'plaza:0' }]);
      const g = graphOf(a);
      const seeds = [cell(a, g, 0, 0), cell(a, g, 2, 1), ...(x ? [cell(a, g, 3, 1)] : [])].map((f, i) => seedAt(i, f));
      const r = grow(seeds, { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [0.05 * HA, 1e15], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: 2000, stripOf: () => null, count: 9 });
      expect(r.merges.map((m) => [m.from, m.into, m.sharedCm, m.by]), String(x)).toEqual([[1, x ? 2 : 0, x ? 1500 : 2000, 'scrap']]);
    }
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

  /**
   * A row 331 m long in two halves with a plain line between, along a strip: the wall's line under `touch` m of it, half in each
   * half, the strip's setback line under the rest; `lane` a lane that ends in the second half.
   */
  const touching = (touch: number, o: { deep?: number; lane?: boolean; apart?: boolean } = {}): GrowResult => {
    const deep = o.deep ?? 20;
    const a: GridArena = rectArena([0, 165, 331], [0, 10, 10 + deep, 110 + deep], () => 'secondary', [0, 1].flatMap((i) => [{ i, j: 0, owner: 'wall_strip:0-outer' as Id }, { i, j: 2, owner: 'plaza:0' as Id }]));
    const [from, to] = [16_500 - touch * 50, 16_500 + touch * 50];
    layChain(a.k, [P(0, 1000), P(from, 1000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    layChain(a.k, [P(from, 1000), P(16_500, 1000), P(to, 1000)], [{ role: 'wall', entity: 'enceinte:0' }]);
    layChain(a.k, [P(to, 1000), P(33_100, 1000)], [{ role: 'setback', entity: 'enceinte:0' }]);
    if (o.lane !== false) {
      const y = (10 + deep / 2) * 100;
      layChain(a.k, [P(33_100, y), P(17_000, y)], [{ role: 'way', entity: 'way:lane' }]);
      a.ways.push(wayRecord('way:lane', 'lane'));
    }
    const g = graphOf(a);
    const c = mergeCells();
    const r = grow([], { graph: g, claimable: claimableOf(g) }, stream, { bandCm2: [5 * HA, 9 * HA], compactnessMin: 0, turnLimit: 1000, leftoverRate: 1, scrapWidthCm: c.scrapWidthCm, stripOf: (i) => stripOwnerOf(g.faces[i]), count: 3, ...(o.apart === false ? {} : { apart: () => true, apartScrapWidthCm: c.apartScrapWidthCm }) });
    expect(r.grown.map((d) => d.faces.length)).toEqual([2]);
    return r;
  };

  it('a row of plots 20 m deep that touches the wall’s line for 20 m or less stands: by its lane and the short touch both', () => {
    // 18.9 m wide, its lane's sides out: over 10 and under 20. The touch is summed over the two faces, the setback beside it not read
    for (const touch of [7, 20]) {
      const r = touching(touch);
      expect([r.scraps, r.belowFloor], String(touch)).toEqual([[], [0]]);
    }
    for (const touch of [21, 40, 300]) expect(touching(touch).scraps.length, String(touch)).toBe(1);
    // with no lane it is a bare corner, whatever the touch
    for (const touch of [7, 20, 40]) expect(touching(touch, { lane: false }).scraps.length, String(touch)).toBe(1);
    // 9 m deep it is under the 10 m that it is asked instead
    expect(touching(7, { deep: 9 }).scraps.length).toBe(1);
  });

  it('inside the last wall a row with a lane and a short touch is asked 20 m, its lane counted', () => {
    // 24 m deep: 14 m wide with the lane's sides, 22 without
    expect(touching(7, { deep: 24, apart: false }).scraps.length).toBe(1);
    expect(touching(7, { deep: 24, apart: false, lane: false }).scraps.length).toBe(0);
  });
});
