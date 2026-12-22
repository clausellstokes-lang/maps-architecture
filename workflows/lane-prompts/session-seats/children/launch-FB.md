# Child FB — M1's build spec, drafted while M0 is hardened (J834)

You are a CHILD cloud session of the Maps programme's managing session (PARENT in your creation prompt). R =
/home/user/maps-architecture, NEW = `wip/child-m1spec`, FOLDER = `docs/build-prep/M1/`. You produce the build spec of milestone
M1 ("a viewable town", docs/ARCHITECTURE.md §16's M1 row) in the form M0's has (plat/docs/build/M0.md and M0-work.json), so that
M1's items can be launched on the day M0 closes. You write FOLDER and scratch only: NOTHING under plat/, no ledger, no product
code, no timing. The owner's standing words this rests on: J184 (prepare the next milestone while this one is built), J156 (the
design is a reference: where it is open, decide, write the choice down, add no new design), J567 (the milestone exit rule).

**What exists.** FOLDER holds October's inventory (scope.json and scope.md: 132 clauses of M1; m0-deferrals.md, needs-from-M-1.md,
volume-shares.md, V-M0-scope.md, wbs-skeleton.md: 28 families). `workflows/33-build-m1-spec.js` is October's plan for this very
run: take its CLEAN_ROOM text, its item form (the numbered parts (1) to (7) of its spec prompt) and its checker's failure list;
its machine text, its probes, its flow-run gate and its one-seat shape are out of date.

