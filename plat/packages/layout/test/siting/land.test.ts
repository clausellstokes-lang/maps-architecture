// The land's grain and quality in an edge's cost (§4.3 *Lattice and costs*; C-0604; src/siting/land.ts; M0-c-01): the furlongs, their
// directions and the ground against this file's own reading of the rule, what the draw hangs on, and what the land does to a town.
import { CONCERNS, createRng, dijkstraTree, STAGES, type ConcernId, type Stream } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { buildLattice, edgeCost, fieldSources, flatFixture, gatePicks, levelSet, plazaTree, roadSet, s3Slice, siteCosts, stageThreshold, type S3Slice, type Site } from '../../src/index.js';
import type { XY } from '../../src/siting/geom.js';
import { landOf } from '../../src/siting/land.js';
import { leastCourse } from '../../src/siting/wide.js';
import { digestOf, EVEN, P, smallSite, tablesWith, unlaid } from './support.js';

type Land = NonNullable<ReturnType<typeof landOf>>;
const landAt = (site: Site): Land => landOf(site) as Land;

/** A stream that counts its uniforms, or gives `always`. */
function watched(site: Site, always?: number): { site: Site; opened: ConcernId[]; drawn: () => number } {
  const opened: ConcernId[] = [];
  let n = 0;
  const stream = (concern: ConcernId, attempt = 0): Stream => {
    opened.push(concern);
    const s = site.stream(concern, attempt);
    if (concern !== CONCERNS['site.land']) return s;
    return new Proxy(s, {
      get: (t, key): unknown => {
        if (key !== 'float01') return Reflect.get(t, key);
        return (): number => {
          n += 1;
          const u = t.float01();
          return always ?? u;
        };
      },
    });
  };
  return { site: { ...site, stream }, opened, drawn: () => n };
}

/** The site's tables with cells of ways.json's `graph` row at values the loader would refuse too. */
function graphCells(site: Site, cells: Readonly<Record<string, number>>): Site {
  const base = site.tables.table('ways');
  const ways = Object.assign(Object.create(base) as typeof base, { num: (row: string, cell: string) => (row === 'graph' && cells[cell] !== undefined ? cells[cell] : base.num(row, cell)) });
  return { ...site, tables: Object.assign(Object.create(site.tables) as Site['tables'], { table: (id: string) => (id === 'ways' ? ways : site.tables.table(id as never)) }) };
}

// ---- the rule read a second time: every furlong tried, the numbers in one list ------------------------------------------------

