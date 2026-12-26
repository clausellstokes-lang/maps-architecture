import re
exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
sub('packages/kernel/src/faces/index.ts',[
('''// Readings: C-0192.
''','''// Readings: C-0192. And the plan of many cuts of an owner's faces, made on a copy, proved and written once (M0-a-07 S2, S3): the
// faces as plain arrays (net.ts), the judge of a landing there (netLand.ts), the record's proof and its one write
// (loadSubdivision.ts). `loadSubdivision` is called like `splitFace`, on an open overlay of the arena the record was read from.
'''),
('''export { cutNet, insideNetRing''','''export { cutNet, insideNetRing'''),
])
t=open(R+'packages/kernel/src/arr/index.ts').read()
t=t.replace('''export { exactRegionOfRecord,''','''// A face's exact road edge from a plain record of its rings and streets, and the closing of its necks (M0-a-09 S24).
export { exactRegionOfRecord,''')
open(R+'packages/kernel/src/arr/index.ts','w').write(t)
p=R+'packages/kernel/API.md'; t=open(p).read()
def add(mod,vals,types):
    global t
    m=re.search(r'- \*\*'+mod+r'\*\* \((\d+) values, (\d+) types\): (.*)\n',t)
    items=[x.strip().rstrip('.') for x in m[3].split(', ')]
    v=[x.strip('`') for x in items if x[0]=='`']+vals; ty=[x.strip('*') for x in items if x[0]=='*']+types
    v.sort(); ty.sort()
    t=t[:m.start()]+f"- **{mod}** ({len(v)} values, {len(ty)} types): "+', '.join([f'`{x}`' for x in v]+[f'*{x}*' for x in ty])+'.\n'+t[m.end():]
add('faces','readNet cutNet undoCut recordOf ringFrom ringsOfNet insideNetRing pointAt judgeNetCut OFF_RINGS ACROSS_TIP proveSubdivision loadSubdivision'.split(),'FaceNet NetCut NetRow SubdivisionRecord SubdivisionLoaded'.split())
add('arr','exactRegionOfRecord closeNecks'.split(),'RegionRecord RegionRun RegionSpine NecksClosed'.split())
def s(a,b):
    global t
    assert t.count(a)==1,a
    t=t.replace(a,b)
s('''  `radialSplit`, `ringBand`, `claimSubFace`, `isPinned`, `pinVertices`, *ScoreRaster*, *SubFaceClaim*, the `op…`
  constructors.
''','''  `radialSplit`, `ringBand`, `claimSubFace`, `isPinned`, `pinVertices`, *ScoreRaster*, *SubFaceClaim*, the `op…`
  constructors; the plan of many cuts on a copy of an owner's faces, written once: `readNet`, `cutNet`, `undoCut`, `recordOf`,
  `ringFrom`, `ringsOfNet`, `insideNetRing`, `pointAt`, `judgeNetCut`, `OFF_RINGS`, `ACROSS_TIP`, `proveSubdivision`,
  `loadSubdivision`, *FaceNet*, *NetCut*, *NetRow*, *SubdivisionRecord*, *SubdivisionLoaded*.
''')
s('''  `kerb`, `corridorUnion`, `opCorridorUnion`, `bandUnion`, `opBandUnion`, `tileRings`, and their types.
''','''  `kerb`, `corridorUnion`, `opCorridorUnion`, `bandUnion`, `opBandUnion`, `tileRings`, `exactRegionOfRecord`, `closeNecks`,
  and their types.
''')
s('''Generated on 2026-10-07 from the TypeScript compiler's view of `src/index.ts` and brought up to date on 2026-12-22 with
the stage image in `tx` (673 names: 422 values, which the compiled `dist/index.js` exports exactly, and 251 types).
''','''Generated on 2026-10-07 from the TypeScript compiler's view of `src/index.ts` and brought up to date on 2026-12-22 with
the stage image in `tx` and on 2026-12-25 with the plan of many cuts in `faces` and the exact road edge in `arr` (697
names: 437 values, which the compiled `dist/index.js` exports exactly, and 260 types).
''')
s('''are those of 2026-10-07.

> Fable''','''are those of 2026-10-07.

Revised 2026-12-25 (lane build/M0-b-03-fix-s13; J263): Appendix B holds 24 names more, the net of an owner's faces with the proof
and the write of its record (`faces`) and the exact road edge with the closing of its necks (`arr`), and Appendix A's two
entries name them. No other line changed.

> Fable''')
open(p,'w').write(t)
