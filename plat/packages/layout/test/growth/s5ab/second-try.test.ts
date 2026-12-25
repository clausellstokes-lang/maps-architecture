// `traceStage`'s second try (M0-c-02 hardening round S8, line 6; C-0567): where the insertion alone moves stage k's trace
// past its band — the refusal ends in `BAND_MOVED_TAG` — the strategy is called once more with a slack of 74 cm, through a
// seam of its own; any other refusal is the answer, and where the second try is refused too the first refusal is. Every
// seam still arms one batch (C-0452 (14)): a strategy that opens two in one try is refused. Called with no gate plan, as
// here, `traceStage` makes both tries itself; `traceStep` hands it the plan and makes the second a batch of its own
// (later-course.test.ts). On a flat 400 ha site by hand: a round second boundary 500 m in radius, one road through it, a
// wall that keeps the band's inner limit all round, and a line that stands 20 cm beyond the wall's deepest side. Nothing
// pulls a wall inward since M0-c-02 S10, so the mocked strategy hands the trace that wall as a laid line (its option
// `laid`), the slack of the try farther out from the limit.
import { describe, expect, it, vi } from 'vitest';
import { err, STAGES, type Kernel, type KernelTx, type LatticePoint, type Plat, type StageId } from '@plat/kernel';
import { commitOuterRing, commitS3Slice, flatFixture, s3Slice } from '../../../src/index.js';
import { boundaryCrossings, traceStage, wayLines } from '../../../src/growth/boundary.js';
import { GROUND, kernelFor, P } from './support.js';

/**
 * What the mocked strategy does: the calls it has seen, what it opens before its own trace through the kernel it is handed (a
 * batch of its own, or nothing), and whether it lays its own line (`deepLine`).
 */
const extra: { calls: number; open: ((k: Kernel) => void) | null; own: boolean } = { calls: 0, open: null, own: false };

vi.mock('../../../src/enceinte/trace.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/enceinte/trace.js')>();
  const trace: typeof real.baseEnceinte.trace = (...a) => {
    extra.calls += 1;
    const laid = { line: deepLine(a[1][0].at, a[8]?.bandSlackCm ?? 0), edge: a[0], crossings: [], shores: [] };
    const r = real.baseEnceinte.trace(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], extra.own ? { ...a[8], laid } : a[8]);
    if (r.ok) extra.open?.(a[7]);
    return r;
  };
  return { ...real, baseEnceinte: Object.freeze({ trace }) };
});

const L1_S4: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 10_000_000 };
const TAG = /\[band: moved by the insertion\]$/;
const R = 50000;
const CIRCLE = Array.from({ length: 150 }, (_u, i) => P(Math.round(R * Math.cos((2 * Math.PI * (i + 0.5)) / 150)), Math.round(R * Math.sin((2 * Math.PI * (i + 0.5)) / 150))));

/**
 * The wall along the band's inner limit: an even ring of 30 sides, the middle of each facing the middle of one of the
 * boundary's 150 sides 39.93 m farther out (11 cm less than the radii say), `slackCm` less deep; and the gate, on the
 * boundary's north side, between its two nearest corners but those within 100 m of it, which are left out (a laid gate's
 * two sides meet at 100 degrees or more).
 */
function deepLine(gate: LatticePoint, slackCm: number): LatticePoint[] {
  const r = (R - 4004 + slackCm) / Math.cos(Math.PI / 30);
  // Counter-clockwise from the first corner west of north, the gate before it.
  const corners = Array.from({ length: 30 }, (_u, i) => (2 * Math.PI * (i + 8.5)) / 30).map((a) => P(Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))));
  return [gate, ...corners.filter((p) => Math.hypot(p.x - gate.x, p.y - gate.y) > 10_000)];
}

/** Stage 2's trace on the round boundary with `ways` laid beside the road, through a kernel whose `n`-th batch may be refused. */
function lay(ways: readonly (readonly LatticePoint[])[], plant?: { n: number; detail: string }): { r: ReturnType<typeof traceStage>; plat: Plat; batches: number } {
  const site = flatFixture(1, { frameAreaHa: 400, walledHa: 30 });
  const slice = s3Slice(site);
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const c = commitS3Slice(slice, k, { outerRing: 'present' });
  if (!c.ok) throw new Error(`second-try.test: ${c.code} ${c.detail}`);
  [[P(0, 34000), P(0, 42000), P(0, 62000)], ...ways].forEach((w, i) => {
    const r = k.tx(L1_S4, (o) => k.geom.insertChain(o, w, [{ role: 'way', entity: `way:${String(i)}` }], 'mandatory', {}));
    if (!r.ok) throw new Error(`second-try.test: ${r.code} ${r.detail}`);
  });
  const xs = boundaryCrossings(CIRCLE, wayLines(k, ['way:0']), site.centre);
  expect(xs).toHaveLength(1);
  let n = 0;
  const tx = ((spec: KernelTx, fn?: never) => {
    n += 1;
    return plant !== undefined && plant.n === n ? err('E_INVARIANT', plant.detail) : k.tx(spec, fn);
  }) as Kernel['tx'];
  extra.calls = 0;
  extra.own = true;
  const r = traceStage(2, CIRCLE, xs, slice, c.value.plaza, c.value.traced.line, Object.freeze({ ...k, tx }) as Kernel, { firstOrdinal: 100 });
  extra.own = false;
  return { r, plat, batches: n };
}

