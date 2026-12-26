// The river that stops a town's walls (§4.2 S3 (4), (6), §4.4 S5a *Boundary*; Q339, J896, J897; src/siting/bank.ts; M0-c-01): which
// rivers bound a town and what is its own bank, the first wall behind a strip of quay, the gates and the roads by the river, and the
// bridge's gate. On made rivers, straight or bent, whose numbers are known by hand, then on towns of the river fixtures.
import { describe, expect, it } from 'vitest';
import { CONCERNS, type LatticePoint } from '@plat/kernel';
import { fieldT, flatFixture, FLAT_BLUEPRINT, gatePicks, insideRing, levelSet, pickCandidates, RIVER_BLUEPRINT, ringIsSimple, s3Slice, selectNodes, stageThreshold, type DeckSegment, type S3Slice, type Site } from '../../src/index.js';
import { approachUsable, crossingsOf, routeGraph } from '../../src/backbone/route.js';
import { courseInputOf } from '../../src/enceinte/commit.js';
import { bankOf, frontOf, gatesByWater, lastFront, lastWalled, offOf, quayCm, walledView, type Bank } from '../../src/siting/bank.js';
import { distToSegment2, HA_CM2, type XY } from '../../src/siting/geom.js';
import { keepsClear } from '../../src/siting/levelset.js';
import { landShare } from '../../src/siting/rounded.js';
import { plazaTree } from '../../src/siting/routes.js';
import { meetsWater } from '../../src/siting/lattice.js';
import { derived, digestOf, P, RELIEF_60, riverOf, unbounded, unlaid } from './support.js';

/** The half side (cm) of a made river: it runs out of a frame of 900 ha at both ends. */
const HIGH = 152_000;
const straight = (x: number, w: number): LatticePoint[] => [P(x, -HIGH), P(x + w, -HIGH), P(x + w, HIGH), P(x, HIGH)];
const deck = (id: number, a: LatticePoint, b: LatticePoint): DeckSegment => ({ id: `bridge:${String(id)}`, a, b });

interface Made {
  seed?: number;
  x?: number;
  w?: number;
  limit?: number;
  ha?: number;
  between?: boolean;
  /** Two walls with this growth; without it one. */
  growth?: number;
  faces?: LatticePoint[][];
  decks?: DeckSegment[];
}

/** A town of 100 ha on a flat frame of 900 ha, a river `w` wide 150 m east of its centre with one deck on the way due east. */
function made({ seed = 5, x = 15_000, w = 6_000, limit = 20, ha = 100, between = false, growth, faces, decks }: Made = {}): Site {
  const walls = growth === undefined ? { walls: 1 as const } : { walls: 2 as const, growth };
  return flatFixture(seed, { frameAreaHa: 900, walledHa: ha, rings: { ...walls, riverLimitM: limit, between }, water: { faces: faces ?? [straight(x, w)], decks: decks ?? [deck(0, P(x, 0), P(x + w, 0))] } });
}

/** `bankOf` alone, as `s3Slice` calls it, on the slice's own lattice before its roads are laid straight. */
function banksOf(site: Site): ReturnType<typeof bankOf> {
  const s = s3Slice(site);
  const l = unlaid(s);
  return bankOf(site, l, plazaTree(l).dist);
}
const roles = (site: Site): string[] => (banksOf(site).report?.rivers ?? []).map((r) => r.role);

/** Points every metre along a closed line. */
function along(ring: readonly XY[]): XY[] {
  return ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 100));
    return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n }));
  });
}
/** The distance (cm) of a point to the rivers of a bank; less than 0 in one of them. */
function toBank(bank: Bank, p: XY): number {
  const cm = Math.min(...bank.rivers.map(({ ring }) => Math.sqrt(Math.min(...ring.map((a, i) => distToSegment2(p, a, ring[(i + 1) % ring.length]))))));
  return bank.rivers.some(({ ring }) => insideRing(ring, p)) ? -cm : cm;
}
/** The crossed edges of a slice's line that end on the river front, by the distance of the line to the bank there (cm). */
function quayOf(s: S3Slice): number[] {
  const room = s.levelSet.field.lattice.room as Float64Array;
  return s.levelSet.contour.filter((_, i) => room[s.levelSet.contourEdges[i][1]] <= 0).map((p) => toBank(s.bank as Bank, p)).sort((a, b) => a - b);
}
const median = (v: readonly number[]): number => v[Math.floor(v.length / 2)];
/** How many dry nodes of a slice's stage 1 stand off the plaza's bank. */
const beyond = (s: S3Slice): number => s.levelSet.selected.reduce((n, v, i) => n + (v === 1 && s.lattice.water[i] === 0 && s.bank?.own[i] === 0 ? 1 : 0), 0);

