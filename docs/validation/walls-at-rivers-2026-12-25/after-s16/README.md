# Bounded CITY towns in their own place after M0-c-04 S16: is there a bridge gate, does any road cross

River 1 to 220 and relief-60 1 to 130 at CITY, tree 25ea9cf6: 53 towns with a bounding river. 6 have no road over it (S4 and S5 read), all without a bridge gate: 1 in 9, over the bar of 1 in 20. With six front nodes tried in place of one (`bridgeOf`, a trial in a worktree, not in the tree): 5. It moves one other gate (river 16: bridge:18 to bridge:19). In the build's own census (centres mostly moved to the river) 4 of 123.

| town | walls the river stops | bridge gate | a road over | with six front nodes | why none |
|---|---|---|---|---|---|
| relief 1 | first and later | bridge:52 | yes | bridge:52 |  |
| relief 9 | first and later | bridge:18 | yes | bridge:18 |  |
| relief 11 | first and later | bridge:18 | yes | bridge:18 |  |
| relief 12 | first and later | bridge:28 | yes | bridge:28 |  |
| relief 13 | first only | none | no | none | as river 208 |
| relief 15 | first and later | bridge:38 | yes | bridge:38 |  |
| relief 16 | first and later | none | no | none | three decks; no way over two of them under any relaxation tried, the third shut by the quay |
| relief 17 | first and later | bridge:15 | yes | bridge:15 |  |
| relief 20 | first only | bridge:19 | yes | bridge:19 |  |
| relief 31 | first and later | bridge:17 | yes | bridge:17 |  |
| relief 34 | first and later | bridge:14 | yes | bridge:14 |  |
| relief 42 | first and later | bridge:17 | yes | bridge:17 |  |
| relief 44 | first and later | bridge:50 | yes | bridge:50 |  |
| relief 47 | first and later | bridge:23 | yes | bridge:23 |  |
| relief 62 | first and later | bridge:26 | yes | bridge:26 |  |
| relief 67 | first and later | bridge:19 | yes | bridge:19 |  |
| relief 69 | first and later | bridge:15 | yes | bridge:15 |  |
| relief 74 | first and later | bridge:26 | yes | bridge:26 |  |
| relief 83 | first and later | none | no | none | no way over its one deck, but by another deck's edge |
| relief 84 | first and later | bridge:20 | yes | bridge:20 |  |
| relief 85 | first and later | bridge:29 | yes | bridge:29 |  |
| relief 91 | first only | bridge:17 | yes | bridge:17 |  |
| relief 95 | first and later | bridge:58 | yes | bridge:58 |  |
| relief 96 | first and later | bridge:22 | yes | bridge:22 |  |
| relief 114 | first and later | bridge:29 | yes | bridge:29 |  |
| river 9 | first and later | bridge:18 | yes | bridge:18 |  |
| river 13 | first and later | bridge:22 | yes | bridge:22 |  |
| river 16 | first and later | bridge:18 | yes | bridge:19 |  |
| river 20 | first only | bridge:19 | yes | bridge:19 |  |
| river 23 | first and later | bridge:22 | yes | bridge:22 |  |
| river 31 | first and later | bridge:17 | yes | bridge:17 |  |
| river 34 | first and later | bridge:17 | yes | bridge:17 |  |
| river 42 | first and later | bridge:17 | yes | bridge:17 |  |
| river 62 | first and later | bridge:26 | yes | bridge:26 |  |
| river 84 | first and later | bridge:21 | yes | bridge:21 |  |
| river 85 | first and later | bridge:14 | yes | bridge:14 |  |
| river 91 | first and later | bridge:17 | yes | bridge:17 |  |
| river 95 | first and later | bridge:14 | yes | bridge:14 |  |
| river 96 | first and later | bridge:20 | yes | bridge:20 |  |
| river 114 | first and later | bridge:29 | yes | bridge:29 |  |
| river 127 | first and later | none | no | none | no way from a front node over the closed quay to the deck (nearest front node 131 m off) |
| river 151 | first and later | none | no | bridge:20 | S4 cannot lay the crossing; with six front nodes it can |
| river 153 | first and later | bridge:17 | yes | bridge:17 |  |
| river 156 | first and later | bridge:17 | yes | bridge:17 |  |
| river 162 | first and later | bridge:21 | yes | bridge:21 |  |
| river 173 | first and later | bridge:22 | yes | bridge:22 |  |
| river 178 | first and later | bridge:15 | yes | bridge:15 |  |
| river 190 | first and later | bridge:19 | yes | bridge:19 |  |
| river 196 | first and later | bridge:28 | yes | bridge:28 |  |
| river 207 | first and later | bridge:15 | yes | bridge:15 |  |
| river 208 | first only | none | no | none | only the first wall stops at the river and no front node lies in reach of a deck |
| river 211 | first and later | bridge:16 | yes | bridge:16 |  |
| river 215 | first and later | bridge:28 | yes | bridge:28 |  |

"first and later" is read off `bank` and `bankLater`; a river only the last wall comes to is not told apart there.

The largest rung (`metropolis.txt`): M0 refuses it by name, so its shares (0.3, 0.3, 0.28, 0.12) and frame (6400 ha) were laid on the CITY fixture, 640 ha in all (an assumption: the frame's proportion of CITY). Nine towns, centre 100 to 300 m from a bank.
