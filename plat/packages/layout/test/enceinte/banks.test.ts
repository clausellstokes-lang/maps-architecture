// M0-c-02 hardening round S16, LINE 2 (C-0700) — a bank that stands for the edge in the band (§4.2 S3 (9); C-0232). Where
// the edge runs in a water and comes back to the bank it left, the wall follows that bank, and a river as wide as the band
// leaves it farther than 40 m from the edge. `traceBase` proves every side against the edge or against one such stretch of
// bank, whole, before the commit and on the committed run, for a laid line and for the plain one: here on three river
// edges of the trial, on a made river and on a headland, and once through S1 to S3.
import { describe, expect, it, vi } from 'vitest';
import { ok, stageText, type LatticePoint, type Seed } from '@plat/kernel';
import type { GateSite } from '@plat/model';
import { baseArena, commitOuterRing, createRegistry, flatFixture, registerBase, RIVER_BLUEPRINT, run, siteContext, traceBase, type BaseBlueprint, type S3Commit, type Site, type TraceOptions } from '../../src/index.js';
import type { CourseInput } from '../../src/enceinte/course.js';
import { input, laid, shoreEdge } from './courses.js';
import { bentSlot, edgesWith, handBuildWater, kernelFor, maxDeparture, P, smallSite } from './support.js';

vi.setConfig({ testTimeout: 120_000 });

const OPEN = { waterfront: 'open', placement: 'aroundAll' } as const;
const siteAt = (at: LatticePoint, ordinal: number): GateSite => ({ ordinal, at, bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false });

/** `traceBase` on a fresh arena that holds the input's water, `within` a point of it. */
function traced(site: Site, i: CourseInput, within: LatticePoint, gates: readonly LatticePoint[], opts: TraceOptions = {}) {
  const { plat, k } = kernelFor(site);
  expect(commitOuterRing(site, k).ok).toBe(true);
  const [w] = i.waters;
  const water = handBuildWater(k, w.ring as LatticePoint[], w.body, within);
  const r = traceBase([...i.edge], gates.map(siteAt), [], site.terrain, water, OPEN, siteContext(site), k, { core: i.core, ...opts });
  const words = r.ok ? 'ok' : `${r.code} ${r.detail}`;
  if (!r.ok) expect(edgesWith(plat, 'wall')).toEqual([]);
  return { words, line: r.ok ? r.value.traced.line : [], report: r.ok ? r.value.traced.report : null };
}

describe('a river as wide as the band: the course and the plain line both commit', () => {
  it.each(['river-190-2', 'river-239-1', 'river-413-1'] as const)('%s: the wall stands on the town\'s bank, over 40 m from the edge', (name) => {
    const i = shoreEdge(name);
    const c = laid(i);
    // The rivers reach 4 000 m: a frame of 6 km.
    const site = flatFixture(2, { frameAreaHa: 3600 });
    const [{ entry, exit }] = c.crossings;
    const within = P(Math.round((entry.x + exit.x) / 2), Math.round((entry.y + exit.y) / 2));
    const on = traced(site, i, within, c.gates, { laid: { line: c.line, edge: i.edge, crossings: c.crossings, shores: c.shores } });
    expect(on.words).toBe('ok');
    expect(on.line).toEqual(c.line);
    expect(on.report?.departureCm).toBeGreaterThan(4000);
    expect(maxDeparture(c.line, i.edge)).toBeGreaterThan(4000);
    // Without its stretches of bank the same line is refused.
    expect(traced(site, i, within, c.gates, { laid: { line: c.line, edge: i.edge, crossings: c.crossings, shores: [] } }).words).toMatch(/^E_INVARIANT band: the trace departs from its boundary by more than 4000 cm/);
    // The line the edge gives where no course is handed in, its gates at the streets' places.
    const plain = traced(site, i, within, i.streets.map((s) => s.at));
    expect(plain.words).toBe('ok');
    expect(plain.report?.departureCm).toBeGreaterThan(4000);
  });
});

/** The square of 600 m at the river's bank x = 300 m; `east` its edge and `line` its wall between the two eastern corners, going north. */
const square = (east: readonly (readonly [number, number])[]): LatticePoint[] => [[29900, -30000] as const, ...east, [29900, 30000] as const, [-30000, 30000] as const, [-30000, -30000] as const].map(([x, y]) => P(x, y));
const WEST = P(-30000, 0);

