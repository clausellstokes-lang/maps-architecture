# Child HV: paused 2026-12-26 07:55Z, goes on in a fresh session

Branch wip/child-c04s8. R = the clone, F = docs/validation/last-stage-2026-12-26/ (README.md first), K = F/pause-0755/. Rules: tools/session/child-recipe.md, child-resume-2026-10-20.md, and in children/ launch-spec.md, launch-fresh.md, launches/hv.md.
Machine used: linux 4cpu 16gib Xeon 2.80GHz, Node 24.12.0. No workflow, seat or run of this child is alive; the container and /home/user/maps-scratch are lost.

## DONE
* The trial of the map's edge (Q392): 237 towns before and after (F/trial/count-s12.txt, moved-s12.txt; digests a town in K/towns/r0.tsv and r2.tsv).
* M0-c-03 S12: text launched from c5e3d41331a82dab9baf7689253fae3766194989 (F/spec-M0-c-03-S12.json), read by a refuter (F/review-s12.md, all seven points taken).
* The rows without a line, with reasons: F/README.md. The picture for the owner: F/picture-for-the-owner.png. Three lines handed to M0-c-04 S18: F/for-M0-c-04-S18.json.

## HALF DONE
**1. M0-c-03 S12, build seat, no LANDED line, no record, no closing check.** In the tree of this branch, on base 73647546: src/backbone/stage.ts, test/backbone/{outward,meet,edge-towns}.test.ts. Finished: code; pins (outward, meet; edge-towns 8 of 8); 32 of 32 mutants red (K/s12-build/mut.txt; E28 is green in its first line and red in its last, after its pin came); 228 of 237 towns laid, each the same as the prototype by digest (r3-s12-build.tsv against r2.tsv); not laid: relief-60 15, 16, 18 to 23, 25.
  NEAR (packages/layout/test/backbone, full strength, seed 224416893): chunk 000 through with 7 reds, which the seat's lane line calls the base's; chunk 001 cut off near its end, 5 reds seen, the five of outward.test.ts that the untouched base has too (F/figures-s12.json names them); chunk 002 not run. Logs: K/s12-build/near/.
  Not begun: growth, pipeline, districts at PLAT_FUZZ_RUNS=10, seed 779804154; rows C-1260 and L-2200; lint, build, scan; the record. The notes section is drafted: K/s12-build/notes-draft.md; open in it: LASTB, LASTT, UNMOVED, CALLS, CHANGED, REVIVED.
**2. M0-c-04 S8, five lines, NOT BOUND.** F/spec-M0-c-04-S8.json (from F/make-s8.py and F/figures.json: "shift" and "bars" are still placeholders), F/trial/s8-prototype.patch, F/review.md (first reading, taken over), F/review-2.md (second reading, stopped early, NOT taken over).
  Shown on wip/whole-ahead-3 with S12, 101 towns (K/towns/count-p0-p1.txt): ends short of the edge 8 to 0, starts at the edge 10 to 0 (69 towns), roads left out 2 to 0, gates 1102 and 1102, 26 towns move. On chain-base-1 only 10 towns: 5 move, roads and gates alike.
  **LINE 5 IS NOT RIGHT AS WRITTEN (review-2.md 1 and 2):** (a) a vertex left out of `cand` also unmarks the ground beside its road, so towns move without cause and a road may end 85 m beside another; cure tried on 8 made towns: keep it in `cand`, leave it out in `addSources` and `mayStop`, read `beside` from all of them (K/refuter/line5-switches.patch holds it behind switches). (b) flat, 240 ha with 220 walled, seeds 2 and 3 lose 2 later roads each. MY PROPOSAL, not run: a road with no vertex farther in keeps those it has, as `forkStarts` does for its 500 m. LINE 1 (point 3): `ledTo` must be `rims` itself where every rim node is dry.
**3. M0-c-04 S31, the speed leg.** F/trial/s31-prototype.patch on S8's prototype: rows 3 and 4 of docs/validation/s5-s4-speed-2026-12-22/batch-5.md (`boundaryCrossings` by rows of height, `nodeGrid` kept by lattice in a WeakMap). River 21 and flat 9: every field of the town's line equal. Gain not measured (the machine was full). No text yet beyond batch-5.md's rows with their pins and mutants.