describe('which rivers bound a town (LINE 2)', () => {
  it('a river as wide as the limit bounds, one a centimetre under it does not', () => {
    expect(banksOf(made({ w: 3_000, limit: 30 })).bank?.rivers.map((r) => [r.face, r.widthCm])).toEqual([[0, 3_000]]);
    expect(banksOf(made({ w: 3_000, limit: 30.01 }))).toMatchObject({ bank: null, later: null, report: { limitM: 30.01, rivers: [{ widthM: 30, role: 'crossed' }] } });
  });

  it('it is as wide as the deck the town reaches first, and that one width holds for all of it', () => {
    // 28 m wide on the way due east, 45 m from 300 m north on.
    const ring = [P(15_000, -HIGH), P(17_800, -HIGH), P(17_800, 25_000), P(19_500, 30_000), P(19_500, HIGH), P(15_000, HIGH)];
    const decks = [deck(0, P(15_000, 60_000), P(19_500, 60_000)), deck(1, P(15_000, 0), P(17_800, 0))];
    expect(banksOf(made({ limit: 30, faces: [ring], decks })).report?.rivers).toEqual([{ widthM: 28, role: 'crossed' }]);
    expect(banksOf(made({ limit: 30, faces: [ring], decks: [decks[0]] })).report?.rivers).toEqual([{ widthM: 45, role: 'wide' }]);
    // The other way round, 45 m on the way due east: it is no narrower for being narrow elsewhere, whichever deck stands first in the plan.
    const turned = [P(15_000, -HIGH), P(19_500, -HIGH), P(19_500, 25_000), P(17_800, 30_000), P(17_800, HIGH), P(15_000, HIGH)];
    const two = [deck(0, P(15_000, 60_000), P(17_800, 60_000)), deck(1, P(15_000, 0), P(19_500, 0))];
    for (const plan of [two, [two[1], two[0]]]) expect(banksOf(made({ limit: 30, faces: [turned], decks: plan })).report?.rivers).toEqual([{ widthM: 45, role: 'wide' }]);
  });

  it('one no deck leads over is wider than any limit', () => {
    const { bank, report } = banksOf(made({ w: 1_000, limit: 40, decks: [] }));
    expect(bank?.rivers[0].widthCm).toBe(Infinity);
    expect(report?.rivers).toEqual([{ widthM: null, role: 'wide' }]);
  });

  it("the plaza's own bank: no node beyond, though an edge spans a river of 18 m from dry node to dry node; the nodes beyond a brook are its own", () => {
    const s = s3Slice(made({ w: 1_800, limit: 15 }));
    const l = unlaid(s);
    const bank = s.bank as Bank;
    let jumps = 0;
    for (let u = 0; u < l.points.length; u += 1) {
      expect(bank.own[u] === 1 && l.points[u].x > 15_000).toBe(false);
      for (let e = l.graph.offsets[u]; e < l.graph.offsets[u + 1]; e += 1) {
        const v = l.graph.targets[e];
        const over = meetsWater(l, l.points[u], l.points[v]);
        if (over && l.graph.weights[e] < Infinity && l.water[u] === 0 && l.water[v] === 0) jumps += 1;
        expect(bank.shut[e]).toBe(over ? Infinity : l.graph.weights[e]);
      }
    }
    expect(jumps).toBeGreaterThan(0);
    // A brook 12 m wide 80 m east, then the river of 60 m.
    const two = made({ faces: [straight(8_000, 1_200), straight(20_000, 6_000)], decks: [deck(0, P(8_000, 0), P(9_200, 0)), deck(1, P(20_000, 0), P(26_000, 0))] });
    const t = s3Slice(two);
    expect(t.report.river?.rivers.map((r) => r.role)).toEqual(['crossed', 'wide']);
    t.lattice.points.forEach((p, i) => {
      if (t.lattice.water[i] === 0 && p.x > 9_200 && t.lattice.interior[i] === 1) expect(t.bank?.own[i]).toBe(p.x < 20_000 ? 1 : 0);
    });
    expect(t.bank?.wet.reduce((n, v) => n + v, 0)).toBe(t.lattice.points.filter((p) => p.x >= 20_000 && p.x <= 26_000).length);
  });

  it('38 m between plaza and bank for the quay and the wall: at 37 m the river is crossed, at 39 m it bounds', () => {
    const east = Math.max(...s3Slice(made({ limit: 100 })).plaza.ring.map((p) => p.x));
    expect(roles(made({ x: east + 3_700 }))).toEqual(['near']);
    expect(s3Slice(made({ x: east + 3_700 })).bank).toBeNull();
    expect(roles(made({ x: east + 3_900 }))).toEqual(['wide']);
  });

  it('one the last wall does not come to bounds nothing: the town as with no limit at all, its road over that river too', () => {
    const far = s3Slice(made({ x: 90_000 }));
    expect([far.bank, far.bankLater, far.report.river?.rivers[0].role]).toEqual([null, null, 'far']);
    expect(digestOf(far)).toBe(digestOf(s3Slice(unbounded(made({ x: 90_000 })))));
    expect(far.routes.some((r) => r.nodes.some((v) => far.lattice.points[v].x > 96_000))).toBe(true);
    // With another in reach that one alone bounds, and the far one keeps its roads' bridge.
    const both = banksOf(made({ faces: [straight(90_000, 6_000), straight(-21_000, 6_000)], decks: [deck(0, P(90_000, 0), P(96_000, 0)), deck(1, P(-21_000, 0), P(-15_000, 0))] }));
    expect(both.report?.rivers.map((r) => r.role)).toEqual(['far', 'wide']);
    expect(both.bank?.rivers.map((r) => r.face)).toEqual([1]);
  });

  it('a stage 1 without a wall, and a town without water, are bounded by none; the last walled stage is counted by the regimes', () => {
    const site = made();
    expect(lastWalled(site)).toBe(1);
    expect(lastWalled(made({ growth: 2.5 }))).toBe(2);
    const open = { ...site, land: { ...site.land, regimes: ['suburb', 'ribbon'] } };
    expect(s3Slice(open).bank).toBeNull();
    const dry = s3Slice(flatFixture(5, { frameAreaHa: 900, walledHa: 100 }));
    expect([dry.bank, dry.bankLater, 'river' in dry.report]).toEqual([null, null, false]);
  });

  it('each distance to a bank is exact up to 300 m and Infinity beyond, and read again for the nodes that have moved', () => {
    const bent = [P(-40_000, -20_000), P(10_300, -15_000), P(12_000, 9_000), P(45_000, 31_000), P(30_000, 60_000), P(-5_000, 22_000)];
    const at = (k: number): LatticePoint => P(((k * 7_919) % 200_000) - 100_000, ((k * 104_729) % 200_000) - 100_000);
    const points = Array.from({ length: 4_000 }, (_, k) => at(k));
    const exact = (p: XY): number => Math.sqrt(Math.min(...bent.map((a, i) => distToSegment2(p, a, bent[(i + 1) % bent.length]))));
    const off = offOf(points, bent);
    points.forEach((p, i) => expect(off[i]).toBe(exact(p) <= 30_000 ? exact(p) : Infinity));
    expect(off.filter((v) => v === Infinity).length).toBeGreaterThan(500);
    const moved = points.map((p, i) => (i % 9 === 0 ? P(p.x + 900, p.y - 700) : p));
    expect(offOf(moved, bent, { off, points })).toEqual(offOf(moved, bent));
  });
});

