# Named towns recorded anew: how to do it fast

From batch 2 (46 titles of `plat/packages/layout/test/siting`, 2026-12-26). The rules are in `docs/validation/named-towns-2026-12-26/rules.md`; every town, figure and mutant of that batch
in `plat/docs/build/checks/M0-c-01-notes.md`, "Named towns, batch 2". `<plat>` is the tree's plat/ or a mirror of it (`cp -a`), written absolute.

## The order of work

1. Run the files as they stand with vitest's json reporter, then `python3 reds.py <red list> <report.json> ...`: KNOWN, WORDS (other words now), NEW, GREEN. The red lists leave the ladders out: run those once on a base copy and give its report as the list.
2. Find the CAUSE before a town. Take the round's change back in a mirror; if the OLD digest comes out to the letter, that round is the whole cause and nothing else hides behind it.
3. Print the property over the seeds, then edit, then break the source (`mutants.py`) and see the title red.

## Causes, in the order to try them

| # | cause | how it shows | how to take it back |
|---|---|---|---|
| 1 | the walls a town's key draws (Q293, ledger L-1202 (4)): one wall in three towns, else a half to a fifth of the land in the first | other hectares in `site.land.stagesHa[0]`, another number of gates; nearly every flat and made town | `rings: { walls: 2, growth: 1.6 }` in the site's options; a run from a blueprint: `old-digests-decks.ts` shows the shares |
| 2 | a river that bounds the town (C-0800; its bridge gate C-0880) | `slice.bank` not null; role `piece`, `wide` or `near` in `report.river.rivers` (`crossed` = the walls cross it) | in a mirror, `siting/bank.ts` `bankOf`: `faces.length === 0` to `faces.length >= 0` |
| 3 | the gates on the wall's line (C-0650 (2)) | gates 5 to 49 m off the rounded edge | read S3's own slice: `s3Own` in `test/siting/own-slice.ts` |
| 4 | the land gates' own lattice (C-0800 (4)); the middle nodes laid on their lines (C-0604 (2)) | routes or picks solved again in a test differ from the slice's | `landGates` in `own-slice.ts`; `unlaid` in `support.ts` |
| 5 | twins within 100 m dropped (C-0603 (2)); a road re-routed outside (C-0201 (6)) | `report.gateRungs` | asked by name in the title |

For a new round (rivers that move, say) try THAT round first: its source files as they were before it laid into a mirror, the old digest asked for. No cause found is kind F, not D.

## The probes

`bash probe.sh <plat> <name> [arguments]` bundles over the sources (no build) and runs. Times are rough, three probes at once on 4 cores.

| probe | arguments | what it prints | time |
|---|---|---|---|
| `course` | `flat\|tilt\|0.3\|0.6\|1\|2 <from> <to>` | flat: nodes beside the edge as solved -> as laid, streets that go the gate's way again, rungs; tilt: the re-routes; a number is a cone of that grade: near legs, turn-backs, streets that meet again, digest | 3 s a town |
| `scan` | `far\|along\|tilt\|deck900\|back\|mid <from> <to>`, or `lsriver` | the checker's own reading of the same things; `deck900`: a gate in the river as solved; `back`: a way out that steps back; `mid`: middle nodes of the first road | 2 s a town (`along`) |
| `old-digests-course`, `old-digests-decks` | none | recorded digest against the old split of the walls. `decks` needs cause 2 taken back as well: 8 of 8 `true` in such a mirror, 1 of 8 in the tree | 11 s, 8 s |
| `decks` | `named`, or `small\|r900\|river <from> <to>` | bounded or not, gates in the water as solved, moved gates, rungs, digests | 1 s a town |
| `decks-site` | `<from> <to>` | made sites for the re-draw after the deck rule, 20 layouts a seed; take a line with `HIT` | 17 s a seed |
| `edge` | `named`, or `river\|relief <from> <to>` | corners over 55 degrees with their place and how far their arms are from the quay | 8 s a CITY town |
| `fold` | `<from> <to>` | relief-60 CITY towns whose rounding takes a bank itself, and the fold margin | 7 s a town |
| `draw` | `<seed> ...` | a relief-60 CITY town drawn in letters: is it a fold or its shape? | 10 s |
| `picks-river`, then `work <its log>` | `<from> <to>` | made sites whose walls cross the river, a gate on a deck edge, dry or wet, 96 layouts a seed; `work`: is a road's search charged twice? | 13 s a seed |
| `reroute` | `<from> <to>` | tilted flat towns: does a re-routed road keep its own rim node, and is another nearer? | 2 s a town |
| `selection-river`, `span-water`, `pocket`, `four` | none | made river and lake sites for selection and levelset; for span-water; for the pockets; middle nodes, search limits and the land's digests | 15 to 27 s |

`mutants.py <plat> <mirror> <out dir> list` names 32 rows for `src/siting`, each with the test files that fear it; the same with names in place of `list` runs them, one after another. Run `green` first: it changes nothing and shows the base's own reds.
All texts to replace stood in the source on 2026-12-26; a stale one stops with a message and is written anew. In the batch's check every mutant was red but `nospread`: no title pins the spread over water alone. In this form of the script only `slack` and `anyrim` were run again.

## Traps

* The slice a run hands on is NOT S3's own any more. Read a law of S3 on `s3Own`, and both slices where the law should hold in the end.
* The made river sites at x 200 m and more are bounded by their river now, so their walls never cross it. A river at x 80 to 120 m with `rings: { walls: 1 }` was crossed at the seeds we took; ask for `slice.bank === null`.
* A made site without `rings` changes whenever the drawing does. Give the walls by hand where the title is not about them.
* A town can be green and prove nothing: relief-60 188 holds the fold bar with the rule off too; only 23 folds. Put the premise into the title, then run the mutant with the other assertions taken out.
* The first town with the property may miss an unchanged bar for a lawful reason. The managing session's ruling: a town that shows the property AND meets the unchanged bar is right; name the ones passed over with their figures.
* A bar that needs a range gets the widest the town allows, measured, with the reason beside it.
* Two mutants on one mirror at once spoil each other: one mirror a process. Compare `src/` of a mirror with the tree before you trust it.
* Two titles of `bank` and one of `enceinte/laid` stand at their 5 s limit and go red under load, on the base too. `clear`, "every slice of the item's small sites", hangs on the fuzz seed. Run a NEW red on a base copy with the SAME seed.
* Rounds of text cost too: read the scan's lines with "unreviewed" before the end, not after.

## How long a file takes

Seconds, one worker, three jobs side by side (two full runs): enceinte/course 385 to 402, siting/wide 274 to 350 (230 alone; three titles take 224), enceinte/repair 223 to 236, siting/apart 199 to 237, ladders/plain 164 to 225, siting/bank 131 to 141,
stage-edge 80 to 103, ladders/coverage 83 to 97, ladders/chain 69 to 84, lattice-rows 56 to 70, rounded 53 to 70, enceinte/laid 64, siting/join 43 to 51, land 36 to 38, selection 27 to 33, course 23 to 27, shore 19 to 23, gates 16 to 18, clear 13 to 15, decks 15.
The whole batch: about three and a quarter hours, with one build, two checks and one fix.
