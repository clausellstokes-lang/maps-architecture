// M0-c-02 hardening round S7 — Q173 with Q187 (a): THE V AT A PINNED GATE (C-0556; §4.4 S5a *Trace* (2), (3)).
// The pulled trace crosses each arterial as the picked boundary did: neither the pull nor the smoothing nor the simplify
// closes the line into a spike at a gate. Each gate holds a FLOOR — the simplify's own, 100° (walls.json
// `trace/simplifyMinAngleCdeg`; "no interior angle < 100°", read as the kernel's simplify reads it: the unsigned angle
// between the two sides, 180° on a straight line), or the handed boundary's own angle there where that is sharper.
// Since round S10 (C-0650) the pull is gone: the smoothing and the simplify hold the floors of a line no course lies on,
// and a laid line's gate stands on a straight side (laid.test.ts has the refusal under 100°).
// (b) THE FAST PIN: a hand boundary cut from the stage-2 boundary relief-60 default seed 118 hands the trace (gate:8,
//     squared to its way, its neighbours 15 m off on the way's normal; checks/M0-c-04-s6-evidence/q173-diagnosis.txt), and
//     a way laid through the gate with its vertex 55 cm inside it: it commits with the gate on the trace, the wall one
//     closed chain and the angle at the gate at its floor or above.
// (c) THE PROPERTY over the item's own seeds: the small flat site's slices, seeds 1 – 12, and the same with the course
//     switched off: no committed trace carries an angle under its gate's floor.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { STAGES, type Kernel, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { GateSite } from '@plat/model';
import { commitOuterRing, s3Slice, siteContext, smoothPinned, traceBase, wetSides } from '../../src/index.js';
import { cosAt, pinFloors } from '../../src/enceinte/pull.js';
import { lat, openRing } from '../../src/enceinte/plane.js';
import { closedChain, commitSite, GROUND, kernelFor, P, smallSite } from './support.js';

/** The unsigned angle at b between a and c, in degrees (written here, independent of the code under test). */
function angleAt(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }): number {
  const ux = a.x - b.x;
  const uy = a.y - b.y;
  const vx = c.x - b.x;
  const vy = c.y - b.y;
  return (Math.atan2(Math.abs(ux * vy - uy * vx), ux * vx + uy * vy) * 180) / Math.PI;
}

/** The angle at each gate of a closed line (its two neighbours on the line), keyed by the gate's point. */
function gateAngles(line: readonly { x: number; y: number }[], gates: readonly { x: number; y: number }[]): number[] {
  const n = line.length;
  return gates.map((g) => {
    const i = line.findIndex((q) => q.x === g.x && q.y === g.y);
    if (i < 0) return Number.NaN;
    return angleAt(line[(i + n - 1) % n], line[i], line[(i + 1) % n]);
  });
}

/** The floor of the round (C-0556): 100°, or the boundary's own angle at the gate where that is sharper. */
const FLOOR_DEG = 100;

// Relief-60 default seed 118's stage-2 boundary as the growth stage handed it, ring indices 214 – 226 around gate:8
// (80444, −38971), closed far inside the town; counter-clockwise.
const WINDOW: LatticePoint[] = [
  P(75540, -44629), P(76428, -42975), P(77434, -42231), P(78557, -42396), P(79557, -41592), P(80523, -40469), P(80444, -38971),
  P(80365, -37473), P(79619, -36501), P(78218, -35174), P(76252, -34145), P(74833, -32796), P(73960, -31127), P(60000, -20000), P(60000, -60000),
];
const GATE = P(80444, -38971);
/** The way through the gate: the way's own vertex 55 cm inside it (the dump's way:3 there). */
const WAY: LatticePoint[] = [P(79307, -39045), P(80389, -38974), GATE, P(81500, -38900)];
function handState(): { k: Kernel; site: ReturnType<typeof smallSite> } {
  const site = smallSite(2);
  const { k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const L1: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S4 as StageId }, stage: STAGES.S4 as StageId, rederivesFrom: STAGES.S4 as StageId, workLimit: 1_000_000 };
  expect(k.tx(L1, (o) => k.geom.insertChain(o, WAY, [{ role: 'way', entity: 'way:3' }], 'mandatory', {})).ok).toBe(true);
  return { k, site };
}

