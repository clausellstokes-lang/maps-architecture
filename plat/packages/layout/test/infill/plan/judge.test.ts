// The plan's judgements (src/infill/plan/judge.ts; M0-b-03, hardening round S11, line 4): each equal to its original to the
// bit on random stars (bench/test/plan-first/judge.test.ts has the 10⁵ stress faces and the towns), and queue row Q290 by
// hand: a cut that lands on a lane its face walks twice is read on the walk it leaves to its left.
import fc from 'fast-check';
import { CONCERNS, createRng, obb, STAGES, type LatticePoint } from '@plat/kernel';
import { describe, expect, it } from 'vitest';
import { judge as judged, needleSuspect, type Judgement } from '../../../src/infill/ladder.js';
import { circleOf, interiorOf, judgeCut, needleSuspected, poleOf, shortSide } from '../../../src/infill/plan/judge.js';
import { PARTS } from '../../../src/infill/plan/parts.js';
import { canonicalRings } from '../../../src/infill/sides.js';
import { deepInterior, localThickness, type InteriorRow } from '../../../src/index.js';
import { fixture, P } from '../fabric/support.js';
import { townOf } from './support.js';

const FLOOR = { minWidthCm: 1200, minAngleCdeg: 1200 };
type Ring = readonly LatticePoint[];

describe('a landing on a lane the face walks twice (Q290)', () => {
  // A field 100 × 60 m with a dead-end lane from its west side, half way up, 50 m in.
  const RING: Ring = [P(0, 0), P(10_000, 0), P(10_000, 6000), P(0, 6000), P(0, 3000), P(5000, 3000), P(0, 3000)];
  /** The same with the landing a vertex of both walks. */
  const jointed = (x: number): Ring => [P(0, 0), P(10_000, 0), P(10_000, 6000), P(0, 6000), P(0, 3000), P(x, 3000), P(5000, 3000), P(x, 3000)];
  const widths = (j: Judgement): unknown => (j.ok && j.kind === 'split' ? [...j.widths].sort((a, b) => b - a) : j.ok ? j.kind : j.why);
  const read = (ring: Ring, chain: Ring, onLeft: boolean): unknown => widths(judgeCut([ring], chain, FLOOR, 0, onLeft));

  const cases = [
    { name: 'down at 25 m: 60 and 25 m wide', x: 2500, to: 0, left: [6000, 2500], today: [6000, 3000] },
    { name: 'down at 10 m: a child 10 m wide, refused', x: 1000, to: 0, left: 'width', today: [6000, 3000] },
    { name: 'up at 25 m: today\'s first walk is the right one', x: 2500, to: 6000, left: [6000, 2500], today: [6000, 2500] },
  ];
  for (const c of cases) {
    it(c.name, () => {
      const cut = [P(c.x, 3000), P(c.x, c.to)];
      for (const chain of [cut, cut.slice().reverse()]) {
        expect(read(RING, chain, true)).toEqual(c.left);
        expect(read(jointed(c.x), chain, true), 'a vertex of both walks').toEqual(c.left);
        expect(read(RING, chain, false), 'as the arena\'s ladder reads it').toEqual(c.today);
      }
    });
  }

  it('each width is the short side of the part the cut makes of the face', () => {
    for (const joint of [false, true]) {
      for (const to of [0, 6000]) {
        const f = fixture(60_000, [
          { id: 'way:ring', cls: 'lane', widthCm: 300, points: [P(0, 0), P(10_000, 0), P(10_000, 6000), P(0, 6000)], closed: true },
          { id: 'way:in', cls: 'lane', widthCm: 300, points: joint ? [P(0, 3000), P(2500, 3000), P(5000, 3000)] : [P(0, 3000), P(5000, 3000)] },
          ...(joint ? [{ id: 'way:over', cls: 'lane' as const, widthCm: 300, points: [P(2500, 3000), P(2500, 6000 - to)] }] : []),
        ], [{ seeds: [P(7000, 1000)], prosperity: 0.3, density: 0.5 }]);
        const town = townOf(f);
        const rings = PARTS.ringsOfNet(town.net, 0).map((r) => r.map((h) => PARTS.pointAt(town.net, town.net.origin[h])));
        const chain = [P(2500, 3000), P(2500, to)];
        const j = judgeCut(canonicalRings(rings), chain, FLOOR, 0, true);
        const cut = PARTS.cutNet(town.net, 0, chain, [{ role: 'way', entity: 'way:cut' }]);
        if (!cut.ok) throw new Error(`${cut.code} ${cut.detail}`);
        const side = (face: number): number => {
          const box = obb(PARTS.ringsOfNet(town.net, face)[0].map((h) => PARTS.pointAt(town.net, town.net.origin[h])));
          return box.ok ? box.value.minorCm : 0;
        };
        expect(j).toEqual({ ok: true, kind: 'split', widths: [side(cut.value.left), side(cut.value.right)] });
      }
    }
  });
});

