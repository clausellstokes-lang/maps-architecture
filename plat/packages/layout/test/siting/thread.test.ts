// A deck the lattice has no way over is threaded (§4.3 *Decks*; C-0076; Q371, Q377; src/siting/thread.ts `threaded`; M0-c-01 S21 LINE 4):
// the nodes nearest it are laid onto its line, so that a road can take it at any bearing; nothing else of the lattice moves.
import { describe, expect, it } from 'vitest';
import { insideRing, s3Slice, type DeckSegment, type Lattice, type S3Slice } from '../../src/index.js';
import { distToSegment, segmentMeetsRing, type XY } from '../../src/siting/geom.js';
import { threaded } from '../../src/siting/thread.js';
import { deck, made, straight, town, turned } from './riverside.js';
import { digestOf, P, unlaid } from './support.js';

/** The 72 made towns, seeds 1 to 6 by the river's bearing in steps of 30 degrees: the slice without the round, null where it had no bridge. */
const BEFORE: (string | null)[][] = [
  ['c4e240316bdae7fc', '68c29b9c662885f5', 'ed5a6e2490364dd9', null, null, null, null, null, 'caa25808c97a5129', null, '88e4e6361668bffb', 'e0650f4e642bd09d'],
  ['7c5115290070feab', '8f1926ace6275bf1', 'e7274725edb45dad', null, 'f83c7dea6130517e', '957918e7e79bd20c', 'ee4e416bff0b59bc', '808b25a5b0360ad5', 'dbb13708b5045761', null, '7a4351808865e5fa', '3fa81e99828aae2d'],
  ['11a3345d9a461107', '0daceaadd8d43079', '66f1574ab34e159d', 'e7a350ed4a595000', 'a0436f7649a05c6f', null, null, '00008b9d0e7b4d7f', null, null, '8ce586f3df7e6b96', null],
  ['c160675f91fc34ca', 'd779322718e08c27', 'a288dd63eda5aeec', '2b1022269a975b32', '814ff97dff4daa0b', null, '678487e1a914c264', '4fcf403fab2936be', 'e0b46aa9aab7b858', null, '497d81d580c916f5', null],
  ['f4e2edacf3565184', null, 'cc755b782bef7727', 'e95bc856cee2e019', 'c99bcda0c4b80110', null, '67ffee0f860a3b5b', 'ecc5a48e4df7537b', 'a7dab0801ae4d6d0', null, 'c000f1273d4bc78b', '21423bcb2ccabb58'],
  ['279bdb1b33fa6eb9', null, null, null, 'b8cd93a9d542733a', 'aa67b57aea0541c8', '6291240537bc4a9e', 'f0c8243adfebffab', null, '2617a1241a3ad4a3', '7a1a033a07afa7f5', null],
];

const twiceArea = (a: XY, b: XY, c: XY): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
/** An edge that §4.3 lets over the water: both ends within 25 m of the deck, within 30 degrees of its line. */
function alongDeck(d: DeckSegment, a: XY, b: XY): boolean {
  const [e, f] = [{ x: b.x - a.x, y: b.y - a.y }, { x: d.b.x - d.a.x, y: d.b.y - d.a.y }];
  return Math.max(distToSegment(a, d.a, d.b), distToSegment(b, d.a, d.b)) <= 2_500 && Math.abs(e.x * f.x + e.y * f.y) >= Math.cos(Math.PI / 6) * Math.hypot(e.x, e.y) * Math.hypot(f.x, f.y) - 1e-6;
}

