// The planner on scalars against the form it replaced (M0-b-02, hardening round S4; §4.6 steps 1–7): the same input gives
// the same doubles, to the bit. `planner-old/` holds the base's planner.ts and sides.ts; the served ones are read by path.
// The input: 2 × the run's fuzz size of faces of each of M0-b-04's five kinds, each with streets of its own drawn beside
// it (portals, some of them another chain's), planned under every context the planner knows; and every `planCut` and
// `faceSides` call of two CITY towns, caught by wrapping the two modules and answered by both forms as it comes. A layout
// test reaches neither, so the file stands here by loan. It goes, with `planner-old/`, when S8 turns to the plan-first
// form; what must hold after that is pinned in packages/layout/test/infill/planner/.
import fc from 'fast-check';
import { createRng, entityKey, seedKey, type Hash128, type LatticePoint } from '@plat/kernel';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as served from '../../../packages/layout/src/infill/planner.js';
import * as servedSides from '../../../packages/layout/src/infill/sides.js';
import { faceAt, faceSeed, M0B_KINDS } from '../../src/bentcut/index.js';
import { derive, type RunKind } from '../../src/fusion/runs.js';
import * as old from './planner-old/planner.js';
import * as oldSides from './planner-old/sides.js';

type XY = served.XY;

/** Where two answers first differ (a path and both values), or null when they are one answer to the bit. */
function differ(a: unknown, b: unknown, at = ''): string | null {
  if (typeof a === 'number' || typeof b === 'number' || typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) {
    return Object.is(a, b) ? null : `${at}: ${String(a)} | ${String(b)}`;
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return `${at}: {${ka.join()}} | {${kb.join()}}`;
  for (const k of ka) {
    const d = differ((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${at}.${k}`);
    if (d !== null) return d;
  }
  return null;
}

/** The two forms' answers to one call, a throw being an answer too. */
function both<T>(mine: () => T, theirs: () => T): string | null {
  const run = (f: () => T): unknown => {
    try {
      return f();
    } catch (e) {
      return { thrown: String(e) };
    }
  };
  return differ(run(mine), run(theirs));
}

// ---- the calls of a town -------------------------------------------------------------------------------------------------

/** What the wrapped modules saw while `on`: the calls, each kind of plan, and the first answers that differ. */
const seen = vi.hoisted(() => ({
  on: false,
  plans: 0,
  sides: 0,
  kinds: new Map<string, number>(),
  problems: [] as string[],
  plan: null as null | ((real: unknown, args: unknown[]) => unknown),
  side: null as null | ((real: unknown, args: unknown[]) => unknown),
}));

vi.mock('../../../packages/layout/src/infill/planner.js', async (orig) => {
  const m = await orig<typeof import('../../../packages/layout/src/infill/planner.js')>();
  return { ...m, planCut: (...a: Parameters<typeof m.planCut>) => (seen.on && seen.plan !== null ? seen.plan(m.planCut, a) : m.planCut(...a)) };
});
vi.mock('../../../packages/layout/src/infill/sides.js', async (orig) => {
  const m = await orig<typeof import('../../../packages/layout/src/infill/sides.js')>();
  return { ...m, faceSides: (...a: Parameters<typeof m.faceSides>) => (seen.on && seen.side !== null ? seen.side(m.faceSides, a) : m.faceSides(...a)) };
});

/** A derivation's Rng read through a tape: what the served planner asks and draws, for the old one to be answered with. */
function taped(real: served.PlanStreams): { first: served.PlanStreams; again: served.PlanStreams; left: () => number } {
  const asked: { key: unknown[]; drawn: number[] }[] = [];
  let next = 0;
  const first = {
    stream(...key: Parameters<typeof real.rng.stream>) {
      const s = real.rng.stream(...key);
      const entry = { key, drawn: [] as number[] };
      asked.push(entry);
      return {
        float01() {
          const u = s.float01();
          entry.drawn.push(u);
          return u;
        },
      };
    },
  };
  const again = {
    stream(...key: unknown[]) {
      const entry = asked[next];
      next += 1;
      const d = entry === undefined ? 'one stream more' : differ(entry.key, key);
      if (d !== null) throw new Error(`the old form asks another stream: ${d}`);
      let i = 0;
      return {
        float01() {
          i += 1;
          if (i > entry.drawn.length) throw new Error('the old form draws more');
          return entry.drawn[i - 1];
        },
      };
    },
  };
  return { first: { ...real, rng: first as never }, again: { ...real, rng: again as never }, left: () => asked.length - next };
}

function note(what: string, d: string | null): void {
  if (d !== null && seen.problems.length < 5) seen.problems.push(`${what} ${d}`);
}

seen.plan = (real, args) => {
  const [face, ctx, streams] = args as Parameters<typeof served.planCut>;
  const t = taped(streams);
  const mine = (real as typeof served.planCut)(face, ctx, t.first);
  seen.plans += 1;
  const kind = mine.ok ? mine.value.kind : mine.code;
  seen.kinds.set(kind, (seen.kinds.get(kind) ?? 0) + 1);
  note(`plan ${String(seen.plans)}`, both(() => mine as unknown, () => old.planCut(face, ctx, t.again)));
  if (t.left() !== 0) note(`plan ${String(seen.plans)}`, 'the old form asks fewer streams');
  return mine;
};
seen.side = (real, args) => {
  const a = args as Parameters<typeof servedSides.faceSides>;
  const mine = (real as typeof servedSides.faceSides)(...a);
  seen.sides += 1;
  note(`sides ${String(seen.sides)}`, differ(mine, oldSides.faceSides(...a)));
  return mine;
};

afterEach(() => {
  seen.on = false;
  seen.plans = 0;
  seen.sides = 0;
  seen.kinds.clear();
  seen.problems.length = 0;
});

// ---- a generated face's streets, and points to ask about -------------------------------------------------------------------

/** mulberry32: the test's own draws, seeded by the face's. */
function draws(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const whole = (x: number, y: number): LatticePoint => ({ x: Math.round(x), y: Math.round(y) }) as LatticePoint;

/** A street beside each side of the face's outer ring: the side's own points moved out, run past both ends, on the lattice; two in three bound the district and carry portals. */
function streets(sides: servedSides.FaceSides, u: () => number): served.KerbSpine[] {
  const out: served.KerbSpine[] = [];
  for (const run of sides.runs) {
    if (run.ring !== 0) continue;
    const hw = 150 + Math.floor(u() * 400);
    const { x: dx, y: dy } = run.dir;
    const over = 1500 * u();
    const pts = [
      whole(run.points[0].x + dy * hw - dx * over, run.points[0].y - dx * hw - dy * over),
      ...run.points.map((p) => whole(p.x + dy * hw, p.y - dx * hw)),
      whole(run.b.x + dy * hw + dx * over, run.b.y - dx * hw + dy * over),
    ];
    const portals: served.KerbPortal[] = [];
    if (u() < 2 / 3) {
      for (let i = 0; i < 3; i += 1) {
        const at = pts[Math.floor(u() * (pts.length - 1))];
        const next = pts[pts.indexOf(at) + 1];
        const k = u();
        portals.push({ at: i === 0 ? at : whole(at.x + (next.x - at.x) * k, at.y + (next.y - at.y) * k), laneWidthCm: 200 + Math.floor(u() * 400), ...(i === 0 ? { pastCm: Math.floor(u() * 1200) } : {}) });
      }
    }
    out.push({ points: pts, halfWidthCm: hw, ...(portals.length > 0 ? { bounding: true, portals } : {}) });
  }
  return out;
}

/** The contexts: the design's numbers as the planner's own tests take them, the parity preset, a plot cut, a slope, no corner scale, narrow lanes. */
const CONTEXTS: readonly served.PlanContext[] = [
  { depthRangeM: [24, 40], minFrontageM: 4 },
  { depthRangeM: [24, 40], minFrontageM: 4, preset: 'MFCG' },
  { depthRangeM: [18, 30], minFrontageM: 5, cutKind: 'plot' },
  { depthRangeM: [24, 40], minFrontageM: 4, slope: { meanSlope: 0.12, contour: { x: 0.4, y: 1 } } },
  { depthRangeM: [20, 60], minFrontageM: 7, cornerScaleCm: 0, newLaneWidthCm: 250 },
];

/** Every question of sides.ts, asked of one face at drawn points, its own corners and the degenerate cases. */
function questions(sides: servedSides.FaceSides, u: () => number): string | null {
  const rings = sides.rings;
  const outer = rings[0];
  const box = outer.reduce((b, p) => [Math.min(b[0], p.x), Math.min(b[1], p.y), Math.max(b[2], p.x), Math.max(b[3], p.y)], [Infinity, Infinity, -Infinity, -Infinity]);
  const any = (): XY => ({ x: box[0] + (box[2] - box[0]) * u(), y: box[1] + (box[3] - box[1]) * u() });
  const ring = rings[Math.floor(u() * rings.length)];
  const i = Math.floor(u() * ring.length);
  const [v, w] = [ring[i], ring[(i + 1) % ring.length]];
  const q = any();
  const far = any();
  const cell = whole(q.x, q.y);
  const mid = { x: (v.x + w.x) / 2, y: (v.y + w.y) / 2 };
  const edge = oldSides.unit(oldSides.sub(w, v)) as XY;
  const inward = oldSides.leftOf(edge);
  const slant = oldSides.unit(oldSides.sub(far, q)) as XY;
  const [m, o] = [servedSides, oldSides];
  const line = sides.runs[Math.floor(u() * sides.runs.length)].points;
  const doubled = [line[0], ...line, line[line.length - 1]];
  const total = o.lineLength(line);
  const checks: (() => string | null)[] = [
    ...[q, cell, { x: q.x, y: v.y }, mid].map((p) => () => differ(m.insideFace(rings, p), o.insideFace(rings, p))),
    ...([[q, far], [v, w], [v, far], [mid, any()], [q, q]] as const).map(([a, b]) => () => differ(m.segmentClear(rings, a, b, 0.5), o.segmentClear(rings, a, b, 0.5))),
    ...([[mid, inward], [q, slant], [q, edge], [v, edge], [cell, { x: 0, y: 1 }]] as const).flatMap(([a, d]) => [
      () => differ(m.rayHit(rings, a, d, 0.5), o.rayHit(rings, a, d, 0.5)),
      () => differ(m.rayHit(rings, a, d, 0.5, 4000), o.rayHit(rings, a, d, 0.5, 4000)),
      () => differ(m.lineCrossings(rings, a, d), o.lineCrossings(rings, a, d)),
    ]),
    ...[0, rings.length - 1, rings.length].flatMap((r) => [q, v, mid].map((p) => () => differ(m.runAt(sides, r, p), o.runAt(sides, r, p)))),
    ...([[q, v, w], [far, q, far], [q, v, v], [q, v, { x: v.x + 0.5, y: v.y }]] as const).map(([p, a, b]) => () => differ(m.nearestOnSegment(p, a, b), o.nearestOnSegment(p, a, b))),
    ...[-1, 0, total * u(), o.lineLength(line.slice(0, 2)), total, total + 1].flatMap((s) => [line, doubled].map((l) => () => differ(m.pointAtLength(l, s), o.pointAtLength(l, s)))),
    ...[q, v, mid, cell].flatMap((p) => [line, doubled].map((l) => () => differ(m.lengthAt(l, p), o.lengthAt(l, p)) ?? differ(m.lengthAtKept(l, p), o.lengthAt(l, p)) ?? differ(m.lengthAtKept(l, p), o.lengthAt(l, p)))),
    () => differ(m.lineLength(doubled), o.lineLength(doubled)),
    ...[oldSides.sub(far, q), { x: 2 ** -21, y: 0 }, { x: 2 ** -20, y: 0 }, { x: 0, y: 0 }, { x: NaN, y: 1 }, { x: Infinity, y: 1 }].map((d) => () => differ(m.unit(d), o.unit(d))),
    ...[edge, inward, slant].map((d) => () => differ(served.farSide(sides, q, d), old.farSide(sides, q, d))),
  ];
  for (const [k, c] of checks.entries()) {
    const d = c();
    if (d !== null) return `question ${String(k)} ${d}`;
  }
  return null;
}

const N = 2 * (fc.readConfigureGlobal().numRuns ?? 10_000);
const SEED = 20_261_223;

describe('the planner on scalars gives the old form’s doubles', () => {
  for (const kind of M0B_KINDS) {
    it(`${kind}: ${String(N)} faces with streets, under every context, and every question of the sides`, () => {
      const kinds = new Map<string, number>();
      let slid = 0;
      let arcs = 0;
      const problems: string[] = [];
      for (let i = 0; i < N && problems.length < 3; i += 1) {
        const polygon = faceAt(kind, i, SEED).polygon;
        const u = draws(faceSeed(kind, SEED, i));
        const sides = oldSides.faceSides(polygon, 1000, 300, 500);
        const face: served.KerbFace = { rings: polygon, spines: streets(sides, u) };
        const streams = (): served.PlanStreams => ({ rng: createRng(), faceKey: entityKey(seedKey(i), [0x1234_5678, 0x0bad_cafe] as unknown as Hash128 as never, { layer: 'ground', part: 0 }), entity: `face:${String(i)}` });
        const see = (what: string, d: string | null): void => {
          if (d !== null) problems.push(`${kind} ${String(i)} ${what} ${d}`);
        };
        const ctx = CONTEXTS[i % CONTEXTS.length];
        const mine = served.planCut(face, ctx, streams());
        see('plan', both(() => mine as unknown, () => old.planCut(face, ctx, streams())));
        const plan = mine.ok ? mine.value : mine.partial;
        if (plan !== undefined && plan.kind !== 'block') {
          const later = { ...ctx, attempt: 1 + (i % 2), stop: plan.stop };
          see('a later attempt', both(() => served.planCut(face, later, streams()) as unknown, () => old.planCut(face, later, streams())));
        }
        const what = plan?.kind ?? 'none';
        kinds.set(what, (kinds.get(what) ?? 0) + 1);
        if (plan?.kind === 'cut') {
          if (plan.cut.ends.some((e) => e.slidCm > 0)) slid += 1;
          if (plan.cut.fillet?.filleted === true) arcs += 1;
        }
        see('sides', differ(servedSides.faceSides(polygon, 1000, 300, 500), sides));
        see('', questions(sides, u));
      }
      expect(problems).toEqual([]);
      // The sweep reaches what it is for: cuts, ends slid out of a portal's reach, next rungs and arcs.
      expect(kinds.get('cut') ?? 0).toBeGreaterThan(N / 8);
      expect(slid).toBeGreaterThan(N / 100);
      expect(kinds.get('nextRung') ?? 0).toBeGreaterThan(0);
      expect(arcs).toBeGreaterThan(0);
    }, 1_800_000);
  }
});

describe('a street’s array is what its portals’ lengths are kept by', () => {
  it('a face planned twice, the second time with its street split: the second plan reads the new array', () => {
    // A block 140 × 60 m; its south street, 3 m out, runs a little uphill and bounds the district, with a portal beside
    // the end of each plan. Split, the street keeps its ends and its portal and gains vertices: once the one of a plain
    // split, rounded to the lattice (the portal's length moves by under a hundredth of a centimetre), once with its first
    // stretch laid round a corner (it moves by metres).
    const rings = [[whole(0, 0), whole(14_000, 0), whole(14_000, 6000), whole(0, 6000)]];
    const [a, b] = [whole(-2000, -340), whole(16_000, -297)];
    const splits = [[whole(-1001, -338)], [whole(-1500, -1340), whole(-1001, -338)]];
    const ctx: served.PlanContext = { depthRangeM: [24, 40], minFrontageM: 4, newLaneWidthCm: 250 };
    const streams = (seed: number): served.PlanStreams => ({ rng: createRng(), faceKey: entityKey(seedKey(seed), [1, 2] as unknown as Hash128 as never, { layer: 'ground', part: 0 }), entity: 'face' });
    const moved = [0, 0];
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const [k, v] of splits.entries()) {
        const street = (points: XY[], portals: served.KerbPortal[]): served.KerbFace => ({ rings, spines: [{ points, halfWidthCm: 300, bounding: true, portals }] });
        const free = served.planCut(street([a, b], []), ctx, streams(seed));
        if (!free.ok || free.value.kind !== 'cut') continue;
        const end = free.value.cut.ends.find((e) => e.kind === 'spine');
        if (end === undefined) continue;
        const portals = [{ at: whole(end.point.x + 400, end.point.y), laneWidthCm: 250 }];
        const whole1 = [a, b];
        const first = served.planCut(street(whole1, portals), ctx, streams(seed));
        expect(differ(first, old.planCut(street(whole1, portals), ctx, streams(seed)))).toBeNull();
        const split = [a, ...v, b];
        const second = served.planCut(street(split, portals), ctx, streams(seed));
        expect(differ(second, old.planCut(street(split, portals), ctx, streams(seed)))).toBeNull();
        // The portal's own length moved with the split, so the kept one of the first array would show.
        if (oldSides.lengthAt(split, portals[0].at) !== oldSides.lengthAt(whole1, portals[0].at) && differ(first, second) !== null) moved[k] += 1;
        // And the first array again: what it kept is its own.
        expect(differ(served.planCut(street(whole1, portals), ctx, streams(seed)), first)).toBeNull();
      }
    }
    expect(Math.min(...moved)).toBeGreaterThan(20);
  });
});

describe('every call of a town, answered by both forms', () => {
  // The CITY towns at the full fuzz size; a town of 30 ha of walled land under a reduced one.
  const small = N < 20_000 ? { frameHa: 900, walledHa: 30 } : {};
  const least = N < 20_000 ? 50 : 1000;
  for (const [kind, seed] of [['fusion', 3], ['integrated', 4]] as readonly [RunKind, number][]) {
    it(`${kind} ${String(seed)}${N < 20_000 ? ' (small)' : ' at CITY'}: each planCut and faceSides call, bit for bit`, () => {
      seen.on = true;
      const d = derive(kind, seed, small);
      seen.on = false;
      expect(d.report.bugs).toEqual([]);
      expect(seen.problems).toEqual([]);
      expect(seen.plans).toBeGreaterThan(least);
      expect(seen.sides).toBeGreaterThan(least);
      expect(seen.kinds.get('cut') ?? 0).toBeGreaterThan(least / 4);
    }, 3_600_000);
  }
});
