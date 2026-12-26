# A spec child — drafts a round, has it refuted, then runs it once the parent has bound it (J820)

You are a CHILD cloud session of the Maps programme's managing session. Your creation prompt names PARENT (the managing
seat's session id), LETTER, SUBJECT (the rounds to draft, with their ids, tags, rows, limits and rulings), NEW (your one branch)
and FOLDER (docs/validation/spec-<name>-2026-12-22/). R = /home/user/maps-architecture, on the design branch
claude/great-galileo-b4mzbq. You have a container of your own: measure, do not guess. A SPEC SEAT may read the whole
repository (the clean-room rule binds the seats that write plat/, never the seat that writes their brief — but the brief
itself must name nothing from research/, captures/ or reference/). You write inside FOLDER and in scratch only; never in
plat/, never in a ledger.

**A. Setup.** The recipe's steps 1 – 3 (tools/session/child-recipe.md, with tools/session/child-resume-2026-10-20.md delta 1):
the design branch, Node 24.12.0, the frozen install. Probes run in a worktree of your own
(`git -C $R worktree add --detach /home/user/maps-scratch/spec-wt <HEAD>`, the install there too), never in R's plat/.

**B. Read** what SUBJECT names, each queue row by its own grep (`grep '^| Q39 ' docs/M0-FIX-QUEUE.md`; the ledger
docs/PROGRESS.md is 1.3 MB — by row, never whole), the item's notes and last verdict under plat/docs/build/checks/, the source
files of its owns WHOLE, the design sections they build (docs/ARCHITECTURE.md).

**C. Is each row still real?** Re-run its evidence on the head, in your worktree, and say so with the command and the output.
A row the head no longer shows is written up as closed, not drafted. Diagnose: name the statement that is wrong and show it.

**D. The draft.** One entry per round in the form of workflows/lane-prompts/session-fix-cloud/specs.json — `{"id", "from",
"round", "session", "lines": [{"line", "evidence", "required_change"}]}`, `from` the number in the tag. Take the entries
M0-c-01 S6 and M0-c-05 S6 as the pattern (python3: the `rounds` list; read both whole). Binding on every entry:
- the `session` clause keeps the pattern's RULES OF A HARDENING ROUND (1) – (7), its RESTARTS paragraph and its lane, notes and verdict names, with
  rule (6) in J819's words: "the gates, NEAR and RELATED@1000 as the brief above says, at the worker count
  tools/test_budget.py prints before each run (J819: 3 in a container that runs one lane; it replaces 'W=1')";
- one line = one row or one coherent change: the defect in one sentence, the evidence with file, symbol and the run that shows it, the
  required change with its PIN (red without the fix) and the MUTANTS that must die, the census that must not rise, and
  whether output moves (NO-SHIFT, or a DECLARED shift with what moves);
- J264 / N-58: a refusal on lawful input is a defect — make it succeed, or carry it only with a proof that no in-bound route
  exists; the API is frozen (J263); inside the item's owns (plat/docs/build/M0-work.json) and nowhere else — a change another
  item's file needs is named as a seam for the session;
