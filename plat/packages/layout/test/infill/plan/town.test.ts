// M0-b-03, hardening round S10: the copy a district is planned on (src/infill/plan/town.ts), on a hand town. Every value
// is written out here; the arena is asked beside it where a lane changed it. bench/test/plan-first/ holds the same readings
// to the arena on whole derivations.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { attachIndex, createKernel, createPlat, outgoing, pointLocate, splitThrough, STAGES, type Cm, type Kernel, type KernelResult, type KernelTx, type LatticePoint, type Overlay, type Plat } from '@plat/kernel';
import type { Id, Portal, Seam } from '@plat/model';
import { readFace } from '../../../../kernel/src/arr/kerb.js';
import { chainRuns, portalGap, spinePortals, spineWidthsOf } from '../../../src/index.js';
import { PARTS } from '../../../src/infill/plan/parts.js';
import { cutLane, lineEnds, readDistrict, runPortals, seamAt, undoLane, wholeLine, type Town, type TownLane } from '../../../src/infill/plan/town.js';
import { CELLS, facesOf, GROUND, P } from '../fabric/support.js';


const REACH = (w: number): number => portalGap(CELLS, w, 400);
const W = 40_000;
const H = 30_000;
const [A, B, C, D] = ['district:a', 'district:b', 'district:c', 'district:d'];
const BATCH: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S8 }, stage: STAGES.S8, rederivesFrom: STAGES.S8, workLimit: 10_000_000 };

/**
 * Two districts south of `way:north`, A west and B east of the arterial `way:art`, and two north of it, C west and D
 * east of `way:up`. A and B stand on a shore; B is closed on the east by a way of level 0 with a width, `way:quay`, and halved by
 * `way:mid`; A holds a closed way, `way:isle`. `way:north` begins 100 m west of A, where `way:top` passes, and on `way:top`,
 * 3 m from there, a lane of C has left a portal; another, of B, stands on the arterial. The shapes (the closing check's of
 * round S10): `stub`, a dead-end street in A where a wall of level 1 ends too; `twoStreets`, the seam of A and B over the
 * arterial and `way:mid`; `loop` and `loopDown`, a way with a loop hanging off a vertex of its own.
 */
