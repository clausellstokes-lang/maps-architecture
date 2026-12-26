# Named towns recorded anew: the rules of all batches (session/named-towns-<n>)

The integration tree `wip/wall-joined-3` holds some thirty rounds that move the first wall, its gates, the rivers and the main roads. Tests that hold a NAMED
town, a digest or a site built by hand still speak of the towns as they were before. They are red, and the rounds that build on the tree have to read past them.
A batch makes one list of files green again WITHOUT weakening any of them.

**The base** is named in the batch's file. **What may move:** nothing under `src/`, no fixture under `src/fixtures/`, no number table. Only the test files the batch names, and new helper
files beside them. **Red** means: the title fails on the base with the words of the batch's list (docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt, or reds-j3e.txt once it is there).

## For each red title, first its cause, then its kind

The cause is named by the ROUND that moves it: `plat/docs/build/checks/<ITEM>-notes.md` and the rows of `plat/docs/build/choices.md` say what each round declared as moved
(for the first wall: C-0601 to C-0604, C-0650, C-0800, C-0880; the hills' gates and strips: M0-c-02 S8, S9, S10, S16, S17; the river's widths: C-0608; the kernel's one engine: C-0660, C-0661).

| kind | what it is | what is done |
|---|---|---|
| D | a digest or figure "as recorded" on an older tree | the town's difference is looked at once (which gate, which side, how far) and is covered by a declared round; then the new value is written, with one line in the comment that names the round. Titles of one table move together, in one edit |
| T | a named town that no longer shows the property the title speaks of | the next seed of the SAME family that shows it, looked for from seed 1 upward by a small probe; the comment says how many seeds were looked at. Where fewer than one in 2 000 shows it: a made site that does (kind M). Where a later rule makes the property impossible: the title goes, and the notes say which rule and which standing pin holds that rule |
| M | a site built by hand around an old rule | built anew so that the property shows again; the property and every bar stay |
| L | the pin of a law that a later round has replaced | the new law, with the choices row that holds it |
| F | the source does something no round declared | NOT TOUCHED: the title stays red; the town, the place in metres and the numbers go to the parent in one message at once |

## What must not happen

No bar is loosened, no title skipped, no `toBe` turned into a looser reading, no property dropped without the rule that replaces it. A town is not chosen because it is green but because it SHOWS the
property: the test asks for the property first (that the gate did stand in the river, that the contour did meet the plaza) and then for the cure. A file still ends inside about two minutes;
a town of CITY size takes 5 to 30 s.

## The notes

For each file a table in `plat/docs/build/checks/<ITEM>-notes.md`, section "Named towns, batch <n>": title, kind, cause, old value or town, new value or town, how many seeds were looked at. One row in plat/CLEAN-ROOM.md, one in
plat/docs/build/choices.md for each L and for each title that goes.

## The check

The checker takes a third of the rows of every kind and does them again without reading the builder's reason: names the cause by itself, and for T and M breaks the source as the title fears (one
mutant a title, at least six a batch) and sees it red. The whole folder runs at PLAT_FUZZ_RUNS=10 (seed 779804154) and once at the default strength.
