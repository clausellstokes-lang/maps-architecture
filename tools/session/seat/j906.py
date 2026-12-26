import sys,json,re
R='/home/user/maps-architecture/'; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
def at(q):
    k=[i for i,l in enumerate(L) if l.startswith('| %s |'%q)]; assert len(k)==1,(q,k); return k[0]
def state(q,s):
    i=at(q); l=L[i].rstrip(); assert l.endswith('|'); L[i]=l[:-1].rstrip()+' '+s+' |'
new=["| Q364 | CLASS 1: seen on every ordinary walled town with land outside. The town's perimeter is the last stage's own edge; wherever that edge runs inside the wall's line, the strip between them falls to the open land: 0.24 ha a city at the middle, 1.8 ha at most. | the builder of M0-e-04 S8 (N-s8-2), 2026-12-25 | the perimeter is the outline of the union of the last stage's edge and the last wall's line; `landLeftUnder` reads the same ring | M0-c-04 S20 LINE 3, with M0-e-04's files on loan | OPEN 2026-12-25 (J905, J906); the order is written and held until the river rounds are joined. |",
"| Q365 | CLASS 1: seen on about one river town in ten. A wall crosses a river at a slant and stands in the water lengthwise for 80 to 210 m, where the river is 20 to 55 m wide: 6 of 46 water gates of 57 towns are longer than 1.5 times the river there (river CITY 11: 118 m for 21; relief-60 CITY 23: 190 m for 35; relief-60 CITY 20: 80 m for 22). The rounding of 150 m draws the edge's square crossing out into one slant, and the course slides a crossing's ends by 40 m at most. | the managing session, reading river towns on the integration tree, 2026-12-25 | a crossing is at most 1.5 times as long as the river is wide there; up to it the wall keeps dry on one bank (docs/validation/slanted-crossings-2026-12-25/README.md) | M0-c-02 S18 LINE 1 (child HD: trial, text, build, check) | OPEN 2026-12-25 (J906). |"]
k=at('Q363'); 
for r in new: assert r.count(' | ')==5,r.count(' | ')
L[k+1:k+1]=new
for q in ('Q333','Q334','Q337'): state(q,"STATE 2026-12-25 (J906): brought forward into M0-c-02 S18, because it moves a wall and the walls move once.")
for q in ('Q354','Q358'): state(q,"STATE 2026-12-25 (J906): read in the trial of M0-c-02 S18; what has a plain cause is mended there.")
OUT.append((p,'\n'.join(L)))
p=R+'docs/PROGRESS.md'; P=open(p,encoding='utf-8').read().split('\n')
row=("| J906 | **A WALL CROSSES A RIVER BY THE SHORT WAY (Q365, class 1; ruled, vetoable); THE RIVER ROUND STANDS ON THE INTEGRATION TREE (`wip/wall-joined-3` @ 954237561).** "
"**(1)** 57 river towns laid S1 to S5 there: none refused, no street outside the land, every wall with at least four gates, two streets through a wall off a gate in one town (river CITY 239). "
"**(2)** FOUND in reading them: where the river lies along the wall's way the wall stands in the water lengthwise, 80 to 210 m of it where the river is 20 to 55 m wide: 6 of 46 water gates, and 7 of 34 before the river round. RULED: a crossing is at most 1.5 times as long as the river is wide there (a turn of 42 degrees at each bank, under the 60 of the corner law; no water gate over 60 m, the most that M1 draws arches for); before and after it the wall keeps to one bank, dry. The number is our own choice, no source gives one. "
"**(3)** Round M0-c-02 S18, child HD, on that tree: a trial, the text, the build, the closing check. It takes Q333, Q334 and Q337 along and reads Q354 and Q358: they were to follow after the one change, but they move walls, and the walls are to move once. "
"**(4)** The check of M0-c-01 S18 so far: which rivers bound a town, the view of the land behind the bank, the roundings and the wall's distance from the bank stand; the sign in the bridge's gate is the one fault, its mend moves 29 of 71 bounded towns and gives one more town (river, 400 ha, 114) its bridge gate; a mutant the builder held for harmless is not (12 of 100 made towns with two decks) and gets its pin in the same mend. "
"**(5)** Q364 = the land between the last edge and the wall (J905 (4)). "
"| (2) and (3) come before the one change because the owner was told that the maps change once. "
"| For (2): the constant 1.5, or `trace.crossingSlideM` as it was. |")
k=max(i for i,l in enumerate(P) if l.startswith('| J905 |')); assert row.count(' | ')==P[k].rstrip().count(' | '),(row.count(' | '),P[k].rstrip().count(' | ')); P.insert(k+1,row); OUT.append((p,'\n'.join(P)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); t,n=re.subn(r'2026-12-25 22:55Z \(J905\)','2026-12-25 23:20Z (J906)',t); assert n>=1,n
t=one(t,"GZ's M0-c-05 S10, GY's rounds, M0-c-04 S20,","GZ's M0-c-05 S10, GY's rounds, HD's M0-c-02 S18 (Q365: a wall crosses a river by the short way), M0-c-04 S20,")
OUT.append((p,t))
print('dry ok', n)
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
