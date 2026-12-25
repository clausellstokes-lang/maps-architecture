// M0-c-02 hardening round S8, lines 1 and 2 (C-0567) — the ring the water splice hands on is a lawful trace wherever the
// boundary is one. Hand cases on `crossWater`, each as drawn and turned over (so that once the entry's side and once the
// exit's is the one concerned), then the two towns' own inputs, frozen as fixtures:
// * line 1: a chord passes the tip of a spit of the bank the wall LEAVES; the settling moves the far bank onto it and
//   the wall's next side runs to the far bank over open water. The crossing is routed along its banks instead.
// * line 2: a route along the bank walks back over shore the ring already follows (a graze just before). Cut back.
// The water is measured by this file's own reader (`depthOf`, support.ts), never by the code under test.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { crossWater, selfTouches, type WaterRing } from '../../src/index.js';
import { depthOf, insideRing, P, ringDist } from './support.js';

const k = (q: { x: number; y: number }): string => `${String(q.x)},${String(q.y)}`;

/** The ring turned over: y mirrored at mid-river, the order reversed (still counter-clockwise): entry and exit change places. */
const turn = (l: readonly LatticePoint[]): LatticePoint[] => l.map((q) => P(q.x, 10000 - q.y)).reverse();
const WAYS = [['as drawn', (l: readonly LatticePoint[]) => [...l]], ['turned over', turn]] as const;

type Out = ReturnType<typeof crossWater>;

/** The deepest point under any side of the ring that is no crossing's course (cm). */
function deepest(r: Out, rings: readonly (readonly LatticePoint[])[]): number {
  const course = new Set(r.crossings.flatMap((c) => c.course.slice(1).flatMap((q, i) => [`${k(c.course[i])}>${k(q)}`, `${k(q)}>${k(c.course[i])}`])));
  let worst = 0;
  r.ring.forEach((a, i) => {
    const b = r.ring[(i + 1) % r.ring.length];
    if (course.has(`${k(a)}>${k(b)}`)) return;
    for (const w of rings) worst = Math.max(worst, depthOf(a, b, w));
  });
  return worst;
}

const made = (ring: readonly LatticePoint[], river: readonly LatticePoint[], band = 4000, pins: ReadonlySet<string> = new Set()): Out & { over: number } => {
  const r = crossWater(ring, pins, [{ body: 'river:1', ring: river }], undefined, { ring, bandCm: band });
  return { ...r, over: deepest(r, [river]) };
};

// A spit of the bank the wall leaves, its tip 7 cm off the chord and nearer the far bank.
const SPIT = [P(-20000, 0), P(-200, 0), P(4000, 0), P(6500, 6490), P(7500, 0), P(40000, 0), P(40000, 10000), P(10200, 10000), P(-20000, 10000)];
const LINE = [P(-10000, -10000), P(20000, 20000), P(-30000, 20000), P(-30000, -10000)];

