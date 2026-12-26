// A split child records a seed in every part of its block (RL6; queue rows Q102 and Q117 (i); §4.6 *The deep-interior
// rule*, a block's L1 faces; N-57 (3), J318, C-0338): where the outline has a notch, the spine's band can cut one child's
// kerb in two, and a part with no seed is lost to whoever reads the block back by its seeds. Two ways: S8 on a hand face
// that shows the case, read back from the arena; and the choice itself, `partSeeds`, on hand rings. No assertion rests on
// a kerb's centimetres: components, membership and order only.
import { LATTICE, STAGES, type LatticePoint } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { kerbSeeds, partSeeds } from '../../../src/infill/bentCutFabric.js';
import { localThickness, wayWidthCm } from '../../../src/index.js';
import { facesOf, fixture, GROUND, kerbNow, P, runFixture, waySegments } from './support.js';

type XY = { readonly x: number; readonly y: number };

/** Twice a ring's signed area. */
function area2(r: readonly XY[]): number {
  return r.reduce((s, a, i) => s + a.x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * a.y, 0);
}

/** The distance from p to segment a–b. */
function segDist(p: XY, a: XY, b: XY): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
}

/** Strictly inside the ring (even–odd, off its boundary). */
function inside(ring: readonly XY[], p: XY): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > p.y !== b.y > p.y && p.x < a.x + ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y)) c = !c;
    if (segDist(p, a, b) === 0) return false;
  }
  return c;
}

/** The pole of a ring (its inscribed circle's centre). */
const pole = (r: readonly LatticePoint[]): XY => localThickness([r]).centre;

const outers = (rings: readonly (readonly LatticePoint[])[]): (readonly LatticePoint[])[] => rings.filter((r) => area2(r) > 0);

describe('S8 on a face whose back lane cuts one child’s kerb in two (Q102)', () => {
  // A 99 × 55 m face with a notch 4 m wide and 20 m deep in its north side, walled by a lane: its back lane runs just
  // under the notch, whose lane's band and the spine's then meet and part the north child's kerb.
  const RING = [P(0, 0), P(9_933, 0), P(9_933, 4_716), P(6_680, 4_983), P(6_680, 2_979), P(6_280, 2_979), P(6_280, 5_015), P(0, 5_532)];
  const run = (points: readonly LatticePoint[], seed: number) => {
    const f = fixture(60_000, [{ id: 'way:db', cls: 'lane', widthCm: 300, points, closed: true }], [{ seeds: [P(3_000, 2_000)], prosperity: 0.3, density: 0.5 }], { seed });
    return { f, out: runFixture(f) };
  };

  it('the face the case was first met on, 41 m deep, is too shallow for a back lane at the depths of today: an alley across it, a seed in each half', { timeout: 300_000 }, () => {
    const { out } = run([P(0, 0), P(9_933, 0), P(9_933, 3_493), P(6_680, 3_691), P(6_680, 2_318), P(6_280, 2_318), P(6_280, 3_715), P(0, 4_098)], 263);
    expect(out.infill.report.refused).toEqual([]);
    expect([out.blocks.map((b) => b.interior), out.lanes.map((l) => l.class), out.infill.blockFaces[0].seeds.length]).toEqual([['through_alley'], ['alley'], 2]);
  });

  it('three seeds: one in each of the two parts, one in the other child; each strictly inside its own part and the block, outside the spine’s band, and every part of a child’s kerb inside the block holds exactly one', { timeout: 300_000 }, () => {
    const { f, out } = run(RING, 12);
    expect(out.infill.report.refused).toEqual([]);
    expect(out.blocks.map((b) => b.interior)).toEqual(['back_lane']);
    expect(out.lanes).toHaveLength(1);
    const { kerb, seeds } = out.infill.blockFaces[0];
    expect(seeds).toHaveLength(3);
    const children = facesOf(f.plat, f.districts[0].district.id);
    expect(children).toHaveLength(2);
    const spine = waySegments(f.plat, out.lanes[0].id);
    for (const s of seeds) {
      expect(inside(kerb, s)).toBe(true);
      expect(Math.min(...spine.map(([a, b]) => segDist(s, a, b)))).toBeGreaterThan(wayWidthCm(out.lanes[0]) / 2);
    }
    // Every part of a child's kerb inside the block, at or above the floor: exactly one seed each, none left over.
    const held = children.map((c) =>
      outers(kerbNow(f.k, c.face))
        .filter((r) => localThickness([r]).thicknessCm >= LATTICE.attractCm && inside(kerb, pole(r)))
        .map((r) => seeds.filter((s) => inside(r, s)).length),
    );
    expect(held.map((h) => h.length).sort()).toEqual([1, 2]);
    expect(held.flat()).toEqual([1, 1, 1]);
  });
});