function town(shape?: 'stub' | 'twoStreets' | 'loop' | 'loopDown'): { plat: Plat; k: Kernel; widths: Map<Id, number>; seams: Seam[] } {
  const plat = createPlat(GROUND, { widthCm: 60_000 as Cm, heightCm: 60_000 as Cm, aspect: 1, marginShare: 0.3 });
  attachIndex(plat, { gridCellCm: 5000 });
  const widths = new Map<Id, number>();
  const k = createKernel(new Map([[GROUND, plat]]), { spineWidths: spineWidthsOf(widths) });
  const write = (level: 0 | 1, op: (o: Overlay) => KernelResult<unknown>): void => {
    const r = k.tx({ ...BATCH, level }, op);
    if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  };
  const way = (level: 0 | 1, id: Id, widthCm: number, points: readonly LatticePoint[], closed = false): void => {
    widths.set(id, widthCm);
    write(level, (o) => k.geom.insertChain(o, points, [{ role: 'way', entity: id }], 'mandatory', { closed }));
  };
  write(0, (o) => k.geom.insertChain(o, [P(-60_000, -60_000), P(60_000, -60_000), P(60_000, 60_000), P(-60_000, 60_000)], [{ role: 'margin', entity: 'terrain:t' }], 'mandatory', { closed: true }));
  write(0, (o) => k.geom.insertChain(o, [P(-5000, 0), P(45_000, 0)], [{ role: 'shore', entity: 'water:sea' }], 'mandatory'));
  way(0, 'way:quay', 900, [P(W, 0), P(W, H)]);
  way(1, 'way:west', 600, [P(0, 0), P(0, H)]);
  way(1, 'way:north', 800, [P(-10_000, H), P(W, H)]);
  way(1, 'way:art', 1000, [P(20_000, 0), P(20_000, H)]);
  way(1, 'way:mid', 420, [P(20_000, 15_000), P(W, 15_000)]);
  way(1, 'way:top', 700, [P(-10_000, H - 8000), P(-10_000, H + 10_000), P(W, H + 10_000), P(W, H)]);
  way(1, 'way:up', 500, [P(10_000, H), P(10_000, H + 10_000)]);
  way(1, 'way:isle', 300, [P(11_000, 6000), P(11_000, 9000), P(8000, 9000), P(8000, 6001)], true);
  if (shape === 'stub') {
    way(1, 'way:stub', 400, [P(0, 24_000), P(4000, 24_000)]);
    write(1, (o) => k.geom.insertChain(o, [P(4000, 24_000), P(4000, 27_000)], [{ role: 'wall', entity: 'wall:w' }], 'mandatory'));
  }
  if (shape === 'loop' || shape === 'loopDown') {
    const y = shape === 'loop' ? 12_000 : 16_000;
    way(1, 'way:loop', 400, [P(0, y), P(3000, y)]);
    way(1, 'way:loop', 400, shape === 'loop' ? [P(3000, y), P(6000, 13_000), P(6000, 15_000), P(3000, 15_000)] : [P(3000, y), P(6000, y), P(6000, 12_000), P(3000, 12_000)], true);
  }
  const row = (at: LatticePoint, role: 'portal' | 'junction', entity: Id): void => write(1, (o) => {
    const hit = pointLocate(plat, GROUND, 1, at);
    const h = hit.on === 'edge' ? hit.edge : hit.on === 'vertex' ? outgoing(plat, hit.vertex)[0] : -1;
    return splitThrough(o, h, at, { role, entity });
  });
  row(P(-10_000, H + 300), 'portal', 'portal:c');
  row(P(20_000, 10_000), 'portal', 'portal:b');
  row(P(20_000, 10_000), 'junction', 'junction:b');
  const own = (owner: Id, ...inside: LatticePoint[]): void => write(1, (o) => k.geom.setOwner(o, inside.map((q) => {
    const hit = pointLocate(plat, GROUND, 1, q);
    if (hit.on !== 'face') throw new Error(`${owner}: no face`);
    return hit.face;
  }), owner));
  own(A, P(5000, 20_000));
  own(B, P(30_000, 20_000), P(30_000, 5000));
  own(C, P(0, H + 5000));
  own(D, P(30_000, H + 5000));
  const seam = (sides: [Id, Id | null], ways: readonly Id[], portals: readonly Portal[] = []): Seam => ({
    id: `seam:${sides.map((d) => (d ?? '-').slice(-1)).join('')}`, sides, edges: ways.map((id) => ({ chain: { role: 'way', entity: id }, type: 'way', wayClass: 'secondary', widthCm: (widths.get(id) ?? 0) as Cm, hard: false })), portals: [...portals],
  });
  const portal = (id: Id, wayId: Id, widthCm: number, by: Id): Portal => ({ id, wayId, class: 'lane', widthCm: widthCm as Cm, at: { role: 'portal', entity: id }, bearing: 0 as never, from: 'baseLane', by });
  return {
    plat, k, widths,
    seams: [seam([A, B], shape === 'twoStreets' ? ['way:art', 'way:mid'] : ['way:art'], [portal('portal:b', 'way:b', 420, B)]), seam([A, C], ['way:north']), seam([A, D], ['way:north']), seam([B, D], ['way:north']), seam([C, D], ['way:up']), seam([C, null], ['way:top'], [portal('portal:c', 'way:c', 400, C)])],
  };
}