const [FURLONG, TURN, VARY] = [25_000, 360_000, 150_000];
/** An edge's factor by this file's own reading, from the stream's numbers in the order the rule names. */
function oracle(site: Site, grain = 1, vary = 0.3): (a: XY, b: XY) => number {
  const s = createRng().stream(site.townKey, STAGES.S3, CONCERNS['site.land'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
  const [xs, ys] = [site.frameRing.map((p) => p.x), site.frameRing.map((p) => p.y)];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const range = (lo: number, hi: number): number[] => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
  const [is, js] = [range(Math.floor(x0 / FURLONG) - 1, Math.floor(x1 / FURLONG) + 1), range(Math.floor(y0 / FURLONG) - 1, Math.floor(y1 / FURLONG) + 1)];
  const furlongs = js.flatMap((j) => is.map((i) => ({ x: (i + 0.15 + 0.7 * s.float01()) * FURLONG, y: (j + 0.15 + 0.7 * s.float01()) * FURLONG, u: 2 * s.float01() - 1 })));
  const noise = (size: number, lo: XY, hi: XY): ((x: number, y: number) => number) => {
    const at = new Map<string, number>();
    for (const j of range(Math.floor(lo.y / size), Math.floor(hi.y / size) + 1)) for (const i of range(Math.floor(lo.x / size), Math.floor(hi.x / size) + 1)) at.set(`${String(i)} ${String(j)}`, 2 * s.float01() - 1);
    const q = (t: number): number => 6 * t ** 5 - 15 * t ** 4 + 10 * t ** 3;
    return (x, y) => {
      const [i, j] = [Math.floor(x / size), Math.floor(y / size)];
      const [a, b] = [q(x / size - i), q(y / size - j)];
      const v = (di: number, dj: number): number => at.get(`${String(i + di)} ${String(j + dj)}`) as number;
      return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
    };
  };
  const n = noise(TURN, { x: is[0] * FURLONG, y: js[0] * FURLONG }, { x: (is[is.length - 1] + 1) * FURLONG, y: (js[js.length - 1] + 1) * FURLONG });
  const m = noise(VARY, { x: x0 - FURLONG + 40_000, y: y0 - FURLONG + 40_000 }, { x: x1 + FURLONG + 40_000, y: y1 + FURLONG + 40_000 });
  const angles = furlongs.map((f) => Math.PI * (1.6 * n(f.x, f.y) + 0.12 * f.u));
  return (a, b) => {
    const [mx, my] = [(a.x + b.x) / 2, (a.y + b.y) / 2];
    let k = 0;
    furlongs.forEach((f, i) => {
      if (Math.hypot(f.x - mx, f.y - my) < Math.hypot(furlongs[k].x - mx, furlongs[k].y - my)) k = i;
    });
    return (1 + grain * Math.sin(Math.atan2(b.y - a.y, b.x - a.x) - angles[k]) ** 2) * Math.exp(2 * vary * m(mx + 40_000, my + 40_000));
  };
}

describe("the land's factor (C-0604)", () => {
  it("every edge of the lattice costs `edgeCost` times it, and so does every long step, by a second reading of the rule", { timeout: 60_000 }, () => {
    for (const site of [smallSite(1), smallSite(9, { frameAreaHa: 100 }), flatFixture(4, { frameAreaHa: 900 })]) {
      const costs = siteCosts(site);
      const L = buildLattice(site, costs);
      const own = oracle(site);
      let least = Infinity;
      for (let u = 0; u < L.points.length; u += 7) {
        for (let d = 0; d < 6; d += 1) {
          for (const [v, w] of [
            [L.adjacency[6 * u + d], L.graph.weights[L.slot[6 * u + d]]],
            [L.long?.to[6 * u + d] ?? -1, L.long?.weight[6 * u + d] ?? NaN],
          ]) {
            if (v === -1) continue;
            const [a, b] = [L.points[u], L.points[v]];
            const want = edgeCost(costs, a, b, 0, 0, L.spacingCm) * own(a, b);
            expect(Math.abs(w / want - 1)).toBeLessThan(1e-9);
          }
        }
      }
      for (let e = 0; e < L.length.length; e += 1) least = Math.min(least, L.graph.weights[e] / L.length[e]);
      expect(L.minCostPerCm).toBe(least);
    }
  });

  it("an edge along its furlong's direction costs its length times the ground, one across it twice that, one at 45 degrees half as much again", () => {
    const land = landAt(smallSite(3));
    const { x, y, cos, sin } = land.furlongs;
    for (let f = 0; f < x.length; f += 5) {
      if (Math.max(Math.abs(x[f]), Math.abs(y[f])) > 95_000) continue;
      const at = (dx: number, dy: number): number => land.factor({ x: x[f] - dx, y: y[f] - dy }, { x: x[f] + dx, y: y[f] + dy });
      const ground = land.ground(x[f], y[f]);
      expect(at(1000 * cos[f], 1000 * sin[f])).toBeCloseTo(ground, 9);
      expect(at(-1000 * sin[f], 1000 * cos[f])).toBeCloseTo(2 * ground, 9);
      expect(at(1000 * (cos[f] - sin[f]), 1000 * (cos[f] + sin[f]))).toBeCloseTo(1.5 * ground, 9);
      expect(ground).toBeGreaterThan(Math.exp(-0.6));
      expect(ground).toBeLessThan(Math.exp(0.6));
    }
  });

  it('T, the pick contour and the threshold read the same weights as the routes', () => {
    const s = s3Slice(smallSite(5));
    const L = unlaid(s);
    const own = oracle(s.site);
    const road = roadSet(L, s.solvedRoutes);
    const weights = L.graph.weights.map((w, e) => w / (road[e] === 1 ? s.field.a : 1));
    for (let u = 0; u < L.graph.n; u += 1) {
      for (let e = L.graph.offsets[u]; e < L.graph.offsets[u + 1]; e += 1) {
        const v = L.graph.targets[e];
        if (weights[e] < Infinity) expect(Math.abs((weights[e] * (road[e] === 1 ? s.field.a : 1)) / (L.length[e] * own(L.points[u], L.points[v])) - 1)).toBeLessThan(1e-9);
      }
    }
    const T = dijkstraTree({ ...L.graph, weights }, fieldSources(L)).dist;
    T.forEach((t, i) => {
      if (t < Infinity) expect(Math.abs(s.field.T[i] - t)).toBeLessThan(1e-6 * (1 + t));
    });
    expect(s.pickSet.field.T).toEqual(dijkstraTree(L.graph, fieldSources(L)).dist);
    expect(plazaTree(L).dist.some((d, i) => d !== T[i] && d < Infinity)).toBe(true);
  });
});

describe('what the draw hangs on (C-0604)', () => {
  it("one stream, 'site.land', opened once: three uniforms a furlong, then one a corner of each noise, by the frame alone", () => {
    for (const [opts, count] of [
      // 2 km square: eleven furlongs each way, three corners of the turning each way and four of the ground, read 400 m aside.
      [{}, 3 * 11 * 11 + 9 + 16],
      [{ walledHa: 60 }, 3 * 11 * 11 + 9 + 16],
      [{ frameAreaHa: 2_500, walledHa: 220 }, 3 * 23 * 23 + 9 + 36],
    ] as const) {
      const w = watched(smallSite(3, opts));
      s3Slice(w.site);
      expect(w.opened.filter((c) => c === CONCERNS['site.land'])).toHaveLength(1);
      expect(w.drawn()).toBe(count);
    }
  });

  it('one more town stage, one more pick or another walled area leaves the land as it is', () => {
    const values = (site: Site): number[] => {
      const { furlongs, ground } = landAt(site);
      return [...furlongs.x, ...furlongs.y, ...furlongs.cos, ...furlongs.sin, ...[-90_000, -20_000, 0, 35_000, 88_000].flatMap((x) => [ground(x, -x / 2), ground(x / 3, x)])];
    };
    const land = values(smallSite(6));
    expect(values(smallSite(6, { rings: { walls: 1 } }))).toEqual(land);
    expect(values(smallSite(6, { rings: { walls: 2, growth: 3 }, walledHa: 44 }))).toEqual(land);
    expect(values(smallSite(7))).not.toEqual(land);
    // A pick more: the lattice the slice was laid on is the same to the last weight.
    const [five, six] = [5, 6].map((requestedN) => unlaid(s3Slice(smallSite(6), { requestedN })).graph.weights);
    expect(six).toEqual(five);
  });

  it('the draw is the frame\'s: the same seed on a frame twice as wide is another land', () => {
    const [a, b] = [landAt(smallSite(6)), landAt(smallSite(6, { frameAreaHa: 1_600 }))];
    expect(a.ground(0, 0)).not.toBe(b.ground(0, 0));
    expect(a.factor(P(0, 0), P(2_500, 0))).not.toBe(b.factor(P(0, 0), P(2_500, 0)));
  });

  it('one strength at 0 leaves the other\'s numbers as they are', () => {
    const site = smallSite(6);
    const [both, grain, ground] = [site, graphCells(site, { groundVary: 0 }), graphCells(site, { grainAcross: 0 })].map(landAt);
    const [a, b] = [P(12_000, 7_000), P(13_500, 9_000)];
    expect(grain.factor(a, b) * ground.factor(a, b)).toBeCloseTo(both.factor(a, b), 12);
    expect(grain.ground(500, 500)).toBe(1);
    expect(ground.factor(a, b)).toBe(both.ground(12_750, 8_000));
  });

  it('both strengths 0: no stream is opened, every edge costs `edgeCost` alone, and the slice is that of the sources without the land', () => {
    const w = watched(smallSite(3, { tables: EVEN }));
    expect(landOf(w.site)).toBeNull();
    const s = s3Slice(w.site);
    expect(w.opened).not.toContain(CONCERNS['site.land']);
    const L = unlaid(s);
    for (let u = 0; u < L.graph.n; u += 1) for (let e = L.graph.offsets[u]; e < L.graph.offsets[u + 1]; e += 1) if (L.graph.weights[e] < Infinity) expect(L.graph.weights[e]).toBe(edgeCost(L.costs, L.points[u], L.points[L.graph.targets[e]], 0, 0, L.spacingCm));
    // Recorded with the land's factor in `buildLattice` taken out, on the towns with the walls their key draws (Q293; ledger row L-1202).
    expect(digestOf(s)).toBe('8bb502c8035f66f6');
    expect(digestOf(s3Slice(flatFixture(2, { tables: EVEN })))).toBe('b40fc33643fd449e');
  });
});

describe('the grain is no stronger than 1 (C-0604)', () => {
  it('on ground of one furlong direction a course straight across the grain stays straight, within 1 m over 1 km; at 1.5 it is a zigzag', () => {
    // Every uniform a half: each furlong's direction is due east and the ground's quality 1 everywhere. No jitter.
    const site = watched(smallSite(2, { tables: tablesWith({ 'lattice/route/jitterM': 0 }) }), 0.5).site;
    const offLine = (grainAcross: number): number => {
      const L = buildLattice(graphCells(site, { grainAcross }), siteCosts(site));
      const at = (x: number, y: number): number => L.points.reduce((best, p, i) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(L.points[best].x - x, L.points[best].y - y) ? i : best), 0);
      const [from, to] = [at(0, -52_000), at(0, 52_000)];
      expect(L.points[from].x).toBe(L.points[to].x);
      expect(L.points[to].y - L.points[from].y).toBeGreaterThan(100_000);
      const course = leastCourse(L, [from], [to], () => 0);
      const middles = new Set(course?.middles);
      return Math.max(...(course?.nodes ?? []).filter((v) => !middles.has(v)).map((v) => Math.abs(L.points[v].x - L.points[from].x)));
    };
    expect(offLine(1)).toBeLessThan(100);
    expect(offLine(1.5)).toBeGreaterThan(2_000);
  });
});

describe('what the land does to a town (C-0604)', () => {
  const towns = new Map<number, S3Slice>();
  const drawn = (seed: number): S3Slice => {
    const s = towns.get(seed) ?? s3Slice(flatFixture(seed, { rings: 'drawn' }));
    towns.set(seed, s);
    return s;
  };
  const bearing = (p: XY): number => ((Math.atan2(p.x, p.y) * 180) / Math.PI + 360) % 360;

  it('flat CITY 1 to 30, the rings drawn: at most 6 of the 170 outer roads end more than 20 degrees off their gate, no side of a first wall stands bare', { timeout: 300_000 }, () => {
    let roads = 0;
    let astray = 0;
    const bare: number[] = [];
    for (let seed = 1; seed <= 30; seed += 1) {
      const s = drawn(seed);
      for (const g of s.gates) {
        const r = s.routes.find((q) => q.ordinal === g.ordinal);
        const end = s.lattice.points[r?.nodes[r.nodes.length - 1] ?? -1];
        const turn = Math.abs(bearing({ x: end.x - g.at.x, y: end.y - g.at.y }) - bearing(g.at));
        roads += 1;
        if (Math.min(turn, 360 - turn) > 20) astray += 1;
      }
      const at = s.gates.map((g) => bearing(g.at)).sort((a, b) => a - b);
      if (Math.max(...at.map((b, i) => (i + 1 < at.length ? at[i + 1] : at[0] + 360) - b)) > 120) bare.push(seed);
    }
    expect(roads).toBe(170);
    expect(astray).toBeLessThanOrEqual(6);
    // One town has a sector of 183 degrees without a gate: its second pick, 302 m east of the plaza on dear ground, finds its own
    // radius 2.6 times as dear a metre as the way out to the west (S15's law: 2.5). In every other the widest is 110.
    expect(bare).toEqual([3]);
  });

  it('flat CITY 1 to 20: the median length over width of the edge of all the walled land is at least 1.2', { timeout: 300_000 }, () => {
    // The first wall is S3's; the last one is read here as a later stage's edge is made: the field at the whole walled land, the
    // first stage held, rounded.
    const last = (s: S3Slice): readonly XY[] => {
      if (s.site.land.stagesHa.length === 2) return s.levelSet.outline;
      const t = stageThreshold(s.field, s.site.land.walledHa * 1e8).t;
      return levelSet(s.field, t, { keepClear: [s.plaza.ring], round: { reachCm: 15_000, first: false, keep: s.levelSet.selected } }).outline;
    };
    const ratio = (ring: readonly XY[]): number => {
      let best = { area: Infinity, ratio: 0 };
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const l = Math.hypot(b.x - a.x, b.y - a.y);
        const [c, s] = [(b.x - a.x) / l, (b.y - a.y) / l];
        const [u, v] = [ring.map((p) => p.x * c + p.y * s), ring.map((p) => p.y * c - p.x * s)];
        const [w, h] = [Math.max(...u) - Math.min(...u), Math.max(...v) - Math.min(...v)];
        if (w * h < best.area) best = { area: w * h, ratio: Math.max(w, h) / Math.min(w, h) };
      });
      return best.ratio;
    };
    const ratios = Array.from({ length: 20 }, (_, k) => ratio(last(drawn(k + 1)))).sort((a, b) => a - b);
    expect((ratios[9] + ratios[10]) / 2).toBeGreaterThanOrEqual(1.2);
  });

  it('the picks keep their own stream: their draws are those of a town without the land', () => {
    const [a, b] = [smallSite(8), smallSite(8, { tables: EVEN })].map((site) => s3Slice(site));
    const picks = (s: S3Slice): number[] => gatePicks(b.pickSet, 4, s.site.stream(CONCERNS['gate.pick'])).map((p) => p.node);
    expect(picks(a)).toEqual(picks(b));
    expect(unlaid(a).points).toEqual(unlaid(b).points);
  });
});
