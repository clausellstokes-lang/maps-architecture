// S5a / S5b on the CITY fixture's three stages (0.55 / 0.33 walled, ribbon 0.12; §4.4, §4.1's S5 row; C-0016;
// C-0244): every stated promise (./checks.ts) on seeds 1 – 3, and the records, rows and declarations they rest on —
// the stage-2 enceinte and its gates, the S5b roads' ways and junctions, T one field re-settled (never recomputed per
// stage), the run deterministic, the Stage declarations, a folded stage's bookkeeping.
import { describe, expect, it } from 'vitest';
import { CONCERNS, STAGES, type ConcernId, type Kernel, type KernelTx, type LatticePoint, type StageId, type Stream } from '@plat/kernel';
import { lineageHash, TOWN_ROOT, type StageContext } from '@plat/model';
import { fieldT, flatFixture, type EnceinteEnv } from '../../../src/index.js';
import { resettleT, stageBoundary, withPins } from '../../../src/growth/boundary.js';
import { leastCourse } from '../../../src/siting/wide.js';
import { growthStart, mainRoadsStep, mainRoadStream, runS5ab, s5aStage, s5bStage, traceStep, weightStream, type GrowthState } from '../../../src/growth/mainRoads.js';
import { coursesOf, gapOf, recountC, s5bStatistics, violations } from './checks.js';
import { baseRun, cityGrown, EVEN_SHARES, gateLawWith, grow, GROUND, insideRing, P, regimesWith, roleEdges, verticesWith } from './support.js';

/** Seed 2's S5b roads: each way, the way it leaves and its junction there (N-20; read on the tree of round S10). */
const FROM_SEED_2: readonly string[] = [
  'way:14 way:7 -53423,-50782',
  'way:15 way:11 -3498,196769',
  'way:16 way:1 -160658,132466',
  'way:17 way:3 139547,-148215',
  'way:18 way:7 -167040,-199438',
];

/** Two walls, whatever the seed draws (Q293): for the tests that read a second one. */
const TWO = { rings: { walls: 2, growth: 1.6 } } as const;

