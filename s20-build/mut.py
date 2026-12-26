
# mut.py <name>: applies one mutant in the mirror; mut.py --back: puts every mutated file back
import sys,shutil,filecmp
T='/home/user/maps-architecture/plat/packages/layout/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s20/plat/packages/layout/'
MR,BO,BA,PE,CA='src/growth/mainRoads.ts','src/growth/boundary.ts','src/pipeline/base.ts','src/districts/perimeter.ts','src/growth/capacity.ts'
X={
'1a':[(MR,"outsideWall(state, ground, k, wall, weight)","outsideWall(state, state.field, k, wall, weight)")],
'1b':[(MR,"wallRows({ lattice, wall,","wallRows({ lattice: state.slice.lattice, wall,")],
'1c':[(CA,"const from = ribbon ? b.source :","const from = ribbon ? { ...b.source, lattice: state.slice.lattice } :")],
'1d':[(MR,"    if (bank.wet[i] === 1) rim[i] = 1;\n",""),(MR,"    water[i] = 1;\n    rim[i] = 1;\n","    water[i] = 1;\n")],
'2a':[(MR,"  if (over > 1) [order[1]","  if (over > 1 && over < roadWeights(order.length, even(cells.pair('gateLaw', 'outsideFall'), roadDraw[0]), site.land.stagesHa[k - 1] * HA_CM2, cells.num('gateLaw', 'outsideLeastHa') * HA_CM2).filter((w) => w > 0).length) [order[1]")],
'2b':[(MR,"  if (over > 1) [order[1], order[over]] = [order[over], order[1]];","  if (over > 0) [order[0], order[over]] = [order[over], order[0]];")],
'2c':[(MR,"  if (over > 1) [order[1], order[over]] = [order[over], order[1]];","  if (over > 1) order.splice(1, 0, ...order.splice(over, 1));")],
'2d':[(MR,"courses[i].nodes, (v) => lattice.water[v] === 0)","courses[i].nodes, (v) => state.slice.lattice.water[v] === 0)")],
'2e':[(MR,"  if (over > 1) [order[1], order[over]] = [order[over], order[1]];\n","")],
'3a':[(BO,"  if (outer(over('difference', [wall], [edge])).length > 0) {","  if (edge.length < 0) {")],
'3b':[(BA,"const wall = o.walls.at(-1);","const wall = o.walls.at(0);")],
'3c':[(BO,"  if (outer(over('difference', [wall], [edge])).length > 0) {","  if (edge.length > 0) {")],
'3d':[(BO,"const passed = of.chords.filter((c) => passesChord(edge, c));","const passed = of.chords.filter((c) => c.length === 0 && passesChord(edge, c));")],
'3e':[(BO,"ring.filter((p) => !of.chords.some((c) => onChord(p, c)))","ring.filter(() => true)")],
'3f':[(PE,"beside ? largestOuter(own) : null","beside ? withoutRepeats(ring) : null")],
'3g':[(BO,"const held = wet.length === 0 ? []","const held = wet.length >= 0 ? []")],
'4a':[(MR,"    if (over.has(i)) continue;\n    if (bank.wet[i] === 1) rim[i] = 1;","    if (bank.wet[i] === 1 && !over.has(i)) rim[i] = 1;")],
'4b':[(MR,"    if (over.has(i)) continue;\n    if (bank.wet[i] === 1) rim[i] = 1;","    if (over.has(i)) rim[i] = 1;\n    if (over.has(i)) continue;\n    if (bank.wet[i] === 1) rim[i] = 1;")],
'4c':[(MR,"    const onQuay = bank.own[i] === 1","    const onQuay = over.size === 0 && bank.own[i] === 1")],
'4e':[(MR,"lattice.water[v] === 0 && long?.nodes[v] !== 1)","lattice.water[v] === 0)")],
'5a':[(MR,"starts.filter((s) => inFrame(s) || !some.has(wayOf(s)))","starts.filter((s) => inFrame(s) || some.size === 0)")],
'5b':[(MR,"    const to = nearestReached(lattice, free.map((s) => s.node), openGround, rims.filter((v) => v === bearing || beside[v] !== 1), bearing);","    const to = bearing;")],
'5c':[(MR,"r = shut || (c.outside && starts.length > 0) ?","r = shut ?")],
'5d':[(MR,"rims.filter((v) => v === bearing || beside[v] !== 1)","rims")],
'5e':[(MR,"d < bestD || (d === bestD && v < best)","d < bestD")],
}
F=[MR,BO,BA,PE,CA]
if sys.argv[1]=='--back':
    for f in F: shutil.copyfile(T+f,M+f); assert filecmp.cmp(T+f,M+f,False)
elif sys.argv[1]=='--list': print(' '.join(X))
else:
    for f,a,b in X[sys.argv[1]]:
        s=open(M+f).read(); assert s.count(a)==1,(sys.argv[1],s.count(a),a[:70]); open(M+f,'w').write(s.replace(a,b))
