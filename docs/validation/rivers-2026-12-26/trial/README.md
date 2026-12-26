# M0-e-03 S6: the trial (2026-12-26, base bd838664; Node 24.12.0)

**In short: of the three river faults, one still stands, in 1 river of 4 000. The other two are gone on this base.** The prototype cures it, moves two of the 4 000 rivers and refuses none. It also keeps 47 of the 68 tributaries the small test terrains lose.

## The count (4 000 census rivers, S1 alone, CITY)

| | base | prototype |
|---|---|---|
| rivers refused / bodies left out | 0 / 0 | 0 / 0 |
| on the fast ring / the kernel's ring / S1's own slower rung | 3 943 / 56 / 1 | 3 944 / 56 / 0 |
| (a) ends on the map's edge that the river does not hold (of 7 581) | 0 | 0 |
| (b) edge under 50 cm at a corner under 40 degrees | 1 (relief-3000 `default` 440) | 0 |
| rivers whose S1 output differs | | 2: relief-3000 `default` 440 and 119; 3 998 equal in S1's output and L0's digest |
| S1 seconds: median / 95 % / worst | 0.41 / 1.80 / 15.2 (relief-60 `coarse` 685) | the same class |

* **The detector sees the faults.** On the tree before the kernel's one engine (f18c9ba0) it finds all six rivers of Q289 (a) and town 683, with the areas the old notes give (`named-old-tree.jsonl`). On this base the seven are sound (`named-this-base.jsonl`).
* **What cured them.** The six old courses with their old widths are sound on today's code, so the kernel's engine (C-0660) cured (a). The old river of 683 still fails on today's code, so only its widths (C-0608) moved it off: the class of (b) is alive (`old-courses-on-this-base.jsonl`).
* **Tributaries** (no census town has one; 4 512 runs on small terrains): left out `refused` 68 → 21, `empty` 24 → 24, all 24 inside another body's water. Q313's two runs stand on the base.

## Where each cure sits

| line | place | why there |
|---|---|---|
| Q205, L26 | `stage.ts`, `faces.ts`: the kernel's `refused` field, already on this base, in place of the pattern on its text | the text of another refusal can match the pattern |
| Q289 (b) | `offset.ts` `cleanRing`: the corner is dropped after the needles | a proof in `clearRing` would only send the river to the kernel's ring, which has the same bank |
| Q289 (a) | none; pins only. `edgeRings` keeps 37 cm | nothing is left for a longer reach to mend; 60 cm would move 29 sound rivers, 74 cm 32 |
| Q313, N-s7c-8 | `polygons.ts` `mendedRings`: a third step keeps the sound parts of a later body | `inletOf` could serve only 26 bodies that lie wholly in other water. **No loan is needed** |

The nine red titles: none is kind F. Mouths four L and one D; hardening-s7 one D and one M (the jog), one M (the loop river), one D (the clip). A tenth, 'a mended river whose batch the kernel refuses', turns red with the Q205 line because its plant has no field; its plant is re-made. With the prototype packages/site/test/water has 186 tests, none red. Every mutant tried is red (`mutants.tsv`).

**The near run** (PLAT_FUZZ_RUNS=10, seed 779804154, six minutes on three processes): site/test/water and site/test/hydro have no red; layout/test/siting has 95, the same 95 with the same messages with the base's water sources in place (`near-reds.txt`). `corepack pnpm scan`: 0 unreviewed.

## Doubts, and what is not proved

* **River 119 moves though it stood.** It carries the pair (30.9 cm, 45.8 degrees), which the insertion happened to keep: one vertex, 0.4 m2.
* **The first form of the cure was wrong.** It dropped barbs in the same pass as needles and moved a sound river, relief-60 `default` 674. Only the count showed it. The order is now in the text, with a pin.
* **Beyond the rows:** the third step for tributaries (N-s7c-8) is the largest change here. It can leave a gap in a tributary, up to 2 780 m2, always named in `fallbacks`; if the part left out is the mouth, `flowTo` still names the receiver. It can be taken out of the round alone: LINE 5 then holds Q313's two pins only.
* **Not cured:** 21 tributaries of the small terrains, 14 of them refused at the insertion; in most of those looked at the later bank passes 4 to 26 cm from an earlier body's vertex, which no proof measures.
* **A stub for a river:** in 415 of the 4 000 towns (10.4 %; 407 on relief-3000) the river is a stub of 17 to 23 m on the west edge. M0-e-02 declares and reports it (C-0173 (6)). Not this item's.
* **Not run:** testkit's edge suite but its S1 cells (22 passed, 2 of `repins.test.ts` red: 'a span built' at 22 and 3418200249, both on the base's list of reds); the towns past S1, METROPOLIS or TOWN, mouths on the census towns (all are `none`), full fuzz strength. 
* Q313's cure by C-0660 is inferred, not tried apart from the rounds between.
* **A slip:** one `git add -N .` was run in the trial worktree. It marks new files in that worktree's index; nothing was committed.

## Files

`base-4000.tsv` (every river: rung, area, seconds, digests), `moved.tsv`, `slowest-20.tsv`, `families-moved-or-left-out.tsv`, `reach.tsv`, `pairgrid.txt` (8 122 hand rings at the insertion), `mutants.tsv`, `prototype.patch`, `tests/`. The scripts are in /home/user/maps-scratch/waves/trial/.

## After the session's ruling on LINE 5 (added by the child; it replaces what is said of the third step above)

Reason of the ruling: no river ends in a field. The third step now keeps a body only if its last own water, walking the course downstream, ends at an earlier body's water or at the arena's edge with at most 1 m of land between. **Of the 47 bodies the first form saved, 41 stay and 6 are refused by name** (`ends.tsv`); 26 of the 41 end at a crossed river while their course goes on beyond, which is named with size and place. A body with no part as long as twice its width is refused too (none in the families).

On the 92 runs that had moved or lost a body: `refused` 27, `empty` 24, hard rows 0. The other runs of the 4 512 were not run again: a body no proof refused never enters the step. The 4 000 census rivers have no later body. site/test/water: 191 of 191. The figures 21 and 47 in the table and the text above are those of the first form.
