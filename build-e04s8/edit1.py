import re
R='/home/user/maps-architecture/plat/packages/layout/src/districts/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)

sub('s6.json',[(
''' On 31 CITY towns the scraps end at 18.2 m and the next compartment is 37 m"}
    },''',
''' On 31 CITY towns the scraps end at 18.2 m and the next compartment is 37 m"},
      "apartWidthM": {"value": 10, "unit": "m", "provenance": "own", "calibratable": true, "note": "a ribbon town: widthM's place for a district outside the last wall no face of which meets the wall's line, read on its own outline; a row of plots one plot deep along the wall is no scrap (at 20 m two rows of river CITY 9 were)"}
    },
    "open": {
      "leastM2": {"value": 1000, "unit": "m2", "provenance": "own", "calibratable": true, "note": "a ribbon town: a part of the land outside the last wall under this (one of the grower's compartments) is no district's; it is the hinterland's"}
    },''')])

sub('table.ts',[
('the scraps\' width, the wards\' reach,','the scraps\' widths, the least land outside a wall that is a district\'s, the wards\' reach,'),
('''/** S6's own cells of the small districts and the wards' seats (Q217), in cm. */
export function mergeCells(t: Table = s6Table()): { readonly scrapWidthCm: number; readonly wardReachCm: number } {
  return { scrapWidthCm: t.num('scrap', 'widthM') * 100, wardReachCm: t.num('ward', 'reachM') * 100 };
}
''','''/** S6's own cells of the small districts and the wards' seats (Q217), in cm; the last two are a ribbon town's (outside its last wall), the least land in cm². */
export function mergeCells(t: Table = s6Table()): { readonly scrapWidthCm: number; readonly wardReachCm: number; readonly apartScrapWidthCm: number; readonly openLeastCm2: number } {
  return { scrapWidthCm: t.num('scrap', 'widthM') * 100, wardReachCm: t.num('ward', 'reachM') * 100, apartScrapWidthCm: t.num('scrap', 'apartWidthM') * 100, openLeastCm2: t.num('open', 'leastM2') * 10_000 };
}
''')])

