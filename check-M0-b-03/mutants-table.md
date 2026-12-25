| id | line | file | the fault | result | hand pin that goes red (first) | town pins |
|---|---|---|---|---|---|---|
| W1 | 1 | `write.ts` | resultOf: the last seed of a split block dropped | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 green |
| W2 | 1 | `write.ts` | resultOf: a stop record: tau and minor swapped | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 green |
| W2c | 1 | `ladder.ts` | ladder: a stop record: the two depths swapped | KILLED | `groups.test.ts` 'at each district's turn, in lineage order, the pair is the arena ladde…' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 green |
| W3 | 1 | `write.ts` | handOn: the live list left empty | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 green |
| W3b | 1 | `write.ts` | resultOf: nothing minted returned | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 green |
| W3c | 1 | `write.ts` | townStage.write: the live list left empty in a grouped run | SURVIVES | — | `ladder-integrated` seed 1 green; `written-integrated` seed 4 green |
| W4 | 1 | `write.ts` | handOn: the widths not handed on | KILLED | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names …' | — |
| W6 | 1 | `write.ts` | resultOf: no warning list | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | — |
| W7 | 1 | `write.ts` | resultOf: the seams without the new portals | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | — |
| W11 | 1 | `write.ts` | loaderOf: a group written as the batch of its first district | KILLED | `write.test.ts` 'the batch is the one `partition` asks for, through the runner's door w…' | — |
| W14 | 1 | `write.ts` | loaderOf: a plan without a lane opens a batch | SURVIVES | — | `ladder-integrated` seed 1 green; `written-integrated` seed 4 green |
| W15 | 1 | `write.ts` | townStage.result: the faces as written, not as the end left them | KILLED | `groups.test.ts` 'S8's result of a district has its faces as the stage's end left them, …' | — |
| W16 | 1 | `write.ts` | townStage.result: the seams as the district left them | SURVIVES | — | `ladder-integrated` seed 1 green; `written-integrated` seed 4 green |
| W17 | 2 | `write.ts` | townStage: today's form handed the faults | KILLED | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight …' | — |
| W18 | 2 | `write.ts` | townStage.today: its seams and ways not entered | SURVIVES | — | `ladder-integrated` seed 1 green; `written-integrated` seed 4 green |
| W19 | 2 | `write.ts` | townStage.write: a refused batch's records entered all the same | KILLED | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com…' | — |
| P1 | 1 | `prove.ts` | recordOfPlan: no junction row | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 RED |
| P2 | 1 | `prove.ts` | recordOfPlan: no portal row | KILLED | `write.test.ts` 'two districts with a seam, back lanes: lanes, blocks with their seeds …' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 RED |
| P3 | 1 | `prove.ts` | recordOfPlan: a junction row at an end that made none | KILLED | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com…' | `ladder-integrated` seed 1 RED; `written-integrated` seed 4 RED |
| P4 | 2 | `prove.ts` | provePlan: the faces not asked | KILLED | `write.test.ts` 'every face is answered for: one left out, one named twice, a block the…' | — |
| P5 | 2 | `prove.ts` | faceUnanswered: twice refused though a further part was cut | KILLED | `ladder.test.ts` 'every face is written down as it ended: its block, a spine's two halve…' | — |
| P6 | 2 | `prove.ts` | faceUnanswered: twice never refused | KILLED | `write.test.ts` 'every face is answered for: one left out, one named twice, a block the…' | — |
| P7 | 2 | `prove.ts` | faceUnanswered: a face left out passes | KILLED | `write.test.ts` 'every face is answered for: one left out, one named twice, a block the…' | — |
| P9 | 2 | `prove.ts` | laneOf: the edge named is not read | KILLED | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names …' | — |
| P11 | 2 | `prove.ts` | laneOf: of several lanes at a point the first laid | KILLED | `write.test.ts` 'of several lanes that end on one point the last laid, of several point…' | — |
| P12 | 2 | `prove.ts` | laneOf: a lane that passes a point counts as ending there | KILLED | `write.test.ts` 'of several lanes that end on one point the last laid, of several point…' | — |
| G1 | 2 | `groups.ts` | again: the bar list not handed on | KILLED | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names …' | — |
| G2 | 2 | `groups.ts` | again: the entry read anew | KILLED | `groups.test.ts` 'a district planned again after a refusal keeps them too (round S12, li…' | — |
| G3 | 2 | `groups.ts` | nine plans made again | KILLED | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight …' | — |
| G5 | 2 | `groups.ts` | again: only the last refused lane barred | KILLED | `commit.test.ts` 'a proof that refuses every record by an edge of its first lane: eight …' | — |
| G6 | 2 | `groups.ts` | writeGroup: a refused batch taken as written | KILLED | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com…' | — |
| G7 | 2 | `groups.ts` | writeGroup: never one batch | KILLED | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com…' | — |
| G8 | 2 | `groups.ts` | writeOne: the arena's refusal names no lane | KILLED | `commit.test.ts` 'a lane's end 24 cm from a way outside the district: refused at the com…' | — |
| G11 | 2 | `groups.ts` | a district refused in a group goes to today's form at once | KILLED | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names …' | — |
| L1 | 2 | `ladder.ts` | tryOn: the bar list not read | KILLED | `commit.test.ts` 'two new points of a lane drawn within the attraction: the proof names …' | — |
| L2 | 2 | `ladder.ts` | tryOn: a barred try not charged | KILLED | `commit.test.ts` 'a try on a barred chain, laid either way round, is charged as a candid…' | — |
| L3 | 2 | `ladder.ts` | isBarred: one way round only | KILLED | `commit.test.ts` 'a try on a barred chain, laid either way round, is charged as a candid…' | — |
| L5 | 2 | `ladder.ts` | ladder: a spine's second half not written down | KILLED | `groups.test.ts` 'the same from a later group's lane: read again on the finished map at …' | — |
| L6 | 2 | `ladder.ts` | ladder: a face with no land of its own not written down | KILLED | `ladder.test.ts` 'every face is written down as it ended: its block, a spine's two halve…' | — |
| L8 | 3 | `ladder.ts` | record: the seed left as the piece stopped | KILLED | `ladder.test.ts` 'a block's own: a cut of the neighbour moves the edge after the piece s…' | `ladder-integrated` seed 1 green; `written-integrated` seed 4 RED |
| L9 | 3 | `ladder.ts` | record: a further part keeps its old seed | KILLED | `ladder.test.ts` 'one of its further parts of land: a cut of the neighbour moves the edg…' | `ladder-integrated` seed 1 green; `written-integrated` seed 4 green |
| L10 | 3 | `ladder.ts` | record: a block keeps its old seed | KILLED | `ladder.test.ts` 'a block's own: a cut of the neighbour moves the edge after the piece s…' | `ladder-integrated` seed 1 green; `written-integrated` seed 4 RED |

