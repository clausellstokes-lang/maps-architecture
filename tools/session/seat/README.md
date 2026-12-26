# The managing seat's own working scripts

They lie here so that a new container has them. They run from `/home/user/maps-scratch`: `mkdir -p /home/user/maps-scratch && cp -r tools/session/seat/. /home/user/maps-scratch/`. Paths inside them name that folder and the worktrees `/home/user/wt-land`, `/home/user/wt-group`, `/home/user/wt-amend9` (`git worktree add --detach <dir> <commit>`, then an offline install in its `plat/`).

| script | use |
|---|---|
| `landgo.sh <child> <base> <item> <tag> <records>` | makes a round's landing form (`landform.py`; `landform2.py` for another worktree), prints the land command; `renum.py` renames ledger ids |
| `rec.py`, `respec.py`, `foldedits.py`, `owners.py`, `overlap.py`, `scanq.sh`, `tailtx.py` | a ledger row; a bound entry changed; exact edits folded into a round; who owns a path; overlaps; the content scan on single files; a transcript's end |
| `cells1/lay.py`, `cells1/go.sh` | the pattern of a session seam (row, log line, record, checks) |
| `gate_small.sh`, `groupland.sh`, `probe-run.sh`, `q230-town.mts` | a small gate here; the chain's landing form; a kernel probe; the wide row of M0-a-06 S14 on a whole town |
| `nextlink.py`, `nextlink-land.sh` | the wall chain's next link, tried whole on 7c1bbb34: section "THE CHAIN" of the hand-off |
| `creates-all.json` | the newest launch of each kind of child, as patterns |
| `busy.txt` | the items that may not land from elsewhere |
| `chk34.mjs` | runs the two round scripts with stand-in agents |
| `link3.py`, `link3b.py`, `link3-land.sh`, `link3a-land.sh` | the third link of the wall chain's arm A (builder's tree + the head + the check of the round before + a round of another item); `-` in place of a branch leaves that part out |
| `lay_armb.py`, `armb-{land,commit,near}.sh`, `basereds.py` | arm B: its records, commit, near run, and the list of the base's own reds pushed to `wip/wall-group-b-reds` |
| `cells2/{lay.py,go.sh,go2.sh}` | the newest pattern of a session seam; `cells2/where.mts <json> <line>` and `cand.mts '<text>' …` print the positions of listed runs in a text, so that a note is worded once |
| `j2/frame_ends.py <worktree>`, `j2/frame_census.sh`, `j2/final_form.sh`, `j2/rings_conflicts.py` | the cure for roads that run on along the map's edge on a tree of the chain, its paired census of 64 towns, and the switch of the rings' conflicts on the next common base |
| `riverdraw.py`, `gapwalls.py` | the picture of walls at a river from a child's raw lines; how much room lies between two walls and what a rule of 150 m would merge |
| `walldraw.py` | the picture of 25 December 18:35Z: shared walls above, suburbs, rows and loose groups below |
| `join_j2.sh`, `j2-check.sh`, `j2-land.sh`, `near-j2.sh` | the chain's second common base: the joins, install/build/lint/verify/scan, the records landed anew in the order of the lanes, its neighbour folders at 10 runs |
| `join_j3.py <worktree> <head>`, `j3-check.sh`, `j3-land.sh`, `j3row.py`, `near-j3.sh`, `reds.py <near folder> <out> <tree>` | the integration tree J3: the joins with their hand settlements, install/build/lint/verify/scan, the records, its neighbour folders at 10 runs, and the list of red tests one line each |
| `profbuild.mjs <plat dir> <drv.ts> <out.mjs>` | the bundle builder of the S5 profile for the present enceinte/commit.ts (the profile tool's own build.mjs looks for a field that is gone) |
| `sides/{patch.py,hook.mts,run.sh,whole.mts}` | counts, on real towns, the standing vertices a line leaves on its other side (Q357) |
| `joinchk.py`, `j3-rec.sh` | a closing check joined on a tree of the chain (notes by three-way, verdict and record taken, rows and log lines added); records landed again there, then landed:verify, scan, build and lint |
| `cells3/{lay.py,go.sh,go2.sh,allow.mts}` | table cells laid on a tree of the chain (`lay.py <worktree>`, then `go2.sh <worktree>`); `allow.mts` adds the words a changed registry column needs to the scan's standing entry, without printing them |
| `loosedraw.py`, `draw84.py` | the picture of 25 December 19:37Z (loose groups); the wall that runs in the river (river 84) |
| `filehist.py` | the history check's result as two pages of the studies |
| `j2towns.sh`, `town.mts`, `ends.py`, `astray.py` | towns S1 to S5 on a tree of the chain: copy `town.mts` and `cmp.ts` to plat/bench/fr/ of the worktree, then `j2towns.sh <worktree> <out> <processes> "kind seed" …`, one JSON line a town; `ends.py` counts road ends at the map's edge, `astray.py` the streets that stand outside the last stage's land (needs shapely) |
| `six.mts <out.jsonl> kind:seed[:areaHa:walledHa[:growth]] …`, `ringprobe.mts kind:seed …` | probes for plat/bench/fr/ of a worktree (run in plat/bench as `node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/<probe> …`): S1 to S6 with the open land inside the last wall, its water gates and how many are cut in two (`FORMS=1` for one run a town), and the parts of the last stage's land, how much lies in its outline, the gap between the two largest |
| `besides.py`, `doubleback.py <jsonl…>`, `backdraw.py`, `netdraw.py`, `fk.sh` | main roads side by side in the land beyond the last wall; roads of the last stage that come back towards the town; pictures of both; towns with a trial's own trace |
| `join-rec2.sh`, `nomodel.py`, `s14join.py`, `s15join.py`, `wg16.py` | the newest join on the integration tree: records landed again (`JW=<worktree> JT=<suffix>`; notes and verdicts with all their owned paths, items with none), seat cells without a model's name, the settled conflicts of two rounds, a seam's row |
| `near-j3c.sh`, `near-j3d.sh`, `near-j3t.sh`, `near-proto.sh`, `prev2.sh` | the folders run on the integration tree, the combined trial of 103 cities and 32 small towns |
| `wg17.py`, `wg18.py`, `wg19.py`, `wg20.py` | the seams of the last joins on the integration tree: CLEAN-ROOM row, log line, small test texts (`wg20.py` is the newest pattern) |
| `e02join.py`, `s16join.py` with `s16lay.py`, `s20join.py` | how M0-e-02 S6, M0-c-04 S16 and S20 were settled with what stood on the tree (`s20join.py <worktree>` after S20's source patch) |
| `sharedwalls.py`, `sharedsum.py`, `joints.py`, `watergates.py`, `bridgegate.py`, `riverside.py`, `insides.py`, `backdraw.py` | readers of the town lines: walls that share a line, their joints, water gates cut in two, a bounded town's bridge gate, land and houses on the river's side, open land inside a wall |
| `reds.py`, `redcmp.py <old> <new>`, `towns103.txt`, `cmpgy.py` | a list of red titles out of a near folder, two lists compared, the usual sample of 103 cities, two folders of towns compared |
| `again.py <letter> <your session id>`, `setseat.py <your session id> "<your Co-Authored-By line>"` | everything `create_session` needs to start a child of the table again from its branch; your identity put into the copies in the scratch folder |
| `mk-wave.py <commit>`, `mk-hs.py <commit> <tree>`, `mk-chk.py <spec.json>`, `<letter>-create.json`, `addchild.py`, `j910.py`, `rec.py` | launch texts of a wave, of one child of it, of a closing check, and those that were sent; a child entered in live.json; the newest record script (`rec.py - "<subject>" <body> <paths> --own` commits and pushes them) |
| `bothrows.py <file> …`, `s13join.py <worktree>`, `whole3.sh`, `readwhole7.py`, `bigblocks.py`, `depthcmp.py`, `longblocks.py`, `cropblocks.py`, `whyuncut.py` | conflicts of tables and notes where both sides stay; the block cutter's round settled on the integration tree; whole towns S1 to S8 and their readers: blocks by size, place, quarter and length, two folders compared, a quarter drawn twice, why pieces were left whole |
| `HANDBOOK.md`, `CODE-MAP.md` | how the seat's work is done; where things stand in the code |
| `mk-hs.py <commit> <hash>`, `mk-ht.py <commit> <hash>` | launch texts of single children made with mk-wave's own form |
| `partdraw.py <out.png> <x m> <y m> <half m> "<file.jsonl>=<title>" …` | a window of whole towns drawn side by side: outline, water, blocks, all ways, walls with their gates |
| `wlmerge.py <worktree>` | the working line merged into the integration tree: run it after `git merge --no-commit --no-ff <working line>`; it settles CLEAN-ROOM.md, choices.md and the scan's allow list; then `python3 tools/bundle_architecture.py` there, and the five records it names are landed again |
| `mk-gate.py <gate name> <full landed commit> <first letter number> "<which landings>"` | the three creation prompts of a gate in three containers; NEAR and SOURCES are read from the diff against the last gated commit (its fifth argument; default f5194b3e). Pattern: `gate-create.json` beside it; `SEAT=<session id>` names another parent, `OUT=<folder>` another place |
| `tools/session/named-towns/` (README, 16 probes, `reds.py`, `mutants.py`) | tests that hold a named town or a digest, put right after a round that moves towns: the causes in the order to try them, how the first town with a property is found, the traps, the times (child HL's second batch) |
| `rulings.py <transcript> <out.md> <from ISO time> [write]` | the seat's messages to the children since a time, appended word for word to the wave's rulings file |
| `j911.py`, `wg21.py` | the newest record scripts: a ruling with its queue rows, a join's row and log line |
| `s15cjoin.py <worktree>`, `mk-hu.py`, `mk-hv.py` | how a finished check with its missing test is laid on the integration tree with its notes renumbered; the launch texts of two children that write a round before they run it |
| `srcjoin.sh`, `a09s23join.py <worktree>` | a child's sources and tests laid over another tree by three-way for a base or a preview that never lands; the three files and one deleted test in which M0-a-09 S23 meets M0-a-08 S7 |
| `takeresume.sh <letter>=<branch without wip/> …` | a paused child's page fetched from its branch and filed under children/resume/ |
| `pause_live.py`, `pause_books.py`, `pause_left.py` | the pause of 2026-12-26: live.json, the ledgers and the hand-off files brought to one state by script (pattern for the next hand-over) |
| `sweep.sh`, `sweep.mts`, `sweep.py`, `sizes.sh`, `sizesdraw.py`, `bigs.sh`, `one240.mts` | towns of other sizes (8 to 900 ha walled) laid S1 to S6 in one process each, read, and four of them drawn at one scale |
| `gate7.py`, `groupcheck.sh`, `groupreds.sh` | how a gate's result was written into session-gates.md; install, build, verify, lint, scan and near tests of a joined base in one go; a base's own reds in whole folders |
| `townq.mts <kind> <seeds> <radius or 0> <out> …`, `gatesplit.mts <seed>` | one town, one JSON line, S1 to S5 or S6 (`HA=<area:walled>` for its size); a river town's water gates: which points of the wall stand between the two banks after S5 and after S6 |
| `land-m0a05s21.sh`, `land-m0a06s14.sh`, `land-m0c03s6.sh`, `paper.sh` | landing scripts as `landgo.sh` wrote them, kept as patterns; a merge tried on paper |
| `wg24.py`, `wg26.py`, `owns-c04-notes.txt` | seams of the joins L-1221 and L-1223 (the newest pattern); the seven owned paths of build-M0-c-04-notes |
