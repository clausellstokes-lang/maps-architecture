import sys
p=sys.argv[1]+'/packages/layout/src/growth/mainRoads.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("wet.filter((w) => !rivers.some((r) => samePoints(r, w.ring))),\n","wet.filter((w) => !rivers.some((r) => sameWater(r, w.ring))),\n")
r("""/** Are the two rings one, point for point? */
function samePoints(a: readonly XY[], b: readonly XY[]): boolean {
  return a.length === b.length && a.every((q, i) => same(q, b[i]));
}""","""/** Is the river of the plan the water ring the arena holds? That one has the bridges' ends among its points too, so most of the river's own are asked for. */
function sameWater(river: readonly XY[], ring: readonly XY[]): boolean {
  const on = new Set(ring.map(pointKey));
  return river.filter((q) => on.has(pointKey(q))).length * 2 > river.length;
}""")
open(p,'w').write(s)
