import sys,re
R='/home/user/maps-architecture/'; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
def at(q):
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(k)==1,(q,k); return k[0]
def state(q,s):
    i=at(q); l=L[i].rstrip(); assert l.endswith('|'); L[i]=l[:-1].rstrip()+' '+s+' |'
new=[
"| Q380 | CLASS 1: THE MARKET SQUARE STANDS PARTLY IN THE RIVER, and gates have no street to it. 4 of 160 river and hill cities have a corner of the square in the water (river CITY 38, 47; relief-60 23, 38); 7 of 520 towns have up to four gates from which no street leads to the square (those four, river 11, relief-60 `coarse` 23, 47) | the count before M0-c-03 S8 (child HI), 2026-12-26 | the square lies whole on dry ground, at least its own setback from a bank; every gate has a street to it, or the report says by name why not; none over the same 520 towns | M0-c-01 S21, first line | OPEN 2026-12-26 (J909) |",
"| Q381 | CLASS 2: A LATER MAIN ROAD ENDS IN THE WATER AT THE MAP'S EDGE where a dry node stands beside the wet one it is led to: river CITY 21 way:67 (29.3 m), relief-60 at the test size 11 way:6 (9 m). The same fault in the first streets is mended by M0-c-03 S8 LINE 5 | the trial of M0-c-03 S8 (child HI), 2026-12-26 | the search of growth/mainRoads.ts takes the dry node of the frame beside it | the next round on growth/mainRoads.ts after M0-c-04 S17 | OPEN 2026-12-26 (J909) |",
"| Q382 | CLASS 2 until counted closer: TWO FIRST MAIN STREETS RUN NEARER THAN THEIR SEPARATION for more than 25 m: 98 of 520 towns (relief-3000 38 of 40, river 20 of 100, flat 10 of 100); off the hill 54 of 60 such pairs lie within 100 m of the square, where two streets leave neighbouring corners (N-s11-7 of M0-c-01) | the count before M0-c-03 S8 (child HI), 2026-12-26 | counted at under 30 m and under 20 m for more than 25 m; two streets that leave neighbouring corners are one until they part, or part at once | M0-c-01 S21, with a loan from backbone/ if the cure lies there | OPEN 2026-12-26 (J909) |",
]
k=at('Q379')
for r in new: assert r.count(' | ')==5,(r[:8],r.count(' | '))
L[k+1:k+1]=new
state('Q341',"STATE 2026-12-26 (J909): M0-c-04 S16 is joined on the integration tree. Counted there on 103 cities: 70 later walls, 15 come near the older one, 13 share its line, two do not (river CITY 239, relief-60 CITY 1): over the bar of one in twenty, so M0-c-04 S23 is bound (child GY): one gate for both walls where the older gate's road runs between them; the land asked for a third time at half the amount.")
state('Q359',"STATE 2026-12-26 (J909): on the integration tree with S16; counted by the fault sheet (docs/validation/whole-towns-2026-12-26/).")
state('Q361',"STATE 2026-12-26 (J909): tried in M0-c-04 S17 (child HG, 168 towns): second walls' gates standing 876 of 897 before, 897 after; later roads left out 22 before, 1 after.")
state('Q369',"STATE 2026-12-26 (J909): tried on 168 towns: pairs of main roads within 45 m for over 150 m 87.5 km in 45 towns before, 8.7 km in 17 after; a road may end on a standing road. RULED: a fourth line for the last stage's forks; the ring-like roads round the steepest hills are accepted for eight gates of eight.")
for q in ('Q301','Q308','Q324','Q347','Q362'): state(q,"STATE 2026-12-26 (J909): tried on 1 280 towns by child HI, the round is bound and being built.")
for q in ('Q305','Q306','Q376'): state(q,"STATE 2026-12-26 (J909): M0-e-04 S9, child GX, on the integration tree: counted first, then tried, built and checked.")
for q in ('Q363','Q310','Q372'): state(q,"STATE 2026-12-26 (J909): M0-c-05 S11, a session of its own.")
for q in ('Q313','Q289'): state(q,"STATE 2026-12-26 (J909): M0-e-03 S6, a session of its own, on the integration tree.")
state('Q309',"STATE 2026-12-26 (J909): M0-c-01 S21 (it is the edge's side, siting/).")
for q in ('Q377','Q371','Q370','Q320','Q350'): state(q,"STATE 2026-12-26 (J909): M0-c-01 S21.")
for q in ('Q378','Q379','Q354','Q360','Q366','Q374'): state(q,"STATE 2026-12-26 (J909): M0-c-02 S20.")
OUT.append((p,'\n'.join(L)))
p=R+'docs/validation/walls-and-gates-2026-12-26/orders.md'
OUT.append((p,'''# Walls and gates after the chain: what M0-c-01 and M0-c-02 still owe, in two rounds side by side (J908 (8) (a), split by J909)

**Why two:** the owner's word of 2026-12-26 02:57Z sets no limit on sessions, and the files are apart. **The base of the count and the trial:** wip/j3-ahead @ 260b53dd8 (the integration tree with the sources of M0-c-04 S20 and M0-c-02 S18 laid ahead).
**The base of the build:** the integration tree wip/wall-joined-3 once S20 and S18 have landed there; its hash comes from the managing seat. What needs `growth/`, `districts/` or `backbone/` is told, not made, unless a loan is named.
**The form:** a count first, then the least cure for each fault that still stands, then the text, then the build. A fault that no longer shows on the base is closed with its count and gets no line. In each table the order is the order of worth.
**The tests:** the named towns of test/siting are being recorded anew in two other sessions (docs/validation/named-towns-2026-12-26/). A round writes its own tests in NEW files; a title of a standing file that the round moves is listed in its notes with the new value, not edited.

## Round A: M0-c-01 S21, the ground, the square, gates and roads (`packages/layout/src/siting/`, `test/siting/`)

| # | the fault | where seen | what closes it |
|---|---|---|---|
| 1 | THE MARKET SQUARE STANDS PARTLY IN THE RIVER; up to four gates of those towns have no street to it (Q380, CLASS 1) | river CITY 38, 47; relief-60 23, 38 (4 of 160); gates without a street also on river 11, relief-60 `coarse` 23, 47 (7 of 520) | the square lies whole on dry ground, its own setback from a bank; every gate has a street to it or a typed reason; none over the same towns. A town without the fault keeps every byte |
| 2 | A TOWN THAT A RIVER BOUNDS HAS NO ROAD OVER IT (Q377; with Q371) | 6 of 53 cities in their own place: river 127, 151, 208, relief-60 13, 16, 83; 4 of 123 where the centre stands near the river; 24 of 72 made sites with the river turned. Table and trials: docs/validation/walls-at-rivers-2026-12-25/after-s16/ on wip/child-river-walls | at most 1 in 20. `bridgeOf` reads six front nodes a deck (river 151); the bridge's own road may run along the quay to its deck (river 127, one deck of relief-60 16); a deck within reach of a LATER wall alone, or of the first alone, is asked for by the stage that reaches it (river 208, relief-60 13; the later stage's part is growth/'s: told). A town with no deck in reach is told in the report |
| 3 | TWO FIRST MAIN STREETS RUN NEARER THAN THEIR SEPARATION (Q382) | 98 of 520 towns; off the hill 54 of 60 pairs within 100 m of the square, where two streets leave neighbouring corners | counted at under 30 m and under 20 m for more than 25 m; one street until they part, or parted at once. Say whether the cure lies in siting's routes or in backbone/ (then its text goes to the managing seat) |
| 4 | A LAND GATE OR TWO TOO FEW (Q370) | relief-60 CITY 44 (5 of 7), 62 (4 of 5), river on 30 ha 93 (1 of 2) | a pick that falls is drawn again on the land side |
| 5 | A ROAD COMES BACK INTO THE STAGE (Q320, Q350) | small river frame 386, 670 | the road takes the bridge it already uses, or the first course that does not come back |
| 6 | A SIDE OF THE EDGE PASSES A CORNER OF WATER WITHIN 26 CM (Q309) | the made sites of N-s7c-1 | read on the base; the wall's own line now passes the water, so it may be gone |
| 7 | ONLY READ: Q315 (side streets of a small town), Q322, Q323 | the towns named in the rows | closed with its count, or a line if the cause is plain |

## Round B: M0-c-02 S20, the wall's own line (`packages/layout/src/enceinte/`, `test/enceinte/`)

| # | the fault | where seen | what closes it |
|---|---|---|---|
| 1 | A WALL THAT RUNS BESIDE A SMALL RIVER CROSSES IT BACK AND FORTH (Q378) | relief-60 `coarse` CITY 20: six crossings of its second wall, four of them within 700 m, the pieces between them a few metres deep | between two crossings that follow each other the wall takes a real piece of the far bank (7 ha and 100 m deep, J898) or stays on its own side; count over 200 cities of the river and hill grounds |
| 2 | THE COURSE FALLS BACK TO THE TRACE (Q379; with Q354's second place, N-s18-3, N-s20-1) | relief-60 CITY 1 with the edge M0-c-04 S16 asks for: a main road meets the wall at a hooked corner by the river; its gate stands on the road and on the line, and the road only touches the line there ('does not cross the line at its own gate'); small river 32 | every wall on its trace over the same 200 cities, with the reason; a gate whose road only touches the line is put where that road does cross it, and the line laid once more |
| 3 | A STRIP VERTEX 5 TO 8 CM BEYOND THE MAP'S FRAME REFUSES THE TOWN (Q366) | relief-60 25 at 45 m, river CITY 13 at 110 m, both with the centre moved | `layStrips` cuts at the frame before the vertex is asked |
| 4 | A LOOSE STRIP WHERE TWO ROADS SHARE A STRETCH (Q360) | relief-3000 CITY 4 (169 m), 3 (21 m) | one corridor over the union of the routes that share a road |
| 5 | A CENTIMETRE ON THE EDGE MOVES A WALL BY 14.6 M (Q374) | relief-60 CITY 38 | between two places level within a margin the one nearer the edge's own crossing |
| 6 | ONLY READ: Q326, Q358, N-s18c-6 (a line 12 m from the river) | the towns named in the rows | closed with its count, or a line if the cause is plain |

**What must not be said** stands in docs/validation/walls-at-rivers-2026-12-25/README.md, section 7.
'''))
p=R+'docs/PROGRESS.md'; P=open(p,encoding='utf-8').read().split('\n')
row=("| J909 | **THE OWNER SETS NO LIMIT ON SESSIONS: EVERYTHING THAT CAN RUN SIDE BY SIDE IS STARTED; THE INTEGRATION TREE IS `wip/wall-joined-3` @ bd8386643.** "
"**(1)** The owner's word (2026-12-26 02:57Z): as many child sessions as needed, and other accounts of theirs take over when this one's allowance is spent. So a round is no longer held back to stretch the allowance; the order of worth (J870) still decides what goes first where two want the same file; and every branch, table and hand-off must be enough for a seat that sees none of these sessions (docs/TAKEOVER.md). "
"**(2)** JOINED: M0-c-04 S16 as built (L-1214, 5be5f6010: a later wall takes the older one's line where they come near; later roads keep 45 m off a wall's foot), M0-e-04 S8's closing check with the four tests it asked for, and M0-e-02 S6 with build and check (L-1215, bd8386643). Beside it a tree AHEAD of the landings, wip/j3-ahead @ 260b53dd8: S20 (settled with S16; a fork of the last stage keeps off the wall's foot first) and M0-c-02 S18 from their builders' snapshots, for trials and counts; it never lands. "
"**(3)** THE COUNT OF SHARED WALLS on 103 cities: 70 later walls, 15 near the older one, 13 share its line, two do not. Over the bar, so M0-c-04 S23 is bound (child GY). Accepted from its trial: where the older gate's road runs between the walls that road gets ONE gate for both (river CITY 239); the land is asked a third time at half the amount and the nearest of three is taken, for every size of town. "
"**(4)** FIRST MAIN STREETS (child HI): counted on 520 towns. The market square partly in the river in 4 of 160 is class 1 (Q380) and goes first in the round on the ground; Q381, Q382 are new rows; a way of at most twice the straight line goes before a nearer end across the river. "
"**(5)** MAIN ROADS SIDE BY SIDE (child HG), 168 towns: 87.5 km in 45 towns before, 8.7 km in 17 with three rules (other ground up to one and a half times as dear; else the road ends on the standing one; no two later roads of a stage from one vertex); second walls' gates standing 876 of 897 before, 897 after. RULED: a fourth line for the last stage's forks if its trial loses no road; ring-like roads round the steepest hills are accepted; one sentence more in the design's section on later roads. "
"**(6)** STARTED OR RESUMED: M0-e-04 S9 (child GX); two batches that record the named towns of the first wall's step anew; M0-e-03 S6 (rivers); M0-c-05 S11 (side streets; RULED on N-s10c-2: the foot of a leg lies across the way crossed, else the step keeps its own line); M0-c-01 S21 and M0-c-02 S20 (walls and gates, one round split by files, count and trial on the tree ahead); the fault sheet with three lookers over 300 towns; the text of M0-a-05 S24; batch 3 of small edits (child GA); a run of the six near folders on bd8386643. "
"| The allowance no longer decides; places in containers (about 26) and files do. Two rounds on siting/ and enceinte/ can run side by side; one round of both could not have started before both files were free. "
"| Any of the new sessions may be stopped at any time; nothing on the integration tree waits for them. For (3) and (5): each ruling is one clause of its round. |")
k=max(i for i,l in enumerate(P) if l.startswith('| J908 |')); assert row.count(' | ')==P[k].rstrip().count(' | '),(row.count(' | '),P[k].rstrip().count(' | '))
P.insert(k+1,row); OUT.append((p,'\n'.join(P)))
print('dry ok',len(row))
if 'write' in sys.argv:
    for f,s in OUT: open(f,'w',encoding='utf-8').write(s)
    print('written')