describe('S5a / S5b on the CITY fixture', () => {
  it('every promise holds on seeds 1 – 3 (nesting, N_k − c, gates on their boundary, walls, roads, T)', { timeout: 300_000 }, () => {
    for (const seed of [1, 2, 3]) expect(violations(cityGrown(seed))).toEqual([]);
  });

  it('the stages: walled core, walled rings, ribbon; stage 2 walled with one gate per crossing, the ribbon unwalled', { timeout: 300_000 }, () => {
    const g = cityGrown(1, TWO);
    const [s1, s2, s3] = g.growth.stages;
    expect([s1.regime, s2.regime, s3.regime]).toEqual(['dense_core', 'walled_rings', 'ribbon']);
    expect([s1.walled, s2.walled, s3.walled]).toEqual([true, true, false]);
    // Each boundary says how its set was taken: the walled ones rounded (stage 1 with nothing held), the ribbon by its reach
    // over water; so stage 1's, laid again with other pins, is S3's set.
    expect([s1, s2, s3].map((s) => [s.boundary?.roundReachCm, s.boundary?.spanReachCm])).toEqual([[15_000, undefined], [15_000, undefined], [undefined, 15_000]]);
    expect([s1.boundary?.held, s2.boundary?.held === null]).toEqual([null, false]);
    if (s1.boundary !== null) expect(withPins(s1.boundary, []).set.selected).toEqual(g.slice.levelSet.selected);
    // Stage 2: N_2 = 8 by the land law on 220 ha, c = 7 (S4's seven arterials), one primary spawned and served.
    expect(s2.count.n).toBe(8);
    expect(s2.crossings.length).toBe(7);
    expect(s2.roads.length).toBe(1);
    const tr = s2.trace;
    expect(tr).not.toBeNull();
    if (tr === null) return;
    expect(tr.enceinte.id).toBe('enceinte:2');
    expect(tr.enceinte.stage).toBe(2);
    expect(tr.enceinte.trace).toEqual({ role: 'wall', entity: 'enceinte:2' });
    const mains = s2.gates.filter((x) => x.kind === 'main');
    expect(mains.length).toBe(8);
    expect(tr.enceinte.gates).toEqual(s2.gates.map((x) => x.id));
    // Gate ids continue after stage 1's: no id is shared.
    const ids1 = new Set(s1.gates.map((x) => x.id));
    for (const x of mains) {
      expect(ids1.has(x.id)).toBe(false);
      expect(x.enceinte).toBe('enceinte:2');
      expect(x.way).not.toBeNull();
    }
    expect(new Set(mains.map((x) => x.id)).size).toBe(8);
    // The spawned road's gate is on that road.
    const road = s2.roads[0];
    expect(mains.some((x) => x.way === road.way.id)).toBe(true);
    // The strip stand-in laid for stage 2 (C-0033): both sides, faces owned as the strategy names them.
    expect(tr.strips.faces.inner).toBeGreaterThan(0);
    expect(tr.strips.faces.outer).toBeGreaterThan(0);
    expect(tr.strips.owners).toEqual({ inner: 'wall_strip:2-inner', outer: 'wall_strip:2-outer' });
    expect(roleEdges(g.plat, 'setback').has('enceinte:2')).toBe(true);
    // The ribbon: no trace, no gate, its roads spawned on its boundary.
    expect(s3.trace).toBeNull();
    expect(s3.gates).toEqual([]);
    expect(s3.wall).toBeNull();
    // c recounted from the arena (the standing ways' meetings with the ribbon's boundary as picked), never the record.
    const c3 = recountC(g, 3);
    expect(c3).toBeGreaterThan(0);
    expect(s3.crossings.length).toBe(c3);
    expect(s3.roads.length).toBe(Math.max(0, s3.count.n - c3));
    expect(s2.crossings.length).toBe(recountC(g, 2));
    // §13.2's statistics on this seed: every gate on a primary.
    expect(s5bStatistics(g).gateShare).toBe(1);
  });

  it('the S5b roads: ways after S4\'s, a T junction on a standing way, an end at the frame or in a T on a standing main road, rows in the arena', { timeout: 300_000 }, () => {
    const g = cityGrown(2);
    const s4ways = g.s4.network.ways.length;
    const roads = g.growth.stages.flatMap((s) => s.roads);
    expect(roads.length).toBeGreaterThan(0);
    roads.forEach((r, i) => {
      expect(r.way.id).toBe(`way:${String(s4ways + i)}`);
      expect(r.way.from).toEqual({ kind: 'junction', id: r.from.junction });
      expect(r.way.to).toEqual(r.to === undefined ? { kind: 'bearing', bearingCdeg: expect.any(Number) as number } : { kind: 'junction', id: r.end });
      const jt = g.growth.junctions.find((j) => j.id === r.from.junction);
      const je = g.growth.junctions.find((j) => j.id === r.end);
      expect(jt?.kind).toBe('T');
      expect(jt?.arms).toEqual([r.from.way, r.way.id].sort());
      expect(je?.kind).toBe(r.to === undefined ? 'end' : 'T');
      expect(je?.arms).toEqual(r.to === undefined ? [r.way.id] : [r.to.way, r.way.id].sort());
      expect(verticesWith(g.plat, 'junction', r.from.junction)).toEqual([r.from.at]);
      // The road's edges carry its way row in the arena.
      expect((roleEdges(g.plat, 'way').get(r.way.id) ?? []).length).toBeGreaterThan(0);
      expect(g.growth.ways.some((w) => w.id === r.way.id)).toBe(true);
    });
    // No junction id is minted twice.
    const jids = g.growth.junctions.map((j) => j.id);
    expect(new Set(jids).size).toBe(jids.length);
  });

  it('T is one field: stage 1 stands on S3\'s, stage 2 reads it as made anew of S4\'s roads, S5b re-settles that one, never a new one; the ribbon\'s own is another', { timeout: 300_000 }, () => {
    const g = cityGrown(3, TWO);
    const [s1, s2, s3] = g.growth.stages;
    expect(s1.boundary?.source).toBe(g.slice.field);
    expect([...(s2.boundary?.source.T ?? [])]).toEqual([...fieldT(g.slice.lattice, coursesOf(g), g.slice.field.a).T]);
    expect(s3.boundary?.source).not.toBe(g.slice.field);
    expect(s3.boundary?.source.lattice).toBe(g.slice.lattice);
    expect(s3.boundary?.source).not.toBe(g.growth.field);
    expect([g.slice.field.a, g.growth.field.a, s2.boundary?.source.a, s3.boundary?.source.a]).toEqual([1.3, 1.3, 1.3, 4]);
    expect(s2.lowered).toBeGreaterThan(0);
    expect(g.growth.field.lattice).toBe(g.slice.lattice);
    // Re-settled, never recomputed (N-6; C-0452 (6)): the nodes stage 2's roads lowered are exactly those whose T fell
    // between the field stage 2 read and that field re-settled by its roads — a strict part of the lattice, every other node's
    // T kept bit for bit.
    const before = s2.boundary?.source.T ?? new Float64Array(0);
    const after = s2.boundary === null ? new Float64Array(0) : resettleT(s2.boundary.source, s2.roads).field.T;
    let fell = 0;
    let kept = 0;
    for (let i = 0; i < before.length; i += 1) {
      if (after[i] < before[i]) fell += 1;
      else if (Object.is(after[i], before[i])) kept += 1;
    }
    expect(s2.lowered).toBe(fell);
    expect(fell + kept).toBe(before.length);
    expect(s2.lowered).toBeLessThan(g.slice.lattice.points.length / 2);
  });

  // Each S5b road's junction on seed 2 (N-20; C-0452 (20)): the way vertex its course leaves — the candidate nearest the
  // course's first ring node — pinned, with the way it lies on.
  it('pins the junction each S5b road leaves on seed 2', { timeout: 300_000 }, () => {
    const g = cityGrown(2, TWO);
    const got = g.growth.stages.flatMap((s) => s.roads.map((r) => `${r.way.id} ${r.from.way} ${String(r.from.at.x)},${String(r.from.at.y)}`));
    expect(got).toEqual(FROM_SEED_2);
  });

  // The S5b batch's lineage keys (N-23; §6.3: the regeneration key; C-0452 (23)): each road's insertChain op carries
  // its way's index under S5, epoch 0, the town root's unit, reroll 0 — `way:n` the index n.
  it('each S5b road\'s op carries its way\'s lineage key (§6.3)', { timeout: 300_000 }, () => {
    const site = flatFixture(1, { frameAreaHa: 900, walledHa: 90 });
    const b = baseRun(site);
    const ops: { lineage: readonly number[]; index: number; kind: string }[][] = [];
    const tx = (spec: KernelTx, fn?: never): ReturnType<Kernel['tx']> => {
      if (fn === undefined && spec.stage === STAGES.S5) ops.push(spec.ops.map((o) => ({ lineage: [...o.lineage], index: o.index, kind: o.kind })));
      return b.k.tx(spec, fn);
    };
    const kernel = Object.freeze({ ...b.k, tx: tx as Kernel['tx'] }) as Kernel;
    const g = runS5ab({ slice: b.slice, commit: b.commit, s4: b.s4, kernel });
    if (!g.ok) throw new Error(g.detail);
    const perStage = g.value.stages.filter((s) => s.roads.length > 0).map((s) => s.roads.map((r) => r.way.id));
    expect(ops.length).toBe(perStage.length);
    expect(perStage.flat().length).toBeGreaterThan(1);
    const town = lineageHash(TOWN_ROOT);
    ops.forEach((batch, i) => {
      expect(batch.map((o) => [o.kind, o.index, o.lineage])).toEqual(
        perStage[i].map((id) => ['insertChain', 0, [...lineageHash({ arena: GROUND, unit: town, stage: STAGES.S5 as StageId, epoch: 0, index: Number(id.slice(4)), reroll: 0 })]]),
      );
    });
  });

  it('is deterministic: the same seed grows the same stages, roads, gates and walls', { timeout: 300_000 }, () => {
    const site = flatFixture(1, { frameAreaHa: 900, walledHa: 90 });
    const runs = [0, 1].map(() => {
      const b = baseRun(site);
      const g = runS5ab({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
      if (!g.ok) throw new Error(g.detail);
      return g.value.stages.map((s) => ({ k: s.k, n: s.count.n, picks: s.picks, roads: s.roads.map((r) => [r.way, r.points, r.nodes]), gates: s.gates, wall: s.wall, t: s.boundary?.threshold.t }));
    });
    expect(runs[1]).toEqual(runs[0]);
  });
});

describe('the steps and the Stage declarations', () => {
  it('s5bStage(k) then s5aStage(k) are runS5ab\'s steps: declared, S5, the town root\'s growth.mainroad and growth.weight streams', { timeout: 300_000 }, () => {
    const site = flatFixture(2, { frameAreaHa: 900, walledHa: 90 });
    const b = baseRun(site);
    const sa = s5aStage(2);
    const sb = s5bStage(2);
    for (const s of [sa, sb]) {
      expect(s.id).toBe(STAGES.S5);
      expect(s.txForm).toBe('declared');
      expect(s.lazy).toBe(false);
      expect(s.inputs).toEqual(['s5.growth']);
      expect(() => s.inputsOf({}, { kind: 'all' } as never)).toThrow(TypeError);
    }
    expect(sb.streamKeys).toEqual(['growth.mainroad', 'growth.weight']);
    expect(sa.streamKeys).toEqual([]);
    expect(sb.ladder[0].failureClass).toBe('F-ROUTE');
    expect(sa.ladder[0].failureClass).toBe('F-WALL');
    const state: GrowthState = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const asked: { concern: ConcernId }[] = [];
    const stream = mainRoadStream(b.slice);
    const ctx = {
      stream: (concern: ConcernId): Stream => {
        asked.push({ concern });
        return concern === CONCERNS['growth.weight'] ? weightStream(b.slice) : stream;
      },
      streamOpts: () => ({ reroll: 0, attempt: 0, epoch: 0, salt: 0 }),
    } as unknown as StageContext<EnceinteEnv>;
    const m = sb.run(sb.inputsOf({ growth: state }, { kind: 'all' } as never), ctx);
    expect(m.ok).toBe(true);
    expect(asked.map((x) => x.concern)).toEqual([CONCERNS['growth.mainroad'], CONCERNS['growth.weight']]);
    const t = sa.run({ growth: state }, ctx);
    expect(t.ok).toBe(true);
    // The stage's selection is the enclosure the next stage reads, and the stage the last with land.
    expect(state.enclosure).toBe(state.stages[1].boundary?.set.selected);
    expect(state.lastWithLand).toBe(2);
    for (let k = 3; k <= site.land.stagesHa.length; k += 1) {
      expect(mainRoadsStep(state, k, stream).ok).toBe(true);
      expect(traceStep(state, k).ok).toBe(true);
    }
    const b2 = baseRun(site);
    const whole = runS5ab({ slice: b2.slice, commit: b2.commit, s4: b2.s4, kernel: b2.k });
    if (!whole.ok) throw new Error(whole.detail);
    expect(state.stages.map((s) => s.roads.map((r) => r.points))).toEqual(whole.value.stages.map((s) => s.roads.map((r) => r.points)));
    expect(state.stages.map((s) => s.gates)).toEqual(whole.value.stages.map((s) => s.gates));
    // A step out of order is refused.
    expect(() => mainRoadsStep(state, 2, stream)).toThrow(RangeError);
    expect(() => mainRoadsStep(growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k }), 3, stream)).toThrow(RangeError);
  });

  // The rules' last word end to end (N-3; C-0244 (6), C-0452 (3)): a wall standing across every course — stage 1's line
  // replaced, for stage 3's S5b, by a ring 100 m inside the frame (the walls are among a road's obstacles; the ring and
  // the junctions still read the last wall, stage 2's) — leaves every destination unserved `invalid`, each level's
  // fault named, and commits no road.
  it('a wall across every course: no road crosses it — each ends on a standing road within it or leaves one beyond it — and a destination no road serves is unserved invalid, its faults named, nothing of it committed', { timeout: 300_000 }, () => {
    const site = flatFixture(1, { frameAreaHa: 900, walledHa: 90 });
    const b = baseRun(site);
    const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const stream = mainRoadStream(b.slice);
    expect(mainRoadsStep(state, 2, stream).ok).toBe(true);
    expect(traceStep(state, 2).ok).toBe(true);
    const f = b.slice.lattice.frame;
    state.stages[0].wall = [P(f.minX + 10_000, f.minY + 10_000), P(f.maxX - 10_000, f.minY + 10_000), P(f.maxX - 10_000, f.maxY - 10_000), P(f.minX + 10_000, f.maxY - 10_000)];
    const ways = state.ways.length;
    const r3 = mainRoadsStep(state, 3, stream);
    expect(r3.ok).toBe(true);
    if (!r3.ok) return;
    expect(r3.value.picks.length).toBeGreaterThan(0);
    // Three destinations: one road ends on the way to the frame of another gate (C-0960 (3)), one leaves a standing way
    // between the wall and the frame ((4), another start), and the third has neither.
    const ring = state.stages[0].wall ?? [];
    expect(r3.value.roads.map((r) => [r.to !== undefined, r.forked])).toEqual([[true, false], [false, true]]);
    for (const r of r3.value.roads) expect(new Set(r.points.map((q) => insideRing(ring, q)))).toEqual(new Set([!r.forked]));
    expect(r3.value.unserved.length).toBe(r3.value.picks.length - r3.value.roads.length);
    expect(r3.value.unserved.length).toBeGreaterThan(0);
    for (const u of r3.value.unserved) {
      expect(u.why).toBe('invalid');
      expect(u.faults?.length).toBeGreaterThan(0);
    }
    expect(state.ways.slice(ways)).toEqual(r3.value.roads.map((r) => r.way));
  });

  it('a stage capped with nothing to add folds into the last stage with land, its quota with it', { timeout: 300_000 }, () => {
    // A 240 ha frame: stage 2 fits and is walled; then the enclosure is made every reachable land node, so stage 3 is
    // capped and adds nothing.
    const site = flatFixture(1, { frameAreaHa: 240 });
    const b = baseRun(site);
    const state = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const stream = mainRoadStream(b.slice);
    expect(mainRoadsStep(state, 2, stream).ok).toBe(true);
    expect(traceStep(state, 2).ok).toBe(true);
    expect(state.lastWithLand).toBe(2);
    const all = new Uint8Array(state.enclosure.length);
    const L = b.slice.lattice;
    for (let i = 0; i < all.length; i += 1) all[i] = L.interior[i] === 1 && L.water[i] === 0 && state.field.T[i] < Infinity ? 1 : 0;
    state.enclosure = all;
    const ways = state.ways.length;
    const r3 = mainRoadsStep(state, 3, stream);
    expect(r3.ok).toBe(true);
    if (!r3.ok) return;
    expect(r3.value.boundary).toBeNull();
    expect(r3.value.foldedInto).toBe(2);
    expect(r3.value.roads).toEqual([]);
    expect(r3.value.picks).toEqual([]);
    expect(state.ways.length).toBe(ways);
    expect(state.folded).toEqual([0, site.land.stagesHa[2], 0]);
    expect(traceStep(state, 3).ok).toBe(true);
    expect(state.lastWithLand).toBe(2);
    expect(state.enclosure).toBe(all);
  });
});

