# Brief for child GY: walls stop at the river (queue row Q339, ruling J896)

You are a spec child with a trial. The owner asked on 25 December: a wall was in most cases bounded by a river and did not cross it; what stands beyond is more town outside the wall. The study beside this brief (README.md; towns.md is the table) confirms it with refinements. J896 in docs/PROGRESS.md is the ruling. Your job: try the rule on whole towns, find the smallest sound form, and write the order for its builder, final enough that a stranger can build it from the text alone.

## 1. The rule to be tried (J896)

1. **The town's limit.** Each town has one width `w*`, in [15, 40] m, `w* = 15 + 25·u²`, u one uniform draw of the town. A river narrower than `w*` where the town meets it is crossed as today, at a water gate. A river at least `w*` wide BOUNDS every walled stage. (Over the band 15 to 40 m a third of the rivers are crossed; the study found 3 of 11. Wider rivers are never crossed by a wall.)
2. **One bank.** The land of a walled stage lies on the centre's side of a bounding river: the same hectares, grown along the bank instead of across the water. This holds for every walled stage of the town, with the same `w*`.
3. **The river side is walled**: a closed ring as today, its line behind the bank with a strip of quay before it (the outer strip line is 15 m outside the wall; the line may leave the edge by the band). Where a second wall is to come, the first keeps so much farther back that the second finds its room between them; a shared line of two walls is not built in M0.
4. **Gates.** No main gate stands on the river side but one: the gate of the bridge, where a crossing site's near end is in the town's reach. Its road is one of the old roads. The land law's count falls by the reduction §4.2 S3 (4) has for a sea or lake shore (`2 + ⌊0.75 · (N − 2) + ½⌋` when the river takes at least `gate.waterfrontShare` of the pick contour), the bridge's gate counted.
5. **The far bank is land outside the wall.** The unwalled last stage may cross every bridge as today: the bridge's road takes its part by rank like the road of any other gate (J881), and the land gathers at the bridge's far end and thins out along the road. No new share, no new number.
6. **Not in M0:** a walled part on the far bank (about one town in four), an open river side, end towers and chains, a fort at the bridge end, small gates to the quay, towns set back from their river, two walls sharing their line at the river. Write down for each what M1 or M2b needs (section 5).

These are the owner's words made into a rule; where the trial shows that a sentence cannot stand or that a simpler form gives the same town, say so with figures and propose the change. You do not change the owner's meaning: walls stop at real rivers, the town goes on beyond them.

## 2. A sketch of the smallest form (mine, unproved; throw it away if you find a better one)