/** Everything a threaded lattice promises beside the one it was made from; the nodes that moved, in their order along the deck. */
function holds(was: Lattice, on: Lattice, d: DeckSegment): number[] {
  const l = Math.hypot(d.b.x - d.a.x, d.b.y - d.a.y);
  const place = (p: XY): number => ((p.x - d.a.x) * (d.b.x - d.a.x) + (p.y - d.a.y) * (d.b.y - d.a.y)) / l;
  const moved = on.points.flatMap((p, v) => (p === was.points[v] ? [] : [v])).sort((u, v) => place(on.points[u]) - place(on.points[v]));
  const chain = new Set(moved);
  const faces = was.costs.water.faces;
  const wet = (a: XY, b: XY): boolean => faces.some((f) => segmentMeetsRing(f, a, b));
  for (const v of moved) {
    const p = on.points[v];
    expect(Math.abs(twiceArea(d.a, d.b, p)) / l).toBeLessThan(1);
    expect(on.water[v]).toBe(faces.some((f) => insideRing(f, p, true)) ? 1 : 0);
    if (on.graph.xy !== undefined) expect([on.graph.xy[2 * v], on.graph.xy[2 * v + 1]]).toEqual([p.x, p.y]);
    for (let k = 0; k < 6; k += 1) {
      const u = on.adjacency[6 * v + k];
      const next = on.adjacency[6 * v + ((k + 1) % 6)];
      expect(twiceArea(p, on.points[u], on.points[next])).toBeGreaterThanOrEqual(1_000_000);
      const e = on.slot[6 * v + k];
      const w = on.graph.weights[e];
      expect([on.graph.weights[on.slot[6 * u + ((k + 3) % 6)]], on.length[on.slot[6 * u + ((k + 3) % 6)]]]).toEqual([w, on.length[e]]);
      expect(on.length[e]).toBeCloseTo(Math.hypot(p.x - on.points[u].x, p.y - on.points[u].y), 6);
      if (w === Infinity) continue;
      if (wet(p, on.points[u])) expect(was.costs.water.decks.some((q) => alongDeck(q, p, on.points[u]))).toBe(true);
      // An edge open before keeps its price; one that was closed is open now over the deck alone.
      expect(was.graph.weights[e] < Infinity ? was.graph.weights[e] === w : wet(p, on.points[u])).toBe(true);
      expect(w / on.length[e]).toBeGreaterThanOrEqual(on.minCostPerCm);
    }
  }
  // The way over: from a dry node before the deck, over wet ones, to a dry one after it, every step of it open.
  if (moved.length > 0) {
    expect([on.water[moved[0]], on.water[moved[moved.length - 1]]]).toEqual([0, 0]);
    expect([place(on.points[moved[0]]) < 0, place(on.points[moved[moved.length - 1]]) > l]).toEqual([true, true]);
    for (let i = 0; i + 1 < moved.length; i += 1) {
      const k = [0, 1, 2, 3, 4, 5].find((q) => on.adjacency[6 * moved[i] + q] === moved[i + 1]) as number;
      expect(on.graph.weights[on.slot[6 * moved[i] + k]]).toBeLessThan(Infinity);
    }
  }
  // No other node, edge or long step is touched; no long step ends at a node that moved, or passes one.
  const { long } = on;
  for (let v = 0; v < was.points.length; v += 1) {
    if (!chain.has(v) && on.water[v] !== was.water[v]) throw new Error(`the water of node ${String(v)}`);
    for (let k = 0; k < 6; k += 1) {
      const u = was.adjacency[6 * v + k];
      if (u === -1) continue;
      const e = was.slot[6 * v + k];
      if (!chain.has(v) && !chain.has(u) && (on.graph.weights[e] !== was.graph.weights[e] || on.length[e] !== was.length[e])) throw new Error(`the edge ${String(v)} ${String(u)}`);
      if (long === undefined || was.long === undefined || was.long.to[6 * v + k] === -1) continue;
      const by = [v, was.long.to[6 * v + k], u, was.adjacency[6 * v + ((k + 1) % 6)]].some((q) => chain.has(q));
      if (long.to[6 * v + k] !== (by ? -1 : was.long.to[6 * v + k])) throw new Error(`the long step ${String(k)} of node ${String(v)}`);
    }
  }
  return moved;
}