describe('each judgement is its original to the bit', () => {
  const lattice = (r: number, a: number): LatticePoint => P(Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a)));
  /** A star of n corners between two radii, and perhaps a small one inside it. */
  const star = fc.record({ radii: fc.array(fc.integer({ min: 900, max: 9000 }), { minLength: 5, maxLength: 24 }), hole: fc.option(fc.array(fc.integer({ min: 80, max: 700 }), { minLength: 3, maxLength: 7 })), turn: fc.integer({ min: 0, max: 628 }) }).map(({ radii, hole, turn }) => {
    const ring = (rs: readonly number[]): LatticePoint[] => rs.map((r, i) => lattice(r, turn / 100 + (2 * Math.PI * i) / rs.length));
    return canonicalRings([ring(radii), ...(hole === null ? [] : [ring(hole)])]);
  });
  const place = fc.record({ ring: fc.nat(), edge: fc.nat(), along: fc.integer({ min: 0, max: 100 }) });
  const at = (rings: readonly Ring[], p: { ring: number; edge: number; along: number }): LatticePoint => {
    const r = rings[p.ring % rings.length];
    const [a, b] = [r[p.edge % r.length], r[(p.edge + 1) % r.length]];
    return P(Math.round(a.x + ((b.x - a.x) * p.along) / 100), Math.round(a.y + ((b.y - a.y) * p.along) / 100));
  };

  it('the inscribed circle, its pole and the interior drawn; the short side; the cut\'s judgement; the needle\'s pre-test', { timeout: 600_000 }, () => {
    const met = { split: 0, slit: 0, refused: 0, suspected: 0, bent: 0 };
    const row: InteriorRow = { plotDepthCm: 1600, shares: [1, 1, 1, 1], reach: [1, 1, 1], deepFactor: 0.6 };
    const stream = (): ReturnType<ReturnType<typeof createRng>['stream']> => createRng().stream([1, 2, 3, 4], STAGES.S8, CONCERNS['cut.interior'], { reroll: 0, attempt: 0, epoch: 0, salt: 0 });
    fc.assert(
      fc.property(star, place, place, fc.option(place), (rings, a, b, c) => {
        if (rings.length === 0) return;
        const circle = localThickness(rings);
        expect(circleOf(rings)).toEqual(circle);
        expect(poleOf(rings)).toEqual({ x: Math.round(circle.centre.x), y: Math.round(circle.centre.y) });
        expect(poleOf(rings, circle.thicknessCm + 1)).toBeNull();
        expect(interiorOf(rings, row, stream())).toEqual(deepInterior({ rings }, row, stream()));
        const box = obb(rings[0]);
        expect(shortSide(rings[0])).toBe(box.ok ? box.value.minorCm : 0);
        // A bend between the two ends, off the line, where one was drawn.
        const [p, q] = [at(rings, a), at(rings, b)];
        const bend = c === null ? [] : [P(Math.round((p.x + q.x) / 2) + c.along - 50, Math.round((p.y + q.y) / 2) + (c.edge % 100) - 50)];
        const chain = [p, ...bend, q];
        if (p.x === q.x && p.y === q.y) return;
        const j = judged(rings, chain, FLOOR, 2);
        expect(judgeCut(rings, chain, FLOOR, 2, false)).toEqual(j);
        met[j.ok ? j.kind : 'refused'] += 1;
        if (bend.length > 0 && j.ok) met.bent += 1;
        const suspect = needleSuspect(rings, chain, 900);
        expect(needleSuspected(rings, chain, 900)).toBe(suspect);
        if (suspect) met.suspected += 1;
      }),
    );
    for (const [k, n] of Object.entries(met)) expect(n, k).toBeGreaterThan(10);
  });

  it('a flat ring has no short side, a ring without area no circle', () => {
    expect(shortSide([P(0, 0), P(500, 500), P(900, 900)])).toBe(0);
    expect(shortSide([P(0, 0), P(500, 500)])).toBe(0);
    expect(poleOf([])).toBeNull();
    expect(poleOf([[P(0, 0), P(500, 0), P(900, 0)]])).toBeNull();
  });
});
