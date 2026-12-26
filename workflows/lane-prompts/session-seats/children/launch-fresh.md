# A fresh round's child — the common launch file (J820; the creation prompt gives the variables)

You are a CHILD cloud session of the Maps programme's managing session. Your creation prompt names PARENT (the managing
seat's session id), LETTER, ID, TAG, NEW, CHECKER (the closing check's model) and — only where they apply — OLD, FROMDISK, STATE and
LEGS. R = /home/user/maps-architecture. Read R/tools/session/child-recipe.md and
R/tools/session/child-resume-2026-10-20.md WHOLE first; both are binding, with this file and your prompt ruling where
they differ. Then run the recipe's setup steps 1–7.

**The variables this file derives** (ID = M0-c-05, TAG = s6 as the example): FROM = the number in TAG (6); LANE = the
default (omit the "lane" key in the Workflow args); BRIEF = prompts-c-05s6.json (ID without "M0-", then TAG);
BUILDLANE / CHECKLANE = build/M0-c-05-fix-s6 / check/M0-c-05-close-s6; VERDICT =
plat/docs/build/checks/M0-c-05-s6.md; FROMDISK = no unless the prompt says yes; SEATS = {"build": {"model": "opus",
"effort": "high"}, "fix": {"model": "opus", "effort": "high"}, "check": {"model": CHECKER, "effort": "high"}, "recheck":
{"model": "opus", "effort": "medium"}}. Before launching, echo the rendered brief's two lane keys and confirm they equal
these.

**The tree (step 1).** The base is the DESIGN BRANCH (delta 1): `git -C $R fetch origin claude/great-galileo-b4mzbq &&
git -C $R checkout -q -B main origin/claude/great-galileo-b4mzbq`. Without OLD that is the whole step. With OLD (a SEED
branch: the design branch plus the files of a round that has passed its build and is about to land): `git -C $R fetch
origin +refs/heads/OLD:refs/remotes/origin/OLD; rm -rf $R/plat && git -C $R checkout origin/OLD -- plat docs/lanes.json`,
then the lane lines the log lacks appended as the recipe says, then `git -C $R reset -q`. The files a seed adds are
another item's: read them, never edit them, and never name them as yours in a record.

**Steps 2 – 4** as the recipe says (Node 24.12.0; the install; `corepack pnpm landed:verify -- flow-7 --item <ID>` must
print ok — for an item that has no landed record yet, say so and go on; a FAIL that names ONLY files this round's own unfinished build
has changed in the overlaid tree is EXPECTED: note it and go on; the briefs rendered from the design branch's
specs.json as cloned, scratch = /home/user/maps-scratch/waves). LEGS: when the prompt lists several legs, step 4 renders
every leg's brief at once; then ONE LEG AT A TIME, in the prompt's order, step 5 with that leg's ID, TAG and CHECKER; a
leg launches when the one before it has ENDED, passed or not, unless the prompt says a leg depends on the one before.

**Step 5.** `Workflow({scriptPath: "/home/user/maps-architecture/workflows/34-session-fix.js", args: {"id": ID,
"briefs": "<absolute path of the brief>", "maxRounds": 2, "from": FROM, "seats": SEATS}})` (THE FINISH LINE, ledger row J922: one further round and no second one, for a failing line of source of class 1 or a bound line that came out wrong as written; any other find is a note with the words ON THE LIST and opens no line and no round, `docs/validation/m0-remaining-2026-12-22/leftovers.md`; with `"next": NEXT` where the prompt gives a NEXT for the leg: the number its first further round takes, because the numbers after FROM belong to other rounds of the item) — your creation prompt is the
explicit go-ahead to run it. The seats wait in four-minute chunks and hand a long wait to the workflow's waiter: you
neither message a seat nor restart the workflow for it. Tests run at the worker count tools/test_budget.py prints (J819).

**A chain of rounds (J878): BUILDONLY and CHECKONLY.** Where the prompt says BUILDONLY = yes, the args of step 5 get `"buildOnly": true`: the
workflow ends after the build seat, and the hand-back names the build's status, its LANDED line, its records and what its near tests showed; there is no
verdict, because the parent starts the closing check in a session of its own while the next round of the chain is built. Where the prompt says CHECKONLY =
yes, the base commit already holds the finished build: FROMDISK = yes (`"fromDisk": true` on the bound round, step 4), `corepack pnpm landed:verify --
flow-7 --item <ID>` must print ok, and the workflow goes from the seat that only returns the build from disk to the closing check and, if that fails,
to its further rounds. In both cases run `corepack pnpm build` before step 5 (a tree restored from a branch has no `dist/`).

**Step 6.** The snapshot loop to NEW runs from right after the launch until the hand-back is sent (one snapshot at once,
then as the recipe says); it runs across all legs. You are authorised to create and force-push NEW and no other branch.

**IF YOUR CONTAINER RESTARTS** (containers here restart every two to eight hours; /home/user/maps-scratch survives, /tmp
and every process do not): re-check Node 24.12.0, the install and the machine id, render the briefs again only if the id's
kind, cores or memory changed (another processor name or clock alone is noted and the round goes on, J866), and then — (a) a leg in its FIRST build or FIRST closing check (no lane line of a later round number exists for
the item): relaunch step 5 for that leg with the same args and the same FROM, restart the snapshot loop and carry on
without messaging the parent; there is no limit on the number of such relaunches; say it in the hand-back; (b) a FURTHER
round (a fix round after a failed check): do NOT relaunch that leg — one snapshot, send the parent the LANDED and
CHECKPOINT lines of the highest round, and meanwhile launch the NEXT leg if one is left and the legs are independent.

**A usage limit** ("You've hit your session limit"): one snapshot if you can, then wait — the parent messages the resume.

**A question to the parent is answered with a delay** (its messages queue while it works). Send ONE message with the question
AND the reading you propose, start one background `sleep 600` as your alarm, and if no answer has come when it ends, act on
that reading when it is reversible and loses no work; say it in the hand-back. Only what cannot be undone waits longer.

**Never yours to edit:** any file outside the round's owns; the other children's rounds in flight are the `children` of
workflows/lane-prompts/session-seats/children/live.json on the design branch. A landing may reach the design branch while
you work: you do NOT rebase. The declared reds of the head are in the brief; a red outside them is a finding of the
round's seats, not yours to look into.

**The hand-back (step 7):** ONE send_message to PARENT in the recipe's format — "HAND-BACK child <LETTER> <ID> <TAG>:
workflow <ok, rounds, built.status, check.verdict, failing_lines count>; LANDED lines: <the build and check LANDED
lines>; verdict file <VERDICT>; records <the landed/*.json names>; branch <NEW> @ <hash> (final snapshot <time>Z); notes:
<for each leg its workflow result, LANDED lines, verdict file and records>; machine id; the fitted args; any restart or
relaunch; every REPORTED row, each new finding with its class (1 it matters: seen on an ordinary map, or no map, or a wrong result a later stage builds on; 2 rare or hidden; 3 tests, measuring tools, records: ledger row J870) and one clause why; landed:verify's result; every waiter hand-off and how long it waited" — then stop until
the parent writes. Absolute paths and `git -C` in every command; never a bare cd in a parallel call. Keep your own turns
few.
