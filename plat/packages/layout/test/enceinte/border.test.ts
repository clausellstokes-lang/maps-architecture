// M0-c-02 hardening round S20, LINE 4 (Q366; §4.13 wall × frame; N-54 (1)): the strips are proved against the map border as it stands in the
// arena. The border is laid after the water: over a corner of a shore within the insertion's attraction distance (26 cm) of the frame's line it
// bends out, and the glacis line of a wall 15 m inside the frame takes its points.
import { describe, expect, it, vi } from 'vitest';
import { STAGES, type KernelTx, type LatticePoint, type StageId } from '@plat/kernel';
import type { Enceinte } from '@plat/model';
import { commitOuterRing, layStrips, type StripsLaid } from '../../src/index.js';
import { onMap } from '../../src/enceinte/strips.js';
import { distToRing } from '../../src/enceinte/plane.js';
import { edgesWith, GROUND, handBuildWater, kernelFor, P, smallSite } from './support.js';
import { RELIEF_60, throughS3 } from './towns20.js';

vi.setConfig({ testTimeout: 120_000 });

const spec = (stage: StageId): KernelTx => ({ key: GROUND, level: 1, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage }, stage, rederivesFrom: stage, workLimit: 10_000_000 });

interface Made {
  readonly laid: StripsLaid | null;
  readonly refused: string | null;
  /** The frame's east side (cm), the border's and the setback line's corners. */
  readonly F: number;
  readonly border: LatticePoint[];
  readonly setback: LatticePoint[];
}

/**
 * The 400 ha site with a river 40 m wide across its east border, each of its two shores with a corner `off` cm beyond the frame's line there; the
 * border laid after the water (`bordered`), and a wall `inset` cm inside the frame across the river. `beside`: a chain beyond the frame, so far from it.
 */
function made(off: number, inset: number, { bordered = true, beside }: { bordered?: boolean; beside?: number } = {}): Made {
  const site = smallSite(2);
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const F = Math.max(...site.frameRing.map((q) => q.x));
  const river = [P(-F - 5000, 20_000), P(0, 20_000), P(F + off, 20_000), P(F + 8000, 20_000), P(F + 8000, 24_000), P(F + off, 24_000), P(0, 24_000), P(-F - 5000, 24_000)];
  handBuildWater(k, river);
  if (beside !== undefined) expect(k.tx(spec(STAGES.S3), (o) => k.geom.insertChain(o, [P(F + beside, 45_000), P(F + beside, 55_000)], [{ role: 'reserved', entity: 'way:9' }], 'mandatory')).ok).toBe(true);
  if (bordered) {
    const on = beside === undefined ? site.frameRing : site.frameRing.map((q) => P(q.x === F ? F - 40 : q.x, q.y));
    expect(k.tx(spec(STAGES.S3), (o) => k.geom.insertChain(o, on, [{ role: 'border', entity: site.terrain.id }], 'mandatory', { closed: true })).ok).toBe(true);
  }
  const X = F - inset;
  const wall = [P(40_000, -30_000), P(X, -30_000), P(X, 20_000), P(X, 24_000), P(X, 50_000), P(40_000, 50_000), P(40_000, 24_000), P(40_000, 20_000)];
  expect(k.tx(spec(STAGES.S5), (o) => k.geom.insertChain(o, wall, [{ role: 'wall', entity: 'enceinte:1' }], 'mandatory', { closed: true })).ok).toBe(true);
  const enceinte = { id: 'enceinte:1', trace: { role: 'wall', entity: 'enceinte:1' }, gates: [], stage: 1 } as unknown as Enceinte;
  const r = layStrips(enceinte, site.tables.table('walls').row('era.default'), k, { stops: [{ kind: 'water', gate: 'river:1', ring: river }], frame: site.frameRing });
  const corners = (role: string): LatticePoint[] => edgesWith(plat, role).flatMap((e) => [e.a, e.b]);
  return { laid: r.ok ? r.value : null, refused: r.ok ? null : `${r.code} ${r.detail}`, F, border: corners('border'), setback: corners('setback') };
}

