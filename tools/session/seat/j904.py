import sys,json,re
R='/home/user/maps-architecture/'; OUT=[]; J3='483935329'
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
def state(q,s):
    global L
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(k)==1,q
    l=L[k[0]].rstrip(); assert l.endswith('|'); L[k[0]]=l[:-1].rstrip()+' '+s+' |'
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J904 | **THE STREET LEAK IS CURED AND CHECKED (M0-c-05 S9, child GZ, PASS IN ITS FIRST ROUND) AND STANDS ON THE INTEGRATION TREE (`wip/wall-joined-3` @ "+J3+"); THE BLOCK CUTTER'S NEW NUMBERS PASSED (M0-s-02 S2, child GP); A LAST STREET ROUND IS BOUND (M0-c-05 S10).** "
"**(1)** S9: 128 town runs a side: streets outside the last stage 86.6 km before, none now; unmarked ends 39 before, none now; no run refused on either side; 66 of 66 and 52 of 52 mutants die. Accepted: the kernel refuses a street's last short step 15 times before and 17 now on the 44 registered runs, in two towns drawn anew (N-s9c-3: no refusal of a town). Left in the queue, class 2: Q363, Q310. "
"**(2)** S9-1 is class 1, for ordinary towns show it and its cure moves streets, so it belongs into the one change: a street that has crossed a way hooks back over it to a way behind it (11 of some 50 000 streets, up to 20 m). RULED: where a step has crossed ways, whatever moves its end off its own line (the near miss, a square foot) is read from the last crossing on, its reach the same share of the length that is left; no new number. Tried by GZ on 99 towns before it was bound: turns over 90 degrees at a crossing 4 before, 0 after; ends beside a way without a junction +0.3 % (within 5 m); streets 24 290 before, 24 279 after; ten towns move. The smaller form (the foot ahead of the crossing alone) moves four towns and leaves the bends up to 90 degrees. "
"**(3)** M0-s-02 S2 (30a9fa043; 05d5250c..30a9fa04 is the round) waits for the switch of the block cutter, M0-b-03 S13, which GP builds on it. "
"**(4)** M0-e-04 S8 is checked in a session of its own after all: GX hands it over as built and goes on with M0-c-04 S15 at once, on a base this seat makes (J3 with S8 and the seam of M0-e-06 in bench/src/site, written and filed: docs/validation/ribbon-switch-2026-12-25/seam-e06.diff). "
"| (4) turns J899's cheapest form round for one link: the check beside the next build saves two hours on the one chain that everything waits for, for the price of one launch. "
"| For (2) say that the near miss is to stay as it was, or that the smaller form is wanted: M0-c-05 S10 then lands without the line or with the smaller one. |")
k=max(i for i,l in enumerate(L) if l.startswith('| J903 |')); assert row.count(' | ')==L[k].rstrip().count(' | '),(row.count(' | '),L[k].rstrip().count(' | ')); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n'); k=max(i for i,l in enumerate(L) if l.startswith('| Q362 |'))
q="| Q363 | CLASS 2: two towns of 322. Two ways can share a piece of 30 to 47 cm that no junction names (flat CITY 37, plain 43 on the wall group's base), and a street's line can be laid on the tip of a way that its path passes without meeting (none in 128 town runs; 224 of 8 000 crowded areas, 530 before M0-c-05 S9). | M0-c-05 S9 and its closing check, S9-2, N-s9c-1, N-s9c-2 | a reading at the close of the streets' batch: a vertex of a street on which another way stands, joined to it by no junction, takes a T or an X; it moves records, no line | M0-c-05's round after S10, with Q310 | OPEN 2026-12-25 (J904). |"
assert q.count(' | ')==5,q.count(' | '); L.insert(k+1,q)
state('Q345','STATE 2026-12-25 22:00Z (J904): cured by M0-c-05 S9, PASS, on the integration tree; closed when the wall group lands.')
for x in ('Q264','Q276','Q277'):
    state(x,'STATE 2026-12-25 22:00Z (J904): M0-c-05 S9 PASS, on the integration tree; closed when the wall group lands.')
OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); t,n=re.subn(r'2026-12-25 21:50Z \(J903\)','2026-12-25 22:25Z (J904)',t); assert n>=1
m=set(re.findall(r'wip/wall-joined-3` @ [0-9a-f]{7,40}',t)); assert len(m)==1
for x in m: t=t.replace(x,'wip/wall-joined-3` @ '+J3)
t=one(t,"+ M0-c-03 S7 and S9 + M0-c-04 S10 as built;","+ M0-c-03 S7 and S9 + M0-c-04 S10 as built + M0-c-05 S9, PASSED;")
t=one(t,"STILL TO JOIN on J3: GZ's M0-c-05 S9, GX's legs 2 and 3 (and what HA's check of S10 asks for), GY's rounds, M0-c-04 S20,","STILL TO JOIN on J3: GX's legs 2 (M0-e-04 S8, checked by a session of its own, HB) and 3 (and what HA's check of S10 asks for), GZ's M0-c-05 S10, GY's rounds, M0-c-04 S20,")
OUT.append((p,t))
print('dry ok')
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
