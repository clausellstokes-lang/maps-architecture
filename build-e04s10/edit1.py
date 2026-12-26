import re
D='/home/user/maps-architecture/plat/packages/layout/src/districts/'
def ed(f,rs):
    t=open(D+f).read()
    for a,b in rs:
        assert t.count(a)==1,(f,t.count(a),a[:80])
        t=t.replace(a,b)
    open(D+f,'w').write(t)
ed('grow.ts',[
("""//     seed of rate < 1 is never merged away, so it keeps its seed face and the rates set its size (C-0245 (9));
""","""//     seed of rate < 1 is never merged away, so it keeps its seed face and the rates set its size (C-0245 (9)). A neighbour
//     counts only where the two together stay within the band's top and floor together (Q376 (c) outside the last wall,
//     Q388 everywhere), so no chain of small ones makes a district without a bound; with none such the small one stands;
"""),
("""//     that goes (Q217 (2));
""","""//     that goes (Q217 (2));
//   * a remainder or leftover district under `pastBoundCm2` that none of these ways takes goes past the bound, to the
//     neighbour with the least excess over it, ties the longest shared edge, then the lower seed order: a street, a setback
//     line and a reservation's line may lie between, never the wall line, water, the perimeter or the frame (Q388, Q306).
//     It goes whatever the stop says, thin or not;
"""),
("""merges with an apart neighbour as any small one, whatever the stop says, but only into one with which it stays within
//     the band's top and floor together, so no chain of small ones makes a district without a bound (Q376 (c)); with none
//     such it stands, a scrap too when its further ways fail. Its scraps are""","""merges with an apart neighbour as any small one, whatever the stop says. Its scraps are"""),
("""  /** With `count`: the faces outside the last wall of""","""  /** With `count`: a remainder or leftover district under this goes past the merge's bound when nothing within it takes it (`s6.scrap.pastBoundM2`; default none). */
  readonly pastBoundCm2?: number;
  /** With `count`: the faces outside the last wall of"""),
("""  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && thin(d);
""","""  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && thin(d);
  /** So small that it goes past the merge's bound when nothing within it takes it. */
  const isBit = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && d.areaCm2 < (opts.pastBoundCm2 ?? 0);
"""),
("""  /** Sends one small district on its way, by the first rule that takes it; false when none does. */
  const goes = (d: Grown): boolean => {
    // outside the last wall only the neighbours with which it stays within the band's top and floor together
    const met = longestFirst(d).filter((m) => !isApart(d) || d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2 <= top + floor);
""","""  const unionCm2 = (d: Grown, m: Meeting): number => d.areaCm2 + (byOrder.get(m.order) as Grown).areaCm2;
  /** The neighbours of `ms` with nothing but a street, a setback line or a reservation's line between them and `d`. */
  const besideOf = (d: Grown, ms: readonly Meeting[]): Meeting[] =>
    ms.filter((m) => (m.barriers & (blocked(d.seed.kind) | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);
  /** Sends one small district on its way within the bound, by the first rule that takes it; false when none does. */
  const goesWithin = (d: Grown): boolean => {
    // only the neighbours with which it stays within the band's top and floor together
    const met = longestFirst(d).filter((m) => unionCm2(d, m) <= top + floor);
"""),
("""    const beside = met.filter((m) => (m.barriers & (refused | BARRIER.WALL_LINE) & ~(BARRIER.ARTERIAL | BARRIER.WALL | BARRIER.RESERVED)) === 0);
    if (beside.length === 0) return false;
    merge(d, holeless(d, beside) ?? beside[0], 'scrap');
    return true;
  };
""","""    const beside = besideOf(d, met);
    if (beside.length === 0) return false;
    merge(d, holeless(d, beside) ?? beside[0], 'scrap');
    return true;
  };
  /** The last way of a bit: past the bound, to the least union (the least excess); the sort is stable, so ties stay longest edge first. */
  const goesPast = (d: Grown): boolean => {
    if (!isBit(d)) return false;
    const beside = besideOf(d, longestFirst(d)).sort((a, b) => unionCm2(d, a) - unionCm2(d, b));
    if (beside.length === 0) return false;
    merge(d, holeless(d, beside) ?? beside[0], 'scrap');
    return true;
  };
  const goes = (d: Grown): boolean => goesWithin(d) || goesPast(d);
"""),
("""(!stopped || isApart(d) || isScrap(d)) && goes(d)""","""(!stopped || isApart(d) || isScrap(d) || isBit(d)) && goes(d)"""),
])
ed('s6.json',[("""      "apartWidthM": {"value": 10, "unit": "m", "provenance": "own", "calibratable": true}
""","""      "apartWidthM": {"value": 10, "unit": "m", "provenance": "own", "calibratable": true},
      "pastBoundM2": {"value": 1000, "unit": "m2", "provenance": "own", "calibratable": true}
""")])
ed('table.ts',[
("""of river CITY 9 were —, and `open.leastM2`, under which a part of that land is no district's (`openLeastCm2`, cm²).
 */""","""of river CITY 9 were —, and `open.leastM2`, under which a part of that land is no district's (`openLeastCm2`, cm²).
 * `scrap.pastBoundM2` holds on both sides of the wall: a district under it that no neighbour takes within the merge's bound
 * goes past the bound (`pastBoundCm2`, cm²; Q388).
 */"""),
("""readonly apartScrapWidthCm: number; readonly openLeastCm2: number }""","""readonly apartScrapWidthCm: number; readonly pastBoundCm2: number; readonly openLeastCm2: number }"""),
("""* 100, openLeastCm2:""","""* 100, pastBoundCm2: t.num('scrap', 'pastBoundM2') * 10_000, openLeastCm2:"""),
("""the scraps' widths, the least land""","""the scraps' widths and the area under which one goes past the merge's bound, the least land"""),
])
ed('stage.ts',[("""      scrapWidthCm: small.scrapWidthCm,
""","""      scrapWidthCm: small.scrapWidthCm,
      pastBoundCm2: small.pastBoundCm2,
""")])
ed('types.ts',[
("""   * 'scrap', a scrap to a district across a setback line or a reservation's, or although the union has a hole; 'count',
   * the count step.
""","""   * 'scrap', a scrap to a district across a setback line or a reservation's, or although the union has a hole, or one under
   * `s6.scrap.pastBoundM2` past the band's top and floor together (read off the areas); 'count', the count step.
"""),
("""no lawful partner (outside the last wall none with which it
   * stays within the band's top and floor together)""","""no lawful partner (none with which it stays within the
   * band's top and floor together)"""),
])
