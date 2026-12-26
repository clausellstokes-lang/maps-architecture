f='/home/user/maps-scratch/waves/build-M0-b-03-s13/final/section.md'
s=open(f).read()
census="""| together | towns | blocks | block land, ha | blocks a hectare | over 7 000 m² | of the land | courts | lanes, km |
|---|---|---|---|---|---|---|---|---|
| flat | 6 | 5 588 | 1 336.3 | 4.18 | 73 (1.31 %) | 4.55 % | 40, 14.1 ha | 445 |
| river | 6 | 5 597 | 1 332.3 | 4.20 | 77 (1.38 %) | 5.11 % | 44, 18.4 ha | 441 |
| relief-60 | 8 | 7 787 | 1 772.5 | 4.39 | 91 (1.17 %) | 4.37 % | 65, 25.8 ha | 600 |
| relief-60, coarse river | 4 | 3 848 | 885.4 | 4.35 | 47 (1.22 %) | 4.78 % | 27, 10.2 ha | 295 |
| relief-3000 | 6 | 5 520 | 1 353.6 | 4.08 | 96 (1.74 %) | 9.22 % (5.87 % without the uncut) | 46, 19.2 ha | 470 |
| **the thirty** | 30 | 28 340 | 6 680.1 | 4.24 | 384 (1.35 %) | **5.59 %** (4.95 % without the uncut) | 222, 87.7 ha | 2 251 |

Over all 33: no district refused; no use of the commit rung and no district cut by the arena's ladder; no seed lost and no edge unread (`W_BLOCK_SEED_LOST`, `W_BLOCK_EDGE_UNREAD` never told); 1 'off-rings' (relief-3000 26), no 'across-tip'; 477 plans refused
`E_NOT_TWO_CROSSINGS` under every name; at most 4 lanes tried on one face (2 on 22 towns, 3 on 9, 4 on 2) and one written; 4 to 7 batches a town; no bug entry. The 160 blocks without an edge are faces that lie wholly under their streets ('empty'). No block of this tree
is a row along a wall outside it (J889): the houses outside the walls are not on it.
Blocks over 20 000 m² are the twelve uncut faces and three more: a court of 3.33 ha (relief-3000 coarse 100, (−217.9, −627.3) m), a court of 2.12 ha (river 3, (−48.3, −717.9) m) and a block of 2.01 ha with a back lane (relief-60 coarse 100, (−359.1, −463.0) m)."""
s9="""Of 37 252 pieces 36 538 are equal and 13 beyond the bound, 3 have an edge beyond S8's own working edge; no union of S9 is refused. THE BAR is the block named with both readings, and in every case the edge S8 recorded is the exact region of the same face
on the finished map, so what differs is the served edge or S9's block (M0-a-09 S23's side, as on the working form):

| town | block; seed, cm | recorded against the exact region | S9's block against it |
|---|---|---|---|
| flat 6 | `block:chkrgnwqmmt5q`; −24358, 85145 | equal to the region with its necks closed; without that a tip of 9 m² behind a neck, 979 cm long | S9 and the served edge keep the tip (drift alone) |
| relief-60 2 | `block:3kaedn70e53c4`; 42775, 79278 | equal | a tip cut 417 cm short, 4 m² |
| relief-60 7 | `block:aq7zm7wp0akg6`; 20298, 88325 | equal (0.4 m² of a face of 17 m²) | the served edge is empty, S9 keeps the whole face |
| relief-3000 3 | `block:at7cet4216jfg`; 63853, 18334 | equal | a tip cut 12.1 m short, 103 m² |
| relief-3000 3 | `block:3qp54p9x8gwtd`; 56625, −35134 | within 1 cm | S9's block is 546 m² smaller of 4 989 |
| relief-3000 7 | `block:aawjwdhc5ry3c`; −58043, 23472 | equal | a tip 103 cm longer |
| relief-3000 7 | `block:11hr3dawna7c5`; 17195, −62360 | equal (1.3 m²) | equal by this reading; the harness says 107 cm |
| relief-3000 16 | `block:ep458kwyzksx5`; −65336, −7388 | equal | S9's outline touches itself: 112 corners for 48, 52 m² apart |
| relief-3000 26 | `block:aym6t75cymd7h`; −53302, −5016 | equal | 5 cm short of it, spurs of 8 m beyond, 6 m² |
| relief-3000 26 | `block:93qwn9ck373ks`; 62630, −10205 | equal (3.9 m²) | 9 cm |
| relief-3000 coarse 49 | `block:d0a23das4bw2h`; 43007, −81236 | equal (0.3 m² of 23 m²) | the served edge is empty, S9 keeps the whole face |
| relief-3000 coarse 49 | `block:18cqj9tddym5p`; −32058, 49292 | equal | S9 holds 3.68 of the 4.37 ha of an uncut face |
| relief-3000 coarse 100 | `block:4kf434xjfbwrf`; −62092, −19899 | equal | a tip of 175 cm, 4 m² |
| relief-3000 coarse 100 | `block:dq5e600thx98t`; 4910, −55246 | equal | a tip of 209 cm of the court of 3.33 ha |"""
for k,v in (('{CENSUS}',census),('{S9TEXT}',s9)):
    assert s.count(k)==1; s=s.replace(k,v)
s=s.replace("675 names and more as\nruled → 697 (437 values, 260 types)","673 → 697 names (437 values, 260 types)").replace("`API.md` Appendix B, 675 names and more as","`API.md` Appendix B, 673 → 697 names,").replace("ruled → 697 (437 values, 260 types)","437 values and 260 types, as ruled")
open(f,'w').write(s)
