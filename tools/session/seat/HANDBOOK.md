# The managing seat's handbook

How the seat's work is done, command by command, as it stands on 2026-12-26. Read `docs/TAKEOVER.md` first. Scripts lie beside this file; they run from `/home/user/maps-scratch` (`mkdir -p /home/user/maps-scratch && cp -r tools/session/seat/. /home/user/maps-scratch/`, then once `setseat.py <your session id> "<your Co-Authored-By line>"` in that copy). R = /home/user/maps-architecture. Shell: `export PATH=/root/.local/bin:/opt/node24/bin:$PATH`; `pnpm` always as `corepack pnpm` in `plat/`.

## 1. Before you launch, bind or land: what comes first

THE FINISH LINE FIRST (J922): `docs/validation/m0-remaining-2026-12-22/leftovers.md` says which rounds stay and what is on the list; nothing on the list is bound, and a new find of class 2 or 3 is a queue row with the words ON THE LIST. Within that, class 1 before 2 before 3 (`docs/validation/m0-remaining-2026-12-22/weights-2026-12-23.md`; every new queue row names its class and why). `docs/validation/m0-remaining-2026-12-22/README.md` section 2 says what each coming order must hold beside its own text. An order's evidence is held against the lists of what must not be said.

## 2. A round, from the order to the hand-back

1. **The order** is a JSON file: `{id, tag, rows, this, scan, lines: [{line, evidence, required_change}]}`; `tag` s21 makes the round S21 and its first number 21. Look into `docs/lane-events.log` first that the number was never used for the item. A final wording is read once by someone who did not write it (J869 (6)).
   `python3 tools/session/compose_entry.py <file.json> --append` puts it into `workflows/lane-prompts/session-fix-cloud/specs.json` with the standing rules. `foldedits.py` folds exact edits into the file, `respec.py <file.json> <id> <from> --write` changes a bound entry.
2. **The launch text** of a child: patterns in `workflows/lane-prompts/session-seats/children/launches/` (the newest) and `<letter>-create.json` here. Kinds (several at once: `mk-wave.py` holds the pattern as a function, `mk-hs.py` shows its use for one child):
   - a round with a trial in front (the usual form now): `launches/hm.md`, `hn.md`; on a base that is still to come: `ho.md`, `hp.md`. Parts: the values; the base; what is laid over it; the item; STEP 0 (count first on named towns, least prototype, count again, untouched towns the same to the byte); the addendum of both briefs (ledger ids, owns and what is not its, neighbour folders once at ten runs instead of RELATED@1000, a check that fails on a missing test alone opens no further round); "send me the hash when the build HAS LANDED"; the base's red tests; the rules for the seats.
   - a closing check alone: `mk-chk.py <spec.json>` with `hf-spec.json` as the pattern (CHECKONLY, FROMDISK; it reads `gt-create.json` beside it). Cheapest form: the builder's own session runs it with a fresh check seat.
   - a batch of small edits: `launches/hk.md` with `launch-batch.md`; a reader who writes an order: `launches/hr.md` with `launch-spec.md`; a run of test folders: `launches/hj.md` with `tools/session/gates/near-child.md`; a gate: `tools/session/gates/gate-child.md`.
   The file goes to the working line first, then `create_session` with the short prompt of `launches/README.md`; model opus (sonnet for runs and gates), `extra_allowed_tools` ["Workflow","Agent","mcp__claude-code-remote__send_message"], the `append_system_prompt` of `hi-create.json` word for word with your own id as the parent.
   Seats inside the workflow: builds and fixes opus/high; the closing check of kernel or stage SOURCE fable/high; of tests, tools, numbers opus/high; a recheck opus/medium.
