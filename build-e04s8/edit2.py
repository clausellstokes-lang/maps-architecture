R='/home/user/maps-architecture/plat/packages/layout/src/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('districts/stage.ts',[
('''    const seeded = new Set(placed.seeds.map((s) => s.feature));
''','''    const dropped = lastWall === undefined ? placed.dropped : input.features.filter((f) => !inside.includes(f) || placed.dropped.includes(f.id)).map((f) => f.id);
'''),
('''input.features.filter((f) => !seeded.has(f.id)).map((f) => f.id),''','dropped,')])
sub('pipeline/base.ts',[
('''/** The stages' outlines k = 1 … K (a folded stage's is the stage before's), the last with land's, and the wall lines. */
function growthOutlines(state: GrowthState, commit: S3Commit): { outlines: LatticePoint[][]; boundary: LatticePoint[]; walls: WallLine[] } | null {''',
'''/**
 * The stages' outlines k = 1 … K (a folded stage's is the stage before's), the last with land's and whether that one is a
 * ribbon outside a wall, and the wall lines.
 */
function growthOutlines(state: GrowthState, commit: S3Commit): { outlines: LatticePoint[][]; boundary: LatticePoint[]; ribbon: boolean; walls: WallLine[] } | null {'''),
('''  return { outlines, boundary: last.set.outline.slice(), walls };''','''  return { outlines, boundary: last.set.outline.slice(), ribbon: last.ribbon === true, walls };'''),
('''    boundary: o.boundary,
    frame:''','''    boundary: o.boundary,
    ...(o.ribbon ? { ribbon: true } : {}),
    frame:'''),
(''' * The L1 land faces under S5's last boundary that S6 left unclaimed (x-04 note 8; C-0443 (4)): live, no water (the face
 * or its L0 parent a water body's), owned by no one or still by an S1 land component (`land:<n>`), with a point inside
 * the boundary.''',''' * The L1 land faces under S5's last boundary, or in a loose ring S6 was given (`S6Input.loose`), that S6 left unclaimed
 * (x-04 note 8; C-0443 (4)): live, no water (the face or its L0 parent a water body's), owned by no one or still by an S1
 * land component (`land:<n>`), with a point inside the boundary or the ring.'''),
(''' * boundary lies inside S6's perimeter, so on every lawful run it is 0.
 */
function landLeftUnder(p: Plat, boundary: readonly LatticePoint[], water: WaterSet): number {''',''' * boundary lies inside S6's perimeter, or is it, so on every lawful run it is 0.
 */
export function landLeftUnder(p: Plat, boundary: readonly LatticePoint[], water: WaterSet, loose: readonly (readonly LatticePoint[])[] = []): number {'''),
('''    if (q !== null && insideRing(boundary, q)) left += 1;''','''    if (q !== null && [boundary, ...loose].some((ring) => insideRing(ring, q))) left += 1;'''),
('''landLeftUnder(k.plat(GROUND), s6in.value.boundary, input.water);''','''landLeftUnder(k.plat(GROUND), s6in.value.boundary, input.water, s6in.value.loose);'''),
])
