// The holed stars (M0-b-03, hardening round S9; also read by the plan-first form's tests, round S11): a fixed draw of
// star-shaped districts bounded by no way, each with a reservation inside.
import { dmath, STAGES, type KernelTx, type LatticePoint } from '@plat/kernel';
import { localThickness } from '../../../src/index.js';
import { fixture, GROUND, P, type Fixture } from './support.js';

/** A small generator of the test's own (a 31-bit linear congruence): the n-th star's draws. */
function draws(n: number): () => number {
  let x = (n * 48_271 + 11) % 2_147_483_647;
  return () => {
    x = (x * 48_271) % 2_147_483_647;
    return x / 2_147_483_647;
  };
}

/** Points round (0, 0) at evenly jittered bearings, radii drawn from [lo, hi] cm, on the lattice, counter-clockwise. */
function ringOf(u: () => number, m: number, lo: number, hi: number, at: { x: number; y: number }): LatticePoint[] {
  const start = u();
  return Array.from({ length: m }, (_, i) => {
    const a = 2 * Math.PI * ((i + 0.6 * u() + start) / m);
    const r = lo + (hi - lo) * u();
    return P(Math.round(at.x + r * dmath.cos(a)), Math.round(at.y + r * dmath.sin(a)));
  });
}

/** The n-th holed star: 5 – 12 vertices, R 30 – 90 m, and a reservation of 3 – 6 vertices in the star's widest circle. */
export function star(n: number): { outer: LatticePoint[]; hole: LatticePoint[] } {
  const u = draws(n);
  const R = 3_000 + 6_000 * u();
  const outer = ringOf(u, 5 + Math.floor(8 * u()), 0.35 * R, R, { x: 0, y: 0 });
  const w = localThickness([outer]);
  const r = w.thicknessCm / 2;
  const off = 0.3 * r * u();
  const b = 2 * Math.PI * u();
  const at = { x: w.centre.x + off * dmath.cos(b), y: w.centre.y + off * dmath.sin(b) };
  return { outer, hole: ringOf(u, 3 + Math.floor(4 * u()), 0.15 * r, 0.55 * r, at) };
}

const SPEC: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 }, stage: STAGES.S5, rederivesFrom: STAGES.S5, workLimit: 100_000_000 };

/** The n-th star as a one-face district. */
export function starFixture(n: number): Fixture {
  const { outer, hole } = star(n);
  const inside = localThickness([outer, hole]).centre;
  return fixture(60_000, [], [{ seeds: [P(Math.round(inside.x), Math.round(inside.y))], prosperity: 0.3, density: 0.5 }], {
    seed: n,
    extraL1: (k) => {
      const r = k.tx(SPEC, (o) => {
        const a = k.geom.insertChain(o, outer, [{ role: 'district_bound', entity: 'district_bound:star' }], 'mandatory', { closed: true });
        return a.ok ? k.geom.insertChain(o, hole, [{ role: 'reserved', entity: 'reservation:hole' }], 'mandatory', { closed: true }) : a;
      });
      if (!r.ok) throw new Error(`star ${String(n)}: ${r.code} ${r.detail}`);
    },
  });
}
