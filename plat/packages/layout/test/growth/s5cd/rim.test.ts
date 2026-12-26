// The second door of the between-stage trim (the closing note N-s6c-2; hardening round S7; §4.4 S5d, *Between stages*;
// C-0254 (11), C-0524). S5d's top-up grows the rim of the grown level set through S5c's own growth, then hands the rim's
// record to `pruneAndTrim` with the grown boundary. The stand-in demand of C-0016 makes no rim that lays a street, so the
// invariant line of `prune.test.ts` read S5c's records only; here a caller's demand does. The case: the small fixture
// (400 ha, 60 ha walled) at seed 1, stage 3 asked for four times the land it holds in each band. Its rim lays streets, some
// of them provisional; each is read as the trim receives it, by the one helper both files share, and then as the trim
// leaves it.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Id } from '@plat/model';
import { flatFixture } from '../../../src/index.js';
import type { S5dRecord } from '../../../src/growth/capacity.js';
import { wayLines, type StageBoundary } from '../../../src/growth/index.js';
import type { S5cRecord } from '../../../src/growth/proposals.js';
import type { PruneOptions, StageRef } from '../../../src/growth/prune.js';
import { fixtureGrown, grownRun, GROUND, insideRing, onOwnEndRow, polyLength, provisionalAtDoor, roleEdges, segDist, SMALL, tables, type DoorStreet, type Grown } from './support.js';

/** The trim's own entry, watched: `seen` reads each call's arguments, then the trim itself runs on them, unchanged. */
const door = vi.hoisted(() => ({ seen: null as ((stage: unknown, opts: unknown) => void) | null }));
vi.mock('../../../src/growth/prune.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/growth/prune.js')>();
  const pruneAndTrim: typeof real.pruneAndTrim = (stage, opts) => {
    door.seen?.(stage, opts);
    return real.pruneAndTrim(stage, opts);
  };
  return { ...real, pruneAndTrim };
});

/** One call of the trim: its record, and the provisional streets in it with their lines, as they stood at its entry. */
interface Call {
  k: number;
  record: S5cRecord | undefined;
  boundary: StageBoundary | undefined;
  provisional: DoorStreet[];
  lines: Map<Id, { x: number; y: number }[]>;
}

