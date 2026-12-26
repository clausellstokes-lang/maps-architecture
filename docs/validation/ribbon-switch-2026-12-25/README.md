# The four texts read together and built by hand (fresh reader, 2026-12-25)

**Verdict.** The four texts can be built, and as corrected they can be bound once the points under "To rule" are answered: `round-c04-s10.json` (six lines, tag s10), `round-e04-s8.json` (two, tag s8). As they stood they went wrong on real towns twice: the last stage counted side streets as main roads and got too few new ones, and whole rows of plots fell out of the town (3 of 30). Both are mended in the text and measured. The bridge right behind the gate works by the words as they stood. At the new share outside, [0.25, 0.45], nothing is refused, but a great suburb can run to the map's border.

`edits.md`: what changed and why. `reader-build.diff`: the build on 51ed48e08 with seams-5a and 5b, a proof and not code to land; its ladder.json has the new share.

**How.** All lines from the words; LINES 3 and 5 compared afterwards with last/k-build.md (same r, same behaviour), no code taken. LINE 6 is no blind reading: I read L/wallside.ts.txt first, then wrote the file anew. LINE 4 (S10's old LINE 2) is needed: without it flat 1 and 2 get 13 and 16 new roads in place of 5.

## The eleven towns, S1 to S6, at the new share (in brackets at the old, [0.05, 0.30])
One wall: flat 2. Two walls at the largest share: relief-60 6. None refused, none short of land; walls, gates and edges of the earlier stages the same at both shares.

| town | ha outside | largest road's part | bare gates | farthest point, m from the wall | rows | districts inside / law / outside |
|---|---|---|---|---|---|---|
| flat 1 | 105 (36) | 0.42 (0.42) | 0 (2) | 1093 (666) | 1 (1) | 16 / 16 / 10 |
| flat 2 | 167 (84) | 0.46 (0.51) | 2 (3) | 1502 (1049) | 0 (0) | 15 / 16 / 10 |
| flat 9 | 125 (51) | 0.55 (0.55) | 1 (3) | 1225 (805) | 3 (3) | 17 / 16 / 9 |
| river 9 | 125 (51) | 0.36 (0.32) | 1 (3) | 1687 (1041) | 3 (3) | 17 / 16 / 10 |
| river 413 | 109 (39) | 0.44 (0.44) | 2 (4) | 1353 (854) | 2 (2) | 16 / 16 / 10 |
| relief-60 1 | 105 (36) | 0.38 (0.40) | 0 (2) | 1132 (752) | 1 (1) | 16 / 16 / 9 |
| relief-60 6 | 157 (76) | 0.42 (0.39) | 0 (0) | 1334 (992) | 4 (4) | 16 / 16 / 12 |
| relief-60 64 | 142 (65) | 0.52 (0.43) | 0 (0) | 1682 (1064) | 0 (0) | 17 / 16 / 13 |
| relief-60 20 coarse | 113 (42) | 0.36 (0.38) | 0 (1) | 1073 (673) | 1 (1) | 17 / 16 / 10 |
| relief-3000 1 | 105 (36) | 0.87 (0.64) | 0 (0) | 1242 (627) | 0 (0) | 15 / 16 / 6 |
| relief-3000 100 coarse | 129 (55) | 0.99 (0.98) | 0 (0) | 1702 (1152) | 0 (0) | 15 / 16 / 9 |

Beside them: flat, river and relief-60 1 to 10 at the old share (35 towns with these), flat 3, 5 and 10 at the new. Main roads that cross the last wall's edge: 8 on every gentle town, 4 or 5 new ones for most. Within 80 m outside the wall the later roads of the eleven run 0.3 km, 20.1 before. S8 on six towns at the old share and three at the new (flat 2, 5, relief-60 6): 271 to 1 005 blocks outside, one over 7 000 m2 (8 842), and one place left uncut outside (1 620 m2, flat 5 at 173 ha). S1 to S6 take as long as on the base (two towns).

## Each bar at the new share

| bar | holds? |
|---|---|
| LINE 2: no road along the wall, no fork within 500 m of the border | holds; 5 of 65 roads are of the other kind (3 of 157 before) |
| LINE 3: 0.9 of the land within 100 m of a road, equal weights | **FALLS on all four, already at a share of 0.32** (0.25 not laid): flat 1 0.81, 101 0.79, 7 0.76, 3 0.67 (old: 0.99, 0.96, 0.93, 0.80). Pinned now at a given 0.12 |
| LINE 3: land exact, the bridge | holds; of 120 ha at least 104 on the far bank |
| LINE 4: 8 crossings, 12 or 13 roads | holds |
| LINE 5: flat 3's two bare gates, largest 0.45 | falls: none, 0.37. Ten towns of 14 have no bare gate; the largest road's median is 0.45 (old 0.42) |
| LINE 6: no lane refused, at most 0.12 of the land, half the free face bare | holds (23 rows; 0.05; 0.54). Row lengths of flat 3 and 5 fall, restated |
| M0-e-04 LINE 1: districts within 5 % of the land | holds (0.98 to 1.00) |
| M0-e-04 LINE 2: inside within one of the law | holds, 14 of 14. Three districts outside pass top and floor together: flat 2 30.5 ha, flat 9 27.2, relief-3000 1 31.8 (about 26) |
| no bar, but seen: the suburb and the map's border | **ONLY FROM ABOUT 0.36 ON**: flat 9 (0.36), relief-60 64 (0.39), flat 10 (0.39) and relief-60 6 (0.42) end 14 to 36 m from it; suburbs reach 1.1 to 1.8 km |

## The made pins (even ground)
**The bridge:** quay, deck, far bank. Of 20 ha asked 18.4 lie over there at a river of 20 m, 17.6 at 250 m, all where the wall stands at the bank, 14 where the road first runs 250 m along the quay. **At 320 m it fails without a word:** the edge is one ring and holds one bank alone, for water is taken only between banks at most 300 m apart. The decks here are 19 to 43 m. Real: relief-60 3 crosses a deck 212 m out and goes on, a district on each bank. **No road over the river:** far bank empty. **Two roads 200 m apart:** one ribbon. **`a` = 1:** half a hexagon.

**The four mutants that had never run:** weights on the start values die on the four-road pin; the picks' stream on flat 3 (r 0.425 for 0.561); the top-up on T on seams-5a's test; the number read by rank SURVIVES all old pins and dies on relief-3000 1, where four of eight roads stay: a pin was added.

## One round or two: two
**First LINES 1 to 5 with the cap on a suburb's reach; then LINE 6 with the loose clusters, after M0-e-04 S8.** LINE 6 alone touches proposals.ts, shows its faults only in S6 (the scrap rule), changes nothing where no row is drawn, and its four cells may be vetoed; the clusters stand on its file and its `lanes`. The cap moves the land LINE 5 shares out, and with it every figure there, so it belongs before that line is pinned. The price is one closing check. To split, move the sixth line out. Six lines in one round can be built, in this order; eight I would not bind.

## To rule
1. LINE 4 counts main roads alone (in the text). Proposal: confirm.
2. A lane inside a row is no edge of it in the scrap rule (in the text). Proposal: confirm; 10 and 20 m stay.
3. The share's upper end. Proposal: with the cap, or 0.35 until it stands.
4. Lanes outside the edge between gate and row (33 of 74, up to 50 m). Proposal: the row's land begins at its lane's start.
5. Two roads of one stage from one vertex (N-86; 1 of 237, relief-3000 5 of 123). Proposal: a vertex left once is no start again in that stage.
6. `outsideLeastHa` 1 leaves few bare gates at the new share. Proposal: 2 to 3 ha, or accept.
7. The fork's 0.87 and 3: median 74 degrees, not 50. Proposal: keep, with the restated pins.
8. A river wider than 300 m under a gate road. Proposal: to J896's round.
9. relief-3000 3: the first later road rounds the hill (10.5 km for 1.7) and shuts out five gates. Proposal: a queue row.
10. Numbers without a cell (`edits.md`, texts). Proposal: named constants, as S5b has.

## Counted, tests, not run
relief-3000 1 to 15, old share: `unserved` 35 on the base, 15 now (second wall 9 to 14, last stage 26 to 1), `short` 10 to 13.
Tests of growth, districts and pipeline at 10 draws, old share: 607 passed, 63 failed, 50 of them reds of the base. Of the 13 new, by their messages: stage1, growth (field, stream keys), table and later-roads (4) hold what these lines change; to be looked at by the builder: growth.test.ts:79 and :355, s5cd/city seed 2 at 400 ha (a street point outside its land; perhaps point 4), s5cd/prune seed 3 (a cut 7.6 cm off the edge for 2), s5cd/capacity seed 1 (a tie in the last digits).
Scan: 2 unreviewed hits, both in tests of the base (enceinte/course.test.ts:399, s5ab/held-unit.test.ts:71), none in this build.
**Not run:** the refusal census on other frames and sizes; tests at the new share, and those of siting, enceinte and backbone; most pins as tests, and all mutants but the four; the top-up of a ribbon on a real town (none asked); M0-e-06's receipts and bars, and the wards' median; S4's new road ends, which are written and not built. The bridge's place in the order (J881) is no part of these rounds: M0-c-04 S14.
