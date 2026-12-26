// Two walls nearer than a neighbourhood share one line (M0-c-04 S16, LINE 1; J897): growth/shared.ts on made rings, whose near
// stretches are known by hand. The older wall is a ring of 400 m about the origin, the later line one of 700 m that comes to 40 m from
// it over the arcs a case names; D is 150 m. Where the two are near over 200 m of the older wall the later line takes its points, and
// leaves it at a straight side whose angles a joint must keep.
import { describe, expect, it } from 'vitest';
import type { LatticePoint } from '@plat/kernel';
import { readNear, shareLine, type JointGround, type SharedStretch } from '../../../src/growth/shared.js';
import { P, ringDist, segDist } from './support.js';

type XY = { x: number; y: number };
const D = 15_000;
const RAD = Math.PI / 180;
const polar = (r: number, deg: number): LatticePoint => P(Math.round(r * Math.cos(deg * RAD)), Math.round(r * Math.sin(deg * RAD)));
/** A ring by its radius at each degree, counter-clockwise from the east. */
const ring = (r: (deg: number) => number): LatticePoint[] => Array.from({ length: 360 }, (_, i) => polar(r(i - 180), i - 180));
const OLDER = ring(() => 40_000).filter((_, i) => i % 5 === 0);
/** The later line: 440 m from the origin over each [from, to] of degrees, else 700 m, or `eye` over the third arc. */
const later = (near: readonly (readonly [number, number])[], eye?: readonly [number, number, number]): LatticePoint[] =>
  ring((d) => (near.some(([a, b]) => d >= a && d <= b) ? 44_000 : eye !== undefined && d > eye[0] && d < eye[1] ? eye[2] : 70_000));

const FREE: JointGround = { nearCm: D, ways: [], waters: [], olderGates: [], gates: [] };
/** The line joined to `older` as its own near stretches say. */
function join(line: readonly LatticePoint[], ground: Partial<JointGround> = {}, older = OLDER): { line: readonly LatticePoint[]; stretches: readonly SharedStretch[] } {
  const s = shareLine(line, older, readNear(line, older, D), { ...FREE, ...ground });
  if ('why' in s) throw new Error(`shared-line.test: ${s.why}`);
  return s;
}
/** The angle a-b-c at b, in degrees. */
function angle(a: XY, b: XY, c: XY): number {
  const [u, v] = [Math.atan2(a.y - b.y, a.x - b.x), Math.atan2(c.y - b.y, c.x - b.x)];
  const t = Math.abs(u - v) / RAD;
  return t > 180 ? 360 - t : t;
}
const has = (l: readonly XY[], p: XY): number => l.findIndex((q) => q.x === p.x && q.y === p.y);
/** The straight side at one seat of a stretch: its point on the later line, and the joined line's point after that one. */
function sideAt(s: { line: readonly LatticePoint[]; stretches: readonly SharedStretch[] }, end: 'from' | 'to', i = 0): { w: XY; p: XY; next: XY; back: XY } {
  const n = s.line.length;
  const step = end === 'to' ? 1 : -1;
  const at = has(s.line, s.stretches[i][end]);
  const q = (k: number): XY => s.line[(at + k * step + n) % n];
  return { w: q(0), p: q(1), next: q(2), back: q(-1) };
}
const MADE = later([[-39, 39]]);

