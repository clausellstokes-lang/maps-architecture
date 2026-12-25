// S5b's count and picks (§4.4 S5b; C-0244): N_k by the gate law on the land inside the stage's enceinte (walled) or one
// per mainRoadSpacingM of boundary (unwalled); N_k − c spawned destinations (none when N_k ≤ c), each a contour vertex
// of the boundary, by sequential nested picks — largest angular gaps first, a jitter by the candidate's whole degree of
// bearing — with the masks and the open-edge filter honoured. The numbers come in one block of 32 × 360 whatever is asked
// (M0-c-04 S9), so no candidate and no crossing more or less moves another pick's or the next stage's. Without a floor a
// smaller count is a prefix of a larger one; half the even spacing, the floor, hangs on the count, and with it that is no
// promise. On slices only.
import { describe, expect, it } from 'vitest';
import type { Stream } from '@plat/kernel';
import { flatFixture, s3Slice, type S3Slice } from '../../../src/index.js';
import { HA_CM2, stageBoundary, type StageBoundary } from '../../../src/growth/boundary.js';
import { mainRoadCount, mainRoadStream, spawnPrimaries, stageWalled, type MainRoadPick } from '../../../src/growth/mainRoads.js';

let cached: { s: S3Slice; b2: StageBoundary; b3: StageBoundary } | null = null;
function city(): { s: S3Slice; b2: StageBoundary; b3: StageBoundary } {
  if (cached === null) {
    const s = s3Slice(flatFixture(1));
    const b2 = stageBoundary(s.field, 2, s.site.land, { enclosure: s.levelSet.selected });
    const b3 = stageBoundary(s.field, 3, s.site.land, { enclosure: b2.set.selected });
    cached = { s, b2, b3 };
  }
  return cached;
}

/** The angular gap (cdeg) between two bearings, written here. */
function gap(a: number, b: number): number {
  const d = Math.abs(a - b) % 36_000;
  return d > 18_000 ? 36_000 - d : d;
}

function bearing(dx: number, dy: number): number {
  return ((Math.round((Math.atan2(dx, dy) * 18_000) / Math.PI) % 36_000) + 36_000) % 36_000;
}

