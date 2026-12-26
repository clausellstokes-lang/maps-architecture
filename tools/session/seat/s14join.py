import re
R='/home/user/wt-join/plat/packages/layout/'
def blocks(t): return list(re.finditer(r'<<<<<<< ours\n(.*?)=======\n(.*?)>>>>>>> theirs\n',t,re.S))
p=R+'src/growth/mainRoads.ts'; t=open(p,encoding='utf-8').read(); b=blocks(t); assert len(b)==5,len(b)
new=[]
new.append("""//        only between two of its own banks, and where the town has a wall a RIBBON: its land taken along the main roads that
//        stand, by a field of its own (./boundary.ts `ribbonField`; `heldBoundary`);
//   S5b: N_k by the gate law of §4.2 S3 (4) on the land inside the stage's enceinte (walled; fewer where a river bounds it,
//        no other waterfront's nor a closed arc's reduction at M0, C-0032's slice) or one primary per `mainRoadSpacingM` of
//        boundary (unwalled); the crossings c of the existing ways with the boundary on ground part 0 (M0 has no raised way);
//        a ribbon's boundary runs out and back along every road, so both are read on the edge before it, of the main roads
//        alone; when N_k > c, N_k − c radial
""")
new.append("""// Where a river stops the town's walls (`S3Slice.bankLater`, siting/bank.ts; Q339, J896) a later walled stage grows on the plaza's
// bank alone, on a field of its own (`walledField`), and no gate but the bridge's opens on the river; the last stage takes no ground
// between that wall and the river, but takes land at the bridge's far end (`unwalledLattice`). T itself stays over every deck.
// Stage 1 is S3's: its boundary S3's contour over S3's field, its trace S3's (committed with S3's batch, `commitS3Slice`, or by
// `traceStage1`), no S5b. T itself is made once anew when S5 begins, from the roads as S4 laid them (`growthStart`). The
// between-stage prune and trim and S5c / S5d are M0-c-05's; their order between stages is the registration's (M0-x-04).
""")
new.append("""import { frontShare, gatesByWater, quayCm, walledView, type Bank } from '../siting/bank.js';
import { calmCourse, type CourseWeight } from '../siting/course.js';
import { fieldSources, fieldT, type WaterPull } from '../siting/field.js';
""")
new.append(""" * 1 … k), and where a river bounds the stage its reduction by the water, by the front's share of the stage's own contour
 * (`gatesByWater`; the other reductions are M1's, C-0032's slice); unwalled — one primary per `mainRoadSpacingM` of the
 * boundary's length, rounded to the nearest whole road (C-0244). A ribbon's own outline runs out and back along every road, so
 * its count is read off `before`, the boundary of the last stage that holds land before it.
 */
export function mainRoadCount(site: S3Slice['site'], k: number, boundary: StageBoundary, before: StageBoundary = boundary): MainRoadCount {
  if (stageWalled(site, k)) {
    const byLand = gateCount(quot(boundary.landCm2, HA_CM2, 'count', 'land in ha'), site.tables);
    const view = boundary.field.lattice;
    const n = view.room === undefined ? byLand : gatesByWater(byLand, frontShare(boundary.set, view), site.tables.table('walls').num('gateLaw', 'waterfrontShare'));
    return { n, measure: boundary.landCm2, walled: true, rule: 'gateLaw' };
  }
""")
new.append("""function heldBoundary(state: GrowthState, k: number, walled: boolean): { boundary: StageBoundary; longBridges: LongBridge[] } {
  const { bankLater: bank, site } = state.slice;
  const reachCm = edgeReachCm(site);
  if (!walled) {
    const { lattice, longBridges } = bank === null ? { lattice: null, longBridges: [] } : unwalledLattice(state, bank);
    const field = lattice === null ? state.field : { ...state.field, lattice };
    const asked = { enclosure: state.enclosure, spanReachCm: reachCm };
    if (lastWall(state) === null) return { boundary: stageBoundary(field, k, site.land, asked), longBridges };
    const along = ribbonField(field, state.enclosure, standingCourses(state), stageA(site, k - 1));
    return { boundary: { ...stageBoundary(along, k, site.land, asked), ribbon: true }, longBridges };
  }
  const held = heldEnclosure(state);
  const b = stageBoundary(bank === null ? state.field : walledField(state, k, bank, held), k, site.land, { enclosure: held, roundReachCm: reachCm });
""")
for m,n in reversed(list(zip(b,new))): t=t[:m.start()]+n+t[m.end():]
a="""its land taken over a field of its own from the main roads that stand (`ribbonField`), T untouched. A walled stage's: rounded by the same"""
assert t.count(a)==1
o=""" (`walledField`) and an unwalled one on T over its own lattice (`unwalledLattice`); where none does, both on T as it stands. With the held nodes at T = 0, `t_k` and `landCm2` are exact to one cell as before unless the held nodes alone"""
assert t.count(o)==1
t=t.replace(o,""" (`walledField`) and an unwalled one over its own lattice (`unwalledLattice`), a ribbon's field too; where none does, both on T's
 * as it stands. With the held nodes at T = 0, `t_k` and `landCm2` are exact to one cell as before unless the held nodes alone""")
open(p,'w',encoding='utf-8').write(t)
p=R+'src/growth/capacity.ts'; t=open(p,encoding='utf-8').read(); b=blocks(t); assert len(b)==1
t=t[:b[0].start()]+"""  // A ribbon grows on over the field its own boundary was laid by, along the gate roads, and stays one; every other stage over T as
  // it stands now, on the ground it was laid on: by a river that bounds the walls the boundary's lattice is its own.
  const ribbon = b.ribbon === true;
  const from = ribbon ? b.source : { ...state.field, lattice: b.source.lattice };
  const wider = stageBoundary(from, k, { stagesHa }, { enclosure: b.set.selected, ...(b.spanReachCm === undefined ? {} : { spanReachCm: b.spanReachCm }) });
  const grown: StageBoundary = ribbon ? { ...wider, ribbon } : wider;
"""+t[b[0].end():]
open(p,'w',encoding='utf-8').write(t)
