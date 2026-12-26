// A later wall is the line its course lays (M0-c-04 hardening round S9, line 5; §4.4 S5a *Trace*; C-0650's course for stage
// 1): `traceStep` asks M0-c-02's `layCourse` for a line about the stage's edge, puts each gate where that line crosses its
// own road, and hands the line to the trace with the edge its band is held against and the course's own water crossings.
// Gates' vertices, trace and strips are one batch. Where the course is not taken, for whatever reason, the stage is traced
// on its edge as if no course had been asked for, and the report says why. The refusals are planted: the course, the
// strategy and the strips are replaced by themselves with a switch each, read by stage 2's calls alone.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { err, recomputeLevelDigest, type Kernel, type LatticePoint } from '@plat/kernel';
import { flatFixture, growthStart, mainRoadsStep, mainRoadStream, traceStep, type GrowthStage, type GrowthState } from '../../../src/index.js';
import { boundaryCrossings, wayLines } from '../../../src/growth/boundary.js';
import type { Course } from '../../../src/enceinte/course.js';
import type { TraceOptions } from '../../../src/enceinte/types.js';
import { closedRing, passesOffGates } from './checks.js';
import { deriveToS5, letOver, RELIEF_3000, RELIEF_60, testSized } from './sitefix.js';
import { baseRun, GROUND, ringDist, roleEdges, verticesWith } from './support.js';

const TAG = '[band: moved by the insertion]';

/** What stage 2 meets: the course real, off, or changed; a refusal of the strips or of the trace of a laid line; its first plain trace moved past the band. */
const plant: { course: 'real' | 'off' | ((c: Course) => Course); laid: 'strips' | 'trace' | null; moved: boolean } = { course: 'real', laid: null, moved: false };
/** What stage 2's calls were: the courses given, and each trace's boundary and options. */
const seen: { courses: Course[]; edges: (readonly LatticePoint[])[]; traces: { boundary: readonly LatticePoint[]; opts: TraceOptions }[] } = { courses: [], edges: [], traces: [] };
afterEach(() => {
  plant.course = 'real';
  plant.laid = null;
  plant.moved = false;
  seen.courses = [];
  seen.edges = [];
  seen.traces = [];
});

vi.mock('../../../src/enceinte/course.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/course.js')>();
  return {
    ...real,
    layCourse: (input: Parameters<typeof real.layCourse>[0]) => {
      const c = real.layCourse(input);
      // Stage 1's core is the plaza alone; a later wall's has the wall before it.
      if (input.core.length === 1) return c;
      seen.edges.push(input.edge);
      if (plant.course === 'off') return { why: 'few points' as const };
      const given = 'why' in c || plant.course === 'real' ? c : plant.course(c);
      if (!('why' in given)) seen.courses.push(given);
      return given;
    },
  };
});
vi.mock('../../../src/enceinte/trace.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/trace.js')>();
  const trace: typeof real.baseEnceinte.trace = (...a) => {
    const opts = a[8] ?? {};
    if (opts.stage === 2) seen.traces.push({ boundary: a[0], opts });
    const r = real.baseEnceinte.trace(...a);
    if (opts.stage === 2 && plant.moved && opts.bandSlackCm === undefined) return err('E_INVARIANT', `planted ${TAG}`);
    return opts.stage === 2 && opts.laid !== undefined && plant.laid === 'trace' ? err('E_INVARIANT', 'planted: the trace of the laid line') : r;
  };
  return { ...real, baseEnceinte: Object.freeze({ trace }) };
});
vi.mock('../../../src/enceinte/strips.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/strips.js')>();
  return {
    ...real,
    layStrips: (...a: Parameters<typeof real.layStrips>) => {
      const r = real.layStrips(...a);
      return plant.laid === 'strips' && seen.traces.at(-1)?.opts.laid !== undefined ? err('E_INVARIANT', 'planted: the strips of the laid line') : r;
    },
  };
});

const at = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;

