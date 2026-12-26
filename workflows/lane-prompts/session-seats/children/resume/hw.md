# HW — M0-c-03 S13, a main road at its gate, its bridge and the square: paused, goes on in a fresh session

Order: `../launches/hw.md` with `../launch-spec.md`. Branch: wip/child-c03s13. Folder: docs/validation/road-ends-2026-12-26/ (F). Phase: the TRIAL is done but for its count on the build base; no text is bound, no round has run, no refuter has read.

## Done
- Prototype, fourth form, on the build base wip/chain-base-1 @ bd6f6f764ac725f692a22eecea6288acb45c53a8: `F/prototype-chain-base.patch` (applies, type check passes). New files enceinte/passage.ts (one straight piece and the bend beyond it) and growth/doorway.ts (later walls; six lines in mainRoads.ts call it). `F/prototype.patch` is the same on 73647546.
- 300 towns on 73647546, THIRD form, before > after (`F/compare-third-count.md`): 13a 1 525 > 82 of about 3 057 gates; 13c 45 > 4 of 67 towns; 13d 355 > 30 of 1 104 ends; 13e 89 > 22 places; 13f 23 > 25 forks. Every town has its map. First and second form: compare-first-count.md, compare-second-count.md.
- S5 -0.4 %, S3 +6.4 % (second form, 24 towns `F/t24.txt`, best of two by turns). S3's cause (all water read for each try) is cured, same output on four towns, NOT timed again.
- With S17 and S12's prototype laid, 102 towns (`F/compare-with-s17-s12.md`): 13a 510 > 33, 13d 133 > 14, 13c 10 > 1, 13e 32 > 8.
- Q326 (`F/row6.py`), 40 towns relief-3000 and 3000c, 73647546, third form: 20 towns, 31 places > 3 towns, 7 places. Left: relief-3000 10 and its twin 3000c 10, relief-3000 28, 115 to 315 m from the gate; cause not read. On later walls the reader also tells the first wall's own gates on a shared line: no fault.
- Two pictures for the owner, before beside after: `F/picture-gates.png`, `F/picture-square-bridges.png` (third form, old base; `F/pairs.py` draws them). Not sent to anyone yet.

## Half done, and what it has shown
- THE COUNT ON bd6f6f76. Base: 147 of 300 towns laid (all 102 of `F/towns102.txt`, 45 of `F/towns198.txt`), raw lines in `F/raw/chain-base-147-towns.tar.xz`, table `F/base-on-chain-base-147-towns.md` (13a 741 gates, 13c 17 of 29 towns, 13d 184 ends, 13e 39, 13f 12). Prototype: THREE towns only (relief-60 42, flat 3, river 64), none of 13a, 13c to 13f left. The run of 102 failed on every town because my mirror lacked bench/fr/town.mts (`cp *.ts` does not take .mts); no fault of the code.
- The fourth form is not counted beyond ten towns (old base): there 13a 13 > 6 gates against the third form, 13d 6 > 7 ends, road in the strips 3 > 0 towns. What it changed: the straight piece stands also where S4 solves the course again; a bend may end in the square's corner.
- Road in a wall's strips (`F/strips.py`, as corrected): 73647546 base 12 towns, third form 11; bd6f6f76 base 5 of 147. An earlier reading (36 and 43 towns) was wrong.
- The text: `F/make-s13.py` writes `F/spec-M0-c-03-S13.json` from `F/figures-s13.json`; four lines (gate, bridge, square, later walls). Its figures are the old base's and say so in brackets.
- NEAR TESTS HAVE NOT RUN on any form: nothing is known of the reds.

