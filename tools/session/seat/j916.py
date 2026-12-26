import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
OUT['docs/TAKEOVER.md']=re.sub(r'\*\*State of this file: 2026-12-26 \d\d:\d\dZ\.\*\*','**State of this file: 2026-12-26 %sZ.**'%sys.argv[1],rd('docs/TAKEOVER.md'))
sub('tools/session/roundcount.py',"'M0-c-04 S25': \"the shared line's second pass\",","'M0-c-04 S25': \"the shared line's second pass\", 'M0-c-04 S18': 'lanes of loose groups, thin suburbs',")
sub('tools/session/seat/HANDBOOK.md',"free 12, 18, from 29.","18 (30, child HE); free 12, from 31.")
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J916 | **M0-c-04 S20 (ONE GROUND FOR THE LAST STAGE AND WHAT STANDS OUTSIDE): PASS; THE BIG ROUND ON THE LAST STAGE IS SPLIT.** "
"wip/child-c04s20-done @ 9747bfffd0b36068ea58a67fa7439fc636125311 (child HE; verdict plat/docs/build/checks/M0-c-04-s20.md). The checker's own count over 125 towns: none refused, water gates cut in two 10 of 18 to 0, land of the last wall outside the town's outline 149.5 ha to 0, last stages in parts 12 to 0, roads at a wall's foot 10 to 1. Its 21 red tests are the base's own. "
"**RULED:** the names in a sub-folder of a named folder may be listed (J871); of two rules for an edge that holds the whole wall the later one holds (N-196). Three wanted tests go to M0-c-04 S25 (child HS). "
"**M0-c-04 S18 (child HE, new):** the lane of a loose group no longer cuts across a suburb (Q399, class 1 by its count), the rows' reach (Q394 (a)), a suburb along a road is at least one plot deep (Q403 (a)); in growth/clusters.ts and wallside.ts, taken out of M0-c-04 S8 (child HV), so that both run side by side. "
"| S8 held ten rows and waits for three other rounds; these three lie in files no other round writes | S18's rows go back to S8 |")
i=max(j for j,l in enumerate(L) if l.startswith('| J915 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1; l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J916): '+s+' |'
state('Q399','M0-c-04 S18 (child HE), trial first.'); state('Q394','(a) goes with M0-c-04 S18 (child HE).'); state('Q403','(a) goes with M0-c-04 S18 (child HE); (b) and (c) stay with S8.')
r=("| Q409 | CLASS 2: relief-60 CITY 1: 0.05 ha of dry land chosen for the last stage lies outside the stage's own edge, beside the 20 ha more its far bank has | N-199 of M0-c-04's notes, closing check of S20 (child HE), 2026-12-26 | read again on the tree with S23 LINE 5 (ground no road reaches) and S8; a pin or a line | M0-c-04 S8 (child HV), read alone | OPEN 2026-12-26 (J916) |")
assert r.count(' | ')==5; i=max(j for j,l in enumerate(q) if l.startswith('| Q')); q.insert(i+1,r)
OUT[Q]='\n'.join(q)
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HE': e.pop('state',None); e['round']='M0-c-04 S20 PASS (06:25Z, pinned wip/child-c04s20-done); now M0-c-04 S18: lanes of loose groups (Q399), the rows reach (Q394 (a)), thin suburbs (Q403 (a)), trial first, on 7e56dc1b9'; e['ids']='NEXT 30; L-1522, C-0921 on; notes from N-240'; e['base']='7e56dc1b9 (wip/wall-joined-3)'; e['plain']='lanes of loose groups of houses, suburbs too thin for a plot'; e['again']='the order of 06:30Z to child HE in launches/rulings-2026-12-26.md'; e['class']=1; e['lanes']=['build/M0-c-04-fix-s18','check/M0-c-04-close-s18']
    if e['letter']=='HV': e['again']=(e.get('again') or '')+' | since 06:30Z without Q399, Q394 (a), Q403 (a), which went to HE'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if 'write' in sys.argv:
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()})
