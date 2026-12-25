// M0-c-02 hardening round S10, line 3 (C-0650) — the wall by its course (§4.4 S5a *Trace*; §4.2 S3 (9)). `traceBase` takes
// a line laid already as it is and still proves it: the self-touch, the core, a gate's angle, the wet sides, the band held
// against the EDGE it is handed. `traceWithStrips` lays stage 1's course on the slice's rounded outline, commits it with its
// strips in one batch, hands back the slice with the gates where they stand, and where the course is not taken traces the
// stage on its edge and says why. The way back is not met by any town measured, so it is planted here: `layStrips` refuses
// once after its own part is written. The two modules are replaced by themselves with that switch, as proof.test.ts does.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { err, levelDigest, ok, stageText, type Kernel, type LatticePoint, type Plat, type Seed } from '@plat/kernel';
import type { GateSite, Terrain, WaterSet } from '@plat/model';
import { baseArena, commitOuterRing, commitS3Slice, createRegistry, FLAT_BLUEPRINT, registerBase, RIVER_BLUEPRINT, run, s3Slice, siteContext, traceBase, type BaseBlueprint, type S3Commit, type S3Slice, type S4Output, type TraceOptions } from '../../src/index.js';
import { courseInputOf, partsOfBatch, streetAbout, streetCrossings, STREET_REACH_CM } from '../../src/enceinte/commit.js';
import type { Course } from '../../src/enceinte/course.js';
import { l1Spec } from '../../src/enceinte/trace.js';
import type { WaterCrossing } from '../../src/enceinte/water.js';
import { closedChain, densify, edgesOf, edgesWith, GROUND, handBuildWater, insideRing, kernelFor, maxDeparture, P, ringDist, smallSite, verticesWith, WALL, wallsWith } from './support.js';

/** The switches of the two replaced modules. */
const plant: { strips: number; course: 'real' | 'off' | ((c: Course) => Course) } = { strips: 0, course: 'real' };
afterEach(() => {
  plant.strips = 0;
  plant.course = 'real';
});

vi.mock('../../src/enceinte/strips.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/enceinte/strips.js')>();
  return {
    ...real,
    layStrips: (...args: Parameters<typeof real.layStrips>) => {
      const r = real.layStrips(...args);
      if (plant.strips === 0) return r;
      plant.strips -= 1;
      return err('E_INVARIANT', 'planted: the strips');
    },
  };
});
vi.mock('../../src/enceinte/course.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/enceinte/course.js')>();
  return {
    ...real,
    layCourse: (input: Parameters<typeof real.layCourse>[0]) => {
      if (plant.course === 'off') return { why: 'few points' };
      const c = real.layCourse(input);
      return plant.course === 'real' || 'why' in c ? c : plant.course(c);
    },
  };
});

const NO_WATER: WaterSet = { bodies: [], bridges: [] };
const OPEN = { waterfront: 'open', placement: 'aroundAll' } as const;
const site0 = (at: LatticePoint): GateSite => ({ ordinal: 0, at, bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false });

/** A 600 m square, its corners cut 60 m, a point every 10 m: the edge of the hand cases. */
const EDGE = densify([[-24000, -30000], [24000, -30000], [30000, -24000], [30000, 24000], [24000, 30000], [-24000, 30000], [-30000, 24000], [-30000, -24000]]);
const GATE = P(-30000, 0);
/** A line on that edge: long sides, two of them bent out of it, and near the south-east corner a stair of 8 m steps. */
const LINE = [GATE, P(-30000, -7000), P(-31000, -14000), P(-30000, -24000), P(-24000, -30000), P(0, -30500), P(24000, -30000), P(24800, -29700), P(25200, -29000), P(30000, -24000), P(30000, 24000), P(24000, 30000), P(-24000, 30000), P(-30000, 24000), P(-30000, 7000)];

