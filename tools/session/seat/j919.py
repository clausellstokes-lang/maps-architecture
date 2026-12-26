import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
now=sys.argv[1]
OUT['docs/TAKEOVER.md']=re.sub(r'\*\*State of this file: 2026-12-26 \d\d:\d\dZ\.\*\*','**State of this file: 2026-12-26 %sZ.**'%now,rd('docs/TAKEOVER.md'))
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J919 | **M0-e-02 S7 (THE LINE OF THE RIVERS, Q400) IS BOUND AND BUILDS; THE LENGTH OF THEIR BENDS IS COUNTED NEXT; M0-c-05 S11 (SIDE STREETS ON TOP OF EACH OTHER) HAS LANDED ON ITS BRANCH; A LOOK-AHEAD TREE LETS THE LAST ROUNDS START EARLIER.** "
"**S7** (child HX, docs/validation/river-line-2026-12-26/ on wip/child-e02s7 @ a6dcc3c8bf5971354f4cc0e9083a00d14adb4779, base 74d1cbdc4): all 105 banks that bend to a point lie on the inner side of a bend tighter than half the river's width; the trial over 240 river towns leaves two (relief-60 `coarse` 12, relief-60 43, both within a degree of the limit), takes away all 19 sudden widenings and all 9 courses in steps of 45 degrees; 91 rivers move, by 15 m in the middle one, none is lost, S1 takes no longer. RULED: river 51's one bridge may go, for its country road no longer meets the river; the limit stays at 90 degrees; no line for the outline. **S8, the second leg:** the same easing for side rivers and for a river that was cut short (Q411); one closing check over both. "
"**M0-c-05 S11** (child HN, wip/child-c05s11-build @ 572fb75dce7f9980a7d0bd5784405b106247ec34): by the builder's count of 176 runs, streets lying whole on another 35 to 0, shared pieces 11 to 0, lanes shorter than wide 18 to 0, none refused; 92 towns move. Its check comes after S12. "
"**M0-e-03 S9 RULED** (child HM): the mended side rivers of made terrains may move; where the new way of taking folds out is refused, today's stands and names the water lost. "
"**THE WORKING LINE AND THE INTEGRATION TREE, TRIED TOGETHER:** the merge builds, and twelve towns laid S1 to S5 come out byte for byte as before; `tools/session/seat/wlmerge.py` settles the nine files that conflict. "
"**THE LOOK-AHEAD TREE** wip/whole-ahead-3 @ 23751bfebfee44d851d1a1ee21b883988bb55e90 (never lands) holds, on top of 74d1cbdc4, M0-c-05 S11 and the sources of M0-c-04 S17 and S23 as they stood at 06:32Z: twelve towns laid S1 to S5 without a failure; children HE, HO and HV try their next rounds on it and build on the landed hashes. "
"**THE BENDS' LENGTH (the owner's question of 06:42Z whether the rivers model hydrology well enough; Q413):** the knots stand every 150 m whatever the river's width, so a full bend is about 300 m; in nature it is 7 to 12 channel widths long (Leopold and Wolman 1957, USGS Professional Paper 282-B, its introduction) and its radius mostly 2 to 3 widths (Leopold and Wolman 1960). 300 m fits a river of 25 to 43 m. ORDERED: a count and a trial, as the second line of M0-e-02 S8: the bend held between 7 and 12 widths, rivers of 25 to 43 m equal byte for byte; bound only after I have read the count. Told to the owner as they stand: a river's width knows only the land on the map; floods, water levels and groundwater come with the world, lakes, river islands and deltas with the next phase. "
"**M0-e-04 S10 RULED** (child GX): the bound on quarters leaves no quarter of more than one coarse face above it (423 to 0 on 583 towns); a scrap too small for one block (under 1 000 m²) that no neighbour within the bound can take goes past the bound to the neighbour with the least excess, counted and named. "
"**NAMED TOWNS, BATCH 2** (child HL, wip/child-named-towns-2-done @ 385ba869b4eeb881c1bc7598823006035a13dc41): 46 titles green, no source changed; RULED: the named town is the first that shows the property and meets the unchanged bar; a bar may be read on part of its range where a second town proves it whole and the note says why. "
"| the last rounds on the last stage's roads need not wait for two builds that are only being tested; rivers move once, now, or not before the world exists | S8 is left out, side rivers and the bends' length wait for the next phase |")
i=max(j for j,l in enumerate(L) if l.startswith('| J918 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1,(k,len(n)); l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J919): '+s+' |'
state('Q400','bound as M0-e-02 S7 (child HX): 105 places to 2, 19 to 0, 9 to 0 in the trial.')
state('Q387','M0-c-05 S11 has landed on its branch (572fb75dc); its check comes after S12.')
r=("| Q411 | CLASS 2: A SIDE RIVER'S BANK CAN BEND TO A POINT TOO, and the course of a river that was cut short is not eased either: relief-60 seeds 4 and 8 with two side rivers, 18 of the small fixtures; no counted town has a side river yet | child HX's trial, docs/validation/river-line-2026-12-26/README.md, 2026-12-26 | the easing of M0-e-02 S7 on those two courses; no point left, none lost, unmoved ones equal byte for byte | M0-e-02 S8 (child HX), second leg of S7 | OPEN 2026-12-26 (J919) |")
r2=("| Q412 | CLASS 3, seed-dependent: testkit's districts/collinear-chain.test.ts is red at seeds 1165799859 and 322, on the base too | child HN's near run for M0-c-05 S11, 2026-12-26 | read once: the test's own count or a fault of the quarters | the end-of-phase batch; first a reading alone at both seeds | OPEN 2026-12-26 (J919) |")
r3=("| Q413 | CLASS 1 BY THE COUNT: A RIVER'S BENDS DO NOT KNOW ITS WIDTH: the knots stand every `river.controlSpacingM` = 150 m, so a full bend is about 300 m long on a river of 12 m as on one of 60 m; in nature it is 7 to 12 widths long | the owner's question of 2026-12-26 06:42Z; packages/site/src/hydro/strategy.ts:493 and :548; Leopold and Wolman 1957 and 1960 | count the 240 river towns first; the spacing held so that a full bend is 7 to 12 widths; rivers of 25 to 43 m equal byte for byte; no river and no map lost | M0-e-02 S8 LINE 2 (child HX), bound after I have read the count | OPEN 2026-12-26 (J919) |")
for x in (r,r2,r3):
    assert x.count(' | ')==5,x.count(' | '); i=max(j for j,l in enumerate(q) if l.startswith('| Q')); q.insert(i+1,x)
OUT[Q]='\n'.join(q)
sub('tools/session/roundcount.py',"'M0-e-02 S7': \"the river's line\",","'M0-e-02 S7': \"the river's line\", 'M0-e-02 S8': \"side rivers' line\",")
t=rd('tools/session/seat/HANDBOOK.md'); m=re.search(r'M0-e-02: ?[^.]*\.',t); print('handbook:',m.group(0)[:200] if m else None)
if m: OUT['tools/session/seat/HANDBOOK.md']=t.replace(m.group(0),'M0-e-02: 1 to 6, 7 and 8 (9; child HX).')
sub('docs/validation/m0-remaining-2026-12-22/one-change.md',"; METROPOLIS at 640 ha.\n","; the walls that turn sharply at the end of a quay on relief-60 CITY 11 (750, 394) and 15 (528, -85), and on the quay's own line on river CITY 42 (146, 732) and relief-60 42 (-287, 149); the two bank corners left on relief-60 `coarse` 12 (-204, -461) and relief-60 43 (1833, 1720), and river 51 without its bridge (M0-e-02 S7); METROPOLIS at 640 ha.\n")
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HX': e['round']='M0-e-02 S7 bound 06:41Z (Q400, three lines), builds on 74d1cbdc4; beside it the trials of S8: side rivers (Q411), the bends\' length by the width (Q413, count first, bound after I have read it); one check over both legs'; e['base']='74d1cbdc4 (wip/wall-joined-3)'; e['ids']='NEXT 9; L-2280, C-1300 on'
    if e['letter']=='HN': e['round']='M0-c-05 S11 landed 06:39Z (572fb75dc, no check yet); S12 in trial (coarse faces, open ends), one check over both'; 
    if e['letter']=='HL': e['round']='named towns 2 handed back 06:42Z, PASS (385ba869b), joined with L-1221; writes tools/session/named-towns/README.md, then done'
    if e['letter']=='GX': e['round']='M0-e-04 S9 builds (34 mutants dead, long runs); S10 ruled 06:50Z with the scrap exception, builds after S9; one check over both'
    if e['letter']=='HM': e['round']='M0-e-03 S6 landed (07338001c, joined), closing check runs; S9 (side rivers: folds, courses) in trial, ruled 06:39Z'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
T='docs/TAKEOVER.md'
sub(T,"(next row L-1220 is taken: use L-1212, then ask `grep` for a free one)","(next row L-1221; free: L-1221 to L-1229, L-1234, L-1235; L-1220 is another's; ask `grep` before use)")
sub(T,"`wip/road-ends-base` @ 73647546b =","`wip/whole-ahead-3` @ 23751bfeb = 74d1cbdc4 with M0-c-05 S11 and the sources of M0-c-04 S17 and S23 as they stood at 06:32Z: for the trials of M0-c-04 S18 and S8 and of M0-c-01 S25; it never lands.\n\n`wip/road-ends-base` @ 73647546b =")
sub(T,"**Promised to them:**","**Told 06:34Z to 06:50Z:** the last town wall's land is all counted now (about 150 hectares on 125 test towns were not); the last river repairs moved two of 4,000 test rivers; in 4 of 227 towns the second pass loses the line two walls share, repaired with the next wall step; a picture of four rivers before and after (bends that came to a point, a sudden widening, straight steps). Their question of 06:42Z whether the rivers model hydrology well enough: for a town map yes, as a simulation of water no. Water runs downhill by the ground, rivers widen with the land that drains into them, side rivers can join. Simplified: the bends stand at a fixed spacing that suits a river of about 25 to 45 m (in nature a full bend is 7 to 12 widths long), a river's width knows only the land on the map, and floods, water levels and groundwater come with the world in a later phase, lakes, river islands and deltas with the next. **Promised:** a trial of bends that follow the river's width on the 240 test towns with rivers; if it holds up it goes into the one-time change.\n**Promised to them:**")
S='tools/session/seat/README.md'
i=rd(S).split('\n'); k=[j for j,l in enumerate(i) if l.startswith('| `partdraw.py')][0]
i.insert(k+1,"| `wlmerge.py <worktree>` | the working line merged into the integration tree: run it after `git merge --no-commit --no-ff <working line>`; it settles CLEAN-ROOM.md, choices.md and the scan's allow list; then `python3 tools/bundle_architecture.py` there, and the five records it names are landed again |\n| `mk-gate.py <gate name> <full landed commit> <first letter number> \"<which landings>\"` | the three creation prompts of a gate in three containers; NEAR and SOURCES are read from the diff against the last gated commit (change that commit in the file after each gate) |")
OUT[S]='\n'.join(i)
B='tools/session/seat/busy.txt'; b=[x for x in rd(B).strip().split(',') if x not in ('M0-k-06','M0-k-07')]
if 'M0-a-09' not in b: b.insert(b.index('M0-a-13'),'M0-a-09')
OUT[B]=','.join(b)+('\n' if rd(B).endswith('\n') else '')
if 'write' in sys.argv:
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()})
