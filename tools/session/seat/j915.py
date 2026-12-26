import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
T='docs/TAKEOVER.md'; t=rd(T)
a=t.index('**Told them last (2026-12-26 04:08Z'); b=t.index('**Promised to them:**')
old=t[a:b]
new=("**Told them last (2026-12-26 05:24Z to 06:21Z; stay consistent):** M0 stands at about 89 %: 64 of 72 building pieces, 254 of 288 repairs; the first week of January is the estimate. All 300 test towns go from bare ground to the blocks, none failed. That check showed that at about half of all gates the main road makes a zigzag or a sharp corner in its last 100 metres, that roads hook where they meet the market square, and that many kink at bridges: the program holds the road's points fixed there and never smooths them; the repair is under way (first trial, nine towns: one zigzag and one bridge left). Main roads along the edge of the map: the cause is found, none left on the 77 towns that had the fault. The market square no longer stands in the river: 11 of 499 towns before, none in the trial; gates without a main street to the square 16 before, 2 after; being built. In 45 of 300 towns one quarter was more than twice the size allowed (both repairs ordered). Blocks up to about 350 m long without a cross street: a limit of 160 m, tried on twelve towns. "
"On how hard the later phases will be hardened (their question of 06:15Z): not at this level everywhere; M0 has had about four repairs for each piece; M1's plan has 257 pieces, 82 of them carry what later phases build on, in 27 groups, 26 of which get one round of hard testing (a second only after a serious find), every other piece two checks and at most one round of repairs; saved towns, the same settings giving the same town, names and edits keep the full care. Said as a plan, not as experience. "
"What needs them in person: the timing on their Mac, started once in an evening, 4.5 to 7 hours without anyone at the machine, at most a night; they get a step-by-step page for it (class 3, not written yet; `docs/validation/m0-record-rehearsal-2026-12-22/runbook.md` section 7).\n")
OUT[T]=t[:a]+new+t[b:]
OUT[T]=re.sub(r'\*\*State of this file: 2026-12-26 \d\d:\d\dZ\.\*\*','**State of this file: 2026-12-26 %sZ.**'%sys.argv[1],OUT[T])
sub(T,"at 05:22Z: 253 done, 12 bound and not done, 19 to bind, 284 together","at 06:26Z: 254 done, 13 bound and not done, 23 to bind, 290 together")
sub('tools/session/roundcount.py',"'M0-e-02 S7': \"the river's line\",","'M0-e-02 S7': \"the river's line\", 'M0-e-03 S9': 'side rivers: folds, courses',")
sub('tools/session/seat/HANDBOOK.md',"M0-e-03: 7, 6 (8).","M0-e-03: 7, 6 (8), 9 (10).")
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J915 | **M0-e-03 S6 (WHAT IS LEFT OF THE RIVERS) HAS LANDED ON ITS BRANCH; ITS CLOSING CHECK RUNS; TWO NOTES OF ITS BUILDER BECOME M0-e-03 S9.** "
"wip/child-e03s6-build @ 07338001cdd76a6c2624c98319a1666ea7d0461f (child HM, L-1800, C-1060): of 4 000 counted rivers two move by some square metres, none refused; on made terrains 41 of 68 side rivers that were refused stand. "
"**S9, two lines, both on side rivers alone, which no counted town has (Q408):** the step that takes folds out of a bank also takes a true corner under 30 degrees and with it more than 4 % of the water of 18 of those 41; and a river that ends in an older one keeps a course that runs on beyond its mouth. RULED on the second: the course ends at the mouth, `flowTo` names the older water, the outfalls read the course as cut. "
"| side rivers come with the next phase's towns, and the builder has the code in their head now | (2) the course may keep its full length and carry the mouth as a second field |")
i=max(j for j,l in enumerate(L) if l.startswith('| J914 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
r=("| Q408 | CLASS 2: SIDE RIVERS LOSE WATER AND KEEP TOO LONG A COURSE. (a) S7's step against folds (`dropFolds`, packages/site/src/water) takes a true corner under 30 degrees for a fold: 18 of 41 side rivers that M0-e-03 S6 saved lose more than 4 % of their water, the worst about half, and `fallbacks` names no size. (b) Where a body's course goes on beyond the water it ends at (26 made cases), `outfalls` reads the whole course: up to 11 cells drain to a point up to 279 m away. No counted town has a side river yet | N-s6-6, N-s6-3 of M0-e-03's notes, child HM, 2026-12-26 | (a) every side river that stands keeps 96 % of its water or the loss is named with its size; (b) the course ends at the mouth | M0-e-03 S9 (child HM) | OPEN 2026-12-26 (J915) |")
assert r.count(' | ')==5,r.count(' | '); i=max(j for j,l in enumerate(q) if l.startswith('| Q')); q.insert(i+1,r)
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1; l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J915): '+s+' |'
for k in ('Q205','Q289','Q313'): state(k,"M0-e-03 S6 has landed on its branch (07338001c); its closing check runs.")
OUT[Q]='\n'.join(q)
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HM': e['round']='M0-e-03 S6 landed 06:22Z (07338001c), closing check runs; behind it S9, two lines on side rivers (Q408)'; e['ids']='NEXT 8 for S6, 10 for S9; L-1800, C-1060 on'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if 'write' in sys.argv:
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()}); print(old[-420:])
