// A lawful holed face whose plan is refused E_NOT_TWO_CROSSINGS ends the ladder all the same (queue row Q92 (a); M0-b-02
// S1-c1; §4.6 step 8). The planner refuses a cut whose flattened bend would cross a ring ('flatten', C-0406 (2)) and one
// that finds no far run ('far run'): on a face with a hole both are met on honest input, and the ladder must go on from
// them. Read on a fixed set of holed stars that meet both, S8 run whole under the shipped cells and the MFCG preset: every such face
// is cut, slit onto its hole or — within rung (d)'s bound — a court; none is left unresolved, no district refused.
// One star of the draw (281) showed a face the ladder left unresolved, on no refused plan: it is held by a test of its own.
// The planner's results are read through a pass-through wrapper: S8's rung line says only that the plan failed.
import { dmath, STAGES, type KernelTx, type LatticePoint } from '@plat/kernel';
import { describe, expect, it, vi } from 'vitest';
import { localThickness, type S8Input } from '../../../src/index.js';
import { fixture, GROUND, P, runFixture } from './support.js';

/** Every plan of the running case: its face's address, what refused it, its face's rings and their outer area (cm²). */
const plans = vi.hoisted(() => [] as { face: string; why: string | null; rings: number; areaCm2: number }[]);

vi.mock('../../../src/infill/planner.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../../src/infill/planner.js')>();
  return {
    ...orig,
    planCut: (...args: Parameters<typeof orig.planCut>) => {
      const r = orig.planCut(...args);
      const ring = args[0].rings[0] ?? [];
      const area2 = ring.reduce((s, a, i) => s + a.x * ring[(i + 1) % ring.length].y - ring[(i + 1) % ring.length].x * a.y, 0);
      plans.push({ face: args[2].entity, why: r.ok ? null : `${r.code} ${r.detail}`, rings: args[0].rings.length, areaCm2: Math.abs(area2) / 2 });
      return r;
    },
  };
});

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
function star(n: number): { outer: LatticePoint[]; hole: LatticePoint[] } {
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

/** S8 on the n-th star as a one-face district bounded by no way; what it recorded and the plans it asked for. */
function starRun(n: number, preset?: S8Input['preset']) {
  const { outer, hole } = star(n);
  const inside = localThickness([outer, hole]).centre;
  const f = fixture(60_000, [], [{ seeds: [P(Math.round(inside.x), Math.round(inside.y))], prosperity: 0.3, density: 0.5 }], {
    seed: n,
    extraL1: (k) => {
      const r = k.tx(SPEC, (o) => {
        const a = k.geom.insertChain(o, outer, [{ role: 'district_bound', entity: 'district_bound:star' }], 'mandatory', { closed: true });
        return a.ok ? k.geom.insertChain(o, hole, [{ role: 'reserved', entity: 'reservation:hole' }], 'mandatory', { closed: true }) : a;
      });
      if (!r.ok) throw new Error(`star ${String(n)}: ${r.code} ${r.detail}`);
    },
  });
  plans.length = 0;
  const out = runFixture(f, preset === undefined ? {} : { preset });
  return { report: out.infill.report, hows: out.infill.blockFaces.map((b) => b.how), plans: plans.slice() };
}

/** The fixed set: stars whose faces meet both refusals, cut by both contexts; and 281, below. */
const STARS = [10, 23, 57, 76, 78, 81, 89, 124, 138, 175, 281];

describe('a holed face whose plan is refused E_NOT_TWO_CROSSINGS ends its ladder (queue row Q92 (a))', () => {
  for (const [name, preset] of [['the shipped cells', undefined], ['the MFCG preset', 'MFCG']] as const) {
    it(`${name}: ‘flatten’ and ‘far run’ are both met on faces with a hole; each such face ends cut, slit or, within rung (d)’s bound, a court; none stands unresolved, no district is refused`, { timeout: 300_000 }, () => {
      const met = { flatten: 0, 'far run': 0 };
      const bad: string[] = [];
      for (const n of STARS) {
        const r = starRun(n, preset);
        expect(r.report.refused).toEqual([]);
        expect(r.hows).not.toContain('unresolved');
        const [d] = r.report.districts;
        const outcomes = new Map(d.faces.map((x) => [x.face, x.outcome]));
        for (const p of r.plans) {
          if (p.why === null || p.rings < 2) continue;
          if (p.why === 'E_NOT_TWO_CROSSINGS flatten') met.flatten += 1;
          if (p.why === 'E_NOT_TWO_CROSSINGS far run') met['far run'] += 1;
          const end = outcomes.get(p.face);
          const eHi = d.stops[0].eHiCm;
          if (end !== 'cut' && end !== 'slit' && !(end === 'court' && p.areaCm2 <= 2 * eHi * eHi)) bad.push(`star ${String(n)} ${p.face}: ${p.why}, ${String(end)}`);
        }
      }
      expect(met.flatten).toBeGreaterThan(0);
      expect(met['far run']).toBeGreaterThan(0);
      expect(bad).toEqual([]);
    });
  }
});

describe('a face no foot of the slide can cut is cut by a planned cut ending square (round S9’s finding on this draw)', () => {
  // Star 281 under the MFCG preset: a slit onto the hole and a cut leave a face lying round the slit like a C, above rung
  // (d)'s bound. Every foot on its longest run leaves a child under the floor's width, so rung (c) has no foot to square
  // (C-0426 (2)); rungs (a) and (b) cross it elsewhere, refused only because an end does not arrive square on the
  // district's bound. Before this round the face stood 'unresolved'.
  it('star 281: every rung (c) foot is refused, none for its arrival; a cut of rung (a) or (b), squared, cuts the face', { timeout: 120_000 }, () => {
    const { report, hows } = starRun(281, 'MFCG');
    const [d] = report.districts;
    expect(hows).not.toContain('unresolved');
    const on = (face: string): typeof d.rungs => d.rungs.filter((x) => x.face === face);
    const faces = d.faces.filter((x) => x.outcome === 'cut' && on(x.face).filter((r) => r.rung === 'c' && r.outcome === 'refused').length > 50);
    expect(faces).toHaveLength(1);
    const rungs = on(faces[0].face);
    const last = rungs[rungs.length - 1];
    expect(last).toMatchObject({ rung: 'c', outcome: 'cut' });
    expect(last.slide).toBeUndefined();
    const refused = rungs.slice(0, -1);
    expect(refused.every((r) => r.outcome === 'refused' || r.outcome === 'none')).toBe(true);
    // No foot of the slide was refused for its arrival, so without the planned cuts nothing was left to square.
    expect(refused.filter((r) => r.rung === 'c' && r.why === 'kerb-arrival')).toEqual([]);
    expect(refused.filter((r) => (r.rung === 'a' || r.rung === 'b') && r.why === 'kerb-arrival').length).toBeGreaterThan(0);
    expect(faces[0].facesAfter).toBe(2);
  });
});