describe('the near stretches of a line', () => {
  it('600 m at 40 m from the older wall: one stretch, read each 5 m; what lies on it and between it and that wall', () => {
    const r = readNear(MADE, OLDER, D);
    expect([r.stretches.length, r.waists, r.all]).toEqual([1, [], false]);
    const [s] = r.stretches;
    // 78 degrees at 440 m, and the way out to 550 m at both ends; 78 degrees of the older wall.
    expect(Math.abs(s.to - s.from - 81_900)).toBeLessThan(1_500);
    expect(Math.abs(s.olderCm - 78 * RAD * 40_000)).toBeLessThan(1_500);
    expect([r.on(polar(44_000, 0)), r.on(polar(44_000, 38)), r.on(polar(60_000, 39)), r.on(polar(70_000, 41)), r.on(polar(70_000, 180))]).toEqual([true, true, false, false, false]);
    // 60 m beyond the end of the stretch, which is at 550 m.
    expect([r.on(polar(60_000, 39), 6_000), r.on(polar(62_000, 39), 6_000)]).toEqual([true, false]);
    expect([r.between(polar(42_000, 10)), r.between(polar(42_000, 60)), r.between(polar(39_000, 10)), r.between(polar(46_000, 10))]).toEqual([true, false, false, false]);
  });

  it('two such places 100 m apart are one stretch, 400 m apart two', () => {
    // Between them the line stands 160 m off over 11 degrees, 107 m; then 300 m off over 35.
    const one = readNear(later([[-60, -6], [6, 60]], [-6, 6, 56_000]), OLDER, D);
    expect(one.stretches.map((s) => Math.round(s.olderCm / 1_000))).toEqual([84]);
    const two = readNear(later([[-60, -18], [18, 60]]), OLDER, D);
    expect(two.stretches.map((s) => Math.round(s.olderCm / 1_000))).toEqual([30, 30]);
    const joined = join(later([[-60, -18], [18, 60]]));
    expect(joined.stretches).toHaveLength(2);
    // Between the two the later line stands as it did.
    expect(has(joined.line, polar(70_000, 0))).toBeGreaterThanOrEqual(0);
    expect(has(join(later([[-60, -6], [6, 60]], [-6, 6, 56_000])).line, polar(56_000, 0))).toBe(-1);
  });

  it('two such places with no neighbourhood between them are one: under 7 ha, or land that no gate of the older wall opens on; the town\'s own land never', () => {
    // Between them 35 degrees at 300 m off, 10 ha; or at 170 m off, 5 ha.
    const wide = later([[-60, -18], [18, 60]]);
    const small = later([[-60, -18], [18, 60]], [-18, 18, 57_000]);
    const [inIt, behind] = [polar(40_000, 0), polar(40_000, 180)];
    const count = (l: readonly LatticePoint[], gates: XY[]): number => readNear(l, OLDER, D, gates).stretches.length;
    expect([count(wide, []), count(wide, [inIt, behind]), count(wide, [behind])]).toEqual([2, 2, 1]);
    expect([count(small, []), count(small, [inIt, behind])]).toEqual([1, 1]);
    // With no gate behind either, the land there is the town's all the same: the line is not near all round.
    for (const from of [0, 180]) {
      const turned = [...wide.slice(from), ...wide.slice(0, from)];
      const [s] = readNear(turned, OLDER, D, [polar(40_000, 40)]).stretches;
      expect(s.olderCm).toBeLessThan(90_000);
    }
  });

  it('a near place of 120 m is no stretch but a waist, named by its place and length; a line nowhere nearer than 160 m has neither, and one near all along is not shared', () => {
    const line = later([[-8, 8]]);
    const short = readNear(line, OLDER, D);
    expect(short.stretches).toEqual([]);
    expect(short.waists).toHaveLength(1);
    expect(Math.hypot(short.waists[0].at.x - 44_000, short.waists[0].at.y)).toBeLessThan(1_000);
    expect(Math.abs(short.waists[0].lengthCm - 34_000)).toBeLessThan(1_500);
    expect(short.on(polar(44_000, 0))).toBe(false);
    expect(shareLine(line, OLDER, short, FREE)).toEqual({ why: 'the line runs near the older wall nowhere long enough' });
    const off = readNear(ring(() => 56_000), OLDER, D);
    expect([off.stretches, off.waists, off.all]).toEqual([[], [], false]);
    const all = readNear(ring(() => 44_000), OLDER, D);
    expect([all.stretches, all.waists, all.all, all.on(polar(44_000, 0))]).toEqual([[], [], true, false]);
    expect(shareLine(ring(() => 44_000), OLDER, all, FREE)).toEqual({ why: 'all of the line is near' });
  });

  it('a corner of the older wall: the feet of a line that goes round it lie on one point, and a near place there is no shared one', () => {
    // A corner of 90 degrees, the later line about it at 50 m, 157 m long: its feet go nowhere.
    const older = [P(-60_000, -60_000), P(0, -60_000), P(0, 0), P(-60_000, 0)];
    const round = Array.from({ length: 10 }, (_, i) => polar(5_000, i * 10));
    const line = [P(20_000, -5_000), P(5_000, -5_000), ...round, P(-5_000, 5_000), P(-5_000, 40_000), P(-100_000, 40_000), P(-100_000, -100_000), P(20_000, -100_000)];
    const r = readNear(line, older, D);
    expect(r.stretches).toEqual([]);
    expect(r.waists).toHaveLength(1);
    // Turned and stretched, 280 m of the line past the one corner: whatever the feet's rounding, never the whole round of the wall.
    for (let i = 0; i < 40; i += 1) {
      const t = i * 9 * RAD;
      const turned = (l: readonly XY[]): LatticePoint[] => l.map((p) => P(Math.round((p.x * Math.cos(t) - p.y * Math.sin(t)) * (1 + i / 997)), Math.round((p.x * Math.sin(t) + p.y * Math.cos(t)) * (1 + i / 997))));
      const past = [P(60_000, 900), ...Array.from({ length: 9 }, (_, k) => polar(5_000, 5 + k * 10)), P(900, 60_000), P(-100_000, 60_000), P(-100_000, -100_000), P(60_000, -100_000)];
      expect(readNear(turned(past), turned(older), D).stretches).toEqual([]);
    }
  });
});