sub('grow.ts',[
('''//     none of these takes stays, and is reported when below the floor;
''','''//     none of these takes stays, and is reported when below the floor;
//   * with \`apart\` given (a town whose last stage is a ribbon outside its wall), a district whose seed face it holds stands
//     beside N_d: neither the floor's stop nor the count step counts it, and the count step moves none; below the floor it
//     merges with an apart neighbour as any small one, whatever the stop says. Its scraps are thinner than
//     \`apartScrapWidthCm\` where no face of it meets the wall's line (else \`scrapWidthCm\`, as inside), its edge read as its own
//     outline: a way that ends inside one of its faces is no edge of it. A district seeded in a loose ring (\`alone\`)
//     crosses no street: the two sides of a main road there are two districts;
'''.replace('\\`','`')),
('''  /** With `count`: the wall strip that owns face i''','''  /** With `count`: the faces outside the last wall of a ribbon town; a district seeded on one stands beside N_d (default: none does). */
  readonly apart?: (i: number) => boolean;
  /** With `apart`: the scrap's width of an apart district that meets no wall line (`s6.scrap.apartWidthM`; default `scrapWidthCm`). */
  readonly apartScrapWidthCm?: number;
  /** With `count`: the faces of the loose rings; a district seeded on one merges across no street (default: every one may). */
  readonly alone?: (i: number) => boolean;
  /** With `count`: the wall strip that owns face i'''),
('''  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && 2 * d.areaCm2 < width * d.perimeterCm;
''','''  const isApart = (d: Grown): boolean => opts.apart?.(d.seed.face) ?? false;
  const isAlone = (d: Grown): boolean => opts.alone?.(d.seed.face) ?? false;
  /** The length of the edges with face i on both sides, each side once: a way that ends inside it. */
  const spurCm = (i: number): number => {
    let sum = 0;
    for (const ring of g.rings[i]) {
      for (const h of ring) if (g.halfFace.get(h ^ 1) === i) sum += edgeLength(g.plat, h);
    }
    return sum;
  };
  const meetsWall = (d: Grown): boolean => d.faces.some((i) => (g.ringBarriers[i] & BARRIER.WALL_LINE) !== 0);
  /** Is `d` thinner than a scrap's width? An apart district by its own width and outline (see the module comment). */
  const thin = (d: Grown): boolean => {
    if (!isApart(d)) return 2 * d.areaCm2 < width * d.perimeterCm;
    const least = meetsWall(d) ? width : (opts.apartScrapWidthCm ?? width);
    return 2 * d.areaCm2 < least * d.faces.reduce((sum, i) => sum - spurCm(i), d.perimeterCm);
  };
  const isScrap = (d: Grown): boolean => opts.count !== undefined && plain(d) && d.areaCm2 < floor && thin(d);
'''),
('''    if (opts.count === undefined || !plain(d)) return false;
    const street = holeless(d, met.filter((m) => (m.barriers & refused & ~BARRIER.ARTERIAL) === 0));''',
'''    if (opts.count === undefined || !plain(d)) return false;
    const street = isAlone(d) ? undefined : holeless(d, met.filter((m) => (m.barriers & refused & ~BARRIER.ARTERIAL) === 0));'''),
('''    const solid = standing.filter((d) => !isScrap(d)).length;''','''    const solid = standing.filter((d) => !isApart(d) && !isScrap(d)).length;'''),
('''    if (!small.some((d) => (!stopped || isScrap(d)) && goes(d))) break;''','''    if (!small.some((d) => (!stopped || isApart(d) || isScrap(d)) && goes(d))) break;'''),
('''  // The count step: beyond N_d + 1 one pair merges at a time.
  while (opts.count !== undefined && alive().length > opts.count + 1) {''','''  // The count step: beyond N_d + 1 one pair merges at a time, the districts beside N_d neither counted nor moved.
  const counted = (): Grown[] => alive().filter((d) => !isApart(d));
  while (opts.count !== undefined && counted().length > opts.count + 1) {'''),
('''    for (const d of alive()) {
      if (!plain(d)) continue;''','''    for (const d of counted()) {
      if (!plain(d) || isAlone(d)) continue;'''),
('''        const t = byOrder.get(m.order) as Grown;
        const unionCm2''','''        const t = byOrder.get(m.order) as Grown;
        if (isApart(t)) continue;
        const unionCm2'''),
("import { BARRIER, boundaryLoops, EDGE_TEST_BARRIERS, faceLineage,","import { BARRIER, boundaryLoops, EDGE_TEST_BARRIERS, edgeLength, faceLineage,"),
])
sub('faces.ts',[('''function edgeLength(p: Plat''','''/** An edge's length (cm), from its half-edge. */
export function edgeLength(p: Plat''')])

sub('types.ts',[
('''  /** The settlement's land A (ha), N_d and the band (ha). */''','''  /** The land A of the count law (ha), N_d and the band (ha): the settlement's, in a ribbon town the land inside its last wall. */'''),
('''  readonly districts: number;
''','''  /** Every district that stands, those of `apart` among them. */
  readonly districts: number;
  /**
   * A ribbon town's districts outside its last wall, those of the loose rings among them, beside N_d: their seed orders,
   * ascending. Empty in every other town.
   */
  readonly apart: readonly number[];
  /** A ribbon town's land outside its last wall in parts too small for a district (`s6.open.leastM2`), left to the hinterland: how many parts, their area. */
  readonly leftOpen: { readonly parts: number; readonly areaCm2: number };
'''),
('''no claimable face left, no seat within the wards' reach, or beyond the wards' limit. */''','''no claimable face left, no seat within the wards' reach, beyond the wards' limit, or outside a ribbon town's last wall. */'''),
('''  /** Coarse faces inside the perimeter that neither a district holds nor a strip took (0: containment by construction). */''','''  /** Coarse faces inside the perimeter that neither a district holds nor a strip took, but for those of `leftOpen` (0: containment by construction). */'''),
])

