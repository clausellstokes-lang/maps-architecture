// The ladder on the copy (src/infill/plan/ladder.ts; M0-b-03, hardening round S11, lines 1, 4, 5 and 6), on hand districts:
// the count of a face, the readings that refuse, the names, the keys of the cutting tree, the parts of a face.
// bench/test/plan-first/ holds the whole ladder to the arena's. The bands are the test's own (support.ts): no depth of a table is here.
import { err, ok, pointLocate, splitThrough, STAGES, type LatticePoint, type LineageHash } from '@plat/kernel';
import { addressOf, lineageHash, mint, type Id } from '@plat/model';
import { describe, expect, it } from 'vitest';
import type { GranularityBands, S8Output } from '../../../src/index.js';
import { edgeReader, insidePart, partsOf, type Rings } from '../../../src/infill/plan/edge.js';
import { crossesPart, faceWith, PLACE, type DistrictPlan, type PlanHow } from '../../../src/infill/plan/ladder.js';
import { poleOf } from '../../../src/infill/plan/judge.js';
import { PARTS, type PlanParts } from '../../../src/infill/plan/parts.js';
import { faceUnanswered } from '../../../src/infill/plan/prove.js';
import type { SpineRule } from '../../../src/infill/plan/refused.js';
import type { Town } from '../../../src/infill/plan/town.js';
import { starFixture } from '../fabric/star.js';
import { ARENA, fixture, GROUND, needleWedge, P, runFixture, twoDistricts, type Fixture, type FixtureWay } from '../fabric/support.js';
import { BANDS, drawing, exactEdge, joined, lanePoints, PART_CM2, planOf, ringArea } from './support.js';

const SQUARE = 16_000;
const ringOf = (points: readonly (readonly [number, number])[], widthCm = 600): FixtureWay => ({ id: 'way:ring', cls: 'secondary', widthCm, points: points.map(([x, y]) => P(x, y)), closed: true });
const square = (seed: number, extraL1?: Parameters<typeof fixture>[3]): Fixture =>
  fixture(60_000, [ringOf([[0, 0], [SQUARE, 0], [SQUARE, SQUARE], [0, SQUARE]])], [{ seeds: [P(5000, 5000)], prosperity: 0.3, density: 0.5 }], { seed, ...extraL1 });
/** No spine is drawn, so a lane is a cut of the ladder's rungs alone. */
const REAR = { tables: { interior: drawing('rearPlots') } };
const at = (plan: DistrictPlan, v: number): string => `${String(plan.town.net.x[v])},${String(plan.town.net.y[v])}`;

/** The road edge of a face of a copy as it stands. */
function readEdge(town: Town, face: number): Rings {
  const r = edgeReader(PARTS, false)(town, face);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return r.value;
}

/** S8 on the arena with a fixture's districts under the test's bands and the exact edge. */
function onArena(f: Fixture, patch: Parameters<typeof runFixture>[1] = {}): S8Output {
  return runFixture(f, { ...ARENA, faults: { kerbRead: exactEdge }, seams: f.seams, ...patch, districts: f.input.districts.map((d) => ({ ...d, bands: BANDS })) });
}

