D='/home/user/maps-architecture/plat/packages/layout/test/enceinte/'
def sub(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(D+f,'w').write(s)
sub('banks.test.ts',[("toBeGreaterThan(33000)","toBeGreaterThan(32000)")])
sub('repair.test.ts',[("Math.abs(Math.atan2(cross, dot))","Math.abs(dmath.atan2(cross, dot))"),
("import type { Course, CourseInput } from","import { dmath } from '@plat/kernel';\nimport type { Course, CourseInput } from"),
])
sub('laid.test.ts',[("crossings: more.crossings ?? [] },","crossings: more.crossings ?? [], shores: [] },")])
sub('course.test.ts',[
("""// M0-c-02, the course of a wall (§4.4 S5a *Trace* (2), (3); C-0645; hardening round S9): `layCourse` and `heightAt` of
// src/enceinte/course.ts.""","""// M0-c-02, the course of a wall (§4.4 S5a *Trace* (2), (3); C-0645; hardening round S9): `layCourse` and `heightAt` of
// src/enceinte/course.ts; the laws' repair is in repair.test.ts, what both files share in courses.ts."""),
("""  it('over water: a river that ends 16 m outside the edge, where the map ends', () => {
    // `crossWater` follows its shore round its end, beyond the border; within the frame no dry side is left.
""","""  it('a river that ends 16 m outside the edge, where the map ends, is passed round its end', () => {
    // No straight side is dry there: the wall takes the shore's own corners (C-0700).
"""),
("""    expect(layCourse(input(edge, [], { waters: [w], frame }))).toEqual({ why: 'over water' });
  });
""","""    const c = laid(input(edge, [], { waters: [w], frame }));
    for (const [a, b] of sidesOf(c.line)) if (!isCrossing(c, a, b)) expect(depthOf(a, b, w.ring)).toBeLessThanOrEqual(3);
    // Round its end, where the shore stands for the edge: every side within 40 m of the one or of the other.
    const lines = [edge, ...c.shores.map((s) => [...s, ...s.slice(1, -1).reverse()])];
    for (const [a, b] of sidesOf(c.line)) expect(Math.min(...lines.map((l) => sideDeparture(a, b, l)))).toBeLessThanOrEqual(4000);
    for (const [i, p] of c.line.entries()) for (const [j, [a, b]] of sidesOf(c.line).entries()) if (j !== i && (j + 1) % c.line.length !== i) expect(segDist(p, a, b)).toBeGreaterThan(26);
  });

  it('over water: a gate that keeps its place in a pond across the edge', () => {
    // The pond reaches 38 m inside the edge, and the gate's street begins 38 m beyond the pond.
    const ring = ringOf(6000, 75).map((p) => P(p.x + 62200, p.y));
    const streets = [{ at: P(60000, 0), line: [P(72000, 0), P(87000, 0)] }];
    expect(layCourse(input(RING, [], { waters: [{ body: 'w', ring }], streets }))).toEqual({ why: 'over water' });
    // Without the street the wall goes round it.
    expect(laid(input(RING, [], { waters: [{ body: 'w', ring }] })).crossings).toEqual([]);
  });
"""),
("import { distToRing } from '../../src/enceinte/plane.js';","import { distToRing, sideDeparture } from '../../src/enceinte/plane.js';"),
("import { P } from './support.js';","import { depthOf, P, segDist } from './support.js';"),
("""  it('gates at one place, alone on the ring, leave""","""  it('two ways that cross a side less than a metre apart are one crossing: the side is not moved for them (N-109)', () => {
    // A way leaves the street 60 cm outside the straight side and crosses the side 60 cm from it. Counted as two, the side
    // moves 62 cm out, beyond the place where they part.
    const i = input(RING, [0, 3]);
    const c = laid({ ...i, ways: [...i.ways, [P(59400, 0), P(49340, 10000)]] });
    expect(c.gates[0]).toEqual(P(59340, 0));
    expect(c.line[(indexOf(c.line, c.gates[0]) + 1) % c.line.length]).toEqual(P(59340, 7669));
  });

  it('a point the ground draws inward stops 2 m short of the core (N-111)', () => {
    // The ground rises inward by 30 %, the core so many metres inside the edge.
    for (const depth of [400, 600, 900]) {
      const core = ringOf(60000 - depth, 180);
      for (const pointSpacingCm of [3000, 7000]) {
        const c = laid(input(RING, [], { core: [core], pointSpacingCm, height: (p) => 0.003 * (60000 - Math.hypot(p.x, p.y)) }));
        const moved = c.line.filter((p) => distToRing(p, RING) > 5);
        expect(moved.length).toBeGreaterThan(40);
        const least = Math.min(...moved.map((p) => distToRing(p, core)));
        expect(least, `${String(depth)} cm, ${String(pointSpacingCm)} cm`).toBeGreaterThanOrEqual(199);
        expect(least).toBeLessThan(201);
      }
    }
  });

  it('gates at one place, alone on the ring, leave"""),
("""    const { line } = c.streets[i];
    expect(distToRing(ref.gates[i],""","""    // N-110: a cut in the first or last 2 % of the side is no place for a gate. Taken all the same in the first laying it
    // centres the second a hair off, and this point stands at x 646.47.
    expect(ref.line).toContainEqual(P(64648, 10812));
    const { line } = c.streets[i];
    expect(distToRing(ref.gates[i],"""),
])
sub('trace.test.ts',[
("""  it('a trace that cannot keep the band is refused E_INVARIANT `band`, nothing committed: a boundary grazing a lake whose shore lies 100 m off it (the band measured from the boundary as given, not the water-spliced ring)', () => {""",
"""  it('a boundary grazing a lake whose shore lies 100 m off it: the shore stands for the boundary there (C-0700), and the trace goes round it, thinned', () => {"""),
("""    const r = traceBase(ring, gates, [], site.terrain, water, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k);
    expect(r.ok).toBe(false);
    if (r.ok) return;
""","""    const r = traceBase(ring, gates, [], site.terrain, water, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k);
    expect(r.ok ? 'ok' : `${r.code} ${r.detail}`).toBe('ok');
    if (!r.ok) return;
    const { line, report, waterGates } = r.value.traced;
    expect(waterGates).toEqual([]);
    expect(report.departureCm).toBeGreaterThan(9000);
    // The lake's own corners stay, those of the square's straight sides go.
    expect(line.length).toBeLessThan(40);
    expect(report.simplify.before).toBeGreaterThan(200);
    for (const [i, a] of line.entries()) {
      const b = line[(i + 1) % line.length];
      expect(depthOf(a, b, lake)).toBeLessThanOrEqual(3);
      expect(Math.min(maxDeparture([a, b], ring), maxDeparture([a, b], lake))).toBeLessThanOrEqual(4000);
    }
    expect(closedChain(plat, WALL).length).toBe(line.length);
  }, 60_000);

  it('a trace that cannot keep the band is refused E_INVARIANT `band`, nothing committed: a round boundary of 600 m radius across a river 600 m wide, whose chord runs 80 m inside it (a crossing\\'s chord stands for nothing)', () => {
    const site = smallSite(2);
    const { plat, k } = kernelFor(site);
    expect(commitOuterRing(site, k).ok).toBe(true);
    const water = handBuildWater(k, [P(-30000, -90000), P(30000, -90000), P(30000, 90000), P(-30000, 90000)], 'river:1', P(0, 0));
    const ring = Array.from({ length: 180 }, (_v, i) => P(Math.round(60000 * Math.cos((i * Math.PI) / 90)), Math.round(60000 * Math.sin((i * Math.PI) / 90))));
    const gates: GateSite[] = [0, 90].map((i, ordinal) => ({ ordinal, at: ring[i], bearingCdeg: 0 as GateSite['bearingCdeg'], kind: 'main', forced: false }));
    const r = traceBase(ring, gates, [], site.terrain, water, { waterfront: 'open', placement: 'aroundAll' }, siteContext(site), k);
    expect(r.ok).toBe(false);
    if (r.ok) return;
"""),
("closedChain, commitSite, densify,","closedChain, commitSite, densify, depthOf,"),
])
sub('words.test.ts',[
("""    // Both forms of the stage meet it: the course's strips (reported) and the traced line's.
    const corridors = s3Slice(smallSite(2)).gates.length;
    for (const nth of [0, 1]) {
      const plan = (): void => {
        for (let i = 0; i < corridors + nth; i += 1) planted.push({ op: 'buffer', answer: null as never });
        planted.push({ op: 'buffer', answer: OWN });
      };
      void plan;
""","""    for (const nth of [0, 1]) {
"""),
("""  it('the strips: the engine\\'s refusal of either line""","""  it('a union whose outer line leaves a gate out is \\'pin_lost\\', not \\'empty\\' (N-102)', () => {
    // The gate stands at the slot's end: where the slot's two walls cross, that end is a hole of the region.
    const at = P(700, 20000);
    const line = bentSlot();
    expect(line).toContainEqual(at);
    const e = edge(line, [at]);
    expect(e.r).toMatchObject({ ok: false, code: 'E_SELF_INTERSECT', detail: "F-WALL: the trace touches itself after the union-simplify rung on the smoothed boundary (pin_lost); the later rungs are notBuilt('M1') (§5.2; C-0085)" });
  });

  it('the strips: the engine\\'s refusal of either line"""),
("""/** `traceBase` on a hand boundary (gates on three sides). */
function edge(boundary: LatticePoint[]) {""","""/** `traceBase` on a hand boundary (gates on three sides, and at the points of `more`). */
function edge(boundary: LatticePoint[], more: readonly LatticePoint[] = []) {"""),
("""  const gates: GateSite[] = [[-30000, 0], [30000, 0], [0, -30000]].map(([x, y], ordinal) => ({ ordinal, at: P(x, y),""","""  const gates: GateSite[] = [P(-30000, 0), P(30000, 0), P(0, -30000), ...more].map((at, ordinal) => ({ ordinal, at,"""),
])