describe('a deck the lattice has no way over (S21 LINE 4)', () => {
  it('72 made towns, the river at every bearing: each has its bridge; the 48 that had one are the same to the byte, the 24 have the deck threaded', { timeout: 600_000 }, () => {
    let laid = 0;
    BEFORE.forEach((row, i) => {
      row.forEach((digest, b) => {
        const s = s3Slice(turned(i + 1, b * 30));
        const name = `seed ${String(i + 1)} at ${String(b * 30)}`;
        expect([name, s.report.river?.gates?.bridge]).toEqual([name, 'bridge:0']);
        if (digest !== null) {
          expect([name, digestOf(s)]).toEqual([name, digest]);
          return;
        }
        laid += 1;
        const was = unlaid(s);
        const before = [was.points.slice(), was.graph.weights.slice(), was.water.slice(), was.length.slice(), was.long?.to.slice()];
        const d = was.costs.water.decks[0];
        const on = threaded(was, d);
        expect([name, on === null]).toEqual([name, false]);
        const moved = holds(was, on as Lattice, d);
        expect(moved.length).toBeGreaterThan(2);
        expect([was.points, was.graph.weights, was.water, was.length, was.long?.to]).toEqual(before);
        // The slice stands on it: the road of gate 0 runs over the chain, though it may join it from the side in mid-river.
        const road = (s.routes.find((r) => r.ordinal === 0) as S3Slice['routes'][number]).nodes;
        expect([name, moved.filter((v) => on?.water[v] === 1 && road.includes(v)).length > 0]).toEqual([name, true]);
      });
    });
    expect(laid).toBe(24);
  });

  it('decks of 60 to 85 m every 60 m along the river, askew by up to 45 degrees: each is threaded whole or not at all, never by folding a triangle', { timeout: 60_000 }, () => {
    let whole = 0;
    let none = 0;
    for (const seed of [1, 2, 3]) {
      const decks = Array.from({ length: 41 }, (_, i) => deck(i, P(15_000, -120_000 + i * 6_000), P(21_000, -120_000 + i * 6_000 + ((i * 7) % 25) * 500 - 6_000)));
      const l = unlaid(s3Slice(made({ seed, decks })));
      for (const d of l.costs.water.decks) {
        const on = threaded(l, d);
        if (on === null) none += 1;
        else if (holds(l, on, d).length > 0) whole += 1;
      }
    }
    expect([whole > 60, none > 0]).toEqual([true, true]);
  });

  it('a brook narrower than a step has a dry node on either bank and none between', { timeout: 60_000 }, () => {
    for (const seed of [7, 8]) {
      const l = unlaid(s3Slice(made({ seed, w: 1_200, limit: 40, faces: [straight(20_000, 1_200)], decks: [deck(0, P(20_000, 0), P(21_200, 300))] })));
      const d = l.costs.water.decks[0];
      expect(holds(l, threaded(l, d) as Lattice, d)).toHaveLength(2);
    }
  });

  it("the square 25 m from the bank before the deck keeps its nodes: no attach node and no reserved one moves", { timeout: 60_000 }, () => {
    const drawnAt = (seed: number): readonly XY[] => s3Slice(made({ seed })).plaza.ring;
    let bites = 0;
    for (const seed of [3, 8, 10]) {
      const ring = drawnAt(seed);
      const corner = ring.reduce((a, b) => (b.x > a.x ? b : a));
      const x = corner.x + 2_500;
      const s = s3Slice(made({ seed, x, decks: [deck(0, P(x, corner.y), P(x + 6_000, corner.y + 1_500))] }));
      expect(s.plaza.ring).toEqual(ring);
      const l = unlaid(s);
      const d = l.costs.water.decks[0];
      const kept = [...l.reservedNodes, ...l.attachNodes.flat()];
      const on = threaded(l, d);
      if (on !== null) for (const v of kept) expect(on.points[v]).toBe(l.points[v]);
      // With its nodes offered one of them would be laid before the deck.
      const free = threaded({ ...l, reservedNodes: [], attachNodes: [[]] }, d);
      if (free !== null && kept.some((v) => free.points[v] !== l.points[v])) bites += 1;
    }
    expect(bites).toBe(3);
  });

  it('towns whose nearest deck no road could take: it is threaded, S4 lays the road over it, and no way leads round the town', { timeout: 240_000 }, () => {
    for (const [ground, seed, bridge] of [['river', 127, 'bridge:18'], ['relief-60', 83, 'bridge:33'], ['coarse', 20, 'bridge:19']] as const) {
      const { s, s4 } = town(ground, seed, true);
      expect([ground, seed, s.report.river?.gates?.bridge, s.gates.length, s4.report.unserved]).toEqual([ground, seed, bridge, s.n, []]);
      expect(s4.routes.find((r) => r.id === 'gate:0/out')?.spans.map((q) => q.bridge)).toContain(bridge);
      const d = s.lattice.costs.water.decks.find((q) => q.id === bridge) as DeckSegment;
      const r = s.routes.find((q) => q.ordinal === 0) as S3Slice['routes'][number];
      const pts = r.nodes.slice(r.pickAt).map((v) => s.lattice.points[v]);
      const off = pts.map((p) => distToSegment(p, d.a, d.b));
      const at = off.indexOf(Math.min(...off));
      let road = 0;
      for (let i = 0; i < at; i += 1) road += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      expect(road - Math.hypot(pts[0].x - pts[at].x, pts[0].y - pts[at].y)).toBeLessThan(15_000);
    }
  });
});