describe('the count of a face (line 1)', () => {
  it('the needle wedge\'s first face: 3 calls as the arena counts them, 1 by the lanes written for it; the same cut', { timeout: 300_000 }, () => {
    const off = planOf(needleWedge());
    const on = planOf(needleWedge(), { ownCount: true });
    expect(off.report.rungs.filter((r) => r.face === off.report.faces[0].face).map((r) => [r.rung, r.outcome, r.why])).toEqual([['pre', 'refused', 'landing'], ['antenna', 'refused', 'needle'], ['a', 'cut', undefined]]);
    expect([off.report.faces[0].kernelCalls, on.report.faces[0].kernelCalls]).toEqual([3, 1]);
    expect(lanePoints(on)).toEqual(lanePoints(off));
    expect({ ...on.report, faces: [] }).toEqual({ ...off.report, faces: [] });
    expect(on.counts.most, 'the tries of a face stay told').toBe(2);
    // On the arena: the same record, call for call.
    const a = onArena(needleWedge());
    expect(off.report).toEqual(a.infill.report.districts[0]);
    expect(Math.max(...on.report.faces.map((x) => x.kernelCalls))).toBe(1);
    expect(on.report.faces.reduce((n, x) => n + x.kernelCalls, 0), 'one a lane').toBe(on.report.lanes);
  });

  it('Q290, line 4: stars 281 and 340 under the MFCG preset cost at most one call a face, where the swapped children cost 35 and 87', { timeout: 300_000 }, () => {
    // The two stars meet the swap at the plot depths the row was found with (the table before M0-s-02 S2), handed to both ladders.
    const bands: GranularityBands = { frontageM: [6.779907975460123, 10.299846625766872], depthM: [19.819785276073618, 32.59969325153374] };
    for (const [n, today] of [[281, 35], [340, 87]] as const) {
      const f = starFixture(n);
      const patch = { preset: 'MFCG' as const, bands };
      const calls = (how: Partial<PlanHow>): number => Math.max(...planOf(f, how, patch).report.faces.map((x) => x.kernelCalls));
      expect(calls({ cutOnLeft: true }), `star ${String(n)}`).toBeLessThanOrEqual(1);
      // With the reading off the plan is the arena ladder's, the cuts of rungs (a) and (b) squared at the end among its rungs.
      const own = starFixture(n);
      const arena = runFixture(own, { ...ARENA, faults: { kerbRead: exactEdge }, preset: 'MFCG', districts: own.input.districts.map((d) => ({ ...d, bands })) });
      expect(planOf(f, {}, patch).report).toEqual(arena.infill.report.districts[0]);
      // That the arena's ladder is over the bar of 6 is what is held.
      expect(calls({}), `star ${String(n)}, as today: ${String(today)} measured`).toBeGreaterThan(6);
    }
  });
});

describe('what is read, and what is named', () => {
  /** The parts with the n-th reading of a road edge refused (from 1). */
  const unread = (n: number): PlanParts => {
    let reads = 0;
    return { ...PARTS, exactRegionOfRecord: (r) => ((reads += 1) === n ? err('E_OUT_OF_RANGE', 'buffer') : PARTS.exactRegionOfRecord(r)) };
  };

  it('a child whose edge cannot be read refuses its cut as `kerb-unread`, a face whose own cannot stands unresolved', { timeout: 300_000 }, () => {
    const p = planOf(needleWedge(), {}, {}, 0, unread(2));
    expect(p.report.rungs[1]).toMatchObject({ rung: 'antenna', outcome: 'refused', why: 'kerb-unread' });
    expect(p.report.faces[0]).toMatchObject({ kernelCalls: 3, outcome: 'cut' });
    const q = planOf(needleWedge(), {}, {}, 0, unread(1));
    expect(q.report.rungs[0]).toMatchObject({ rung: 'unresolved', outcome: 'block', why: 'E_OUT_OF_RANGE buffer' });
    expect(q.blockFaces[0]).toMatchObject({ how: 'unresolved', kerb: [], seeds: [] });
  });

  it('an id or a lineage taken already goes to the mint, whose collision rule names it', { timeout: 300_000 }, () => {
    const f = square(5);
    const free = planOf(f, {}, REAR);
    expect(free.counts.renamed).toBe(0);
    // A stranger holds the first lane's lineage, another the second's id.
    const [one, two] = free.lanes.map((l) => free.minted.find((m) => m.id === l.id)) as { id: Id; lineage: LineageHash }[];
    const live = [...(f.input.live ?? []), { id: 'way:stranger', lineage: one.lineage }, { id: two.id, lineage: [1, 2] as unknown as LineageHash }];
    const held = planOf(f, {}, { ...REAR, live });
    expect(held.counts.renamed).toBeGreaterThanOrEqual(2);
    const g = square(5);
    const a = onArena(g, { live, tables: REAR.tables });
    expect(held.lanes.map((l) => l.id)).toEqual(a.lanes.map((w) => w.id));
    expect(held.lanes[1].id).toBe(`${two.id}~1`);
    const again = mint([{ kind: 'way', key: { arena: GROUND, unit: cellKey(f), stage: STAGES.S8, epoch: 0, index: 1, reroll: 0 } }], live, [], f.input.seedKey)[0].identity.id;
    expect(held.lanes[0].id).toBe(again);
  });
});

// ---- the keys of the cutting tree (line 5) ------------------------------------------------------------------------------------------

const keyed = (unit: LineageHash, index: number, stage: number = STAGES.S8): LineageHash => lineageHash({ arena: GROUND, unit, stage: stage as typeof STAGES.S8, epoch: 0, index, reroll: 0 });
/** The key of a district's first cell. */
const cellKey = (f: Fixture, i = 0): LineageHash => keyed(f.districts[i].lineage as LineageHash, 0, STAGES.S6);