- `edgeCost` (siting/lattice.ts) makes every lattice edge over water impassable but those along a planned deck. So a town crosses a river only through the edges of its crossing sites. A field for the walled stages, T_w, is T with the edges of every deck shut whose river is at least `w*` wide there, and with the land nodes nearer to a bounding river than the quay's room at infinity (but not those the plaza needs). `stageThreshold`, `levelSet`, the rounding and everything behind them stay as they are.
- Edges that jump a river narrower than the lattice's spacing have two dry ends: "wet" is a property of the edge, not of its nodes. The lattice does not keep it today.
- The rounding (siting/rounded.ts `landShare`) counts the far bank as ground that is not chosen: near a narrow river that pulls the edge back from the bank. Look whether the far bank must count as water there.
- The pick contour is the level set of the terrain-only field: it needs the same field without roads, and `pickCandidates` must leave out the nodes along the river front. The bridge's pick: the contour node nearest the near end of the deck the tree reaches first, its bearing the far end's; its route runs over that deck to the frame.
- Later walled stages read T re-settled over the standing roads (growth/boundary.ts `unionField`, mainRoads.ts): the same decks shut, the same `w*`.
- The last, unwalled stage reads the open field (M0-c-04 S10 LINE 1's `ribbonField` in the order beside: sources are the standing roads' nodes just outside the enclosure; for the bridge's road these are quay, deck and far end).
- Where `w*` is drawn: a fourth uniform of the `stages.rings` stream (after one wall or two, the growth, the share outside; `drawRings`, `ringStages` in fixtures/flat.ts), so that no other draw moves.

## 3. What to run it on

- **Your probe worktree stands on the branch wip/trial-j2** (a trial of the chain's next base: later walls, new roads, rings drawn; it never lands as it is). Its red tests at 10 draws stand in docs/validation/ribbon-switch-2026-12-25/reds-j2.txt: 183, named towns whose roads or rings moved; they are the base's.
- **Towns whose walls cross water today:** river CITY 20, 190, 413; relief-60 `default` 38, 95, 173, 197; `coarse` 15, 20, 42, 47, 84, 330; the small river frame (CITY, areaHa 30, walledHa 6) 6, 9. Few, because M0 puts the centre in the middle of the map and not at the river.
- **The towns this rule is for are the next stage's: a town AT its river.** Make them: the river frames with the centre moved to stand 60 to 300 m from the bank near a crossing site in the middle half of the map (a trial option of the fixture, no part of the order unless a test needs it), thirty seeds flat and ten on relief-60, one wall and two walls, river widths from under 15 m to over 100 m. If the frames give no narrow rivers, make some.
- Run S1 to S5 on all, S6 on what S6 accepts, blocks on five or six (the faster cutter stands on wip/trial-joined; take it only if it costs you little).

## 4. What to count, each on both forms

Refusals by stage and clause; walls that touch or cross a bounding river (0 asked); walled land asked and laid; the wall's distance from the bank along the river side (least, middle, largest) and whether the two walls keep apart; corners over 60°; gates: how many, how many on the river side, the bridge's gate and its road's way to the deck, gates outward over 10°; roads that find no way out, by reason; water gates left and the widths they cross; the land outside on the far bank in hectares and as a share, its distance from the bridge; quarters and blocks without a road; the length over width of the walled land (a town along a bank is longer: say by how much); time.

**A picture:** for three or four towns (one with one wall, one with two, a narrow river that is still crossed, one on hills) write the raw lines of both forms as JSON (water, walls, gates, main roads, side streets, the land of the last stage, blocks where you have them) to a folder on your runs branch and tell me the path. I draw it for the owner, who waits for it: send me the first two towns as soon as they stand, before the order is written.

## 5. What to hand back

- `round-c01-s18.json` and `round-c04-s14.json` (or one round if all of it sits in one item; look the lane numbers up in docs/lane-events.log first, J882), in the form of the entries in docs/validation/spec-river-towns-2026-12-23/: every line with what is wrong today and on which town, the cure in words a stranger can build from, the pins with their towns or made cases, the mutants that must die, the loans of other items' files, the choices it supersedes (C-0201 (8) for bounding rivers), the names it adds (J263: none in the package's index unless needed). It is built by child GX on the chain's tree after the ribbon (M0-c-04 S10, M0-e-04 S8): write it against those texts, and say what in them must change for it.
- `design-sentences.json`: exact replacements for docs/ARCHITECTURE.md (§4.2 S3 (1), (4), (6), §4.4 S5a), in the form tools/session/apply_fragments.py reads.
- `for-m1.md`: what the items of the next stage must change or gain (docs/build-prep/M1/M1.md: M1-wall-02, M1-wall-04, M1-sit-03, M1-sit-08, M1-dist-01 and whatever else you find), one paragraph each.
- `README` section "The trial": the figures of section 4 with what was not run.
- **A fresh reader builds the lines from your text alone** in a worktree without your form, runs the pins, and says what the text left open; its findings are folded in before you call the text final (J869 (6)).

## 6. Bounds

Clean room as in launch-spec.md: nothing from research/, captures/, reference/; the study beside this brief is ours and may be read whole. No river, town or width of a real place enters the code or a cell; the cell of `w*` cites the study. The allowance of the account is short: one or two agents of your own beside the fresh reader, no agent that can be spared; stop and tell me if the rule turns out to need the kernel or a new entity.
