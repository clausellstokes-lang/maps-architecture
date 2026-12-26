# M0-c-02 S20, the wall's own line: the count, the prototype, the count again (2026-12-26)

**What was counted:** 340 towns, S1 to S5, on 260b53dd8 without and with the prototype: river CITY 1 to 100; relief-60 CITY `default` and `coarse` 1 to 60 each; relief-3000 CITY 1 to 40; flat CITY 1 to 20; and the river blueprint on a frame of 30 ha with 6 ha walled, 1 to 60 ("small"), the walls drawn. 571 walls. Every town has a map on both sides.
**The prototype:** [prototype.patch](prototype.patch), in enceinte/ alone. **The round's text:** [../round-c02-s20.json](../round-c02-s20.json).

## 1. Row by row

| Row | Before | After | Cause | Cure |
|---|---|---|---|---|
| 1, Q378: a wall crosses back and forth | 1 of 471 CITY walls (relief-60 `coarse` 20, second wall: 6 crossings, 4 pairs within 400 m) | 0 (2 crossings, 5.3 km apart one way and 0.7 the other) | the edge winds with the river | pieces of far bank under 7 ha or nowhere 100 m deep, and under a tenth of the town, are left out; the wall keeps its own bank |
| 2, Q379: a road only touches the wall at its gate | 1 (relief-60 1, second wall) | 0; its two walls are now one line along the river | the gate takes the nearest cut, which is a corner of the road | the nearest cut where the road passes through |
| 2, Q354, N-s18-3, N-s20-1: the course is lost at a gate | 5 CITY walls (relief-3000 12, 17, 20, 24, 37); 15 small | 1 (relief-3000 12); 0 small | points 70 m apart cut deep into a small ring; a gate is left, or stands at its road's end | laid again at 0.5, then 0.67 of the spacing |
| Q386: small 4008 has no map | refused at S3 | has its map | the same | the same |
| 3, Q366: a strip vertex beyond the frame | 0 of 340; a made site shows it (9 of 18 refused) | 0 of 18 | the committed border itself bends out by up to 26 cm over a corner of the shore | the proof asks the border as it stands |
| 4, Q360: a loose strip line | 5 of 40 relief-3000 towns: 39 (1 393 and 462 m), 9 (1 049 m), 25, 8, 10 (24 to 16 m); straight sides over 60 m that nothing explains: 5 in 4 towns, the longest 560 m, right across the town | 8 and 10 (22 and 16 m: one road grazes the line); no such side | two corridors with one edge | one corridor over the roads that share a stretch |
| 5, Q374: a centimetre moves a wall by over 5 m | 23 of 280 CITY towns | 3: relief-60 38 (14.6 m), `coarse` 1 (6.3), river 23 (5.7) | the pull lays a side AT the distance it must keep and the repair cuts at the same one | the repair cuts 25 cm later |

**The walls on their trace, all:** 21 before, 1 after: relief-3000 12, second wall, 'does not cross the line': the road dips over the edge between two gates 44 m apart and the wall inside it meets no road. That pair is growth/'s to drop: told.

**The six towns of S18's notes** (whole towns, most of three draws, before and after, m): relief-60 1 26.8 and 2.0; 156 9.5 and 0.5; 233 14.2 and 0.7; `coarse` 153 4.4 and 0.2; 233 13.8 and 0.3; 242 14.0 and 0.1. Of the seven, 38 alone stays: its gate stands 40.00 m from the edge, the band's limit, and a centimetre says 'far' or not. "Two places level within a margin" fits none of the jumps looked at. On the stored edges of test/enceinte, of an older siting, the line steadies `coarse` 233 only.

## 2. Only read, and what goes back to the queue

- **Q326** (a road touches the wall off its gate): gone on relief-3000 56, but 22 places on 17 of 40 other relief-3000 walls, 25 to 60 m from the gate, before and after alike. The roads zigzag, and the pull, which may not cross them, comes to rest right against a node. No cure tried.
- **Q358**: relief-60 `coarse` 17 has no corner over 35 degrees (arms of 25 m). Close it.
- **N-s18c-6**: small 9's edge stands 12.5 m from the river; its wall 20.6 m before (on its trace), 12.1 m after (on its course, which asks no more than the edge has). Siting's.
- **Row 7, N-168:** no site found: 0 of 340 towns, 0 of 60 and 23 of 24 made squares take that way, none with a crossing left long.
- **relief-60 38** (row 5), and relief-3000 12 (row 2), as above.
- **Q385**: not shown by row 3. One centre moved at random (river 12, 110 m wide, centre (-1443.8, -926.8) m) is refused at S3 by the trace's band, 'departs by more than 4000 cm': another cause.

## 3. The towns that moved

55 of 340, each in [moved.txt](moved.txt), the rest the same to the byte (L0, L1, gates, walls, ways). Row 1: relief-60 `coarse` 20, small 45. Row 2: relief-60 1, relief-3000 17, 20, 24, 37, and 21 small ones, six of which stood on a course with a gate that did not hold. Row 4: 11 relief-3000 towns, strips alone; eight of them showed nothing. Row 5: 16 towns with a point set on the edge for less than 25 cm.

**The standing tests** of test/enceinte (PLAT_FUZZ_RUNS=10, seed 20261226): no title moves. Six are red with the prototype, and the same six, with the same words, on the pristine source: `banks` relief-60 121, `corridor` seed 3980833922, `laid` river 13 and EP20 seed 1, `strips` seeds 1 and 3.

## 4. On the build's base, eb6b5101

