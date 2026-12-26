import sys
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
D='docs/validation/one-change-2026-12-26/design/README.md'
sub(D,"## 5. Doubts for the managing session\n","""## 5. Doubts for the managing session

**RULED (J913): every proposal below is taken as it stands**, with these words more. On 2: the bar is 8 s for S8 at CITY on the cloud machine (J827's switch); the 20 ms stay the aim and are called out of reach by today's design. On 5, 9, 23 and 24: child HU's round (M0-a-09 S23 with M0-a-08 S9) reads them, counts 23 and 24 on the towns of its census, and writes what it finds into its own sentences. On 8 and 16: with the sentences of M0-c-04 S23 and M0-c-01 S21, at their landing. On 28: with M0-b-03 S14's. On 25: a test when the working line is merged into the integration tree. On 3, 6, 7, 26, 27, 29, 31, 32: class 3, one pass on the last tree (the end-of-phase batch). On 30: the better names of names.md section 3 (`laterBank`, `clearOf`, `betweenWalls`, `sharedWall`, `crossingWidth`, `nearestEnd`) are put in by one script on the last tree, when no round writes in those files any more; the names that leave the index of packages/layout and the testkit's four are accepted. On 10, 11, 12, 13, 15, 20, 22: M1.
""")
O='docs/validation/m0-remaining-2026-12-22/one-change.md'
sub(O,"## 3. The design's sentences\n","""## 3. The design's sentences

**SINCE 2026-12-26 THEY STAND AS LISTS OF REPLACEMENTS: `docs/validation/one-change-2026-12-26/design/`** (fragments.json 170 for the design, fragments-m0.json 76 for M0.md, M0-work.json and API.md; README.md says what each part changes, how to apply them, which sentences wait for which later round, and what was ruled; names.md the names). Written and read by a second reader against the tree with every piece built by then (5c2905ac4 and M0-c-03 S8). Everything the next paragraph names is in them; it stays as the list of sources.
""")
sub(O,"## 4. Names\n","## 4. Names\n\nThe full list with a proposal for each: `docs/validation/one-change-2026-12-26/design/names.md`; six better names go in by one script on the last tree (J913).\n")
M='docs/validation/m0-remaining-2026-12-22/README.md'
t=rd(M); a="- **The end-of-phase batch**: "; assert t.count(a)==1
OUT[M]=t.replace(a,a+"(J913) the class 3 leftovers of the design's text (doubts 3, 6, 7, 26, 27, 29, 31, 32 of docs/validation/one-change-2026-12-26/design/README.md) and the six better names; ")
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J913 | **THE DESIGN'S TEXT FOR THE ONE CHANGE STANDS AS LISTS; THE INTEGRATION TREE IS `wip/wall-joined-3` @ HASH (L-1218); THE CAUSE OF THE ROADS ALONG THE MAP'S EDGE IS FOUND.** "
"**(1)** 246 replacements in the design, M0.md, M0-work.json and API.md bring the text in step with everything built so far (docs/validation/one-change-2026-12-26/design/): four writers, four second readers who held every clause against the source, one who joined the parts; tried on a copy, all apply; 32 doubts, every proposal taken (its README, section 5); what later rounds change is listed by round. They are laid when the one change lands, never before. "
"**(2)** Joined: M0-c-03 S8 as built (two main streets that meet within a cell part cleanly: 8 of 1 280 towns move, none refused), the closing check of M0-c-04 S15 (PASS) with the one test it asked for, the first batch of renewed sample towns (46 titles), and the choices row for the drawn walls (C-1320), owed since the switch. The backbone's, the first wall's, S5's and the pipeline's tests at 10 runs: no new red. "
"**(3)** The same tree with both rounds of the block cutter's switch laid on it (`wip/whole-ahead-2` @ e380add04c22faf055f1b9587d6e5e591341050a, never lands) builds. Its cutter's, ladders', region engine's and export tests, 73 files and 686 tests at 10 runs: 16 red, 15 of them titles on sample towns that the drawn walls moved, all on the known lists, and one that needs more than ten draws and passes at its own strength. "
"**(4)** Q392, main roads along the map's edge: the cut at the edge is the cause, not the destination, the search or the smoothing (child HV): 103 runs on 77 towns before, none after, no road, gate or map lost. The half that lies in backbone/stage.ts is a small round of its own, M0-c-03 S12, built now; the half in growth/mainRoads.ts stays in M0-c-04 S8. "
"**(5)** Q397, main roads at gates, bridges and the square: child HW's first prototype leaves one zigzag gate and one bent bridge on nine sample towns; a hundred towns are being counted. "
"**(6)** M0-c-01 S21 is bound (child HO, 1cd2dba73, five lines, builds): the square stands whole on dry ground, 25 m from an ordinary river and 38 m from one 100 m wide or wider; a street that would be given up at a bridge is laid again; a town bounded by a river looks a second time for its bridge; a deck no road can reach is made reachable where the town needs it; a gate that would be dropped is drawn again. Over 499 towns: squares in the water 11 to 0, gates without a main street 16 to 2, bounded cities without a road over the river 8 of 67 to 0, cities short of a gate 27 of 325 to 2; 76 towns move, each had a fault. The gates very steep ground gains stay, though more of their streets run close together there (Q382, to the steep-ground round). Making every deck reachable at once (Q406) is counted now and ruled then, since the one change is the last time towns may move for nothing. "
"| the text and the tree must land together, and a list that applies by script can be tried every hour; the edge's half in stage.ts waits for nothing | (1) any replacement can be taken out of its list; (4) S12 can be laid back into S8; (6) 38 m from every river, at the price of river CITY 47's west half |")
i=max(j for j,l in enumerate(L) if l.startswith('| J912 ')); assert row.count(' | ')==L[i].count(' | '),(row.count(' | '),L[i].count(' | '))
H=sys.argv[1]; L.insert(i+1,row.replace('HASH',H)); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1; l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J913): '+s+' |'
state('Q392',"cause found: the cut at the map's edge (`toEdge` in backbone/stage.ts, `atEdge` in growth/mainRoads.ts) cuts a road only at an outermost lattice point; in the trial 103 runs on 77 towns before, none after. M0-c-03 S12 (stage.ts) and M0-c-04 S8 (mainRoads.ts), child HV.")
state('Q375',"the half about a far bank no road takes is closed (0 cells on river 203 with 400 ha, 600 before); the other half stays with M0-c-04 S8.")
state('Q394',"(b) closed on today's tree; (a) with M0-c-04 S8.")
for k in ('Q301','Q308','Q324','Q347','Q362'): state(k,"M0-c-03 S8 as built stands on the integration tree (L-1218); its closing check runs.")
def new(k,row):
    assert row.count(' | ')==5,(k,row.count(' | ')); assert not any(l.startswith('| %s |'%k) for l in q)
    i=max(j for j,l in enumerate(q) if l.startswith('| Q')); q.insert(i+1,row)
