import sys,re,json
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
now=sys.argv[1]
OUT['docs/TAKEOVER.md']=re.sub(r'\*\*State of this file: 2026-12-26 \d\d:\d\dZ\.\*\*','**State of this file: 2026-12-26 %sZ.**'%now,rd('docs/TAKEOVER.md'))
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J920 | **THE RIVERS' BENDS ARE COUNTED AND STAY AS THEY ARE (Q413); M0-c-03 S12 (ROADS ALONG THE EDGE OF THE MAP) IS BOUND AND BUILDS; M0-c-04 S23 AND S25 RULED; AN EARLY LOOK AT 300 WHOLE TOWNS RUNS.** "
"**Q413** (child HX, docs/validation/river-line-s8-2026-12-26/bend-length/README.md on wip/child-e02s7): of the 240 river towns 157 have a full-size river on the map; the middle full bend is 10.0 widths long on the 59 rivers under 25 m, 8.3 on the 86 of 25 to 43 m, 6.1 on the 12 over 43 m, against 7 to 12 in nature; single bends vary more, one in three lies inside the range at any spacing, and 15 to 18 % have a radius of 2 to 3 widths. Another spacing moves 174 rivers and brings the wide ones from 5 of 10 to 5 of 11; the best of five forms on 34 wide rivers 19 of 32 to 22 of 31, where my bar was nine in ten. RULED: no line. A way of drawing a bend whose length and radius come from the width is a new construction: parked for the next phase's work on rivers. "
"**M0-c-03 S12** (child HV, bound 06:57Z, base 73647546b, build opus, check fable, further rounds from 16): 237 towns, all with a map: later roads beside the edge for 60 m or more 118 runs (16.0 km) to 6, first roads 34 (4.6 km) to 0; three of the six leave the map at an even slant, three START on a standing road at the edge (flat 22, relief-60 6, river 6: a line of M0-c-04 S8). 222 towns move, mostly by little; the number of roads or gates changes in six, all relief-3000 (29, 32, 37, 38, 44, 48); with M0-c-04 S17 underneath every gate stands, so S12 never lands without S17 (the one change holds both). "
"**M0-c-04 S23** (child HS): 200 cities, 20 with walls nearer than 150 m: 15 share, 3 waists, 2 keep two lines (relief-60 `coarse` 20, Q378; flat 8, 134 m apart over 295 m); the bar of one in twenty is missed by one town and S23 lands with that said, for S25 takes flat 8 up; its counts at full strength run once, at the end of S25, over both. **S25** gains lines: the second edge is first tried with the shared stretch HELD (the ground behind it not offered to the second pass), bar five towns with their shared line and their land within 3 %, else the first edge as ruled before; the tests' expectation that the last stage holds the whole stage before (LINE 5 leaves a piece without a road outside); relief-60 17's piece without a road (0.6 ha). "
"**EARLY LOOK:** wip/whole-ahead-4 @ 7883faf453c7445ad2ecae8dec93b2d7611f43e0 (never lands) = wip/whole-ahead-3 with the block cutter: every piece built so far; child HQ lays its 300 towns whole on it and reports only what got worse or new, so that it can go into the rounds now being written. "
"| a bend's length at the median of three groups of rivers lies in or near nature's range, and the ground, not the spacing, decides the single bend | the new way of drawing bends is tried now; S23 waits for its counts |")
i=max(j for j,l in enumerate(L) if l.startswith('| J919 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1,(k,len(n)); l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J920): '+s+' |'
state('Q413','CLOSED: counted (10.0, 8.3 and 6.1 widths at the median of the narrow, middle and wide rivers), no line; a new way of drawing bends is parked for the next phase (docs/PARKED-IDEAS.md).')
state('Q392','M0-c-03 S12 bound, 237 towns: 152 runs to 6; the three roads that start on a road at the edge are a line of M0-c-04 S8.')
state('Q378','with flat CITY 8 in M0-c-04 S25 LINE A.')
OUT[Q]='\n'.join(q)
I='docs/PARKED-IDEAS.md'
sub(I,"7. **Positioning for game developers.**","7. **A river's bend drawn from its width.** Today a river's bends come from points set every 150 m along the line the water\n   takes, on drawn sides. In nature a full bend is 7 to 12 widths long and most bends have a radius of 2 to 3 widths\n   (Leopold and Wolman 1957, 1960). Counted on 157 rivers our middle bend is 10, 8.3 and 6.1 widths long (narrow, middle,\n   wide), but only one single bend in three lies inside the range. A cure is a new construction: length and radius drawn\n   from the width, then laid on the ground. Read it with the next phase's items on river islands and deltas; the count and\n   its tools: `docs/validation/river-line-s8-2026-12-26/bend-length/`.\n8. **Positioning for game developers.**")
sub('docs/TAKEOVER.md',"**Promised:** a trial of bends that follow the river's width on the 240 test towns with rivers; if it holds up it goes into the one-time change.","The trial of bends that follow the river's width is done and told (07:04Z): the middle bend already lies at 6 to 10 widths, no other spacing helps, so the rivers stay; a new way of drawing bends is an idea for the next phase. Told at 06:58Z and 07:00Z: main roads along the edge of the map, 152 stretches on 237 test towns to 6 in the trial, being built, picture promised; an early check of 300 whole towns with the newest repairs runs.")
LP='workflows/lane-prompts/session-seats/children/live.json'; raw=rd(LP); d=json.loads(raw)
for e in d['children']:
    if e['letter']=='HX': e['round']='M0-e-02 S7 bound 06:41Z (Q400, three lines), builds on 74d1cbdc4; then S8 on its landed tree: side rivers, one line (Q411); one check over both; the bends\' length counted, no line (J920)'
OUT[LP]=json.dumps(d,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if 'write' in sys.argv:
    for p,x in OUT.items(): open(R+p,'w',encoding='utf-8').write(x)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(x) for p,x in OUT.items()})