/** The small flat site as stage 2's trace begins; `wrap` may stand before its kernel. */
function small(wrap: (k: Kernel) => Kernel = (k) => k): GrowthState {
  const b = baseRun(flatFixture(1, { frameAreaHa: 400, walledHa: 30 }));
  const state = { ...growthStart({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k }) };
  const m = mainRoadsStep(state, 2, mainRoadStream(b.slice));
  expect(m.ok ? 'ok' : `${m.code} ${m.detail}`).toBe('ok');
  return Object.assign(state, { kernel: wrap(b.k) });
}

/** Stage 2's trace; refused, it throws. */
function traced(state: GrowthState): GrowthStage {
  const t = traceStep(state, 2);
  if (!t.ok) throw new Error(`later-course.test: ${t.code} ${t.detail}`);
  return t.value;
}

/** The crossings of the standing roads with stage 2's edge, read before its trace. */
function asked(state: GrowthState): ReturnType<typeof boundaryCrossings> {
  return boundaryCrossings(state.stages[1].boundary?.set.outline ?? [], wayLines(state.kernel, state.ways.map((w) => w.id)), state.slice.site.centre);
}

const digests = (state: GrowthState): string[] => [0, 1].map((l) => JSON.stringify(recomputeLevelDigest(state.kernel.plat(GROUND), l as 0 | 1)));

/** Every promise of a wall on its course: as many gates as crossings, each on the line and on its own road by lattice equality. */
function onItsCourse(state: GrowthState, xs: ReturnType<typeof asked>, first: number): void {
  const st = traced(state);
  const tr = st.trace;
  if (tr === null) throw new Error('later-course.test: no trace');
  const course = seen.courses[0];
  expect(tr.traced.report.course).toEqual({ laid: true, why: null, held: course.held, furtherCrossings: tr.traced.report.course?.furtherCrossings });
  const plat = state.kernel.plat(GROUND);
  const ways = roleEdges(plat, 'way');
  const line = new Set((st.wall ?? []).map(at));
  const mains = st.gates.filter((g) => g.kind === 'main');
  expect(mains.map((g) => [g.id, g.way])).toEqual(xs.map((x, i) => [`gate:${String(first + i)}`, x.way]));
  expect(state.nextGateOrdinal).toBe(first + xs.length);
  const gates = mains.map((g) => verticesWith(plat, 'gate', g.id));
  gates.forEach((v, i) => {
    expect(v.length).toBe(1);
    expect(line.has(at(v[0]))).toBe(true);
    expect((ways.get(xs[i].way) ?? []).flat().map(at)).toContain(at(v[0]));
    // At the course's point for this street, no farther than a street's own crossing may lie.
    expect(Math.hypot(v[0].x - course.gates[i].x, v[0].y - course.gates[i].y)).toBeLessThanOrEqual(60);
  });
  // The trace was handed the line, the stage's edge for its band, and the course's own water crossings, once.
  expect(seen.traces.length).toBe(1);
  const { laid } = seen.traces[0].opts;
  expect(laid?.edge).toEqual(st.boundary?.set.outline);
  expect(laid?.crossings).toEqual(course.crossings);
  const moved = course.line.map((q) => gates[course.gates.findIndex((g) => at(g) === at(q))]?.[0] ?? q);
  expect(new Set(laid?.line.map(at))).toEqual(new Set(moved.map(at)));
  expect(tr.traced.report.departureCm).toBeGreaterThan(0);
  // Every crossing of a standing road with the wall off its gates is in the report, whether that road has a gate or not.
  const off = passesOffGates([...ways.values()], closedRing(roleEdges(plat, 'wall').get('enceinte:2') ?? []), gates.flat());
  expect(tr.traced.report.course?.furtherCrossings).toBe(off.size);
}