describe('a narrower river bounds a stage that would take no real piece beyond it (LINE 2)', () => {
  it('a river of 20 m under a limit of 40: crossed where the town holds land beyond, bounding where under 7 ha are left', () => {
    expect(banksOf(made({ w: 2_000, limit: 40 })).report?.rivers).toEqual([{ widthM: 20, role: 'crossed' }]);
    const [river] = banksOf(made({ w: 2_000, limit: 40, x: 40_000 })).report?.rivers ?? [];
    expect(river.role).toBe('piece');
    expect(river.ha).toBeGreaterThan(5);
    expect(river.ha).toBeLessThan(7);
    expect(river.depthM).toBeGreaterThan(200);
  });

  it('or where all of it lies within 100 m of the river, however long it is', () => {
    // 220 ha; the river 400 m east, and behind 80 m of land a lake no deck leads over.
    const { report, bank } = banksOf(made({ w: 2_000, limit: 40, x: 40_000, ha: 220, faces: [straight(40_000, 2_000), straight(50_000, 60_000)], decks: [deck(0, P(40_000, 0), P(42_000, 0))] }));
    expect(report?.rivers.map((r) => r.role)).toEqual(['piece', 'wide']);
    expect(report?.rivers[0].ha).toBeGreaterThan(8);
    expect(report?.rivers[0].depthM).toBeLessThan(100);
    expect(bank?.rivers).toHaveLength(2);
  });

  it('river CITY 84 and 9 and relief-60 CITY 9 with a limit of 40, in M0\'s own place: the river bounds, S3 lays the town, and its wall does not meet the river', { timeout: 120_000 }, () => {
    for (const [bp, seed] of [[RIVER_BLUEPRINT, 84], [RIVER_BLUEPRINT, 9], [RELIEF_60, 9]] as const) {
      const { bugs, slice, commit } = derived(bp, seed, { site: (site) => ({ ...site, land: { ...site.land, riverLimitM: 40 } }) });
      expect(bugs).toEqual([]);
      const s = slice as S3Slice;
      expect(s.report.river?.rivers[0].role).toBe('piece');
      expect(s.bankLater).toBe(s.bank);
      expect(Math.min(...along(commit?.traced.line ?? []).map((p) => toBank(s.bank as Bank, p)))).toBeGreaterThan(1_490);
      expect(beyond(s)).toBe(0);
      // On river 84 two land roads would come within 60 m of the bridge's beyond its gate, and over the river with it.
      landAndBridge(s);
    }
  });

  it('relief-60 CITY 20 with a limit of 40: it bounds the first wall alone, behind 30 m of quay, and the later one takes a real piece beyond', { timeout: 120_000 }, () => {
    const { bugs, slice } = derived(RELIEF_60, 20, { site: (site) => ({ ...site, land: { ...site.land, riverLimitM: 40, between: true } }) });
    expect(bugs).toEqual([]);
    const s = slice as S3Slice;
    expect(s.report.river?.rivers).toEqual([{ widthM: 21.27, role: 'first', ha: 0.4, depthM: 43 }]);
    expect('between' in (s.report.river ?? {})).toBe(false);
    expect(s.bankLater).toBeNull();
    const bank = s.bank as Bank;
    expect(bank.rivers.map((r) => r.quayCm)).toEqual([3_000]);
    expect(bank.between).toBe(false);
    expect(beyond(s)).toBe(0);
    expect(median(quayOf(s))).toBeGreaterThan(2_900);
    // All the walled land together, over the open lattice: 28.8 ha beyond.
    const l = unlaid(s);
    const f = fieldT(l, [], 1);
    const all = levelSet(f, stageThreshold(f, (s.site.land.stagesHa[0] + s.site.land.stagesHa[1]) * HA_CM2).t);
    const ha = (all.selected.reduce((n, v, i) => n + (v === 1 && l.water[i] === 0 && bank.own[i] === 0 ? 1 : 0), 0) * l.cellAreaCm2) / HA_CM2;
    expect(ha).toBeCloseTo(28.8, 1);
  });
});

