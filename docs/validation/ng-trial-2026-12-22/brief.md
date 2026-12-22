# Brief for child FN: the comparison with the reference data, tried BEFORE the one change (2026-12-22, J852)

The row is Q250 of docs/M0-FIX-QUEUE.md. You are a spec child: you measure, draft and have your draft refuted; you apply nothing on the main tree.

## Why now
The owner allowed the back streets to be laid out anew ONE TIME (J848). The plan lands everything that moves them as one change. But five run items wait behind the final record (C-0121): M0-b-05a, M0-b-05b, M0-c-07a, M0-c-07b, M0-x-03; the first four may write granularity.json, regimes.json, interior.json, cut.json and bands.json, which S8 reads. Run after the one change they would move the back streets a second time. So
what they will find has to be known now, and what they will write has to go in WITH the one change.

## What this session has read already
1. THE DESIGN AND THE TABLES DISAGREE TODAY. docs/ARCHITECTURE.md §4.7's band table holds the plot depths re-fitted at M-1 (poor 16–32 m, modest 24–48, prosperous 33–64, rich 40–96) and §4.4's regime table the walled core's block-depth floor 37–45 m (J-A34.01, "before any block band is signed"). plat/packages/tables/data/granularity.json and regimes.json, both version 1, still hold the older
   12–20, 18–30, 25–40, 30–60 and 30–45. The cells, with how they were fitted: plat/docs/digest/02-depth-rows-refit.md; the deep-interior shares: 06-deep-interior-shares.md.
2. WHAT READS THEM: S8's stop depth (layout/src/infill/granularityBands.ts `blockDepthRange`, `bandPlotDepth`, `upperBlockArea`), its class floor (infill/bentCutFabric.ts, `minWidthCm` = the band's shallow plot depth), and S5's clearance (growth/proposals.ts `growthRules`: the floor's low end against half the separation, which wins at CITY and TOWN, so S5 should not move: show it).
3. THE HARNESSES stand and were tested on planted files only: `corepack pnpm bench -- bentcut-ng --phase a|b --frame recorded|first --attempts N` and `corepack pnpm bench -- fusion-ng --phase a|b` (heads of bench/src/bentcut-ng/index.ts and bench/src/fusion-ng/index.ts; the frame rule in the digest's entry 1). The reference files crossed at J828 (packages/testkit/baselines/).
4. This session tries the cells on four test towns and one full-size city beside you; its page, first-look.md, comes into this folder on the parent's branch when it is done (`git fetch origin claude/youthful-rubin-nvkvm0`, then `git show FETCH_HEAD:docs/validation/ng-trial-2026-12-22/first-look.md`). Do not wait for it.

## What is owed
A. THE CELLS AS FILES the harnesses' `--cells` read, one a run item, with the provenance their writer asks for ('M-1 2026-10-04'), in your folder.
B. FOUR RUNS ON TODAY'S TABLES (both harnesses, phases a and b, never `--apply`): every gating clause with its number, its band and its verdict; what the harness itself does wrong on the real files (it never met them) is a finding with its own row.
C. THE SAME FOUR WITH THE CELLS IN, applied in your probe worktree alone. Beside them: does any clause miss with the cells in? Then what the design allows as an answer (§4.4's statistics fallback, §13.5's band rule), which value would pass, and how far that value moves the map.
D. WHAT THE CELLS DO TO A TOWN, twenty CITY towns (integrated and fusion 1 to 10) and ten hill or river towns, today's tables against the cells: blocks, lanes, lane length, block sizes (p10, p50, p90 of the minor extent), blocks a hectare, junction shares and angles, residue, every rung used, refusals (none may appear), S8's time; and J827's detail table row by row, with what falls. THE OWNER WILL BE SHOWN THIS, so the
   numbers must be right: two ways of measuring for the three that matter most.
E. WHICH TESTS MOVE when the cells go in: run the folders of tables, layout/infill, layout/districts, the testkit's fabric and tables tests and bench/test/{bentcut,fusion,bentcut-ng,fusion-ng}: each red test named, sorted into 'a pin to be written again' and 'a fault the new depths bring out' (a fault gets its cause).
F. THE ROUND THAT PUTS THE CELLS IN, as an entry in bindable form: who owns the tables (M0-s-02, handed over to the run items by name), the choices row that takes the cells' writing out from behind the record while the four judged runs stay behind it, the table versions, the pins; it lands inside the one change of J848, on the commit of S8 planned first (child EY, wip/child-s8-plan-first,
   docs/validation/s8-plan-first-2026-12-22/). Say which of your numbers must be taken again on that commit. If the prototype's stage can be put into the registration without editing it, take C and D once on it too; if not, say why and leave it.
G. THE DATA FOR A PICTURE: integrated 1 at the test size and integrated 4 at CITY, today and with the cells, blocks and ways as rings and lines in metres, one small JSON each, in your folder.

## Rulings that stand
- The owner decides whether the blocks take the reference's size: nothing is applied before the answer. J827: "no less detail" is the owner's word on the faster method; the cells lower the number of blocks by design, so the two must be told apart in every table.
- The reference data is numbers of ours in plat/ and may be read by a run item and by you; its raw captures (research/, captures/, reference/) are not opened for this.
- J263, J264 and N-58 bind. No export is added.

## What to hand back
README.md (the answer in ten plain lines first, then the tables), the cells files, the entry of F, the refuter's report on it folded in, the picture data. A result that changes the plan (a gating clause that misses with the cells in, a refusal that appears) comes to the parent at once, before the rest.