/** The farthest point of pq from the boundary's line, sampled at a twentieth of it. */
function departs(p: LatticePoint, q: LatticePoint): number {
  const from = (m: { x: number; y: number }): number =>
    Math.min(...CIRCLE.map((a, i) => {
      const b = CIRCLE[(i + 1) % CIRCLE.length];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const t = Math.max(0, Math.min(1, ((m.x - a.x) * dx + (m.y - a.y) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(a.x + t * dx - m.x, a.y + t * dy - m.y);
    }));
  return Math.max(...Array.from({ length: 21 }, (_u, s) => from({ x: p.x + ((q.x - p.x) * s) / 20, y: p.y + ((q.y - p.y) * s) / 20 })));
}

/** A line 20 cm inside the deepest long side of the wall laid with nothing beside it. */
const BESIDE = ((): LatticePoint[] => {
  const t = lay([]);
  if (!t.r.ok) throw new Error(`second-try.test: ${t.r.code} ${t.r.detail}`);
  const line = t.r.value.traced.line;
  let deep = -1;
  let way: LatticePoint[] = [];
  line.forEach((p, i) => {
    const q = line[(i + 1) % line.length];
    const l = Math.hypot(q.x - p.x, q.y - p.y);
    const d = departs(p, q);
    if (d <= deep || l <= 1500) return;
    deep = d;
    const at = (f: number): LatticePoint => P(Math.round(p.x + f * (q.x - p.x) - ((q.y - p.y) / l) * 20), Math.round(p.y + f * (q.y - p.y) + ((q.x - p.x) / l) * 20));
    way = [at(0.1), at(0.9)];
  });
  return way;
})();

describe("a later stage's second try (C-0567)", () => {
  it('the insertion moves the trace past its band: the strategy runs twice and the trace commits, in the plan, two trace batches and the strips\'', { timeout: 120_000 }, () => {
    const t = lay([BESIDE]);
    expect(t.r.ok ? 'ok' : t.r.detail).toBe('ok');
    expect(extra.calls).toBe(2);
    expect(t.batches).toBe(4);
  });

  it('nothing beside the wall: the strategy runs once', { timeout: 120_000 }, () => {
    const t = lay([]);
    expect(t.r.ok).toBe(true);
    expect(extra.calls).toBe(1);
    expect(t.batches).toBe(3);
  });

  it('a trace refused for another reason is not tried again', { timeout: 120_000 }, () => {
    const t = lay([BESIDE], { n: 2, detail: 'planted: another refusal' });
    expect(t.r).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: 'planted: another refusal' });
    expect(extra.calls).toBe(1);
    expect(t.batches).toBe(2);
  });

  it('the second try refused too: the first refusal is the answer', { timeout: 120_000 }, () => {
    const t = lay([BESIDE], { n: 3, detail: 'planted: the second try' });
    expect(t.r.ok).toBe(false);
    if (t.r.ok) return;
    expect(t.r.detail).toMatch(TAG);
    expect(extra.calls).toBe(2);
    expect(t.batches).toBe(3);
  });

  it('a strategy that opens two batches in the try that commits is refused, first try or second (C-0452 (14))', { timeout: 240_000 }, () => {
    for (const [ways, tries] of [[[], 1], [[BESIDE], 2]] as const) {
      extra.open = (k) => void k.tx(L1_S4, (o) => k.geom.insertChain(o, [P(5000, 45000), P(6000, 45000)], [{ role: 'way', entity: 'way:extra' }], 'mandatory', {}));
      const t = lay(ways);
      extra.open = null;
      expect(extra.calls).toBe(tries);
      expect(t.r).toMatchObject({ ok: false, code: 'E_INVARIANT', detail: "S5a: the trace committed through 2 batches of S5a's seam, not its one (C-0452 (14))" });
    }
  });
});