const f = town();
const read = (district: Id): Town => readDistrict(f.plat, GROUND, district, f.widths, f.seams, PARTS);
const at = (q: LatticePoint): string => `${String(q.x)},${String(q.y)}`;
const line = (t: Town, id: string): number => t.lineOf.get(id) ?? -1;
const runs = (t: Town, id: string): string[][] => t.lines[line(t, id)].runs.map((r) => r.points.map(at));
const vertexOf = (t: Town, q: LatticePoint): number => t.net.x.findIndex((x, v) => x === q.x && t.net.y[v] === q.y);
const portalsOf = (t: Town, id: string): unknown => {
  const r = runPortals(t, line(t, id), 0, REACH);
  return [r.bounding, r.portals.map((q) => `${at(q.at as LatticePoint)} ${String(q.laneWidthCm)}`)];
};
const print = (t: Town): string => JSON.stringify(t, (k, v: unknown) => (k === 'undo' ? undefined : v instanceof Map ? [...v] : v));
const face = (t: Town, q: LatticePoint): number =>
  t.net.faces.findIndex((_, i) => PARTS.ringsOfNet(t.net, i).every((ring, r) => PARTS.insideNetRing(t.net, ring, 2 * q.x, 2 * q.y) === (r === 0)));

/** A lane of the copy through a point of the face it cuts. */
function lane(t: Town, id: string, inside: LatticePoint, points: readonly LatticePoint[], spines: readonly [string, string]): TownLane {
  const r = cutLane(t, PARTS, face(t, inside), points, { id, widthCm: 360, spines: [line(t, spines[0]), line(t, spines[1])] });
  if (!r.ok) throw new Error(`${id}: ${r.code} ${r.detail}`);
  return r.value;
}

