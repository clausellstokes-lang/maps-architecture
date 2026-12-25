import re
R='/home/user/maps-architecture/plat/packages/layout/src/enceinte/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)

sub('water.ts',[
("""trace that is committed already.
 */
export function crossWater(ring: readonly LatticePoint[], pins: ReadonlySet<string>, waters: readonly WaterRing[], near?: VerticesIn, band?: BankRouteBand): { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string> } {""",
"""trace that is committed already. `shores` is each graze's stretch of bank, in boundary order (C-0700): the points from
 * where the boundary meets the bank to where it leaves it. A crossing gives none, neither its chord nor a walk along a bank.
 */
export function crossWater(ring: readonly LatticePoint[], pins: ReadonlySet<string>, waters: readonly WaterRing[], near?: VerticesIn, band?: BankRouteBand): { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string>; shores: LatticePoint[][] } {"""),
("return { ring: r.ring, crossings: r.crossings, keep: r.keep };","return { ring: r.ring, crossings: r.crossings, keep: r.keep, shores: r.shores };"),
("along: ReadonlySet<number>): { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string>; again: readonly number[] } {","along: ReadonlySet<number>): { ring: LatticePoint[]; crossings: WaterCrossing[]; keep: Set<string>; shores: LatticePoint[][]; again: readonly number[] } {"),
("return { ring: [...ring], crossings: [], keep, again: [] };","return { ring: [...ring], crossings: [], keep, shores: [], again: [] };"),
("  const crossings: WaterCrossing[] = [];\n  const ringOf","  const crossings: WaterCrossing[] = [];\n  const shores: LatticePoint[][] = [];\n  const ringOf"),
("""        keep.add(`${String(end.x)},${String(end.y)}`);
        continue;""","""        keep.add(`${String(end.x)},${String(end.y)}`);
        shores.push([entry, ...arc.vertices, end]);
        continue;"""),
("return { ring: placed, crossings: settled, keep, again };","return { ring: placed, crossings: settled, keep, shores, again };"),
("return { ring: swapped(out, crossings, settled), crossings: settled, keep: keptOf(keep, crossings, settled), again: [] };","return { ring: swapped(out, crossings, settled), crossings: settled, keep: keptOf(keep, crossings, settled), shores, again: [] };"),
("return { ring: placed, crossings: settled, keep: keptOf(keep, crossings, settled), again: [] };","return { ring: placed, crossings: settled, keep: keptOf(keep, crossings, settled), shores, again: [] };"),
])

sub('plane.ts',[
("""/**
 * An upper bound on the largest distance from the closed ring""","""/**
 * An open line as a closed ring that runs there and back over it: `sideDeparture` and `sideHolds` read closed rings, and
 * the chord between the line's two ends is no part of it.
 */
export function thereAndBack<T extends XY>(line: readonly T[]): T[] {
  return [...line, ...line.slice(1, -1).reverse()];
}

/**
 * An upper bound on the largest distance from the closed ring"""),
])

sub('types.ts',[
("""  /** The water crossings the course returned (not the streets'). */
  readonly crossings: readonly WaterCrossing[];
""","""  /** The water crossings the course returned (not the streets'). */
  readonly crossings: readonly WaterCrossing[];
  /** The stretches of bank that stand for the edge in the band (`Course.shores`; C-0700); empty where the edge follows none. */
  readonly shores: readonly (readonly LatticePoint[])[];
"""),
("""  /** The largest distance of the committed trace from the boundary as given (cm), within `DEPARTURE_TOL_CM` below the exact value (N-7): ≤ the band (C-0232). */""",
"""  /**
   * The largest distance of the committed trace from the boundary as given (cm), within `DEPARTURE_TOL_CM` below the exact
   * value (N-7): ≤ the band (C-0232), but where a side keeps it to a bank that stands for the boundary (C-0700).
   */"""),
])

sub('commit.ts',[
("crossings: c.crossings } }, report","crossings: c.crossings, shores: c.shores } }, report"),
(""" The
 * refusal given back is the second form's. The fifth argument was the pull's cost surface: it is read no more, and stands
 * until growth/boundary.ts stops handing `undefined` for it. The warnings are the batch's, one entry a code, the trace's
 * first.
 */""",""" The
 * refusal given back is the second form's. The warnings are the batch's, one entry a code, the trace's first.
 */"""),
])

