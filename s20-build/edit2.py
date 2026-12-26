R='/home/user/maps-architecture/plat/packages/layout/src/'
s=open(R+'growth/boundary.ts').read()
i=s.index("  type Rings = readonly"); j=s.index("/** The re-settled field and the nodes the new roads lowered. */")
s=s[:i]+"""  type Rings = readonly (readonly LatticePoint[])[];
  const wall = ccw(openRing(of.wall));
  let refusal: KernelResult<never> | null = null;
  const over = (op: 'difference' | 'intersection' | 'union', a: Rings, b: Rings): Rings => {
    const r = k.geom.booleans(op, a.map((x) => x.slice()), b.map((x) => x.slice()), 'nonzero');
    if (r.ok) return r.value;
    refusal ??= err(r.code, `the town's outline: ${r.detail}`);
    return [];
  };
  const outer = (rings: Rings): Rings => rings.filter((r) => area2Of(r) > 0);
  const largest = (rings: Rings): readonly LatticePoint[] => outer(rings).reduce((m, r) => (area2Of(r) > area2Of(m) ? r : m), []);
  /** The ring without its vertices on the chords, where it is still a simple one. */
  const bare = (ring: readonly LatticePoint[]): LatticePoint[] => {
    const less = ring.filter((p) => !of.chords.some((c) => onChord(p, c)));
    return less.length < ring.length && ringIsSimple(less) ? less : ring.slice();
  };
  let ring = edge;
  if (outer(over('difference', [wall], [edge])).length > 0) {
    ring = largest(over('union', [edge], [wall]));
    const passed = of.chords.filter((c) => passesChord(edge, c));
    const wet = passed.length === 0 ? [] : outer(over('intersection', over('difference', [edge], [wall]), of.water));
    const held = wet.length === 0 ? [] : of.dry.filter((p) => insideRing(edge, p) && !insideRing(wall, p, true));
    let own: Rings = [edge];
    for (const piece of wet.filter((r) => r.some((p) => passed.some((c) => onChord(p, c))))) {
      const less = over('difference', own, [piece]);
      const without = largest(over('union', less, [wall]));
      if (!held.every((p) => insideRing(without, p, true))) continue;
      [own, ring] = [less, without];
    }
  }
  if (refusal !== null) return refusal;
  return ring.length === 0 ? err('E_INVARIANT', "the town's outline: the last stage's edge and the last wall have no ring together") : ok(bare(ring));
}

"""+s[j:]
open(R+'growth/boundary.ts','w').write(s)

f=R+'pipeline/base.ts'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("import type { StageBoundary } from '../growth/boundary.js';","import { townOutline, type StageBoundary } from '../growth/boundary.js';")
r(""" * ribbon outside a wall and its loose clusters' rings, and the wall lines.
 */
function growthOutlines(state: GrowthState, commit: S3Commit): { outlines: LatticePoint[][]; boundary: LatticePoint[]; ribbon: boolean; loose: StageBoundary['loose']; walls: WallLine[] } | null {""",""" * ribbon outside a wall and its loose clusters' rings, and the wall lines.
 */
function growthOutlines(state: GrowthState, commit: S3Commit): { outlines: LatticePoint[][]; last: StageBoundary; ribbon: boolean; loose: StageBoundary['loose']; walls: WallLine[] } | null {""")
r("  return { outlines, boundary: last.set.outline.slice(), ribbon:","  return { outlines, last, ribbon:")
r("""/**
 * S6's input as the base composes it from S3's, S4's and S5's records (C-0264 (5)), on the run's tables view: S6 and its
 * sited features read the view every stage reads through the context (Q99, J480; x-04 S2, C-0464), never a view of
 * their own.
 */""","""/**
 * The town's outline (M0-c-04 S20): the last stage's edge, and where the town has land outside its last wall that edge with all the
 * land the wall holds (../growth/boundary.ts `townOutline`), the wall's water gates read from the trace that laid it.
 */
function outlineOfTown(input: S6In, o: { readonly last: StageBoundary; readonly ribbon: boolean; readonly walls: readonly WallLine[] }, kernel: Kernel): KernelResult<readonly LatticePoint[]> {
  const { outline: edge, selected } = o.last.set;
  const wall = o.walls.at(-1);
  if (!o.ribbon || wall === undefined) return ok(edge);
  const { points, water } = input.slice.lattice;
  const laid = input.state.stages.findLast((st) => st.wall !== null)?.trace ?? input.commit;
  return townOutline(edge, {
    wall: wall.line,
    chords: laid.waterGates.map((g) => g.bankAt),
    water: waterRings(input.water, kernel, GROUND).flatMap((r) => [r.ring, ...(r.holes ?? [])]),
    dry: points.filter((_, i) => selected[i] === 1 && water[i] === 0),
  }, kernel);
}

/**
 * S6's input as the base composes it from S3's, S4's and S5's records (C-0264 (5)), on the run's tables view: S6 and its
 * sited features read the view every stage reads through the context (Q99, J480; x-04 S2, C-0464), never a view of
 * their own. Its boundary is the town's outline (`outlineOfTown`); `stageBoundaries` are the stages' edges as S5 recorded them.
 */""")
r("no last boundary to offset the perimeter from');\n","no last boundary to offset the perimeter from');\n  const boundary = outlineOfTown(input, o, kernel);\n  if (!boundary.ok) return err(boundary.code, `S6: ${boundary.detail}`);\n")
r("    boundary: o.boundary,\n","    boundary: boundary.value.slice(),\n")
open(f,'w').write(s)

f=R+'districts/perimeter.ts'; s=open(f).read()
r("""less those another one holds — a ring given twice round is itself once, a loop turned inward nothing. One that is left is
 * the outline; lobes that lie side by side and meet at points alone are the boundary as it stands, its repeats dropped, for
 * it walks round each of them once. Any other (an antenna, a clockwise lobe, lobes that cross) has none.""","""less those another one holds — a ring given twice round is itself once, a loop turned inward nothing. One that is left is
 * the outline; of lobes that lie side by side and meet at points alone the largest is, the first of equal ones, and the others'
 * land is the hinterland's, as the frame clip's smaller pieces are (C-0245 (2)): the outline is a simple ring. Any other (an
 * antenna, a clockwise lobe, lobes that cross) has none.""")
r("  return own.length === lobes.length && beside ? withoutRepeats(ring) : null;","  return own.length === lobes.length && beside ? largestOuter(own) : null;")
open(f,'w').write(s)
