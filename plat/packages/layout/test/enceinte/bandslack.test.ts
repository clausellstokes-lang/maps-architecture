// M0-c-02 hardening round S8, line 6 (C-0567) — a trace made within its 40 m band is moved past it by the insertion: a
// line that stands a hand's breadth beyond a side takes the side with it (§3.6 steps 2 – 3, up to 2 · √2 · attractCm =
// 73.54 cm), and the batch's own proof refuses the town, a lawful one. `traceBase` ends that refusal in a tag, and the
// callers — `traceWithStrips` here, `traceStage` in test/growth/s5ab/second-try.test.ts — answer the tag, and nothing else,
// by one more call with a slack: the line made 74 cm inside the band, the whole band proved. On a round town 690 m in
// radius whose simplify is let run (walls.json's minimum segment at 400 m here) until the band stops it: its chords stand
// nearly 40 m inside the circle. The slack reaches the traced line alone, so stage 1's course is switched off here
// (course.js replaced by itself with that answer); laid.test.ts shows that a course refused gets no second try.
import { describe, expect, it, vi } from 'vitest';
import { err, LATTICE, STAGES, type Kernel, type KernelTx, type LatticePoint, type Plat, type StageId } from '@plat/kernel';
import type { GateSite } from '@plat/model';
import type { S3Slice } from '../../src/index.js';
import { commitOuterRing, commitS3Batch, s3Slice, siteContext, traceBase } from '../../src/index.js';
import { traceWithStrips } from '../../src/enceinte/commit.js';
import { BAND_MOVED_TAG, BAND_SLACK_CM, bandMoved } from '../../src/enceinte/trace.js';
import { closedChain, edgesWith, GROUND, kernelFor, maxDeparture, P, smallSite, wallsWith } from './support.js';

vi.mock('../../src/enceinte/course.js', async (importOriginal) => ({ ...(await importOriginal<typeof import('../../src/enceinte/course.js')>()), layCourse: () => ({ why: 'few points' }) }));

const S4_L1: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 1_000_000 };
const BAND = 4000;
const R = 69000;
const CIRCLE = Array.from({ length: 240 }, (_u, i) => P(Math.round(R * Math.cos((2 * Math.PI * i) / 240)), Math.round(R * Math.sin((2 * Math.PI * i) / 240))));
/** The small site with the simplify's minimum segment at 400 m. */
const SITE = () => smallSite(2, { tables: wallsWith('trace', 'simplifyMinSegmentM', 400) });
const GATES: GateSite[] = [{ ordinal: 0, at: CIRCLE[0], bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false }];
const WALL = { role: 'wall', entity: 'enceinte:1' };

/** The small site's plaza, the core of either trace below. */
const PLAZA = s3Slice(SITE()).plaza.ring;

/** The ways laid (two-point lines), then the round town traced. */
function traced(ways: readonly (readonly LatticePoint[])[], slack?: number): { r: ReturnType<typeof traceBase>; plat: Plat } {
  const site = SITE();
  const { k, plat } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  ways.forEach((w, i) => expect(k.tx(S4_L1, (o) => k.geom.insertChain(o, w, [{ role: 'way', entity: `way:${String(i)}` }], 'mandatory', {})).ok).toBe(true));
  const r = traceBase(CIRCLE, GATES, [], site.terrain, { bodies: [], bridges: [] }, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k, { core: [PLAZA], ...(slack === undefined ? {} : { bandSlackCm: slack }) });
  return { r, plat };
}

/** The line's long side (15 m or more) that departs farthest from the boundary, and a way beside it, `off` cm further in. */
function beside(line: readonly LatticePoint[], off: number): { deep: number; way: LatticePoint[] } {
  let deep = -1;
  let at = 0;
  line.forEach((p, i) => {
    const q = line[(i + 1) % line.length];
    const d = maxDeparture([p, q], CIRCLE);
    if (d > deep && Math.hypot(q.x - p.x, q.y - p.y) > 1500) {
      deep = d;
      at = i;
    }
  });
  const p = line[at];
  const q = line[(at + 1) % line.length];
  const l = Math.hypot(q.x - p.x, q.y - p.y);
  const pt = (t: number): LatticePoint => P(Math.round(p.x + t * (q.x - p.x) - ((q.y - p.y) / l) * off), Math.round(p.y + t * (q.y - p.y) + ((q.x - p.x) / l) * off));
  return { deep, way: [pt(0.1), pt(0.9)] };
}

const lineOf = (t: ReturnType<typeof traced>): readonly LatticePoint[] => {
  if (!t.r.ok) throw new Error(`bandslack.test: ${t.r.code} ${t.r.detail}`);
  return t.r.value.traced.line;
};
const FIRST = beside(lineOf(traced([])), 20);

/** S3's slice on the small site with the round town for its boundary and its one gate's road straight across it. */
function roundSlice(): S3Slice {
  const s = s3Slice(SITE());
  return {
    ...s,
    levelSet: { ...s.levelSet, outline: CIRCLE },
    gateSites: GATES,
    gates: [{ ...s.gates[0], ordinal: 0, at: CIRCLE[0], edge: [0, 1], routeIndex: 0 }],
    routes: [],
    lattice: { ...s.lattice, points: [P(R - 9000, 0), P(R + 9000, 0)] },
  } as unknown as S3Slice;
}

