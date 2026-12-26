"""python3 s15join.py <worktree> : the conflicts of M0-c-04 S15 (what stands outside the last wall) with S14 (the river) settled"""
import re,sys
W=sys.argv[1]; G=W+'/plat/packages/layout/src/growth/'
def conf(t): return re.findall(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',t,re.S)
def settle(p,news):
    t=open(p,encoding='utf-8').read(); c=conf(t); assert len(c)==len(news),(p,len(c)); it=iter(news)
    t=re.sub(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',lambda m:next(it)(m.group(1),m.group(2)),t,flags=re.S); assert '<<<<<<<' not in t; return t
# capacity.ts
cap=settle(G+'capacity.ts',[lambda a,b:"""  // A ribbon grows on over the field its own boundary was laid by, along the gate roads, and stays one, with its lanes and loose
  // clusters; every other stage over T as it stands now, on the ground it was laid on: by a river that bounds the walls the
  // boundary's lattice is its own.
  const ribbon = b.ribbon === true;
  const from = ribbon ? b.source : { ...state.field, lattice: b.source.lattice };
  const wider = stageBoundary(from, k, { stagesHa }, { enclosure: b.set.selected, ...(b.spanReachCm === undefined ? {} : { spanReachCm: b.spanReachCm }), ...(b.looseCm2 === undefined ? {} : { lessCm2: b.looseCm2 }) });
  const grown: StageBoundary = ribbon ? widerRibbon(state.kernel, wider, b) : wider;
"""])
def head(a,b):
    # the round's words on the shares, the river's on the gates
    i=b.index('//   S5b:'); j=a.index('//   S5b:'); return b[:i]+a[j:]
def kinds(a,b): return a.rstrip('\n')+'\n}\n\n'+b
def held(a,b): return """function heldBoundary(state: GrowthState, k: number, walled: boolean, weight: Stream): { readonly boundary: StageBoundary; readonly longBridges: LongBridge[]; readonly outside?: OutsideReport } {
  const { bankLater: bank, site } = state.slice;
  const reachCm = edgeReachCm(site);
  if (!walled) {
    const { lattice, longBridges } = bank === null ? { lattice: null, longBridges: [] } : unwalledLattice(state, bank);
    const ground = lattice === null ? state.field : { ...state.field, lattice };
    const wall = lastWall(state);
    if (wall === null) return { boundary: stageBoundary(ground, k, site.land, { enclosure: state.enclosure, spanReachCm: reachCm }), longBridges };
    return { ...outsideWall(state, ground, k, wall, weight), longBridges };
"""
def ends(a,b):
    b=b.replace("  return { boundary: { ...b, enclosureCm2, addedCm2, folded: b.capped && addedCm2 <= 0 } };\n",a,1); assert a in b
    def one(x,y):
        nonlocal b
        assert b.count(x)==1,(x,b.count(x)); b=b.replace(x,y)
    one("""function outsideWall(state: GrowthState, k: number, wall: readonly LatticePoint[], weight: Stream)""","""function outsideWall(state: GrowthState, ground: Field, k: number, wall: readonly LatticePoint[], weight: Stream)""")
    one("  const lattice = state.slice.lattice;\n","  const { lattice } = ground;\n")
    one("  let askedCm2 = -landOf(state.field, enclosure);\n","  let askedCm2 = -landOf(ground, enclosure);\n")
    one("ribbonField(state.field, enclosure, courses,","ribbonField(ground, enclosure, courses,")
    one(""" * The boundary of the last, unwalled stage outside `wall` (§4.4 S5a), and how its land was shared out.""",""" * The boundary of the last, unwalled stage outside `wall` (§4.4 S5a), over T on that stage's own `ground`, and how its land was shared out.""")
    return b
main=settle(G+'mainRoads.ts',[head,kinds,held,ends,lambda a,b:"  const { boundary: b0, longBridges, outside } = heldBoundary(state, k, walled, weight);\n"])
open(G+'capacity.ts','w',encoding='utf-8').write(cap); open(G+'mainRoads.ts','w',encoding='utf-8').write(main); print('settled')
