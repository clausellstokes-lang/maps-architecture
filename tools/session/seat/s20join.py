"""s20join.py <worktree>: settles M0-c-04 S20 on a tree that holds S16 (two conflicts and the seam: a fork knows the foot of the last wall)"""
import re,sys
W=sys.argv[1]
def rd(p): return open(W+'/'+p,encoding='utf-8').read()
def wr(p,s): open(W+'/'+p,'w',encoding='utf-8').write(s)
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:90]); return t.replace(a,b)
p='plat/packages/layout/src/growth/boundary.ts'; s=rd(p)
s,n=re.subn(r'<<<<<<< ours\n(.*?)=======\n.*?>>>>>>> theirs\n',r'\1',s,flags=re.S); assert n==1; wr(p,s)
p='plat/packages/layout/test/growth/s5ab/later-bank.test.ts'; s=rd(p)
m=re.search(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',s,flags=re.S); assert m
ours,theirs=m.group(1),m.group(2)
new=one(ours,"  // Recorded before S14, which left them as they were. The four towns with two walls anew by S16: a later road keeps off the foot of a wall.\n  /** A digest a later stage, in their order: the last is the unwalled one's. */\n",
"""  /**
   * A digest a later stage, in their order: the last is the unwalled one's. S14 left them as they were, and so did S20's LINES 1, 2 and 4; recorded
   * anew on the tree that holds S16 (a later road keeps off the foot of a wall) and S20's LINE 5 (where a road parts from the one it stands on).
   */
""")
s=s[:m.start()]+new+s[m.end():]; wr(p,s)
p='plat/packages/layout/src/growth/mainRoads.ts'; s=rd(p)
foot='''  // THE FOOT of a wall: the nodes nearer than `FOOT_CM` to the line a walled stage's wall will stand on, or, in an unwalled stage, to
  // the last wall. No road of the stage runs there but near its gate, where another way is left (J897).
  const foot = walled ? footOf(lattice, grid, boundary.set.outline) : footOf(lattice, grid, lastWall(state));
'''
s=one(s,foot,'')
s=one(s,'''  const openGround: StepFactor = (e, _u, v) => (outside[v] === 1 && state.rg.deckOf[e] === -1 && weights[e] < Infinity ? (beside[v] === 1 ? FORK_BESIDE : 1) : Infinity);
  /** The course from a standing road out in the open to the frame by the pick's bearing, beside no road where the bearing's own node is not reached; or null: no start, no way, no lawful line. */
  const forked = (pick: MainRoadPick, outline: readonly XY[]): Course | null => {
    const free = starts.filter((s) => !left.has(placeOf(cand[s.from].at)));
    if (free.length === 0) return null;
''',foot+'''  /**
   * The course from a standing road out in the open to the frame by the pick's bearing, beside no road where the bearing's own node is not
   * reached; or null: no start, no way, no lawful line. Off the foot of the last wall first, and where that gives none over all the ground.
   */
  const forked = (pick: MainRoadPick, outline: readonly XY[]): Course | null => (foot === null ? null : forkedBy(pick, outline, foot)) ?? forkedBy(pick, outline, null);
  const forkedBy = (pick: MainRoadPick, outline: readonly XY[], foot: Uint8Array | null): Course | null => {
    const ground = foot === null ? outside : outside.map((o, i) => (o === 1 && foot[i] === 0 ? 1 : 0));
    const openGround: StepFactor = (e, _u, v) => (ground[v] === 1 && state.rg.deckOf[e] === -1 && weights[e] < Infinity ? (beside[v] === 1 ? FORK_BESIDE : 1) : Infinity);
    const free = starts.filter((s) => (foot === null || foot[s.node] === 0) && !left.has(placeOf(cand[s.from].at)));
    if (free.length === 0) return null;
''')
s=one(s,"const { nodes, middles } = atEdge(calmed(atEdge(course, 1), outside, -1, -1), 1);","const { nodes, middles } = atEdge(calmed(atEdge(course, 1), ground, -1, -1), 1);")
wr(p,s); print('settled')