The base the build stands on; its enceinte/ is this trial's to the byte, and the patch goes on without a change. 99 towns were run there on both sides: every town named or pinned, every one that moved, and 20 others (4 a ground). River hydro differs there, so the digests of L0 and L1 do in 66 of 98; **the walls of none of the 20 others differ**, of the named ones eleven do (relief-60 15, 23, 38, 42, 156, 233, `coarse` 38, 233, 242, river 34, 62), by a little. The other 241 towns were not run there.

- Rows 1, 2, 4 and small 4008: every figure of section 1 stands. The strip sides of relief-3000 were counted again on all 40: none over 60 m that nothing explains.
- Row 5: of the 23 towns 20 jump there too; relief-60 38 and 42 and river 34 are steady without the line. With it `coarse` 1 (6.3 m) and river 23 (5.7 m) are left. The six there: relief-60 1 26.8 and 2.0; 156 2.2 and 0.7; 233 14.3 and 1.0; `coarse` 153 4.4 and 0.2; 233 13.8 and 0.3; 242 14.0 and 0.7.
- The same towns move as in section 3, but for relief-60 42; besides them 4008, and outside the ranges relief-60 156, 233, `coarse` 153, 233 ([moved-eb6b.txt](moved-eb6b.txt)).

## 5. What to doubt

- The tenth in row 1 is there for the frame of 30 ha. It also lets relief-60 23 keep 6.4 ha beyond its river. 7 ha, 100 m and the tenth are our own numbers.
- Row 1 leaves a piece where no course holds without it (a made site with 5.5 ha), and where the walk past it would come nearer to the older wall (`coarse` 20's piece of 5.9 ha).
- On the small frame gates told 'outward' rise from 22 to 62: a wall of 70 m radius cannot do else.
- Where the first wall of a small town moves, its second edge is grown anew; some second walls so stand nearer the river (small 46: 11 to 1 m).
- The two towns row 3 names were not run: their centres are in no note.
- The joint of `coarse` 12's two walls moved by 20 m though no side moved by so much.

Mutants tried: [mutants.txt](mutants.txt); one stays green, "passing not asked". Probes and how they run: probes/. Pictures: row1-, row2-and-5-, row2-small-frame, row4-.

## 6. After the trial (the managing child, on eb6b5101)

- **Row 2:** cuts at one place are one cut. `crossParams` counts both ends of a side, so a road that passes through the wall at a vertex of its own read as a touch: on a made square its gate went from (-40465, 0) to (-40403, 0); now it stays, as on the plain source (probes/hp-touch.mts).
- **Row 4:** roads are joined by chains of shared stretches, in any order; before, each went to the first it met, and the middle one of three could leave another beside it. No made site was run for this: the text asks one.
- **Row 3:** the text now says what the prototype does where the border bends inward: nothing laid today is refused.
- prototype.patch holds the first two. The 99 towns and all 40 of relief-3000 were run again with it: not one differs from the trial's prototype to the byte; no unexplained straight strip side over 60 m.

## 7. Two gates' distance, and streets cut off from their gates (LINE 7, on eb6b5101)

The faults are M0-c-01 S21's trial's. The form is [line7.patch](line7.patch), on top of prototype.patch. Counted: the 340 towns, small 64 and 4008, S1 to S5 ([count-eb6b-line7.txt](count-eb6b-line7.txt)).

| | plain | LINES 1 to 6 | with LINE 7 |
|---|---|---|---|
| gates nearer than 60 m and than their streets met the edge, 342 towns | not counted whole | 0 | 0 |
| relief-3000 34 with S21's siting (set 115 m apart) | 44 m, gate 0 without a street | 0 m: both on one point | 88.5 m, both with a street |
| towns with a street cut off by the wall | 10, 28 of relief-3000, small 48, 64 | the same four | 0 |
| no map | small 4008 | 0 | 0 |

- **The rule:** the later gate of a near pair and the gate of a cut street give way: the wall is laid again standing on the edge at the points beside them, at its own spacing, then 0.5, then 0.67; then with the earlier gate of the pair too. Where nothing holds the wall stays as it was: no map is lost.
- **Moved:** relief-3000 10 (first wall 11.2 m), 28 (second, 8.0 m), small 48 (34.1 m) and 64 (27.0 m). On every other town the line asked nothing, and its code then gives LINE 3's answer back; 93 of 93 of them that had been run without it are the same to the byte.
- **The other lines' bars on all 342:** one wall on its trace (relief-3000 12); in the cities no two crossings within 400 m; no strip side over 60 m that nothing explains; loose runs over 15 m: relief-3000 8 alone (22 m).
- **relief-60 44 with its centre moved** (S21's trial: a strip vertex 9 cm beyond the frame) is row 3 on a town: refused on the plain source, laid with LINE 4 alone. LINE 5 alone lays it too.
- **Standing tests:** no title of test/enceinte moves; the same six are red as in section 3 (PLAT_FUZZ_RUNS=10, seed 20261226).
- **To doubt.** (1) A cut is seen only on the street's line the input holds, about 150 m to either side. (2) "Later" is siting's order of the gates; it says nothing of which gate matters more. (3) The gate that gives way may still slide: on relief-3000 28, where road and wall run side by side, it stands 117 m along the road from its old place. (4) Small 48's and 64's walls are laid anew with closer points, so all of the wall moves. (5) Of S21's siting only relief-3000 34 was run. (6) The count ran the form before one last change (a graze under 60 cm is no cut); that change can only ask less, and the six towns that asked were run again with the last form.