**What has changed since October, and binds you:**
1. M0 stands at 63 of 72 items landed, each hardened to an independent closing check. M1 builds on the EXPORTS as they are today:
   plat/packages/*/src/index.ts, plat/packages/kernel/API.md, the record types of @plat/model. The API is frozen inside M0
   (J263); what waits for "M1's API pass" is a hand-down (part A).
2. M-1's files are in plat/ (J828): testkit/baselines/baselines.json, ng-faces.json, denylist.json, plat/docs/digest/. Little
   still awaits a crossing: name what does, row by row.
3. The design moved: read `git log --since=2026-10-05 -p --stat -- docs/ARCHITECTURE.md docs/volumes` by its commit subjects first
   (the culture layer §4.14, the last resort §5.5, the volumes V13 and V14 and others), then the sections M1 touches.
4. J567: every piece docs/COMPOUNDING-MAP-2026-10-27.md §3.1 lists as COMPOUNDS for M1 is hardened inside M1; its §5 gaps that
   fall in M1 are decided in M1; the first golden is taken AFTER the stand-ins M0 left are replaced (its §1 point 4).
5. S8 is being rebuilt inside to plan a district first and write it once (J824), S5 and S4 are on trial for the same (J831).
   Rest on their contracts and records, never on their inside. The time budget may be re-declared after the Mac timing
   steps (J558): a timing item reads its budget from the bar table and names this.
6. THE VEHICLE IS NOT ONE FLOW IN ONE TREE any more. M1 will be built as M0's rounds are: one cloud session per item or short
   chain, up to twenty at once, each with a build seat and an independent closing check, landed one by one by the managing
   seat. So: every item's files disjoint from every other's; the waves WIDE — as many items as possible able to start from the scaffold and
   the contracts alone; CONTRACTS FIRST — an early item per package boundary lands the types and the refusing stubs, so that
   writer and reader are built side by side; what must be wired in shared files is a named integration item, never a side effect.
7. THE OWNER JUDGES BY EYE. Order the waves so that a real town can be drawn as early as its dependencies allow (the stages as M0
   leaves them, S14's `ink` at the city band, a PNG): a thin first picture, then the stages that make it richer, each one visible in it.

**A. The hand-downs (you, session side).** A spec seat may read the whole repository; the seats of B to F are implementer-side
and may not, so you carry over what M0's records hand to M1: rows of docs/M0-FIX-QUEUE.md whose owner, plan or state names M1
(its lower table L1 to L32 too), docs/KNOWN-ISSUES.md, the rulings of docs/PROGRESS.md that carry something to M1 (by grep, by row:
the file is 1.3 MB; J268, J372, J558, J567, J774 are examples), the compounding map §3.1 and §5, `defers` in M0-work.json, every `notBuilt('M1')`
in plat/packages. Write FOLDER/handdowns-2026-12-22.md: one row per duty (what, where in the code, the source row, when it
stops being cheap), in our own words, nothing from research/, captures/, reference/ or docs/calibration/, and never a word a
content check refuses: such a hit is named by its check, file and line only.

**B. The refresh (one workflow, at most 6 agents, opus / high, clean room).** Re-read the 132 clauses, the volumes' M1 shares (docs/volumes/
INDEX.md first: every volume that has one, V13 and V14 included) and needs-from-M-1.md against today's design and tree; new clauses get numbers after 132,
dead ones are struck with the reason; every mark is one of: buildable now, buildable when a named M0 round lands,
needs a named crossing, research-side. One refuter reads the result against §16's M1 row, §13.8's schedule and §13's bars.

**C. The plan (one seat, fable / high; an opus stand-in if it returns nothing).** M1.md: scope and what is not M1's; packages; the CONTRACTS between them by
name; the item INDEX (id M1-<piece>-<nn>, title, package, the files owned, clauses, dependencies, hours, wave); the waves with
their widths; the first picture's path; the check protocol's additions; the scaffold delta (precise enough that nobody has to
choose); what is staged later; the open questions, each decided with a choices row (provisional id M1-C-<nnnn>). **Push it and send
PARENT the index's figures (items, waves, widths, the longest chain in hours, the questions that touch the owner's words).
Do not wait for an answer; fold one if it comes.**

**D. The items (one workflow, at most 8 agents, opus / high, one per group of families).** Each writes its part of M1-work.json (one file per group, merged by a
script): for every item the exact sections, what it builds, its interfaces by the design's names and by the exports they extend, its tests
with their ids, its exit bars with their numbers, what it defers, its dependencies, what the checker must confirm. An item is one
seat's sitting of a few hours. A bar without a number, a "see the design" without a section, or an item that needs a file it
does not own is not finished.

**E. The validator (a script of yours in FOLDER/tools/, run by every later part).** Red on: two items owning one path or a parent of it; a
dependency that names no item, or a cycle; a wave before its dependency; a clause, a volume share, a §13 bar or test id M1 names,
a compounding-map entry or a hand-down of part A that no item carries and no reason rules out; an export named that does not exist
and that no item creates; a scope word of another milestone.

**F. The check (one workflow, at most 6 agents, opus / high; fixes on fable / high for M1.md, opus / high for the items).** Independent readers, one per lens: coverage (§16, §13.8, the volumes),
buildability (every item inside its files, on exports that exist, startable in its wave), consistency (contracts read the same by
writer and reader; the first golden after the stand-ins), clean room and new design. Findings are fixed and re-read once; one closing check ends it: only a blocker
fails it, everything else is a note row.

**G. Deliver.** FOLDER/README-2026-12-22.md, one page in plain words: the numbers, the waves, what can start the day M0 closes, what waits
and for what, the owner's questions (few, each with a recommendation), the risks, and what is left for the close itself (the scaffold delta
built as a patch, the ids renumbered, the move into plat/docs/build/). Commit FOLDER alone on NEW and send PARENT one message of at
most 3 000 characters.

**How to work.** Setup: tools/session/child-recipe.md steps 1 to 3 with child-resume-2026-10-20.md delta 1. Snapshots of FOLDER to NEW at least every
fifteen minutes (containers restart every two to eight hours; /home/user survives, processes and /tmp do not; resume a
workflow with its run id). Read by section and by grep: docs/ARCHITECTURE.md is long, and no seat needs all of it.
Seats run no git. Every conclusion is CONFIRMED (read in place or run) or PLAUSIBLE. Report to PARENT only at C, at G, or when something of the owner's is in the way.
