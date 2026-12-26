
## Hardening round S10 (lane `build/M0-e-04-fix-s10`, 2026-12-26): the most a district takes in (LINES 1 and 2; Q388, Q306)

The session's hardening round S10 of the item, on S9's landed tree: `districts/grow.ts` (`goesWithin`, `goesPast`, `isBit`, the walk), one cell of `s6.json`, its reader in
`table.ts`, one line of `stage.ts`; the comments of `types.ts` say it. Choices row **C-0793**, CLEAN-ROOM row L-1335. Scratch: `/home/user/maps-scratch/waves/build-e04s10/`
(`census/` 583 towns, S1 to S6, S6's batch once by S9's rule, once by LINE 1 alone and twice by the tree; `fold.py`; `mut.py`, `mut/`; `near10/`, `near/`, `nb/`, `scan.*`). The session's trial
(`docs/validation/neighborhoods-2026-12-26/`, the s10 files) was opened, as the round allows; both cures are its cures.

| line | outcome | the change | the pins (`ribbon.test.ts`; `ribbon-towns.test.ts` for the real towns) | mutants, each red |
|---|---|---|---|---|
| 1: the bound inside the last wall too (Q388) | fixed | `goesWithin`: the condition on `isApart` is gone; a neighbour counts only where the two stay within the band's top and floor together | 'the most a district takes in, inside the last wall and outside …': 'inside the wall too: the third of a chain stays …' (new, in place of S9's 'inside the wall nothing is bounded'), 'the first neighbour that holds it …' (inside now as outside); flat CITY 9 | outside alone; inside alone; at the top; at twice the top; strict; the taker's area alone; over an open edge alone; across a street alone |
| 2: under 1 000 m² past the bound (Q388, Q306) | fixed | `goesPast`: the last way, to the least union; the walk sends such a one although the floor's merge has stopped | 'a district under 1 000 m² that nothing within the bound takes goes past it' (9 cases), 'past the bound by the same lines …'; relief-3000 CITY 6 with drawn rings | left standing; past while one within exists; the longest edge; the most excess; 500 m²; 2 000 m²; 1 000 itself; across the wall's line, water, the perimeter; not across a street, a setback line, a reservation's line; inside alone; outside alone; a feature's district sent; held by the stop; before the strip of its side, before the strip across the wall; the hole not asked, or refused; ties to the lower order, to the shortest; recorded without its reason; what is thin alone; S6 not told the figure |

34 mutants, 34 red (8 of LINE 1, 26 of LINE 2). Every mutant LINE 1 and LINE 2 name is among them, the two left to the builder (across water, a feature's district) too.

**Decided where the text was silent.**
* *Where the 1 000 m² stands:* in `s6.json` beside the scrap's widths (`scrap.pastBoundM2`), as every scrap figure of the folder does, read by `mergeCells`. The grower takes it as an option of its own;
  a caller that names none has nobody go past.
* *`MergeRecord.by`* has no new word: a merge past the bound is `scrap`, and the towns with one are named below.
* *A district under 1 000 m² that is no scrap by its width, while the merge has stopped* goes too (the session's rule), and is held by 'although the floor's merge has stopped by the count …' with the width set to 0.
  Inside the wall no town can have one at the table's figures: of all shapes of an area the circle has the most of 2 × area ÷ perimeter, its radius, and at 1 000 m² that is 17.8 m, under the 20 m of a scrap.
* *Such a one still counts* among the districts the stop reads while it stands, like any that is no scrap; the walk takes the smallest first, so it is gone before another asks.
@MEASURED@