sub('rungs.ts',[
(""" * the boundary `ring` (§4.2 S3 (9)'s 40 m; `bandBreaches`, C-0232 (2)); else what fails, in that order (C-0226 (6)).
 */""",""" * the boundary `ring` (§4.2 S3 (9)'s 40 m; `bandBreaches`, C-0232 (2)) or of one of the stretches of bank that stand for
 * it (`shores`, C-0700); else what fails, in that order (C-0226 (6)).
 */"""),
("core: readonly (readonly XY[])[], wet?: WetSides): 'self","core: readonly (readonly XY[])[], wet?: WetSides, shores: readonly (readonly XY[])[] = []): 'self"),
("  return bandBreaches(cand, ring, bandLimit(bandCm)).length > 0 ? 'band' : null;","""  const limit = bandLimit(bandCm);
  const banks = shores.map(thereAndBack);
  return bandBreaches(cand, ring, limit).some((i) => !banks.some((b) => sideHolds(cand[i], cand[i + 1 === cand.length ? 0 : i + 1], b, limit))) ? 'band' : null;"""),
("openRing, selfTouches, TOUCH_CM }","openRing, selfTouches, sideHolds, thereAndBack, TOUCH_CM }"),
])

sub('trace.ts',[
("""// §4.2 S3 (9)'s band (40 m from the boundary as given, never the ring after the water splice) is held on every side by
// the smoothing""","""// Where the boundary runs in a water and comes back to the bank it left, the trace follows that bank, and the stretch of
// bank stands for the boundary in the band (C-0700; `crossWater`'s `shores`, or the laid line's): a side keeps the band when
// the whole of it lies within 40 m of the boundary or the whole of it within 40 m of one such stretch.
// §4.2 S3 (9)'s band (40 m from the boundary as given, never the ring after the water splice) is held on every side by
// the smoothing"""),
("sideDeparture, sideHolds, TOUCH_CM }","sideDeparture, sideHolds, thereAndBack, TOUCH_CM }"),
("[key(c.entry), key(c.exit)])) };\n","[key(c.entry), key(c.exit)])), shores: laid.shores };\n  // The stretches of bank that stand for the boundary in the band, each as a closed ring (C-0700).\n  const banks = crossed.shores.map(thereAndBack);\n"),
("gatePins, core, ring0, band, cells, barred, wet) :","gatePins, core, ring0, banks, band, cells, barred, wet) :"),
("""  // A side the bound does not clear is measured: the bound adds 5 cm, and a short side at 39.95 m keeps the band.
  const over = bandBreaches(line, ring0, limit).filter((i) => sideDeparture(line[i], line[i + 1 === line.length ? 0 : i + 1], ring0, limit) > limit);
""","""  // A side the bound does not clear is measured: the bound adds 5 cm, and a short side at 39.95 m keeps the band.
  const over = bandBreaches(line, ring0, limit).filter((i) => [ring0, ...banks].every((r) => sideDeparture(line[i], line[i + 1 === line.length ? 0 : i + 1], r, limit) > limit));
"""),
("""ring0, proofBand) > proofBand)
""","""ring0, proofBand) > proofBand && banks.every((r) => sideDeparture(q, placed[i + 1 === placed.length ? 0 : i + 1], r, proofBand) > proofBand))
"""),
("""!sideHolds(q, placed[i + 1 === placed.length ? 0 : i + 1], ring0, proofBand));""","""![ring0, ...banks].some((r) => sideHolds(q, placed[i + 1 === placed.length ? 0 : i + 1], r, proofBand)));"""),
("core: readonly LatticePoint[][], ring0: readonly LatticePoint[], band: number, cells: WallCells, barred: readonly Polygon[], wet: ReturnType<typeof wetSides>)","core: readonly LatticePoint[][], ring0: readonly LatticePoint[], banks: readonly (readonly XY[])[], band: number, cells: WallCells, barred: readonly Polygon[], wet: ReturnType<typeof wetSides>)"),
("simplifiedInBand(un.value, ring0, band, cells, barred, pins, floorAt)","simplifiedInBand(un.value, ring0, band, cells, barred, pins, floorAt, banks)"),
("rungVerdict(cand, ring0, band, core, wet) ??","rungVerdict(cand, ring0, band, core, wet, shores) ??"),
("simplifiedInBand(line, ring0, band, cells, barred, pins, floorAt)","simplifiedInBand(line, ring0, band, cells, barred, pins, floorAt, banks)"),
("/** `simplifyInBand` with the kernel's refusal, its code and text, where that is why there is no line (C-0650). */","""/**
 * `simplifyInBand` with the kernel's refusal, its code and text, where that is why there is no line (C-0650); `banks` the
 * closed rings of the banks that stand for the boundary: a side proved to keep the band of one of them holds (C-0700).
 */"""),
("pins: ReadonlySet<string>, floors?: ReadonlyMap<string, number>): { readonly line","pins: ReadonlySet<string>, floors?: ReadonlyMap<string, number>, banks: readonly (readonly XY[])[] = []): { readonly line"),
("      if (sideHolds(a, b, ring, limit)) continue;","      if (sideHolds(a, b, ring, limit) || banks.some((r) => sideHolds(a, b, r, limit))) continue;"),
])