describe('a made river 60 m wide, the edge in it 45 m from the town\'s bank for 200 m', () => {
  const EDGE = square([[29900, -11000], [34500, -10000], [34500, 10000], [29900, 11000]]);
  const RIVER = [[30000, -90000], [36000, -90000], [36000, 90000], [30000, 90000]].map(([x, y]) => P(x, y));
  const i = input(EDGE, [], { streets: [{ at: WEST, line: [P(-15000, 0), P(-45000, 0)] }], waters: [{ body: 'river:1', ring: RIVER }] });
  const on = (line: readonly LatticePoint[], gate = WEST) => traced(smallSite(2), i, P(33000, 0), [gate], { laid: { line, edge: EDGE, crossings: [], shores: laid(i).shores } }).words;

  it('laid on the bank, by the course and by the plain line', () => {
    const c = laid(i);
    expect(c.line.every((p) => p.x <= 30000)).toBe(true);
    expect(maxDeparture(c.line, EDGE)).toBeGreaterThan(4300);
    expect(on(c.line, c.gates[0])).toBe('ok');
    const plain = traced(smallSite(2), i, P(33000, 0), [WEST]);
    expect(plain.words).toBe('ok');
    expect(plain.report?.departureCm).toBeGreaterThan(4300);
  });

  it('the band is 40 m from the bank as it is from the edge: a wall 39 m inland commits, one 41 m inland is refused', () => {
    const inland = (x: number): LatticePoint[] => [WEST, ...[[-30000, -30000], [29900, -30000], [29900, -14000], [x, -10000], [x, 10000], [29900, 14000], [29900, 30000], [-30000, 30000]].map(([a, b]) => P(a, b))];
    expect(on(inland(26100))).toBe('ok');
    expect(on(inland(25900))).toMatch(/^E_INVARIANT band: the trace departs from its boundary by more than 4000 cm on \d+ side\(s\)/);
  });
});

describe('a headland 120 m wide and 50 m deep, the edge in the water 5 m off its shore', () => {
  const EDGE = square([[29900, -20000], [30500, -19500], [30500, -6500], [35500, -6500], [35500, 6500], [30500, 6500], [30500, 19500], [29900, 20000]]);
  const SEA = [[30000, -90000], [60000, -90000], [60000, 90000], [30000, 90000], [30000, 6000], [35000, 6000], [35000, -6000], [30000, -6000]].map(([x, y]) => P(x, y));
  const i = input(EDGE, [], { streets: [{ at: WEST, line: [P(-15000, 0), P(-45000, 0)] }], waters: [{ body: 'river:1', ring: SEA }] });

  it('a line round it commits; one straight across its neck is refused, for the chord of the stretch stands for nothing', () => {
    const c = laid(i);
    expect(c.shores).toHaveLength(1);
    const on = (line: readonly LatticePoint[], gate: LatticePoint) => traced(smallSite(2), i, P(50000, 0), [gate], { laid: { line, edge: EDGE, crossings: [], shores: c.shores } }).words;
    expect(on(c.line, c.gates[0])).toBe('ok');
    expect(Math.max(...c.line.map((p) => p.x))).toBeGreaterThan(32000);
    const neck = [WEST, ...[[-30000, -30000], [29900, -30000], [29900, -20000], [29900, -7000], [29900, 7000], [29900, 20000], [29900, 30000], [-30000, 30000]].map(([x, y]) => P(x, y))];
    expect(on(neck, WEST)).toBe('E_INVARIANT band: the trace departs from its boundary by more than 4000 cm on 1 side(s), first from 29900,-7000 (§4.2 S3 (9); C-0232)');
  });
});

describe('F-WALL\'s rung reads the same rule', () => {
  it('a boundary with a slot in one side and a lake 100 m deep across another: the union is taken, and goes round the lake', () => {
    const lake = Array.from({ length: 24 }, (_v, j) => {
      const a = ((j + 0.5) * Math.PI) / 12;
      return P(Math.round(30000 + 10000 * Math.cos(a)), Math.round(10000 * Math.sin(a)));
    });
    const i = input(bentSlot(), [], { waters: [{ body: 'lake:1', ring: lake }] });
    const t = traced(smallSite(2), i, P(30000, 0), [WEST]);
    expect(t.words).toBe('ok');
    expect(t.report?.rungs).toEqual([{ rung: 'union_simplify', cause: 'self_touch', radiusCm: 0, held: true }]);
    expect(t.report?.departureCm).toBeGreaterThan(9000);
    expect(t.line.length).toBeLessThan(60);
  });
});

describe('through S1 to S3: commit.ts hands the course\'s stretches on', () => {
  it('relief-60 121 on the small frame: the wall stands on its course, 40.4 m from the edge at the farthest', () => {
    const bp = { ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 900 }, walledHa: 30, site: { relief: 'rolling', river: RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base' } as BaseBlueprint;
    const registry = createRegistry();
    registerBase(registry);
    const product = registry.products.get('base');
    if (product === undefined) throw new Error('banks.test: no base product');
    product.stages.splice(0, product.stages.length, ...product.stages.map((s) => (['S1', 'S2', 'S3'].includes(stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ok({}) }))));
    const out = run(registry, { ...bp, seed: 121 as Seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] });
    expect(out.report.bugs).toEqual([]);
    const { traced: t } = out.model.data.get('s3.commit') as S3Commit;
    expect(t.report.course).toMatchObject({ laid: true, why: null });
    expect(t.report.departureCm).toBeGreaterThan(4000);
    expect(t.report.departureCm).toBeLessThan(4060);
    expect(t.line).toHaveLength(32);
  });
});