/** Every face of a plan's tree by its address, from the root down: each its key. */
function treeOf(plan: DistrictPlan, root: LineageHash): Map<string, LineageHash> {
  const known = new Set([...plan.report.faces, ...plan.report.stops].map((x) => x.face));
  const out = new Map<string, LineageHash>();
  const walk = (key: LineageHash): void => {
    const face = addressOf('face', key, GROUND);
    if (!known.has(face)) return;
    out.set(face, key);
    for (const i of [1, 2, 7, 8, 9]) walk(keyed(key, i));
  };
  walk(root);
  return out;
}

/** The face whose cut each lane is, in the lanes' order. */
const facesOfLanes = (plan: DistrictPlan): string[] => plan.report.rungs.filter((r) => r.outcome === 'cut' || r.outcome === 'slit').map((r) => r.face);

/** Every id of a plan that is not what its place in the tree says. */
function misnamed(plan: DistrictPlan, root: LineageHash): string[] {
  const tree = treeOf(plan, root);
  const id = (kind: string, face: string, index: number): Id => addressOf(kind, keyed(tree.get(face) as LineageHash, index), GROUND);
  const bad: string[] = [];
  if (tree.size !== plan.report.faces.length) bad.push(`${String(plan.report.faces.length - tree.size)} faces off the tree`);
  facesOfLanes(plan).forEach((face, i) => {
    const l = plan.lanes[i];
    if (l.id !== id('way', face, PLACE.lane)) bad.push(`lane ${l.id}`);
    l.on.ends.forEach((end, e) => {
      if (end.fresh && l.junctions[e] !== id('junction', face, 3 + e)) bad.push(`junction ${l.junctions[e]}`);
      if (l.portals[e] !== null && l.portals[e] !== id('portal', face, 5 + e)) bad.push(`portal ${String(l.portals[e])}`);
    });
  });
  for (const b of plan.blockFaces) if (b.stop !== null && b.block !== addressOf('block', b.stop.lineage, GROUND)) bad.push(`block ${b.block}`);
  return bad;
}

/** What hangs on the faces under one key: their stop draws, the draws of their rungs, their lanes, junctions and blocks. */
function under(plan: DistrictPlan, root: LineageHash): unknown {
  const tree = treeOf(plan, root);
  const lanes = facesOfLanes(plan).flatMap((face, i) => (tree.has(face) ? [plan.lanes[i]] : []));
  return {
    stops: plan.report.stops.filter((s) => tree.has(s.face)),
    rungs: plan.report.rungs.filter((r) => tree.has(r.face)),
    lanes: lanes.map((l) => [l.id, l.cls, l.widthCm, l.on.cut.vertices.map((v) => at(plan, v)), l.junctions]),
    blocks: plan.blockFaces.filter((b) => b.stop !== null && tree.has(b.stop.face)),
    interiors: plan.blocks.filter((b) => plan.blockFaces.some((x) => x.block === b.id && x.stop !== null && tree.has(x.stop.face))),
  };
}

