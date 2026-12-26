// A lawful holed face whose plan is refused E_NOT_TWO_CROSSINGS ends the ladder all the same (queue row Q92 (a); M0-b-02
// S1-c1; §4.6 step 8). The planner refuses a cut whose flattened bend would cross a ring ('flatten', C-0406 (2)) and one
// that finds no far run ('far run'): on a face with a hole both are met on honest input, and the ladder must go on from
// them. Read on a fixed set of holed stars that meet both, S8 run whole under the shipped cells and the MFCG preset: every such face
// is cut, slit onto its hole or — within rung (d)'s bound — a court; none is left unresolved, no district refused.
// One star of the draw (281) showed a face the ladder left unresolved, on no refused plan: its case is held by a test of its own.
// The planner's results are read through a pass-through wrapper: S8's rung line says only that the plan failed.
import { STAGES, type KernelTx } from '@plat/kernel';
import { describe, expect, it, vi } from 'vitest';
import type { S8Input } from '../../../src/index.js';
import { starFixture } from './star.js';
import { fixture, GROUND, P, runFixture, type Fixture } from './support.js';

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

/** S8 on the n-th star as a one-face district bounded by no way; what it recorded and the plans it asked for. */
function starRun(n: number, preset?: S8Input['preset']) {
  return run(starFixture(n), preset);
}

function run(f: Fixture, preset?: S8Input['preset']) {
  plans.length = 0;
  const out = runFixture(f, preset === undefined ? {} : { preset });
  return { report: out.infill.report, hows: out.infill.blockFaces.map((b) => b.how), plans: plans.slice() };
}

/** The fixed set: stars whose faces meet the two refusals between them, in both contexts (drawn again at the depths of M0-s-02 S2, round S13). */
const STARS = [23, 33, 68, 76, 89, 124, 138, 144, 407, 708, 961];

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

const ROUGH: readonly (readonly [number, number])[] = [[6200, 100], [7300, 2200], [7900, 4050], [4200, 5750], [5050, 6550], [1900, 7350], [500, 7150], [-1600, 6600], [-2700, 7750], [-4800, 8500], [-6500, 5550], [-7850, 4150], [-7550, 1800], [-8050, -50], [-8400, -450], [-7500, -2800], [-7350, -5200], [-4550, -5700], [-3350, -7550], [-3050, -9300], [-2350, -8050], [1100, -7450], [2350, -10050], [5350, -8000], [5350, -6150], [6050, -3150], [7350, -2900], [6200, -100], [18650, -100], [18650, 100]];
const SPEC: KernelTx = { key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S5 }, stage: STAGES.S5, rederivesFrom: STAGES.S5, workLimit: 100_000_000 };
/** The rough field with its arm, as a one-face district bounded by no way. */
const ARMED: Fixture = fixture(60_000, [], [{ seeds: [P(0, 0)], prosperity: 0.3, density: 0.5 }], {
  seed: 736,
  extraL1: (k) => {
    const r = k.tx(SPEC, (o) => k.geom.insertChain(o, ROUGH.map(([x, y]) => P(x, y)), [{ role: 'district_bound', entity: 'district_bound:field' }], 'mandatory', { closed: true }));
    if (!r.ok) throw new Error(`the field: ${r.code} ${r.detail}`);
  },
});

describe('a face no foot of the slide can cut is cut by a planned cut ending square (round S9’s finding on this draw)', () => {
  // The case was star 281's under the MFCG preset, at the depths before M0-s-02 S2: a slit onto the hole and a cut leave a face lying round the slit like a C, above rung
  // (d)'s bound. Every foot on its longest run leaves a child under the floor's width, so rung (c) has no foot to square
  // (C-0426 (2)); rungs (a) and (b) cross it elsewhere, refused only because an end does not arrive square on the
  // district's bound. Before round S9 the face stood 'unresolved'. At the depths of S2 no star of the first 6 000 meets the case, so a
  // hand face holds it (round S13): a field with a rough edge, whose short sides hold no square end, and a narrow arm 124 m long, whose
  // side is the longest run and no foot of which leaves a child of the floor's width.
  it('a rough field with a narrow arm: every rung (c) foot is refused, none for its arrival; a cut of rung (a) or (b), squared, cuts the face', { timeout: 120_000 }, () => {
    const { report, hows } = run(ARMED);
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