describe('LINE 1 — a settled bank never leaves the wall over the water (C-0567)', () => {
  for (const [name, f] of WAYS) {
    it(`P1 ${name}: past the tip of a spit nearer the far bank the wall crosses from the near bank to the far one, once, no side over the water, no spur`, () => {
      const r = made(f(LINE), f(SPIT));
      expect(r.over).toBeLessThanOrEqual(2);
      expect(r.crossings).toHaveLength(1);
      const [c] = r.crossings;
      expect(c.clear).toBe(true);
      expect([c.entry.y, c.exit.y].sort((a, b) => a - b)).toEqual([0, 10000]);
      // Six vertices: the boundary's own four and one at either bank; what was walked to reach them leaves no spur.
      expect(r.ring).toHaveLength(6);
      expect([...r.keep].sort()).toEqual([k(c.entry), k(c.exit)].sort());
    });

    it(`P1b ${name}: no route in a 1 m band — the crossing is not clear, and the ring over the water is not handed on`, () => {
      const r = made(f(LINE), f(SPIT), 100);
      expect(r.crossings).toHaveLength(1);
      const [c] = r.crossings;
      expect(c.clear).toBe(false);
      expect([c.entry.y, c.exit.y].sort((a, b) => a - b)).toEqual([0, 10000]);
      expect(r.over).toBeLessThanOrEqual(2);
      for (const q of r.keep) expect(r.ring.map(k)).toContain(q);
    });

    it(`P1 ${name}: a gate among the walked points stays on the ring`, () => {
      // The boundary leaves the land at a gate on the shore itself.
      const gate = f([P(0, 0)])[0];
      const line = f([LINE[0], P(0, 0), ...LINE.slice(1)]);
      const r = made(line, f(SPIT), 4000, new Set([k(gate)]));
      expect(r.crossings).toHaveLength(1);
      expect(r.crossings[0].clear).toBe(true);
      expect([r.crossings[0].entry.y, r.crossings[0].exit.y].sort((a, b) => a - b)).toEqual([0, 10000]);
      expect(r.ring.map(k)).toContain(k(gate));
      expect(r.over).toBeLessThanOrEqual(2);
    });
  }

  it('P1 with the ring rotated so that the crossing holds its start: the same crossing, no spur (the exit is the ring\'s first cut)', () => {
    for (const [, f] of WAYS) {
      const ring = f(LINE);
      const at = ring.findIndex((q, i) => (q.y < 0) !== (ring[(i + 1) % ring.length].y < 0) && Math.min(Math.abs(q.x), Math.abs(ring[(i + 1) % ring.length].x)) <= 10000);
      const mid = f([P(5000, 5000)])[0];
      const rotated = [mid, ...ring.slice(at + 1), ...ring.slice(0, at + 1)];
      const whole = made(ring, f(SPIT));
      const r = made(rotated, f(SPIT));
      expect(r.over).toBeLessThanOrEqual(2);
      expect(r.crossings).toHaveLength(1);
      expect(r.crossings[0]).toEqual(whole.crossings[0]);
      expect([...r.ring].map(k).sort()).toEqual([...whole.ring].map(k).sort());
      expect([...r.keep].sort()).toEqual([...whole.keep].sort());
    }
  });

  // The boundary crosses slantwise and turns square off at the far bank; the tip T of the near bank's spit stands 7 cm
  // under the chord. The route walks the far shore 100 m back; from there straight to the next land point the wall would
  // stand 50 m from its boundary, so the walk stays.
  const SLANT = [P(-1000, -200), P(50000, 10000), P(50000, 30000), P(-30000, 30000), P(-30000, -20000), P(0, -20000)];
  const TIP = [P(-80000, 0), P(39000, 0), P(40000, 7993), P(41000, 0), P(130000, 0), P(130000, 10000), P(40000, 10000), P(-80000, 10000)];
  for (const [name, f] of WAYS) {
    it(`P1 ${name}: a straight land side beyond the band — the walk along the shore stays on the ring`, () => {
      const r = made(f(SLANT), f(TIP));
      expect(r.over).toBeLessThanOrEqual(2);
      // The river is crossed twice, once slantwise and once square on the ring's way back.
      expect(r.crossings).toHaveLength(2);
      const c = r.crossings.filter((q) => Math.hypot(q.exit.x - q.entry.x, q.exit.y - q.entry.y) > 20000);
      expect(c).toHaveLength(1);
      expect(c[0].clear).toBe(true);
      const [walked, bank] = f([P(50000, 10000)]).concat(f([P(40000, 10000)]));
      expect([k(c[0].entry), k(c[0].exit)]).toContain(k(bank));
      expect(r.ring.map(k)).toContain(k(walked));
      expect(r.keep.has(k(walked))).toBe(true);
      for (let i = 0; i < r.ring.length; i += 1) {
        const a = r.ring[i];
        const b = r.ring[(i + 1) % r.ring.length];
        expect(ringDist({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, f(SLANT))).toBeLessThanOrEqual(4000);
      }
    });
  }

  it('without a band (waterGates, a reader of a committed trace) the settled ring is as it was', () => {
    const r = crossWater(LINE, new Set(), [{ body: 'river:1', ring: SPIT }]);
    expect(r.crossings).toHaveLength(1);
    expect(k(r.crossings[0].exit)).toBe('6500,6490');
    expect(r.crossings[0].routed).toBeUndefined();
  });
});

// A graze along the bank, a step ashore, then a crossing whose only clear chord starts back on the grazed bank.
const BACK = [P(-40000, 0), P(-4000, 0), P(-2000, 0), P(600, 0), P(1100, 0), P(1200, 0), P(2500, 0), P(4000, 5000), P(4500, 0), P(40000, 0), P(40000, 10000), P(-40000, 10000)];
const GRAZE = [P(-6000, -3000), P(-5000, 50), P(1100, 50), P(1150, -50), P(1300, -300), P(2000, 0), P(2000, 6000), P(7000, 10000), P(7000, 14000), P(-50000, 14000), P(-50000, -3000)];

describe('LINE 2 — a walk back over shore the wall already follows is cut back (C-0567)', () => {
  for (const [name, f] of WAYS) {
    it(`P2 ${name}: a plain bank route back over two followed vertices — no vertex twice, no self-touch, the bank kept, every kept point on the ring`, () => {
      const r = made(f(GRAZE), f(BACK));
      expect(new Set(r.ring.map(k)).size).toBe(r.ring.length);
      expect(selfTouches(r.ring)).toBe(false);
      expect(r.over).toBeLessThanOrEqual(2);
      expect(r.crossings).toHaveLength(1);
      expect(r.crossings[0]).toMatchObject({ clear: true, routed: true });
      // The bank the walk reached, the farthest of the points walked back over.
      const bank = k(f([P(600, 0)])[0]);
      expect([k(r.crossings[0].entry), k(r.crossings[0].exit)]).toContain(bank);
      expect(r.ring.map(k)).toContain(bank);
      expect(r.keep.has(bank)).toBe(true);
      for (const q of r.keep) expect(r.ring.map(k)).toContain(q);
    });

    it(`P2 ${name}: a gate in the loop — the ring stands as the route laid it`, () => {
      const gate = f([P(1300, -300)])[0];
      const r = made(f(GRAZE), f(BACK), 4000, new Set([k(gate)]));
      const walk = [P(600, 0), P(1100, 0)];
      expect(r.ring.map(k)).toContain(k(gate));
      for (const q of f(walk)) expect(r.ring.filter((v) => k(v) === k(q))).toHaveLength(2);
    });
  }
});

/** A trace's input to `crossWater` as the tree before the round handed it (test/enceinte/fixtures/). */
interface Stored {
  readonly ring: [number, number][];
  readonly ring0: [number, number][];
  readonly pins: string[];
  readonly bandCm: number;
  readonly waters: { body: string; ring: [number, number][]; holes?: [number, number][][] }[];
  /** The arena's other vertices (level ≤ 1) within 60 m of the ring. */
  readonly others: [number, number][];
}

function replay(name: string): Out & { rings: LatticePoint[][] } {
  const f = JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8')) as Stored;
  const pt = ([x, y]: [number, number]): LatticePoint => P(x, y);
  const waters: WaterRing[] = f.waters.map((w) => ({ body: w.body, ring: w.ring.map(pt), ...(w.holes === undefined ? {} : { holes: w.holes.map((h) => h.map(pt)) }) }));
  const all = [...waters.flatMap((w) => [...w.ring, ...(w.holes ?? []).flat()]), ...f.others.map(pt)];
  const r = crossWater(f.ring.map(pt), new Set(f.pins), waters, (b) => all.filter((q) => q.x >= b.minX && q.x <= b.maxX && q.y >= b.minY && q.y <= b.maxY), { ring: f.ring0.map(pt), bandCm: f.bandCm });
  return { ...r, rings: waters.map((w) => [...w.ring]) };
}

describe('the two towns\' own inputs, frozen (relief-60 `coarse`, CITY; C-0567)', () => {
  it('seed 242, stage 1: four crossings, each clear, no side of the ring over the water', () => {
    const r = replay('relief60c-s242-stage1.json');
    expect(r.crossings.map((c) => c.clear)).toEqual(r.crossings.map(() => true));
    expect(r.crossings).toHaveLength(4);
    expect(deepest(r, r.rings)).toBeLessThanOrEqual(2);
    // The third crossing, which ended 90 m back on the bank it left ((43307, 25449) → (50245, 32253)), reaches the far one.
    const c = r.crossings[2];
    expect([k(c.entry), k(c.exit)]).toEqual(['43022,25227', '56739,38692']);
    expect(Math.hypot(c.exit.x - c.entry.x, c.exit.y - c.entry.y)).toBeGreaterThan(15000);
    expect(r.rings.some((w) => insideRing(w, { x: (c.entry.x + c.exit.x) / 2, y: (c.entry.y + c.exit.y) / 2 }))).toBe(true);
  });

  it('seed 239, stage 2: no vertex of the ring twice, every kept point on it, every crossing clear', () => {
    const r = replay('relief60c-s239-stage2.json');
    expect(new Set(r.ring.map(k)).size).toBe(r.ring.length);
    for (const c of r.crossings) expect(c.clear).toBe(true);
    const on = new Set(r.ring.map(k));
    for (const q of r.keep) expect(on.has(q)).toBe(true);
    expect(deepest(r, r.rings)).toBeLessThanOrEqual(2);
  });
});