Follow-ups (mut/*.wide.*, mut/W3d.*, mut/W5c.*, abs/*):
- W16 run against written-integrated (12 seeds) and switched whole: RED (rc 1; written-integrated seeds 1, 3, 6, 10; switched integrated 1, 6: S8's output breaks) -> KILLED.
- W3c run against written-integrated, switched and written-fusion-river whole: 3 files, 39 / 39 green (rc 0) -> SURVIVES every test.
- W3d (`handOn(r, job.ctx, sc)` in townStage.write): hand green, written-integrated 1 and 4 green, switched integrated 2 RED (one block's edge beyond the bound, through the widths) -> KILLED, not by the live list.
- W5c (`handOn(r, { widths, live }, {})` in townStage.write: the sink not told in a grouped run): hand green, written-integrated 1 and 4 green, switched integrated 1 and 2 green -> SURVIVES.
- The checker's absolute probes: probe/zz-grouped-abs.test.ts (integrated 1-4, groups, every switch on, LOADER): source as landed 4 / 4 green; W3c: 675, 653, 857, 664 minted entries, ALL missing from S8's live list (abs/W3c.log). probe/zz-stage-probe.test.ts (twoDistricts, four seeds, townStage + planInGroups): source green (662 minted = 662 on the live list; warnings told = the plans'; 20 of 20 new portals in the stage's seams); W3c: 0 of 662 on the live list; W5c: told {} where the plans hold W_DEEP_SPINE_REFUSED 73, W_CUT_SLID 111 (abs/stage-*.log).
- Mirrors restored after every mutant (cmp of plan/{write,prove,groups,ladder,parts}.ts against the tree: equal; no zz-* probe file left).