new('Q406',"| Q406 | CLASS 2, but now or after the one change never for nothing: ONE BRIDGE PLACE IN FIVE CAN BE USED BY NO ROAD: 570 of 2 798 decks of 437 towns have no way over them on the lattice, since an edge crosses water only within 30 degrees of a deck's line. M0-c-01 S21 makes the one deck reachable that a bounded town needs | child HO's trial, 2026-12-26 | first the count: every deck made reachable when the lattice is built, 200 river cities, roads shorter or longer by 200 m, towns refused; then a second leg of M0-c-01 S21 or closed with the figure | child HO | OPEN 2026-12-26 (J913) |")
new('Q407',"| Q407 | CLASS 2: THE FIRST WALL'S COURSE SLIDES EACH GATE BY ITSELF: two gates can end close together (relief-3000 CITY 34: 44 m where siting set 115; under 100 m 2 of 40 relief-3000 cities, 8 of 102 small towns, none of 285 cities elsewhere), and it can cut off the corner a main street came through, so a gate loses its street while S4 calls it served (relief-3000 34, small frame 64) | child HO's count of 499 towns, 2026-12-26 | two gates end no nearer than 60 m, or than siting set them if that is less; a course that cuts a street siting joined to its gate is not taken there; counted on 280 towns and the small frame | M0-c-02 S20 (child HP), else its next round | OPEN 2026-12-26 (J913) |")
for k in ('Q380','Q377','Q371','Q370','Q320','Q350'): state(k,'M0-c-01 S21 is bound (wip/child-c01s21 @ 1cd2dba73, five lines) and builds.')
state('Q385',"this row's 110 m are the river's WIDTH, not the centre's distance: 3 of 44 towns with such a river were refused, none with M0-c-01 S21.")
state('Q382',"off the mountains 4 of 387 cities have two main streets nearer than 30 m; relief-3000 25 of 40, 28 with M0-c-01 S21 through the gates it gains. The cure lies in backbone/; it goes with the steep ground, M0-c-01 S25.")
state('Q375',"a named town more: `coarse` CITY 23 after M0-c-01 S21: its second wall takes 57 ha of the far bank without a street or a gate.")
state('Q366',"one more town: relief-60 CITY 44, a strip vertex 9 cm beyond the frame (enceinte/strips.ts:675).")
state('Q293',"the choices row for the drawn walls stands (C-1320, integration tree).")
OUT[Q]='\n'.join(q)
if 'write' in sys.argv:
    for p,t in OUT.items(): open(R+p,'w',encoding='utf-8').write(t)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(t) for p,t in OUT.items()})
