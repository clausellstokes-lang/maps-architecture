"""J898: the integration tree J3, the river city without a map, the wall step's lost time, gate main8, the gate route's two faults (python3 j898.py [write])"""
import json,sys
R='/home/user/maps-architecture/'; OUT=[]; CUR={}
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:110]); return t.replace(a,b)
rd=lambda p:open(R+p,encoding='utf-8').read()
G=json.load(open('/home/user/maps-scratch/s22l5/ledger.json',encoding='utf-8'))   # the texts on Q346, written after the second reader's verdict
# ---------------------------------------------------------------- the ruling
row=("| J898 | **THE INTEGRATION TREE STANDS AND DRAWS FORTY TOWNS; A WALL CROSSES A RIVER ONLY WHERE IT TAKES A REAL PIECE OF THE FAR BANK; THE LATER WALL LOSES TWO THIRDS OF ITS TIME; GATE main8 IS READ; THE GATE ROUTE GETS A REPAIR (vetoable).** "
"**(1) J3, THE INTEGRATION TREE: `wip/wall-joined-3` @ 05232057d** = J2 (ccc53f284) + M0-a-08 S7 and S8 (child GQ, PASS) + M0-c-02 S16 and S17 (child GU, PASS; its check confirms the gate-corner line, the condition J893 set). install, build, lint 0, landed:verify ok (570 records), scan 0 unreviewed. Forty towns laid on it to S5 (flat, river, hills; relief-60 and relief-3000, both water forms): none refused. Side streets leave the town on two of them, flat 86 (86 km) and flat 31 (285 m), the two known from J2 (Q345); child GZ's round closes both. The children go on building on J2; J3 takes each piece as it passes. **J2's known red tests are listed** (`wip/wall-joined-2-reds` @ bcf59c569, docs/validation/ribbon-switch-2026-12-25/reds-j2-final.txt: six folders of layout at 10 runs, 178 of 1 633). "
"**(2) A WALL CROSSES A RIVER ONLY WHERE IT TAKES A REAL PIECE OF THE FAR BANK (adds to J896).** River CITY 84 was the one town of 230 without a map: its second wall's edge ran for some 250 m IN a river 29 m wide. Ruled: a river under the town's own limit that a stage's edge reaches bounds that stage all the same where the stage would hold less than 7 ha beyond it, or a piece that is nowhere 100 m deep; the stage then keeps to its own bank and the river lies before the wall as its ditch. Child GY's four changes to J896 and J897 stand as written: a river bounds a stage only where the last wall reaches it; no land gate within 100 m of the river front (`gateLaw.apartM`); a finger of the edge too narrow for two sides is cut at its neck; a shared stretch keeps the older wall's water gate over a small river. The share of towns whose old wall stands farther back comes out as 31 % on M0's own towns (17 of 54 two-walled towns at a bounding river, of 600); it hangs on where the town's centre stands, which M1 decides. "
"**(3) THE LATER WALL LOST TWO THIRDS OF ITS TIME ON NOTHING (Q356).** S5 was expected to fall with the exact union of M0-a-08 S7; measured J3 against J2 it does not (three towns: 23.3 s for 22.3, 19.0 for 19.8, 17.3 for 17.7, under load), and that expectation is withdrawn. The profile shows why: `piecesOf` in enceinte/strips.ts clips every way's corridor against all the others, side by side, 6.1 of the 9.2 s of the wall step. With a box round every 16 sides the far pairs are passed over; fifteen towns come out the same to the last record, the wall steps together 92 → 35 s and S5 149 → 100 s. It is row 5 of the batch session/s5-speed-2 (docs/validation/s5-s4-speed-2026-12-22/batch-5.md, clip-pairs.diff), laid on the group's last tree. "
"**(4) GATE main8 ON 2f2502071 IS COMPLETE AND READ** (plat/docs/build/checks/session-gates.md): declared reds, Q332 and Q346, nothing else. The design branch and main stay at f5194b3e until Q346's repair has landed; gate main9 then runs over everything since. "
+G['row']+" "
"**(6) M0-c-05 S9 IS READ ONCE MORE, BOUND AND LAUNCHED (child GZ, wip/child-c05s9):** the reader found no line wrong; LINE 2 alone closes both leaking towns; twelve edits folded, three pins moved to towns that still have their state on J2; ruled: the loan's one test in bench/test/fusion/derive.test.ts takes seed 2 for seed 1. "
"**(7) M0-c-04 S15 IS ONE ORDER OF FIVE LINES (child FR, docs/validation/spec-river-towns-2026-12-23/P/):** the gates' weights, the cap on a suburb's reach (600 to 1 200 m), the rows along the wall, the loose groups with two depths a side, the bridge's road among the first two that share the land. The groups' numbers are our own choice and the order says so: history gives single examples, no usual size, number or distance. "
"**(8) SMALLER RULINGS:** seven of M0-a-08 S7's thirteen declared reds lie outside the words of its LINE 1 (h) (N-s7c-4): the same declared shift, recorded anew by this seat on the group's last tree; a seat of M0-c-02 S16 opened a scratch helper of this seat and used two reading git commands (N-127): no consequence, nothing of it is in the source; the notes N-s8-1, N-s7c-3, N-125 (b), N-126 are class 3 | "
"the trials, profiles and checks named in each point | any of (2), (3), (5), (7) by itself: another least piece on the far bank, the batch without row 5, another repair of the route, another order outside the wall |")
p='docs/PROGRESS.md'; L=rd(p).split('\n'); assert not any(l.startswith('| J898 |') for l in L)
k=max(i for i,l in enumerate(L) if l.startswith('| J897 |')); assert L[k].rstrip().count(' | ')==row.count(' | '),(L[k].rstrip().count(' | '),row.count(' | ')); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
# ---------------------------------------------------------------- the queue
p='docs/M0-FIX-QUEUE.md'; L=rd(p).split('\n'); k=max(i for i,l in enumerate(L) if l.startswith('| Q352 | ')); n=L[k].rstrip().count(' | ')
Q=[
"| Q353 | THE TILED RINGS REFUSE A LAWFUL DRAW WHERE THEIR JOINT ROUNDING LEAVES A HOLE. CLASS 2 (43 of 60 009 drawn cases, slivers of 0.5 to 18.5 cm², 39 of them on rings of 12 cm; no town known): `tileRings` answers `overlap` although no two rings overlap | the builder's note N-s7c-2 of M0-a-08 S7, 2026-12-25 | the sliver is taken in by its neighbour, or the refusal names a hole and not an overlap | M0-a-08 S9, after the one change | OPEN |",
"| Q354 | THREE SMALL FAULTS THE NEW GATES LEAVE. CLASS 2 (three single places of 327 towns): a gate put anew beside a gate left at its old place stands on a corner (N-122); one made square loses its course with 'touches itself' (N-123); relief-60 CITY `coarse` 114, gate 3: 'missed' (N-124) | the builder's notes of M0-c-02 S16, 2026-12-25 | each of the three keeps its gate on a straight stretch and its course | M0-c-02's next round after the group, with Q333, Q334, Q337 | OPEN |",
"| Q355 | A TOWN GETS NO MAP BECAUSE ITS SECOND WALL RUNS IN THE RIVER. CLASS 1 (river CITY 84, one of 230 towns laid on J2): the second stage's edge follows a river 29 m wide for some 250 m, inside its banks, and cuts through a bend beside a gate; the wall's course answers 'a street in a crossing', the plain trace touches itself in both its forms | child FR, traced by this seat, 2026-12-25 | J898 (2): a wall crosses a river only where it takes a real piece of the far bank (7 ha, 100 m deep somewhere); else the river bounds the stage | child GY: M0-c-01 S18, or the first line of M0-c-04 S14 | OPEN |",
"| Q356 | THE LATER WALL'S STRIPS TAKE TWO THIRDS OF ITS TIME FOR NOTHING. CLASS 1 (every town with two walls; 6.1 of the 9.2 s of the wall step on river CITY 3, under load): every way's corridor is clipped against every side of all the others | this seat's profile on J3, 2026-12-25 | a box round every 16 sides passes the far pairs over; tried on fifteen towns, the same map, wall steps 92 → 35 s together | row 5 of batch session/s5-speed-2, on the group's last tree | OPEN, tried |",
]+G['queue']
for q in Q:
    assert q.count(' | ')==n,(q[:8],q.count(' | '),n)
    assert not any(l.startswith(q[:7]) for l in L)