/** `traceBase` on a fresh small site with the line handed over. */
function laid(line: readonly LatticePoint[], more: { edge?: readonly LatticePoint[]; gate?: LatticePoint; core?: LatticePoint[]; opts?: TraceOptions; ring?: LatticePoint[]; crossings?: WaterCrossing[] } = {}) {
  const site = smallSite(2);
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const water = more.ring === undefined ? NO_WATER : handBuildWater(k, more.ring);
  const r = traceBase(EDGE, [site0(more.gate ?? GATE)], [], site.terrain, water, OPEN, siteContext(site), k, {
    ...(more.core === undefined ? {} : { core: [more.core] }),
    laid: { line, edge: more.edge ?? EDGE, crossings: more.crossings ?? [], shores: [] },
    ...more.opts,
  });
  return { r, plat };
}
const wordsOf = (t: ReturnType<typeof laid>): string => {
  // Whatever the refusal: nothing of the wall is written.
  if (!t.r.ok) expect(edgesWith(t.plat, 'wall')).toEqual([]);
  return t.r.ok ? 'ok' : `${t.r.code} ${t.r.detail}`;
};
/** LINE with the points in `at` (by index) replaced by the points given. */
const withPoints = (at: Record<number, LatticePoint[]>): LatticePoint[] => LINE.flatMap((q, i) => at[i] ?? [q]);

