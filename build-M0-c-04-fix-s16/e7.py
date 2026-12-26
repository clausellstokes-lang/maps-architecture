B='/home/user/maps-architecture/plat/packages/layout/src/growth/'
s=open(B+'mainRoads.ts').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r("""  /** The nodes of `within` off the foot, but for those near the pick; null where there is no wall. */
  const offFoot = (within: Uint8Array, at: XY): Uint8Array | null => foot === null ? null : within.map((v, i) => (v === 1 && (foot[i] === 0 || d2(pts[i], at) < GATE_ROOM_CM * GATE_ROOM_CM) ? 1 : 0));
  /** One candidate's course, or why it has none. */
  const attempt = (pick: MainRoadPick, outline: readonly XY[]): Course | Miss => {""","""  /** One candidate's course, or why it has none: off the foot where that is a road, and where it is none that can be laid, or shuts its own way in, as if no wall stood. */
  const attempt = (pick: MainRoadPick, outline: readonly XY[]): Course | Miss => {
    const r = attemptBy(pick, outline, foot);
    return foot !== null && 'why' in r && (r.why === 'invalid' || (pick.outside && r.why === 'inner')) ? attemptBy(pick, outline, null) : r;
  };
  const attemptBy = (pick: MainRoadPick, outline: readonly XY[], foot: Uint8Array | null): Course | Miss => {
    /** The nodes of `within` off the foot, but for those near the pick; null where there is no wall. */
    const offFoot = (within: Uint8Array): Uint8Array | null => foot === null ? null : within.map((v, i) => (v === 1 && (foot[i] === 0 || d2(pts[i], pick.at) < GATE_ROOM_CM * GATE_ROOM_CM) ? 1 : 0));""")
r("offFoot(outside, pick.at)","offFoot(outside)"); r("offFoot(off, pick.at)","offFoot(off)"); r("offFoot(innerMask, pick.at)","offFoot(innerMask)")
r("""neighbourhood of the pick excepted, and over all the stage's nodes where that finds nothing.""","""neighbourhood of the pick excepted, and over all the stage's nodes where that finds nothing; a course laid so that keeps no level lawful is asked
 * for once more over all of them.""")
open(B+'mainRoads.ts','w').write(s)
