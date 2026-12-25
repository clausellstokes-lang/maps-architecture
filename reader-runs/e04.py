def edit(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/districts/types.ts',[("""  readonly scraps: { readonly toStrips: number;""","""  /**
   * A ribbon town's: the seed orders of the standing districts outside its last wall, ascending; `landHa`, `nd` and `bandHa` are then
   * the land's inside it. Empty for every other town.
   */
  readonly apart: readonly number[];
  /** A ribbon town's: the pieces of land outside the last wall too small for a district, which the hinterland keeps, and their area. */
  readonly slivers: { readonly count: number; readonly areaCm2: number };
  readonly scraps: { readonly toStrips: number;""")])
edit('src/districts/grow.ts',[
("""  /** The barrier bits a seed kind may cross""","""  /**
   * With `count`: the faces outside the last wall of a town whose last stage is a ribbon. A district seeded on one is apart: neither the
   * floor's stop nor the count step counts it, the stop does not hold it and the count step merges none. One that touches the wall's
   * line nowhere is a scrap only under `scrapWidthCm`. Absent: no district is apart.
   */
  readonly apart?: { readonly face: (i: number) => boolean; readonly scrapWidthCm: number };
  /** The barrier bits a seed kind may cross"""),
("""  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && 2 * d.areaCm2 < width * d.perimeterCm;
""","""  const isApart = (d: Grown): boolean => opts.apart?.face(d.seed.face) === true;
  /** Under what width a small district is a scrap: a row of plots outside the wall is a thin one, and none. */
  const widthOf = (d: Grown): number => (opts.apart !== undefined && isApart(d) && d.faces.every((i) => (g.ringBarriers[i] & BARRIER.WALL_LINE) === 0) ? opts.apart.scrapWidthCm : width);
  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && 2 * d.areaCm2 < widthOf(d) * d.perimeterCm;
"""),
("""    const solid = standing.filter((d) => !isScrap(d)).length;""","""    const solid = standing.filter((d) => !isScrap(d) && !isApart(d)).length;"""),
("""(!stopped || isScrap(d)) && goes(d)""","""(!stopped || isScrap(d) || isApart(d)) && goes(d)"""),
("""  while (opts.count !== undefined && alive().length > opts.count + 1) {""","""  while (opts.count !== undefined && alive().filter((d) => !isApart(d)).length > opts.count + 1) {"""),
("""      if (!plain(d)) continue;
""","""      if (!plain(d) || isApart(d)) continue;
"""),
("""        const t = byOrder.get(m.order) as Grown;
        const unionCm2""","""        const t = byOrder.get(m.order) as Grown;
        if (isApart(t)) continue;
        const unionCm2"""),
])
edit('src/districts/stage.ts',[
("import { faceInRing, placeSeeds } from './seeds.js';","import { compartments, faceInRing, placeSeeds } from './seeds.js';"),
("""  /** The frame rectangle (counter-clockwise): the perimeter is clipped to it. */""","""  /**
   * Is the last stage with land unwalled, outside a wall (its boundary's own `ribbon`)? The perimeter is then its edge itself, and with
   * a line in `walls` the law of the districts reads the land inside the last of them. Absent: no.
   */
  readonly ribbon?: boolean;
  /** The frame rectangle (counter-clockwise): the perimeter is clipped to it. */"""),
("""/** The counters of S6's batch""","""/** A piece of a ribbon's land under this (cm²) is no district's: the hinterland keeps it. */
const SLIVER_CM2 = 10_000_000;
/** The width under which a small district outside the last wall is a scrap, where it does not touch the wall's line (cm). */
const APART_SCRAP_WIDTH_CM = 1_000;

/** The counters of S6's batch"""),
("""    let landCm2 = 0;
    g.faces.forEach((f, i) => {
      if (claimable[i]) landCm2 += f.areaCm2;
    });""","""    // A ribbon town: the faces outside the last wall, and the scraps of land there that no district takes.
    const lastWall = input.ribbon === true ? input.walls?.[input.walls.length - 1]?.line : undefined;
    const inLast = new Map<number, boolean>();
    const beyond = (i: number): boolean => lastWall !== undefined && !faceInRing(g, i, lastWall, inLast);
    const sliver = new Set<number>();
    const slivers = { count: 0, areaCm2: 0 };
    if (lastWall !== undefined) {
      for (const c of compartments(g, claimable.map((on, i) => on && beyond(i)))) {
        const a = c.reduce((sum, i) => sum + g.faces[i].areaCm2, 0);
        if (a >= SLIVER_CM2) continue;
        slivers.count += 1;
        slivers.areaCm2 += a;
        for (const i of c) {
          sliver.add(i);
          claimable[i] = false;
        }
      }
    }
    const counted = claimable.map((on, i) => on && !beyond(i));
    let landCm2 = 0;
    g.faces.forEach((f, i) => {
      if (counted[i]) landCm2 += f.areaCm2;
    });"""),
("placeSeeds(g, claimable, input.features","placeSeeds(g, counted, input.features"),
("""      stripOf: (i) => stripOwnerOf(g.faces[i]),
""","""      stripOf: (i) => stripOwnerOf(g.faces[i]),
      ...(lastWall === undefined ? {} : { apart: { face: beyond, scrapWidthCm: APART_SCRAP_WIDTH_CM } }),
"""),
("""    const outside = g.faces.filter((f) => s6Takes(f, 'outside')).map((f) => f.face);""","""    const outside = g.faces.filter((f, i) => s6Takes(f, 'outside') || sliver.has(i)).map((f) => f.face);"""),
("""      return s6Takes(g.faces[i], 'outside') ? hinterland : null;""","""      return s6Takes(g.faces[i], 'outside') || sliver.has(i) ? hinterland : null;"""),
("""      if (f.side === 'outside' && !f.water) return;""","""      if ((f.side === 'outside' && !f.water) || sliver.has(i)) return;"""),
("""      unowned,
      scraps,""","""      unowned,
      apart: alive.map((d) => d.seed).filter((s) => beyond(s.face)).map((s) => s.order).sort((a, b) => a - b),
      slivers,
      scraps,"""),
("""{ ...(input.frame === undefined ? {} : { frame: input.frame }), ...(input.tables""","""{ ...(input.frame === undefined ? {} : { frame: input.frame }), ...(input.ribbon === true ? { offsetCm: 0 } : {}), ...(input.tables"""),
])
