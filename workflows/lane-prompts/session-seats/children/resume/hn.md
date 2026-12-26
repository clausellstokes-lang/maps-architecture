# Child HN — M0-c-05, S11 done, S12 on trial: paused, goes on in a fresh session (state of 2026-12-26 08:00Z)

R = /home/user/maps-architecture. This file stands on `wip/child-c05s11` (a backup branch on main bd8386643; never merge it). Binding besides it: R/tools/session/child-recipe.md,
R/tools/session/child-resume-2026-10-20.md, workflows/lane-prompts/session-seats/children/launch-fresh.md and .../launches/hn.md (both on `claude/youthful-rubin-nvkvm0`).
F11 = R/docs/validation/side-streets-2026-12-26, F12 = R/docs/validation/coarse-faces-2026-12-26, both on this branch.

## Done
- **S11 (side streets), build only: LANDED 2026-12-26 06:39Z**, `wip/child-c05s11-build` @ 572fb75dce7f9980a7d0bd5784405b106247ec34, taken by the parent, in wip/chain-base-1. Its own closing check has NOT run.
  Text F11/round-c05-s11.json (7 lines), trial F11/trial/. Records: M0-c-05.json, build-M0-c-05-notes.json; rows L-1840, C-1080, N-s11-1 to -6; landed:verify ok, scan 0 unreviewed.
- The testkit edits S11 needs (F11/testkit-*.diff) were taken by the parent; do not lay them again before looking whether they stand.
- **S12's trial: the prototype and its count on S11's landed tree are done** (883 runs). F12/trial/README.md has every figure, what each function does and how to run each script; CAUSES.md the causes.

## What S12's trial has shown (figures of the trial seat; not rerun by a second seat)
- Cause: all 150 dead ends read in 20 towns stopped at the 83 m clearance; joining the near ends cures 0 coarse faces.
- Cure: one step `closeStreets` after the last stage (capacity.ts, `joinOf` in legality.ts, `standingFeatures` in proposals.ts). No stream drawn, nothing earlier redrawn; towns without a sign the same to the byte (260 of 883).
- GX's 425 towns, before > after: coarse faces inside 150 > 2 (bar 15); open ends within 5 m 156 > 16; far pieces above 2 ha (Q398) 115 > 16; pairs under 12 m (Q310) 282 > 0; length +0.91 % (bar 2; one town in ten over 3.7 %);
  S5 refusals 0; streets on one another 0; S5's time +0.5 to +2.3 % on four middle towns, two rounds only (bar 5).
- On wip/chain-base-1: patch applies as it is, type-checks, 25 pins green; only 19 of 425 towns laid.

## Bars not met — the parent rules
1. "No face above twice the top": 7 of the 883 runs keep one (river 2 area=400; river 47, both rings; relief60 23 coarse=1; relief60 38, both rings; relief-60 38). No way at all on the outline, so no street can start: they
   want a bridge or a gate road (growth/mainRoads.ts, backbone/), not a side street. Proposed: a row for that owner, the bar read without them.
2. Coarse faces OUTSIDE the last wall that a main road touches (16 of 20): not treated; S6's perimeter is no line yet when S5 closes. Proposed: leave to the row of the outside faces (Q389).

## Rulings of the parent that stand in no other file
- S11: R2 only for an end moved behind a crossing; a step keeps its own line, the ends that stop short by it are S12's first thing; the tails stay out; the three made areas 36470, 44897, 96864 (a lost stage) are cured
  in S12 only if it touches where the next step starts, else a row of their own — it does not touch it: A ROW OF THEIR OWN. The collinear chain seeds 1165799859 and 322 (red on the base too): the parent makes the row.
- S12 = Q391 + Q398 + Q310's pairs. Bars: at most 15 of the 149 left, each named with its clause; none above twice the top; no new dead end under 12 m, no streets on one another (Q387), no new spur; length at most +2 %, S5's time
  at most +5 % on the middle town, both for ALL of S12; S5 refusals 0; largest quarter before and after. GX's one-face-quarters.tsv (212 inside, 16 outside) is the list the bar is read against: a face on it that the cure misses is named with why.