sub('stage.ts',[
('''//   1. the perimeter (`settlementPerimeter`, a value computed before the batch) inserted as a closed chain carrying
//      `district_bound` on the hinterland pseudo-district's id;
''','''//   1. the perimeter (`settlementPerimeter`, a value computed before the batch) inserted as a closed chain carrying
//      `district_bound` on the hinterland pseudo-district's id, and each loose ring (`S6Input.loose`) as one of its own;
'''),
('''//      N_d and the band by the count law (C-0245 (16));
''','''//      N_d and the band by the count law (C-0245 (16)). In a RIBBON TOWN — its last stage with land unwalled and outside a
//      wall (`S6Input.ribbon`), which is its own perimeter, with no offset — A is the land inside the last wall alone, and
//      the seeds stand there; the land outside is the leftover rule's, its districts beside N_d (`S6Report.apart`), and a part
//      of it too small for a district is left to the hinterland (`S6Report.leftOpen`);
'''),
('''  /** The last stage's boundary (counter-clockwise lattice ring): the perimeter is offset from it. */
  readonly boundary: readonly LatticePoint[];
''','''  /** The last stage's boundary (counter-clockwise lattice ring): the perimeter is offset from it. */
  readonly boundary: readonly LatticePoint[];
  /**
   * The last stage with land is unwalled and has a wall before it (a ribbon along the gate roads, M0-c-04's
   * `StageBoundary.ribbon`): its boundary is the perimeter itself, with no offset, and with a wall line in `walls` the count
   * law reads the land inside the last of them alone. Absent or false: the perimeter lies the cell's offset out, the law reads
   * all the land.
   */
  readonly ribbon?: boolean;
  /**
   * Rings of land beside the last stage's boundary, each counter-clockwise, simple, clear of the boundary and of each other:
   * what lies in one is the town's, what lies between them the hinterland's. The land on each side of a main road in one is
   * a district of its own, however small.
   */
  readonly loose?: readonly (readonly LatticePoint[])[];
'''),
('''   * Every enceinte's wall line (each walled growth stage's, C-0257): a district''','''   * Every enceinte's wall line (each walled growth stage's, in stage order, C-0257): a district'''),
('''    workLimit: s6WorkLimit(p, perimeter.length, wl),
  };
''','''    workLimit: s6WorkLimit(p, loose.reduce((n, r) => n + r.length, perimeter.length), wl),
  };
'''),
('''  const turnLimit = input.turnLimit ?? growerTurnLimit(p, wl);
''','''  const turnLimit = input.turnLimit ?? growerTurnLimit(p, wl);
  const loose = input.loose ?? [];
'''),
('''    if (!per.ok) return err(per.code, `S6: the perimeter: ${per.detail}`);
''','''    if (!per.ok) return err(per.code, `S6: the perimeter: ${per.detail}`);
    for (const ring of loose) {
      const l = insertChain(o, ring, [{ role: 'district_bound', entity: hinterland }], 'mandatory', { closed: true });
      if (!l.ok) return err(l.code, `S6: a loose ring: ${l.detail}`);
    }
'''),
('''    const claimable = g.faces.map((f) => s6Takes(f, 'inside'));
    let landCm2 = 0;
    g.faces.forEach((f, i) => {
      if (claimable[i]) landCm2 += f.areaCm2;
    });
''','''    const small = mergeCells(s6t);
    const claimable = g.faces.map((f) => s6Takes(f, 'inside'));
    // a ribbon town: the land outside its last wall, less the parts too small for a district, which are the hinterland's
    const lastWall = input.ribbon === true ? input.walls?.at(-1)?.line : undefined;
    const beyond = g.faces.map((_, i) => lastWall !== undefined && claimable[i] && !faceInRing(g, i, lastWall));
    const open = g.faces.map(() => false);
    const leftOpen = { parts: 0, areaCm2: 0 };
    for (const part of compartments(g, beyond)) {
      const areaCm2 = part.reduce((sum, i) => sum + g.faces[i].areaCm2, 0);
      if (areaCm2 >= small.openLeastCm2) continue;
      leftOpen.parts += 1;
      leftOpen.areaCm2 += areaCm2;
      for (const i of part) {
        open[i] = true;
        claimable[i] = false;
      }
    }
    // the count law's land, where every one of the N_d seeds stands: all of it, in a ribbon town what the last wall holds
    const counted = claimable.map((c, i) => c && !beyond[i]);
    let landCm2 = 0;
    g.faces.forEach((f, i) => {
      if (counted[i]) landCm2 += f.areaCm2;
    });
'''),
('''    const small = mergeCells(s6t);
    const placed = placeSeeds(g, claimable, input.features, law.n, cells.rate, law.bandHa[0] * HA_CM2, { reachCm: small.wardReachCm, limit: wardLimit(law.n, cells) });
''','''    // a feature whose point lies outside a ribbon town's last wall has no place among them: no seed is set across the wall
    const inside = lastWall === undefined ? input.features : input.features.filter((f) => !standsOutside(f, lastWall));
    const placed = placeSeeds(g, counted, inside, law.n, cells.rate, law.bandHa[0] * HA_CM2, { reachCm: small.wardReachCm, limit: wardLimit(law.n, cells) });
    const seeded = new Set(placed.seeds.map((s) => s.feature));
'''),
('''      stripOf: (i) => stripOwnerOf(g.faces[i]),
    });
''','''      stripOf: (i) => stripOwnerOf(g.faces[i]),
      ...(lastWall === undefined ? {} : { apart: (i: number) => beyond[i], apartScrapWidthCm: small.apartScrapWidthCm }),
      ...(loose.length === 0 ? {} : { alone: (i: number) => loose.some((ring) => faceInRing(g, i, ring)) }),
    });
'''),
('''    const outside = g.faces.filter((f) => s6Takes(f, 'outside')).map((f) => f.face);
''','''    const outside = g.faces.filter((f, i) => open[i] || s6Takes(f, 'outside')).map((f) => f.face);
'''),
('''      return s6Takes(g.faces[i], 'outside') ? hinterland : null;
''','''      return open[i] || s6Takes(g.faces[i], 'outside') ? hinterland : null;
'''),
('''      if (f.side === 'outside' && !f.water) return;
''','''      if (open[i] || (f.side === 'outside' && !f.water)) return;
'''),
('''      seedsDropped: placed.dropped,
''','''      seedsDropped: input.features.filter((f) => !seeded.has(f.id)).map((f) => f.id),
'''),
('''      districts: L,
      unowned,
''','''      districts: L,
      apart: alive.filter((d) => beyond[d.seed.face]).map((d) => d.seed.order).sort((a, b) => a - b),
      leftOpen,
      unowned,
'''),
('''  const per = settlementPerimeterRung(input.boundary, input.kernel, { ...(input.frame''','''  const per = settlementPerimeterRung(input.boundary, input.kernel, { ...(input.ribbon === true ? { offsetCm: 0 } : {}), ...(input.frame'''),
("import { faceInRing, placeSeeds } from './seeds.js';","import { compartments, faceInRing, placeSeeds, ringDist2, SIDE_DECISIVE_CM } from './seeds.js';"),
('''/** The batch's work limit (§5.1 (5)): the insert counters' laws over the arena's live vertices (and the perimeter's, twice)''','''/** Does a feature's point lie outside `wall`, farther from the line than a face's side is read at (a bridgehead on the far bank)? */
function standsOutside(f: SeedFeature, wall: readonly XY[]): boolean {
  const a = f.anchor;
  return a.kind === 'point' && !insideRing(wall, a.at) && ringDist2(wall, a.at) > SIDE_DECISIVE_CM * SIDE_DECISIVE_CM;
}

/** The batch's work limit (§5.1 (5)): the insert counters' laws over the arena's live vertices (and the perimeter's, twice)'''),
])
sub('seeds.ts',[('''function ringDist2(''','''export function ringDist2(''')])
sub('perimeter.ts',[('''// offset outward by the ribbon regime's block-depth band top (50 m, `district.perimeter.offsetM`) and rounded — the
''','''// offset outward by the ribbon regime's block-depth band top (50 m, `district.perimeter.offsetM`; nothing where that stage is
// itself a ribbon outside a wall, which holds that depth: `offsetCm` 0, the boundary itself) and rounded — the
''')])