describe('the keys of the cutting tree (Q241)', () => {
  const root = (f: Fixture): LineageHash => keyed(cellKey(f), 0);
  const TREE = { byTree: true };

  it('a face\'s key is its parent\'s and its place; a block is its face; a lane, its junctions and its portals have places of their own in the face\'s cut', { timeout: 300_000 }, () => {
    expect(PLACE).toEqual({ lane: 0, children: 1, junctions: 3, portals: 5, furtherPart: 6 });
    const f = square(3);
    const p = planOf(f, TREE, REAR);
    expect(p.report.lanes).toBeGreaterThan(20);
    expect(misnamed(p, root(f))).toEqual([]);
    expect(p.blockFaces.every((b) => b.stop !== null)).toBe(true);
    // On a seam: portals, and a back lane's and an alley's own places.
    const g = twoDistricts();
    let portals = 0;
    for (const treatment of ['backLane', 'throughAlley'] as const) {
      const q = planOf(g, TREE, { tables: { interior: drawing(treatment) } });
      expect(misnamed(q, root(g))).toEqual([]);
      expect(q.report.rungs.some((r) => r.rung === 'deep' && r.outcome === 'cut')).toBe(true);
      expect(new Set([...q.minted.map((m) => String(m.lineage))]).size).toBe(q.minted.length);
      portals += q.lanes.flatMap((l) => l.portals).filter((x) => x !== null).length;
    }
    expect(portals).toBeGreaterThan(3);
  });

  /** The two halves of the root's cut. */
  const halves = (f: Fixture): [LineageHash, LineageHash] => [keyed(root(f), 1), keyed(root(f), 2)];

  /** `square(3)` with a junction row of an earlier stage on the ring road at q. */
  const withRow = (q: LatticePoint): Fixture =>
    square(3, {
      extraL1: (k, plat) => {
        const r = k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 }, stage: STAGES.S5, rederivesFrom: STAGES.S5, workLimit: 1_000_000 }, (o) => {
          const hit = pointLocate(plat, GROUND, 1, q);
          return hit.on === 'edge' ? splitThrough(o, hit.edge, q, { role: 'junction', entity: 'junction:given' }) : err('E_INVARIANT', 'no edge there');
        });
        if (!r.ok) throw new Error(r.detail);
      },
    });
  /** The parts with one cut refused, the n-th of a plan (from 1). */
  const refusing = (n: number): PlanParts => {
    let cuts = 0;
    return { ...PARTS, cutNet: (...args) => ((cuts += 1) === n ? err('E_NOT_TWO_CROSSINGS', 'refused by the test') : PARTS.cutNet(...args)) };
  };

  it('one junction added in one half, or one cut refused there, leaves every draw and every id of the other half as it was; on the running count it moves them', { timeout: 300_000 }, () => {
    const f = square(3);
    const [first, second] = halves(f);
    const p = planOf(f, TREE, REAR);
    expect(facesOfLanes(p)[0]).toBe(addressOf('face', root(f), GROUND));
    // Where a lane of the first half ends on the ring road, a junction row stands already.
    const tree = treeOf(p, first);
    const road = p.town.lineOf.get('way:ring') as number;
    const end = p.lanes.flatMap((l, i) => (tree.has(facesOfLanes(p)[i]) ? l.on.ends.map((e, k) => ({ e, id: l.junctions[k] })) : [])).find(({ e }) => e.fresh && e.junction.arms[0] === road);
    if (end === undefined) throw new Error('no lane of the first half ends on the ring road');
    const given = withRow(P(p.town.net.x[end.e.vertex], p.town.net.y[end.e.vertex]));
    const q = planOf(given, TREE, REAR);
    expect(q.lanes.map((l) => l.id), 'the same lanes').toEqual(p.lanes.map((l) => l.id));
    expect(q.junctions).toEqual(p.junctions.filter((j) => j.id !== end.id));
    expect(q.lanes.flatMap((l) => l.junctions).filter((id) => id === 'junction:given')).toHaveLength(1);
    expect(under(q, second)).toEqual(under(p, second));
    expect((under(p, second) as { lanes: unknown[] }).lanes.length).toBeGreaterThan(5);

    // The second cut tried is refused: the first half's own.
    const r = planOf(f, TREE, REAR, 0, refusing(2));
    expect(lanePoints(r)[0]).toBe(lanePoints(p)[0]);
    expect(under(r, first)).not.toEqual(under(p, first));
    expect(under(r, second)).toEqual(under(p, second));

    // On the running count: the row where the first lane ends on the ring road, and no block keeps its name and its ground.
    const blocks = (plan: DistrictPlan): string[] => plan.blockFaces.map((x) => `${x.block} ${JSON.stringify(x.kerb)}`);
    const count = planOf(f, {}, REAR);
    const on = count.lanes[0].on.ends.find((e) => e.fresh && e.junction.arms[0] === road);
    if (on === undefined) throw new Error('the first lane ends on no ring road');
    const moved = blocks(planOf(withRow(P(count.town.net.x[on.vertex], count.town.net.y[on.vertex])), {}, REAR));
    expect(blocks(count).filter((id) => moved.includes(id))).toEqual([]);
    expect(blocks(q)).toEqual(blocks(p));
  });

  it('a junction two lanes share belongs to the cut that made it; the later lane adds its arm and no name', { timeout: 300_000 }, () => {
    // Over seeds, a plan with a junction of its own on which a lane of another face ended.
    for (let seed = 1; seed <= 60; seed += 1) {
      const f = square(seed);
      const p = planOf(f, TREE, REAR);
      const shared = p.junctions.find((j) => j.arms.length > 2);
      if (shared === undefined) continue;
      const [maker, adder] = shared.arms.slice(1).map((arm) => p.lanes.findIndex((l) => l.id === arm));
      expect(adder).toBeGreaterThan(maker);
      const face = facesOfLanes(p);
      expect(face[maker]).not.toBe(face[adder]);
      const key = treeOf(p, root(f)).get(face[maker]) as LineageHash;
      const e = p.lanes[maker].junctions.indexOf(shared.id);
      expect(shared.id).toBe(addressOf('junction', keyed(key, PLACE.junctions + e), GROUND));
      expect(p.lanes[adder].junctions).toContain(shared.id);
      expect(p.lanes[adder].on.ends.find((x) => !x.fresh)).toBeDefined();
      // Without the later lane it is the same junction, one arm less.
      const cuts = p.report.rungs.length; // no more cuts than rungs: the adder's own try is one of them
      for (let n = 1; n <= cuts; n += 1) {
        const q = planOf(f, TREE, REAR, 0, refusing(n));
        if (q.lanes.some((l) => l.id === p.lanes[adder].id && l.junctions.includes(shared.id)) || !q.lanes.some((l) => l.id === p.lanes[maker].id)) continue;
        const again = q.junctions.find((j) => j.id === shared.id);
        if (again === undefined) continue;
        expect(again.arms).toEqual(shared.arms.slice(0, 2));
        return;
      }
    }
    throw new Error('no plan with a shared junction');
  });
});

