// M0-c-02: F-WALL's trace rung M0 builds (§5.2 F-WALL; C-0085, C-0650) — the union-simplify, by the kernel's exact engine:
// a lawful boundary whose smoothing touches itself is held by it, with its gates on it, and reported; a trace it does not
// repair is refused in one text (the later rungs are M1's). The pull and the re-offset left with round S10, and with them
// the retries on lines our own pull had tied: no line is pulled any more, so none is tied. The stored repairs of 132 walls
// that the overlay engine refused (it said 'empty') are held here one by one.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { GateSite } from '../../src/index.js';
import { commitOuterRing, defectOf, rungVerdict, selfTouches, simplifyInBand, siteContext, traceBase, unionOuter, wallCells } from '../../src/index.js';
import { thinned } from '../../src/enceinte/rungs.js';
import { bentSlot, closedChain, densify, kernelFor, maxDeparture, P, smallSite, verticesWith } from './support.js';
import type { LatticePoint } from '@plat/kernel';

type Corner = readonly [number, number];
const TOP = (w: number): Corner[] => [[w / 2, 30000], [w / 2, 20000], [-w / 2, 20000], [-w / 2, 30000]];
/** A 600 m square with a notch down from its north side. */
const square = (top: Corner[]): Corner[] => [[-30000, -30000], [30000, -30000], [30000, 30000], ...top, [-30000, 30000]];

function run(boundary: LatticePoint[], gates: Corner[], core: Corner[][] = []) {
  const site = smallSite(2);
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const sites: GateSite[] = gates.map(([x, y], i) => ({ ordinal: i, at: P(x, y), bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false }));
  const r = traceBase(boundary, sites, [], site.terrain, { bodies: [], bridges: [] }, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k, {
    core: core.map((ring) => ring.map(([x, y]) => P(x, y))),
  });
  return { r, plat, boundary, sites };
}

const SIDES: Corner[] = [[-30000, 0], [30000, 0], [0, -30000]];

describe('F-WALL\'s trace rung (C-0085, C-0650)', () => {
  it('a bent slot 2 m wide, lawful as given, that the smoothing makes touch itself: the union holds it, the gates on it', () => {
    const slot = bentSlot();
    expect(defectOf(slot, [])).toBeNull();
    const { r, plat, boundary, sites } = run(slot, SIDES);
    expect(r.ok ? 'ok' : r.detail).toBe('ok');
    if (!r.ok) return;
    expect(r.value.traced.report.rungs).toEqual([{ rung: 'union_simplify', cause: 'self_touch', radiusCm: 0, held: true }]);
    const wall = closedChain(plat, { role: 'wall', entity: 'enceinte:1' });
    expect(selfTouches(wall)).toBe(false);
    expect(maxDeparture(wall, boundary)).toBeLessThanOrEqual(4000);
    for (const s of sites) expect(verticesWith(plat, 'gate', `gate:${String(s.ordinal)}`)).toEqual([s.at]);
  }, 60_000);

  it('a straight notch 60 m wide takes no rung: nothing draws its walls together', () => {
    const { r } = run(densify(square(TOP(6000))), SIDES);
    expect(r.ok && r.value.traced.report.rungs).toEqual([]);
  }, 60_000);

  it('a trace crossing the core that the rung does not repair is refused, E_SELF_INTERSECT, nothing committed', () => {
    // A core ring straddling the boundary's east side: the union keeps the side.
    const core: Corner[][] = [[[28000, -2000], [33000, -2000], [33000, 2000], [28000, 2000]]];
    const { r, plat } = run(densify(square([])), [[-30000, 0], [0, -30000]], core);
    // Pinned verbatim (J263 Q6): the one text of the later rungs' class.
    expect(r).toMatchObject({ ok: false, code: 'E_SELF_INTERSECT', detail: "F-WALL: the trace crosses the core after the union-simplify rung on the smoothed boundary (core); the later rungs are notBuilt('M1') (§5.2; C-0085)" });
    expect(() => closedChain(plat, { role: 'wall', entity: 'enceinte:1' })).toThrow();
  }, 60_000);

  it('a boundary as given that touches itself (a slot 20 cm wide, a gate on each of its walls) is the later rungs\' class: refused, the message naming notBuilt(\'M1\') verbatim', () => {
    // The union keeps the slot (its walls do not overlap), and the simplify may not close it over the gates.
    const slot: Corner[] = [[10, 30000], [10, 20000], [-10, 20000], [-10, 30000]];
    const { r, plat } = run(densify(square(slot)), [[-30000, 0], [30000, 0], [10, 25000], [-10, 25000]]);
    expect(r).toMatchObject({ ok: false, code: 'E_SELF_INTERSECT', detail: "F-WALL: the trace touches itself after the union-simplify rung on the smoothed boundary (self_touch); the later rungs are notBuilt('M1') (§5.2; C-0085)" });
    expect(() => closedChain(plat, { role: 'wall', entity: 'enceinte:1' })).toThrow();
  }, 60_000);

  it('the detection: a self-touch (sides within the attraction distance, or crossing) and a crossing of the core', () => {
    const sq = [P(0, 0), P(10000, 0), P(10000, 10000), P(0, 10000)];
    expect(defectOf(sq, [])).toBeNull();
    expect(defectOf(sq, [[P(4000, 4000), P(6000, 4000), P(6000, 6000)]])).toBeNull();
    expect(defectOf(sq, [[P(9000, 4000), P(11000, 4000), P(11000, 6000)]])).toBe('core');
    expect(defectOf(sq, [[P(20000, 4000), P(21000, 4000), P(21000, 6000)]])).toBe('core');
    // A slot whose two walls pass 20 cm apart touches; 30 cm apart does not.
    const slot = (gap: number) => [P(0, 0), P(10000, 0), P(10000, 10000), P(5000 + gap, 10000), P(5000 + gap, 2000), P(5000, 2000), P(5000, 10000), P(0, 10000)];
    expect(defectOf(slot(20), [])).toBe('self_touch');
    expect(defectOf(slot(30), [])).toBeNull();
    // A figure of eight crosses itself.
    expect(defectOf([P(0, 0), P(10000, 10000), P(10000, 0), P(0, 10000)], [])).toBe('self_touch');
  });

  it('the detection\'s fold-back clause alone: a sliver triangle (every pair of its sides adjacent) folds back on itself; a right triangle does not (N-4, M34)', () => {
    // At (100, 0) m the side back to (−100, 0.1) m leaves within a hair of the side from the origin: no non-adjacent pair
    // of sides exists to see it.
    expect(selfTouches([P(0, 0), P(10000, 0), P(-10000, 10)])).toBe(true);
    expect(selfTouches([P(0, 0), P(10000, 0), P(0, 10000)])).toBe(false);
  });

  it('the rung holds only within the band: a repaired trace departing more than 40 m from the boundary is not taken', () => {
    const boundary = [P(0, 0), P(60000, 0), P(60000, 60000), P(0, 60000)];
    // 39 m out along the south side, on the boundary elsewhere: within.
    const within = [P(0, -3900), P(60000, -3900), P(60000, 60000), P(0, 60000)];
    expect(rungVerdict(within, boundary, 4000, [])).toBeNull();
    // 41 m out along the south side: beyond the band.
    const beyond = [P(0, -4100), P(60000, -4100), P(60000, 60000), P(0, 60000)];
    expect(rungVerdict(beyond, boundary, 4000, [])).toBe('band');
    expect(rungVerdict(beyond, boundary, 4200, [])).toBeNull();
    // The defects come first.
    expect(rungVerdict([P(0, 0), P(10000, 10000), P(10000, 0), P(0, 10000)], boundary, 4000, [])).toBe('self_touch');
    expect(rungVerdict(within, boundary, 4000, [[P(70000, 70000), P(71000, 70000), P(71000, 71000)]])).toBe('core');
  });
});