## RULINGS OF THE MANAGING SESSION (07:41Z, 07:44Z) THAT STAND IN NO OTHER FILE
* S8's base: wip/chain-base-1 @ bd6f6f764ac725f692a22eecea6288acb45c53a8 (S17, S23, S12 as built, M0-e-04 S9). Its stage.ts is this branch's to the byte. If a landing changes a line there, the managing session joins it. S12's landing goes before S8's.
* S8's five lines stand, the new one too; bind when the refuter and the 237 towns are through. Lanes build/M0-c-04-fix-s8, check/M0-c-04-close-s8, further rounds from 28; rows L-2210 and C-1268 on.
* Q402 no line, closed by F/README.md's count. Q403 (b) accepted; Q403 (c) with M0-c-04 S18. Q384 accepted. The shut-off pocket: no line, the count in the notes. Q326 with child HW's M0-c-03 S13. `coarse` 23: M0-c-01 S25 LINE 4; if that bank gets no road, a line comes back.
* The speed leg is M0-c-04 S31, after S8, further rounds from 32, nothing may move, ONE closing check over S8 and S31. Ids go on from S8's.
* S12: `toEdge` takes what the gate holds as its argument `keep` only. HW's S13 stands on S12: report its full hash the minute it lands. S12 should not land without S17 (relief-3000 37 loses two gates and 48 one without it).

## THE NEXT STEP
Setup: recipe steps 2 and 3 (Node 24.12.0). Fetch by name, whole: wip/child-c04s8, wip/road-ends-base, wip/chain-base-1, wip/child-c04s17, claude/youthful-rubin-nvkvm0. `git checkout -B main origin/wip/child-c04s8`; in plat/ `corepack pnpm install --frozen-lockfile && corepack pnpm build`. Start the snapshot loop (K/snap-loop.sh) and tools/session/push_runs.sh.
**S12:** `mkdir -p /home/user/maps-scratch/waves/build-M0-c-03-s12 && cp -r K/s12-build/. /home/user/maps-scratch/waves/build-M0-c-03-s12/` (delete chunk-001.* there: unfinished), then `bash K/prep-s12.sh` (renders the brief; expect lane keys build/M0-c-03-fix-s12 and check/M0-c-03-close-s12), then
`Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-03", "briefs": "/home/user/maps-scratch/session-fix/briefs/prompts-c-03s12.json", "maxRounds": 3, "from": 12, "next": 16, "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})`
The seat goes on from its CHECKPOINT lines in docs/lane-events.log. The base's town lines (hv/r0) are gone; K/towns/r0.tsv and F/trial/count-s12.txt hold their figures.
**S8:** (1) mend LINE 5 and `ledTo` in the prototype and in F/make-s8.py; (2) two worktrees of chain-base-1, the prototype in one; tools/session/towns/town.mts and tools/session/seat/cmp.ts into plat/bench/fr/ of both; lay F/trial/lp.txt, lq.txt, l77.txt, l160.txt with K/two.sh (it expects cb0-wt and cb1-wt under /home/user/maps-scratch); count with F/trial/edge.py and moved.py; (3) figures.json, make-s8.py; (4) the refuter reads LINE 5 anew and runs s5ab file by file (K/refuter/run8.sh); (5) send the text's hash, wait for BOUND, then build on chain-base-1 with the same args object but id "M0-c-04", from 8, next 28 and the brief prompts-c-04s8.json (prep-s12.sh is the pattern).
**S31:** write its text from batch-5 rows 3 and 4 on S8's built tree, id "M0-c-04", from 31, next 32; measure S5's time on an idle machine.

## NOT TO BE REPEATED
The 237 towns of S12's base; S12's mutants and named towns; the first reading of S8; Q375's closed half (river on 400 ha, 203); the counts behind Q384, Q402, Q403, Q326.

## KNOWN REDS
outward.test.ts on 73647546: five (named in F/figures-s12.json). NEAR chunk 000: seven, in K/s12-build/near/chunk-000.log. Lists of the integration tree: F/reds-j3e.txt, reds-j3f.txt. S8's prototype turns red, to be restated: span (1), second-try (4), later-course (1), cases of far-bank and later-bank; seen on the older tree. landed:verify on M0-c-03 names files that S8 of that item changed: the base has that.
