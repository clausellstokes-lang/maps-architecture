D='/home/user/maps-architecture/plat/packages/layout/test/districts/'
def ed(f,ps):
    s=open(D+f).read()
    for a,b in ps:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('support.ts',[("// ---- reading S6's merges (Q217)","""/**
 * How a ring fails to be the outline of a town with land outside its last wall (M0-c-04 S20, Q364): a vertex of the last edge or of the
 * wall that stands outside it, or one of its own on neither line. A centimetre or two is the overlay's rounding.
 */
export function outlineFaults(perimeter: readonly { x: number; y: number }[], edge: readonly { x: number; y: number }[], wall: readonly { x: number; y: number }[]): string[] {
  const out: string[] = [];
  for (const [what, line] of [['edge', edge], ['wall', wall]] as const) for (const q of line) if (!insidePoly(perimeter, q) && ringDist(perimeter, q) > 2) out.push(`the ${what} at ${String(q.x)}, ${String(q.y)} stands outside`);
  for (const q of perimeter) if (ringDist(edge, q) > 2 && ringDist(wall, q) > 2) out.push(`${String(q.x)}, ${String(q.y)} is on neither line`);
  return out;
}

// ---- reading S6's merges (Q217)""")])
ed('q133.test.ts',[
("S6's districts hold every coarse face inside a simple perimeter; which is the last stage's own edge`","S6's districts hold every coarse face inside a simple perimeter; which is the last stage's own edge with the land inside the last wall`"),
("      expect(s6.perimeter, `seed ${String(seed)}`).toEqual(mergeCollinear(d.edge));","      expect(outlineFaults(s6.perimeter, d.edge, d.wall), `seed ${String(seed)}`).toEqual([]);"),
("whose edge is the perimeter itself: no\n    // offset is made","whose edge is the perimeter, with the wall's\n    // land since its S20: no offset is made"),
("edge: readonly LatticePoint[]; warnings:","edge: readonly LatticePoint[]; wall: readonly LatticePoint[]; warnings:"),
("edge: last?.ribbon === true ? last.set.outline : [], warnings:","edge: last?.ribbon === true ? last.set.outline : [], wall: growth?.stages.filter((s) => s.wall !== null).at(-1)?.wall ?? [], warnings:"),
("import { insidePoly, kernel, ringDist } from","import { insidePoly, kernel, outlineFaults, ringDist } from"),
])
s=open(D+'q133.test.ts').read()
if s.count('mergeCollinear')==1: s=s.replace(' mergeCollinear,','')
open(D+'q133.test.ts','w').write(s)
ed('ribbon-towns.test.ts',[
("    expect(lastBoundary(t).ribbon).toBe(true);\n    expect(t.s6.perimeter).toEqual(mergeCollinear(lastBoundary(t).set.outline));","    expect(lastBoundary(t).ribbon).toBe(true);\n    expect(outlineFaults(t.s6.perimeter, lastBoundary(t).set.outline, lastWall(t))).toEqual([]);"),
("  it('is still the perimeter itself: the boundary made anew keeps its mark, and S6 is told'","  it('is still the perimeter, with the land inside the last wall: the boundary made anew keeps its mark, and S6 is told'"),
("    expect(t.s6.perimeter).toEqual(mergeCollinear(b.set.outline));","    expect(outlineFaults(t.s6.perimeter, b.set.outline, lastWall(t))).toEqual([]);"),
("insidePoly, ownerOfL1, ringDist }","insidePoly, outlineFaults, ownerOfL1, ringDist }"),
(" mergeCollinear,",""),
("// boundary that S5d's top-up made anew is still the perimeter itself.","// boundary that S5d's top-up made anew is still the perimeter, with the land inside the last wall (M0-c-04 S20).") if "// boundary that S5d's top-up made anew is still the perimeter itself." in open(D+'ribbon-towns.test.ts').read() else ("itself.\n","itself, with the land inside the last wall (M0-c-04 S20).\n"),
])
ed('loose-check.test.ts',[
("    expect(counted([square(0)])).toBeGreaterThan(5);\n    expect(counted([square(10_000_000), square(0)])).toBeGreaterThan(5);","    // Four faces: the scraps between the last edge and the wall are the town's since M0-c-04 S20, and open ground no more.\n    expect(counted([square(0)])).toBeGreaterThanOrEqual(4);\n    expect(counted([square(10_000_000), square(0)])).toBeGreaterThanOrEqual(4);"),
])