describe('a walled stage grows on its own bank behind a strip of quay (LINE 3)', () => {
  /** One simple ring round the plaza, the asked land to a cell, no node beyond the river, no point nearer the bank than `least`. */
  function onItsBank(s: S3Slice, least = 2_700): void {
    const set = s.levelSet;
    expect(set.rings).toBe(1);
    expect(ringIsSimple(set.outline)).toBe(true);
    expect(keepsClear(set.outline, [s.plaza.ring])).toBe(true);
    expect(beyond(s)).toBe(0);
    expect(Math.min(...along(set.outline).map((p) => toBank(s.bank as Bank, p)))).toBeGreaterThan(least);
    const asked = Math.round((s.site.land.stagesHa[0] * HA_CM2) / s.lattice.cellAreaCm2);
    expect(Math.abs(Math.round(set.landCm2 / s.lattice.cellAreaCm2) - asked)).toBeLessThanOrEqual(1);
  }

  it('a river of 60 m, and one of 18 m a lattice edge spans: the line runs along the bank at 30 m, straight', () => {
    for (const site of [made(), made({ seed: 1 }), made({ seed: 3 }), made({ w: 1_800, limit: 15 })]) {
      const s = s3Slice(site);
      onItsBank(s);
      const quay = quayOf(s);
      expect(quay.length).toBeGreaterThan(40);
      expect(Math.abs(median(quay) - 3_000)).toBeLessThan(100);
      // No staircase: nine in ten of its points stand within a metre of the middle one.
      expect(quay.filter((cm) => Math.abs(cm - median(quay)) <= 100).length).toBeGreaterThan(0.9 * quay.length);
    }
  });

  it('two walls: 185 m where town is to stand between them, 30 m where not, or where the plaza leaves no room for it, which the report says', () => {
    const at = (o: Made): S3Slice => s3Slice(made({ growth: 2.5, ha: 220, ...o }));
    const [apart, one, near] = [at({ x: 26_000, between: true }), at({ x: 26_000 }), at({ between: true })];
    expect([apart, one, near].map((s) => [s.bank?.between, s.report.river?.between])).toEqual([[true, 'stands'], [false, undefined], [false, 'no room']]);
    expect([apart, one, near].map((s) => Math.round(median(quayOf(s)) / 100))).toEqual([185, 30, 30]);
    onItsBank(apart, 18_000);
    onItsBank(one);
    onItsBank(near);
    for (const s of [apart, one, near]) expect(s.bankLater).toBe(s.bank);
    // The last wall keeps 30 m whatever is asked for the town before it; with one wall there is no other to stand off from.
    const site = made({ growth: 2.5, between: true });
    expect([quayCm(site, 1, true), quayCm(site, 1, false), quayCm(site, 2, true), quayCm(made({ between: true }), 1, true)]).toEqual([18_500, 3_000, 3_000, 3_000]);
    expect(s3Slice(made({ between: true, x: 26_000 })).bank?.between).toBe(false);
    // The room is asked 10 m beyond the quay: 195 m from the plaza's ring.
    const east = Math.max(...one.plaza.ring.map((p) => p.x));
    expect([east + 19_400, east + 19_600].map((x) => at({ x, between: true }).bank?.between)).toEqual([false, true]);
  });

  it('at a limit above its width the town is the one with no such rule', () => {
    const s = s3Slice(made({ limit: 70 }));
    expect(s.bank).toBeNull();
    expect(s.levelSet.field).toBe(s.field);
    expect(digestOf(s)).toBe('c7a33d3ef6ef4dad');
  });

  it("a hairpin of the river that reaches into the town: its water between the town's two banks is not taken", () => {
    // Two arms of 80 m with 40 m of land between, their outer banks 200 m apart, from 200 m east of the centre to the frame.
    const E = HIGH;
    const ring = [P(20_000, -10_000), P(E, -10_000), P(E, -2_000), P(28_000, -2_000), P(28_000, 2_000), P(E, 2_000), P(E, 10_000), P(20_000, 10_000)];
    const s = s3Slice(made({ faces: [ring], decks: [deck(0, P(60_000, -10_000), P(60_000, -2_000))] }));
    expect(s.report.river?.rivers[0].role).toBe('wide');
    expect(s.levelSet.outline.some((p) => p.x > 40_000 && p.y > 10_000) && s.levelSet.outline.some((p) => p.x > 40_000 && p.y < -10_000)).toBe(true);
    expect(s.levelSet.selected.some((v, i) => v === 1 && insideRing(ring, s.lattice.points[i]))).toBe(false);
    // At the square corners of its tip the line cuts the quay's own corner.
    onItsBank(s, 1_800);
    expect(Math.abs(median(quayOf(s)) - 3_000)).toBeLessThan(100);
  });

  it('with the centre 80 m from the bank the plaza stands inside and clear, the line nearer the bank before it alone, and never past it', () => {
    const s = s3Slice(made({ x: 8_000 }));
    onItsBank(s, 800);
    const near = along(s.levelSet.outline).filter((p) => toBank(s.bank as Bank, p) < 2_700);
    expect(near.length).toBeGreaterThan(0);
    for (const p of near) expect(Math.abs(p.y)).toBeLessThan(9_000);
    expect(Math.abs(median(quayOf(s)) - 3_000)).toBeLessThan(100);
  });

  it('a brook beyond the river is never reached, though the pick contour is not rounded', () => {
    const s = s3Slice(made({ faces: [straight(15_000, 3_000), straight(20_000, 3_000)], decks: [deck(0, P(15_000, 0), P(18_000, 0)), deck(1, P(20_000, 0), P(23_000, 0))], limit: 30 }));
    expect(s.report.river?.rivers.map((r) => r.role)).toEqual(['wide', 'far']);
    onItsBank(s);
    expect(s.pickSet.rings).toBe(1);
    expect(s.pickSet.selected.some((v, i) => v === 1 && s.lattice.points[i].x > 15_000)).toBe(false);
  });

  it('no closed node is chosen, whatever reached it: not by a ring the stage keeps clear that stands on the quay', () => {
    const s = s3Slice(made());
    const ring = [P(13_000, -1_000), P(14_000, -1_000), P(14_000, 1_000), P(13_000, 1_000)];
    const { field, t } = s.levelSet;
    const room = field.lattice.room as Float64Array;
    const about = selectNodes(s.field, t, [ring]).selected;
    expect(about.some((v, i) => v === 1 && room[i] <= 0)).toBe(true);
    const { selected, filled } = selectNodes(field, t, [ring]);
    expect(filled).toBe(0);
    expect(selected.some((v, i) => v === 1 && room[i] <= 0)).toBe(false);
  });

  it('in the rounding a closed node keeps its plain land share, held or not, though a brook runs near it', () => {
    // A brook 108 m before the bank: with its water in the reckoning a share on the quay is less.
    const s = s3Slice(made({ faces: [straight(8_000, 1_200), straight(20_000, 6_000)], decks: [deck(0, P(8_000, 0), P(9_200, 0)), deck(1, P(20_000, 0), P(26_000, 0))] }));
    expect(s.bank?.rivers.map((r) => r.face)).toEqual([1]);
    const { field, t } = s.levelSet;
    const { room, interior } = field.lattice;
    const ring = [P(18_000, -1_000), P(19_000, -1_000), P(19_000, 1_000), P(18_000, 1_000)];
    const chosen = selectNodes(field, t, [ring]).selected;
    const [land, all] = [landShare(field, chosen, 15_000), landShare(field, chosen, 15_000, true)];
    const share = levelSet(field, t, { keepClear: [ring], round: { reachCm: 15_000, first: true } }).rounded?.share as Float64Array;
    let less = 0;
    land.forEach((v, i) => {
      if (interior[i] !== 1 || (room?.[i] ?? 1) > 0) return;
      expect(share[i]).toBe(Math.max(0, v));
      if (all[i] < v) less += 1;
    });
    expect(less).toBeGreaterThan(20);
  });

  it('a pond the town grows all round is the one closed ground it encloses', () => {
    const pond = [P(16_000, -6_000), P(28_000, -6_000), P(28_000, 6_000), P(16_000, 6_000)];
    const s = s3Slice(made({ faces: [pond], decks: [] }));
    expect(s.levelSet.rings).toBe(1);
    expect(s.levelSet.contour.some((p) => p.x > 40_000)).toBe(true);
    s.lattice.points.forEach((p, i) => {
      if (insideRing(pond, p)) expect(s.levelSet.selected[i]).toBe(1);
    });
  });

  it('the slice hands on T over every deck as its own field, and the walled one with its level set, both on the lattice the roads lie on', { timeout: 60_000 }, () => {
    const s = s3Slice(made());
    const [open, walled] = [s.field.lattice, s.levelSet.field.lattice];
    const bank = s.bank as Bank;
    expect(open).toBe(s.lattice);
    expect('room' in open && open.room !== undefined).toBe(false);
    expect([walled.points, walled.length, walled.adjacency]).toEqual([s.lattice.points, s.lattice.length, s.lattice.adjacency]);
    expect(walled.points).toBe(s.lattice.points);
    expect(walled.graph.weights).toBe(bank.shut);
    const again = fieldT(unlaid(s), s.solvedRoutes, s.field.a);
    expect(s.field.T).toEqual(again.T);
    // Beyond the river the open field has its costs and the walled one none.
    const beyondIt = s.lattice.points.findIndex((p, i) => p.x > 30_000 && s.lattice.interior[i] === 1);
    expect([s.field.T[beyondIt] < Infinity, s.levelSet.field.T[beyondIt]]).toEqual([true, Infinity]);
    // The distances are those of the nodes where they now stand.
    const before = unlaid(s).points;
    let moved = 0;
    s.lattice.points.forEach((p, i) => {
      const cm = Math.min(Math.abs(p.x - 15_000), Math.abs(p.x - 21_000));
      if (bank.off[i] !== (cm <= 30_000 ? cm : Infinity)) throw new Error(`node ${String(i)}: ${String(bank.off[i])} for ${String(cm)} cm`);
      if (p.x !== before[i].x && cm <= 30_000) moved += 1;
    });
    expect(moved).toBeGreaterThan(10);
  });

  it('the room of a node: its distance less the quay on its own bank, less than none in the river and beyond, all it wants in a brook', () => {
    const s = s3Slice(made({ faces: [straight(8_000, 1_200), straight(20_000, 6_000)], decks: [deck(0, P(8_000, 0), P(9_200, 0)), deck(1, P(20_000, 0), P(26_000, 0))] }));
    const l = unlaid(s);
    const bank = bankOf(s.site, l, plazaTree(l).dist).bank as Bank;
    const held = new Uint8Array(l.points.length);
    const spot = l.points.findIndex((p) => p.x > 18_500 && p.x < 19_500 && p.y > 30_000);
    const wetSpot = l.points.findIndex((p) => p.x > 22_000 && p.x < 24_000 && p.y > 30_000);
    held[spot] = 1;
    held[wetSpot] = 1;
    const view = walledView(l, bank, 3_000, held);
    const room = view.room as Float64Array;
    const about = new Set([...l.reservedNodes, ...l.attachNodes[0]]);
    l.points.forEach((p, i) => {
      const off = p.x < 20_000 ? 20_000 - p.x : p.x > 26_000 ? p.x - 26_000 : Math.min(p.x - 20_000, 26_000 - p.x);
      const brook = p.x >= 8_000 && p.x <= 9_200;
      const want = brook ? Infinity : p.x < 20_000 ? (off <= 30_000 ? off - 3_000 : Infinity) : -(off <= 30_000 ? off : 0) - 3_000;
      if (i === spot) expect(room[i]).toBe(100);
      else if (!about.has(i) && Math.hypot(p.x, p.y) > 10_000) expect(room[i]).toBe(want);
      expect(view.water[i]).toBe(brook || room[i] <= 0 ? 1 : 0);
    });
    // A river that bounds the first wall alone keeps its own 30 m, whatever the stage's quay.
    const alone = walledView(l, { ...bank, rivers: bank.rivers.map((r) => ({ ...r, quayCm: 3_000 })) }, 18_500, held);
    l.points.forEach((_, i) => {
      if (bank.off[i] < Infinity) expect(alone.room?.[i]).toBe(room[i]);
    });
  });

  it('flat CITY 1, 3, 7 and river CITY 1 to 5 and 8, relief-60 CITY 38 whose plaza stands 20 cm from the river: no river bounds, the slice as recorded', { timeout: 240_000 }, () => {
    const recorded: [typeof FLAT_BLUEPRINT, number, string, string[]][] = [
      [FLAT_BLUEPRINT, 1, '7fa48c8cf488131d', []],
      [FLAT_BLUEPRINT, 3, '1a61a9dcb8def885', []],
      [FLAT_BLUEPRINT, 7, '81a21e49c0408bf7', []],
      [RIVER_BLUEPRINT, 1, 'f89500914ea9d57a', ['crossed']],
      [RIVER_BLUEPRINT, 2, 'fa099ef9527291a8', ['far']],
      [RIVER_BLUEPRINT, 3, 'c67837d86fee94ee', ['far']],
      [RIVER_BLUEPRINT, 4, 'e5c5e9f8f5ce4a28', ['far']],
      [RIVER_BLUEPRINT, 5, 'ad5c1157bb869d6b', ['far']],
      [RIVER_BLUEPRINT, 8, '567442bd4d096b79', ['far']],
      [RELIEF_60, 38, '7bb5146cb9e804b1', ['near']],
    ];
    for (const [bp, seed, digest, role] of recorded) {
      const { slice } = derived(bp, seed, seed === 38 ? { site: (site) => ({ ...site, land: { ...site.land, riverLimitM: 15 } }) } : {});
      const s = slice as S3Slice;
      expect([seed, s.bank, digestOf(s), (s.report.river?.rivers ?? []).map((r) => r.role)]).toEqual([seed, null, digest, role]);
    }
  });
});