describe('a river across the border whose shores have a corner beside the frame\'s line', () => {
  it.each([6, 20, 25].flatMap((off) => [1500, 1490, 1510].map((inset) => [off, inset] as const)))('%i cm beyond it, the wall %i cm inside: laid, its line along the border as that stands', (off, inset) => {
    const { laid, refused, F, border, setback } = made(off, inset);
    expect(refused).toBeNull();
    // The border bends out over the corner, whole; the line's farthest corner lies beyond the frame, and inside the border or on it.
    expect(Math.max(...border.map((q) => q.x))).toBe(F + off);
    const far = setback.filter((q) => q.x > F);
    expect(Math.max(...far.map((q) => q.x - F))).toBeGreaterThanOrEqual(4);
    expect(Math.max(...far.map((q) => q.x - F))).toBeLessThanOrEqual(16);
    const beside = (y: number): number => (y <= 20_000 ? (off * (y + 100_000)) / 120_000 : y >= 24_000 ? (off * (100_000 - y)) / 76_000 : off);
    for (const q of far) expect(q.x - F).toBeLessThanOrEqual(beside(q.y) + 1);
    // No strip is lost: a face along the bent border is none beyond the map.
    expect(laid?.faces.inner).toBe(2);
    expect(laid?.faces.outer).toBeGreaterThanOrEqual(2);
  });
  it.each([-6, 0, 30].flatMap((off) => [1500, 1490, 1510].map((inset) => [off, inset] as const)))('%i cm beyond it, the wall %i cm inside: laid as today, nothing beyond the frame', (off, inset) => {
    const { laid, F, setback } = made(off, inset);
    expect(laid?.faces).toEqual({ inner: 2, outer: 2 });
    expect(setback.filter((q) => q.x > F)).toEqual([]);
  });
  it('without a border in the arena the frame alone is asked', () => {
    expect(made(0, 1510, { bordered: false }).laid?.faces.inner).toBe(2);
    expect(made(0, 1510, { bordered: false, beside: 2 }).refused).toMatch(/^E_INVARIANT layStrips: a setback vertex \(100002, -?\d+\) lies beyond the frame/);
  });
  it('a line that is taken 2 cm beyond the frame, off the border, is refused as before and nothing is written', () => {
    const { refused, setback, F } = made(0, 1510, { beside: 2 });
    expect(refused).toMatch(new RegExp(`^E_INVARIANT layStrips: a setback vertex \\(${String(F + 2)}, -?\\d+\\) lies beyond the frame`));
    expect(setback).toEqual([]);
  });
});

describe('where a placed vertex may stand', () => {
  const frame = [P(0, 0), P(10_000, 0), P(10_000, 10_000), P(0, 10_000)];
  // Bent out by 20 cm on the east side, in by 20 on the west.
  const border = [P(0, 0), P(10_000, 0), P(10_020, 5000), P(10_000, 10_000), P(0, 10_000), P(20, 5000)];
  it('inside the frame or on it, whatever the border does', () => {
    expect(onMap(P(5, 5000), frame, border)).toBe(true);
    expect(onMap(P(10_000, 700), frame, null)).toBe(true);
    expect(onMap(P(10_001, 5000), frame, null)).toBe(false);
  });
  it('beyond the frame: inside the border, on it, or a rounding off it; 2 cm beyond it no more', () => {
    expect(onMap(P(10_020, 5000), frame, border)).toBe(true);
    expect(onMap(P(10_021, 5000), frame, border)).toBe(true);
    expect(onMap(P(10_022, 5000), frame, border)).toBe(false);
    // On the slanted side at a quarter: 10 cm out; the lattice point beside it 0.6 cm off.
    expect(onMap(P(10_010, 2400), frame, border)).toBe(true);
    expect(distToRing(P(10_010, 2400), border)).toBeGreaterThan(0.3);
    expect(onMap(P(10_012, 2500), frame, border)).toBe(false);
  });
});

it('relief-60 CITY 44 with its centre moved to (-914.12, -990.15) m has its map; S3 refused it, a setback vertex 9 cm beyond the frame', () => {
  // LINE 5 alone gives this town a map too, by another corridor: the pin holds this line only where that one is out.
  const { commit, refused } = throughS3(RELIEF_60, 44, P(-91_412, -99_015));
  expect(refused).toBeNull();
  expect(commit?.strips.faces.inner).toBeGreaterThan(0);
});