describe('S5d\'s rim hands the trim provisional streets (the small fixture, seed 1, stage 3 asked for four times its land)', () => {
  let g: Grown;
  let d: S5dRecord;
  let rim: S5cRecord;
  let before: StageBoundary;
  const calls: Call[] = [];

  beforeAll(() => {
    // The plain run (no top-up): the stage's land per band, and the boundary the top-up grows from.
    const plain = fixtureGrown(1, SMALL);
    const bandsCm2 = plain.run.capacity[2].check.landByBand.map((l) => l * 4);
    before = plain.run.state.stages[2].boundary as StageBoundary;
    door.seen = (s, o) => {
      const { state, k, record } = s as StageRef;
      const streets = record?.streets.filter((x) => x.provisional) ?? [];
      calls.push({ k, record, boundary: (o as PruneOptions | undefined)?.boundary, provisional: record === undefined ? [] : provisionalAtDoor(record, state), lines: new Map(streets.map((x) => [x.way.id, x.points.slice()])) });
    };
    try {
      g = grownRun(flatFixture(1, SMALL), { demandOf: (k) => (k === 3 ? { bandsCm2 } : undefined) });
    } finally {
      door.seen = null;
    }
    d = g.run.capacity[2];
    if (d.rim === null) throw new Error('rim.test: the demand grew no rim');
    rim = d.rim;
  }, 240_000);

  it('the trim runs on the rim\'s record, which holds provisional streets, each on its own one-armed `end` row', () => {
    expect(d.topUp).toBe('grown');
    // One trim per stage, then the rim's, after stage 3's own.
    expect(calls.map((c) => c.k)).toEqual([1, 2, 3, 3]);
    expect(calls[3].record).toBe(rim);
    expect(calls[3].provisional.map((p) => p.way)).toEqual(['way:22', 'way:23', 'way:24', 'way:27', 'way:28', 'way:29', 'way:30']);
    for (const p of calls[3].provisional) expect(p).toEqual(onOwnEndRow(p.way));
  });

  it('the trim cuts each at the GROWN boundary and leaves none provisional; the prune then takes the short dangling ones', () => {
    // Nothing of the stage is left provisional: not a street of the rim, not a way of the state.
    expect(rim.streets.filter((s) => s.provisional || s.way.provisional).map((s) => s.way.id)).toEqual([]);
    expect(g.run.state.ways.filter((w) => w.provisional).map((w) => w.id)).toEqual([]);
    const pr = d.rimPrune!;
    const at = calls[3];
    const outline = d.boundary!.set.outline;
    const toRing = (q: { x: number; y: number }, ring: readonly { x: number; y: number }[]): number => Math.min(...ring.map((a, i) => segDist(q, a, ring[(i + 1) % ring.length])));
    expect(pr.refused).toEqual({});
    // Every provisional street was cut, once, in the record's order.
    expect(pr.trimmed.map((t) => t.way)).toEqual(at.provisional.map((p) => p.way));
    const block = tables.table('regimes').pair(g.run.state.stages[2].regime, 'blockDepthFloorM')[0] * 100;
    const fates: [Id, string][] = [];
    for (const t of pr.trimmed) {
      const line = at.lines.get(t.way)!;
      // The cut stands on the grown outline, not on the one the rim grew from; the end cut off lay beyond it.
      expect(toRing(t.cutAt, outline), t.way).toBeLessThan(2);
      expect(toRing(t.cutAt, before.set.outline), t.way).toBeGreaterThan(100);
      expect(insideRing(outline, line[line.length - 1]), t.way).toBe(false);
      expect(t.removedCm, t.way).toBeGreaterThan(0);
      const left = polyLength(line) - t.removedCm;
      const st = rim.streets.find((s) => s.way.id === t.way);
      if (st === undefined) {
        // Pruned after its cut: what was left of it was shorter than one block width, and is gone from the arena.
        const p = pr.pruned.find((x) => x.way === t.way);
        expect(p?.lengthCm, t.way).toBeCloseTo(left, 6);
        expect(left, t.way).toBeLessThan(block);
        expect(g.run.state.ways.some((w) => w.id === t.way)).toBe(false);
        fates.push([t.way, 'cut, then pruned']);
        continue;
      }
      // Kept: final, a dead end on a new `end` row of its own, its line in the arena ending at the cut.
      expect(st.points[st.points.length - 1]).toEqual(t.cutAt);
      expect(polyLength(st.points), t.way).toBeCloseTo(left, 6);
      for (const q of st.points.slice(0, -1)) expect(insideRing(outline, q), t.way).toBe(true);
      expect([st.provisional, st.way.provisional, st.ends, st.meets]).toEqual([false, false, 'dead', null]);
      const to = st.way.to.kind === 'junction' ? st.way.to.id : null;
      for (const list of [rim.junctions, g.run.state.junctions]) expect(list.find((j) => j.id === to)).toMatchObject({ kind: 'end', arms: [t.way] });
      const tips = wayLines(g.k, [t.way], GROUND)[0].runs.flatMap((r) => [r.points[0], r.points[r.points.length - 1]]);
      expect(tips).toContainEqual(t.cutAt);
      fates.push([t.way, 'cut and kept']);
    }
    expect(fates).toEqual([
      ['way:22', 'cut, then pruned'],
      ['way:23', 'cut, then pruned'],
      ['way:24', 'cut and kept'],
      ['way:27', 'cut and kept'],
      ['way:28', 'cut, then pruned'],
      ['way:29', 'cut and kept'],
      ['way:30', 'cut and kept'],
    ]);
  });
});

