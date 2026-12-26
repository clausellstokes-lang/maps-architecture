# HE, M0-c-04 S18: paused, goes on in a fresh session

R = /home/user/maps-architecture, B = docs/validation/ribbon-switch-2026-12-25/, T = B/s18-trial/. Read first: this page, then T/README.md, above all its section "STATE AT THE PAUSE".
Binding: tools/session/child-recipe.md, tools/session/child-resume-2026-10-20.md and workflows/lane-prompts/session-seats/children/launch-fresh.md; this page rules where they differ.

## Done
- M0-c-04 S20: PASS, handed back and taken. wip/child-c04s20-done @ 9747bfffd0b36068ea58a67fa7439fc636125311. (wip/child-c04s20 itself no longer shows S20: do not use it.)
- S18, LINE 1 tried on the OLD base 7e56dc1b9, 106 towns S1 to S6: lanes of loose groups over 30 m through another quarter 131 of 845 -> 0 of 844; groups 636 -> 645; their land 961 -> 958 ha; none refused; gates unmoved; S8 commits on ten of ten. Worse: dead ends under 12 m 431 -> 470; flat 8, river 1, relief-60 4 newly red in towns-* tests (README).

## Half done, on the base of the round: wip/chain-base-1 @ bd6f6f764ac725f692a22eecea6288acb45c53a8
- ONE LEG, three lines, one text, one closing check. Code of all three: T/wip-lines123.patch (applies there; checked). Tests: lane-through.test.ts.txt, thin-ends.test.ts.txt, clusters-restated.patch.
- NOT YET BUILDABLE: B/round-c04-s18.json holds LINE 1 alone with figures of the old base; B/s18-prototype.patch is LINE 1 alone. No fresh reader has read any of it. No workflow has been started: there is no S18 line in docs/lane-events.log.
- The base is laid (106 towns), the trial 41 of 107; neither is measured. No bar is counted on this base.
- LINE 2 (`outsideWall`): a node counts for its road only within the threshold; right on the seven towns read.
- LINE 3 (growth/boundary.ts `ribbonField`): land hanging on a road's own nodes alone is no land. River 30 and flat 28 cured; relief-3000 5 keeps two pieces of another cause (the road along the wall at its gate).
- thin-ends has one red case; mutants 22 and 23 are not held; 22 is a real fault and needs a sharper pin.

## Rulings that stand in no other file
- Rows Q399 (LINE 1), Q394 (a) (LINE 2), Q403 (a) and (c) (LINE 3). Owns: growth/clusters.ts, growth/wallside.ts, and on this base growth/mainRoads.ts `outsideWall`. NOT ruled yet: `ribbonField` in growth/boundary.ts, where the trial puts LINE 3. Ask with the text.
- LINE 1 is ACCEPTED as tried, the walk either way along the road. Bars: at most one lane in fifty over 30 m, each named; groups not fewer by more than 2 %; their land in the same band.
- Dead ends under 12 m: tell the count on the new base; look for the cause only if it stands more than 5 % above that base.
- LINE 3 is counted on the FINISHED map (S6 at least), for S5d's top-up can grow the edge again.
- Q403 (c): the reach along a road is at most the way's OWN LENGTH from its gate to the map's edge less 100 m; pins relief-60 52 and river 52. THE TRIAL SHOWS THAT THIS CURES NEITHER (measure 13q 204 -> 206 m, 139 -> 163 m); measured STRAIGHT from the gate to where the road leaves the map, less 100 m, both are 0, and the patch does that. THE MANAGING SEAT HAS TO CONFIRM.
- 30 m, 20 m, 100 m and one in fifty are our own choices, told as history nowhere.
- A sub-folder's names count as names of the named folder; opening a file there needs its own word (N-193 of S20). `townOutline`: (c) holds over (a) (N-196). The three wanted tests of N-198 go with child HS.
- Ids: CLEAN-ROOM L-1522 on, choices C-0921 on, notes from N-240, further rounds from 30. Build opus/high, check fable/high. If a landing changes S17's or S23's lines, the managing seat joins it.

## The next step, in commands
1. Setup: recipe steps 2 and 3 (Node 24.12.0, install), `pip install shapely matplotlib`. Fetch this branch, `claude/youthful-rubin-nvkvm0` and `wip/chain-base-1`. Tools and texts (workflows, tools/session, B) come from this branch, plat/ and docs from the base:
   `git -C $R checkout -q -B main bd6f6f764ac725f692a22eecea6288acb45c53a8 && git -C $R checkout origin/wip/child-c04s18 -- workflows tools/session docs/validation/ribbon-switch-2026-12-25 docs/validation/whole-towns-2026-12-26 && git -C $R checkout origin/claude/youthful-rubin-nvkvm0 -- docs/validation/ribbon-switch-2026-12-25/reds-s17s23.txt && git -C $R reset -q`, then `corepack pnpm build` in plat/.
2. Worktrees: `for w in base2 trial2; do git -C $R worktree add --detach /home/user/maps-scratch/s18-$w bd6f6f764ac725f692a22eecea6288acb45c53a8; done`; in each an offline install and `mkdir -p plat/bench/fr`, then tools/session/towns/town.mts and tools/session/seat/cmp.ts copied into it. In s18-trial2: `git apply $R/T/wip-lines123.patch`; T/town-rec.diff goes on its town.mts (for rec.py).
3. Raw lines back: `mkdir -p /home/user/maps-scratch/waves/s18`, there `for f in $R/T/raw/*.tar.xz; do tar -xJf $f; done`; T/*.txt lists and T/*.py copied there too, sheets/towns107.txt as well (it holds 106 names).
4. README's NEXT THREE STEPS: finish the trial (about 7 minutes at three processes), measure and compare, mend thin-ends, sharpen pin 22, take the `__REC` block out of `outsideWall`; rewrite round-c04-s18.json, s18-prototype.patch and README.md on this base.
5. One fresh reader (opus, an hour at most) as for S20: it writes B/reading-s18/edits.json and README.md; pattern: B/reading-s20/.
6. `bash $R/T/launch/bind-s18.sh` (folds, appends to specs.json, renders, echoes `build/M0-c-04-fix-s18` and `check/M0-c-04-close-s18`; written, not run: there was no entry yet). Push, send the managing session the hash in one line, then launch:
   Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-04", "briefs": "/home/user/maps-scratch/session-fix/briefs/prompts-c-04s18.json", "maxRounds": 2, "from": 18, "next": 30, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})
7. Loops from the first minute: T/launch/snaploop.sh (its branch name is wip/child-c04s18: put yours in) and tools/session/push_runs.sh <name>.

## Known reds
- For bd6f6f764 at 10 draws, seed 779804154, a list was being made by the managing session; it has not reached this branch. Older lists: B/reds-*.txt. M0-c-03 S12 moves most towns a little: judge by replay on the base.

## Waits for another round
- Lanes that join a street of the suburb: they would be laid after S5c's queue, growth/proposals.ts. The road along the wall at its gate (relief-3000 5). Far banks beyond rivers of 270 to 300 m (siting/). Whether loose groups should keep more than 80 m from each other.