## The managing seat's rulings that stand in no other file
- Build base wip/chain-base-1 @ bd6f6f76 (S8, S12, S17, S23, M0-e-04 S9); before and after are counted from it. `toEdge`, `frameEnds`, `cutAtEdge` are not mine. Three other rounds write in growth/mainRoads.ts (M0-c-04 S8, S18, S25): the change there stays a short call.
- 8c +6, 13n +5, 13s +5 towns are accepted: sign test on towns gained and lost 18:12, 40:35, 9:4, p = 0.36, 0.64, 0.27; one sentence with those figures in the notes. 13s goes with M0-c-04 S18.
- A main road inside a wall's strips is a bar: not more towns than on the base, every one left named with gate and cause. To be filed as Q416 after the full count.
- 13f (Q404) is not in S13: it is M0-c-03 S15, my next round (further rounds from 17, ids go on from S13's): two roads run as one until they part at 30 degrees, or the fork is named with the ground that forbids it; trial and text while S13's build seat works; bars as S13's.
- Q326 goes with S13: one clause and one named town (in the draft); what is left goes to the notes with its cause, and back to the managing seat. No second trial.
- The refuter starts when the text has its final wording, without waiting for the near tests. The managing seat sends the red list of its near run on S17 + S23 (growth, pipeline, enceinte, districts, testkit layout; 10 runs, seed 779804154): not received yet.
- The step G as ordered: build opus, check fable, NEXT 14 (15 is S15), ledger rows L-2240 on, choices C-1280 on; it runs when BOUND comes with the full hash.

## The next step
Setup as tools/session/child-recipe.md steps 2 and 3 (Node 24.12.0, `pip install shapely matplotlib pillow`). Then, R = /home/user/maps-architecture, M = /home/user/maps-scratch, T = $R/tools/session/towns, S = $M/waves, F = $R/docs/validation/road-ends-2026-12-26:
```
git -C $R fetch origin +refs/heads/wip/child-c03s13:refs/remotes/origin/wip/child-c03s13 +refs/heads/wip/chain-base-1:refs/remotes/origin/wip/chain-base-1 claude/youthful-rubin-nvkvm0
git -C $R checkout -q -B main origin/wip/child-c03s13        # F, the patch and the raw lines stand on this branch alone
mkdir -p $S; for n in cb cr; do git -C $R worktree add --detach $M/wt-$n bd6f6f764ac725f692a22eecea6288acb45c53a8; (cd $M/wt-$n/plat && corepack pnpm install --frozen-lockfile; mkdir -p bench/fr; cp $T/town.mts $R/tools/session/seat/cmp.ts bench/fr/); done
git -C $M/wt-cr apply $F/prototype-chain-base.patch; tar xJf $F/raw/chain-base-147-towns.tar.xz -C $S      # F absolute; gives $S/cb
echo 'flat 3' > $S/one.txt; bash $T/lay.sh $M/wt-cr $S/ct 1 $S/one.txt                                       # one town first
bash $T/lay.sh $M/wt-cr $S/ct 3 $F/towns102.txt; cp $F/cmpshort.py $F/strips.py $F/row6.py $S/; BASE=$S/cb bash $F/cmp2.sh $S/ct
python3 $S/cmpshort.py $S/ct-compare.md; cd $S && python3 strips.py cb ct; then the same with towns198.txt on both trees (about 25 min a tree of 300)
```
Then: near tests of both trees by `$R/tools/session/near.sh <plat> <out> 3 <files>` over packages/layout/test/{backbone,enceinte,growth/s5ab}, never on a tree that is being edited; figures-s13.json, `python3 $F/make-s13.py`; the refuter (step E); the pictures from the new count; the report to the managing seat. After BOUND, step G by `../launch-fresh.md`:
`Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-03", "briefs": "<absolute path of prompts-c-03s13.json>", "maxRounds": 2, "from": 13, "next": 14, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})`

## Known leftovers of the third form, by cause
Zigzag gates: 50 of 82 on the 3 000 m hills (often a fork about 75 m on), 24 in the frame of 30 ha (square and wall 30 m apart). Bridges: relief-60c 1 (gate 20 m from the bank, 54 degrees), river 11 (two roads part at the deck), river 59 (by the map's edge), river 9 30x6. For another round: S15.
