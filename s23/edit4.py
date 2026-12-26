D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
# relation.ts
p=D+'relation.ts'; s=open(p).read()
i=s.index("/** The move warnings (S18's FM2 reading"); s=s[:i].rstrip()+'\n'
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
i=s.index("// construction read and readFace's record), its body otherwise verbatim"); j=s.index("import { DRY_MOVE_CM",i)
s=s[:i]+"""// construction read and readFace's record), its body otherwise verbatim; derived.test.ts imports them all. The CITY readings
// and the local arbitration that served round S20's observer left with it (round S23, LINE 3).
// It loads in a plain tsx process: it imports definition.ts (whose simpleRing is simple.ts's) and the kernel's sources.
"""+s[j:]
sub("import { CAP_SAMPLES, clean, GRID_CM, gridOfStep, insideRings, judge, MARGIN_CM, spinesOf, type PointTruth, type TruthChain,","import { clean, judge, spinesOf, type TruthChain,")
sub("""  /** The oracle's spines and judgement (the record form's by default; the arena form passes its capped pair). */
  readonly spinesOf?: (F: readonly (readonly XY[])[], chains: readonly TruthChain[]) => ReturnType<typeof spinesOf>;
  readonly judge?: (F: readonly (readonly XY[])[], chains: readonly TruthChain[], X: readonly (readonly LatticePoint[])[], exempt: (r: readonly LatticePoint[]) => boolean | null, sp: ReturnType<typeof spinesOf>) => Verdict;
""","")
sub("""  const spinesOfA = a.spinesOf ?? spinesOf;
  const judgeA = a.judge ?? ((F, chains, X, ex, sp) => judge(F, chains, X, ex, sp));
  const sp2 = spinesOfA(Fr, truth);
""","""  const sp2 = spinesOf(Fr, truth);
""")
s=s.replace("judgeA(","judge(")
open(p,'w').write(s)
# definition.ts
p=D+'definition.ts'; s=open(p).read()
i=s.index("/** A uniform grid of boxes: the items whose box lies within r of a point. */"); s=s[:i].rstrip()+'\n'
sub("""// end vertices read the same way for the end rule, onFrame := the end vertex lies on the arena's FRAME RING (an edge of
// level 0 carrying a row of the role `margin`, the role every stage lays the frame ring with). Then the oracle's own
// spinesOf and judgement, CAPPED (S18R-10 (2)): each chain's buffer pieces kept where they meet F's box grown by
// MARGIN_CM (a piece is within its half-width of the chain, so the pieces left out are farther than the margin from every
// point of F), bucketed with F's and X's segments on a uniform grid, and the samples per face capped at CAP_SAMPLES (the
// step max(GRID_CM, √(area ⁄ CAP_SAMPLES))). It imports nothing of arr/ beyond the two constants above.
""","""// end vertices read the same way for the end rule, onFrame := the end vertex lies on the arena's FRAME RING (an edge of
// level 0 carrying a row of the role `margin`, the role every stage lays the frame ring with). The oracle's own spinesOf and
// judge (above, uncapped) then read it. It imports nothing of arr/ beyond the two constants above. (Round S20's capped
// judgement and its truth at one point had no reader but the observer and left with it: round S23, LINE 3.)
""")
sub("""/** The samples per face the arena form judges at most (the step grows above GRID_CM to keep under it). */
export const CAP_SAMPLES = 4000;

""","")
sub("""  readonly frameSideEnds: string[];
  /** The sample step and F's area (cm²). */
  readonly step: number;
  readonly area: number;
}""","""  readonly frameSideEnds: string[];
}""")
sub(""" * with their widths and ends, the end rule's chains through their ends, and the sample step — or why F is unjudged.""",""" * with their widths and ends, and the end rule's chains through their ends — or why F is unjudged.""")
sub("""  let area = 0;
  for (const r of F) for (let i = 0; i < r.length; i += 1) area += r[i].x * r[(i + 1) % r.length].y - r[(i + 1) % r.length].x * r[i].y;
  area = Math.abs(area) / 2;
  return { ok: true, value: { F, chains: truth, frameSideEnds: [...frameSideEnds], step: Math.max(GRID_CM, Math.sqrt(area / CAP_SAMPLES)), area } };
""","""  return { ok: true, value: { F, chains: truth, frameSideEnds: [...frameSideEnds] } };
""")
# LINE 5
sub("""// that pass a route vertex of F only (vertex-only), kept""","""// that pass a route vertex of F only (vertex-only), kept""")
sub("""// F's SPINES: the chains whose placed route carries a route edge of F within HOT_PIXEL_CM (edge spines), and the chains
""","""// F's SPINES: the chains whose placed route carries a route edge of F within 2 · HOT_PIXEL_CM (edge spines; two hot pixels,
// for both are rounded: F's vertex, and the recorded route's own vertex where a later lane landed — Q295, a street lost at
// 0.71 cm that stood 0.66 cm from its line on one side and past the pixel on the other), and the chains
""")
sub("""        const da = toPolyline(a, route, c.closed);
        if (da <= HOT_PIXEL_CM) touches = true;
        if (da <= HOT_PIXEL_CM && toPolyline(b, route, c.closed) <= HOT_PIXEL_CM && toPolyline({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, route, c.closed) <= HOT_PIXEL_CM) carries = true;
""","""        const da = toPolyline(a, route, c.closed);
        if (da <= HOT_PIXEL_CM) touches = true;
        // both points are rounded: F's vertex, and the recorded route's own T vertex (Q295)
        const on = 2 * HOT_PIXEL_CM;
        if (da <= on && toPolyline(b, route, c.closed) <= on && toPolyline({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, route, c.closed) <= on) carries = true;
""")
open(p,'w').write(s)