- S12 is bound and built on wip/chain-base-1 @ bd6f6f764ac725f692a22eecea6288acb45c53a8. A landing that changes a line of it is joined by the parent, not by the child.
- After S12's build ONE closing check (fable, further rounds from 13) over BOTH legs, S11's 7 lines and S12's 6. A check that fails on a missing test alone opens no further round: its text goes in the check's notes, the parent lays it.
- RELATED@1000 is not run; in its place packages/layout/test/{growth,districts,pipeline} + packages/testkit/test/layout ONCE at PLAT_FUZZ_RUNS=10, near.sh, seed 779804154. A red counts only if the base is green at the same seed.
- OWNS: packages/layout/src/growth/{capacity,proposals,prune,legality,heading}.ts and packages/layout/test/growth/s5cd/. Ids: go on in L-1840.., C-1080.., N-s12-1...

## THE NEXT STEP
1. Setup by launch-fresh.md (Node 24.12.0, machine id), but the tree is the chain base with this branch's folders:
   `git -C $R fetch origin wip/chain-base-1 wip/child-c05s11 && git -C $R checkout -q -B main bd6f6f764ac725f692a22eecea6288acb45c53a8`
   `git -C $R checkout origin/wip/child-c05s11 -- docs/validation/coarse-faces-2026-12-26 docs/validation/side-streets-2026-12-26 tools/session workflows/lane-prompts/session-fix-cloud/specs.json workflows/lane-prompts/session-seats/children/resume/hn.md && git -C $R reset -q`
   then in $R/plat `corepack pnpm install --frozen-lockfile && corepack pnpm build && corepack pnpm landed:verify -- flow-7 --item M0-c-05` (must be ok). (On this chain base install and build passed; landed:verify was not run.)
2. Finish the trial on that base in a worktree with F12/trial/prototype.patch and hooks.patch laid: union.txt with both.ts (estimate 35 min at three processes), stats.py; time.sh for S5; the growth tests s5cd and s5ab on base and
   prototype; mutants.py again (last run before the 20 m grid). Compare the faces left with F12/gx/one-face-quarters.tsv: the WHOLE list (228 rows); the seat's comparison used a cut copy. The new red in s5cd is locator.test.ts:
   a second function of capacity.ts takes a face locator; the round must rule it (named in the text or the code led through one).
3. Regenerate the text: mktexts.py, mkreadme.py, mkround.py (paths point to /home/user/maps-scratch/waves/trial-s12, set anew; their inputs are in F12/raw/). F12/round-c05-s12.json passes compose_entry.py; still wanting: the
   `<<ADDENDUM>>` (pattern: F12/launch/mend.py holds S11's points i to x), the counts on the chain base, the final tests. The managing seat of the child has NOT yet held this text against the code: do so.
4. `python3 $R/tools/session/compose_entry.py $R/docs/validation/coarse-faces-2026-12-26/round-c05-s12.json --append`
5. Render: folder /home/user/maps-scratch/session-fix with F12/launch/{specs.json,render.mjs,args.base.json,args.pre.json} as pattern, specs.json taken anew from $R/workflows/lane-prompts/session-fix-cloud/ after step 4, its "args" =
   the fitted args (`python3 $R/tools/machine_args.py args.pre.json --out args.fitted.json`), its "workflow" = $R/workflows/23-build-m0-waves.js; `node render.mjs specs.json briefs`. Lane keys must read
   build/M0-c-05-fix-s12 and check/M0-c-05-close-s12. The check's brief must name S11's lines too (F11/round-c05-s11.json): put it into `checkExtra`.
6. `Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-c-05", "briefs": "/home/user/maps-scratch/session-fix/briefs/prompts-c-05s12.json", "maxRounds": 2, "from": 12, "next": 13,
   "seats": {"build": {"model": "opus", "effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model": "opus", "effort": "medium"}}}})`
   (build, then the one check over both legs). Watch the landing with the pattern `build/M0-c-05-fix-s12 (LANDED|BLOCKED)`, send the parent the hash, snapshot loop as point 3 of your prompt says, to wip/child-c05s11-b (do NOT start F12/launch/snap_loop.sh: it pushes over the old branch, the only copy of the paused work), hand-back by launch-fresh.md step 7.

## Known reds (base alike)
S11's build: NEAR 303 green, 22 red (20 the base's, 2 testkit ones since taken); at 10 runs 1015 green, 69 red (67 the base's). Lists: F11/reds-*.txt. s5cd on an earlier form of S12's prototype: 24 red before, 25 after (locator.test.ts).

## Raw rows
F12/raw/: rows-both.json (every run, before and after), stats*, logs, s-both.tar.xz (the full records of the 883 runs), s-rest.tar.xz (chain, base and side trials). Waits for another round: the two rulings above, the row of the three areas.