describe('the joined line', () => {
  it("one shared stretch: its points the older wall's to the cm, the later line's own elsewhere, both wedges 45 degrees or more, the seats' angles as read", () => {
    const s = join(MADE);
    expect(s.stretches).toHaveLength(1);
    const [t] = s.stretches;
    expect(Math.min(...t.wedgesCdeg)).toBeGreaterThanOrEqual(4_500);
    const [a, b] = [has(s.line, t.from), has(s.line, t.to)];
    const n = s.line.length;
    const shared = Array.from({ length: ((b - a + n) % n) + 1 }, (_, i) => s.line[(a + i) % n]);
    expect(shared.length).toBeGreaterThan(12);
    for (const p of shared.slice(1, -1)) expect(has(OLDER, p)).toBeGreaterThanOrEqual(0);
    for (const p of [t.from, t.to]) expect(ringDist(p, OLDER)).toBeLessThan(1);
    // Every point of the older wall between the seats is there.
    expect(OLDER.filter((p) => p.x > 32_000).every((p) => has(shared, p) >= 0)).toBe(true);
    const own = s.line.filter((p) => has(shared, p) < 0);
    expect(own.filter((p) => has(MADE, p) < 0).length).toBeLessThanOrEqual(2);
    for (const p of own) expect(ringDist(p, OLDER)).toBeGreaterThanOrEqual(0.6 * D);
    for (const end of ['from', 'to'] as const) {
      const { w, p, next, back } = sideAt(s, end);
      expect(180 - angle(back, w, p)).toBeLessThanOrEqual(110);
      expect(180 - angle(w, p, next)).toBeLessThanOrEqual(95);
      expect(Math.hypot(w.x - p.x, w.y - p.y)).toBeLessThanOrEqual(1.6 * D);
    }
    expect(Math.abs(t.lengthCm - 78 * RAD * 40_000)).toBeLessThan(10_000);
  });

  it('no side of the joined line is shorter than a metre, wherever the later line\'s own points stand beside the joint', () => {
    for (let i = 0; i < 30; i += 1) {
      const own = ring((d) => (d >= -39 && d <= 39 ? 44_000 : 70_000));
      // Its sides cut in parts of some 6 m, another length each time.
      const cut = own.flatMap((a, k) => {
        const b = own[(k + 1) % own.length];
        const m = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (600 + 7 * i));
        return Array.from({ length: m }, (_, q) => P(Math.round(a.x + ((b.x - a.x) * q) / m), Math.round(a.y + ((b.y - a.y) * q) / m)));
      });
      const { line } = join(cut);
      const n = line.length;
      expect(Math.min(...line.map((p, j) => Math.hypot(p.x - line[(j + 1) % n].x, p.y - line[(j + 1) % n].y)))).toBeGreaterThan(100);
    }
  });

  it('either way round, and wherever the ring begins, the same line', () => {
    const want = join(MADE).stretches;
    expect(join([...MADE].reverse(), {}, [...OLDER].reverse()).stretches).toEqual(want);
    expect(join([...MADE.slice(150), ...MADE.slice(0, 150)], {}, [...OLDER.slice(40), ...OLDER.slice(0, 40)]).stretches).toEqual(want);
  });

  it("past a corner of the older wall the seat is not the nearest point: from there the two walls' angles would not hold", () => {
    const older = [P(-40_000, -40_000), P(40_000, -40_000), P(40_000, 40_000), P(-40_000, 40_000)];
    const line = [P(-90_000, -90_000), P(44_000, -90_000), P(44_000, 44_000), P(90_000, 90_000), P(-90_000, 90_000)];
    const s = join(line, {}, older);
    const { w, p, back } = sideAt(s, 'to');
    expect(Math.hypot(p.x - 40_000, p.y - 40_000)).toBeLessThan(Math.hypot(p.x - w.x, p.y - w.y));
    expect(180 - angle(back, w, p)).toBeLessThanOrEqual(110);
    for (const c of s.stretches[0].wedgesCdeg) expect(c).toBeGreaterThanOrEqual(4_500);
  });

  it('where only a seat far back along the stretch is left, the side to it runs too flat between the walls, and there is no joint', () => {
    // Gates of the older wall all along from 120 m before the stretch's end on.
    const gates = Array.from({ length: 60 }, (_, i) => polar(40_000, 22 + i));
    expect(shareLine(MADE, OLDER, readNear(MADE, OLDER, D), { ...FREE, olderGates: gates })).toMatchObject({ why: expect.stringMatching(/^no clear side/) });
  });

  it('no seat within 23 m of a gate of the older wall: with one 20 m from the best seat it moves, with one 25 m off it stays', () => {
    const best = join(MADE).stretches[0].to;
    const deg = Math.atan2(best.y, best.x) / RAD;
    const gate = (m: number): XY => polar(40_000, deg + m / (400 * RAD));
    const [near, off] = [20, 25].map((m) => join(MADE, { olderGates: [gate(m)] }).stretches[0].to);
    expect(near).not.toEqual(best);
    expect(Math.hypot(near.x - gate(20).x, near.y - gate(20).y)).toBeGreaterThanOrEqual(2_300);
    expect(off).toEqual(best);
  });

  it("never past 30 m before a gate of the line's own: beyond the stretch the joint stands before it, and a stretch that reaches past it ends before it", () => {
    // The joint chosen freely leaves the later line 550 m to 700 m from the origin; a gate 60 m beyond the end of the stretch stops it.
    const [a, b] = [polar(44_000, 39), polar(70_000, 40)];
    const free = sideAt(join(MADE), 'to').p;
    for (const cm of [17_000, Math.hypot(free.x - a.x, free.y - a.y) + 1_000]) {
      const t = cm / Math.hypot(b.x - a.x, b.y - a.y);
      const gate = P(Math.round(a.x + t * (b.x - a.x)), Math.round(a.y + t * (b.y - a.y)));
      const s = join(MADE, { gates: [gate] });
      const { p } = sideAt(s, 'to');
      expect(Math.hypot(p.x - gate.x, p.y - gate.y)).toBeGreaterThanOrEqual(2_999);
      expect(Math.hypot(p.x, p.y)).toBeLessThan(Math.hypot(gate.x, gate.y));
      // The gate is still on the line.
      expect(ringDist(gate, s.line)).toBeLessThan(1);
    }
    // A road bars the first metres beyond the stretch: P moves farther out; and where a gate bars that too, P moves back inside.
    const pen = [polar(56_000, 38), polar(53_000, 38), polar(53_000, 41), polar(56_000, 41)];
    const far = (gates: XY[]): number => {
      const { p } = sideAt(join(MADE, { ways: [pen], gates }), 'to');
      return Math.hypot(p.x, p.y);
    };
    const t = 15_000 / Math.hypot(b.x - a.x, b.y - a.y);
    const gate = P(Math.round(a.x + t * (b.x - a.x)), Math.round(a.y + t * (b.y - a.y)));
    expect(far([])).toBeGreaterThan(Math.hypot(gate.x, gate.y) - 2_000);
    expect(far([gate])).toBeLessThan(Math.hypot(gate.x, gate.y) - 2_990);
    // A gate the course set back on the stretch itself, 230 m from its end, both walls 130 m apart: the line comes back to its own before it.
    const wide = ring((d) => (d >= -39 && d <= 39 ? 53_000 : 70_000));
    const inside = polar(53_000, 13);
    expect(join(wide).stretches[0].lengthCm).toBeGreaterThan(50_000);
    const s = join(wide, { gates: [inside] });
    expect(ringDist(inside, s.line)).toBeLessThan(1);
    expect(s.stretches[0].lengthCm).toBeLessThan(45_000);
  });

  it("only what lies beside a stretch of the stage's edge is replaced", () => {
    // The edge comes near over the southern half alone, and stands 160 m off over the other; the line, 30 m inside it, is near over both.
    const at = (north: number): LatticePoint[] => ring((d) => (d >= -39 && d <= 0 ? 44_000 : d > 0 && d <= 39 ? north : 70_000));
    const line = at(53_000);
    expect(readNear(line, OLDER, D).stretches[0].olderCm).toBeGreaterThan(50_000);
    const s = shareLine(line, OLDER, readNear(at(56_000), OLDER, D), FREE);
    if ('why' in s) throw new Error(s.why);
    expect(s.stretches[0].lengthCm).toBeLessThan(40_000);
    expect(has(s.line, polar(53_000, 25))).toBeGreaterThanOrEqual(0);
  });

  it('a joint meets no road and keeps 15 m off every water; where every side is shut the line is not shared, and the reason names the place', () => {
    const { w, p } = sideAt(join(MADE), 'to');
    const across = { x: (w.x + p.x) / 2, y: (w.y + p.y) / 2 };
    const u = { x: across.x / Math.hypot(across.x, across.y), y: across.y / Math.hypot(across.x, across.y) };
    // A road that comes out of the older wall there and ends short of the later line, and a pond 10 m beside the side.
    const road = [polar(38_000, 39), P(Math.round(across.x), Math.round(across.y))];
    const byRoad = sideAt(join(MADE, { ways: [road] }), 'to');
    expect([byRoad.w, byRoad.p]).not.toEqual([w, p]);
    const pond = [-1, 1].flatMap((i) => [-1, 1].map((j) => P(Math.round(across.x + 300 * i * u.x - (1_300 + 300 * i * j) * u.y), Math.round(across.y + 300 * i * u.y + (1_300 + 300 * i * j) * u.x))));
    const byPond = sideAt(join(MADE, { waters: [pond] }), 'to');
    expect(Math.min(...pond.map((q) => segDist(q, byPond.w, byPond.p)))).toBeGreaterThanOrEqual(1_499);
    const moat = [polar(41_000, 5), ...Array.from({ length: 86 }, (_, i) => polar(41_000, 5 + i)), ...Array.from({ length: 86 }, (_, i) => polar(43_000, 90 - i))];
    const none = shareLine(MADE, OLDER, readNear(MADE, OLDER, D), { ...FREE, waters: [moat] });
    expect('why' in none ? none.why : '').toMatch(/^no clear side between the two walls at an end of the stretch about \(\d+, -?\d+\)$/);
  });
});
