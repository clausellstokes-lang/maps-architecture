import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
now,j3=sys.argv[1],sys.argv[2]
OUT['docs/TAKEOVER.md']=re.sub(r'\*\*State of this file: 2026-12-26 \d\d:\d\dZ\.\*\*','**State of this file: 2026-12-26 %sZ.**'%now,rd('docs/TAKEOVER.md'))
sub('docs/validation/m0-remaining-2026-12-22/one-change.md',"; METROPOLIS at 640 ha.\n","; the square beside the first wall on river 23, relief-60 47, `coarse` 38 and 23 (M0-c-01 S21); a street the wall's course cuts off on relief-3000 34 and the small frame 64 (M0-c-02 S20); the shared line kept in both passes on the river town 25 with its centre moved to 25 and 45 m, river 114 at 30 ha, relief-60 8 (M0-c-04 S25); 0.05 ha of the last stage outside its own edge on relief-60 1 (Q409); river 76 (a main road that leaves the map on an even slant, M0-c-03 S12); METROPOLIS at 640 ha.\n")
T='docs/TAKEOVER.md'
sub(T,"M0-e-03 S7 and M0-e-02 S6 (rivers);","M0-e-03 S7, S6 and M0-e-02 S6 (rivers);")
sub(T,"Head: 7e56dc1b9 (06:08Z, L-1218), with the first batch of renewed sample towns. Its known red tests:","Head: "+j3[:9]+" (06:44Z, L-1219: M0-e-03 S6 and the closing checks of M0-c-04 S16 and S20 over 7e56dc1b9), with the first batch of renewed sample towns. Its known red tests (878 tests of the river, siting and pipeline folders read on L-1219, none new):")
sub(T,"**To join, in this order as they come (next row L-1219):** the closing checks of S16, S18 (c-02), S20, S8 (c-03);","**To join, in this order as they come (next row L-1220 is taken: use L-1212, then ask `grep` for a free one):** the closing checks of M0-c-02 S18, M0-c-03 S8 and M0-e-03 S6;")
sub(T,"then M0-c-04 S17, S23, M0-e-04 S9 + S10, M0-c-01 S21, M0-c-02 S20, M0-c-05 S11 + S12, M0-e-03 S6, M0-e-02 S7, M0-c-03 S13, M0-c-04 S8,","then M0-c-04 S17, S23 + S25 (then one hash with both to HE for S18's second leg and to HO for M0-c-01 S25), M0-e-04 S9 + S10, M0-c-01 S21, M0-c-02 S20, M0-c-05 S11 + S12, M0-e-03 S9, M0-e-02 S7, M0-c-03 S13, M0-c-04 S18 and S8, M0-c-01 S25,")
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J917 | **THE INTEGRATION TREE TAKES L-1219; EVERY BRIDGE PLACE WILL BE USABLE (Q406); THE STEEP GROUND ROUND IS ORDERED (M0-c-01 S25).** "
"wip/wall-joined-3 @ "+j3+" holds M0-e-03 S6 as built and the closing checks of M0-c-04 S16 (fails on one line, M0-c-04 S25) and S20 (pass); 878 tests read, 53 red, all known. "
"**Q406 RULED on child HO's count of 200 river cities:** with every deck given a way when the lattice is built, decks no road can use fall from 451 of 2 267 to 23, a main road takes a better bridge in 23 towns, 44 towns move, none is refused, and the roads as a whole get no shorter (+0.1 % and +0.4 %). Taken all the same: later stages read a deck as a bridge that can be had, and only in the one change does it move nobody's map. Not as a leg of its own: it is a line of M0-c-01 S25, which opens siting/ anyway. "
"**M0-c-01 S25 (child HO, trial and text first, read by the seat before it is bound):** Q401 (roads and gates on steep ground), Q382 (two first main streets side by side, 28 of 40 towns on the 3 000 m hills), Q406, and the far bank of `coarse` CITY 23 counted. "
"**The design's doubts 5, 9, 23, 24 are with child HU, 28 with child HT** (J913). M0-c-03 S12's rule is narrower than ordered: a road that goes straight out of the map keeps its end, only one with more than 75 m of way at the edge is cut. "
"| one build and one closing check carry four lines | Q406's line is left out, and the unusable decks are struck from the list instead |")
i=max(j for j,l in enumerate(L) if l.startswith('| J916 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1; l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J917): '+s+' |'
state('Q406','counted (451 of 2 267 to 23, 44 of 200 towns move, none refused) and taken as LINE 3 of M0-c-01 S25.')
state('Q401','M0-c-01 S25 LINE 1 (child HO), trial first.'); state('Q382','M0-c-01 S25 LINE 2 (child HO); a seam if the cure lies in backbone/.')
OUT[Q]='\n'.join(q)
sub('tools/session/seat/HANDBOOK.md',"25 kept for steep ground (Q401)","25 (26, child HO: steep ground, every deck)")
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HO': e['round']='M0-c-01 S21 builds on eb6b5101b (its count byte-equal to the trial, tests being written), then its check; beside it the trial and text of M0-c-01 S25: steep ground (Q401), streets side by side (Q382), every deck usable (Q406)'; e['ids']='NEXT 22 for S21, 26 for S25; L-1880, C-1100 on; S25 L-1890, C-1108 on'; e['again']=(e.get('again') or '')+' | S25: the order of 06:38Z in launches/rulings-2026-12-26.md'
    if e['letter']=='HE': e['branch']='wip/child-c04s18'; e['round']='M0-c-04 S20 PASS (pinned wip/child-c04s20-done); now M0-c-04 S18: LINE 1 (lanes of loose groups, Q399) in trial on 7e56dc1b9; LINES 2 and 3 (Q394 (a), Q403 (a)) are the second leg on the tree with S17 and S23; one check over both'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if 'write' in sys.argv:
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()})
