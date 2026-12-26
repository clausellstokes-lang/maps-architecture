import sys
f=sys.argv[1]+'/packages/layout/test/districts/ribbon-towns.test.ts'
s=open(f).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100])
    s=s.replace(a,b)
sub("""// boundary that S5d's top-up made anew is still the perimeter itself.
""","""// boundary that S5d's top-up made anew is still the perimeter itself. On three towns (round S9): a loose group of houses is one district, a
// main road through it too; no district outside is above the band's top and floor together; a row of plots that touches the
// wall's line beside its gate is one; a scrap between the market's line and the river is none.
""")
sub("""import { area2Of, bySeed, edgesL1, HA, insidePoly, ownerOfL1, ringDist } from './support.js';
""","""import { RELIEF_60 } from '../growth/s5ab/sitefix.js';
import { area2Of, bySeed, edgesL1, HA, insidePoly, ownerOfL1, ringDist } from './support.js';
""")
sub("""describe('a ribbon S5d’s top-up grew', () => {
""","""describe('the small districts of real towns (round S9)', () => {
  const plain = bySeed((seed) => derive(FLAT_BLUEPRINT, seed));
  const relief = bySeed((seed) => derive({ ...RELIEF_60, rings: 'drawn' }, seed));
  /** Per loose ring: the owners of its faces but for the parts under 1 000 m² left to the hinterland, whether a main road parts them. */
  const groups = (t: Derived): { owners: Id[]; road: boolean }[] => {
    const main = new Set(t.growth.ways.filter((w) => w.class === 'primary' || w.class === 'through').map((w) => w.id));
    const roads = edgesL1(t.p).filter((e) => e.rows.some((r) => r.role === 'way' && main.has(r.entity)));
    return (lastBoundary(t).loose ?? []).map((ring) => {
      const faces = new Set<number>();
      for (let f = 0; f < t.p.slots.face[1].top; f += 1) if (isFaceLive(t.p, 1, f) && faceInside(t.p, f, ring)) faces.add(f);
      return { owners: [...new Set([...faces].map((f) => ownerOfL1(t.p, f) ?? 'none'))].filter((o) => o !== t.s6.hinterland), road: roads.some((e) => e.left !== e.right && faces.has(e.left) && faces.has(e.right)) };
    });
  };
  const least = (t: Derived, side: 0 | 1): number => Math.min(...t.s6.districts.map((d) => (areas(t).get(d.id) as [number, number])[side]).filter((x) => x > 0)) / 1e4;
  const most = (t: Derived): number => Math.max(...t.s6.districts.map((d) => (areas(t).get(d.id) as [number, number])[1])) / HA;

  it('flat CITY 9 and 2 and relief-60 CITY 64: every loose group is one district, a main road through it or not', { timeout: 300_000 }, () => {
    for (const [t, all, parted, apart] of [[plain(9), 8, 6, 17], [plain(2), 6, 2, 15], [relief(64), 6, 4, 19]] as const) {
      const g = groups(t);
      const ids = new Set(t.s6.districts.map((d) => d.id));
      for (const x of g) expect([x.owners.length, ids.has(x.owners[0])]).toEqual([1, true]);
      expect(new Set(g.map((x) => x.owners[0])).size).toBe(g.length);
      expect([g.length, g.filter((x) => x.road).length, t.s6.report.apart.length]).toEqual([all, parted, apart]);
    }
  });

  it('flat CITY 2: no district outside the last wall is above the band’s top and floor together', { timeout: 300_000 }, () => {
    const t = plain(2);
    const [floor, top] = t.s6.report.bandHa;
    expect(most(t)).toBeLessThanOrEqual(floor + top);
    expect(most(t)).toBeGreaterThan(top);
  });

  it('flat CITY 9: the row of plots at (−416, 800) m, on the wall’s line for 7 m beside its gate, is a district', { timeout: 300_000 }, () => {
    const t = plain(9);
    const at = { x: -41_600, y: 80_000 };
    let f = 0;
    while (!(isFaceLive(t.p, 1, f) && insidePoly(faceRings(t.p, 1, f)[0], at))) f += 1;
    const own = ownerOfL1(t.p, f);
    const [inside, outside] = areas(t).get(own ?? '') as [number, number];
    expect(t.s6.districts.map((d) => d.id)).toContain(own);
    expect([inside, Math.round(outside / 1e4)]).toEqual([0, 2873]);
    let touch = 0;
    for (const e of edgesL1(t.p)) if ((e.left === f || e.right === f) && e.rows.some((r) => r.role === 'wall' || r.role === 'wall_gate')) touch += Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
    expect(touch / 100).toBeCloseTo(7.2, 1);
  });

  it('relief-60 CITY 64: the 134 m² between the market’s line and the river belong to the district they share the most border with', { timeout: 300_000 }, () => {
    const t = relief(64);
    expect(least(t, 0)).toBeGreaterThan(10_000);
    const m = t.s6.grow.merges.filter((x) => Math.round(x.areaCm2 / 1e4) === 134);
    expect(m.map((x) => [x.by, Math.round(x.sharedCm / 10) / 10])).toEqual([['scrap', 33.5]]);
    expect(Math.abs(t.s6.districts.length - t.s6.report.apart.length - t.s6.report.nd)).toBeLessThanOrEqual(1);
  });
});

describe('a ribbon S5d’s top-up grew', () => {
""")
open(f,'w').write(s)