describe('traceBase takes a laid line as it is', () => {
  it('point for point, sides of 8 m and corners among them; the report says that nothing else ran', () => {
    const { r, plat } = laid(LINE);
    expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe('ok');
    if (!r.ok) return;
    expect(r.value.traced.line).toEqual(LINE);
    const wall = closedChain(plat, WALL).map((q) => `${String(q.x)},${String(q.y)}`).sort();
    expect(wall).toEqual(LINE.map((q) => `${String(q.x)},${String(q.y)}`).sort());
    expect(r.value.traced.report).toMatchObject({
      course: { laid: true, why: null, held: [], furtherCrossings: 0 },
      pull: { moved: 0, maxOffsetCm: 0 },
      smoothPasses: 0,
      simplify: { before: LINE.length, after: LINE.length, skipped: true },
      rungs: [],
    });
    expect(r.value.traced.report.departureCm).toBeCloseTo(1000, 0);
    // A direct call that hands no line over asked for no course.
    const site = smallSite(2);
    const { k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const plain = traceBase(EDGE, [site0(GATE)], [], site.terrain, NO_WATER, OPEN, siteContext(site), k);
    expect(plain.ok && plain.value.traced.report.course).toBeNull();
    expect(plain.ok && plain.value.traced.report.smoothPasses).toBe(3);
  });

  it('refused: a line that touches itself, one through the core, one that leaves the core outside', () => {
    expect(wordsOf(laid(withPoints({ 5: [P(0, -30500), P(24000, -29990), P(1000, -30490)] })))).toBe('E_SELF_INTERSECT laid: the line touches itself');
    const core = [P(28000, -1000), P(31000, -1000), P(31000, 1000), P(28000, 1000)];
    expect(wordsOf(laid(LINE, { core }))).toBe('E_SELF_INTERSECT laid: the line crosses the core');
    expect(wordsOf(laid(LINE, { core: core.map((q) => P(q.x + 5000, q.y)) }))).toBe('E_SELF_INTERSECT laid: the line crosses the core');
  });

  it('refused: a gate whose two sides meet at less than 100 degrees; at 101 it stands, and the angle is the gate\'s alone', () => {
    // The side to the gate runs south (from y 10 m); the side from it leaves at `deg` from the way back.
    const turned = (deg: number): LatticePoint[] => {
      const a = (deg * Math.PI) / 180;
      return withPoints({ 0: [GATE, P(Math.round(-30000 + 1000 * Math.sin(a)), Math.round(1000 * Math.cos(a)))], 1: [P(-30000, -7000)] });
    };
    expect(wordsOf(laid(turned(99)))).toBe("E_INVARIANT laid: a gate's angle: the line's two sides at the gate -30000,0 meet at less than 10000 centidegrees");
    expect(wordsOf(laid(turned(101)))).toBe('ok');
    // The same corner where no gate stands: lawful.
    expect(wordsOf(laid(turned(99), { gate: P(-30000, 7000) }))).toBe('ok');
  });

  it('refused: a side past 40 m of the edge — measured from the edge handed over, never from the line', () => {
    expect(wordsOf(laid(withPoints({ 5: [P(0, -34100)] })))).toMatch(/^E_INVARIANT band: the trace departs from its boundary by more than 4000 cm on 2 side\(s\)/);
    expect(wordsOf(laid(withPoints({ 5: [P(0, -33900)] })))).toBe('ok');
    // The edge, not the boundary argument: with an edge that lies 50 m out under that line it is lawful.
    const out = EDGE.map((q) => (q.y === -30000 && Math.abs(q.x) < 20000 ? P(q.x, -33000) : q));
    expect(wordsOf(laid(withPoints({ 5: [P(0, -34100)] }), { edge: out }))).toBe('ok');
  });

  it('a side 0.8 m long at 39.95 m from the edge keeps the band: where the bound clears nothing the side is measured', () => {
    expect(wordsOf(laid(withPoints({ 5: [P(-40, -33995), P(40, -33995)] })))).toBe('ok');
  });

  it('refused: a side over water that is no crossing handed over; with its crossing the same line has its water gate', () => {
    const ring = [P(10000, -40000), P(12000, -40000), P(12000, -20000), P(10000, -20000)];
    const line = withPoints({ 5: [P(0, -30000), P(10000, -30000), P(12000, -30000)] });
    const chord: WaterCrossing = { body: 'river:1', entry: P(10000, -30000), exit: P(12000, -30000), chord: true, course: [P(10000, -30000), P(12000, -30000)], clear: true };
    expect(wordsOf(laid(line, { ring }))).toMatch(/^E_INVARIANT water: the trace's side 10000,-30000 → 12000,-30000 lies over water/);
    expect(wordsOf(laid(line, { ring, crossings: [{ ...chord, clear: false }] }))).toMatch(/^E_INVARIANT water: the crossing from 10000,-30000 to 12000,-30000 has no clear chord/);
    const t = laid(line, { ring, crossings: [chord] });
    expect(wordsOf(t)).toBe('ok');
    expect(t.r.ok && t.r.value.traced.waterGates.map((g) => g.bankAt)).toEqual([[P(10000, -30000), P(12000, -30000)]]);
    expect(verticesWith(t.plat, 'gate_end', 'gate:w0')).toHaveLength(2);
  });

  it('refused: a gate that is no point of the line (read back once the batch has committed: the caller\'s batch undoes it)', () => {
    const { r } = laid(LINE.filter((_q, i) => i !== 0));
    expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toMatch(/^E_INVARIANT trace: gate gate:0 is not on the committed trace/);
  });
});

/** The base's S1, S3 and S4 (as far as `last`) at a seed. */
function derived(bp: BaseBlueprint, seed: number, last: 'S3' | 'S4') {
  const registry = createRegistry();
  registerBase(registry);
  const product = registry.products.get('base');
  if (product === undefined) throw new Error('laid.test: no base product');
  const keep = last === 'S3' ? ['S1', 'S2', 'S3'] : ['S1', 'S2', 'S3', 'S4'];
  const stages = product.stages.map((s) => (keep.includes(stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ok({}) })));
  product.stages.splice(0, product.stages.length, ...stages);
  const out = run(registry, { ...bp, seed: seed as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
  expect(out.report.bugs).toEqual([]);
  const data = out.model.data;
  return { k: out.model.kernel, plat: out.model.kernel.plat(GROUND), commit: data.get('s3.commit') as S3Commit, s4: data.get('s4') as S4Output | undefined, slice: data.get('s3.slice') as S3Slice };
}
const digests = (p: Plat): unknown[] => ([0, 1, 2, 3, 4] as const).map((l) => levelDigest(p, l));

const TOWNS: readonly [string, BaseBlueprint, number][] = [['flat 1', FLAT_BLUEPRINT, 1], ['river 13', RIVER_BLUEPRINT, 13]];

describe('stage 1 on its course (`traceWithStrips`)', () => {
  for (const [name, bp, seed] of TOWNS) {
    it(`${name}: the course holds; the slice handed back is the one every later stage reads, and each gate is passed by its street`, () => {
      const t = derived(bp, seed, 'S4');
      expect(t.commit.traced.report.course).toMatchObject({ laid: true, why: null, furtherCrossings: 0 });
      expect(t.slice).toBe(t.commit.slice);
      const wall = closedChain(t.plat, WALL);
      expect(maxDeparture(wall, t.slice.levelSet.outline)).toBeLessThanOrEqual(4000);
      const key = (q: LatticePoint): string => `${String(q.x)},${String(q.y)}`;
      const edges = edgesOf(t.plat).filter((e) => e.rows.some((r) => r.role === 'way'));
      expect(t.slice.gates.length).toBeGreaterThan(4);
      t.slice.gates.forEach((g, i) => {
        expect(t.slice.gateSites[i].at).toEqual(g.at);
        expect(t.slice.destinations.filter((d) => d.id === `gate:${String(g.ordinal)}`).every((d) => d.at.x === g.at.x && d.at.y === g.at.y)).toBe(true);
        expect(verticesWith(t.plat, 'gate', `gate:${String(g.ordinal)}`)).toEqual([g.at]);
        expect(wall.map(key)).toContain(key(g.at));
        // The ways of S4 end or pass at the gate's vertex on both sides of the wall, but where S4 reports that it reached the
        // gate on one side alone (no deck over the river there).
        const unserved = (side: 'in' | 'out'): boolean => t.s4?.report.rungs.some((x) => x.route === `gate:${String(g.ordinal)}/${side}` && x.rung === 'unserved' && x.held) === true;
        const far = edges.flatMap((e) => (key(e.a) === key(g.at) ? [e.b] : key(e.b) === key(g.at) ? [e.a] : []));
        expect(far.some((q) => insideRing(wall, q)), `gate ${String(g.ordinal)} inside`).toBe(!unserved('in'));
        expect(far.some((q) => !insideRing(wall, q)), `gate ${String(g.ordinal)} outside`).toBe(!unserved('out'));
      });
      if (seed === 13) expect(t.commit.waterGates.length).toBeGreaterThan(0);
    }, 120_000);

    it(`${name}: the strips refuse the course once, after their own part is written — the stage is the one traced on its edge, digest for digest, its gates where they were, the reason told`, () => {
      plant.course = 'off';
      const off = derived(bp, seed, 'S3');
      expect(off.commit.traced.report.course).toEqual({ laid: false, why: 'few points', held: [], furtherCrossings: 0 });
      plant.course = 'real';
      const on = derived(bp, seed, 'S3');
      plant.strips = 1;
      const back = derived(bp, seed, 'S3');
      expect(plant.strips).toBe(0);
      expect(back.commit.traced.report.course).toMatchObject({ laid: false, why: 'E_INVARIANT planted: the strips' });
      expect(back.commit.traced.line).toEqual(off.commit.traced.line);
      expect(back.slice.gates).toEqual(off.slice.gates);
      expect(back.slice.gates).not.toEqual(on.slice.gates);
      for (const g of back.slice.gates) expect(ringDist(g.at, back.slice.levelSet.outline)).toBeLessThan(1);
      expect(edgesOf(back.plat).map((e) => `${JSON.stringify([e.a, e.b])}${JSON.stringify(e.rows)}`).sort()).toEqual(edgesOf(off.plat).map((e) => `${JSON.stringify([e.a, e.b])}${JSON.stringify(e.rows)}`).sort());
      expect(digests(back.plat)).toEqual(digests(off.plat));
      expect(digests(back.plat)).not.toEqual(digests(on.plat));
    }, 120_000);
  }

  /** The small site's slice at a seed committed through a kernel that counts its batches from S5a on. */
  const small = (seed = 5): { r: ReturnType<typeof commitS3Slice>; given: S3Slice; before: string; batches: number; plat: Plat } => {
    const given = s3Slice(smallSite(seed));
    const before = JSON.stringify([given.gates, given.gateSites, given.destinations]);
    const { plat, k } = kernelFor(given.site);
    let batches = 0;
    const spy: Kernel = { ...k, tx: (spec, fn) => ((batches += 1), k.tx(spec, fn)) };
    const r = commitS3Slice(given, spy);
    return { r, given, before, batches: batches - 2, plat };
  };
  const courseOf = (t: ReturnType<typeof small>) => (t.r.ok ? t.r.value.traced.report.course : `${t.r.code} ${t.r.detail}`);

  it('trace and strips are one batch, each form of the line a batch of its own; the slice given is not written', () => {
    const t = small();
    expect(courseOf(t)).toMatchObject({ laid: true });
    expect(t.batches).toBe(1);
    expect(JSON.stringify([t.given.gates, t.given.gateSites, t.given.destinations])).toBe(t.before);
    expect(t.r.ok && t.r.value.slice.gates).not.toEqual(t.given.gates);
    plant.strips = 1;
    const back = small();
    expect(courseOf(back)).toMatchObject({ laid: false, why: 'E_INVARIANT planted: the strips' });
    expect(back.batches).toBe(2);
    // Both forms refused: S3 gives the second's words, and nothing of either stands.
    plant.strips = 2;
    const none = small();
    expect(courseOf(none)).toBe('E_INVARIANT planted: the strips');
    expect(none.batches).toBe(2);
    expect([...edgesWith(none.plat, 'wall'), ...edgesWith(none.plat, 'setback')]).toEqual([]);
  });

  it('a course whose gate its street does not cross, or whose gate stands off its route, is not taken', () => {
    const at = (c: Course, i: number, p: LatticePoint): Course => {
      const old = c.gates[i];
      return { ...c, gates: c.gates.map((g, j) => (j === i ? p : g)), line: c.line.map((q) => (q.x === old.x && q.y === old.y ? p : q)) };
    };
    // The gate named 90 cm along the wall from where the street crosses it.
    plant.course = (c) => {
      const g = c.gates[0];
      const j = c.line.findIndex((q) => q.x === g.x && q.y === g.y);
      const n = c.line[(j + 1) % c.line.length];
      const l = Math.hypot(n.x - g.x, n.y - g.y);
      return at(c, 0, P(Math.round(g.x + ((n.x - g.x) * 90) / l), Math.round(g.y + ((n.y - g.y) * 90) / l)));
    };
    const t = small();
    expect(courseOf(t)).toMatchObject({ laid: false, why: 'the street of gate 0 does not cross the line at its own gate' });
    expect(t.r.ok && t.r.value.slice).toBe(t.given);
    // A line drawn in to half its size about the centre: its streets cross it, none of them at its gate.
    plant.course = (c) => ({ ...c, line: c.line.map((q) => P(Math.round(q.x / 2), Math.round(q.y / 2))) });
    expect(courseOf(small())).toMatchObject({ laid: false, why: 'the street of gate 0 does not cross the line at its own gate' });
  });

  it('a street that crosses the line off every gate is counted, once a place, and is no ground to fall back', () => {
    const given = s3Slice(smallSite(5));
    // A road of no gate, twice on the list: gate 0's, moved 30 m along the wall.
    const r0 = given.routes.find((r) => r.ordinal === given.gates[0].ordinal);
    if (r0 === undefined) throw new Error('laid.test: no route');
    const g = given.gates[0].at;
    const l = Math.hypot(g.x, g.y);
    const points = [...given.lattice.points];
    const nodes = r0.nodes.map((n) => points.push(P(Math.round(points[n].x - (3000 * g.y) / l), Math.round(points[n].y + (3000 * g.x) / l))) - 1);
    const slice = { ...given, lattice: { ...given.lattice, points }, routes: [...given.routes, { ...r0, ordinal: 98, nodes }, { ...r0, ordinal: 99, nodes }] } as S3Slice;
    const { k } = kernelFor(slice.site);
    const r = commitS3Slice(slice, k);
    expect(r.ok && r.value.traced.report.course).toMatchObject({ laid: true, furtherCrossings: 1 });
  });

  it('the insertion\'s refusal of the laid line is the reason, its code and its text', () => {
    const given = s3Slice(smallSite(5));
    const { k } = kernelFor(given.site);
    let walls = 0;
    const spy: Kernel = { ...k, geom: { ...k.geom, insertChain: (o, pts, roles, cls, opts) => (roles.some((r) => r.role === 'wall') && (walls += 1) === 1 ? err('E_DEGENERATE', 'planted: the wall') : k.geom.insertChain(o, pts, roles, cls, opts)) } };
    const r = commitS3Slice(given, spy);
    expect(r.ok && r.value.traced.report.course).toMatchObject({ laid: false, why: 'E_DEGENERATE planted: the wall' });
    expect(walls).toBe(2);
  });

  it('its numbers are walls.json\'s, its clearance the outer strip\'s width', () => {
    const given = s3Slice(smallSite(5, { tables: wallsWith('trace', 'pointSpacingM', 35) }));
    const { k } = kernelFor(given.site);
    const input = courseInputOf(given, k, GROUND, NO_WATER);
    expect(input).toMatchObject({ bandCm: 4000, pointSpacingCm: 3500, crossingSlideCm: 4000, turnWeight: 1, departureWeight: 1, heightCapM: 1, frame: { ring: given.site.frameRing, clearanceCm: 1500 } });
    expect(input.edge).toBe(given.levelSet.outline);
    expect(input.streets.map((s) => s.at)).toEqual(given.gates.map((g) => g.at));
    const r = commitS3Slice(given, k);
    const usual = small();
    if (!r.ok || !usual.r.ok) throw new Error('laid.test: a commit was refused');
    expect(r.value.traced.line.length).toBeGreaterThan(1.5 * usual.r.value.traced.line.length);
  });

  it('on a cone the line leaves the edge for the ground above it and keeps the band, every gate on it', () => {
    const s = s3Slice(smallSite(6));
    const t0 = s.site.terrain;
    const heightCm = new Int32Array(t0.cols * t0.rows);
    for (let i = 0; i < heightCm.length; i += 1) heightCm[i] = Math.round(100_000 - 0.5 * Math.hypot(t0.originX + ((i % t0.cols) + 0.5) * t0.cellCm, t0.originY + (Math.floor(i / t0.cols) + 0.5) * t0.cellCm));
    const on = (terrain: Terrain) => {
      const slice = { ...s, site: { ...s.site, terrain } } as S3Slice;
      const { plat, k } = kernelFor(slice.site);
      const r = commitS3Slice(slice, k);
      if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
      expect(r.value.traced.report.course).toMatchObject({ laid: true });
      const wall = closedChain(plat, WALL);
      expect(maxDeparture(wall, s.levelSet.outline, 25)).toBeLessThanOrEqual(4000);
      for (const g of r.value.slice.gates) expect(verticesWith(plat, 'gate', `gate:${String(g.ordinal)}`)).toEqual([g.at]);
      return r.value.traced.line.reduce((m, q) => m + Math.hypot(q.x, q.y), 0) / r.value.traced.line.length;
    };
    expect(on(t0) - on({ ...t0, heightCm })).toBeGreaterThan(500);
  });
});

describe('the wall keeps off the map\'s border (testkit\'s EP20 blueprint, the town fills the map; C-0650)', () => {
  // Without the frame among the course's inputs a vertex stood 2.42 m outside the border at 3675333415, 0.33 m at 8.
  const EP20 = { size: { rung: 'CITY', aspect: 1, areaHa: 12 }, site: { relief: 'plain', river: null }, terrain: 'flat', walledHa: 220 } as BaseBlueprint;
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 3675333415]) {
    it(`seed ${String(seed)}: no vertex of the wall nearer to it than the outer strip's width`, () => {
      const t = derived(EP20, seed, 'S3');
      expect(t.commit.traced.report.course).toMatchObject({ laid: true });
      const frame = t.slice.site.frameRing;
      for (const q of closedChain(t.plat, WALL)) {
        expect(insideRing(frame, q)).toBe(true);
        expect(ringDist(q, frame)).toBeGreaterThanOrEqual(1500 - 1);
      }
    }, 60_000);
  }
});

describe('the parts', () => {
  it('partsOfBatch: a part\'s refusal, passed on, undoes every part; a declared batch inside is refused; reads and writes are the kernel\'s', () => {
    const site = smallSite(2);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const lay = (kk: Kernel, id: string, y: number) => kk.tx(l1Spec(GROUND, 5), (o) => kk.geom.insertChain(o, [P(0, y), P(9000, y)], [{ role: 'way', entity: id }], 'mandatory', {}));
    const whole = (second: boolean) => k.tx(l1Spec(GROUND, 5), (o) => {
      const part = partsOfBatch(k, o);
      const a = lay(part, 'way:a', 0);
      if (!a.ok) return err(a.code, a.detail);
      expect(part.resolve({ role: 'way', entity: 'way:a' }, GROUND).view).toBe('edges');
      expect(edgesWith(plat, 'way')).toHaveLength(1);
      expect(part.tx(l1Spec(GROUND, 5, { ops: [] }))).toMatchObject({ ok: false, code: 'E_INVARIANT' });
      const b = part.tx(l1Spec(GROUND, 5), () => (second ? ok('b') : err('E_INVARIANT', 'planted: the second part')));
      return b.ok ? ok(b.value.value) : err(b.code, b.detail);
    });
    const before = digests(plat);
    expect(whole(false)).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: 'planted: the second part' });
    expect(edgesWith(plat, 'way')).toEqual([]);
    expect(digests(plat)).toEqual(before);
    expect(whole(true)).toMatchObject({ ok: true, value: { value: 'b' } });
    expect(edgesWith(plat, 'way')).toHaveLength(1);
  });

  it('streetCrossings: the passages from one side to the other, a corner met counted once, a touch not at all', () => {
    const sq = [P(0, 0), P(1000, 0), P(1000, 1000), P(0, 1000)];
    expect(streetCrossings([P(500, 500), P(500, 2000)], sq)).toEqual([{ x: 500, y: 1000 }]);
    expect(streetCrossings([P(500, 500), P(500, 2000), P(700, 2000), P(700, -500)], sq).map((q) => [q.x, q.y])).toEqual([[500, 1000], [700, 1000], [700, 0]]);
    // Through the corner (10, 10) m and out: one passage. Along the corner's outside: none.
    expect(streetCrossings([P(500, 500), P(1500, 1500)], sq)).toHaveLength(1);
    expect(streetCrossings([P(0, 2000), P(2000, 0)], sq)).toHaveLength(0);
    // A bend standing on the line, back to the side it came from: none; on to the other side: one.
    expect(streetCrossings([P(500, 500), P(1000, 600), P(500, 700)], sq)).toHaveLength(0);
    expect(streetCrossings([P(500, 500), P(1000, 600), P(1500, 600)], sq)).toHaveLength(1);
  });

  it('streetAbout: 150 m each way at the least where the street is so long, the whole of it where it is not', () => {
    const street = Array.from({ length: 41 }, (_u, i) => P(i * 2500, 0));
    const near = streetAbout(street, 20, P(51000, 0));
    expect(near[0].x).toBeLessThanOrEqual(51000 - STREET_REACH_CM);
    expect(near[0].x).toBeGreaterThan(51000 - STREET_REACH_CM - 2500);
    expect(near[near.length - 1].x).toBeGreaterThanOrEqual(51000 + STREET_REACH_CM);
    expect(near[near.length - 1].x).toBeLessThan(51000 + STREET_REACH_CM + 2500);
    expect(streetAbout(street.slice(0, 4), 1, P(3000, 0))).toEqual(street.slice(0, 4));
  });
});