describe('a district read once', () => {
  it('each way that bounds or touches it is one line, whole; a way that only passes a far end of one is held beside them; a shore is none', () => {
    const a = read(A);
    expect(a.lines.map((l) => [l.id, l.touches, l.halfWidthCm])).toEqual([
      ['way:art', true, 500], ['way:isle', true, 150], ['way:mid', true, 210], ['way:north', true, 400], ['way:up', true, 250], ['way:west', true, 300], ['way:quay', false, 450], ['way:top', false, 350],
    ]);
    expect(runs(a, 'way:north')).toEqual([['-10000,30000', '0,30000', '10000,30000', '20000,30000', '40000,30000']]);
    expect(runs(a, 'way:art')).toEqual([['20000,0', '20000,10000', '20000,15000', '20000,30000']]);
    expect(runs(a, 'way:isle')).toEqual([['11000,6000', '11000,9000', '8000,9000', '8000,6001', '11000,6000']]);
    // A point of a line names the net's vertex on the district's rings, and no other.
    expect(a.lines[line(a, 'way:north')].runs[0].points.map((q) => q.vertex >= 0)).toEqual([false, true, true, true, false]);
    // B's quay is a way of level 0 with a width: a line. Without a width it is none, and nor is the shore under any width.
    const b = read(B);
    expect(b.lines.map((l) => l.id)).toEqual(['way:art', 'way:mid', 'way:north', 'way:quay', 'way:top']);
    expect(b.lines[line(b, 'way:quay')].halfWidthCm).toBe(450);
    const bare = new Map([...f.widths].filter(([id]) => id !== 'way:quay' && id !== 'way:mid').concat([['water:sea', 500]]));
    const c = readDistrict(f.plat, GROUND, B, bare, f.seams, PARTS);
    expect(c.lines.map((l) => l.id)).toEqual(['way:art', 'way:mid', 'way:north', 'way:top']);
    expect(c.lines[line(c, 'way:mid')].halfWidthCm, 'a way of level 1 without a width').toBe(0);
  });

  it('an end is a junction where another line of level 1 passes and no way ends: not on a shore, not on a way of level 0, not at a corner', () => {
    const ends = (t: Town, id: string): unknown => lineEnds(t, line(t, id), 0);
    const a = read(A);
    expect(ends(a, 'way:west'), 'a shore, the north street').toEqual([false, true]);
    expect(ends(a, 'way:north'), 'a far passing street, a far corner').toEqual([true, false]);
    expect(ends(a, 'way:up')).toEqual([true, true]);
    expect(ends(a, 'way:isle')).toEqual([false, false]);
    expect(ends(read(B), 'way:mid'), 'the arterial, the quay').toEqual([true, false]);
  });

  it('a wall of level 1 that merely ends at a street\'s tip makes no junction of it, as the kernel reads it', () => {
    const g = town('stub');
    const a = readDistrict(g.plat, GROUND, A, g.widths, g.seams, PARTS);
    expect(lineEnds(a, line(a, 'way:stub'), 0)).toEqual([true, false]);
    const kernel = facesOf(g.plat, A).flatMap(({ face: part }) => {
      const kerb = readFace(g.plat, part, spineWidthsOf(g.widths));
      return [...kerb.spines.values(), ...kerb.through].filter((s) => s.chain.entity === 'way:stub').map((s) => s.lines[0].junction);
    });
    expect(kernel).toEqual([[true, false]]);
  });

  it('a seam of two streets with a portal on one: the other carries none of it, as `spinePortals` reads it', () => {
    const g = town('twoStreets');
    const b = readDistrict(g.plat, GROUND, B, g.widths, g.seams, PARTS);
    expect(portalsOf(b, 'way:mid')).toEqual([true, []]);
    expect(portalsOf(b, 'way:art')).toEqual([true, ['20000,10000 420']]);
    for (const id of ['way:mid', 'way:art']) {
      const arena = spinePortals(g.plat, GROUND, g.seams, id, b.lines[line(b, id)].runs[0].points, [], REACH);
      expect(portalsOf(b, id), id).toEqual([arena.bounding, arena.portals.map((q) => `${at(q.at as LatticePoint)} ${String(q.laneWidthCm)}`)]);
    }
  });

  it('a way with a loop hanging off a vertex of its own cannot be: the kernel refuses it, so a line is one chain or one ring', () => {
    for (const shape of ['loop', 'loopDown'] as const) expect(() => town(shape)).toThrow('branches: a linear role forms simple chains or rings');
  });

  it('the points and the runs of a line are frozen, as read and as a lane lengthens them: the lengths kept by an array cannot go stale', () => {
    const a = read(A);
    const [north, before] = [line(a, 'way:north'), a.lines[line(a, 'way:north')].runs];
    const all = (t: Town): boolean => t.lines.every((l) => Object.isFrozen(l.runs) && l.runs.every((r) => Object.isFrozen(r.points)));
    expect(all(a)).toBe(true);
    expect(() => (before[0].points as unknown as LatticePoint[]).splice(1, 1)).toThrow(TypeError);
    expect(() => ((before[0].points as unknown as { x: number }[])[0] = { x: 0 })).toThrow(TypeError);
    lane(a, 'way:1', P(5000, 20_000), [P(5000, H), P(0, 20_000)], ['way:north', 'way:west']);
    expect(a.lines[north].runs[0].points).not.toBe(before[0].points);
    expect(all(a)).toBe(true);
    // A closed way that starts elsewhere now, and a line of several runs read end to end.
    lane(a, 'way:2', P(15_000, 3000), [P(10_500, 0), P(10_500, 6000)], ['none', 'way:isle']);
    expect(all(a)).toBe(true);
    const runs2 = Object.freeze([a.lines[north].runs[0], a.lines[line(a, 'way:west')].runs[0]]);
    expect(Object.isFrozen(wholeLine(runs2)) && wholeLine(runs2) === wholeLine(runs2)).toBe(true);
    expect(wholeLine(runs2)).toEqual(runs2.flatMap((r) => r.points));
  });

  it('the seams that hold a line, with every portal and its width whoever made it; the gap reads a portal round a far corner', () => {
    const a = read(A);
    expect(a.seams.map((s) => [s.id, s.portals.map((q) => `${String(q.id)} ${at(q.at)} ${String(q.widthCm)}`)])).toEqual([
      ['seam:ab', ['portal:b 20000,10000 420']], ['seam:ac', []], ['seam:ad', []], ['seam:bd', []], ['seam:cd', []], ['seam:c-', ['portal:c -10000,30300 400']],
    ]);
    expect(portalsOf(a, 'way:art')).toEqual([true, ['20000,10000 420']]);
    expect(portalsOf(a, 'way:north')).toEqual([true, ['-10000,30000 400']]);
    expect(portalsOf(a, 'way:west')).toEqual([false, []]);
    expect(() => runPortals(a, line(a, 'way:top'), 0, REACH)).toThrow('touches no face of the district');
    expect([...a.junctions].map(([v, j]) => [at(PARTS.pointAt(a.net, v)), j])).toEqual([['20000,10000', { given: 'junction:b', arms: [] }]]);
  });

  it('a street two districts lie across holds two seams: a portal goes to the one whose far district stands there', () => {
    const a = read(A);
    const north = line(a, 'way:north');
    const beside = (q: LatticePoint, spine = north): string | null => {
      const s = seamAt(a, vertexOf(a, q), spine, -1);
      return s === null ? null : `${a.seams[s.seam].id} ${a.lines[s.line].id}`;
    };
    expect(beside(P(0, H))).toBe('seam:ac way:north');
    expect(beside(P(20_000, H))).toBe('seam:ad way:north');
    expect(beside(P(20_000, H), line(a, 'way:art'))).toBe('seam:ab way:art');
    // Planned on a line with no seam, or on none: the others there, by their ids.
    expect(beside(P(0, H), line(a, 'way:west'))).toBe('seam:ac way:north');
    expect(beside(P(20_000, H), -1)).toBe('seam:ab way:art');
    expect(beside(P(0, 0), line(a, 'way:west'))).toBe(null);
    // `way:up` parts C from D: it is no seam of A's.
    expect(beside(P(10_000, H), line(a, 'way:up'))).toBe('seam:ac way:north');
  });
});