describe('a later wall is laid by its course (§4.4 S5a *Trace*)', () => {
  it('on the small flat site: a gate for each crossing of the edge, on the line and on its road; two batches, the plan and the wall', { timeout: 120_000 }, () => {
    let batches = 0;
    const state = small((k) => Object.freeze({ ...k, tx: ((spec: never, fn: never) => ((batches += 1), k.tx(spec, fn))) as Kernel['tx'] }));
    const xs = asked(state);
    expect(xs.length).toBe(4);
    onItsCourse(state, xs, state.nextGateOrdinal);
    expect(batches).toBe(2);
  });

  it('over a river: the water crossings handed on are the course\'s, a water gate at each', { timeout: 300_000 }, () => {
    const state = letOver(deriveToS5(testSized(RELIEF_60), 12, 'default'));
    expect(mainRoadsStep(state, 2, mainRoadStream(state.slice)).ok).toBe(true);
    onItsCourse(state, asked(state), state.nextGateOrdinal);
    expect(seen.courses[0].crossings.length).toBe(2);
    expect(state.stages[1].trace?.waterGates.length).toBe(2);
  });

  for (const [name, bp, seed, further] of [
    ['relief-60 at the test size, seed 48: one road crosses the laid wall once more off its gate, counted and no gate', testSized(RELIEF_60), 48, 1],
    ['relief-3000 at CITY, seed 8: the road that crosses it once more has no gate on this wall', RELIEF_3000, 8, 1],
    ['relief-60 at the test size, seed 36: a road that crosses the line as handed on, and the wall as the insertion laid it nowhere', testSized(RELIEF_60), 36, 0],
    ['relief-60 at the test size, seed 37: a road that ends along the wall passes it nowhere', testSized(RELIEF_60), 37, 0],
    ['relief-3000 at CITY, seed 1: a road runs 2.8 m along the wall into its gate, and is not counted', RELIEF_3000, 1, 0],
    ['relief-3000 at CITY, seed 29: a road the insertion laid along the wall for 11 m passes it nowhere', RELIEF_3000, 29, 0],
  ] as const) {
    it(name, { timeout: 300_000 }, () => {
      const state = deriveToS5(bp, seed, 'default');
      expect(mainRoadsStep(state, 2, mainRoadStream(state.slice)).ok).toBe(true);
      onItsCourse(state, asked(state), state.nextGateOrdinal);
      expect(state.stages[1].trace?.traced.report.course?.furtherCrossings).toBe(further);
    });
  }
});