/** The candidate edges counted here: the contour's crossed edges whose inside node is interior dry land, once each. */
function candidates(b: StageBoundary, centre: { x: number; y: number }, mask?: Uint8Array): { u: number; v: number; at: { x: number; y: number } }[] {
  const L = b.set.field.lattice;
  const seen = new Set<string>();
  const out: { u: number; v: number; at: { x: number; y: number } }[] = [];
  b.set.contourEdges.forEach(([u, v], i) => {
    if (L.interior[u] !== 1 || L.water[u] !== 0 || (mask !== undefined && mask[u] !== 1)) return;
    // Within 35° of the outward radial direction.
    const e = { x: L.points[v].x - L.points[u].x, y: L.points[v].y - L.points[u].y };
    const r = { x: b.set.contour[i].x - centre.x, y: b.set.contour[i].y - centre.y };
    if (e.x * r.x + e.y * r.y < Math.cos((35 * Math.PI) / 180) * Math.hypot(e.x, e.y) * Math.hypot(r.x, r.y)) return;
    const key = `${String(u)},${String(v)}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ u, v, at: b.set.contour[i] });
  });
  return out;
}

const SEVEN = [0, 5_143, 10_286, 15_429, 20_571, 25_714, 30_857].map((b) => ({ bearingCdeg: b }));

describe('mainRoadCount', () => {
  it('walled: the land law on the land inside the enceinte; unwalled: one per 450 m of boundary at CITY', { timeout: 60_000 }, () => {
    const { s, b2, b3 } = city();
    expect([1, 2, 3].map((k) => stageWalled(s.site, k))).toEqual([true, true, false]);
    const c2 = mainRoadCount(s.site, 2, b2);
    expect(c2).toEqual({ n: Math.round(1 + 0.47 * Math.sqrt(b2.landCm2 / HA_CM2)), measure: b2.landCm2, walled: true, rule: 'gateLaw' });
    expect(c2.n).toBe(8);
    const o = b3.set.outline;
    let per = 0;
    for (let i = 0; i < o.length; i += 1) per += Math.hypot(o[(i + 1) % o.length].x - o[i].x, o[(i + 1) % o.length].y - o[i].y);
    const c3 = mainRoadCount(s.site, 3, b3);
    expect(c3).toEqual({ n: Math.round(per / 45_000), measure: per, walled: false, rule: 'spacing' });
    expect(c3.n).toBeGreaterThan(8);
  });
});

describe('spawnPrimaries', () => {
  it('N_k − c picks, none when N_k ≤ c; refuses a count that is no whole number', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    expect(spawnPrimaries(b2, 7, SEVEN, mainRoadStream(s))).toEqual([]);
    expect(spawnPrimaries(b2, 5, SEVEN, mainRoadStream(s))).toEqual([]);
    expect(spawnPrimaries(b2, 8, SEVEN, mainRoadStream(s)).length).toBe(1);
    expect(spawnPrimaries(b2, 11, SEVEN, mainRoadStream(s)).length).toBe(4);
    expect(spawnPrimaries(b2, 3, [], mainRoadStream(s)).length).toBe(3);
    expect(() => spawnPrimaries(b2, -1, SEVEN, mainRoadStream(s))).toThrow(RangeError);
    expect(() => spawnPrimaries(b2, 2.5, SEVEN, mainRoadStream(s))).toThrow(RangeError);
  });

  it('each pick a contour vertex on its crossed edge, its bearing radial from the nucleus, itself first among the alternatives', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const picks = spawnPrimaries(b2, 12, SEVEN, mainRoadStream(s), { centre: s.site.centre });
    expect(picks.length).toBe(5);
    const sel = b2.set.selected;
    picks.forEach((p, i) => {
      expect(p.ordinal).toBe(i);
      const at = b2.set.contour.findIndex((q, j) => q.x === p.at.x && q.y === p.at.y && b2.set.contourEdges[j][0] === p.edge[0] && b2.set.contourEdges[j][1] === p.edge[1]);
      expect(at).toBeGreaterThanOrEqual(0);
      expect(sel[p.edge[0]]).toBe(1);
      expect(sel[p.edge[1]]).toBe(0);
      expect(p.bearingCdeg).toBe(bearing(p.at.x - s.site.centre.x, p.at.y - s.site.centre.y));
      expect(p.ranked[0]).toBe(p.edge[0]);
      expect(p.outside).toBe(false);
      expect(p.alternatives[0]).toEqual({ at: p.at, edge: p.edge, bearingCdeg: p.bearingCdeg, outside: false });
      // The whole ranked list: every candidate but those the earlier picks took, each once.
      expect(p.alternatives.length).toBe(candidates(b2, s.site.centre).length - i);
      expect(new Set(p.alternatives.map((a) => a.edge.join())).size).toBe(p.alternatives.length);
      expect(p.ranked).toEqual(p.alternatives.slice(0, 4).map((a) => a.edge[0]));
      // Every candidate leaves along an edge within 35° of radial.
      for (const a of p.alternatives) {
        const L = s.lattice;
        const e = { x: L.points[a.edge[1]].x - L.points[a.edge[0]].x, y: L.points[a.edge[1]].y - L.points[a.edge[0]].y };
        const r = { x: a.at.x - s.site.centre.x, y: a.at.y - s.site.centre.y };
        expect(e.x * r.x + e.y * r.y).toBeGreaterThanOrEqual(Math.cos((35 * Math.PI) / 180) * Math.hypot(e.x, e.y) * Math.hypot(r.x, r.y) - 1e-6);
      }
    });
  });

  it('largest angular gaps first: each pick\'s gap within the jitter of the best candidate\'s', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const cands = candidates(b2, s.site.centre).map((c) => bearing(c.at.x - s.site.centre.x, c.at.y - s.site.centre.y));
    const picks = spawnPrimaries(b2, 12, SEVEN, mainRoadStream(s), { centre: s.site.centre });
    const taken = SEVEN.map((c) => c.bearingCdeg);
    for (const p of picks) {
      const minGap = (b: number): number => Math.min(...taken.map((t) => gap(b, t)));
      const best = Math.max(...cands.map(minGap));
      const mine = minGap(p.bearingCdeg);
      // Flat ground: score = gap ÷ 18 000 + 0.05 · u; the jitter is worth at most 900 cdeg of gap.
      expect(mine).toBeGreaterThanOrEqual(best - 900);
      expect(best - mine).toBeLessThanOrEqual(900);
      taken.push(p.bearingCdeg);
    }
    // With no crossing the first pick's gap is 1 for every candidate: the jitter alone decides, any candidate may win.
    const lone = spawnPrimaries(b2, 2, [], mainRoadStream(s), { centre: s.site.centre });
    expect(gap(lone[0].bearingCdeg, lone[1].bearingCdeg)).toBeGreaterThanOrEqual(18_000 - 900);
  });

  /** What a stream gives after `n` numbers. */
  const after = (s: S3Slice, n: number): number => {
    const fresh = mainRoadStream(s);
    for (let i = 0; i < n; i += 1) fresh.float01();
    return fresh.float01();
  };
  const places = (picks: readonly MainRoadPick[]): unknown[] => picks.map((p) => [p.at, p.edge]);

  it('nested without a floor: a smaller count is a prefix of a larger one; one block of draws whatever is asked', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const few = spawnPrimaries(b2, 9, SEVEN, mainRoadStream(s), { centre: s.site.centre });
    const many = spawnPrimaries(b2, 13, SEVEN, mainRoadStream(s), { centre: s.site.centre });
    expect(places(many.slice(0, few.length))).toEqual(places(few));
    // The stream's draws: 32 picks of 360 numbers, asked for none, for three or for 32; a 33rd pick draws its own.
    for (const [n, picks] of [[0, 0], [5, 0], [7, 0], [10, 3], [39, 32], [40, 33], [42, 35]]) {
      const used: Stream = mainRoadStream(s);
      expect(spawnPrimaries(b2, n, SEVEN, used, { centre: s.site.centre }).length).toBe(picks);
      expect(used.float01(), `N_k ${String(n)}`).toBe(after(s, 360 * Math.max(32, picks)));
    }
    // Deterministic: the same stream gives the same picks.
    expect(spawnPrimaries(b2, 10, SEVEN, mainRoadStream(s), { centre: s.site.centre })).toEqual(spawnPrimaries(b2, 10, SEVEN, mainRoadStream(s), { centre: s.site.centre }));
  });

  it("one crossing more on stage 2 leaves stage 3's picks alone, and one pick more or less stage 3's numbers", { timeout: 60_000 }, () => {
    const { s, b2, b3 } = city();
    const third = (n2: number, crossings: typeof SEVEN): unknown[] => {
      const stream = mainRoadStream(s);
      spawnPrimaries(b2, n2, crossings, stream, { centre: s.site.centre });
      return places(spawnPrimaries(b3, 14, SEVEN, stream, { centre: s.site.centre }));
    };
    const as = third(8, SEVEN);
    expect(as.length).toBe(7);
    expect(third(8, [...SEVEN, { bearingCdeg: 2_600 }])).toEqual(as);
    expect(third(8, SEVEN.slice(0, 4))).toEqual(as);
    expect(third(12, SEVEN)).toEqual(as);
  });

  it('a candidate that can never win changes no pick, wherever it stands in the list', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const picks = (barred: ReadonlySet<string>): MainRoadPick[] => spawnPrimaries(b2, 12, SEVEN, mainRoadStream(s), { centre: s.site.centre, edgeOpen: (u, v) => !barred.has(`${String(u)},${String(v)}`) });
    const all = picks(new Set());
    const key = (a: { edge: readonly [number, number] }): string => `${String(a.edge[0])},${String(a.edge[1])}`;
    // Those in the worse half of every pick's list: struck out one in three, the picks stand, and the order of the others.
    const worst = all[0].alternatives.map(key).filter((k) => all.every((p) => p.alternatives.map(key).indexOf(k) > p.alternatives.length / 2));
    expect(worst.length).toBeGreaterThan(20);
    const barred = new Set(worst.filter((_k, i) => i % 3 === 0));
    const less = picks(barred);
    expect(places(less)).toEqual(places(all));
    less.forEach((p, i) => expect(p.alternatives.map(key)).toEqual(all[i].alternatives.map(key).filter((k) => !barred.has(k))));
  });

  it('the floor, half the even spacing of N_k roads: binding, nothing nearer to a crossing or a pick is picked and the rest are owed', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const c = s.site.centre;
    const L = s.lattice;
    // Candidates within 40 degrees of north alone, a crossing at 10 degrees among them.
    const north = Uint8Array.from(L.points, (p) => (gap(bearing(p.x - c.x, p.y - c.y), 0) <= 4_000 ? 1 : 0));
    const crossings = [{ bearingCdeg: 1_000 }];
    const spawn = (n: number, floor?: 'binding' | 'preferred'): MainRoadPick[] => spawnPrimaries(b2, n, crossings, mainRoadStream(s), { centre: c, mask: north, ...(floor === undefined ? {} : { floor }) });
    const at = (picks: readonly MainRoadPick[]): number[] => [...crossings, ...picks].map((x) => x.bearingCdeg);
    const least = (bs: readonly number[]): number => Math.min(...bs.flatMap((x, i) => bs.slice(0, i).map((y) => gap(x, y))));
    for (const n of [6, 9, 12]) {
      const floor = 18_000 / n;
      const bound = spawn(n, 'binding');
      expect(bound.length).toBeGreaterThan(0);
      expect(bound.length).toBeLessThan(n - 1);
      expect(least(at(bound))).toBeGreaterThanOrEqual(floor);
      // Nothing lawful was left: every candidate stands nearer than the floor to one of them.
      for (const a of candidates(b2, c, north)) expect(Math.min(...at(bound).map((x) => gap(x, bearing(a.at.x - c.x, a.at.y - c.y))))).toBeLessThan(floor);
      // The nearer candidates are in a pick's list all the same, after every other: a re-draw measures them again.
      const list = bound[0].alternatives.map((a) => gap(a.bearingCdeg, 1_000) >= floor);
      expect(list.length).toBe(candidates(b2, c, north).length);
      expect(list.lastIndexOf(true)).toBe(list.filter(Boolean).length - 1);
      expect(list).toContain(false);
      // As a preference it costs nothing: every pick owed is made, the first of them the same.
      const preferred = spawn(n, 'preferred');
      expect(preferred.length).toBe(n - 1);
      expect(places(preferred.slice(0, bound.length))).toEqual(places(bound));
    }
    // Unasked, steep ground beside the lawful places draws the picks to the crossing.
    const kept = L.slope.slice();
    try {
      for (let i = 0; i < kept.length; i += 1) if (gap(bearing(L.points[i].x - c.x, L.points[i].y - c.y), 1_000) > 1_500) L.slope[i] = 2;
      expect(gap(spawn(6)[0].bearingCdeg, 1_000)).toBeLessThan(1_600);
      for (const floor of ['binding', 'preferred'] as const) expect(gap(spawn(6, floor)[0].bearingCdeg, 1_000)).toBeGreaterThanOrEqual(3_000);
    } finally {
      L.slope.set(kept);
    }
  });

  it('a ring cut into islands: with the outside handed in, the pick falls in the widest gap, on the outside node, and says so', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const c = s.site.centre;
    const L = s.lattice;
    // The ring reached between 80 and 120 degrees alone; the crossings of four roads in that half; the widest gap in the west.
    const island = Uint8Array.from(L.points, (p) => (gap(bearing(p.x - c.x, p.y - c.y), 10_000) <= 2_000 ? 1 : 0));
    const crossings = [0, 6_000, 12_000, 18_000].map((b) => ({ bearingCdeg: b }));
    const all = new Uint8Array(L.points.length).fill(1);
    const inside = spawnPrimaries(b2, 6, crossings, mainRoadStream(s), { centre: c, mask: island, floor: 'binding' });
    for (const p of inside) expect(p.outside).toBe(false);
    expect(inside.length).toBeLessThan(2);
    const picks = spawnPrimaries(b2, 6, crossings, mainRoadStream(s), { centre: c, mask: island, floor: 'binding', outsideReach: all });
    expect(picks.length).toBe(2);
    expect(gap(picks[0].bearingCdeg, 27_000)).toBeLessThan(900);
    for (const p of picks[0].alternatives) {
      const [u, v] = p.edge;
      expect(p.outside).toBe(island[u] !== 1);
      if (p.outside) expect(p.at).toEqual(L.points[v]);
      else expect(b2.set.contour).toContainEqual(p.at);
      expect(p.bearingCdeg).toBe(bearing(p.at.x - c.x, p.at.y - c.y));
    }
    // An outside node that does not reach the frame, or that no road outside reaches, is none.
    const east = Uint8Array.from(L.points, (p) => (p.x > c.x ? 1 : 0));
    for (const o of [{ outerMask: east, outsideReach: all }, { outsideReach: east }]) {
      for (const p of spawnPrimaries(b2, 6, crossings, mainRoadStream(s), { centre: c, mask: island, ...o })) for (const a of p.alternatives) expect(east[a.edge[1]] === 1 || !a.outside).toBe(true);
    }
  });

  it('the masks and the open-edge filter: a destination\'s inside node in the mask, its outside node in the outer mask, its edge open', { timeout: 60_000 }, () => {
    const { s, b2 } = city();
    const L = s.lattice;
    const east = new Uint8Array(L.points.length);
    const north = new Uint8Array(L.points.length);
    for (let i = 0; i < L.points.length; i += 1) {
      east[i] = L.points[i].x > s.site.centre.x ? 1 : 0;
      north[i] = L.points[i].y > s.site.centre.y ? 1 : 0;
    }
    const picks = spawnPrimaries(b2, 12, SEVEN, mainRoadStream(s), { centre: s.site.centre, mask: east, outerMask: north });
    expect(picks.length).toBe(5);
    for (const p of picks) {
      expect(east[p.edge[0]]).toBe(1);
      expect(north[p.edge[1]]).toBe(1);
      for (const a of p.alternatives) {
        expect(east[a.edge[0]]).toBe(1);
        expect(north[a.edge[1]]).toBe(1);
      }
    }
    const closed = new Set(picks.map((p) => `${String(p.edge[0])},${String(p.edge[1])}`));
    const open = spawnPrimaries(b2, 12, SEVEN, mainRoadStream(s), { centre: s.site.centre, edgeOpen: (u, v) => !closed.has(`${String(u)},${String(v)}`) });
    for (const p of open) expect(closed.has(`${String(p.edge[0])},${String(p.edge[1])}`)).toBe(false);
    // No candidate left: no pick (the shortfall is the caller's to report).
    expect(spawnPrimaries(b2, 12, SEVEN, mainRoadStream(s), { mask: new Uint8Array(L.points.length) })).toEqual([]);
  });
});
