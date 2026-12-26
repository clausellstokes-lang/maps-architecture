# Fresh reading of round-c04-s20 (M0-c-04 S20)

Tree 1caf2109, with and without s20-prototype.patch. [run] = measured here, [read] = from the code alone. The changes are in `edits.json` (15; `foldedits.py`: 0 not exactly once).

## Verdicts
| line | verdict |
|---|---|
| 1 | sound with edits. One pin uses a measure the seat cannot look up; the evidence is wrong that no test holds the join; four tests of its subject are already red on the base [run] |
| 2 | sound. One clause added for several bridges |
| 3 | sound with edits. The town of bend.test.ts was named without `riverLimitM` 1 000 and then has no water gate [run] |
| 4 | right in aim, its rule wrong on two inputs: a bridge over 300 m, a river over about 260 m |
| 5 | sound with edits. Three of its five pinned towns are not red without it here; it turns four standing tests red which it does not name |

## The questions
- **4, does an open node let the quay in?** No: closed nodes are taken out after every spread and are never pocket-filled [read]; in the made town one node of the quay was chosen, the road's own, and no closed node lay in the outline [run]. Two roads on one bridge: the same nodes opened twice, no harm [read]. A road along the quay opens every node it runs on there, so a thread one node wide may be land; within the rule, no such town met [read].
- **4, long bridge:** as written the quay opens for a road over 310 m that leads to no land; one stub node is chosen [run]. Edited.
- **4, wide river:** one part up to 260 m, two at 270, 280 and 290 m, with the prototype [run]. The cause is the span of twice 150 m in siting/ [read].
- **3, a chord only touched:** (c) alone suffices [read]. **One wall:** S3's commit gives the gates; river 11 and relief-60 13 whole [run]. **Loose ring:** none meets the outline in six towns, least gap 63 m; the outline loses no dry land there [run].
- **5, a fork refused for its line's sake:** with (a) and (b) but not (c), one road in 82 towns was laid by its own place after such a refusal: relief-3000 11, 37 m from the wall, 3.18 times the straight way. (c) drops it and the pick stays unserved. No road that stood well was lost [run].
- **2, two bridges:** only the first such road is moved [read]; no town of the 82 has two [run].

## The five towns (without / with) [run]
| town | open land inside the wall, ha | water gates cut | parts of the last stage, ha | districts | later roads laid, left out |
|---|---|---|---|---|---|
| river 207 | 0.592 / 0 | none there | 301.5 + 18.2 / 319.6 | 34 / 32 | 6, 0 / 6, 0 |
| river 11 | 0.496 / 0 | 2 of 2 / 0 | 347.7 / 347.7 | 39 / 39 | 5, 0 / 5, 0 |
| river 13 | 0.406 / 0 | none there | 290.9 + 3.5 / 294.6 | 34 / 35 | 7, 0 / 7, 0 |
| relief-60 11 | 0.924 / 0 | none there | 325.1 + 19.5 / 346.3 | 33 / 38 | 7, 0 / 7, 0 |
| relief-3000 11 | 0 / 0 | none there | 356.3 / 356.3 | 24 / 24 | 9, 1 / 9, 1 |

Walls, gates and walled stages are identical in all five. S6 took 0.6 to 1.1 s either way.

**Figures that hold:** LINE 4's for river 207 and relief-60 11; LINE 3's for river 11, 20, 31, relief-60 13 (1.16 ha to 0; gates cut 2, 1, 0, 2 to 0) and bend.test.ts (red on the base, green with it).
**That do not:** river 13 is in two parts too. "The same number of quarters": all lines together, river 31 goes 36 to 33, river 20 33 to 35, relief-60 13 33 to 35 (LINE 3 alone not run). LINE 5's faulty roads: none within 60 m of the wall on relief-60 11, river 13, relief-3000 11 even without it. Its "none within 60 m": river 23 keeps one at 48 m with the prototype.
**Census with the prototype,** 82 of the towns THIS names (flat 1-12, river 1-45, relief-60 1-20, relief-3000 five): none refused, 406 later roads laid, 1 left out.

## Only the author can rule
1. Far-bank land beyond a river of about 270 to 300 m: leave it apart, make it no land, or widen the span in siting/ (another item's).
2. LINE 5 (c) against the three tests of later-roads.test.ts that ask for roads by an outside place with the forks switched off: restate them (my edit) or keep that way for a stage whose forks all fail.
3. LINE 5 (b) sets no bound on how far the node may lie from the pick's bearing; three forked roads of the 82 towns end 22, 23 and 33 degrees off it.
4. River 23's road at 48 m is a forked one and lies there without LINE 5 too: is 60 m a rule for every road, or only for one laid by its pick's place?

## Not checked
The census without the prototype, the `coarse` river and the 30 ha towns; LINE 3 or 4 alone; the mutants; LINE 2's far-bank figures (it acts in 9 of the 82 towns); later-bank.test.ts whole with the prototype (over 580 s; its LINE 3 block was run); S8.