describe('lanes on the copy', () => {
  it('a lane brings its line, its junctions and its portals, lengthens the lines it ends on and changes ends; each step back is exact', () => {
    const a = read(A);
    const was = [print(a)];
    const done: TownLane[] = [];
    const cut = (...args: Parameters<typeof lane> extends [Town, ...infer R] ? R : never): TownLane => {
      done.push(lane(a, ...args));
      was.push(print(a));
      return done[done.length - 1];
    };
    const said = (l: TownLane): unknown[] => l.ends.map((e) => [at(PARTS.pointAt(a.net, e.vertex)), e.fresh, e.junction.given ?? e.junction.arms.map((i) => a.lines[i].id), e.portal === null ? null : [a.seams[e.portal.seam].id, a.lines[e.portal.portal.line].id, e.portal.portal.widthCm]]);
    const one = cut('way:1', P(5000, 20_000), [P(20_000, 20_000), P(0, 10_000)], ['way:art', 'way:west']);
    expect(said(one)).toEqual([['20000,20000', true, ['way:art', 'way:1'], ['seam:ab', 'way:art', 360]], ['0,10000', true, ['way:west', 'way:1'], null]]);
    expect(runs(a, 'way:1'), 'from its lower end, as the arena gives a run').toEqual([['0,10000', '20000,20000']]);
    expect(runs(a, 'way:west')).toEqual([['0,0', '0,10000', '0,30000']]);
    expect(runs(a, 'way:art')).toEqual([['20000,0', '20000,10000', '20000,15000', '20000,20000', '20000,30000']]);
    expect(portalsOf(a, 'way:art'), 'the plan\'s portals first').toEqual([true, ['20000,20000 360', '20000,10000 420']]);
    expect(portalsOf(a, 'way:1'), 'at its end, where the arterial carries its portal').toEqual([true, ['20000,20000 360']]);

    // Two lanes from the north street: across from D, across from C. The far district of a vertex the lane made.
    const two = cut('way:2', P(5000, 20_000), [P(15_000, 17_500), P(15_000, H)], ['way:1', 'way:north']);
    expect(said(two)).toEqual([['15000,17500', true, ['way:1', 'way:2'], null], ['15000,30000', true, ['way:north', 'way:2'], ['seam:ad', 'way:north', 360]]]);
    const three = cut('way:3', P(5000, 20_000), [P(5000, 12_500), P(5000, H)], ['way:1', 'way:north']);
    expect(said(three)[1]).toEqual(['5000,30000', true, ['way:north', 'way:3'], ['seam:ac', 'way:north', 360]]);
    expect(runs(a, 'way:1')).toEqual([['0,10000', '5000,12500', '15000,17500', '20000,20000']]);
    expect(lineEnds(a, line(a, 'way:2'), 0)).toEqual([true, true]);

    // A slit from the shore to the closed way, 5 m from its lowest vertex: the way starts at the new vertex now.
    const four = cut('way:4', P(15_000, 3000), [P(10_500, 0), P(10_500, 6000)], ['none', 'way:isle']);
    expect(four.cut.kind).toBe('join');
    expect(said(four)).toEqual([['10500,0', true, ['way:4'], null], ['10500,6000', true, ['way:isle', 'way:4'], null]]);
    expect(runs(a, 'way:isle')).toEqual([['10500,6000', '11000,6000', '11000,9000', '8000,9000', '8000,6001', '10500,6000']]);
    expect(lineEnds(a, line(a, 'way:4'), 0), 'the shore, the closed way').toEqual([false, true]);

    // On to a lane's end across the street: one more arm on the junction there, and no way ends alone any more.
    const five = cut('way:5', P(15_000, 3000), [P(15_000, 0), P(15_000, 17_500)], ['none', 'way:1']);
    expect(said(five)[1]).toEqual(['15000,17500', false, ['way:1', 'way:2', 'way:5'], null]);
    expect(two.ends[0].junction.arms).toHaveLength(3);
    expect(lineEnds(a, line(a, 'way:2'), 0)).toEqual([false, true]);
    // Onto the junction row of B's lane: named, and left as it is.
    const six = cut('way:6', P(18_000, 3000), [P(15_000, 10_000), P(20_000, 10_000)], ['way:5', 'way:art']);
    expect(said(six)[1]).toEqual(['20000,10000', false, 'junction:b', ['seam:ab', 'way:art', 360]]);
    expect(six.ends[1].junction.arms).toEqual([]);

    // The same lanes in the arena, in order: the same lines and the same ends.
    const g = town();
    const k = g.k.geom;
    for (const [i, l] of done.entries()) {
      const pts = [l.cut.vertices[0], l.cut.vertices[l.cut.vertices.length - 1]].map((v) => PARTS.pointAt(a.net, v));
      const mid = P(Math.round((pts[0].x + pts[1].x) / 2), Math.round((pts[0].y + pts[1].y) / 2));
      const r = g.k.tx(BATCH, (o): KernelResult<unknown> => {
        const hit = pointLocate(g.plat, GROUND, 1, mid);
        if (hit.on !== 'face') throw new Error(`lane ${String(i)}`);
        const rows = [{ role: 'way' as const, entity: a.lines[l.line].id }];
        return l.cut.kind === 'join' ? k.connectHole(o, hit.face, pts, { rows }) : k.splitFace(o, hit.face, pts, { rows });
      });
      if (!r.ok) throw new Error(`lane ${String(i)}: ${r.code} ${r.detail}`);
      g.widths.set(a.lines[l.line].id, 360);
    }
    for (const l of a.lines) expect(runs(a, l.id), l.id).toEqual(chainRuns(g.plat, GROUND, { role: 'way', entity: l.id }).map((r) => r.map(at)));
    let spines = 0;
    for (const { face: part } of facesOf(g.plat, A)) {
      const kerb = readFace(g.plat, part, spineWidthsOf(g.widths));
      for (const s of [...kerb.spines.values(), ...kerb.through]) {
        expect(lineEnds(a, line(a, s.chain.entity), 0), s.key).toEqual(s.lines[0].junction);
        spines += 1;
      }
    }
    expect(spines).toBeGreaterThan(20);

    while (done.length > 0) {
      if (done.length > 1) expect(() => undoLane(a, PARTS, done[0])).toThrow('takes its last lane out first');
      undoLane(a, PARTS, done.pop() as TownLane);
      was.pop();
      expect(print(a)).toBe(was[was.length - 1]);
    }
  });

  it('a lane with both ends on one edge of a street, whichever comes first: the street gains both points in its own order', () => {
    const bay = [P(2000, H), P(2000, 28_000), P(8000, 28_000), P(8000, H)];
    for (const [name, points] of [['west to east', bay], ['east to west', bay.slice().reverse()]] as const) {
      const a = read(A);
      const was = print(a);
      const l = lane(a, 'way:bay', P(5000, 20_000), points, ['way:north', 'way:north']);
      expect(runs(a, 'way:north'), name).toEqual([['-10000,30000', '0,30000', '2000,30000', '8000,30000', '10000,30000', '20000,30000', '40000,30000']]);
      expect(l.ends.map((e) => e.portal?.seam), name).toEqual([1, 1]);
      expect(lineEnds(a, l.line, 0), name).toEqual([true, true]);
      undoLane(a, PARTS, l);
      expect(print(a), name).toBe(was);
    }
  });

  it('a refused lane leaves the copy as it was, and a way the copy holds is no new lane', () => {
    const a = read(A);
    const before = print(a);
    const refused = cutLane(a, PARTS, 0, [P(5000, 20_000), P(6000, 20_000)], { id: 'way:x', widthCm: 300, spines: [-1, -1] });
    expect(refused.ok ? 'ok' : refused.code).toBe('E_NOT_TWO_CROSSINGS');
    expect(print(a)).toBe(before);
    expect(() => cutLane(a, PARTS, 0, [], { id: 'way:art', widthCm: 300, spines: [-1, -1] })).toThrow('is a line of the copy already');
  });

  it('PLAT_FUZZ_RUNS random sequences of lanes, taken out again: the copy as it was at each step', { timeout: 600_000 }, () => {
    const a = read(A);
    const start = print(a);
    const met = { cuts: 0, arms: 0, portals: 0, joins: 0 };
    const place = fc.record({ ring: fc.nat(), edge: fc.nat(), along: fc.oneof({ weight: 1, arbitrary: fc.constant(0) }, { weight: 2, arbitrary: fc.integer({ min: 0, max: 1000 }) }), spine: fc.nat() });
    const draw = fc.record({ face: fc.nat(), from: place, to: place });
    fc.assert(
      fc.property(fc.array(draw, { minLength: 1, maxLength: 12 }), (ds) => {
        const was = [start];
        const lanes: TownLane[] = [];
        ds.forEach((d, i) => {
          const cell = d.face % a.net.faces.length;
          const rings = PARTS.ringsOfNet(a.net, cell);
          const [p, q] = [d.from, d.to].map((e) => {
            const ring = rings[e.ring % rings.length];
            const h = ring[e.edge % ring.length];
            const [u, v] = [h, h ^ 1].map((g) => PARTS.pointAt(a.net, a.net.origin[g]));
            return P(Math.round(u.x + (e.along * (v.x - u.x)) / 1000), Math.round(u.y + (e.along * (v.y - u.y)) / 1000));
          });
          const r = cutLane(a, PARTS, cell, [p, q], { id: `way:r${String(i)}`, widthCm: 300, spines: [(d.from.spine % (a.lines.length + 1)) - 1, (d.to.spine % (a.lines.length + 1)) - 1] });
          if (!r.ok) return;
          lanes.push(r.value);
          was.push(print(a));
          met.cuts += 1;
          if (r.value.cut.kind === 'join') met.joins += 1;
          met.arms += r.value.ends.filter((e) => e.junction.arms.length > 2).length;
          met.portals += r.value.ends.filter((e) => e.portal !== null).length;
        });
        while (lanes.length > 0) {
          undoLane(a, PARTS, lanes.pop() as TownLane);
          was.pop();
          expect(print(a) === was[was.length - 1], 'the copy after a step back').toBe(true);
        }
      }),
      { numRuns: Math.max(1000, Math.ceil((fc.readConfigureGlobal().numRuns ?? 10_000) / 10)) },
    );
    for (const [k, n] of Object.entries(met)) expect(n, k).toBeGreaterThan(100);
  });
});
