import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J918 | **HOW LATER STAGES READ THE BLOCK CUTTER'S RESULT: CHILD HU'S THREE TEXTS ARE READ; M0-a-09 S23 IS BOUND AND BUILDS NOW, S28 AND M0-a-08 S9 GO ON THE TREE OF THE ONE CHANGE.** "
"docs/validation/spec-a09-s23-2026-12-26/ (wip/child-a09s23 @ ff200844eccdb74896a9e6525d924ee3e227e813; 19 findings of a fresh reader folded in). What stands of M0-a-09 S22: the exact read, served with S28; the lay of one face, its view, the read ladder and S20's shadow are read by their own tests alone and go (Q223 closes). "
"On five finished cities, 6 806 pieces, the exact read refuses no district, needs no second try, and lies nearer to S8's plan than today's way (relief-60 7: 1 131 of 1 323 pieces within 5 cm, 660 today) in half the time or less. "
"**RULED:** (1) section 13.2 says from S28 on that S8's recorded block and S9's committed one differ by slivers no wider than 73.5 cm (2 x sqrt 2 x `attractCm`), counted; until now both were one dry run and equal by construction; (2) the shadow goes; (3) S28 is the second leg; (4) a built part of a face that is as large as the floor of a cut's child is a block of its own, smaller ones are counted by kind and area (Q220's rest, M0-b-03 S14 LINE D, child HT). "
"**S23, seven lines, no map moves:** Q329, block or road judged by area, the deletion, Q90's and Q282's cases pinned, Q295 (the test was wrong, not the edge), Q191 with the seeds, Q178 (d). A rule that a deleted test holds alone keeps its test. "
"**S28, four lines, one known cost:** 76 of 467 tests of the folder are judged once. New row Q410. "
"| the exact read cures Q335, Q336, Q282, Q90 and Q251 at one stroke, and the old way stays as the second try | the equality of section 13.2 stays and S9 keeps today's way |")
i=max(j for j,l in enumerate(L) if l.startswith('| J917 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1,(k,len(n)); l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J918): '+s+' |'
state('Q329','M0-a-09 S23 LINE 1 (child HU), bound.'); state('Q295','the test loses a street, the edge is right: M0-a-09 S23 LINE 5, bound.'); state('Q191','second form: M0-a-09 S23 LINE 6, bound.')
state('Q223','closes with M0-a-09 S23 LINE 3: the view is deleted.')
for k in ('Q335','Q336','Q282','Q90','Q251'): state(k,'cured by the exact read when S9 is served with it: M0-a-09 S28 LINE 1 (text accepted, goes on the tree of the one change).')
state('Q353','M0-a-08 S9 (child HU, text accepted, on the tree of the one change): 193 of 448 refusals are curable, the others are real holes.')
state('Q220','what S8 still counts and does not record (42 parts, 2.3 ha in five towns, up to 3 012 m2): M0-b-03 S14 LINE D (child HT), counted first.')
r=("| Q410 | CLASS 2, one of 23 007 faces of made networks, no town: THE KERNEL SETS A POINT 11.6 M AWAY WITHOUT A WORD. insertChain's placement, where no clear place stands at a corner's foot, falls back onto the edge's end; the block loses 26.5 m2 (main 20261112 no 7793 face 1). With it: main 13 no 8297 is refused 'no route from (0, 1557) to (0, 3903)' on both tries, today too | child HU's reading, docs/validation/spec-a09-s23-2026-12-26/README.md, 2026-12-26 | a fallback farther than `attractCm` is a refusal by name or finds the nearest clear place; the route is found | M0-a-05's round after S24; until then a fixture of M0-a-09 S28 LINE 4 holds the loss as a number | OPEN 2026-12-26 (J918) |")
assert r.count(' | ')==5,r.count(' | '); i=max(j for j,l in enumerate(q) if l.startswith('| Q')); q.insert(i+1,r)
OUT[Q]='\n'.join(q)
sub('tools/session/roundcount.py',"'M0-e-03 S9': 'side rivers: folds, courses',","'M0-e-03 S9': 'side rivers: folds, courses', 'M0-a-09 S28': 'the exact read served',")
t=rd('tools/session/seat/HANDBOOK.md'); m=re.search(r'M0-a-09: ?[^.]*\.',t); print('handbook:',m.group(0)[:200] if m else None)
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HU': e['round']='M0-a-09 S23 bound 06:36Z (seven lines, no map moves), builds on a97cd8a53; M0-a-09 S28 and M0-a-08 S9 have their text accepted and wait for the tree with S22, S23 and the cutter switch'; e['base']='a97cd8a53 (the working line)'; e['ids']='NEXT 26 for S23, 29 for S28; L-2160, C-1240 on'
    if e['letter']=='HT': e['again']=(e.get('again') or '')+' | LINE D (parts S8 does not record) and the sentences of doubt 28: orders of 06:32Z and 06:35Z'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if 'write' in sys.argv:
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()})
