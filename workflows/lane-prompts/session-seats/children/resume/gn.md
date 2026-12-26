# Resume file of child GN — M0-a-05 S22 (paused 2026-12-26, goes on in a fresh session)

Branches: `wip/child-a05s21` (this one: the whole tree of S22 on S21's, laid on 9fcbbf012c), `wip/child-a05s21-runs` (results of the
long runs, scripts, probes, the rendered brief). `wip/child-a05s21-leg1` and `-build` are frozen and spent.

## Done
- Leg 1, M0-a-05 S21: PASS, landed by the managing session (90a8bb6b6). Nothing is left of it.
- Leg 2, M0-a-05 S22, five lines: BUILT, ready-for-check, LANDED line build/M0-a-05-fix-s22; ids L-1243, C-0712; `landed:verify` ok.
- S22's closing check: ENDED 2026-12-26 08:06Z, verdict FAIL, LANDED: two failing lines, each a MISSING PIN; NO SOURCE LINE IS WRONG.
  Verdict plat/docs/build/checks/M0-a-05-s22.md; ids L-1244, notes N-s22-c1 to c9. (1) LINE 2: `nothingFiner` is held by no test
  (mutant b9 commits a chain inside a finer face that the tree refuses E_KEPT). (2) LINE 5: the order of the tie's keys, the smaller y, then
  the smaller x (mutant e9). Both in full, with the exact test cases to add: gn-failing-lines-s22.json beside this file.
- The repair, round s27, was stopped in its first seconds: nothing of it is in the tree and no lane line of it exists.

## What the build showed (its own words are in plat/docs/build/checks/M0-a-05-notes.md, 'Hardening round S22')
- LINE 1: the entry's wording has a fault, cured and pinned (`foundIn` in rewalk.ts asks the entry's own box first; mutant L1-NO-ENTRY-BOX).
- LINE 2: in an L4 batch the charge is 6 (5 at a last point), not 7 and 6. A chain of 101 points asks 135 readings, not 1 705.
- LINE 3: 250 000 made cases hold none that separates the mutant; pinned on `portRoute`'s own call, as the entry allows.
- LINE 4: fixed. `ladderfuzz.test.ts` at full strength stays red: its record s22-rungs.json predates S18 (N-s22-4; the session's to redo).
- LINE 5: the wider form. integrated-751 and flat-8 go committed -> refused, as ruled. Census rule: 0 of 66 lost.

## What a check seat need not repeat (all on the final source; logs in the runs branch, check-M0-a-05/s22/)
- Gates in the tree: install, lint, build, scan (0 unreviewed), landed:verify: exit 0.
- NEAR full strength, seed 771204022: 32 files, 1400 passed, 0 failed (the build's own: seed 465971183, 1400 passed).
- Refusal census, 10 000 per property, seeds 5150117, 88120431, 20261226: base 13, tree 13; no case differs; 2 chains that only the gate
  route commits, 0 lost.
- p2 (LINE 4), 4 000 drawn batches: 3 777 kept batches equal line for line, 223 false refusals now commit, 0 other differences; 4 000 given up as before.
- p3 (LINE 5): from the vertex the search ends with no path, below its cap, for 751 and for flat-8.
- Pin (v): the agreement test at 1798215468, 1 000 runs, green in the tree, red on the base.
- Source-reading tests at 1 000 runs, seed 20261225: 1008 passed, 7 red, all declared. RELATED at 1 000, same seed: 576 files,
  9282 passed, 18 red, all declared (list below).
- 41 mutants (mut/mut.py --list, results mut/table.txt): 35 dead, 6 alive: b7, b13, b19, b22 are equivalent (the verdict, §3.2);
  b9 and e9 are the two failing lines.

## Known reds, no line of S22
Q152's six (closing x2, dryrun, hardening-s15, restage x2); S18's six (derived 279049297, ladder x3, ladderfuzz x2); hardening 'Q58's partner';
vertexcontact 'draw 1525'; buffer 'Q211 ... finds no route on' (until M0-a-08 S7 lands); layout trim x2 (Q296); the bench site summary canary;
`ladderfuzz.test.ts` at full strength (N-s22-4).

## THE NEXT STEP
Round s27: two test cases, one corrected sentence in the notes, no source change. `R=/home/user/maps-architecture`
1. `git -C $R fetch origin wip/child-a05s21 wip/child-a05s21-runs && git -C $R checkout -q -B main origin/wip/child-a05s21 && git -C $R reset -q
   9fcbbf012c615e0b788296e0afb2cda80e3a7195` (HEAD on the round's base, the whole of S21 and S22 uncommitted in the tree, as it was here).
2. Node 24.12.0, install, `corepack pnpm build`, landed:verify: child-recipe.md, steps 2 and 3.
3. `bash $R/tools/session/push_runs.sh restore child-a05s21` (logs and probes back at their paths; the mirrors are not in it).
4. The brief, all addenda and rulings in it, is gn-prompts-a-05s22.json beside this file (rendered for 4 cpu, 16 GiB). Copy it to
   /home/user/maps-scratch/session-fix-leg2/briefs/prompts-a-05s22.json
5. Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": "M0-a-05", "briefs":
   "/home/user/maps-scratch/session-fix-leg2/briefs/prompts-a-05s22.json", "maxRounds": 3, "from": 22, "next": 27, "seats": {"build": {"model":
   "sonnet", "effort": "low"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": "fable", "effort": "high"}, "recheck": {"model":
   "opus", "effort": "medium"}}}). By the RESUME RULE the first build and check seats only return their LANDED results from disk (the check:
   FAIL with the two lines), and the workflow goes on with s27. This way back in was not tried. If the check seat starts to check anew, stop it.
6. Hand-back to the managing session with the new commit. It joins S22 by a three-way merge: S21 stands on its branch already.

## Waits for another round
The record s22-rungs.json written anew (N-s22-4, M0-a-09's file); Q331 with Q304 (M0-a-05 S24); Q357, a standing vertex left on the other
side of a course; the lawful refusals of the census, to be made to succeed at M4 (notBuilt #2). Numbers: S23 and S24 are spoken for; a
further round of S22 is s27, then s28.
