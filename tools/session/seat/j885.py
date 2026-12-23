import sys,json,re
R='/home/user/maps-architecture/'; AT=sys.argv[1]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:120]); return t.replace(a,b)
OUT=[]
row=("| J885 | **THE ALLOWANCE READS 98 %: EVERYTHING RESTS UNTIL FRIDAY 2026-12-25 09:00Z. THE RIVER'S WIDTH PASSED ITS CHECK. THE HOUSES OUTSIDE WERE BUILT FROM THEIR TEXT.** "
"(1) The seven-day window read 0.98 at 12:53:55Z. By J868 nothing new starts. At 12:56Z EV, GB, GD, GE, GF and GK were told to stop their own workflow, to leave detached runs and both backup loops running, to write one checkpoint line and one last snapshot, and to rest; each starts its round again with the same arguments after the reset. The two hourly tasks stand still over the pause and come back with it (first beats 25 December 09:43Z and 09:47Z, then hourly again as J781 asks); a task of one shot, trig_01FWQ5hY91Bv9qKMX6ExwPQZ, wakes this seat at 09:04Z. "
"(2) Three machines go on calculating, which costs no allowance; they were asked just before the reading was seen: FR hunts rare towns with the whole new form on new seeds (findings.txt on wip/child-river-towns-runs), GH completes the list of named towns that notice the rings' switch (named.txt on wip/child-wall-reader-runs), GI runs the near tests on its prototype of the kernel's next orders (named.txt on wip/child-kernel-reader-runs). "
"(3) M0-e-02 S6 (Q281, class 1) PASSED its closing check at cab35db1: on 400 towns the rivers with a step in width over 1.3 times go from 150 to 0, over 1.6 times from 64 to 0, the largest step from 3.510 to 1.125; refusals 0 before and after; RELATED at 1 000 runs 3 827 of 3 830, one red its own (one title of packages/site/test/water/mouths.test.ts, 48 points to 49, recorded anew at the joint landing), two declared. It lands with M0-e-03 S7, never before it. Its one finding is ruled no blocker: a stub of 64 m, laid in the channel of a neighbour stream's exit, is now left out by name (two runs of 9 280): row Q313, class 2. "
"(4) LINE 3 of M0-c-04 S10 (the gates share the land outside unevenly, Q307) was built from its text alone by child GH on nineteen towns, as asked in all; nine exact edits closed what would have stopped or misled a builder; M0-e-04 S9 borrows two expectations of M0-x-04's run.test.ts. "
"| The owner's word of 04:47Z (\"Keep going until 98%\"). Runs that only calculate find rare towns while nobody can write, and spend nothing | Veto: say so, and the rounds go on before Friday |")
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n'); assert not any(l.startswith('| J885 |') for l in L)
k=max(i for i,l in enumerate(L) if l.startswith('| J884 |')); n=L[k].rstrip().count(' | '); assert n==row.count(' | '),(n,row.count(' | '))
L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
def state(q,s):
    i=[j for j,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(i)==1,(q,len(i)); l=L[i[0]].rstrip(); assert l.endswith(' |'); L[i[0]]=l[:-2]+' '+s+' |'
state('Q281','STATE 2026-12-23 (J885): M0-e-02 S6 PASSED (wip/child-e02s6 @ cab35db1): steps over 1.3 times 150 to 0 on 400 towns, the largest 3.510 to 1.125. Lands with M0-e-03 S7 in the one change, with one title of mouths.test.ts recorded anew.')
i=[j for j,l in enumerate(L) if l.startswith('| Q312 |')]; assert len(i)==1
q=("| Q313 | A TRIBUTARY'S STUB OF 64 M THAT STOOD IS LEFT OUT BY NAME ONCE THE RIVER'S WIDTH IS EASED (N-s6c-1 of M0-e-02 S6): `valleyWithCrater`, default cells, river from 270 degrees, tributaries from 0 and 180, seed 1, with and without an estuary: a course of two vertices laid 12.5 m beside its receiver's own exit, both 12 m wide, so inside the receiver's channel; before, the mend on the kernel's rings just let it stand. 2 of 9 280 wider runs, 0 of the registered 2 592 and of 400 towns. CLASS 2: rare, a stub under another stream, typed and reported | the closing check of M0-e-02 S6, 2026-12-23 | M0-e-03 S6: read first where it is cured, at `inletOf` (no inlet inside the channel of a course already delivered, M0-e-02's by a loan) or at the mend beside an eased receiver; with N-s7c-8 of M0-e-03 | OPEN |")
assert q.count(' | ')==L[i[0]].rstrip().count(' | '),(q.count(' | '),L[i[0]].rstrip().count(' | '))
L.insert(i[0]+1,q); OUT.append((p,'\n'.join(L)))
W=R+'docs/validation/m0-remaining-2026-12-22/'
p=W+'weights-2026-12-23.md'; t=open(p,encoding='utf-8').read()
t=one(t,'| M0-e-02 S6 (building, FY), on M0-e-03 S7 |','| M0-e-02 S6 (PASSED, cab35db1), lands with M0-e-03 S7 in the one change |')
L=t.split('\n'); i=[j for j,l in enumerate(L) if l.startswith('| Q289 |')]; assert len(i)==1; L.insert(i[0]+1,'| Q313 | a stub of 64 m in the channel of a neighbour stream is left out by name after the easing, 2 of 9 280 runs | M0-e-03 S6 |'); OUT.append((p,'\n'.join(L)))
p=W+'README.md'; t=open(p,encoding='utf-8').read(); L=t.split('\n')
i=[j for j,l in enumerate(L) if l.startswith("- **AT M0-e-03 S7's LANDING**")]; assert len(i)==1
L.insert(i[0]+1,"- **AT THE JOINT LANDING OF M0-e-03 S7 AND M0-e-02 S6** (J885): one title of packages/site/test/water/mouths.test.ts is recorded anew by this seat, 'a tributary that already stood on the kernel's ring keeps every byte' (basin, 0 degrees, coarse, seed 3): 48 points to 49, digest d5ac166a47fd to 06e2916be872, cause the easing; C-0556's row gains the bank outfalls (109 962 to 109 958 on 400 towns, the count moved in 23) and says \"the same ones on the registered pattern\" of the dropped bodies (N-s6c-3, N-s6c-1); the sentence for §4.2 S1 (3) on the eased width is laid; L-0939's listing of one folder's names was lawful (rule (8), J871).")
i=[j for j,l in enumerate(L) if l.startswith('- **M0-e-03 S6** (J873)')]; assert len(i)==1; L[i[0]]=L[i[0]].rstrip()+' And Q313 (J885): a stub in the channel of a neighbour stream.'
OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); L=t.split('\n'); assert '(J884)' in L[2]; L[2]=re.sub(r'\d\d:\d\dZ \(J884\)',AT+' (J885)',L[2]); L[2]=one(L[2],'READ THIS BLOCK FIRST;','EVERYTHING RESTS UNTIL 2026-12-25 09:00Z (the allowance reads 98 %) — READ THIS BLOCK FIRST;'); t='\n'.join(L)
a=t.index("AFTER THE RESET (Friday 2026-12-25 09:00Z), first of all (J883):"); b=t.index("This seat's own scripts: tools/session/seat/",a)
t=t[:a]+("AFTER THE RESET (J885; Friday 2026-12-25 09:00Z), in this order: (1) both hourly tasks back to hourly (trig_013F31oN91cv5Skku1LyMTef `47 * * * *`, trig_017DQypPSutkNfq8QhGJ4jcm `43 * * * *`). (2) One message each to EV, GF, GK, GJ, GE, GD, GB: start your round again with the same arguments (NEXT: GF 15, GK 8, GJ 14, GE 13, GD 11, GB 14); a child whose container is new restores its tree from wip/<child> and its runs with `tools/session/push_runs.sh restore <child>`; then their `state` leaves live.json. For GK: its three reds of RELATED are declared ones (the site summary's canary; the two trims of Q296). For GB: in a new container the checker's probes come back as .ts.txt and are renamed. (3) Read what was calculated over the pause: findings.txt on wip/child-river-towns-runs (rare towns of the new form; a new kind of fault is a queue row before the next link is made), named.txt on wip/child-wall-reader-runs and on wip/child-kernel-reader-runs. (4) The gate main7: the line that begins full-only in summary.txt of wip/gate-main7-p1of3, then tools/session/seat/gate7.py writes its section; design branch and main up to f5194b3e. (5) GJ's hand-back, then the next link of the chain (nextlink.py, mk-gl-gm.py). ")+t[b:]
t=one(t,"**The watch:** the watch seat session_01FE9mEt6Ri36PocYFCKDNzL (hourly task trig_017DQypPSutkNfq8QhGJ4jcm at :43) and this seat's hourly heartbeat trig_013F31oN91cv5Skku1LyMTef at :47.","**The watch:** the watch seat session_01FE9mEt6Ri36PocYFCKDNzL (hourly task trig_017DQypPSutkNfq8QhGJ4jcm at :43) and this seat's hourly heartbeat trig_013F31oN91cv5Skku1LyMTef at :47. OVER THE PAUSE both stand still (cron `43 9-23 25-31 12 *` and `47 9-23 25-31 12 *`: first beats 25 December), and trig_01FWQ5hY91Bv9qKMX6ExwPQZ wakes this seat once at 2026-12-25 09:04Z (J885).")
OUT.append((p,t))
p=R+'workflows/lane-prompts/session-seats/children/live.json'; d=json.load(open(p,encoding='utf-8'))
REST='rests: the allowance reads 98 % (12:54Z); starts again after 2026-12-25 09:00Z with the same arguments; '
S={'EV':REST+'closing check, its chain runs on','GB':REST+'closing check begun, wip/child-b03s11 @ b7034d75, the checker\'s chain runs on','GD':REST+'build, mutants and the base census run on','GE':REST+'build, the mutants run on','GF':REST+'closing check begun at 12:44Z, wip/child-a06s14 @ 57f760b0, nothing runs','GK':REST+'build, wip/child-c03s6 @ 9ef3dbb1, all runs done, three declared reds to be judged'}
for c in d['children']:
    if c['letter'] in S: assert 'state' not in c,c['letter']; c['state']=S[c['letter']]
    if c['letter']=='FY': c['round']="both legs handed back: M0-e-03 S7 PASS (270529a8, wip/child-e03s7b) and M0-e-02 S6 PASS (cab35db1, wip/child-e02s6)"; c['state']='rests: both wait for the one change'
    if c['letter']=='FR': c['state']='rests as a seat; its machine hunts rare towns with the whole new form over the pause (findings.txt on wip/child-river-towns-runs)'
    if c['letter']=='GH': c['state']='rests as a seat; its machine completes the list of named towns for the rings\' switch over the pause (named.txt on wip/child-wall-reader-runs)'
    if c['letter']=='GI': c['state']='rests as a seat; its machine runs the near tests on its prototype over the pause (named.txt on wip/child-kernel-reader-runs); archived when M0-a-05 S18 has landed'
for r in d['runs']:
    if r['name']=='G21': r['state']='running since 10:29Z: all done but the FULL-ONLY tests, declared reds only; the script pushes its summary itself'
OUT.append((p,json.dumps(d,ensure_ascii=False,indent=1)))
for p,s in OUT: open(p,'w',encoding='utf-8').write(s)
print('written',len(row))