describe('(b) the V at a pinned gate, on a hand boundary squared at its gate (Q173; C-0556)', () => {
  const gates: GateSite[] = [{ ordinal: 8, at: GATE, bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false }];
  const mask = Uint8Array.from(WINDOW.map((q) => (q.x === GATE.x && q.y === GATE.y ? 1 : 0)));
  const g = WINDOW.findIndex((q) => q.x === GATE.x && q.y === GATE.y);

  it('the handed boundary crosses square at the gate: its two neighbours 15 m off on the way\'s normal, the angle 180°', () => {
    expect(angleAt(WINDOW[g - 1], GATE, WINDOW[g + 1])).toBeGreaterThan(179);
    for (const q of [WINDOW[g - 1], WINDOW[g + 1]]) expect(Math.round(Math.hypot(q.x - GATE.x, q.y - GATE.y))).toBe(1500);
  });

  it('through the strategy: the trace commits, the gate on it at its point, the wall one closed chain, the angle at the gate at its floor or above', () => {
    const { k, site } = handState();
    const t = traceBase(WINDOW, gates, [], site.terrain, { bodies: [], bridges: [] }, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k, { stage: 2, enceinteId: 'enceinte:2' });
    expect(t.ok ? 'ok' : `${t.code} ${t.detail}`).toBe('ok');
    if (!t.ok) return;
    const p = k.plat(GROUND);
    const r = k.resolve({ role: 'gate', entity: 'gate:8' }, GROUND);
    expect(r.view === 'vertices' ? r.vertices.map((v) => ({ x: p.vertices.x[v], y: p.vertices.y[v] })) : []).toEqual([GATE]);
    // One closed chain: every vertex of the wall of degree 2 (none of degree 3, `branches`).
    const wall = closedChain(p, { role: 'wall', entity: 'enceinte:2' });
    expect(wall.length).toBeGreaterThan(3);
    const [onLine] = gateAngles(t.value.traced.line, [GATE]);
    expect(onLine).toBeGreaterThanOrEqual(FLOOR_DEG - 1e-9);
    // The committed run (the insertion's attraction moves a vertex by 26 cm at most): the angle within a degree.
    const [committed] = gateAngles(wall, [GATE]);
    expect(committed).toBeGreaterThanOrEqual(FLOOR_DEG - 1);
  }, 120_000);
});

describe('(c) property over the item\'s own seeds: no committed trace carries an angle under its gate\'s floor (C-0556)', () => {
  const short = (name: string, line: readonly { x: number; y: number }[], outline: readonly { x: number; y: number }[], gates: readonly { x: number; y: number }[]): string[] => {
    const n = outline.length;
    return gateAngles(line, gates).flatMap((a, j) => {
      const i = outline.findIndex((q) => q.x === gates[j].x && q.y === gates[j].y);
      const own = i < 0 ? 180 : angleAt(outline[(i + n - 1) % n], gates[j], outline[(i + 1) % n]);
      return a >= Math.min(FLOOR_DEG, own) - 1e-9 ? [] : [`${name} gate ${String(j)}: ${a.toFixed(2)}° under ${Math.min(FLOOR_DEG, own).toFixed(2)}°`];
    });
  };

  it('the small flat site, seeds 1 – 12, on its course and traced on its edge: every gate at or above its floor', () => {
    const under: string[] = [];
    for (let seed = 1; seed <= 12; seed += 1) {
      const slice = s3Slice(smallSite(seed));
      const outline = openRing(slice.levelSet.outline.map((q) => lat(q)));
      const c = commitSite(smallSite(seed));
      under.push(...short(`seed ${String(seed)} course`, c.commit.traced.line, outline, c.slice.gates.map((g) => g.at)));
      const { k } = kernelFor(slice.site);
      expect(commitOuterRing(slice.site, k).ok).toBe(true);
      const t = traceBase(slice.levelSet.outline, slice.gateSites, [], slice.site.terrain, { bodies: [], bridges: [] }, { waterfront: 'open', placement: 'aroundAll' }, siteContext(slice.site), k);
      if (!t.ok) throw new Error(`seed ${String(seed)}: ${t.code} ${t.detail}`);
      under.push(...short(`seed ${String(seed)} edge`, t.value.traced.line, outline, slice.gates.map((g) => g.at)));
    }
    expect(under).toEqual([]);
  }, 900_000);

  it('property: the smoothing with floors keeps every gate\'s floor, where the free smoothing breaks some (fast-check)', () => {
    const dry = wetSides([], 0);
    const met = { kept: 0, broken: 0 };
    fc.assert(
      fc.property(fc.integer({ min: 8, max: 30 }).map((h) => h * 2), fc.array(fc.integer({ min: -3000, max: 3000 }), { minLength: 60, maxLength: 60 }), fc.integer({ min: 2, max: 9 }), (n, jit, every) => {
        const ring: LatticePoint[] = [];
        for (let i = 0; i < n; i += 1) {
          const r = (i % 3 === 0 ? 20000 : 16000) + jit[i % jit.length];
          ring.push(lat({ x: r * Math.cos((2 * Math.PI * i) / n), y: r * Math.sin((2 * Math.PI * i) / n) }));
        }
        const gates = Uint8Array.from(ring.map((_, i) => (i % every === 0 ? 1 : 0)));
        const floors = pinFloors(ring, gates, 10_000);
        const keeps = (line: readonly { x: number; y: number }[]): boolean => ring.every((_q, i) => gates[i] === 0 || cosAt(line[(i + n - 1) % n], line[i], line[(i + 1) % n]) <= floors[i] + 1e-9);
        const free = smoothPinned(ring, gates, 3, ring, 4000, [], dry);
        const held = smoothPinned(ring, gates, 3, ring, 4000, [], dry, floors);
        expect(keeps(held)).toBe(true);
        met[keeps(free) ? 'kept' : 'broken'] += 1;
      }),
      { numRuns: 200 },
    );
    expect(met.kept).toBeGreaterThan(0);
    expect(met.broken).toBeGreaterThan(0);
  }, 600_000);
});
