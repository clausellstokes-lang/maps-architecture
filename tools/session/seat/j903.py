import sys,json,re
R='/home/user/maps-architecture/'; OUT=[]; J3='bdad0996cd38c9ab04474f0a451c41c0ad04bf62'
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J903 | **THE LAST MAIN ROADS AND THE LAND OUTSIDE THE WALLS ARE BUILT (M0-c-04 S10, child GX), THE ROADS' ENDS AT THE MAP'S EDGE ARE FINISHED (M0-c-03 S7 with S9, child GJ), AND BOTH STAND ON THE INTEGRATION TREE (`wip/wall-joined-3` @ "+J3[:9]+").** "
"**(1)** M0-c-04 S10, the builder's figures over 279 towns: refused 3 before and after, the same three; 656 of the 673 main roads of a last stage part from a standing road out in the open; road within 80 m outside the last wall 181 km before, 4.0 km now. Its closing check runs with child HA (CHECKONLY on `wip/child-c04s10-leg1` @ 9197eefe5; NEXT 17; L-1400, C-0840). GX goes on with M0-e-04 S8 and its check in one session. "
"**(2)** M0-c-03 S7's closing check failed on two missing tests alone (47 of 47 of its own mutants die, 1 493 towns refused 1 before and after, ends short of the edge 137 before, 25 now, each with water between). Child GJ laid both (S9); this seat has read them, each is red with its mutant: the round is closed without a second check (J890 (1)). "
"**(3)** The whole folders the 136th and 137th landings reach are green on the merged tree but for Q152's six: 149 files, 3 635 passed, 6 failed, at 1 000 runs, seed 906280950 (rule J895 (8)). "
"**(4)** N-s13c-4 of M0-a-06 S13 is no line of that round: the counterexample 1296934921 is green with the row oracle as S21 landed it and red with the older one on the same source; the family is green at eight seeds of 1 000 and once in full with S13's code laid on the head. That a rekey of a two-role entity should carry the row stays Q331. "
"**(5)** Two leftovers go to the queue, both class 2: Q361, Q362. "
"| The order of J899 stands: one builder a chain, class 1 first. Joining S10 before its verdict costs nothing: a further round is laid on top as a difference, and leg 3's base needs both legs on one tree. "
"| For (2) say that the round is to be checked a second time: a CHECKONLY session on `wip/child-c03s7` @ 343570b1f. |")
k=max(i for i,l in enumerate(L) if l.startswith('| J902 |')); assert row.count(' | ')==L[k].rstrip().count(' | '),(row.count(' | '),L[k].rstrip().count(' | ')); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n'); k=max(i for i,l in enumerate(L) if l.startswith('| Q360 |'))
q1="| Q361 | CLASS 2: steep towns, and two towns of 204. (a) On relief-3000 the first later main road of a second wall may round the whole hill (CITY 3: 10.1 km where the straight way is 1.7), because turn-backs have a price since M0-c-01 S11; no other later road may cross it, so five are left out there: later roads left out at second walls 18 before S10, 24 now, all of the rise on relief-3000 (at last stages 119 before, 30 now). (b) In a walled stage two later roads may leave one vertex of a standing road: river 19, flat on 240 ha 9. | M0-c-04 S10, notes N-93, N-94 (N-101, N-102 on the integration tree) | (a) a bound on how far a later road may run beside its own straight way, or the short zigzag taken when the long leg shuts others out; (b) the rule 'a vertex is left once' for every stage: one condition less in `courses`, two second walls of 204 move | M0-c-04's round after the join, with Q302 | OPEN 2026-12-25 (J903). |"
q2="| Q362 | CLASS 2: one road of 4 078. A road led to a dry node of the bank can be cut one node earlier, at a wet one: river at the test size, seed 30, gate 2, ends 29.3 m short of the map's edge, as it did before the round. | M0-c-03 S7's closing check, K-s7-1 | `cutAtEdge` reads whether the node it cuts at is dry; the later roads of M0-c-04 take the same `toEdge` and move with it | M0-c-03's round after the chain, with Q301, Q308, Q324, Q347 | OPEN 2026-12-25 (J903). |"
for q in (q1,q2): assert q.count(' | ')==5,q.count(' | ')
L[k+1:k+1]=[q1,q2]; OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); t,n=re.subn(r'2026-12-25 21:15Z \(J902\)','2026-12-25 21:50Z (J903)',t); assert n>=1
m=set(re.findall(r'wip/wall-joined-3` @ [0-9a-f]{7,40}',t)); assert len(m)==1
for x in m: t=t.replace(x,'wip/wall-joined-3` @ '+J3[:9])
t=one(t,"(J2 + M0-a-08 S7 and S8 + M0-c-02 S16 and S17, both PASSED;","(J2 + M0-a-08 S7 and S8 + M0-c-02 S16 and S17 + M0-c-01 S7 and M0-c-02 S8 + M0-c-04 S9's check + M0-c-03 S7 and S9 + M0-c-04 S10 as built;")
t=one(t,"STILL TO JOIN on J3: the records of GJ's fourth line of M0-c-03 S7 and its check (its text is on J3 already), GW's check of M0-c-04 S9, GX's legs, GY's rounds, GZ's round, what changed under plat/packages since 02ddea2d in GD's M0-c-02 S8, then batch session/s5-speed-2 (five rows).","STILL TO JOIN on J3: GZ's M0-c-05 S9, GX's legs 2 and 3 (and what HA's check of S10 asks for), GY's rounds, M0-c-04 S20, then batch session/s5-speed-2 (five rows). A child's own note numbers are moved past the tree's with tools/session/seat/renote.py (S10's N-87 to N-98 are N-95 to N-106 there).")
OUT.append((p,t))
p=R+'workflows/lane-prompts/session-seats/children/live.json'; d=json.load(open(p,encoding='utf-8')); n=0
for c in d['children']:
    if c['letter']=='GJ': c['state']="done: M0-c-03 S7 checked, S9 (two tests) laid and read; wip/child-c03s7 @ 343570b1f, joined on J3"; n+=1
assert n==1; OUT.append((p,json.dumps(d,ensure_ascii=False,indent=1)))
print('dry ok')
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
