"""round-c04-s15.json, whole: GX's form at 90863645e, the cap, the clusters, the bridge's road."""
import json,os
d=os.path.dirname(os.path.abspath(__file__))+'/'
J=json.load(open(d+'base-round-c04-s15.json')); cap=json.load(open(d+'../cap/line-cap.json'))['line']; loose=json.load(open(d+'../line-loose.json'))['line']; br=json.load(open(d+'line-bridge.json')); br=br if isinstance(br,dict) else br[0]
def r(o,k,a,b,n=1):
    assert o[k].count(a)==n,(o[k].count(a),k,a[:80]); o[k]=o[k].replace(a,b)
W,R=J['lines']; C='required_change'
R['line']=R['line'].replace('LINE 2 —','LINE 3 —'); R[C]=R[C].replace('(0.12) of the stage','(0.08) of the stage').replace('the patches hold at most 0.12 of the land outside','the patches hold at most 0.08 of the land outside')
r(R,C,"after its boundary B0 has been made by S10's LINE 3 and LINE 1;","after its boundary B0 has been made by S10's LINE 3 and LINES 1 and 2;")
r(R,C,"byte-identical to LINE 1. THE LANES","byte-identical to LINE 2. THE LANES"); r(R,C,"or `lotsChance` [0, 0]: byte-identical to LINE 1;","or `lotsChance` [0, 0]: byte-identical to LINE 2;")
cap['line']=cap['line'].replace('LINE —','LINE 2 —'); loose['line']=loose['line'].replace('LINE —','LINE 4 —')
br['line']=br['line'].replace('LINE 4','LINE 5'); r(br,C,"(the ribbon's line on the weights: THE RANK)","(LINE 1, THE RANK)"); r(br,C,"(not where LINE 3 bars it from the far bank, its crossing wider than 300 m)","(not where M0-c-04 S14's LINE 3 bars it from the far bank, its crossing wider than 300 m)")
r(R,'evidence',"The old towns read for it (the history study of 2026-12-25): rows on one side of a lane that leaves a gate road just outside the gate and follows the ditch, one plot deep, 220 to 410 m long at the most, never a ring; about 3 % of the land outside at York, over 10 % unusual.","Such rows are documented in single towns, on a lane that leaves a gate road just outside the gate and follows the ditch; nowhere as a ring. Length, depth and share are our own choice.")
r(W,C,"PINS: weights equal, or the argument absent: byte-identical to S10 LINE 3;","PINS: weights equal, or the argument absent, and LINE 2's reaches absent: byte-identical to S10 LINE 3;")
J['lines']=[W,cap,R,loose,br]
T=dict(t=J['this'])
def t(a,b,n=1): r(T,'t',a,b,n)
i=T['t'].index('[DRAFT'); j=T['t'].index(']',i)+2; T['t']=T['t'][:i]+T['t'][j:]
t("the last two lines of the text once called M0-c-04 S10.","the last two lines of the text once called M0-c-04 S10, with a cap on a suburb's reach, loose clusters and the bridge's road.")
t("and M0-e-04 S8 (the districts of the strips and rows) stand.","M0-e-04 S8 (the districts of the strips, the rows and the clusters' rings), M0-c-05 S9 (`exitOf`, which LINE 4 hands several rings) and M0-c-04 S14 (the river's round, for LINE 5) stand.")
t("growth/wallside.ts (new) and packages/layout/test/growth/s5ab/.","growth/wallside.ts (new), packages/layout/src/growth/clusters.ts (new) and packages/layout/test/growth/s5ab/.")
t("(LINE 2: the given lanes, laid before the queue);","(LINE 3: the given lanes, laid before the queue; LINE 4: the clusters' rings in the region, the features and the bounding box), packages/layout/src/growth/prune.ts (LINE 4: the rings beside the outline) and packages/layout/src/growth/capacity.ts (LINE 4: the quota); of M0-x-04, packages/layout/src/pipeline/base.ts (LINE 4: the rings handed to S6);")
t("LINE 2's `gateLaw.lotsChance`","LINE 2's `gateLaw.suburbReachM` [600, 1200], LINE 3's `gateLaw.lotsChance`"); t("and `gateLaw.lotsShare` 0.12, and ladder.json's","and `gateLaw.lotsShare` 0.08, LINE 4's `gateLaw.looseEveryHa` 13.5, `gateLaw.looseCount` [2, 8], `gateLaw.looseSizeHa` [0.4, 2], `gateLaw.looseLargeHa` [3, 5], `gateLaw.looseLargeShare` 0.1, `gateLaw.looseGapM` [60, 250] and `gateLaw.looseShare` 0.15, and ladder.json's")
t("(LINE 2's 10, 30 and 60 m and 0.15)","(LINE 3's 10, 30 and 60 m and 0.15; LINE 4's distances, angles and depths)")
t("(LINE 2 hands it first streets, and a batch without them is byte-identical), of S5d's check or","(LINES 3 and 4 hand it first streets, and a batch without them is byte-identical), of S5d's check but for the clusters' land taken off its quota, or")
t("THE ORDER: LINE 1, then LINE 2, which takes nothing from it but its list and draw and leaves it to the byte where no row is drawn.","THE ORDER: LINE 1, with LINE 5's exchange in its ranking from the start; LINE 2 on its field; LINE 3, which takes nothing from them but the list and the draw and leaves them to the byte where no row is drawn; LINE 4 on the boundary that LINE 3 leaves, to the byte where no cluster stands. One stream, `growth.weight`, is read on through three whole blocks: 65 (LINE 1), 193 (LINE 3), 632 (LINE 4); LINES 2 and 5 draw nothing.")
t("(docs/validation/ribbon-switch-2026-12-25/README.md, where LINES 5 and 6 are LINES 1 and 2 here;","(docs/validation/ribbon-switch-2026-12-25/README.md, where LINES 5 and 6 are LINES 1 and 3 here;"); t("MEASURED BY A FRESH READER who built both lines","MEASURED BY A FRESH READER who built LINES 1 and 3")
t("what the cap is for.","what LINE 2 is for. LINES 2 AND 4 WERE MEASURED ON ANOTHER TREE, the trial's (docs/validation/spec-river-towns-2026-12-23/P/README.md): their figures of named towns are guides, not pins, wherever a pin says 'measured anew'.")
t("THE CELLS ARE ON THE BASE:","THE CELLS ARE ON THE BASE, laid by the session before this round (ccc53f28 has `lotsShare` 0.12 and `outsideLeastHa` 1, and neither `suburbReachM` nor a `loose...` cell; one missing or other than here: STOP AND REPORT):")
t("the rows and the clusters' rings)","the rows, which that text calls S15 LINE 2's, and the clusters' rings, `S6Input.loose`)")
J['this']=T['t']
J['rows']=J['rows'].replace("K/README.md and L/README.md","K/README.md, L/README.md, P/README.md, P/clusters.ts.txt and P/cap/")
json.dump(J,open(d+'round-c04-s15.json','w'),indent=1,ensure_ascii=False); print([l['line'] for l in J['lines']],len(J['this']))