def state(num,txt):
    i=[j for j,l in enumerate(L) if l.startswith(f'| Q{num} | ')]; assert len(i)==1,num
    l=L[i[0]].rstrip(); assert l.endswith(' |'); L[i[0]]=l[:-2]+' '+txt+' |'
state(211,"STATE 2026-12-25 (J898): the test speaks of a refusal that M0-a-05 S18 cured; M0-a-08 S7, which takes the scratch overlay out, has put it anew and it is green on J3.")
state(325,"STATE 2026-12-25 (J898): M0-c-02 S16 with S17 PASSED (child GU, db21deccb) and stands on J3; its LINE 3 is confirmed on 327 unnamed towns, 2 169 gates, all on their course.")
state(339,"STATE 2026-12-25 (J898): four changes of child GY and the rule for a small river ruled (J898 (2)).")
state(341,"STATE 2026-12-25 (J898): tried on 55 river towns: 20 of 22 two-walled towns at a bounding river share a line or have town between; a second reader builds the order's text.")
state(342,"STATE 2026-12-25 (J898): the order's text is final but for one more reading (two depths a side); second picture sent 19:37Z.")
state(345,"STATE 2026-12-25 (J898): on J2 the towns are flat 86 (86 km) and flat 31 (285 m); M0-c-05 S9 is bound and built by child GZ; its LINE 2 alone closes both.")
state(346,G['state346'])
state(349,"STATE 2026-12-25 (J898): LINE 7 of M0-c-01 S18.")
state(352,"STATE 2026-12-25 (J898): LINE 3 of M0-c-04 S14.")
k=max(i for i,l in enumerate(L) if l.startswith('| Q352 | ')); L[k+1:k+1]=Q; OUT.append((p,'\n'.join(L)))
# ---------------------------------------------------------------- the gate's record
p='plat/docs/build/checks/session-gates.md'; t=rd(p); a="## Small gates run beside the managing session"
sec=("## main8 @ 2f250207: landings 130 to 133 (M0-a-07 S4, M0-a-06 S14, M0-c-03 S6, M0-a-05 S18) with session/wall-cells-1, session/gate-weights-1, session/a05s18-seam-1 and -2, on top of main7 (2026-12-25, three parts)\n\n"
"| step | part 1 (near -1969586716, related 1798223865) | part 2 (seed 1798215468) | part 3 (seed 1798215476) |\n|---|---|---|---|\n"
"| install, build | 0, 0 | 0, 0 | 0, 0 |\n"
"| lint, scan, verify | 0; 120 hits, 120 allowed; 556 records, 2 378 paths | in part 1 | in part 1 |\n"
"| NEAR | 215 files, 4 061 of 4 069 passed, 7 red: Q152 (closing twice, dryrun, hardening-s15, restage twice), Q332 (the ladder's main run at seed 20261112) | in part 1 | in part 1 |\n"
"| RELATED | 193 files, 3 169 of 3 170 passed, 1 red: Q211's old case, a refusal that M0-a-05 S18 cured | 193 files, 2 466 of 2 482 passed, 8 red: the canary, Q152 (dryrun, hardening-s15, restage twice), the two trims of Q296, Q346 | 192 files, 3 600 of 3 609 passed, 2 red: Q152 (closing twice) |\n"
"| SCANS | 7 files, 69 of 72 passed, 3 red: J176 (calibrate) | 7 files, 65 passed | 6 files, 34 of 36 passed, 2 red: J176 (host) |\n"
"| FULL-ONLY | s3-fwall-60-default 32/32, s3-fwall-3000-coarse 4/4, s5-commits 15/15 | s3-fwall-60-coarse 32/32, s3-degenerate-3000-default 25/25, s5-later-rungs 8/8 | s3-fwall-3000-default 4/4, s3-degenerate-3000-coarse 25/25, representation 2/2 |\n\n"
"**Read: declared reds, and two that came with M0-a-05 S18.** Q332: a chain that is taken back leaves its writes in the batch's index log (a false alarm of one drawn network). Q346: the gate route may end a chain beside the vertex it was asked on, and an area comes out wrong in one drawn case of 1 000. Both go to M0-a-05 S22. The tree is not taken into the main line before that repair has landed; the next gate runs over both.\n\n")
assert t.count(a)==1; OUT.append((p,t.replace(a,sec+a)))
# ---------------------------------------------------------------- the hand-off
p='docs/HANDOFF.md'; L=rd(p).split('\n'); L[2]=one(one(L[2],'2026-12-25 18:50Z',G['stamp']),'(J897)','(J898)')
i=[k for k,l in enumerate(L) if l.startswith("**THE OWNER'S WORDS OF 2026-12-25 ~17:19Z TO ~17:36Z")]; assert len(i)==1
L[i[0]]=L[i[0]].rstrip()+" SINCE THEN (J898): a second picture of the loose groups went out at 19:37Z (bent lanes, two depths a side); the rule for a small river (a wall crosses only where it takes a real piece of the far bank, 7 ha and 100 m deep somewhere) stands beside J896."
i=[k for k,l in enumerate(L) if l.startswith('**The order of work (J870')]; assert len(i)==1
t=L[i[0]]; a=t.index('THE STATE AT J897, and what comes next'); L[i[0]]=t[:a]+G['order']
OUT.append((p,'\n'.join(L)))
# ---------------------------------------------------------------- weights
p='docs/validation/m0-remaining-2026-12-22/weights-2026-12-23.md'; t=rd(p)
b="| Q346 | an area comes out wrong on points 1 cm apart (class follows the trace) | this seat, then M0-a-05 S22 |\n"
t=one(t,b,G['weight346']+"| Q355 | river CITY 84 gets no map: its second wall runs in the river | child GY (M0-c-01 S18 or M0-c-04 S14) |\n| Q356 | the later wall's strips take two thirds of its time for nothing | row 5 of batch session/s5-speed-2, on the group's last tree |\n")
b="| Q348 | a planner's record with a row set that is no single chain | M0-a-07 S6 |\n"
t=one(t,b,b+"| Q353 | the tiled rings refuse where their joint rounding leaves a hole | M0-a-08 S9 after the one change |\n| Q354 | three small faults the new gates leave | M0-c-02's next round after the group |\n"+G.get('weights2',''))
OUT.append((p,t))
if len(sys.argv)>1 and sys.argv[1]=='write':
    for p,s in OUT: open(R+p,'w',encoding='utf-8').write(s)
    print('written',len(OUT))
else: print('dry: all texts found',len(row),len(OUT),'queue rows',len(Q))
