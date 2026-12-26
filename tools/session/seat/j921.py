import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
now=sys.argv[1]
OUT['docs/TAKEOVER.md']=re.sub(r'\*\*State of this file: 2026-12-26 \d\d:\d\dZ\.\*\*','**State of this file: 2026-12-26 %sZ.**'%now,rd('docs/TAKEOVER.md'))
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J921 | **M0-c-05 S11 AND THE SECOND BATCH OF NAMED TOWNS STAND ON THE INTEGRATION TREE (L-1221); THE WORKING LINE'S MERGE INTO IT IS TRIED AND GOOD; WALLS CROSS RIVERS BY THE SHORT WAY (M0-c-02 S18 PASS); M0-c-02 S20 BUILDS; THE LONGEST BLOCKS ARE RULED AND BUILD; 192 SMALL AND VERY LARGE TOWNS ALL GET A MAP.** "
"**L-1221** (`wip/wall-joined-3` @ 1996cd71225c5f1bf432e5776f2ead7b427fdaa9): 1 152 tests of five folders at 10 runs, 31 red (docs/validation/ribbon-switch-2026-12-25/reds-j3h.txt); of seven that the older lists do not hold three are older than the join (collinear-chain, Q412: seed 2191303060 with the two known ones), four hold a town that moved. "
"**THE MERGE** of the working line (97a4f17b1) into the integration tree (74d1cbdc4), nine files settled by tools/session/seat/wlmerge.py: twelve towns S1 to S5 equal field by field; the kernel's, the layout's, the testkit's and the scan's folders, 311 files, 6 142 tests at 10 runs: 45 red, all known, one of them (loadSubdivision.fuzz, 'random planned faces …') red on the working line itself at 10 runs and this seed: too few draws for its own share. It is done for good once M0-a-05 S22 has landed. "
"**M0-b-03 S14** (child HT, forty cities, S8 replayed on the same input): blocks over 7 000 m2 hold 5.51 → 3.26 % of the block land, towns above 5 % 26 → 0, rows and loose groups 17.05 → 0 %; blocks longer than 160 m 876 → 125, those no lawful cut divides; pieces left whole 0.79 → 0.09 %; land that no block holds 9.63 → 1.52 ha, blocks without land 47 → 0; no lane count falls. RULED: S8's time is held at the middle town (+3.9 %; the worst +10.1 % is told), 8 s at CITY stay the bar; the court rung's own face is lent to the round (testkit ladders/fixtures.ts); `cut.json` stays at version 2; at a wall a cross lane ends at the quarter's edge; no lower floor for thin strips. Its line C is no cutter's: 36 of 42 blocks without a street are the only face of a crescent outside the wall's strip (Q389). It builds on ec282daf6. "
"**M0-c-04 S17** (child HG) is written, its five folders run: 168 towns, gates 863 → 887, roads left out 27 → 1, main roads within 45 m of another 70.4 → 5.6 km. RULED: river 21's fork stays (its bound is on the lattice's cost); a pocket of land that a joined road shuts off from the frame (relief-3000 19, relief-60 `coarse` 20) goes to M0-c-04 S8 as a count; it lands on the five folders, the long runs stand beside its check. "
"**M0-e-04 S10** (child GX): a scrap under 1 000 m2 goes to its neighbour with the least excess; five towns have one that no neighbour within the bound may take (relief-3000 20, 25, 6 twice, relief-60 36 outside the wall); recorded as `scrap`, no new word in the contract; the count of the 583 towns is its census after the landing. "
"**FASTER WITH THE SAME MAP:** rows 1, 2 and 5 of batch s5-speed-2 (the wall's distances, its strips, the clipping of corridors) go to child HP as M0-c-02 S22, a second leg after S20, one check over both, for every later count of towns runs a third faster with them; rows 3 and 4 (growth/) go behind M0-c-04 S8. "
"**M0-c-02 S18 HAS PASSED** (child HD, 299 towns, 504 walls laid again by the checker: crossings over one and a half times the river 16 → 0, over 60 m 14 → 5, corners over 60 degrees 53 → 49, gates left at their old place 14 → 12; the same 20 walls move; none refused; joined with L-1222): walls cross a river by the short way. Two missing tests go to S20; its N-174 (the choice between a course's two layings counts reasons alone; five made squares, no town of 299) is Q414. "
"**M0-c-02 S20 IS BOUND AND BUILDS** (child HP, 07:21Z, eight lines with S18's two missing tests, base eb6b5101b): 342 towns, all with a map, two of them refused before (Q386, relief-60 44 of Q366); walls that cross a river back and forth 1 → 0, walls left on their plain trace 21 → 1, unexplained straight strip sides over 60 m 5 → 0, walls that jump by more than 5 m for a centimetre on the edge 23 → 3 of 280, streets cut off from their gate 4 towns → 0. RULED: where no laying cures the last fault the course stays and is told by name (`held`: 'near', 'cut'), never a town without a map; a piece of far bank of a tenth of the wall's land may stay under 7 ha (our own number, for small frames); a wall may stand up to 25 cm nearer to a bank. S21 (child HO) is joined only with an S20 that holds LINE 7: on relief-3000 34 two gates fall on one point without it. "
"**SIZES:** 192 towns S1 to S6 on wip/whole-ahead-4 (flat, river, 60 m and 3 000 m relief, four seeds each, rings drawn), frames of 100 to 6 400 ha with 8 to 900 ha walled: SWEEPRESULT. Q355 (river CITY 84) and Q393 (flat CITY 8 on 240 ha) have a map there. "
"| the sources of the round and the batch joined without a conflict; a sweep of sizes costs minutes and shows what the next phase's small towns would meet | the join and the merge are read against the same lists; HQ's 300 towns follow |")
i=max(j for j,l in enumerate(L) if l.startswith('| J920 '))
row=row.replace('SWEEPRESULT',sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='write' else 'RESULT TO COME'); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1,(k,len(n)); l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J921): '+s+' |'
state('Q355','CLOSED on the trees since M0-c-04 S14: river CITY 84 is laid whole S1 to S8 on wip/whole-ahead-4 (walls with 5 and 7 gates).')
state('Q393','CLOSED: that exact frame has a map on the integration tree and on wip/whole-ahead-4 (2 walls, 13 gates), and so have flat 1 to 12 on it.')
state('Q365','CLOSED: M0-c-02 S18 passed its closing check (16 long crossings before, none after, on 299 towns).')
state('Q333','CLOSED with M0-c-02 S18, passed.')
state('Q337','CLOSED with M0-c-02 S18, passed.')
state('Q358','CLOSED: 35 degrees at most on the integration tree, no line needed (child HP).')
state('Q326','gone on relief-3000 56; the same touch stands at 22 places on 17 of the 40 towns on the 3 000 m hills (child HP): to M0-c-04 S8.')
state('Q366','LINE 4 of M0-c-02 S20: relief-60 44 has its map; the centres of the two named towns stand in no note.')
state('Q386','a line of M0-c-02 S20: seed 4008 has its map.')
state('Q407','LINE 7 of M0-c-02 S20: streets cut off from their gate in 4 of 342 towns before, none after.')
state('Q412','a third seed, 2191303060, is red on the integration tree without the join L-1221 too.')
state('Q356','row 5 with rows 1 and 2 of the batch goes to M0-c-02 S22 (child HP), a second leg after S20.')
state('Q390','M0-b-03 S14 tried on forty cities and ruled: 5.51 to 3.26 %, no town above 5 %; it builds (child HT).')
state('Q389','36 blocks without a street on 30 of forty towns are the only face of a crescent outside the wall\'s strip (child HT); counted again on the tree with M0-c-04 S23 and M0-e-04 S9.')
rowq=("| Q414 | CLASS 2, no town: THE CHOICE BETWEEN A WALL COURSE'S TWO LAYINGS COUNTS REASONS ALONE (`layOn` in enceinte/course.ts, `held.length`): on five of 900 made squares it keeps a laying with a gate left at its old place, or a turn of 159 to 175 degrees, over one without; none of 299 towns shows it, and every gate left is told | N-174 of M0-c-02's notes, the closing check of S18, 2026-12-26 | gates left are read first, then the sum of the turns beyond 60 degrees, then the count of reasons; the five squares pinned; counted on 300 towns, since a cure moves walls | M0-c-02's next round after S22, or its hardening in M1 | OPEN 2026-12-26 (J921) |")
assert rowq.count(' | ')==5; n=[i for i,l in enumerate(q) if l.startswith('| Q413 |')][0]; q.insert(n+1,rowq)
OUT[Q]='\n'.join(q)
T='docs/TAKEOVER.md'
sub(T,"Head: 74d1cbdc4 (06:35Z, L-1219: M0-e-03 S6 and the closing checks of M0-c-04 S16 and S20 over 7e56dc1b9), with the first batch of renewed sample towns.","Head: 5e2ff1b74 (07:22Z, L-1222: the closing check of M0-c-02 S18, over 1996cd712 = L-1221: M0-c-05 S11 as built and the second batch of renewed sample towns).")
sub(T,"(next row L-1221; free: L-1221 to L-1229, L-1234, L-1235; L-1220 is another's;","(next row L-1223; free: L-1223 to L-1229, L-1234, L-1235; L-1220 is another's;")
sub(T,"the closing checks of M0-c-02 S18, M0-c-03 S8 and M0-e-03 S6;","the closing checks of M0-c-03 S8 and M0-e-03 S6;"); sub(T,"M0-c-05 S11 + S12, M0-e-03 S9","M0-c-05 S12, M0-e-03 S9"); sub(T,"M0-c-01 S25, the second batch of named towns; the working line once M0-a-05 S22 stands on it;","M0-c-01 S25; the working line once M0-a-05 S22 stands on it (tried 07:07Z: twelve towns equal, 6 142 tests, 45 red, all known);")
sub(T,"then batch s5-speed-2 (`docs/validation/s5-s4-speed-2026-12-22/batch-5.md`, five rows that make S4 and S5 faster with the same map).","then batch s5-speed-2 (`docs/validation/s5-s4-speed-2026-12-22/batch-5.md`: rows 1, 2 and 5 are M0-c-02 S22 with child HP, after S20; rows 3 and 4 go behind M0-c-04 S8).")
H='tools/session/seat/HANDBOOK.md'; sub(H,"M0-c-02: 1 to 10, 16 to 18 (19), 20 (21); 11, 12 never used.","M0-c-02: 1 to 10, 16 to 18 (19), 20 (21), 22 (23; child HP, the speed rows after S20); 11, 12 never used.")
C='tools/session/roundcount.py'; sub(C,"'named towns 2': 'recorded towns', ",""); sub(C,"'M0-c-05 S11': 'side streets', ",""); sub(C,"'s5-speed-2': 'five rows of speed'","'M0-c-02 S22': 'three rows of speed', 's5-speed-2': 'two rows of speed'")
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HP': e['round']="M0-c-02 S20 bound 07:21Z (eight lines), builds on eb6b5101b; then S22, the speed rows 1, 2, 5 with the same map; one check over both"
    if e['letter']=='HD': e['state']='done'; e['round']='M0-c-02 S18: PASS (1bad5f038), joined with L-1222'
    if e['letter']=='HT': e['round']='M0-b-03 S14 bound 07:17Z (four lines; forty cities 5.51 to 3.26 %), builds on ec282daf6; land on 10 runs, the long runs beside the check'
    if e['letter']=='HG': e['round']='M0-c-04 S17 written (e746ee673), its five folders at 10 run; the hash at the landing, then its check'
    if e['letter']=='GX': e['round']='M0-e-04 S9 in its long runs; S10 bound (two lines), builds after it; one check over both'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if sys.argv[-1]=='write':
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()})