// The rim's streets have several steps, so one read from its far end loses the long part on its main road, and the prune
// then takes the short part outside: the street is gone, its T with it (queue row Q247, hardening round S8).
describe("S5d's rim: a street of several steps keeps the part on its main road (Q247)", () => {
  it.each([
    [28, 'way:23', 3, [59_826, 9_609], 910.724, 7_749.8],
    [54, 'way:23', 2, [-55_601, 19_040], 1_241.364, 5_917.1],
  ] as const)('seed %i: %s', { timeout: 240_000 }, (seed, id, steps, cut, removed, kept) => {
    const bandsCm2 = fixtureGrown(seed, SMALL).run.capacity[2].check.landByBand.map((l) => l * 4);
    const g = grownRun(flatFixture(seed, SMALL), { demandOf: (k) => (k === 3 ? { bandsCm2 } : undefined) });
    const d = g.run.capacity[2];
    const t = d.rimPrune?.trimmed.find((q) => q.way === id);
    expect.soft(d.rimPrune?.refused).toEqual({});
    expect.soft([t?.cutAt.x, t?.cutAt.y]).toEqual(cut);
    expect.soft(t?.removedCm).toBeCloseTo(removed, 2);
    expect.soft(d.rimPrune?.pruned.some((q) => q.way === id)).toBe(false);
    const st = d.rim?.streets.find((s) => s.way.id === id);
    if (st === undefined) throw new Error(`rim.test: ${id} is lost`);
    expect.soft([st.points.length - 1, st.provisional, st.ends]).toEqual([steps, false, 'dead']);
    expect.soft(polyLength(st.points)).toBeCloseTo(kept, 0);
    // Its record is the arena's chain, and its T stands on its first point.
    const text = (l: readonly { x: number; y: number }[]): string => l.map((q) => `${String(q.x)},${String(q.y)}`).join(' ');
    const line = wayLines(g.k, [id], GROUND)[0].runs[0].points;
    expect.soft([text(line), text(line.slice().reverse())]).toContain(text(st.points));
    const from = st.way.from.kind === 'junction' ? g.k.resolve({ role: 'junction', entity: st.way.from.id, ordinal: 0 }, GROUND) : null;
    const v = from !== null && from.view === 'vertices' ? from.vertices[0] : -1;
    expect.soft([g.k.plat(GROUND).vertices.x[v], g.k.plat(GROUND).vertices.y[v]]).toEqual([st.points[0].x, st.points[0].y]);
  });

  // N-s8c-4 pinned here that such a lane stays (`way:55` of seed 31, 32 cm, which that town no longer has); Q310 rules that it goes.
  it('seed 12: `way:40`, a lane that the trim cuts to 1.16 m, goes: it is shorter than its corridor is wide (Q310)', { timeout: 240_000 }, () => {
    const bandsCm2 = fixtureGrown(12, SMALL).run.capacity[2].check.landByBand.map((l) => l * 4);
    const g = grownRun(flatFixture(12, SMALL), { demandOf: (k) => (k === 3 ? { bandsCm2 } : undefined) });
    const d = g.run.capacity[2];
    expect.soft(d.rimPrune?.refused).toEqual({});
    const cut = d.rimPrune?.trimmed.find((q) => q.way === 'way:40');
    expect.soft(cut?.cutAt).toEqual({ x: 72_141, y: 83_160 });
    expect.soft(d.rimPrune?.pruned.map((q) => [q.way, Math.round(q.lengthCm)])).toEqual([['way:40', 116]]);
    // the way, its line, its `end` and its T are gone, and nothing names it
    expect.soft([d.rim?.streets, g.run.state.ways].map((l) => l?.some((s) => ('way' in s ? s.way.id : s.id) === 'way:40'))).toEqual([false, false]);
    expect.soft(roleEdges(g.plat, 'way').has('way:40')).toBe(false);
    expect.soft(g.run.state.junctions.filter((j) => j.arms.includes('way:40'))).toEqual([]);
  });
});
