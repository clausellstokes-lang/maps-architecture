// Land that no block holds (M0-b-03, hardening round S14, line 4; queue row Q405, with Q291 and Q220): every part of a face at the floor of a
// cut's child is a block, a face without land for a plot is none, and what is left over is told with its area. Hand faces between streets
// of 6 m under the test's own bands (support.ts): the floor is 12 m, and 0.58 of it for the largest circle; the least block 30 m².
import { err, STAGES, type LatticePoint, type LineageHash } from '@plat/kernel';
import { addressOf, lineageHash } from '@plat/model';
import { describe, expect, it } from 'vitest';
import { edgeReader, insidePart, partsOf } from '../../../src/infill/plan/edge.js';
import { AT_THE_SWITCH, type DistrictPlan, type PlanHow } from '../../../src/infill/plan/ladder.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import { faceUnanswered } from '../../../src/infill/plan/prove.js';
import { starFixture } from '../fabric/star.js';
import { GROUND, P, runFixture, twoDistricts, type Fixture } from '../fabric/support.js';
import { BANDS, drawing, handFace, joined, planOf, ringArea, type Corner } from './support.js';

const REAR = { tables: { interior: drawing('rearPlots') } };
const BACK = { tables: { interior: drawing('backLane') } };
/** S8's way with both switches of this file off. */
const BEFORE: Partial<PlanHow> = { ...AT_THE_SWITCH, everyPart: false, noCrumb: false };
const box = (w: number, h: number): Fixture => handFace([[[0, 0], [w, 0], [w, h], [0, h]]], [], [Math.round(w / 2), Math.round(h / 2)]);
const now = (f: Fixture, patch: Parameters<typeof planOf>[2] = REAR): DistrictPlan => planOf(f, AT_THE_SWITCH, patch);
const m2 = (p: DistrictPlan): number[] => p.blockFaces.map((b) => Math.round(ringArea(b.kerb) / 1e4));

/** What a plan's streets leave of one of its faces, part by part. */
function edgeOf(p: DistrictPlan, face: number): ReturnType<typeof partsOf> {
  const r = edgeReader(PARTS, true)(p.town, face);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return partsOf(r.value);
}
const keyed = (unit: LineageHash, index: number, stage: typeof STAGES.S6 | typeof STAGES.S8 = STAGES.S8): LineageHash => lineageHash({ arena: GROUND, unit, stage, epoch: 0, index, reroll: 0 });
/** The key of the one face a district begins as. */
const rootOf = (f: Fixture): LineageHash => keyed(keyed(f.districts[0].lineage as LineageHash, 0, STAGES.S6), 0);

describe('a face without land for a plot is no block (`noCrumb`)', () => {
  it.each([
    ['10 m x 9 m: 12 m² of land', 1000, 900, { kind: 'crumb', areaCm2: 120_000 }, 'block'],
    ['50 m x 5 m: its streets meet over it', 5000, 500, { kind: 'empty', areaCm2: 0 }, 'empty'],
  ] as const)('%s', { timeout: 60_000 }, (_, w, h, remnant, outcome) => {
    const p = now(box(w, h));
    expect(p.report.remnants).toEqual([remnant]);
    expect([p.blocks, p.blockFaces, p.minted, p.stopped, p.report.blocks]).toEqual([[], [], [], [], 0]);
    expect([p.report.builtAreaCm2, p.report.residueAreaCm2, p.report.residueShare, p.report.warnings]).toEqual([0, 0, 0, {}]);
    expect(p.ended).toEqual([{ face: 0, block: -1 }]);
    expect(faceUnanswered(p)).toBeNull();
    // Its line stays among the faces, with the stop it drew.
    expect(p.report.faces).toMatchObject([{ depth: 0, outcome, facesAfter: 1 }]);
    const before = planOf(box(w, h), BEFORE, REAR);
    expect(p.report.faces).toEqual(before.report.faces);
    expect(p.report.stops).toEqual(before.report.stops);
    expect([before.report.blocks, before.blockFaces.length, before.report.remnants]).toEqual([1, 1, []]);
  });

  it('the bound is the narrowest plot at the band\'s shallowest depth, 2.5 m x 12 m: from there on it is a block, at any width', { timeout: 60_000 }, () => {
    // 5.99 m, 6 m and 6.01 m of land beside 5 m: 29.95, 30 and 30.05 m².
    expect([1199, 1200, 1201].map((w) => [now(box(w, 1100)).report.blocks, now(box(w, 1100)).report.remnants.map((x) => x.areaCm2)])).toEqual([[0, [599 * 500]], [1, []], [1, []]]);
    // 44 m x 4 m: narrower than the floor of a cut's child, and the only land of its face.
    const p = now(box(5000, 1000));
    expect([m2(p), p.report.remnants]).toEqual([[176], []]);
  });

  it('a face whose road edge cannot be read keeps its block and its warning', { timeout: 60_000 }, () => {
    const unread: PlanParts = { ...PARTS, exactRegionOfRecord: () => err('E_OUT_OF_RANGE', 'buffer') };
    const p = planOf(box(1000, 900), AT_THE_SWITCH, REAR, 0, unread);
    expect(p.blockFaces).toMatchObject([{ how: 'unresolved', kerb: [], seeds: [] }]);
    expect([p.report.warnings, p.report.remnants, p.report.builtAreaCm2]).toEqual([{ W_BLOCK_EDGE_UNREAD: 1 }, [], 1000 * 900]);
  });

  it('a quarter of crumbs alone has no block and is refused nothing', { timeout: 60_000 }, () => {
    const f = box(1000, 900);
    const { blocks, lanes, infill } = runFixture(f, { districts: f.input.districts.map((d) => ({ ...d, bands: BANDS })) });
    expect([blocks, lanes, infill.blockFaces, infill.report.refused]).toEqual([[], [], [], []]);
    expect(infill.report.districts).toMatchObject([{ blocks: 0, remnants: [{ kind: 'crumb', areaCm2: 120_000 }] }]);
  });
});