/** The kernel with its batches counted from here on, the `n`-th one refused before it opens with the text given. */
function counted(k: Kernel, plant?: { n: number; detail: string }): { k: Kernel; batches: () => number } {
  let n = 0;
  const tx = ((spec: KernelTx, fn?: never) => {
    n += 1;
    return plant !== undefined && plant.n === n ? err('E_INVARIANT', plant.detail) : k.tx(spec, fn);
  }) as Kernel['tx'];
  return { k: Object.freeze({ ...k, tx }) as Kernel, batches: () => n };
}

/** `traceWithStrips` on the round town, the way beside its deepest side laid, through a counting kernel. */
function town(ways: readonly (readonly LatticePoint[])[], plant?: { n: number; detail: string }): { r: ReturnType<typeof traceWithStrips>; plat: Plat; batches: number } {
  const slice = roundSlice();
  const { k, plat } = kernelFor(slice.site);
  expect(commitOuterRing(slice.site, k).ok).toBe(true);
  const s3 = commitS3Batch(slice, k);
  if (!s3.ok) throw new Error(`bandslack.test: ${s3.code} ${s3.detail}`);
  ways.forEach((w, i) => expect(k.tx(S4_L1, (o) => k.geom.insertChain(o, w, [{ role: 'way', entity: `way:${String(i)}` }], 'mandatory', {})).ok).toBe(true));
  const c = counted(k, plant);
  return { r: traceWithStrips(slice, c.k, GROUND, { bodies: [], bridges: [] }, undefined, s3.value.plaza), plat, batches: c.batches() };
}

describe('the band under the insertion (C-0567)', () => {
  it('the slack is the insertion\'s fidelity bound, 2 · √2 · attractCm, in whole centimetres up', () => {
    expect(BAND_SLACK_CM).toBe(Math.ceil(2 * Math.SQRT2 * LATTICE.attractCm));
    expect(BAND_SLACK_CM).toBe(74);
  });

  it('a way 20 cm beyond a side 39.9 m from its boundary: refused with the tag, committed with the slack, no side past the band', () => {
    expect(FIRST.deep).toBeGreaterThan(BAND - 30);
    const a = traced([FIRST.way]);
    expect(a.r.ok).toBe(false);
    if (a.r.ok) return;
    expect(a.r.code).toBe('E_INVARIANT');
    expect(a.r.detail).toMatch(/^band: the inserted trace departs from its boundary by more than 4000 cm from -?\d+,-?\d+ \(§4\.2 S3 \(9\); C-0232\) \[band: moved by the insertion\]$/);
    expect(bandMoved(a.r)).toBe(true);
    expect(edgesWith(a.plat, 'wall')).toEqual([]);
    const b = traced([FIRST.way], BAND_SLACK_CM);
    expect(maxDeparture(lineOf(b), CIRCLE)).toBeLessThanOrEqual(BAND - BAND_SLACK_CM);
    expect(maxDeparture(closedChain(b.plat, WALL), CIRCLE)).toBeLessThanOrEqual(BAND);
  }, 120_000);

  it('the slack is the line\'s alone, the proof holds the whole band: a way moves the slack\'s own line past the smaller band and it commits', () => {
    // At a slack of 5.81 m the line's farthest point stands 8 cm inside the smaller band.
    const slack = 581;
    const own = beside(lineOf(traced([], slack)), 20);
    expect(own.deep).toBeGreaterThan(BAND - slack - 15);
    expect(own.deep).toBeLessThanOrEqual(BAND - slack);
    const b = traced([own.way], slack);
    lineOf(b);
    const d = maxDeparture(closedChain(b.plat, WALL), CIRCLE);
    expect(d).toBeGreaterThan(BAND - slack);
    expect(d).toBeLessThanOrEqual(BAND);
  }, 120_000);

  it('only the tagged refusal counts as the band moved', () => {
    expect(bandMoved(err('E_INVARIANT', `x [${BAND_MOVED_TAG}]`))).toBe(true);
    expect(bandMoved(err('E_INVARIANT', 'band: the trace departs from its boundary by more than 4000 cm'))).toBe(false);
    expect(bandMoved(err('E_INVARIANT', `[${BAND_MOVED_TAG}] x`))).toBe(false);
    expect(bandMoved({ ok: true, value: null, warnings: [] })).toBe(false);
  });
});

describe('stage 1\'s second try (`traceWithStrips`; C-0567)', () => {
  it('the round town with the way beside its wall commits, in two batches: the trace refused, then the trace again with its strips', () => {
    const t = town([FIRST.way]);
    expect(t.r.ok ? 'ok' : t.r.detail).toBe('ok');
    expect(t.batches).toBe(2);
    if (t.r.ok) expect(t.r.value.traced.report.course).toMatchObject({ laid: false, why: 'few points' });
    expect(maxDeparture(closedChain(t.plat, WALL), CIRCLE)).toBeLessThanOrEqual(BAND);
  }, 120_000);

  it('without the way: one batch, the line that of the trace alone', () => {
    const t = town([]);
    expect(t.r.ok ? 'ok' : t.r.detail).toBe('ok');
    expect(t.batches).toBe(1);
    if (t.r.ok) expect(t.r.value.traced.line).toEqual(lineOf(traced([])));
  }, 120_000);

  it('a trace refused for another reason is not tried again', () => {
    const t = town([FIRST.way], { n: 1, detail: 'planted: another refusal' });
    expect(t.r).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: 'planted: another refusal' });
    expect(t.batches).toBe(1);
  }, 120_000);

  it('the second try refused too: the first refusal is the answer', () => {
    const t = town([FIRST.way], { n: 2, detail: 'planted: the second try' });
    expect(t.r.ok).toBe(false);
    expect(bandMoved(t.r)).toBe(true);
    expect(t.batches).toBe(2);
  }, 120_000);
});