/** What holds of every gate and road of a slice a river bounds: the bridge's gate is 0 and leads over; the others keep to the land. */
function landAndBridge(s: S3Slice): void {
  const bank = s.bank as Bank;
  const { lattice: l } = s;
  const room = s.levelSet.field.lattice.room as Float64Array;
  const byBridge = s.report.river?.gates?.bridge !== 'none';
  for (const r of s.routes) {
    const over = r.nodes.filter((v) => bank.own[v] === 0).length;
    if (byBridge && r.ordinal === 0) expect(over).toBeGreaterThan(1);
    else {
      expect(over).toBe(0);
      expect(r.nodes.every((v) => room[v] > 0)).toBe(true);
    }
  }
  for (const g of s.gates) if (!(byBridge && g.ordinal === 0)) expect(room[g.edge[1]]).toBeGreaterThan(0);
  for (const p of s.picks) if (!(byBridge && p.ordinal === 0)) expect(room[p.node]).toBeGreaterThanOrEqual(10_000);
  if (byBridge) {
    // S4 can lay the bridge's approaches, read back over the whole road.
    const rg = routeGraph(l);
    const r = s.routes.find((q) => q.ordinal === 0) as S3Slice['routes'][number];
    // Its course is the one found whole: not laid again, not joined.
    expect(r.nodes).toEqual(s.solvedRoutes.find((q) => q.ordinal === 0)?.nodes);
    const cs = crossingsOf(rg, r.nodes).filter((c) => c.deck.id === s.report.river?.gates?.bridge);
    expect(cs).toHaveLength(1);
    expect(approachUsable(rg, r.nodes, cs[0], 6_000)).toBe(true);
  }
}