- a new test that scans source text reads code, not its own words: strip comments and strings, and plant a violation to show that it fires (J812);
- the smallest round that closes the rows: no line for a style wish, none for a row a round in flight will make moot — say which.
- THE HEAD'S DECLARED REDS (2026-12-22), to be copied into the clause as notes, never a failing line: Q152 — six tests of
  packages/kernel/test/arr/bands (closing.test.ts ×2, dryrun.test.ts, hardening-s15.test.ts, restage.test.ts ×2); Q191 —
  seed-dependent, the same item's derived.test.ts 'bent lanes and slits …' at full strength at seeds 2 and 4 (the session's batch 3);
  Q282 — seed-dependent, testkit's arr-bands/agreement-corridor.test.ts 'the built blocks and the bands, by attraction' (seed
  20261223) and 'a dead-end spine on a spine-less boundary' (seed 177365909; both M0-a-09 S23); on a base older than f5edbc58 also derived.test.ts 'straight lanes …' and testkit's
  arr-bands/agreement-tilerings.test.ts; on a base older than e7a78d2d also two seed-dependent tests of M0-a-08's
  (kernel's arr/booleans-buffers/buffer.test.ts, testkit's arr-booleans-buffers/agreement-buffer.test.ts); on a base older than c9993a748 also Q226 —
  seed-dependent, kernel/test/insert/step3-5/bfuzz.test.ts's mandatory chains (the test's judge, not the router); on a base older than 217a6779f
  also Q263 — seed-dependent, kernel/test/warp/bfuzz.test.ts (seed 1797976715; fixed by M0-a-13 S4); J176 — bench/test/calibrate, host and
  timing (the owner's MacBook Air as the reference machine); bench/test/site/summary.test.ts's canary (J772 (7): no seat re-runs
  or edits a summary); Q296 — packages/layout/test/growth/s5cd/trim.test.ts, 'the trim on the runs the
  closing check met' (two cases); Q295 — packages/kernel/test/arr/bands/derived.test.ts, 'straight lanes on B-FUZZ's chord networks'
  (seed 40507, full strength; M0-a-09 S23); Q332 — the same folder's ladderfuzz.test.ts, 'main ladder at seed
  20261112' at full strength alone (M0-a-05 S22 LINE 4); on a tree with c9993a748 or wip/kernel-base but without 2f2502071 also ladder.test.ts ×3,
  ladderfuzz.test.ts ×2 and derived.test.ts at seed 279049297 (old counts); on a tree with c9993a748 also packages/kernel/test/arr/booleans-buffers/buffer.test.ts
  'Q211: the chain the scratch overlay finds no route on …' (it expects a refusal S18 cured), Q346 — packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts at
  PLAT_FUZZ_SEED=1798215468 with 1 000 runs, and Q329 — kernel/test/arr/bands/bfuzz.test.ts at PLAT_FUZZ_SEED=3; Q229 — three tests that stand at vitest's 5 000 ms default on a slow container, base and tree
  alike: packages/kernel/test/facade/stubs.test.ts 'every notBuilt … is a refused row's site …', packages/layout/test/growth/s5cd/growth.test.ts 'on a bent arterial at growthArea's spacing …' and
  packages/layout/test/siting/lattice.test.ts 'on flat ground away from the plaza each edge costs its length …' (the session's batch 3 and M0-c-05 S9).

**E. The refuter.** One fresh Agent (general-purpose, model opus) that gets the draft, not your conclusions: it tries to REFUTE each line on the
tree — a cite that is not there, a pin that is green without the fix, a mutant that is equivalent, a fix shape that refuses or moves
another lawful input, a file outside the owns, a missed second site of the same defect, a declared NO-SHIFT that shifts. It writes
FOLDER/review.md with numbered changes. Fold every one that stands; say why for each that does not.

**F. Deliver.** FOLDER holds README.md (what each line rests on, the measurements, what was left out and why, the open
questions each with your recommendation, every new fault you met with its class by ledger row J870: 1 it matters, 2 rare or hidden, 3 tests, tools, records), spec-<ID>-<TAG>.json per entry, review.md and the measured output that is quoted. Commit
FOLDER alone (never plat/) on top of the design branch's head and push it to NEW. Then ONE message to PARENT with the
claude-code-remote send_message tool, at most 3 000 characters, in plain sentences: per entry its lines (row, defect, fix, shift
or not), the questions that need the parent's ruling with your recommendation, NEW @ <hash>. Then stop until the parent writes.

**G. The round.** The parent answers with "BOUND @ <hash>", its rulings, and the variables ID, TAG, NEW, CHECKER for each round you are to
run. Then you become that round's child: fetch the design branch, reset your tree to it (`git -C $R checkout -q -B main
origin/claude/great-galileo-b4mzbq`; your spec folder is on your branch and, bound, on the design branch) and follow
workflows/lane-prompts/session-seats/children/launch-fresh.md from its step "The tree", with those variables. From then on you edit nothing yourself.

**If your container restarts**: /home/user survives, processes and /tmp do not; check Node and the install, go on from what
is written. Commit and push FOLDER to NEW at each finished part, so that nothing is lost. Never touch main, the design branch or a
pull request; force-push only NEW. Split slow commands into parts that run side by side (four cores; at most three heavy processes at once),
write their logs under /home/user/maps-scratch, and wait in the background, not by polling.

**A question to the parent is answered with a delay** (its messages queue while it works). Send ONE message with the question
AND the reading you propose, start one background `sleep 600` as your alarm, and if no answer has come when it ends, act on
that reading when it is reversible and loses no work; say it in the hand-back. Only what cannot be undone waits longer.