describe('partSeeds: a seed in every component of the child’s kerb inside the block’s (RL6)', () => {
  const real = [P(1_000, 1_000), P(4_000, 1_000), P(4_000, 3_000), P(1_000, 3_000)];
  const parent = [[P(0, 0), P(9_000, 0), P(9_000, 9_000), P(0, 9_000)]];
  /** A right triangle with legs `w` and `h` at (x, y). */
  const tri = (x: number, y: number, w: number, h: number): LatticePoint[] => [P(x, y), P(x + w, y), P(x, y + h)];

  it('a component thinner than the attraction distance records none — 1 by 200 cm, or 5 by 33', () => {
    for (const crumb of [tri(6_000, 6_000, 200, 1), tri(6_000, 6_000, 33, 5)]) {
      for (const rings of [[real, crumb], [crumb, real]]) {
        const seeds = partSeeds(rings, parent);
        expect(seeds).toHaveLength(1);
        expect(inside(real, seeds[0])).toBe(true);
      }
    }
    // The floor is the thickness, not the area: 200 by 30 cm is a part, however small; it comes second.
    const strip = [P(6_000, 6_000), P(6_200, 6_000), P(6_200, 6_030), P(6_000, 6_030)];
    const two = partSeeds([strip, real], parent);
    expect(two.map((s) => [inside(real, s), inside(strip, s)])).toEqual([[true, false], [false, true]]);
  });

  it('a pole that rounds out of its component is no seed, with the floor or without: the 1 cm triangle’s', () => {
    const crumb = tri(6_000, 6_000, 200, 1);
    expect(localThickness([crumb]).thicknessCm).toBeGreaterThan(0);
    const seeds = partSeeds([real, crumb], parent, 0);
    expect(seeds).toHaveLength(1);
    expect(inside(real, seeds[0])).toBe(true);
  });

  it('a component outside the block, or in a hole of it, is another block’s', () => {
    const other = [P(5_000, 5_000), P(8_000, 5_000), P(8_000, 8_000), P(5_000, 8_000)];
    expect(partSeeds([real, other], [real])).toHaveLength(1);
    const hole = [P(4_500, 4_500), P(4_500, 8_500), P(8_500, 8_500), P(8_500, 4_500)];
    const seeds = partSeeds([other, real], [...parent, hole]);
    expect(seeds).toHaveLength(1);
    expect(inside(real, seeds[0])).toBe(true);
    expect(partSeeds([real], [])).toEqual([]);
  });

  it('a face whose kerb has two components, the block holding both: both poles, the larger first; the unsplit reading keeps one', { timeout: 120_000 }, () => {
    // splitSeeds.test.ts's face: 100 × 45 m, a dead-end lane from its north side to 1.5 m off its south side.
    const whole = [P(4_000, 10_000), P(14_000, 10_000), P(14_000, 14_500), P(4_000, 14_500)];
    const f = fixture(
      60_000,
      [
        { id: 'way:db', cls: 'lane', widthCm: 300, points: whole, closed: true },
        { id: 'way:dead', cls: 'lane', widthCm: 300, points: [P(10_000, 14_500), P(10_000, 10_150)] },
      ],
      [{ seeds: [P(7_000, 12_000)], prosperity: 0.3, density: 0.5 }],
    );
    const face = facesOf(f.plat, f.districts[0].district.id)[0].face;
    const parts = outers(kerbNow(f.k, face)).slice().sort((a, b) => area2(b) - area2(a));
    expect(parts).toHaveLength(2);
    const got: LatticePoint[][] = [];
    const r = f.k.tx({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: STAGES.S8 }, stage: STAGES.S8, rederivesFrom: STAGES.S8, workLimit: 1e8 }, (o) => {
      got.push(kerbSeeds(o, face, f.widths, [whole]), kerbSeeds(o, face, f.widths));
      return { ok: true as const, value: undefined, warnings: [] };
    });
    expect(r.ok).toBe(true);
    expect(got[0].map((s) => parts.map((q) => inside(q, s)))).toEqual([[true, false], [false, true]]);
    expect(got[1]).toEqual([got[0][0]]);
  });
});