describe('the gates by the river and the bridge\'s (LINE 4)', () => {
  it('fewer gates where a tenth of the edge runs along the water: of those above two a quarter less; a requested number stands', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((n) => gatesByWater(n, 0.1, 0.1))).toEqual([1, 2, 3, 4, 4, 5, 6, 7]);
    expect(gatesByWater(8, 0.099, 0.1)).toBe(8);
    const s = s3Slice(made());
    expect(s.report.river?.gates).toMatchObject({ nLand: 6, n: 5, bridge: 'bridge:0' });
    expect([s.n, s.gates.length]).toEqual([5, 5]);
    const two = s3Slice(made({ growth: 2.5, ha: 220 }));
    expect(two.report.river?.gates).toMatchObject({ nLand: 5, n: 4 });
    expect(two.gates).toHaveLength(4);
    const asked = s3Slice(made({ growth: 2.5, ha: 220 }), { requestedN: 5 });
    expect([asked.n, asked.gates.length, asked.report.river?.gates?.bridge]).toEqual([5, 5, 'bridge:0']);
    for (const t of [s, two, asked]) landAndBridge(t);
  });

  it('gate 0 is the bridge\'s, on decks of 40 and 60 m: its road runs over the deck, every other keeps to its own bank and off the quay', () => {
    for (const [w, seed] of [[4_000, 5], [6_000, 5], [6_000, 1], [4_000, 12]]) {
      const s = s3Slice(made({ w, seed }));
      expect(s.report.river?.gates?.bridge).toBe('bridge:0');
      const [gate] = s.gates;
      expect(gate.ordinal).toBe(0);
      expect(s.picks[0]).toMatchObject({ ordinal: 0, ranked: [s.picks[0].node] });
      expect(Math.abs(toBank(s.bank as Bank, gate.at) - 3_000)).toBeLessThan(100);
      expect(s.gates.map((g) => g.ordinal)).toEqual([0, 1, 2, 3, 4]);
      landAndBridge(s);
    }
  });

  /** How far (cm) the bridge's pick stands beside the line of the deck its road takes. */
  const besideItsDeck = (s: S3Slice): number => {
    const d = s.lattice.costs.water.decks.find((k) => k.id === s.report.river?.gates?.bridge) as DeckSegment;
    const p = (s.picks.find((q) => q.ordinal === 0) as S3Slice['picks'][number]).at;
    return Math.abs((d.b.x - d.a.x) * (p.y - d.a.y) - (d.b.y - d.a.y) * (p.x - d.a.x)) / Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y);
  };

  it('of the front nodes the one nearest the point 30 m before the deck is tried first: the pick stands within 10 m of the deck\'s line, not a row to the side', () => {
    // Ranked to the point 30 m out on the deck instead, the first is a node of the front's nearest row, 18 to 26 m beside the line.
    for (const seed of [1, 2, 4, 5, 6, 7]) for (const w of [4_000, 6_000]) {
      const s = s3Slice(made({ seed, w }));
      expect(s.report.river?.gates?.bridge).toBe('bridge:0');
      expect(besideItsDeck(s)).toBeLessThan(1_000);
    }
  });

  it('so too at a deck that runs along no axis, whichever of its ends the plan names first', () => {
    // The river's bank runs through (150 m, 0) and leans by `lean` m to the east a metre north; the deck of 54 or 69 m from `y` on this bank to `to` on the other.
    for (const { seed, lean, y, to } of [{ seed: 2, lean: 0, y: 0, to: 3_464 }, { seed: 1, lean: 0, y: 4_000, to: 536 }, { seed: 11, lean: 0, y: 4_000, to: 536 }, { seed: 5, lean: 0.5, y: 0, to: -3_000 }, { seed: 2, lean: -0.5, y: 0, to: 3_000 }]) {
      const at = (north: number, beyondBank: number): LatticePoint => P(15_000 + beyondBank + lean * north, north);
      const faces = [[at(-HIGH, 0), at(-HIGH, 6_000), at(HIGH, 6_000), at(HIGH, 0)]];
      const [near, far] = [at(y, 0), at(to, 6_000)];
      for (const [a, b] of [[near, far], [far, near]]) {
        const s = s3Slice(made({ seed, faces, decks: [deck(0, a, b)] }));
        expect(s.report.river?.gates?.bridge).toBe('bridge:0');
        expect(besideItsDeck(s)).toBeLessThan(1_000);
      }
    }
  });

  it('the way over the river takes the deck it is looked for at, though a second one lies 25 m beside it: the pick stays at the first deck\'s line', () => {
    // With every deck's edges open to the way, the road found from the node at deck 0 runs over deck 1; it is refused and the pick moves 20 m off.
    for (const seed of [5, 6, 7]) {
      const s = s3Slice(made({ seed, decks: [deck(0, P(15_000, 0), P(21_000, 0)), deck(1, P(15_000, 2_500), P(21_000, 2_500))] }));
      expect(s.report.river?.gates?.bridge).toBe('bridge:0');
      expect(besideItsDeck(s)).toBeLessThan(1_000);
    }
  });

  it('the point the front nodes are ranked to lies the quay\'s 30 m before the deck, no more; and both ends of an edge over the river lie beside the deck', () => {
    // At 60 m for 30 the pick of seed 3 is another node of the front, which lies farther from the point 30 m before the deck.
    const s = s3Slice(made({ seed: 3 }));
    const room = s.levelSet.field.lattice.room as Float64Array;
    const toPoint = (p: XY): number => Math.hypot(p.x - 12_000, p.y);
    const front = s.levelSet.contourEdges.filter(([, v]) => room[v] <= 0).map(([u]) => toPoint(s.lattice.points[u]));
    expect(toPoint(s.picks[0].at)).toBeLessThanOrEqual(Math.min(...front) + 1);
    // With one end enough, the way from the node nearest deck 0 runs over the second deck; it is refused and the pick moves on.
    for (const seed of [6, 7]) {
      const two = s3Slice(made({ seed, decks: [deck(0, P(15_000, 0), P(21_000, 3_000)), deck(1, P(15_000, 3_000), P(21_000, 3_000))] }));
      expect(two.report.river?.gates?.bridge).toBe('bridge:0');
      expect(besideItsDeck(two)).toBeLessThan(1_000);
    }
  });

  it('a deck whose far bank ends at a second water 40 m on is passed over for the next; where none is in reach there is no bridge\'s gate', () => {
    const pond = [P(25_000, -12_000), P(45_000, -12_000), P(45_000, 12_000), P(25_000, 12_000)];
    const decks = [deck(0, P(15_000, 0), P(21_000, 0)), deck(1, P(15_000, 30_000), P(21_000, 30_000))];
    const next = s3Slice(made({ faces: [straight(15_000, 6_000), pond], decks }));
    expect(next.report.river?.gates?.bridge).toBe('bridge:1');
    landAndBridge(next);
    expect(s3Slice(made({ decks })).report.river?.gates?.bridge).toBe('bridge:0');
    // The one deck 700 m up the river.
    const none = s3Slice(made({ decks: [deck(0, P(15_000, 90_000), P(21_000, 90_000))] }));
    expect(none.report.river?.gates).toMatchObject({ nLand: 6, n: 5, bridge: 'none' });
    expect(none.gates.map((g) => g.ordinal)).toEqual([0, 1, 2, 3, 4]);
    landAndBridge(none);
  });

  it('no land pick within 100 m of the river\'s line where another place is left; in a town all of whose edge lies so near they are made there', () => {
    const s = s3Slice(made());
    const room = s.pickSet.field.lattice.room as Float64Array;
    const all = pickCandidates(s.pickSet);
    const clear = pickCandidates(s.pickSet, 10_000);
    expect(clear.length).toBeLessThan(all.length);
    expect(clear).toEqual(all.filter((v) => room[v] >= 10_000));
    const front = new Set(frontOf(s.pickSet.field.lattice, s.pickSet));
    expect(front.size).toBeGreaterThan(15);
    for (const v of all) if (front.has(v)) expect(s.pickSet.contourEdges.some(([a, b]) => a === v && room[b] > 0)).toBe(true);
    // A town of two hectares between two rivers 170 m apart: nowhere 100 m of room.
    const tiny = s3Slice(made({ ha: 2, faces: [straight(8_000, 6_000), straight(-15_000, 6_000)], decks: [] }), { requestedN: 3 });
    expect(tiny.bank?.rivers).toHaveLength(2);
    const rooms = pickCandidates(tiny.pickSet).map((v) => (tiny.pickSet.field.lattice.room as Float64Array)[v]);
    expect(Math.max(...rooms)).toBeLessThan(10_000);
    expect(pickCandidates(tiny.pickSet, 10_000)).toEqual(pickCandidates(tiny.pickSet));
    expect(tiny.picks.length).toBeGreaterThan(1);
  });

  it('the picks count from the bridge\'s and draw what they draw without it', () => {
    const s = s3Slice(made());
    const drawn = (n: number, node?: number): { picks: ReturnType<typeof gatePicks>; numbers: number[] } => {
      const numbers: number[] = [];
      const stream = flatFixture(5, { frameAreaHa: 900, walledHa: 100 }).stream(CONCERNS['gate.pick']);
      const seen = { ...stream, float01: () => (numbers.push(stream.float01()), numbers[numbers.length - 1]) };
      return { picks: gatePicks(s.pickSet, n, seen as typeof stream, { cornerCm: 10_000, ...(node === undefined ? {} : { made: [node] }) }), numbers };
    };
    const [alone, beside] = [drawn(4), drawn(4, s.picks[0].node)];
    expect(alone.numbers).toHaveLength(4 * 360);
    expect(beside.numbers).toEqual(alone.numbers);
    // Those of the slice, one ordinal on.
    expect(s.picks.slice(1).map((p) => [p.ordinal - 1, p.node, p.ranked])).toEqual(beside.picks.map((p) => [p.ordinal, p.node, p.ranked]));
    // The first drawn one stands across the town from the bridge.
    const bearing = (v: number): number => Math.atan2(s.lattice.points[v].x, s.lattice.points[v].y);
    expect(Math.abs(Math.abs(bearing(s.picks[0].node) - bearing(s.picks[1].node)) - Math.PI)).toBeLessThan(0.5);
  });

  it('the nodes about a deck that no approach may pass are kept off from the start: two towns whose first wall stands far from the river have their bridge so', () => {
    for (const seed of [6, 9]) {
      const s = s3Slice(made({ seed, x: 60_000, ha: 220, growth: 2.5, decks: [-30_000, 0, 30_000].map((y, i) => deck(i, P(60_000, y), P(66_000, y))) }));
      expect(s.report.river?.gates?.bridge).not.toBe('none');
      landAndBridge(s);
    }
  });

  it('with picks given no bridge is asked for', () => {
    const s = s3Slice(made());
    const given = s3Slice(made(), { picks: s.picks.slice(1) });
    expect(given.report.river?.gates?.bridge).toBe('none');
    expect(given.gates.map((g) => g.ordinal)).toEqual([1, 2, 3, 4]);
  });

  it('river CITY 190 with a limit of 15, its first wall far from the river: gate 0 leads over the bridge the last wall comes to', { timeout: 120_000 }, () => {
    const { slice } = derived(RIVER_BLUEPRINT, 190, { site: (site) => ({ ...site, land: { ...site.land, riverLimitM: 15 } }) });
    const s = slice as S3Slice;
    const bank = s.bank as Bank;
    expect(s.site.land.regimes).toHaveLength(3);
    expect(toBank(bank, s.gates[0].at)).toBeGreaterThan(15_000);
    expect(s.report.river?.gates?.bridge).toBe('bridge:19');
    landAndBridge(s);
    // Its road comes to the river at the front of all the walled land, 30 m from the bank.
    const l = unlaid(s);
    const { front, view } = lastFront(s.site, l, bank);
    const road = (s.routes.find((r) => r.ordinal === 0) as S3Slice['routes'][number]).nodes;
    expect(road.some((v) => front.includes(v))).toBe(true);
    // The pick stands where it leaves the first stage's contour.
    const at = road.indexOf(s.picks[0].node);
    expect(at).toBe(s.routes[0].pickAt);
    expect([s.pickSet.selected[road[at]], ...road.slice(at + 1).map((v) => s.pickSet.selected[v]).filter((v) => v === 1)]).toEqual([1]);
    expect(road.filter((v) => bank.own[v] === 1 && (view.room as Float64Array)[v] <= 0).length).toBeLessThanOrEqual(3);
  });

  it('river CITY 151: a deck whose dry node on the far bank lies round a corner of the shore is no bridge for the gate, for S4 would give the road up as wet', { timeout: 120_000 }, () => {
    const { bugs, slice, s4 } = derived(RIVER_BLUEPRINT, 151, { s4: true });
    expect(bugs).toEqual([]);
    expect(slice?.report.river?.rivers[0].role).toBe('wide');
    expect(s4?.report.unserved).toEqual([]);
    expect(s4?.routes).toHaveLength(2 * (slice?.gates.length ?? 0));
  });

  it('river CITY 25 at 60 m and 20 at 45 m with their centres near the bank: one gate on the quay, the bridge\'s, and S4 lays the road over it', { timeout: 120_000 }, () => {
    for (const [seed, width, centre, bridge] of [[25, 60, P(-137_803, 48_842), 'bridge:16'], [20, 45, P(88_411, -21_905), 'bridge:21']] as const) {
      const { bugs, slice, s4 } = derived(RIVER_BLUEPRINT, seed, { tables: riverOf(width), site: (site) => ({ ...site, centre }), s4: true });
      expect(bugs).toEqual([]);
      const s = slice as S3Slice;
      expect(s.report.river?.gates?.bridge).toBe(bridge);
      landAndBridge(s);
      const front = s.levelSet.contour.filter((_, i) => (s.levelSet.field.lattice.room as Float64Array)[s.levelSet.contourEdges[i][1]] <= 0);
      // The picks keep 100 m; a gate stands where its road leaves the stage, up to 10 m nearer here, once the wall's course has slid it.
      for (const g of s.gates.slice(1)) expect(Math.min(...front.map((p) => Math.hypot(p.x - g.at.x, p.y - g.at.y)))).toBeGreaterThan(9_000);
      expect(s4?.report.unserved).toEqual([]);
      expect(s4?.bridges.find((b) => b.id === bridge)?.state).toBe('built');
      const out = s4?.routes.find((r) => r.part === 'outward' && r.order === 0);
      expect(out?.spans.map((x) => x.bridge)).toContain(bridge);
    }
  });
});

describe("the wall's course is told of the rivers that bound the town (LINE 6)", () => {
  it('15 m from the bank for the last wall and for one whose line the next shares; 180 m where town stands between them', () => {
    const asked = (s: S3Slice): number[] | undefined => {
      const input = courseInputOf(s, { plat: () => ({}) } as never, { layer: 'ground', part: 0 } as never, { bodies: [], bridges: [] });
      return input.apart?.map((a) => (expect(a.ring).toBe(s.bank?.rivers[0].ring), a.cm));
    };
    expect(asked(s3Slice(made()))).toEqual([1_500]);
    expect(asked(s3Slice(made({ growth: 2.5, ha: 220, x: 26_000 })))).toEqual([1_500]);
    expect(asked(s3Slice(made({ growth: 2.5, ha: 220, x: 26_000, between: true })))).toEqual([18_000]);
    expect(asked(s3Slice(made({ limit: 70 })))).toBeUndefined();
  });
});