// ---- the parts of a face (line 6) ------------------------------------------------------------------------------------------------------

describe('a face whose road edge stands in several parts (Q220)', () => {
  /** Every part of a face in its turn: with `everyPart`, as S8 has it, a block of its own; without it an entry of its block. */
  const LISTED = { byTree: true, allLand: true, settled: true };
  const ALL = { ...LISTED, everyPart: true };
  /** All land recorded, each piece once: a block's own and its further parts. */
  const pieces = (p: DistrictPlan): { block: Id; kind: string; seed: LatticePoint; kerb: readonly LatticePoint[] }[] =>
    p.blockFaces.flatMap((b) => [{ block: b.block, kind: 'block', seed: b.seeds[0], kerb: b.kerb }, ...b.land.map((x) => ({ block: b.block, kind: x.kind as string, seed: x.seed, kerb: x.kerb }))]);
  /** Has every place of a field a piece of land, and one alone? */
  const heldOnce = (p: DistrictPlan, places: readonly LatticePoint[]): number[] => places.map((q) => pieces(p).filter((x) => inside(x.kerb, q)).length);
  const inside = (r: readonly LatticePoint[], q: LatticePoint): boolean => {
    let c = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) if (r[i].y > q.y !== r[j].y > q.y && q.x < ((r[j].x - r[i].x) * (q.y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) c = !c;
    return c;
  };

  it('the largest is cut: the other goes with the child face that holds it and is found there', { timeout: 300_000 }, () => {
    // A strip too narrow to cut (23 m between street centres) and a field of a little more land, which is cut first.
    const f = joined(15_000, 2300, 5600, 5600);
    const p = planOf(f, ALL, REAR);
    expect(p.report.faces[0].outcome).toBe('cut');
    expect(p.lanes.every((l) => l.on.cut.vertices.every((v) => p.town.net.x[v] >= 15_800)), 'only the field is cut').toBe(true);
    expect(heldOnce(p, [P(7500, 1150)])).toEqual([1]);
    const today = planOf(f, { byTree: true }, REAR);
    // The strip is the larger part of a child: today it is the block, and what is left of the field there is lost.
    expect(pieces(today).length).toBeLessThan(pieces(p).length);
    expect(p.counts.further).toEqual({ stopped: 1, cut: 0, under: 0, blocks: 0 });
    expect(pieces(p).every((x) => x.kind === 'block' && inside(x.kerb, x.seed))).toBe(true);
    // Without `everyPart` the same pieces, that one in its block's list.
    const listed = planOf(f, LISTED, REAR);
    expect(listed.counts.further).toEqual({ stopped: 1, cut: 0, under: 0, blocks: 1 });
    expect(pieces(listed).map((x) => x.kerb)).toEqual(pieces(p).map((x) => x.kerb));
    const land = pieces(listed).filter((x) => x.kind === 'further');
    expect(land.map((x) => ringArea(x.kerb) >= PART_CM2)).toEqual([true]);
    expect(land.every((x) => inside(x.kerb, x.seed))).toBe(true);
  });

  it('the largest stops: it is the block, whole and recorded once; the other is cut under the key of the face at index 7, and its pieces are blocks', { timeout: 300_000 }, () => {
    const f = joined(15_000, 2300, 5500, 5500);
    const p = planOf(f, ALL, REAR);
    const K = keyed(cellKey(f), 0);
    const [strip, field] = [P(7500, 1150), P(18_550, 2750)];
    expect(p.report.faces.slice(0, 2).map((x) => [x.face, x.outcome])).toEqual([[addressOf('face', K, GROUND), 'block'], [addressOf('face', keyed(K, 7), GROUND), 'cut']]);
    expect(p.lanes[0].id).toBe(addressOf('way', keyed(keyed(K, 7), 0), GROUND));
    expect(p.blockFaces[0].block).toBe(addressOf('block', K, GROUND));
    expect(misnamed(p, K)).toEqual([]);
    expect(p.counts.further).toMatchObject({ stopped: 0, cut: 1, under: 0 });
    // The strip is one piece of land, as it was, and no block of a child face is it again.
    expect(heldOnce(p, [strip])).toEqual([1]);
    const plain = planOf(f, { byTree: true }, REAR);
    expect(p.blockFaces[0].kerb).toEqual(plain.blockFaces[0].kerb);
    expect(plain.report.blocks, 'today the field is nobody\'s').toBe(1);
    expect(heldOnce(plain, [field])).toEqual([0]);
    expect(p.report.blocks).toBe(p.report.lanes + 2);
    // Every part of every face's road edge above the bound holds one seed.
    const { town } = p;
    for (const face of town.net.faces.keys()) {
      for (const part of partsOf(readEdge(town, face)).filter((x) => x.twiceCm2 >= 2 * PART_CM2)) expect(pieces(p).filter((x) => insidePart(part.rings, x.seed)).length, `face ${String(face)}`).toBe(1);
    }
  });

  it('without `everyPart`: a part under the bound is counted and not recorded; one that stops is an entry of its block, without an interior of its own', { timeout: 300_000 }, () => {
    const small = planOf(joined(15_000, 2300, 2400, 2400), LISTED, REAR);
    expect(small.counts.further).toEqual({ stopped: 0, cut: 0, under: 1, blocks: 0 });
    expect(pieces(small)).toHaveLength(1);
    // 35 m: larger than the bound and, at this seed, under the depth drawn for its stop.
    const f = joined(15_000, 2300, 3100, 3100);
    const p = planOf(f, LISTED, { tables: { interior: drawing('backLane') } });
    expect(p.counts.further).toMatchObject({ stopped: 1, blocks: 1 });
    expect(p.report.blocks).toBe(1);
    const further = pieces(p).filter((x) => x.kind === 'further');
    expect(further).toHaveLength(1);
    expect(inside(further[0].kerb, P(17_300, 1550))).toBe(true);
    // Its turn draws a stop of its own and no interior: no spine lies in it.
    expect(p.report.stops.map((s) => s.outcome)).toEqual(['block', 'block']);
    expect(p.report.stops[1].lineage).toEqual(keyed(keyed(cellKey(f), 0), 7));
    expect(p.report.rungs.filter((r) => r.rung === 'deep')).toHaveLength(1);
    expect(p.lanes.every((l) => l.on.cut.vertices.every((v) => p.town.net.x[v] <= 15_000))).toBe(true);
    // Three parts on one face, one above the bound and one below it.
    const q = planOf(joined(15_000, 2300, 3100, 3100, 2400), LISTED, REAR);
    expect(q.counts.further).toEqual({ stopped: 1, cut: 0, under: 1, blocks: 1 });
    expect(heldOnce(q, [P(7500, 1150), P(17_300, 1550), P(-2000, 1200)])).toEqual([1, 1, 0]);
  });

  it('every face is written down as it ended: its block, a spine\'s two halves theirs, or no land of its own; once unless a further part was cut (round S12, line 2)', { timeout: 300_000 }, () => {
    /** The faces of a plan that hold a seed, each with the block that seed is recorded for. */
    const holders = (p: DistrictPlan): [number, number][] =>
      p.blockFaces.flatMap((b, i) => [...b.seeds, ...b.land.map((x) => x.seed)].map((q): [number, number] => [faceWith(p.town, PARTS, q, -1), i]));
    const once = (p: DistrictPlan): void => {
      expect(p.ended.map((x) => x.face).sort((a, b) => a - b)).toEqual([...p.town.net.faces.keys()]);
      // A face with a further part holds that part's block too, and is written down as the block it was planned on.
      const held = holders(p);
      for (const { face, block } of p.ended) if (block >= 0) expect(held).toContainEqual([face, block]);
      for (const [face] of held) expect(p.ended.find((x) => x.face === face)?.block).toBeGreaterThanOrEqual(0);
      const beside = new Set(held.filter(([face, block]) => !p.ended.some((x) => x.face === face && x.block === block)).map(([, block]) => block));
      expect(beside.size).toBe(p.counts.further.stopped);
    };
    // Back lanes: each half of a split block is that block.
    const g = twoDistricts();
    const lanes = planOf(g, { byTree: true }, { tables: { interior: drawing('backLane') } });
    once(lanes);
    const split = lanes.blockFaces.findIndex((b) => b.seeds.length === 2);
    expect(split).toBeGreaterThanOrEqual(0);
    expect(lanes.ended.filter((x) => x.block === split)).toHaveLength(2);
    // A further part that goes with a child, and one that stops: each face once.
    once(planOf(joined(15_000, 2300, 5600, 5600), ALL, REAR));
    const stops = planOf(joined(15_000, 2300, 3100, 3100), ALL, { tables: { interior: drawing('backLane') } });
    expect(stops.counts.further).toMatchObject({ stopped: 1, cut: 0 });
    once(stops);
    // The strip stops and the field beside it is cut: the face ends as the strip's, and is taken up again.
    const cut = planOf(joined(15_000, 2300, 5500, 5500), ALL, REAR);
    expect(cut.counts.further.cut).toBe(1);
    expect(cut.ended[0]).toEqual({ face: 0, block: 0 });
    expect(new Set(cut.ended.map((x) => x.face))).toEqual(new Set(cut.town.net.faces.keys()));
    expect(cut.ended.filter((x) => x.face === 0).length).toBeGreaterThan(1);
    expect(faceUnanswered(cut)).toBeNull();
    // A child face of that cut whose land is all recorded has none of its own.
    const wide = planOf(joined(15_000, 2300, 3600, 3600, undefined, 3), ALL, REAR);
    expect(wide.ended.filter((x) => x.block === -1).length).toBeGreaterThan(0);
    expect(faceUnanswered(wide)).toBeNull();
  });

  it('a cut that would cross land recorded already is refused `part`', { timeout: 300_000 }, () => {
    const part = [[P(0, 0), P(100, 0), P(100, 100), P(0, 100)]];
    expect(crossesPart([P(-10, 50), P(110, 50)], part), 'through it').toBe(true);
    expect(crossesPart([P(50, 50), P(60, 60)], part), 'within it').toBe(true);
    expect(crossesPart([P(-10, 0), P(110, 0)], part), 'along its edge').toBe(false);
    expect(crossesPart([P(-10, -5), P(110, -5)], part)).toBe(false);
    expect(crossesPart([P(50, 50), P(110, 50)], [...part, [P(40, 40), P(40, 60), P(60, 60), P(60, 40)]]), 'from a hole of it outwards').toBe(true);

    // In the ladder: the road edge of the face is handed in, its largest part reaching below the other one, so that a cut
    // of that one runs across it to the street.
    const f = fixture(60_000, [ringOf([[0, 0], [16_000, 0], [16_000, 7000], [0, 7000]], 2400)], [{ seeds: [P(5000, 2000)], prosperity: 0.3, density: 0.5 }]);
    const block = [P(300, 100), P(15_700, 100), P(15_700, 1800), P(300, 1800)];
    const other = [P(300, 1900), P(4700, 1900), P(4700, 6900), P(300, 6900)];
    const edges: PlanParts = { ...PARTS, exactRegionOfRecord: (r) => (r.rings[0].length === 4 ? ok([block, other]) : PARTS.exactRegionOfRecord(r)) };
    const p = planOf(f, ALL, REAR, 0, edges);
    expect(p.report.stops.map((x) => x.outcome)).toEqual(['block', 'cut']);
    expect(p.report.rungs.filter((r) => r.why === 'part').length).toBeGreaterThan(0);
    expect(p.lanes).toEqual([]);
    expect(p.blockFaces.map((x) => [x.kerb, x.land])).toEqual([[block, []], [other, []]]);
    expect(planOf(f, LISTED, REAR, 0, edges).blockFaces.map((x) => [x.kerb, x.land.map((y) => y.kerb)])).toEqual([[block, [other]]]);
  });
});

// ---- the seed of an edge read again (round S12, line 3) ----------------------------------------------------------------------------------

describe('the seed of a piece whose edge is read again (`record`)', () => {
  /** Bands of these cases: a face under 40 m stops, one over 62 m is cut, one between them by its draw; a half is 20 m wide or more. */
  const bands: GranularityBands = { frontageM: [6, 10], depthM: [20, 31] };
  const V = P(0, 5000);
  /** A corner of a field of twelve sides whose top corner is V, by its angle at the centre. */
  const corner = (r: number, deg: number): LatticePoint => P(Math.round(r * Math.cos((deg * Math.PI) / 180)), V.y - r + Math.round(r * Math.sin((deg * Math.PI) / 180)));
  const thin = (id: Id, ...points: LatticePoint[]): FixtureWay => ({ id, cls: 'lane', widthCm: 100, points });
  /**
   * The field of twelve sides, streets 1 m wide round it, and above it a second field that has V as a corner: a hand rule lays its
   * back lane from V straight up. Two streets end at V, so the lane keeps its round end there, which reaches into the corner of the first
   * field, near its largest circle. With `strip` the first field is a part of a larger face: a strip lies below it, joined to
   * it by a passage no wider than the bands of its two streets.
   */
  const fields = (r: number, seed: number, strip: boolean): Fixture => {
    const [right, left] = [corner(r, 60), corner(r, 120)];
    const [down, up] = [[30, 0, -30, -60], [240, 210, 180, 150]].map((angles) => angles.map((a) => corner(r, a)));
    const bottom = V.y - 2 * r;
    const above = thin('way:above', right, P(5000, right.y), P(5000, 8700), P(-5000, 8700), P(-5000, left.y), left);
    const round = strip
      ? [
          thin('way:right', V, right, ...down, P(250, bottom)),
          thin('way:left', P(-250, bottom), ...up, left, V),
          { ...thin('way:gateRight', P(250, bottom), P(250, bottom - 800)), widthCm: 600 },
          { ...thin('way:gateLeft', P(-250, bottom - 800), P(-250, bottom)), widthCm: 600 },
          thin('way:strip', P(250, bottom - 800), P(8000, bottom - 800), P(8000, bottom - 3100), P(-8000, bottom - 3100), P(-8000, bottom - 800), P(-250, bottom - 800)),
        ]
      : [thin('way:right', V, right, ...down, P(0, bottom)), thin('way:left', P(0, bottom), ...up, left, V)];
    return fixture(60_000, [...round, above], [{ seeds: [P(0, strip ? bottom - 2000 : V.y - r), P(0, 7000)], prosperity: 0.3, density: 0.5 }], { seed });
  };
  const fromV: SpineRule = (b) => ({
    next: (refused) => (refused === null && b.centre.y > V.y ? [{ origin: { x: V.x, y: V.y + 1500 }, dir: { x: 0, y: 1 }, as: b.drawn }] : []),
    refused: 'rear_plots', lands: () => true,
  });

  it.each([['a block\'s own', false, 2000], ['one of its further parts of land', true, 2400]] as const)('%s: a cut of the neighbour moves the edge after the piece stopped, and its seed is the pole of the finished part, not the old one', { timeout: 300_000 }, (_, strip, r) => {
    const plan = (seed: number, settled: boolean): DistrictPlan => planOf(fields(r, seed, strip), { spines: fromV, allLand: strip, settled }, { bands, tables: { interior: drawing('backLane') } });
    // As a further part the field is between the two depths: the first seed whose draw stops it.
    let seed = 1;
    while (strip && seed < 40 && plan(seed, false).counts.further.stopped !== 1) seed += 1;
    const [off, on] = [plan(seed, false), plan(seed, true)];
    const centre = P(0, V.y - r);
    const piece = (p: DistrictPlan): { readonly seed: LatticePoint; readonly kerb: readonly LatticePoint[] } => {
      const all = p.blockFaces.flatMap((b) => (strip ? b.land.filter((x) => x.kind === 'further') : [{ seed: b.seeds[0], kerb: b.kerb }]));
      const held = all.filter((x) => insidePart([x.kerb], centre));
      expect(held).toHaveLength(1);
      return held[0];
    };
    expect(on.lanes.map((l) => [l.chain[0], l.chain[l.chain.length - 1].x])).toEqual([[V, 0]]);
    expect(on.report).toEqual(off.report);
    expect(piece(on).kerb).not.toEqual(piece(off).kerb);
    const { town } = on;
    const part = [...town.net.faces.keys()].flatMap((face) => partsOf(readEdge(town, face))).find((x) => insidePart(x.rings, piece(off).seed));
    if (part === undefined) throw new Error('no part of the finished edge holds the old seed');
    expect(piece(on).kerb).toEqual(part.rings[0]);
    expect(piece(on).seed).toEqual(poleOf(part.rings));
    expect(piece(on).seed).not.toEqual(piece(off).seed);
  });
});
