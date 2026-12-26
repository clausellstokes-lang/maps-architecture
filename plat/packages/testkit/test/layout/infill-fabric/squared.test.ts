// Rung (c) completes on F-CUT's concave faces (queue row Q65; the refusal census's R-27; §4.6 step 8: "(c) the
// always-succeeding cut"; C-0426). On a one-face district whose outer ring is a boundary with no spine, every end is a
// kerb end and must arrive square (§4.6 step 7: it "stays there, square to the line"; C-0237 (10)); the perpendicular
// from the longest run arrives square only on a side parallel to that run, which a concave face may lack — 59 of
// F-CUT's 10⁵ faces at seed 1 ended `unresolved`, every foot of the slide refused 'kerb-arrival' or 'width'. The slide's
// cut now ends square instead (ladder.ts `squaredFarEnd`: the leg runs on to a corner short of the far side and a stub
// leaves it square), so the face is cut. Pinned on six faces of that family, drawn and built as M0-b-04's bench draws them, the
// ladder at depth 0 alone (the bench's F-CUT run: `cut.recursionDepth` fixed at 1, no deep factor reached). At the plot depths of
// M0-s-02 S2 four of the first six (#106, #748, #1361, #2015) stop or are cut by an earlier rung; the first four others of the
// family that meet the case stand in their place (M0-b-03, hardening round S13).
import fc from 'fast-check';
import { dest, isHalfEdgeLive, rowKey, rowsOn, type Plat } from '@plat/kernel';
import { runS8 } from '@plat/layout';
import { loadWorkLimits, type WorkLimitsTable } from '@plat/tables';
import { describe, expect, it } from 'vitest';
import { arb, seedFamily } from '../../../src/fuzz/index.js';
import { districtCase } from './support.js';

/** The bench's F-CUT work limits (M0-b-04's `depthOneLimits`): `cut.recursionDepth` fixed at 1. */
function depthOne(base: WorkLimitsTable = loadWorkLimits()): WorkLimitsTable {
  return { table: base.table, laws: base.laws, has: (c: string) => base.has(c), law: (c: string) => (c === 'cut.recursionDepth' ? { counter: c, unit: 'fixed', perUnit: 0, floor: 1 } : base.law(c)) } as WorkLimitsTable;
}

/** F-CUT's concave face i at seed 1 as a one-face district (M0-b-04's faceSeed and districtSeed, C-0242 (2)). */
function fcutConcave(i: number): ReturnType<typeof districtCase> {
  const s = seedFamily('bentcut/concave/1', i);
  const [face] = fc.sample(arb.faceSet('concave', { scale: 'block' }), { seed: s | 0, numRuns: 1 });
  return districtCase(face.polygon, s >>> 0);
}

/**
 * The committed chain of way `id` in the arena, as [x, y] points from the end with the smaller (x, y): its live L1 edges
 * carrying the way's row, walked end to end (read from the arena's own tables, never through the code under test).
 */
function chainOf(plat: Plat, id: string): [number, number][] {
  const next = new Map<string, string[]>();
  const keyOf = (v: number): string => `${String(plat.vertices.x[v])},${String(plat.vertices.y[v])}`;
  const link = (a: string, b: string): void => {
    const l = next.get(a);
    if (l === undefined) next.set(a, [b]);
    else if (!l.includes(b)) l.push(b);
  };
  for (let e = 0; e < 2 * plat.slots.pair.top; e += 2) {
    if (!isHalfEdgeLive(plat, e)) continue;
    if (!rowsOn(plat, 'edge', e).some((r) => rowKey(plat, r).role === 'way' && rowKey(plat, r).entity === id)) continue;
    const a = keyOf(plat.halfEdges.origin[e]);
    const b = keyOf(dest(plat, e));
    link(a, b);
    link(b, a);
  }
  const pt = (k: string): [number, number] => k.split(',').map(Number) as [number, number];
  const ends = [...next.entries()].filter(([, l]) => l.length === 1).map(([k]) => k);
  ends.sort((a, b) => pt(a)[0] - pt(b)[0] || pt(a)[1] - pt(b)[1]);
  const out: [number, number][] = [];
  let prev = '';
  let at = ends[0] ?? '';
  while (at !== '') {
    out.push(pt(at));
    const n = (next.get(at) ?? []).find((k) => k !== prev) ?? '';
    prev = at;
    at = n;
  }
  return out;
}

/**
 * The blocks the six faces get (C-0426 (2)'s DECLARED shift, first recorded in round S8; recorded again in round S13, at the
 * depths and the flattened bend of M0-s-02 S2, C-0780): the one lane rung (c) commits, its chain from the end with the smaller (x, y) —
 * the straight cut stopped at its corner K, min(e_lo / 2, L / 3) short of the kerb end it could not reach square, then
 * the stub from K square to the boundary — and its width. A change to the squared construction (the leg, the corner,
 * the stub) moves a chain here (S7's Y19: the leg L / 2 moved all six).
 */