describe('the union\'s near points (C-0650)', () => {
  it('of two points nearer than the attraction distance the later goes; a pin never, the point before it gives way; the seam likewise', () => {
    // Three pairs 20 cm apart: indices 1 and 2, 3 and 4, and the seam's 6 and 0.
    const ring = [P(0, 0), P(10000, 0), P(10020, 0), P(10000, 10000), P(9980, 10000), P(0, 10000), P(0, 20)];
    const kept = (...pins: number[]): number[] => thinned(ring, pins.map((i) => ring[i])).map((q) => ring.findIndex((p) => p.x === q.x && p.y === q.y));
    expect(kept()).toEqual([0, 1, 3, 5]);
    expect(kept(1, 4, 6)).toEqual([1, 4, 5, 6]);
    expect(kept(0, 1, 2, 3, 4, 6)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    // 26 cm apart, the attraction distance itself: both stay.
    expect(thinned([P(0, 0), P(10000, 0), P(10026, 0), P(10000, 10000)], [])).toHaveLength(4);
  });

  it('the union hands no side shorter than that on: two points 20 cm apart on its line, read as a self-touch before', () => {
    // A loop to drop at the north-east, and a pair 20 cm apart round the south-east corner.
    const line = [P(0, 0), P(30000, 0), P(30010, 17), P(30000, 20000), P(29000, 21000), P(29000, 20000), P(30000, 21000), P(30000, 30000), P(0, 30000)];
    expect(selfTouches(line)).toBe(true);
    const u = unionOuter(line, [P(0, 0)], []);
    if (!u.ok) throw new Error(u.detail);
    u.value.forEach((q, i) => expect(Math.hypot(q.x - u.value[(i + 1) % u.value.length].x, q.y - u.value[(i + 1) % u.value.length].y)).toBeGreaterThanOrEqual(26));
    expect(selfTouches(u.value)).toBe(false);
    expect(u.value).toContainEqual(P(0, 0));
  });
});

describe('the repairs the overlay refused, stored (C-0650 line 5; relief-60, relief-3000 and river towns at CITY)', () => {
  const cells = wallCells(siteContext(smallSite(1)));
  const stored = readFileSync(new URL('./fixtures/refused-repairs.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l) as { case: string; line: [number, number][] });

  it.each(stored.map((c) => [c.case, c.line.length, c.line] as const))('%s (%i points): the exact union gives a line, and simplified it is lawful', (_case, _n, l) => {
    const line = l.map(([x, y]) => P(x, y));
    expect(selfTouches(line)).toBe(true);
    const u = unionOuter(line, [], []);
    expect(u.ok ? 'ok' : `${u.code} ${u.detail}`).toBe('ok');
    if (!u.ok) return;
    const s = simplifyInBand(u.value, line, 4000, cells, [], new Set());
    expect(s).not.toBeNull();
    expect(rungVerdict(s ?? [], line, 4000, [])).toBeNull();
  });
});