describe('every part of a face at the floor is a block of its own (`everyPart`)', () => {
  /** The strip, a field of 31 m on the right and a small one on the left. */
  const three = (small: number): Fixture => joined(15_000, 2300, 3100, 3100, small);

  it.each([
    ['18 m wide', 2400, [2452, 627, 326], []],
    ['11 m wide, under the floor', 1700, [2452, 627], [{ kind: 'part', areaCm2: 1_230_639 }]],
    ['12.1 m wide, a hair over it', 1810, [2452, 627, 148], []],
  ] as const)('three parts, the small one %s', { timeout: 60_000 }, (_, small, land, remnants) => {
    const p = now(three(small));
    expect(m2(p)).toEqual(land);
    expect(p.report.remnants).toEqual(remnants);
    expect(p.counts.further).toEqual({ stopped: land.length - 1, cut: 0, under: remnants.length, blocks: 0 });
    expect([p.report.blocks, p.lanes.length]).toEqual([land.length, 0]);
    expect(p.blockFaces.flatMap((b) => b.land)).toEqual([]);
    // The land of the face, all of it: what the blocks hold and what is told as left over.
    const all = edgeOf(p, 0).reduce((s, x) => s + ringArea(x.rings[0]), 0);
    expect(p.report.builtAreaCm2 + p.report.remnants.reduce((s, x) => s + x.areaCm2, 0)).toBe(all);
    // Each a record of its own: its id by its rank under the face's key, its stop, its seed in its own edge.
    const K = rootOf(three(small));
    const keys = [K, keyed(K, 7), keyed(K, 8)].slice(0, land.length);
    expect(p.blockFaces.map((b) => b.block)).toEqual(keys.map((k) => addressOf('block', k, GROUND)));
    expect(p.blocks.map((b) => b.id)).toEqual(p.blockFaces.map((b) => b.block));
    expect(p.blockFaces.map((b) => b.stop?.lineage)).toEqual(keys);
    for (const b of p.blockFaces) expect(b.seeds.map((q) => insidePart([b.kerb], q))).toEqual([true]);
    expect(p.ended).toEqual([{ face: 0, block: 0 }]);
    // The block the face was planned on is the one it was.
    const before = planOf(three(small), BEFORE, REAR);
    expect(p.blocks[0]).toEqual(before.blocks[0]);
    expect({ ...p.blockFaces[0], land: [] }).toEqual({ ...before.blockFaces[0], land: [] });
    expect(before.report.blocks).toBe(1);
  });

  it('the floor is asked of the circle too: a bent arm 4.8 m wide in a box of 21 m is no block', { timeout: 60_000 }, () => {
    const [a, b] = [15_000, 15_800];
    const bent: Corner[] = [[0, 0], [a, 0], [a, 900], [b, 900], [b, 500], [b + 3000, 500], [b + 3000, 3500], [b + 1920, 3500], [b + 1920, 1580], [b, 1580], [b, 1400], [a, 1400], [a, 2300], [0, 2300]];
    const p = now(handFace([bent], [], [1000, 1000]));
    const arm = edgeOf(p, 0)[1];
    expect(ringArea(arm.rings[0])).toBeGreaterThan(1_500_000);
    expect([p.report.blocks, p.report.remnants]).toEqual([1, [{ kind: 'part', areaCm2: ringArea(arm.rings[0]) }]]);
  });

  it('a part under the floor takes no rank, though it is the larger: the one at the floor is the first after the face', { timeout: 60_000 }, () => {
    // On the right 54 m x 9 m, on the left 18 m x 18 m.
    const f = joined(15_000, 2300, 6000, 1500, 2400);
    const p = now(f);
    expect([m2(p), p.report.remnants.map((x) => Math.round(x.areaCm2 / 1e4))]).toEqual([[2452, 326], [488]]);
    expect(p.blockFaces[1].block).toBe(addressOf('block', keyed(rootOf(f), 7), GROUND));
  });

  it('the part a face is planned on is asked nothing: a strip under the floor beside a smaller field at it', { timeout: 60_000 }, () => {
    const p = now(joined(15_000, 1500, 3100, 3100));
    expect(m2(p)).toEqual([1298, 627]);
    expect(p.report.remnants).toEqual([]);
  });

  it('a part cut at its turn, and one that goes with a child face: each piece of land is held once, or told once', { timeout: 60_000 }, () => {
    // A field of 90 m, cut at its turn, and a small part under the floor, which is read in the child face that has it.
    const p = now(joined(15_000, 2300, 9000, 9000, 1700));
    expect(p.counts.further).toMatchObject({ cut: 1, blocks: 0 });
    expect(p.report.remnants.filter((x) => x.areaCm2 === 1_230_639)).toHaveLength(1);
    expect(p.counts.further.under).toBe(p.report.remnants.length);
    // Every part of every face as it stands: one block's, or a remnant of its area.
    const loose = p.report.remnants.map((x) => x.areaCm2);
    for (const face of p.town.net.faces.keys()) {
      for (const part of edgeOf(p, face)) {
        const holders = p.blockFaces.filter((b) => b.seeds.some((q) => insidePart(part.rings, q)));
        const left = loose.indexOf(ringArea(part.rings[0]));
        expect([holders.length, holders.length === 0 ? left >= 0 : true], `face ${String(face)}`).toEqual([holders.length === 0 ? 0 : 1, true]);
        if (holders.length === 0) loose.splice(left, 1);
      }
    }
    expect(loose).toEqual([]);
    expect(faceUnanswered(p)).toBeNull();
  });

  it('a child face whose land is recorded but for parts under the floor has none of its own', { timeout: 60_000 }, () => {
    // The field of 36 m is cut at this seed, and one half of it, 215 m², is narrower than the floor and stands beside the strip.
    const p = planOf(joined(15_000, 2300, 3600, 3600, undefined, 3), AT_THE_SWITCH, BACK);
    expect(p.counts.further).toEqual({ stopped: 0, cut: 1, under: 1, blocks: 0 });
    expect(p.report.remnants).toEqual([{ kind: 'part', areaCm2: 2_147_639 }]);
    expect(p.ended).toEqual([{ face: 0, block: 0 }, { face: 0, block: -1 }, { face: 1, block: 1 }]);
    expect(m2(p)).toEqual([2450, 581]);
  });

  it('a further part has its interior as any block has: the half its own back lane cuts from the face is that block\'s', { timeout: 60_000 }, () => {
    const p = planOf(joined(15_000, 2300, 3100, 3100), AT_THE_SWITCH, BACK);
    expect(p.blocks.map((b) => b.interior)).toEqual(['rear_plots', 'back_lane']);
    expect(p.lanes).toHaveLength(1);
    expect(p.blockFaces[1].seeds).toHaveLength(2);
    expect(p.blockFaces[1].land.map((x) => x.kind)).toEqual(['half', 'half']);
    expect(p.ended).toEqual([{ face: 0, block: 0 }, { face: 1, block: 1 }]);
    expect(faceUnanswered(p)).toBeNull();
    // Both fields cut, with back lanes in what is left of them: every face of the copy is answered for.
    const q = planOf(joined(15_000, 2300, 5600, 5600, 5600), AT_THE_SWITCH, BACK);
    expect(q.counts.further.cut).toBe(2);
    expect(q.blocks.some((b) => b.interior === 'back_lane')).toBe(true);
    expect(new Set(q.ended.map((x) => x.face))).toEqual(new Set(q.town.net.faces.keys()));
    expect(faceUnanswered(q)).toBeNull();
  });

  it('no other name moves: the blocks, lanes, junctions and portals of the plan without the two switches keep theirs', { timeout: 120_000 }, () => {
    const ids = (p: DistrictPlan): { readonly blocks: string[]; readonly nets: string[] } => ({
      blocks: p.blockFaces.filter((b) => ringArea(b.kerb) >= 300_000).map((b) => `${b.block} ${JSON.stringify(b.kerb.map((q: LatticePoint) => [q.x, q.y]))}`),
      nets: [...p.lanes.flatMap((l) => [l.id, ...l.junctions, ...l.portals.map(String)]), ...p.junctions.map((j) => j.id)],
    });
    let more = 0;
    for (const f of [joined(15_000, 2300, 3100, 3100, 2400), joined(15_000, 2300, 9000, 9000, 1700), joined(5600, 5600, 3100, 3100, 2400), twoDistricts(), ...Array.from({ length: 12 }, (_, i) => starFixture(i + 1))]) {
      const [on, before] = [ids(now(f)), ids(planOf(f, BEFORE, REAR))];
      expect(before.blocks.filter((x) => !on.blocks.includes(x))).toEqual([]);
      expect(before.nets.filter((x) => !on.nets.includes(x))).toEqual([]);
      more += on.blocks.length - before.blocks.length;
    }
    expect(more).toBeGreaterThan(3);
  });
});
