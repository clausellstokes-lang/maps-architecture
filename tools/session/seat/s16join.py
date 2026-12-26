"""settles the eleven places where M0-c-04 S16 meets J3 in growth/mainRoads.ts, and the one in s5ab/checks.ts"""
import re,sys
D='/home/user/maps-scratch/s16join/'
def blocks(name):
    t=open(D+name,encoding='utf-8').read()
    pat=re.compile(r'<<<<<<< ours\n(.*?)\|\|\|\|\|\|\| base\n(.*?)=======\n(.*?)>>>>>>> theirs\n',re.S)
    return t,pat
t,pat=blocks('mainRoads.merged'); B=[m.groups() for m in pat.finditer(t)]; assert len(B)==11,len(B)
R=[None]*11
R[0]=B[0][2]+B[0][0]
R[1]=B[1][0]+B[1][2]
R[2]=""" * `gateLaw.apartM` from a crossing or from a gate laid here. Each search by the candidate itself runs first off the foot of the wall
 * (`footOf`), its neighbourhood of the pick excepted, and over all the stage's nodes where that finds nothing; a course laid so that
 * keeps no level lawful is asked for once more over all of them. A candidate that is passed over — for that, or because an
 * earlier road shut its edge and no forked course was tried — is no re-draw. The pins: a walled stage's outline keeps every
 * destination from the start, an unwalled one's those alone its roads leave by.
"""
last="  /** The course that leaves by the candidate itself, or why it has none. */\n"
assert B[3][0].endswith(last)
foot=B[3][2]; a="  /** One candidate's course, or why it has none: off the foot"; assert foot.count(a)==1
R[3]=B[3][0][:-len(last)]+foot.replace(a,"  /** The course that leaves by the candidate itself, or why it has none: off the foot")
c=B[4][2]; i=c.index("    // Outward at the radial bearing"); 
R[4]=c[:i]+"""    // Outward at the radial bearing, else to the nearest frame (S3 (5)'s least-cost outward direction): off the foot first, and what
    // is laid again of such a course keeps off it too.
    const outward = (before: number): Part | null => {
      const radial = [rimAtBearing(lattice, pick.at.x, pick.at.y, pick.bearingCdeg)];
      const off = offFoot(outside);
      const free = clear([v], radial, off, 'out') ?? clear([v], rims, off, 'out-frame');
      const r = free ?? search([v], radial, outside, 'out') ?? search([v], rims, outside, 'out-frame');
      return r === null ? null : atEdge(calmed(atEdge({ nodes: r, middles: [] }, WAY_SPAN_NODES), free === null || off === null ? outside : off, before, -1), WAY_SPAN_NODES);
"""
R[5]="""      const from = sources.filter((w) => off[w] === 1);
      const free = offFoot(off);
      const clearIn = clear(offSources(from), [v], free, 'in');
      const found = clearIn ?? search(from, [v], off, 'in');
      if (found === null) return { why: 'inner' };
      inner = calmed({ nodes: found, middles: [] }, clearIn === null || free === null ? off : free, -1, outer.nodes[1] ?? -1);
      outer = { ...outer, nodes: outer.nodes.slice(1) };
"""
R[6]=B[6][0]+B[6][2]
R[7]="function heldBoundary(state: GrowthState, k: number, walled: boolean, weight: Stream, moreCm2 = 0): { readonly boundary: StageBoundary; readonly longBridges: LongBridge[]; readonly outside?: OutsideReport } {\n"
rs=B[8][2]
for x,y in (("function readShared(state: GrowthState, k: number, first: StageBoundary): {","function readShared(state: GrowthState, k: number, first: StageBoundary, weight: Stream): {"),("heldBoundary(state, k, true, one.cm2)","heldBoundary(state, k, true, weight, one.cm2)")):
    assert rs.count(x)==1; rs=rs.replace(x,y)
R[8]=B[8][0]+rs
R[9]="""  const { boundary: first, longBridges, outside } = heldBoundary(state, k, walled, weight);
  const { boundary: b0, near, addedCm2, outsideCm2 } = walled ? readShared(state, k, first, weight) : { boundary: first, near: null, addedCm2: 0, outsideCm2: 0 };
"""
R[10]="""  // The land inside the stage's enceinte: less what lies between a shared stretch and the older wall.
  rec.count = mainRoadCount(site, k, outsideCm2 === 0 ? b0 : { ...b0, landCm2: b0.landCm2 - outsideCm2 }, before);
  const ctx = routing(state, b0, lines, near);
"""
it=iter(R); t=pat.sub(lambda m: next(it),t)
def one(t,a,b): assert t.count(a)==1,(t.count(a),a[:90]); return t.replace(a,b)
t=one(t,"""      const found = (walled ? clear(offSources(sources), end, offFoot(innerMask), 'in') : null) ?? search(sources, end, innerMask, 'in');
      if (found === null) return { why: 'inner' };
      // The straight steps stay: only the way up to them is laid again.
      const straight = approach.slice(0, -1).reverse();
      const way = calmed({ nodes: found, middles: [] }, innerMask, -1, straight[0] ?? v);
""","""      const free = walled ? offFoot(innerMask) : null;
      const clearIn = clear(offSources(sources), end, free, 'in');
      const found = clearIn ?? search(sources, end, innerMask, 'in');
      if (found === null) return { why: 'inner' };
      // The straight steps stay: only the way up to them is laid again.
      const straight = approach.slice(0, -1).reverse();
      const way = calmed({ nodes: found, middles: [] }, clearIn === null || free === null ? innerMask : free, -1, straight[0] ?? v);
""")
assert '<<<<' not in t and '>>>>' not in t and '|||||||' not in t
open(D+'mainRoads.settled','w',encoding='utf-8').write(t)
c,pat=blocks('checks.merged'); assert len(pat.findall(c))==1
c=pat.sub(lambda m:m.group(1)+m.group(3),c); open(D+'checks.settled','w',encoding='utf-8').write(c)
print('settled',len(t.split('\n')),'lines')
