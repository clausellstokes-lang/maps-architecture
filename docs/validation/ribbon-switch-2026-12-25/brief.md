# Brief for child GX: the last streets and the land outside the walls (M0-c-04 S11 with S10, then M0-e-04 S8)

Four order texts wait for one builder. They were written by several hands on several trees, each read once, and no one has read them together. You first bring them onto the tree they will be built on, then build them. The files, all in docs/validation/spec-river-towns-2026-12-23/ and all masters of this branch:

| file | what it orders | state |
|---|---|---|
| round-c04-s11.json | two lines: a later main road parts from a standing road out in the open; from stage 2 on the field is made of the roads that stand | read as part of M0-c-04 S9's text; one fresh reading on its own tree owed |
| round-c04-s10.json | four lines: the ribbon outside a wall lies along the gate roads; how many new main roads it gets; the gates share it unevenly; a few rows of plots along the wall | LINES 1 to 3 built by hand on 19 towns by an earlier reader (docs/validation/read-wall-switch-2026-12-23/last/k-build.md); LINE 1's made pins and four mutants of LINE 3 never run; LINE 4 tried by its author alone (L/), one fresh reading owed |
| round-e04-s8.json | one line: the districts' perimeter round a ribbon is its own edge | tried by its author |
| round-e04-s9.json | one line: in a walled town the law of quarters counts the land inside the last wall | tried by its author on 135 towns |

## 1. The reading (before any round is bound)

**The tree:** the branch wip/trial-j2 at the commit your launch message names: a trial of the chain's next base. It holds M0-c-04 S9, M0-c-01 S9, S15, S11, M0-c-02 S8, S9, S10, S16 and M0-c-03 S6, S7 as their builders have them now, my seams-3, the drawn rings with the drawn share outside (seams-4b), and the line that hands `shores` on. What J2 will add is only what these rounds' last hours and checks change. Its red tests at ten draws: reds-j2.txt beside this file.

**What the reader does** (one fresh agent of yours in a worktree of its own, at most three hours):

1. Holds every name, file, constant, cell and count of the four texts against that tree. Known to be out of date: "S9 LINE 6" and "S9 LINE 7" are now LINES 1 and 2 of S11; "S9 LINE 2" and "S9 LINE 3" stand and are in the code; the cells and the concern `growth.weight` of K/seams-k.diff are laid (b3647bda9) and `stageRows.outsideShare` and the third number of `stages.rings` came with seams-4b, so that seam is gone; "M0-c-01 S10" carries the number 15.
2. Builds the smallest working form of S11's two lines, then of S10's LINES 1, 3 and 4 and of the two lines of M0-e-04, by hand from the words alone, and lays S1 to S6 of these towns: flat CITY 1, 2, 9; river CITY 9 and 413; relief-60 `default` 1, 6, 64, `coarse` 20; relief-3000 CITY 1 and `coarse` 100; one of them with one wall, one with two at the largest share outside its draws allow. The seams it needs from me it lays in its own worktree: seams-5a (growth/capacity.ts takes a ribbon's own field) and seams-5b (pipeline/base.ts hands `ribbon` to S6), both in docs/validation/read-wall-switch-2026-12-23/.
3. Runs LINE 1's made pins: a river, a bridge right behind the gate, two near roads, a = 1. **The bridge matters most:** by ruling J896 a wall will stop at a real river, so that the gate road that leaves over a bridge, with a strip of quay, the deck and then the far bank, becomes an ordinary case; the ribbon must take the far bank along that road like any other land. That rule itself is ordered by child GY and built after you.
4. Says where two readings of a sentence are possible, which it took and what the other would break.

**What you hand back** (folder docs/validation/ribbon-switch-2026-12-25/ on your branch): `round-c04-s10.json`, the six lines as ONE round in the order in which they are best built, one `this`, tag s10; `round-e04-s8.json`, the two lines as one round, tag s8; each with every correction folded in and a list `edits.md` of what was changed and why, by weight; README.md of two pages: the verdict, the towns, what was not run, and WHETHER ONE ROUND OF SIX LINES IS RIGHT OR LINE 4 (the rows along the wall) SHOULD BE A ROUND OF ITS OWN after the other five, with the reason. A change of a ruling, a number or a cell is not made but asked: one message to me.

Then stop. I read, bind both as entries of specs.json and name the commit, together with the commit of J2, the base you build on.

## 2. The rounds

Leg 1 = M0-c-04 S10 (BUILDONLY; the close runs beside leg 2 in a session of its own), leg 2 = M0-e-04 S8 on leg 1's build, with its own closing check in your session. The seams on capacity.ts, base.ts, bench/src/site/receipts.ts and M0-e-06's two bars are mine: I lay them on your hand-back; you may lay them in a mirror to run towns past S5. No seed of another item's test is chosen anew in these rounds: that is done once, on the chain's last tree.