describe('where the course is not taken the stage is traced on its edge', () => {
  /** The stage as traced with the course switched off: its record and the arena's digests. */
  function off(): { digests: string[]; gates: unknown; wall: unknown } {
    plant.course = 'off';
    const state = small();
    const st = traced(state);
    expect(st.trace?.traced.report.course).toEqual({ laid: false, why: 'few points', held: [], furtherCrossings: 0 });
    return { digests: digests(state), gates: st.gates, wall: st.wall };
  }

  it("the course's own reason: every gate within the snap of its road's crossing of the edge, no laid line handed on", { timeout: 120_000 }, () => {
    plant.course = 'off';
    const state = small();
    const xs = asked(state);
    const st = traced(state);
    expect(seen.traces.map((t) => t.opts.laid)).toEqual([undefined]);
    const edge = st.boundary?.set.outline ?? [];
    st.gates.filter((g) => g.kind === 'main').forEach((g, i) => {
      const [v] = verticesWith(state.kernel.plat(GROUND), 'gate', g.id);
      expect(g.way).toBe(xs[i].way);
      expect(ringDist(v, edge)).toBeLessThanOrEqual(53);
    });
  });

  for (const [what, laid] of [['the strips', 'strips'], ['the trace', 'trace']] as const) {
    it(`${what} of the laid line refused: nothing of it stays, the arena digest for digest the one with the course switched off`, { timeout: 120_000 }, () => {
      const plain = off();
      plant.course = 'real';
      plant.laid = laid;
      seen.traces = [];
      const state = small();
      const st = traced(state);
      expect(seen.traces.map((t) => t.opts.laid !== undefined)).toEqual([true, false]);
      expect(digests(state)).toEqual(plain.digests);
      expect([st.gates, st.wall]).toEqual([plain.gates, plain.wall]);
      const why = laid === 'strips' ? 'E_INVARIANT planted: the strips of the laid line' : 'E_INVARIANT planted: the trace of the laid line';
      expect(st.trace?.traced.report.course).toEqual({ laid: false, why, held: seen.courses[0].held, furtherCrossings: 0 });
      // The town goes on from there: the next stage's roads and its step.
      expect(mainRoadsStep(state, 3, mainRoadStream(state.slice)).ok).toBe(true);
    });
  }

  it('a road that does not cross the line at its own gate: by name, no laid line tried', { timeout: 120_000 }, () => {
    plant.course = (c) => ({ ...c, gates: c.gates.map((g, i) => (i === 1 ? ({ x: g.x + 500, y: g.y } as LatticePoint) : g)) });
    const state = small();
    const first = state.nextGateOrdinal;
    const way = asked(state)[1].way;
    expect(traced(state).trace?.traced.report.course).toMatchObject({ laid: false, why: `the street of gate ${String(first + 1)} (${way}) does not cross the line at its own gate` });
    expect(seen.traces.map((t) => t.opts.laid !== undefined)).toEqual([false]);
  });

  it("a gate put on another road's crossing: its own road's is asked for, by name (N-87)", { timeout: 120_000 }, () => {
    plant.course = (c) => ({ ...c, gates: c.gates.map((g, i) => (i === 1 ? (c.gates[0] as LatticePoint) : g)) });
    const state = small();
    const first = state.nextGateOrdinal;
    const xs = asked(state);
    expect(xs[1].way).not.toBe(xs[0].way);
    expect(traced(state).trace?.traced.report.course).toMatchObject({ laid: false, why: `the street of gate ${String(first + 1)} (${xs[1].way}) does not cross the line at its own gate` });
    expect(seen.traces.map((x) => x.opts.laid !== undefined)).toEqual([false]);
  });

  it('two gates of one road that find the same crossing, relief-3000 at CITY, seed 11: a gate each, on the edge', { timeout: 300_000 }, () => {
    const state = deriveToS5(RELIEF_3000, 11, 'default');
    expect(mainRoadsStep(state, 2, mainRoadStream(state.slice)).ok).toBe(true);
    const xs = asked(state);
    const st = traced(state);
    expect(st.trace?.traced.report.course).toMatchObject({ laid: false, why: 'two gates find the same crossing of their street with the line' });
    expect(new Set(xs.map((x) => x.way)).size).toBeLessThan(xs.length);
    const places = st.gates.filter((g) => g.kind === 'main').map((g) => verticesWith(state.kernel.plat(GROUND), 'gate', g.id).map(at).join());
    expect(places.length).toBe(xs.length);
    expect(new Set(places).size).toBe(xs.length);
  });

  it("the plain trace's second try is a batch of its own, made only where the insertion moved the first past the band (C-0567)", { timeout: 240_000 }, () => {
    plant.course = 'off';
    /** Stage 2 with its trace batches refused as given, in their order: the gate plan's comes first and is let through. */
    const run = (refuse: readonly (string | null)[]): { t: ReturnType<typeof traceStep>; slacks: (number | undefined)[]; batches: number } => {
      let n = -1;
      seen.traces = [];
      const state = small((k) => Object.freeze({
        ...k,
        tx: ((spec: never, fn: never) => {
          const r = k.tx(spec, n >= 0 && typeof refuse[n] === 'string' ? ((o: never) => ((fn as (o: never) => unknown)(o), err('E_INVARIANT', refuse[n] as string))) as never : fn);
          n += 1;
          return r;
        }) as Kernel['tx'],
      }));
      const t = traceStep(state, 2);
      return { t, slacks: seen.traces.map((x) => x.opts.bandSlackCm), batches: n };
    };
    // The strategy's own refusal, its wall written: the batch undoes it, and the second try is laid on the arena as it was.
    plant.moved = true;
    const own = run([]);
    expect([own.t.ok, own.slacks, own.batches]).toEqual([true, [undefined, 74], 2]);
    plant.moved = false;
    const once = run([null]);
    expect([once.t.ok, once.slacks, once.batches]).toEqual([true, [undefined], 1]);
    const again = run([`first ${TAG}`, null]);
    expect([again.t.ok, again.slacks, again.batches]).toEqual([true, [undefined, 74], 2]);
    const both = run([`first ${TAG}`, 'second']);
    expect(both.t).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: `first ${TAG}` });
    const other = run(['another refusal', null]);
    expect(other.t).toMatchObject({ ok: false, detail: 'another refusal' });
    expect(other.batches).toBe(1);
  });
});