const SQUARED: Readonly<Record<number, { readonly chain: readonly (readonly [number, number])[]; readonly widthCm: number }>> = {
  309: { chain: [[-234599, 23356], [-232822, 523]], widthCm: 480.6138432945782 },
  1274: { chain: [[230296, -126611], [232479, -126321], [238753, -128236]], widthCm: 358.84603041510695 },
  1920: { chain: [[-236181, -225785], [-232592, -226735], [-231279, -225760]], widthCm: 385.9167917208956 },
  2123: { chain: [[164974, 188708], [169219, 187042], [171125, 187391]], widthCm: 313.0405539950529 },
  4144: { chain: [[-224833, 227064], [-224229, 232604], [-222544, 233443]], widthCm: 331.5019657835486 },
  4259: { chain: [[-124666, 172036], [-122450, 172577], [-97608, 170034]], widthCm: 359.48463353010345 },
};

describe('rung (c) ends square on a boundary with no spine, so a concave face is cut (queue row Q65)', () => {
  for (const i of [309, 1274, 1920, 2123, 4144, 4259]) {
    it(`F-CUT concave #${String(i)} (seed 1; every straight foot of the slide refused): the depth-0 ladder cuts, ≤ 6 kernel calls, every end square`, { timeout: 300_000 }, () => {
      const c = fcutConcave(i);
      const r = runS8({ ...c.input, tables: { workLimits: depthOne() }, deepFactor: 1e9 }, { report: undefined } as never);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.value.infill.report.refused).toEqual([]);
      const rep = r.value.infill.report.districts[0];
      const top = rep.faces.find((f) => f.depth === 0);
      expect(top).toMatchObject({ outcome: 'cut', facesAfter: 2 });
      expect(top?.kernelCalls).toBeLessThanOrEqual(6);
      // The cut is rung (c)'s, and no face of the district stands unresolved.
      const cut = rep.rungs.filter((x) => x.face === top?.face && x.outcome === 'cut');
      expect(cut.map((x) => x.rung)).toEqual(['c']);
      // Every foot before it was refused, for its arrival at the least once: what the squared ends are for.
      const straight = rep.rungs.filter((x) => x.face === top?.face && x.rung === 'c' && x.outcome === 'refused');
      expect(straight.length).toBeGreaterThan(100);
      expect(straight.some((x) => x.why === 'kerb-arrival')).toBe(true);
      expect(rep.faces.some((f) => f.outcome === 'unresolved')).toBe(false);
      for (const fl of rep.faces) expect(fl.facesAfter).toBeGreaterThanOrEqual(1);
      // The blocks this face now gets (C-0426 (2)'s DECLARED shift, recorded in round S8): the one lane's committed chain
      // and width — the straight leg run on to its corner, the square stub — and the two blocks either side of it.
      expect(r.value.lanes.length).toBe(1);
      const lane = r.value.lanes[0];
      expect(chainOf(c.plat, lane.id)).toEqual(SQUARED[i].chain);
      expect(lane.width).toBeCloseTo(SQUARED[i].widthCm, 6);
      expect(r.value.blocks.length).toBe(2);
      expect(r.value.infill.blockFaces.length).toBe(2);
    });
  }
});

describe('the squared ends are rung (c)’s second pass above the substitution bound only (queue row Q65)', () => {
  it('a face within (d)’s bound (x05/curved #47): (c)’s straight foot refused, no squared end of the slide tried; the sweep cuts it in two blocks', { timeout: 300_000 }, () => {
    const s = seedFamily('x05/curved', 47);
    const [face] = fc.sample(arb.faceSet('curved', { scale: 'block' }), { seed: s | 0, numRuns: 1 });
    const c = districtCase(face.polygon, s >>> 0);
    const r = runS8(c.input, { report: undefined } as never);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const rep = r.value.infill.report.districts[0];
    // One foot of the slide, and what follows it is the sweep (M0-b-03, round S14), whose cuts have a place: a court before it.
    const tried = rep.rungs.filter((x) => x.rung === 'c');
    expect(tried.filter((x) => x.place === undefined).map((x) => x.why)).toEqual(['kerb-arrival']);
    expect(tried.at(-1)).toMatchObject({ outcome: 'cut' });
    expect(tried.at(-1)?.place).toBeGreaterThan(0);
    expect(rep.faces.map((f) => f.outcome)).toEqual(['cut', 'block', 'block']);
    expect(rep.residueAreaCm2).toBe(0);
  });
});