// The branches the CITY seeds never take, end to end (N-5, N-3; C-0452 (5), (3)): every stated promise (./checks.ts)
// holds on each, and each branch is the one named.
describe('S5a / S5b on the frames whose stages take the other branches', () => {
  it('N_k ≤ c: a walled stage whose arterials already cross it as often as its gate law asks spawns none, its gates the crossings (900 ha, seed 1)', { timeout: 300_000 }, () => {
    const g = grow(flatFixture(1, { frameAreaHa: 900, walledHa: 90, ...TWO }));
    expect(violations(g)).toEqual([]);
    const s2 = g.growth.stages[1];
    expect(s2.walled).toBe(true);
    expect(s2.count.n).toBeLessThanOrEqual(s2.crossings.length);
    expect([s2.picks.length, s2.short, s2.roads.length]).toEqual([0, 0, 0]);
    expect(s2.gates.filter((x) => x.kind === 'main').length).toBe(s2.crossings.length);
  });

  it('a capped stage that still adds land runs S5b and reports the destinations no candidate was left for (240 ha, 200 of them walled, seed 2)', { timeout: 300_000 }, () => {
    // The land shared evenly: with one great suburb seed 2's ring has places left.
    const g = grow(flatFixture(2, { frameAreaHa: 240, walledHa: 200, ...TWO, tables: gateLawWith(EVEN_SHARES) }));
    expect(violations(g)).toEqual([]);
    const s3 = g.growth.stages[2];
    expect(s3.boundary?.capped).toBe(true);
    expect(s3.foldedInto).toBeNull();
    expect(s3.boundary?.addedCm2).toBeGreaterThan(0);
    expect(s3.count.n).toBeGreaterThan(s3.crossings.length);
    expect(s3.short).toBe(s3.count.n - s3.crossings.length - s3.picks.length);
    expect(s3.short).toBeGreaterThan(0);
  });

  it('a destination whose every course meets a standing way is unserved `invalid`, each level\'s fault named, no road (a made case)', { timeout: 300_000 }, () => {
    // Stage 3 on the 400 ha site, its standing roads replaced by two laid by hand where the ring is widest: a
    // straight road out through the edge, and a loop 5 m to either side of it whose corners are junctions. Every road must
    // leave a vertex of the first, for a junction starts none, and no course from there gets out of the loop. The ribbon lies along
    // the first alone, so the edge is read on the collar T would give, which is narrower there.
    const b = baseRun(flatFixture(3, { frameAreaHa: 400, walledHa: 30, ...TWO, tables: regimesWith('ribbon', 'mainRoadSpacingM.CITY', 600) }));
    const begun = growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    const stream = mainRoadStream(b.slice);
    expect(mainRoadsStep(begun, 2, stream).ok).toBe(true);
    expect(traceStep(begun, 2).ok).toBe(true);
    const c = b.slice.site.centre;
    // The bearing where the ring outside the wall is widest, at least 8 degrees from every road through that wall.
    const edge = stageBoundary(begun.field, 3, b.slice.site.land, { enclosure: begun.enclosure, spanReachCm: 15_000 }).set.outline;
    const wall = begun.stages[1].wall ?? [];
    const taken = [...begun.stages[1].crossings, ...begun.stages[1].picks].map((x) => x.bearingCdeg);
    const on = (bearing: number, along: number, across: number): LatticePoint => {
      const th = ((9_000 - bearing) * Math.PI) / 18_000;
      return P(Math.round(c.x + Math.cos(th) * along - Math.sin(th) * across), Math.round(c.y + Math.sin(th) * along + Math.cos(th) * across));
    };
    const until = (ring: readonly LatticePoint[], bearing: number): number => {
      let d = 0;
      while (insideRing(ring, on(bearing, d, 0))) d += 100;
      return d;
    };
    const bearings = Array.from({ length: 72 }, (_u, i) => 500 * i).filter((x) => taken.every((t) => gapOf(t, x) >= 800));
    const best = bearings.reduce((m, x) => (until(edge, x) - until(wall, x) > until(edge, m) - until(wall, m) ? x : m));
    const near = until(wall, best);
    expect(until(edge, best) - near).toBeGreaterThan(4_000);
    const at = (along: number, across: number): LatticePoint => on(best, along, across);
    const spec: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 as StageId }, stage: STAGES.S5 as StageId, rederivesFrom: STAGES.S5 as StageId, workLimit: 1_000_000 };
    const road = Array.from({ length: 12 }, (_u, i) => at(near + 2_600 + 1_000 * i, 0));
    const loop = [at(near + 2_000, -500), at(near + 15_000, -500), at(near + 15_000, 500), at(near + 2_000, 500)];
    const laid = b.k.tx(spec, (o) => {
      const r = b.k.geom.insertChain(o, road, [{ role: 'way', entity: 'way:hand' }], 'mandatory', {});
      return r.ok ? b.k.geom.insertChain(o, loop, [{ role: 'way', entity: 'way:loop' }], 'mandatory', { closed: true, knots: loop.map((_p, i) => ({ index: i, role: 'junction', ordinal: 0, entity: `junction:hand${String(i)}` })) }) : r;
    });
    expect(laid.ok ? 'ok' : `${laid.code} ${laid.detail}`).toBe('ok');
    // The hand's road is the one main road there is: the ribbon grows along its lattice course, from the wall's gate it would have.
    const { lattice } = b.slice;
    const nodeAt = (p: LatticePoint): number => lattice.points.reduce((m, q, i) => (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(lattice.points[m].x - p.x, lattice.points[m].y - p.y) ? i : m), 0);
    const course = leastCourse(lattice, [nodeAt(at(near - 5_000, 0))], [nodeAt(road[road.length - 1])], () => 0)?.nodes ?? [];
    const state: GrowthState = { ...begun, outward: [{ ordinal: 0, nodes: course }], stages: begun.stages.map((s) => ({ ...s, roads: [] })) };
    state.ways = ['way:hand', 'way:loop'].map((id) => ({ ...begun.ways[0], id }));
    state.junctions = loop.map((_p, i) => ({ ...begun.junctions[0], id: `junction:hand${String(i)}`, vertex: { role: 'junction', entity: `junction:hand${String(i)}`, ordinal: 0 } }));
    const version = b.plat.version;
    const r3 = mainRoadsStep(state, 3, stream);
    if (!r3.ok) throw new Error(r3.detail);
    // Neither crosses the edge the count is read on: they begin outside the wall.
    expect(r3.value.crossings).toEqual([]);
    expect(r3.value.picks.length + r3.value.short).toBe(r3.value.count.n);
    expect(r3.value.picks.length).toBeGreaterThan(0);
    expect(r3.value.unserved).toEqual(r3.value.picks.map((p) => ({ stage: 3, pick: p.ordinal, why: 'invalid', faults: ['way', 'way', 'way', 'way'] })));
    expect(r3.value.roads).toEqual([]);
    expect(b.plat.version).toBe(version);
  });
});
