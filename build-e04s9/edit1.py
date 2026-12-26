import sys
R=sys.argv[1]
def sub(path,pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)
D=R+'/packages/layout/src/districts/'
sub(D+'grow.ts',[
("""//     else to the wall strip of its own side (it is then no district), else to a district across a setback line or a
//     street, else to a strip across the wall line. Nothing joins a district across the wall line or water. Scraps and
//     the other small districts are one list, read again after each that goes (Q217 (2));
""","""//     else to the wall strip of its own side (it is then no district), else to a district across a setback line or a
//     street, else to a strip across the wall line, else to the district it shares the longest boundary with, a
//     reservation's line between them or not (Q306: a scrap between the market's line and the river). Nothing joins a
//     district across the wall line or water. Scraps and the other small districts are one list, read again after each
//     that goes (Q217 (2));
"""),
("""//     beside N_d: neither the floor's stop nor the count step counts it, and the count step moves none; below the floor it
//     merges with an apart neighbour as any small one, whatever the stop says. Its scraps are thinner than
//     `apartScrapWidthCm` where no face of it meets the wall's line (else `scrapWidthCm`, as inside), its edge read as its own
//     outline: a way that ends inside one of its faces is no edge of it. A district seeded in a loose ring (`alone`)
//     goes across no street, so a main road through the ring leaves one on each hand;
""","""//     beside N_d: neither the floor's stop nor the count step counts it, and the count step moves none; below the floor it
//     merges with an apart neighbour as any small one, whatever the stop says, but only into one with which it stays within
//     the band's top and floor together, so no chain of small ones makes a district without a bound (Q376 (c)); with none
//     such it stands, a scrap too when its further ways fail. Its scraps are thinner than `apartScrapWidthCm`, its edge read
//     as its own outline: a way that ends inside one of its faces is no edge of it. Where it meets the wall's line the width
//     is `scrapWidthCm`, as inside, but for a row of plots: one that holds such a way and meets that line for no more than
//     `scrapWidthCm`, as beside a gate where the strip stops (Q376 (b); N-124). A district seeded in a loose ring goes across
//     a street like any other small one, so a group of houses with a main road through it is one district (Q376 (a)): the
//     ring's own line is a barrier, and nothing but its land is in reach. The count step moves none of them (`alone`);
"""),
("""  /** With `apart`: the scrap's width of an apart district that meets no wall line (`s6.scrap.apartWidthM`; default `scrapWidthCm`). */
""","""  /** With `apart`: the scrap's width of an apart district clear of the wall line, or a row of plots that touches it (`s6.scrap.apartWidthM`; default `scrapWidthCm`). */
"""),
("""  /** With `count`: the faces of the loose rings; a district seeded on one merges across no street (default: every one may). */
""","""  /** With `count`: the faces of the loose rings; the count step moves no district seeded on one (default: none is held). */
"""),
("""  const meetsWall = (d: Grown): boolean => d.faces.some((i) => (g.ringBarriers[i] & BARRIER.WALL_LINE) !== 0);
""","""  /** The length of the edges of `d`'s faces on the wall line itself, whatever else the boundary with a neighbour runs on. */
  const wallCm = (d: Grown): number => {
    let sum = 0;
    for (const i of d.faces) {
      if ((g.ringBarriers[i] & BARRIER.WALL_LINE) === 0) continue;
      for (const ring of g.rings[i]) for (const h of ring) if (onWallLine(g.plat, h)) sum += edgeLength(g.plat, h);
    }
    return sum;
  };
"""),
("""    const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);
    return 2 * d.areaCm2 < least * d.faces.reduce((sum, i) => sum - spurCm(i), d.perimeterCm);
""","""    const laneCm = d.faces.reduce((sum, i) => sum + spurCm(i), 0);
    const touchCm = wallCm(d);
    // a row of plots, by the lane that ends in it, may touch the line where the strip stops beside a gate
    const least = touchCm > 0 && !(laneCm > 0 && touchCm <= width) ? width : (opts.apartScrapWidthCm ?? width);
    return 2 * d.areaCm2 < least * (d.perimeterCm - laneCm);
"""),
("""    const met = longestFirst(d);
""","""    // outside the last wall only the neighbours with which it stays within the band's top and floor together
    const met = longestFirst(d).filter((m) => !isApart(d) || d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2 <= top + floor);
"""),
("""    const street = isAlone(d) ? undefined : holeless(""","""    const street = holeless("""),
("""    const over = strip(d, true);
    if (over !== null) giveToStrip(d, over);
    return over !== null;
""","""    const over = strip(d, true);
    if (over !== null) {
      giveToStrip(d, over);
      return true;
    }
    const beside = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);
    if (beside.length === 0) return false;
    merge(d, holeless(d, beside) ?? beside[0], 'scrap');
    return true;
"""),
("""import type { Stream } from '@plat/kernel';
""","""import { roleInfo, rowsOn, type HalfEdgeId, type Plat, type Stream } from '@plat/kernel';
"""),
("""/**
 * §4.5's grower over""","""/** Does the edge carry the wall line itself (`BARRIER.WALL_LINE`'s roles)? */
function onWallLine(p: Plat, h: HalfEdgeId): boolean {
  return rowsOn(p, 'edge', h).some((r) => ['wall', 'wall_gate'].includes(roleInfo(p.roles.kind[r]).name));
}

/**
 * §4.5's grower over"""),
])
sub(D+'stage.ts',[
("""   * what lies in one is the town's, what lies between them the hinterland's. The land on each side of a main road in one is
   * a district of its own, however small.
""","""   * what lies in one is the town's, what lies between them the hinterland's. The land of one is a district, a main road
   * through it or not: its parts below the band's floor go together across the road.
"""),
])
sub(D+'types.ts',[
("""   * 'scrap', a scrap to a district across a setback line or although the union has a hole; 'count', the count step.
""","""   * 'scrap', a scrap to a district across a setback line or a reservation's, or although the union has a hole; 'count',
   * the count step.
"""),
("""  /** Districts left below the floor: rate < 1 (kept, §4.5), no lawful partner, or the stop at N_d − 1 reached. */
""","""  /**
   * Districts left below the floor: rate < 1 (kept, §4.5), no lawful partner (outside the last wall none with which it
   * stays within the band's top and floor together), or the stop at N_d − 1 reached.
   */
"""),
])
sub(D+'table.ts',[
(""" * (./stage.ts): `scrap.apartWidthM`, the scrap's width there where no face of the district meets the wall's line — a row of
 * plots one plot deep along the wall is no scrap, at 20 m two rows of river CITY 9 were —, and `open.leastM2`, under which a
 * part of that land is no district's (`openLeastCm2`, cm²).
""",""" * (./stage.ts): `scrap.apartWidthM`, the scrap's width there of a district clear of the wall's line, or of a row of plots
 * that touches it for `scrap.widthM` at most (./grow.ts) — a row one plot deep along the wall is no scrap, at 20 m two rows
 * of river CITY 9 were —, and `open.leastM2`, under which a part of that land is no district's (`openLeastCm2`, cm²).
"""),
])
