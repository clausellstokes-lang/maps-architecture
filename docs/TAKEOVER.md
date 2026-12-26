# TAKE-OVER: start here if you go on with the Maps programme in a new session

**SEAT IN CHARGE:** the session that has pushed to `claude/youthful-rubin-nvkvm0` since 2026-12-22.
*(The seat that takes over writes its own line here, with the time, and pushes it before anything else. A session that wakes up later and finds another seat named here lands nothing, pushes nothing, tells its children to stop, and ends.)*

**State of this file: 2026-12-26 06:28Z.** Where it and another document differ, this file rules; where it and newer commits differ, the commits do.

## 1. What you take over

Maps (its engine is called PLAT) makes the map of a medieval town from a short description and a seed number: ground and river, the wall with its gates, main streets, side streets, quarters, blocks. The same seed always gives the same town. It becomes the map module of SettlementForge. The design stands in `docs/ARCHITECTURE.md` (with `docs/volumes/`), the code in `plat/`. It is built milestone by milestone. We are in **M0**: the kernel (one exact planar arena that every step writes into) and the steps S1 to S8 up to the blocks. All of it is built; M0 is in its **hardening phase**: tests, counts over hundreds of towns, and pictures find faults, and rounds repair them.

You are the **managing seat**. You do not build. You keep repair rounds running in child cloud sessions, read what they hand back, join or land it, give the next order, keep the books, and talk to the owner. One managing seat at a time.

Words you will meet in every file:

| word | meaning |
|---|---|
| item, `M0-c-04` | one of the 72 building pieces of M0. `plat/docs/build/M0-work.json` says which files each owns |
| round, `S20` | one repair order for an item: an entry in `workflows/lane-prompts/session-fix-cloud/specs.json` made of LINES (evidence, required change). A build seat works it off, an independent seat checks it (the *closing check*), further rounds follow while the verdict is "fail" |
| lane | the name a seat writes under: `build/M0-c-04-fix-s20`, `check/M0-c-04-close-s20`; the managing seat's own small edits: `session/<name>-<n>`. `docs/lane-events.log` holds the lines STARTED, CHECKPOINT, LANDED |
| landed record | `plat/docs/build/landed/*.json`: digests of what a lane delivered; `corepack pnpm landed:verify -- flow-7` holds them against the tree |
| ledgers | `docs/PROGRESS.md` (rows J…: the seat's rulings, each with a way to veto it), `docs/M0-FIX-QUEUE.md` (rows Q…: open faults), `plat/CLEAN-ROOM.md` (rows L…: who wrote and read what), `plat/docs/build/choices.md` (rows C…) |
| class 1, 2, 3 | 1 = it matters (seen on an ordinary map, or no map at all, or a later stage would build on a wrong result, or a map far too slow to make); 2 = rare or hidden; 3 = tests, measuring tools, records |
| the one change | every repair that moves a town's map comes out together, one time, so that maps move only once before anyone saves a town |
| the integration tree, "J3" | the branch `wip/wall-joined-3`, where the pieces of the one change are joined |

## 2. The first hour

1. Get the state, on your own branch (your session's instructions name it):

       cd /home/user/maps-architecture
       git fetch -q --unshallow origin 2>/dev/null; git fetch -q origin '+refs/heads/claude/*:refs/remotes/origin/claude/*' '+refs/heads/wip/*:refs/remotes/origin/wip/*'
       git log -5 --format='%h %cI %s' origin/claude/youthful-rubin-nvkvm0
       git checkout -B <your branch> origin/claude/youthful-rubin-nvkvm0

2. Are you alone? Only the managing seat pushes to `claude/youthful-rubin-nvkvm0`; the `wip/` branches are its children's. Where the owner's text to you says that the earlier seat has ended, it has: go on. Without that word, a push to that branch within the last two hours means that a seat is at work: ask the owner first. Children of the earlier seat that may still finish push to their own old branches; yours use new ones (`<old name>-b`), so nothing collides.
3. Write your line into SEAT IN CHARGE above, commit, push.
   **Every commit of yours goes to two branches, always as a fast-forward: your own and `claude/youthful-rubin-nvkvm0`** (`git push origin HEAD:refs/heads/<your branch> HEAD:refs/heads/claude/youthful-rubin-nvkvm0`). The second is the programme's working line: children clone it, launch files name it. (The owner's text to you allows it.)
4. The container: `tools/session/takeover-settings.md` section 0 (Node 24.12.0, install). Then `corepack pnpm build` in `plat/`, and `mkdir -p /home/user/maps-scratch && cp -r tools/session/seat/. /home/user/maps-scratch/`. In that copy, once: `python3 /home/user/maps-scratch/setseat.py <your session id> "<your own Co-Authored-By line>"`; the scripts and launch texts hold the earlier seat's id and attribution line.
5. Two worktrees, each with `corepack pnpm install --offline --frozen-lockfile` and `corepack pnpm build` in its `plat/`: `/home/user/wt-prev` at the head of `wip/wall-joined-3` (joining) and `/home/user/wt-land` at your own head (landing).
6. The two hourly scheduled tasks and the watch seat: `tools/session/takeover-settings.md` section 4.
7. Start the children of section 5 again, class 1 first: `python3 /home/user/maps-scratch/again.py <letter> <your session id>` writes everything `create_session` needs for one of them (its first order, its branch, its base, where it stood). About twenty sessions side by side work well, thirty-two is the platform's limit, keep six places free.
   **The permission mode comes from you:** a child inherits the mode of the seat that starts it, and tools that you yourself may not use without asking are taken from its list. The seat has always run in the mode "Auto", which the owner picks beside the prompt box. In any other mode the children stop at questions that nobody sees: ask the owner to switch before you start them, and look at the first one with `get_session` after five minutes.
8. Tell the owner in three plain sentences that you have taken over, what runs, and what comes next.

How each thing is done, command by command: **`tools/session/seat/HANDBOOK.md`**. Where things stand in the code: `tools/session/seat/CODE-MAP.md`. The older record of the programme: `docs/HANDOFF.md`.

## 3. The owner

Write to them in plain words: no ids, no file names, no jargon; short; what was found, what changed, what comes next. They like pictures of towns before and after.

**Standing words, all in force:**
- "I give you all permissions and defer all judgement to you", and for later decisions: they leave them to the seat (J854). So you rule, record every ruling as vetoable, tell them in plain words, and come to them only with what needs them in person or cannot be undone: a release, money, a public claim, rewriting history.
- "Then keep going for perfection. But always prioritize those that matter before rare before test/measurements/paperwork" (J870). No finish line is drawn (J238, J754).
- As many child sessions as you need, can or want (J909). "Please use the best most efficient and effective use of tokens per task" (J819).
- Every merge into main is wanted (J861, J462, J492): by the rules in the handbook, without a pull request. No pull request unless they ask for one.
- The multi-agent review gate before M1 was removed on their word: never bring it back. M1's build waits for M0's close (J567). New ideas are parked until after M1 (J156).
- Back streets may be laid out anew ONE time (J848): so everything that moves streets or walls belongs into the one change.
- The faster way of cutting blocks may not cost detail: no kind of detail may fall by more than 2 % against the same settings (J827).
- The repository stays public (J864). A question that the ledger marks as tabled is raised again by the owner, not by you.
- On walls (J855 to J858, J896, J897): straight between towers, no gate on an outward bend, water gates stand like road gates; walls usually stop at a river instead of crossing it; where two walls come nearer than a real neighborhood needs (about 150 m) the later wall takes the older one's line; at least a quarter of the homes stand outside the walls, densest along the gate roads, with uneven patches elsewhere.
- On roads (J872): streets are bent by ground, never at random; rich and poor along the streets comes in a later phase.

**Told them last (2026-12-26 05:24Z to 06:21Z; stay consistent):** M0 stands at about 89 %: 64 of 72 building pieces, 254 of 288 repairs; the first week of January is the estimate. All 300 test towns go from bare ground to the blocks, none failed. That check showed that at about half of all gates the main road makes a zigzag or a sharp corner in its last 100 metres, that roads hook where they meet the market square, and that many kink at bridges: the program holds the road's points fixed there and never smooths them; the repair is under way (first trial, nine towns: one zigzag and one bridge left). Main roads along the edge of the map: the cause is found, none left on the 77 towns that had the fault. The market square no longer stands in the river: 11 of 499 towns before, none in the trial; gates without a main street to the square 16 before, 2 after; being built. In 45 of 300 towns one quarter was more than twice the size allowed (both repairs ordered). Blocks up to about 350 m long without a cross street: a limit of 160 m, tried on twelve towns. On how hard the later phases will be hardened (their question of 06:15Z): not at this level everywhere; M0 has had about four repairs for each piece; M1's plan has 257 pieces, 82 of them carry what later phases build on, in 27 groups, 26 of which get one round of hard testing (a second only after a serious find), every other piece two checks and at most one round of repairs; saved towns, the same settings giving the same town, names and edits keep the full care. Said as a plan, not as experience. What needs them in person: the timing on their Mac, started once in an evening, 4.5 to 7 hours without anyone at the machine, at most a night; they get a step-by-step page for it (class 3, not written yet; `docs/validation/m0-record-rehearsal-2026-12-22/runbook.md` section 7).
**Promised to them:** the text for the hand-over (given); the next picture when the towns are laid with the next repairs in them; how the two repairs of the far too large quarters end; how many towns have ground between two walls. `docs/HANDOFF.md`, "OWED TO THEM", holds the older ones.
**How the count is made:** `python3 tools/session/roundcount.py` (after a fetch) counts by one rule, written at its top, and prints what is not done and what is still to bind; at 06:26Z: 254 done, 13 bound and not done, 23 to bind, 290 together. The share is told as a round figure. Keep its list TO_BIND up to date.

**Not told yet, for a natural moment:** walls that crossed a river lengthwise: 16 crossings before, none now; gate at the bridge in 155 of 181 river towns (153 before); streets that double back are cured; land lost where two walls merge grows back elsewhere: 74 of 75 cities end within 3 % of their intended land; the sample towns of the tests are renewed in two batches now, the rest at the end; a market square stood partly in the river in 4 of 160 cities (told as a finding, the repair is ordered); M1's choices once, in plain words (`docs/validation/m1-plan-review-2026-12-23/owner.md`).

**Never said to them or written anywhere:** our own choices as history. The studies hold lists of what must not be said: `docs/validation/{outside-the-walls-2026-12-23,road-shape-2026-12-23,walls-at-rivers-2026-12-25,slanted-crossings-2026-12-25,wall-rings-2026-12-23}/`, `ribbon-switch-2026-12-25/side-by-side.md`. Read the list before you answer a question on history, and hold every order's evidence against it.

## 4. Rules that bind every push

1. **The repository is public.** Whatever is pushed, on any branch, is read by strangers: no personal data, no text or code of others, no unfair sentence about a named person or project, no session or account detail that serves nobody. Never write a note that points at sensitive things. Never hide that something happened; never change words inside quotation marks.
2. **Clean room.** Building seats read `docs/ARCHITECTURE.md`, `docs/volumes/INDEX.md`, `plat/` and public papers, never `research/`, `captures/`, `reference/`, `docs/calibration/`, `docs/design/`, `docs/digest-candidate/`; of `docs/validation/` only what their order names. The published programs of the generators studied are not opened again by anyone (`docs/ARCHITECTURE.md` §17.1 (1)). `corepack pnpm scan` in `plat/` must end with 0 unreviewed hits before every push that touches `plat/`; a hit is named by check, file and line, never quoted.
3. **Trailers.** Commits are written as Claude <noreply@anthropic.com> with the attribution lines your own session gives you. No model name in a ledger row, a note or a record; the attribution line of a commit is the one exception.
4. **Branches.** main and the design branch `claude/great-galileo-b4mzbq` move only to gated commits. An ungated landing goes to the working line only. Never force-push a branch that is not your own backup. No pull request.
5. **Nothing under `plat/` is edited by the seat by hand** except the small *session seams* of the handbook, each with a ledger row, a log line and a landed record.
6. A refusal on lawful input is a defect: it is made to succeed, or carried only with a proof that no way exists (J264).
7. A figure is looked up or counted before it is written. A failing test is told as failing.

## 5. The children

<!-- children -->
| child | class | what it repairs | branch | base | next round number, ledger rows | where it stands, what a new session of it reads |
|---|---|---|---|---|---|---|
| GN | 1 | the kernel's insertion: a chain's end beside its corner, a refused chain that leaves traces | `wip/child-a05s21` | 247536de28c70c35e939abe61aabef669c09c98b (leg 1, M0-a-05 S21, which has landed) | NEXT 27 (25 stays free); L-1244, C-0713 on | M0-a-05 S22 (five lines) is BUILT and LANDED on its branch (9a167e5d1, pinned wip/child-a05s21-build); its closing check (fable) runs since 03:25Z. PASS: land it on the working line with `bash landgo.sh child-a05s21 247536de28c70c35e939abe61aabef669c09c98b M0-a-05 s22 M0-a-05,build-M0-a-05-notes,check-M0-a-05-s22` (the notes record owns four paths; look into the standing one). LINE 5 cures Q346, for which the design branch and main wait. N-s22-4: ladderfuzz.test.ts at full strength is read at the landing |
| GP | 1 | the faster block cutter becomes the town's cutter | `wip/child-b03s13` | 30a9fa043 (M0-s-02 S2 with its PASS) | NEXT 17; the check from L-1303, C-0782 on | M0-b-03 S13 is built (landed on its branch 04:22Z, pinned wip/child-b03s13-build @ ec282daf6); its closing check (fable, NEXT 17) runs in its session since 04:23Z. gp-s13.md |
| GX | 1 | quarters outside the wall, scraps of land no quarter owns | `wip/child-e04s9` | bd8386643 (wip/wall-joined-3) | NEXT 11; its block goes on from L-1334, C-0792 | S9 (four lines) builds, build only; then S10 (Q388) on its landed tree; then one closing check over both legs (fable). docs/validation/neighborhoods-2026-12-26/ on its branch; at its join the pin of growth/s5ab/towns-case.ts:109 becomes the empty list |
| HD | 1 | a wall crosses a river by the short way | `wip/child-c02s18` | 954237561 (integration tree) | NEXT 19; L-1491 on | M0-c-02 S18 is built and joined; its closing check (fable, NEXT 19) runs since 03:40Z |
| HE | 1 | the joining round: suburbs across the bridge, one outline for the town, roads that find their gate | `wip/child-c04s20` | 1caf2109d (integration tree with S15) | NEXT 22; the check from L-1521, C-0921 on | M0-c-04 S20 is built and joined (eb6b5101b, L-1217); its closing check (fable, NEXT 22) runs since 04:01Z |
| HG | 1 | main roads side by side become one; every gate finds its way | `wip/child-c04s17` | 260b53dd8 (wip/j3-ahead); the join is the seat's, on eb6b5101b | NEXT 24; L-1600, C-0960 on; notes N-220 on | M0-c-04 S17, four lines, builds since 05:08Z on 260b53dd8; NEXT 24; its folder docs/validation/side-by-side-2026-12-26 or as its branch names it; it also sends a count of main roads along the map's edge (Q392) |
| HN | 1 | what is left of the side streets | `wip/child-c05s11` | bd8386643 (wip/wall-joined-3) | NEXT 13; its block goes on from L-1840, C-1080 | S11 (seven lines) builds since 05:06Z, build only; S12's trial beside it (causes-s10.tsv on wip/child-e04s9), then its build on S11's landed tree, then one closing check over both. launches/hn.md, rulings-2026-12-26.md |
| HO | 1 | the market square on dry ground, a road over every bounding river, gates | `wip/child-c01s21` | eb6b5101b (wip/wall-joined-3) | NEXT 22; L-1880, C-1100 on | launches/ho.md; the bound text is entry M0-c-01 S21 in specs.json on wip/child-c01s21 @ 1cd2dba73 |
| HS | 1 | two walls that come close become one line; no houses where no road goes | `wip/child-c04s23` | eb6b5101b (wip/wall-joined-3, with S20) | NEXT 26; L-2080, C-1200 on | M0-c-04 S23, five lines, STEP 0 confirmed 05:41Z (40df5876c on its branch), building; ground outside that no road reaches: none over 0.1 ha left; NEXT 25 |
| HT | 1 | the block cutter: no block longer than 160 m, no large piece left whole | `wip/child-b03s14` | ec282daf6 (wip/child-b03s13, S13 as built) | NEXT 18; L-2120, C-1220 on | launches/ht.md; trial first on wip/whole-ahead @ 5c2905ac4, docs/validation/s8-switch-2026-12-25/s14/; the build stands on S13 when its check has passed |
| HV | 1 | main roads that run along the edge of the map, and what is left of the last ring of growth | `wip/child-c04s8` | trial on 260b53dd8 with the source of M0-c-04 S17 on top | S12: NEXT 16, L-2200, C-1260 on; S8: NEXT 28, L-2210, C-1268 on | launches/hv.md (launch-spec.md); folder docs/validation/last-stage-2026-12-26/ on its branch |
| HW | 1 | main roads that zigzag at a gate, bend at a bridge or hook at the market square | `wip/child-c03s13` | trial on wip/road-ends-base @ 73647546b | NEXT 14; L-2240, C-1280 on | launches/hw.md (launch-spec.md); folder docs/validation/road-ends-2026-12-26/ on its branch |
| HX | 1 | river banks that come to a point, rivers that widen at a step | `wip/child-e02s7` | trial on wip/road-ends-base @ 73647546b with the patch of M0-e-03 S6 | NEXT 8; L-2280, C-1300 on | launches/hx.md (launch-spec.md); folder docs/validation/river-line-2026-12-26/ on its branch |
| HH | 2 | the kernel: what a removal leaves beside an edge | `wip/child-a06s15` | 822fe7276 | S15: NEXT 16; S6: NEXT 7; L-1640, C-0980 on | M0-a-06 S15 builds since 03:27Z (docs/validation/removals-2026-12-26/), then M0-a-07 S6 (Q311, Q348). Lands on the working line by itself. hh-create.json, rulings file |
| HI | 2 | the first main streets: detours, short ends at the edge, refused streets | `wip/child-c03s8` | 1caf2109d (integration tree with S15) | NEXT 10; L-1680, C-1000 on | M0-c-03 S8 is built (landed 05:10Z, pinned wip/child-c03s8-build @ 0a67f17ac, base 1caf2109d); its closing check (fable, NEXT 10) runs; the managing seat joins the build |
| HM | 2 | what is left of the rivers | `wip/child-e03s6` | bd8386643 (wip/wall-joined-3) | NEXT 8 for S6, 10 for S9; L-1800, C-1060 on | M0-e-03 S6, six lines, bound and building since 05:31Z (901c1e2d6 on its branch): a body cut into parts is kept only where its last own water ends at another water or at the map's edge (41 of 47); NEXT 8 |
| HP | 2 | the wall's own line: weaving over a small river, courses given up | `wip/child-c02s20` | eb6b5101b (wip/wall-joined-3), sent 05:13Z; the trial stands on bd8386643 | NEXT 21; L-1920, C-1120 on | launches/hp.md; trial first, same folder; the build waits for the same tree |
| HR | 2 | the last lawful lines the kernel refuses | `wip/child-a05s24` | 965c05bcd; its probes on the newest of wip/child-a05s21 | NEXT 28; L-1960, C-1140 on | M0-a-05 S24, four lines, ready on its branch (48b740b9c); it builds as soon as S22 has landed on the working line (send it that hash); NEXT 28 |
| HU | 2 | the last repairs of how the core joins shapes, written first and read by a second reader | `wip/child-a09s23` | the working line for packages/kernel, wip/whole-ahead for what the block step uses | NEXT 26; L-2160, C-1240 on | launches/hu.md (launch-spec.md); folder docs/validation/spec-a09-s23-2026-12-26/ on its branch |
| HL | 3 | recorded towns of the first wall, batch 2 | `wip/child-named-towns-2` | bd8386643 (wip/wall-joined-3) | L-1760, C-1040 on | launches/hl.md; docs/validation/named-towns-2026-12-26/ |
<!-- /children -->

**To start one of them again** (their containers are gone for you, their branches are not): `again.py` (section 2, step 7); what it says to the child stands in the handbook, section 3. The old branch stays as it is; the new child pushes to `<old name>-b`. Then change `session`, `branch` and `created` in the child's entry of `live.json` by hand (`addchild.py` is for new letters only).

## 6. The integration tree

`wip/wall-joined-3` holds the working line as of 2026-12-25 plus the pieces of the one change, in this order: M0-e-03 S7 and M0-e-02 S6 (rivers); M0-a-08 S7, S8 (one engine for the kernel's ring work); M0-c-01 S7, S9, S11, S15, S18, S20 and M0-c-02 S8, S9, S10, S16, S17, S18 (the edge and the first wall, walls that stop at a river, the short way across); M0-c-03 S7, S9, S8 (main streets); M0-c-04 S9, S10, S14, S15, S16, S20 (later walls, last-stage roads, what stands outside, shared walls, one ground for the last stage and the rows outside); M0-c-05 S9, S10 (side streets); M0-e-04 S8 (quarters inside and outside). Head: 7e56dc1b9 (06:08Z, L-1218), with the first batch of renewed sample towns. Its known red tests: `docs/validation/ribbon-switch-2026-12-25/reds-j3g.txt` (backbone, growth/s5ab, enceinte, pipeline on 7e56dc1b9: 59) with `reds-j3g-siting.txt` (47), `reds-j3f.txt` (growth/s5ab, districts, pipeline on eb6b5101b: 32) and `reds-j3e.txt` (six layout folders on bd8386643: 190) with `reds-j3t-*.txt`; the lists say in their first lines on what tree and at what strength they were made.

`wip/j3-ahead` @ 260b53dd8 = that tree with the sources of M0-c-04 S20 and M0-c-02 S18 laid ahead; it never lands, it is for trials and town counts.

`wip/whole-ahead-2` @ e380add04 = `wip/wall-joined-3` @ 7e56dc1b9 with BOTH rounds of the block cutter's switch (M0-s-02 S2, M0-b-03 S13 @ ec282daf6): the newest tree with every piece built so far, for trials and whole towns; its known reds: `reds-whole-ahead-2.txt`. It never lands. How it is made: a merge tried with `git merge-tree --merge-base=05d5250c8`, the eight files that conflict settled by `tools/session/seat/s13join.py` and by hand.

`wip/road-ends-base` @ 73647546b = eb6b5101b with M0-c-03 S8 as built: the base of children HW, HX and of HV's M0-c-03 S12; it never lands.

`wip/whole-ahead` @ 5c2905ac4, the older one = `wip/wall-joined-3` @ f2953d298 with M0-c-04 S20 AND the faster block cutter (M0-s-02 S2, M0-b-03 S13 as it stood at 03:54Z): the first tree with every piece built so far. It never lands either. On it twelve whole towns S1 to S8 were laid without a failure, 14 to 31 s each, blocks 5 to 11 s (`tools/session/seat/whole3.sh`); child HQ laid 300 there, none without a map; its lists (docs/validation/whole-towns-2026-12-26/ on wip/child-fault-sheet) gave the queue rows Q387 to Q392. It lays the same 300 once more on the tree with S17, S23, S9 + S10, S21, S20 (c-02), S12 and S14, when the seat sends the hash.

**To join, in this order as they come (next row L-1219):** the closing checks of S16, S18 (c-02), S20, S8 (c-03); M0-c-03 S12 (roads at the map's edge; children HW and HV wait for one hash that holds S8 and S12); then M0-c-04 S17, S23, M0-e-04 S9 + S10, M0-c-01 S21, M0-c-02 S20, M0-c-05 S11 + S12, M0-e-03 S6, M0-e-02 S7, M0-c-03 S13, M0-c-04 S8, the second batch of named towns; the working line once M0-a-05 S22 stands on it; M0-s-02 S2 with M0-b-03 S13 and S14 (the block cutter; `s13join.py`), then batch s5-speed-2 (`docs/validation/s5-s4-speed-2026-12-22/batch-5.md`, five rows that make S4 and S5 faster with the same map). Never land the group without M0-c-04 S9, never S14 without S16.

## 7. What is left of M0, in order

1. **The kernel's round M0-a-05 S22** (child GN) lands on the working line. It cures Q346, for which the design branch and main wait. Then gate **main9** over everything since `f5194b3e` (three containers), read it against the declared reds, and move the design branch and main up.
2. **The one change.** When the integration tree holds everything of section 6: count some 300 to 560 towns S1 to S6 (nobody refused, the fault sheet of `docs/validation/whole-towns-2026-12-26/brief.md`), look at drawn towns, lay the design's sentences (`docs/validation/one-change-2026-12-26/design/`: 246 replacements that apply by script, with the list of what later rounds still change), join M0-s-02 S2 with M0-b-03 S13 (child GP: the faster block cutter; three-way in pipeline/base.ts), run S1 to S8 on forty towns, raise `ENGINE_VERSION` once, land it on the working line as one piece, gate it.
   **Before it counts as done (J827, J856):** the four comparisons with the reference (fusion-ng and bentcut-ng, phases a and b, never `--apply`) on the built form; the largest blocks (at most 5 % of the block land over 7 000 m², rows along walls counted apart; 5.55 % on the first twelve towns: their LENGTH is the cause, `docs/validation/s8-switch-2026-12-25/long-blocks.md`, M0-b-03 S14, child HT); S8 under 8 s and S5's time at the new share outside; no kind of detail down by more than 2 %.
3. After it: M0-a-09 S23 with M0-a-08 S9 (the kernel's shape joining: Q178, Q204, Q223, Q224, Q295, Q329, Q335, Q336, Q353, Q357; child HU writes its text and says which part can be built before the one change), M0-a-05 S24 (child HR writes its text), M0-c-04 S8 (child HV: Q392, main roads along the map's edge, goes INTO the one change; with it Q302, Q375, Q381, Q384, Q394, Q135), the batches of class 3 (GA's; M0-x-04 S5; `docs/validation/m0-remaining-2026-12-22/README.md` section 2 says what each must hold).
4. The end of the phase. Eight of the 72 pieces are left, and all eight are measurements and records: M0-t-01 and M0-t-02 (the owner's Mac), M0-x-01 (the record), M0-x-03, M0-b-05a and M0-b-05b, M0-c-07a and M0-c-07b (runs against reference data and the last counts). Before them M0-e-06's last round and M0-f-03b S4; then the final runs R1 to R20 by `docs/validation/m0-record-rehearsal-2026-12-22/runbook.md` with the tools in `tools/session/gates/final/`, the owner's Mac evening, the record M0-x-01, main.
5. Then M1: its plan is ready and closed until then (`docs/build-prep/M1/`, `docs/validation/m1-plan-review-2026-12-23/`).

## 8. Numbers that are free

Ledger rows: J after the last row of `docs/PROGRESS.md`; Q after the last row of the queue; on the working line `land_batch.py` takes the next after the highest (L-1273, C-0748 at 05:06Z); by hand CLEAN-ROOM from L-1019, choices from C-0583 (look before use). On the integration tree the seat's own seams run on: the next is `session/wall-group-22`, row L-1218 (pattern: `tools/session/seat/wg21.py`). Blocks given to children stand in the table of section 5; C-1320 is the seat's own (the drawn walls); the next free block is L-2320 / C-1340. Gate child G27; child letters from HY. Round numbers per item: the handbook, section "Numbers".

## 9. When something looks wrong

A child silent for over fifty minutes: look at its state once (`get_session`), it may wait for a permission; then send one message. A container that restarted keeps `/home/user`, loses every process. An idle session's container sleeps and its detached runs with it. Work can stop at any minute: so each branch, this file, the ledgers and `live.json` are pushed after every step.