3. **Enter it:** `addchild.py <letter> <session> <branch> <created> "<round>" "<lanes, comma>"`, then `python3 tools/session/handoff_tables.py` and `python3 tools/session/takeover_table.py`; its items into `busy.txt` (one line, commas).
4. **While it runs** you read messages with `ReadNotifications` at least every ten tool calls. A question is answered with a ruling, never with "as you like". You never message a workflow's seat; a changed order goes to the child's session, which stops its workflow and starts again.
5. **The hand-back** names its commit. `git fetch origin '+refs/heads/wip/*:refs/remotes/origin/wip/*'` (snapshots rewrite the branches; a commit that is gone is still fetched by its full hash) and pin it at once: `git push origin <hash>:refs/heads/wip/<child>-done`. Read the verdict file yourself.
   `python3 tools/session/roundcount.py` counts the finished rounds by one rule; its figure is the one the owner is told.
   A check that fails on a missing test alone: you lay the test (section 5). A failing line of SOURCE is mended by a further round where it is of class 1, or where a bound line came out wrong as written: one try more (`"maxRounds": 2`), then it goes on the list. Any other find of a check goes on the list at once.

## 3. Go on from a branch (a child that is gone)

`python3 again.py <letter> <your session id>` writes the whole `create_session` input for a child of the table (`<letter>-again.json`): its first order (the child's `launch` in live.json), its branch, its base, where it stood, its numbers. Read it, call `create_session` with its fields, then `python3 started.py <letter> <its session id>`: it sets `session`, `branch` (`<old>-b`) and `created` in live.json, takes `paused` out and runs both table scripts. Commit and push.

**Where the child left a page of its own** (`workflows/lane-prompts/session-seats/children/resume/<letter>.md`, all children of the pause of 2026-12-26), the new session reads that page first: it names what is done, what need not be run again, its own set-up and the next step; the table's last column holds what was ruled after the page was written and rules over it. `takeresume.sh <letter>=<branch without wip/>` files a page from a child's branch. How a pause is ordered: one message to each child (stop at the next safe point, start nothing new, write the page with done / half done / next step / not to be repeated, save the runs, push, stop the loops, report hash and one sentence, a time limit), then the books.

Without such a page: what the script tells the child, and why. A child's branch holds the child's whole working tree over the base named in the table, as one snapshot commit or a few. So in place of the order's first step, **and of everything the order lays over the base**, the new child checks the branch out and sets HEAD back to the base: `git -C R fetch origin +refs/heads/<OLD>:refs/remotes/origin/<OLD> && git -C R checkout -q -B main origin/<OLD> && git -C R reset -q <base from the table>`. Laying the files again would take the round's own entry out of specs.json. It pushes to `<OLD>-b` and `<OLD>-b-runs` only; `tools/session/push_runs.sh restore <child name>` brings the old results back. If specs.json of that tree holds the round, STEP 0 and the binding are over. If the build has its LANDED line and `corepack pnpm landed:verify -- flow-7 --item <ID>` prints ok: FROMDISK = yes, the closing check begins (anew, with the notes it may have left). Else the build seat goes on from what stands. A trial that had begun goes on from its folder; its figures are kept, not counted again; its tree stands as `prototype.patch` there.

Where two sessions would push one branch, stop: only one of them may live.

## 4. Join a finished round on the integration tree

In a clean worktree at the head of `wip/wall-joined-3` (`/home/user/wt-prev`), without an untracked `plat/bench/fr`:

1. Take the newest snapshot AFTER the lane's LANDED line and read its rows and records there. `python3 joinchk.py <worktree> <base commit> <final commit> "<its CLEAN-ROOM rows, comma>"`: files under plat/ by three-way, added files taken, rows and log lines put in, the records to land again printed at the end; what the child had laid outside plat/ stays behind. It stops when a row's number is taken: then `renum.py <worktree> wip/<child> <base> old=new,…` first (pattern `e02join.py`).
2. `git status --short | grep -v plat/`: only `docs/lane-events.log` may stand there.
3. Conflicts: in choices.md and notes both sides stay, the tree's first (`bothrows.py <file> …`, then read the place). Source conflicts are settled by a script that stands here afterwards (patterns `s14join.py`, `s15join.py`, `s16join.py` with `s16lay.py`, `s20join.py`, `s13join.py`). Then `corepack pnpm build`: it type-checks the tests too, eslint does not.
4. Note numbers that collide: `renote.py <worktree> <base> <commit> <first> <last> <shift>` (one pass per block, then look for numbers left in lines the first pass had changed). `nomodel.py <worktree> <rows>` takes model names out of seat cells.
5. A seam of yours (tests laid, a digest): a script like `wg20.py` writes the CLEAN-ROOM row and the log line.
6. `git add -A docs plat`, then the records in the order of their lanes, in the background, about five minutes:
   `JW=<worktree> JT=<suffix> bash join-rec2.sh "<record>=<lane>[=owned path,…]" …`. An ITEM gets no owns; a verdict or notes record ALWAYS gets all its owned paths (build-M0-c-04-notes seven, build-M0-c-02-notes three, build-M0-a-05-notes four; look into the standing record). It ends with landed:verify, scan, build and lint. **Read all of it before you commit.**
7. Commit, `git push origin HEAD:refs/heads/wip/wall-joined-3`, read the hash back, tell the children that wait for it.

Six near folders at ten runs after each larger join (a run child, `launches/hj.md`); the list with `reds.py <near folder> <out> "<tree>" "<folders, strength, seed>"`, compared with `redcmp.py <old list> <new list>`.

## 5. Land a round on the working line

1. `/home/user/wt-land` clean at your head. `bash landgo.sh <child without wip/> <base commit> <item> <tag> <records, comma>` makes the landing form, pushes `wip/<child>-land` and writes `land-<item><tag>.sh`. Where an earlier leg of the same branch has landed, the base commit is that leg's last commit. Next example: `bash landgo.sh child-a05s21 247536de28c70c35e939abe61aabef669c09c98b M0-a-05 s22 M0-a-05,build-M0-a-05-notes,check-M0-a-05-s22`.
2. Look BEFORE at `plat/docs/build/landed/*<ITEM>*.json`: every older record that owns the changed notes file goes in as `--pre-records <record>=<its lane>=<its owned paths>`. Files lent by another item: into `--owns`, the lender's record into `--records <ITEM>=session/<round>-scope-1` and `--stage-records`.
3. Write the message file (only what the merged tree shows), take the item out of `busy.txt`, the live tree committed and clean, run the script. Its last line is "landing commit <hash>". Not clean: `git checkout -q -- docs plat && git clean -fdq plat/docs/build/checks plat/docs/build/landed`, mend, run again.
4. On the landed commit in a free worktree: the round's own new tests AND the whole test folders its change reaches. Then push.
5. Books: the queue rows it closes, new rows from its notes, the PROGRESS row (`j910.py` is the newest pattern; `rec.py <row file> <subject> <message file> <paths> --own`: ALWAYS with `--own`, without it the script pushes to the design branch too; then push your own branch), `live.json`, both tables, busy.

A batch lands with `tools/session/land_batch.py`. A session seam on the working line: small edit, CLEAN-ROOM row of six cells, log line, the item's record landed again under `session/<name>-1` (`corepack pnpm landed -- <item> --lane <lane> --wave flow-7`, `--owns` for a file no item owns), then build, tests, lint, scan and the whole landed:verify. A file that belongs to no item yet is given to one in M0-work.json (pattern `wg16.py`).

## 6. Gates, the design branch, main

A gate runs in three containers (names ending in `-p1of3` …): lint, scan, landed:verify and the near tests in part 1, RELATED@1000 over the changed sources in all; green only together. A red outside the declared list (HANDOFF, line "THE DECLARED REDS OF THE HEAD"; the same list stands in compose_entry.py, launch-spec.md and gates/sweep-sum.py) is run again alone at its seed and on the base before it is charged to a landing. Then `git push origin <commit>:refs/heads/claude/great-galileo-b4mzbq` as a fast-forward.
Main: where main's tree equals that of an ancestor of the new commit, `git commit-tree <commit>^{tree} -p origin/main -p <commit> -F <message>`, pushed to main as a fast-forward; no pull request. A second reader first holds the message against the repository.

## 7. Towns

`bash j2towns.sh <worktree> <out> <processes> "<kind> <seed>" …` lays towns S1 to S5 (kinds flat, river, relief-60, relief-60c, relief-3000, relief-3000c; `town.mts` and `cmp.ts` in the worktree's `plat/bench/fr/`), one JSON line and one .txt a town; `whole3.sh` S1 to S8 with today's cutter (90 to 215 s a town); `six.mts`, `ringprobe.mts` for the quarters and the last stage's land. Readers: `ends.py`, `astray.py`, `besides.py`, `insides.py`, `bridgegate.py`, `watergates.py`, `oblique.py`, `riverside.py`, `sharedsum.py`, `sharedwalls.py`, `doubleback.py`, `joints.py`; pictures: `wholedraw.py`, `netdraw.py`, `walldraw.py`, `backdraw.py`. `towns103.txt` is the usual sample. The README beside this file has a line for each. `plat/bench/fr` is taken away before lint or landed:verify in that worktree.
Tests: `PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=<n> bash tools/session/near.sh <plat dir> <out dir> <processes> <test path> …`, resumable, "near rc=0" only when all is green; full strength without the two variables.

## 8. Traps that have cost hours

- A long run without an explicit timeout dies after thirty minutes; a detached one sleeps with an idle session.
- `grep`, `rev` and `git grep` with long expressions hang on the ledgers: their lines are thousands of characters long. Cut every print; use Python on named files.
- A worktree in which tests or towns run is not changed. A fresh one needs install AND build before `tsc` finds the other packages.
- An older record of a child replaces the head's newer one: landgo.sh keeps the head's, by hand you must.
- A ledger row with " | " inside a cell breaks the table: count the cells (`row.count(' | ') == 5`).
- lint refuses a division by a computed value (`ratio`, `quot`), `Math` functions outside the allowlist, and town words in the kernel (its cap stands in `tools/lint/kernel-boundary.allow.json`). Run the whole lint on every kernel patch.
- A test that records a digest of a town is red after every change of that town: look at its kind (`docs/validation/named-towns-2026-12-26/rules.md`) before you call it a fault.
- Pictures show what no count asks for: every trial looks at its moved towns.
- A test support that throws hides a refusal; vitest hides the console of a passing test; every kernel test file runs in two projects.
- Never `rm`, `mv` or `>` on a glob or a bare variable, never `..` after one: the shell's guard holds the command back and a child waits unseen.

## 9. Numbers

**Round numbers taken** (further rounds in brackets): M0-c-04: 1 to 7, 9, 10, 14, 15 (19), 16 (none), 17 (24), 20 (22), 23 and 25 (26, 27; child HS), 8 = the contracts round (28, child HV), 21 was S14's; 18 (30, child HE), 31 (32: rows 3 and 4 of the speed batch, on the list); free 12, from 33. M0-c-01: 1 to 11, 15, 18, 20, 21 (22), 25 (26, child HO: steep ground, every deck). M0-c-02: 1 to 10, 16 to 18 (19), 20 (21), 22 (23; child HP, the speed rows after S20); 11, 12 never used. M0-c-03: 6, 7, 9, 8 (10), 12 (16, child HV: the map's edge in backbone/stage.ts), 13 (14, child HW), 15 (17: two roads that part at a sharp angle, on the list). M0-c-05: 1 to 11 (12), 12 (13). M0-e-03: 7, 6 (8), 9 (10; on the list). M0-e-04: 1 to 9 (10), 10 (11). M0-b-03: 13 (17), 14 (18). M0-s-02: 2. M0-a-05: 21, 22 (27), 24 (28). M0-a-06: 13, 14, 15 (16). M0-a-07: 5, 6 (7). M0-a-08: 7, 8, next 9. M0-a-09: 23 (26, 27; child HU), 24 and 25 are used, 28 (29; child HU, on the tree of the one change). M0-a-08: 9 with it. M0-a-13: 4, next 5. M0-x-04: next 5. M0-e-02: 1 to 6, 7 and 8 (9; child HX).
**Notes on the integration tree:** M0-c-04: S14 N-115 to N-121 and its check N-141 to N-150, S15 N-122 to N-131, S16 N-132 to N-140, S20 N-180 on, S17 from N-220. M0-c-02: S18 N-160 to N-169.
**Ledger rows of the integration tree** keep the children's blocks; they are laid under free numbers when the group lands.
